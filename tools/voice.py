"""Voice-over: ElevenLabs takes -> tempo -> trim -> forced alignment on the FINAL audio -> words.json.

Usage (from the kit root):
  python tools/voice.py reels/<slug> --engine edge --aligner whisper   # free placeholder voice (Edge TTS)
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


def tts_edge(text, voice, out, rate="+0%", pitch="+0Hz"):
    """Free placeholder voice: Microsoft Edge neural TTS (pip install edge-tts; host speech.platform.bing.com).
    Fine for previews; for a published reel use your own recording or a voice you hold commercial rights to."""
    import asyncio, ssl, edge_tts, edge_tts.communicate as ec
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca: ec._SSL_CTX = ssl.create_default_context(cafile=ca)  # behind a TLS-inspecting proxy: trust its CA (verification stays on)
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    async def go():
        await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=proxy).save(str(out))
    asyncio.run(go())


def load(f, tempo=1.0):
    af = ["-af", f"atempo={tempo}"] if tempo != 1 else []
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(f), *af, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def trim_both(a, thr=.02):  # strip leading and trailing silence completely (per-line clips are joined with fixed gaps)
    e = np.convolve(np.abs(a), np.ones(480) / 480, "same"); idx = np.where(e > thr * e.max())[0]
    return a[max(0, idx[0] - 480): idx[-1] + 960] if len(idx) else a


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


def id_words(n):  # Indonesian number words, for matching whisper's digits against spelled-out script numbers
    sat = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"]
    if n < 12: return sat[n] or "nol"
    if n < 20: return sat[n - 10] + " belas"
    if n < 100: return sat[n // 10] + " puluh" + (" " + sat[n % 10] if n % 10 else "")
    if n < 200: return "seratus" + (" " + id_words(n - 100) if n > 100 else "")
    if n < 1000: return sat[n // 100] + " ratus" + (" " + id_words(n % 100) if n % 100 else "")
    if n < 2000: return "seribu" + (" " + id_words(n - 1000) if n > 1000 else "")
    if n < 1000000: return id_words(n // 1000) + " ribu" + (" " + id_words(n % 1000) if n % 1000 else "")
    return str(n)


def _expand_heard(heard):  # "1940" -> years read as two pairs ("sembilan belas empat puluh"); others as cardinals
    out = []
    for w, s, e in heard:
        d = re.sub(r"[^0-9]", "", w)
        if d and d == norm(w):
            n = int(d); words = (id_words(n // 100) + " " + id_words(n % 100)).split() if 1900 <= n < 2000 else id_words(n).split()
            for i, x in enumerate(words): out.append((x, s + (e - s) * i / len(words), s + (e - s) * (i + 1) / len(words)))
        else: out.append((w, s, e))
    return out


def align_whisper(wav, text, lang):
    from faster_whisper import WhisperModel  # pip install faster-whisper; needs huggingface.co reachable
    import difflib
    m = WhisperModel("small", device="cpu", compute_type="int8")
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                       capture_output=True, check=True).stdout, np.float32).copy()  # decode with ffmpeg: avoids PyAV version clashes
    # transcribe pause-separated chunks (>=0.3 s under -40 dB): Whisper's word times drift on long files, short chunks stay tight
    hop = 160; e = np.sqrt(np.convolve(pcm ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12); quiet = 20 * np.log10(e / (e.max() + 1e-9)) < -40
    cuts, run0 = [0], None
    for i, q in enumerate(np.append(quiet, False)):
        if q and run0 is None: run0 = i
        if not q and run0 is not None:
            if i - run0 >= 30 and run0 > 0 and i < len(quiet): cuts.append((run0 + i) // 2 * hop)
            run0 = None
    cuts.append(len(pcm)); words = []
    for c0, c1 in zip(cuts, cuts[1:]):
        if c1 - c0 < 1600: continue
        segs, _ = m.transcribe(pcm[c0:c1], language=lang, word_timestamps=True, beam_size=5)
        words += [(w.word.strip(), w.start + c0 / 16000, w.end + c0 / 16000) for s in segs for w in s.words if norm(w.word)]
    def onset(t0, t1):  # a word that "starts" in silence starts at the first loud 10 ms frame instead
        i = int(t0 * 16000) // hop
        while i < len(quiet) and quiet[i] and (i + 1) * hop / 16000 < t1 - .04: i += 1
        return max(t0, i * hop / 16000)
    words = [(w, onset(a0, a1), a1) for w, a0, a1 in words]
    heard = _expand_heard(words)
    target = [w for w in text.split() if norm(w)]
    sm = difflib.SequenceMatcher(None, [norm(w) for w in target], [norm(h[0]) for h in heard], autojunk=False)
    tmap = {b.a + j: b.b + j for b in sm.get_matching_blocks() for j in range(b.size)}
    out = [None] * len(target)
    for i, j in tmap.items(): out[i] = (target[i], heard[j][1], heard[j][2])
    i = 0
    while i < len(target):  # unmatched runs: spread over the heard words between the two anchors (merged/misheard words)
        if out[i]: i += 1; continue
        k = i
        while k < len(target) and not out[k]: k += 1
        ha = tmap[i - 1] + 1 if i > 0 else 0; hb = tmap[k] if k < len(target) else len(heard)
        if hb - ha == k - i:  # same number of words both sides (misheard, not merged): pair them one to one
            for m in range(i, k): h = heard[ha + m - i]; out[m] = (target[m], h[1], h[2])
            i = k; continue
        if hb > ha: t0, t1 = heard[ha][1], heard[hb - 1][2]
        else: t0 = out[i - 1][2] if i > 0 else 0.0; t1 = out[k][1] if k < len(target) else t0 + .3 * (k - i)
        lens = [max(1, len(norm(w))) for w in target[i:k]]; tot = sum(lens); acc = 0
        for m in range(i, k):
            a0 = t0 + (t1 - t0) * acc / tot; acc += lens[m - i]; out[m] = (target[m], a0, max(a0 + .05, t0 + (t1 - t0) * acc / tot))
        i = k
    out = [(w, onset(s0, e0), e0) for w, s0, e0 in out]  # spread (unmatched) words never start in silence
    print(f"whisper match ratio {sm.ratio():.3f} (below 0.9: fix numbers/brand names, re-run)")
    return out, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir"); ap.add_argument("--takes", type=int, default=3); ap.add_argument("--take", type=int)
    ap.add_argument("--tempo", type=float, default=1.1, help="Will reads slowly: 1.1-1.2 feels like a reel")
    ap.add_argument("--own-vo"); ap.add_argument("--aligner", choices=["eleven", "whisper"], default="eleven")
    ap.add_argument("--engine", choices=["eleven", "edge"], default="eleven", help="edge = free Microsoft Edge TTS placeholder")
    ap.add_argument("--edge-voice", default="id-ID-ArdiNeural"); ap.add_argument("--edge-rate", default="+8%")
    ap.add_argument("--per-line", action="store_true", help="edge: one clip per passage, each time-stretched to the median syllable rate, even gaps")
    ap.add_argument("--gap", type=float, default=.30, help="--per-line: silence between passages (s)")
    a = ap.parse_args()
    D = Path(a.dir); cfg = json.loads((D / "script.json").read_text())
    toks = [(pi, d, s) for pi, p in enumerate(cfg["passages"]) for d, s in parse(p)]
    spoken = " ".join(s for _, _, s in toks)
    v = cfg.get("voice", {}); (D / "takes").mkdir(exist_ok=True)

    if a.own_vo:
        src, tempo = Path(a.own_vo), 1.0
    elif a.engine == "edge" and a.per_line:  # even pacing: every line at the same syllables/second, fixed gaps
        lines = [" ".join(s for _, s in parse(p)) for p in cfg["passages"]]; clips = []
        for i, ln in enumerate(lines):
            f = D / f"takes/line_{i:02d}_{re.sub(r'[^0-9a-z]', '', a.edge_rate)}_{__import__("hashlib").md5(ln.encode()).hexdigest()[:8]}.mp3"  # cache keyed on rate + text
            if not f.exists() or f.stat().st_size == 0: tts_edge(ln, a.edge_voice, f, a.edge_rate)
            x = trim_both(load(f)); syl = max(1, len(re.findall(r"[aiueoœöAIUEO]+", ln)))
            e = np.convolve(np.abs(x), np.ones(960) / 960, "same"); talk = np.mean(e > .06 * e.max()) * len(x) / SR  # speaking time, pauses excluded
            clips.append([ln, x, syl / talk])
        med = float(np.median([c[2] for c in clips])); parts = []
        for ln, x, rate in clips:
            k = float(np.clip(med / rate, .85, 1.18))  # stretch factor toward the median rate
            if abs(k - 1) > .02:
                x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "quiet", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k:.4f}", "-f", "f32le", "-"],
                                                 input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)
            print(f"  {rate:5.2f} syl/s -> atempo {k:.3f}  {ln[:50]}")
            parts += [x, np.zeros(int(a.gap * SR), np.float32)]
        src = D / "takes/edge_lines.wav"; sf.write(src, np.concatenate(parts[:-1]), SR); tempo = 1.0
        print(f"per-line: median {med:.2f} syl/s, {len(lines)} lines")
    elif a.engine == "edge":  # one deterministic take; the speed comes from --edge-rate, so no atempo afterwards
        src, tempo = D / "takes/edge.mp3", 1.0
        if not src.exists() or src.stat().st_size == 0: tts_edge(spoken, a.edge_voice, src, a.edge_rate); print("edge tts ->", src, a.edge_voice, a.edge_rate)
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
    words, loss = align_eleven(D / "voice.wav", spoken) if a.aligner == "eleven" else align_whisper(D / "voice.wav", spoken, cfg.get("lang", "id"))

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
