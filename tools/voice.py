"""Voice-over: ElevenLabs takes -> tempo -> trim -> forced alignment on the FINAL audio -> words.json.

Usage (from the kit root):
  python tools/voice.py reels/<slug>                     # 3 takes with script.json voice, pick best, align
  python tools/voice.py reels/<slug> --takes 2 --tempo 1.15
  python tools/voice.py reels/<slug> --own-vo my_take.m4a   # your own recording (phone memo etc.), no TTS
  python tools/voice.py reels/<slug> --aligner whisper      # align with faster-whisper instead of ElevenLabs

Writes in reels/<slug>/: takes/, voice.wav, mix.wav (= voice; sfx.py layers SFX on it), words.json, env.json.

Auth: in a Claude Code cloud session add an environment *network secret* for host api.elevenlabs.io with
header `xi-api-key` (no prefix): the proxy injects the key and the agent never sees it. Locally, export
ELEVENLABS_API_KEY in your terminal. Never paste a key into the chat.

script.json fields used:
  passages: ["Bank ini pernah diambil alih negara.", "{1998.|sembilan belas sembilan puluh delapan.} Soeharto jatuh."]
            {display|spoken}: captions show the left side, the voice says the right side.
  voice: {"voice_id": "bIHbv24MWmeRgasZH58o", "model": "eleven_v3", "fallback_voice_id": "7QN34D2r3hCNwbOYIeK0"}
  lang: "id"
Why forced alignment: TTS-returned timestamps drift after a tempo change (~1.6 s by 58 s in a shipped reel).
Timing is always measured on the exact voice.wav the film uses.
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

API = "https://api.elevenlabs.io/v1"
SR = 48000
WILL, WARREN = "bIHbv24MWmeRgasZH58o", "7QN34D2r3hCNwbOYIeK0"  # Will (default voice, retires 31 Dec 2026) -> Warren


def headers():
    k = os.environ.get("ELEVENLABS_API_KEY")
    return {"xi-api-key": k} if k else {}  # cloud: the network secret adds the header for us


def parse(p):  # "{1998.|sembilan belas ...} Soeharto" -> [("1998.", "sembilan belas ..."), ("Soeharto", "Soeharto")]
    return [(m[3], m[3]) if m[3] else (m[1], m[2]) for m in re.finditer(r"\{([^|}]+)\|([^}]+)\}|(\S+)", p)]


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


def tts(text, voice_id, model, out):
    import requests
    r = requests.post(f"{API}/text-to-speech/{voice_id}", headers={**headers(), "Content-Type": "application/json"},
                      params={"output_format": "mp3_44100_192"}, json={"text": text, "model_id": model}, timeout=300)
    if r.status_code != 200:
        raise RuntimeError(f"TTS {r.status_code}: {r.text[:300]}")
    out.write_bytes(r.content)


def load(f, tempo=1.0):
    af = ["-af", f"atempo={tempo}"] if tempo != 1 else []
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(f), *af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def trim(a):  # cut leading/trailing silence by energy; keep a 0.45 s tail so the last word is never clipped
    hop = 480; e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    on = np.where(e > e.max() * 0.02)[0]
    s0 = max(0, on[0] * hop - int(.05 * SR)); s1 = min(len(a), (on[-1] + 1) * hop + int(.45 * SR))
    v = a[s0:s1]; return v / (np.abs(v).max() + 1e-6) * .89


def align_eleven(wav, text):
    import requests
    with open(wav, "rb") as f:
        r = requests.post(f"{API}/forced-alignment", headers=headers(), files={"file": ("voice.wav", f, "audio/wav")},
                          data={"text": text}, timeout=300)
    if r.status_code != 200:
        raise RuntimeError(f"forced-alignment {r.status_code}: {r.text[:300]}")
    j = r.json()
    return [(w["text"], w["start"], w["end"]) for w in j["words"] if norm(w["text"])], j.get("loss")


_WM = None
def _whisper():
    global _WM
    if _WM is None:
        from faster_whisper import WhisperModel  # pip install faster-whisper; needs huggingface.co reachable
        _WM = WhisperModel("small", device="cpu", compute_type="int8")
    return _WM


def _match(target, heard, t0=0.0):
    """Map target words onto heard words. Exact matches first; unmatched words inside the same gap are paired
    by position when the counts agree (a misheard 'Pokari' still has the right time); the rest are interpolated."""
    import difflib
    sm = difflib.SequenceMatcher(None, [norm(w) for w in target], [norm(h[0]) for h in heard], autojunk=False)
    tmap, span = {}, {}
    for op, a0, a1, b0, b1 in sm.get_opcodes():
        if op == "equal" or (op == "replace" and a1 - a0 == b1 - b0):
            for k in range(a1 - a0): tmap[a0 + k] = b0 + k
        elif op == "replace":  # Whisper glues/splits words ("Khong Guan" -> "kongguan"): if the letters agree,
            tj = "".join(norm(w) for w in target[a0:a1]); hj = "".join(norm(h[0]) for h in heard[b0:b1])
            if difflib.SequenceMatcher(None, tj, hj).ratio() >= .75:  # share the heard span by letter count
                s0, s1, c = heard[b0][1], heard[b1 - 1][2], 0
                for k in range(a0, a1):
                    L = len(norm(target[k])); span[k] = (s0 + (s1 - s0) * c / len(tj), s0 + (s1 - s0) * (c + L) / len(tj)); c += L
            else:  # mixed block ("dua ribu dua belas toko online" vs "2012, Tokon lain"): pair near-spellings in order
                j = b0
                for k in range(a0, a1):
                    for jj in range(j, b1):
                        if difflib.SequenceMatcher(None, norm(target[k]), norm(heard[jj][0])).ratio() >= .6:
                            tmap[k] = jj; j = jj + 1; break
    for k, (st, en) in span.items(): tmap[k] = len(heard); heard = heard + [("", st, en)]
    out = []
    for i, w in enumerate(target):
        if i in tmap: h = heard[tmap[i]]; out.append((w, h[1] + t0, h[2] + t0)); continue
        p = out[-1][2] if out else t0
        n = next((heard[tmap[k]][1] + t0 for k in range(i + 1, len(target)) if k in tmap), p + .3)
        out.append((w, p, max(p + .05, n)))
    return out, sm.ratio()


def align_whisper(wav, text, lang, segments=None, onset_wav=None):
    """Forced alignment with faster-whisper on the FINAL audio. segments = [(start_s, end_s, n_words), ...] (e.g. the
    passage boundaries voice_edge.py writes): each passage is transcribed on its own short clip, far more robust
    than one long pass (long passes drift and skip)."""
    from scipy.signal import resample_poly  # decode ourselves: newer PyAV breaks faster-whisper's own decoder
    x, sr = sf.read(str(wav), dtype="float32"); x = x if x.ndim == 1 else x.mean(1)
    x = resample_poly(x, 16000, sr).astype(np.float32) if sr != 16000 else x
    m = _whisper(); target = [w for w in text.split() if norm(w)]
    def hear(clip):
        segs, _ = m.transcribe(clip, language=lang, word_timestamps=True, beam_size=5, vad_filter=False,
                               condition_on_previous_text=False)  # a script prompt made it skip the first window
        return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words if norm(w.word)]
    if segments:
        out, k, rs = [], 0, []
        for a, b, n in segments:
            a0 = max(0, a - .08); clip = x[int(a0 * 16000):int((b + .08) * 16000)]
            o, r = _match(target[k:k + n], hear(clip), a0); out += o; rs.append(r); k += n
        print(f"whisper per-passage match ratio {np.mean(rs):.3f} (min {min(rs):.3f})")
    else:
        out, r = _match(target, hear(x)); print(f"whisper match ratio {r:.3f} (below 0.9: fix numbers/brand names, re-run)")
    if onset_wav is not None:  # snap onsets on the dry voice stem: a music bed in the pauses fools the silence threshold
        y, sr2 = sf.read(str(onset_wav), dtype="float32"); y = y if y.ndim == 1 else y.mean(1)
        x = resample_poly(y, 16000, sr2).astype(np.float32) if sr2 != 16000 else y
    return snap_onsets(x, 16000, out), None


def snap_onsets(x, sr, words, hop=.01, look=.35):
    """Whisper sometimes starts a word at the beginning of the pause before it. If a start falls in silence,
    move it forward to the next speech onset (within `look` s). Never moves a start that is already on speech."""
    n = int(hop * sr); rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2) + 1e-12) for i in range(0, len(x) - n, n)])
    thr = max(np.percentile(rms, 90) * .06, 1e-4); out = []
    words = list(words)
    for k, (w, st, en) in enumerate(words):  # Whisper glues a word to the end of the previous one: skip a leading pause
        i0, i1 = int(st / hop), min(len(rms), int(min(en, st + .7) / hop))
        j = i0
        while j < i1:
            if rms[j] < thr:
                r = j
                while r < len(rms) and rms[r] < thr: r += 1
                if (r - j) * hop >= .12 and (j - i0) * hop <= max(.12, (en - st) * .5) and r * hop < en + .5:
                    words[k] = (w, r * hop, max(en, r * hop + .08))
                    if k: pw, ps, pe = words[k - 1]; words[k - 1] = (pw, ps, min(pe, j * hop))
                    break
                j = r
            else: j += 1
    for w, st, en in words:
        i = int(st / hop)
        if 0 <= i < len(rms) and rms[i] < thr:
            j = i
            while j < len(rms) and rms[j] < thr and (j - i) * hop < look: j += 1
            if j < len(rms) and rms[j] >= thr: st = min(j * hop, en - .02)
        out.append((w, float(st), float(en)))
    # a word squashed to ~0 s right after a long word: Whisper merged them. Split at the deepest dip inside the long one.
    for k in range(1, len(out)):
        (pw, ps, pe), (w, st, en) = out[k - 1], out[k]
        if en - st < .07 and pe - ps > .35:
            a0, a1 = int((ps + (pe - ps) * .3) / hop), int((ps + (pe - ps) * .85) / hop)
            if a1 > a0 + 1 and a1 < len(rms):
                cut = (a0 + int(np.argmin(rms[a0:a1]))) * hop
                while int(cut / hop) < len(rms) and rms[int(cut / hop)] < thr: cut += hop  # start on the onset after the dip
                out[k - 1] = (pw, ps, cut - .01); out[k] = (w, cut, max(en, cut + .1))
    return out


def passage_segments(D, cfg, src=None):
    """Passage boundaries written by voice_edge.py (only valid when the voice is that build, untouched in time)."""
    f = D / "takes/edge_segments.json"
    if not f.exists() or (src is not None and Path(src).name != "edge.wav"): return None
    seg = json.loads(f.read_text())
    return [(q["start"], q["end"], len([w for _, s in parse(p) for w in s.split() if norm(w)])) for q, p in zip(seg, cfg["passages"])]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir"); ap.add_argument("--takes", type=int, default=3); ap.add_argument("--take", type=int)
    ap.add_argument("--tempo", type=float, default=1.1, help="Will reads slowly: 1.1-1.2 feels like a reel")
    ap.add_argument("--own-vo"); ap.add_argument("--aligner", choices=["eleven", "whisper"], default="eleven")
    a = ap.parse_args()
    D = Path(a.dir); cfg = json.loads((D / "script.json").read_text())
    toks = [(pi, d, s) for pi, p in enumerate(cfg["passages"]) for d, s in parse(p)]
    spoken = " ".join(s for _, _, s in toks)
    v = cfg.get("voice", {}); (D / "takes").mkdir(exist_ok=True)

    if a.own_vo:
        src, tempo = Path(a.own_vo), 1.0
    else:
        files = [D / f"takes/take_{i}.mp3" for i in range(a.takes)]
        vid = v.get("voice_id", WILL)
        for f in files:  # cached: delete takes/ after editing the script
            if f.exists(): continue
            try:
                tts(spoken, vid, v.get("model", "eleven_v3"), f)
            except RuntimeError as e:
                if vid == WILL and ("not found" in str(e).lower() or "404" in str(e)):
                    print("Will is unavailable (default voices retire 31 Dec 2026): switching to Warren")
                    vid = v.get("fallback_voice_id", WARREN); tts(spoken, vid, v.get("model", "eleven_v3"), f)
                else: raise
            print("tts ->", f)
        # pick the median-length take unless --take is given (median = no rushed or dragging read)
        lens = [(len(load(f)), i) for i, f in enumerate(files)]
        pick = a.take if a.take is not None else sorted(lens)[len(lens) // 2][1]
        src, tempo = files[pick], a.tempo
        print("using", src.name, "of", [f.name for f in files], "(listen to all; --take N to override)")

    vo = trim(load(src, tempo))
    sf.write(D / "voice.wav", vo, SR); sf.write(D / "mix.wav", vo, SR)
    words, loss = align_eleven(D / "voice.wav", spoken) if a.aligner == "eleven" else align_whisper(D / "voice.wav", spoken, cfg.get("lang", "id"), passage_segments(D, cfg, src))

    out, k = [], 0  # map aligned spoken words back onto DISPLAY tokens
    for pi, d, s in toks:
        n = len([w for w in s.split() if norm(w)]) or 1
        seg = words[k:k + n] or [words[-1]]; k += n
        out.append({"w": d, "s": round(seg[0][1], 3), "e": round(seg[-1][2], 3), "p": pi})
    if k != len(words):
        print(f"WARNING: aligned {len(words)} words but script has {k}: check {{display|spoken}} tokens", file=sys.stderr)
    (D / "words.json").write_text(json.dumps({"duration": round(len(vo) / SR, 3), "words": out}, indent=0))
    rms = [float(np.sqrt(np.mean(vo[i:i + 800] ** 2))) for i in range(0, len(vo), 800)]  # 60 fps mouth/beat envelope
    mx = np.percentile(rms, 95) + 1e-9
    (D / "env.json").write_text(json.dumps({"fps": 60, "env": [round(min(1.2, x / mx), 3) for x in rms]}))
    print(f"voice.wav {len(vo) / SR:.2f}s, {len(out)} words" + (f", align loss {loss:.3f}" if loss is not None else ""))
    print(" | ".join(f'{w["w"]}@{w["s"]}' for w in out))


if __name__ == "__main__":
    main()
