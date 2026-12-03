"""Caption-sync check on the FINISHED film: re-align the audio inside final.mp4 and compare with words.json.

Usage: python tools/sync_check.py reels/<slug> [--aligner eleven|whisper]
Writes reels/<slug>/sync.json. Pass = every word within 0.15 s and the last word is present (gate.py reads it).
"""
import argparse, json, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import voice


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("dir"); ap.add_argument("--aligner", default="eleven")
    a = ap.parse_args(); D = Path(a.dir)
    cfg = json.loads((D / "script.json").read_text())
    spoken = " ".join(s for p in cfg["passages"] for _, s in voice.parse(p))
    wav = D / "_final_audio.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "quiet", "-i", str(D / "final.mp4"), "-vn", "-ac", "1", "-ar", "48000", str(wav)], check=True)
    mismatch = False
    if a.aligner == "eleven": real, _ = voice.align_eleven(wav, spoken); off = 0.0
    else:  # SFX lead-ins fool Whisper's onsets in the mix: measure the film's audio offset against the clean voice, align words on the voice
        import numpy as np
        env = lambda f: (lambda x: np.sqrt(np.convolve(x ** 2, np.ones(160) / 160, "same")[::160]))(np.frombuffer(subprocess.run(
            ["ffmpeg", "-v", "quiet", "-i", str(f), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32))
        ev, ef = env(D / "voice.wav"), env(wav); n = min(len(ev), len(ef)); ev, ef = ev[:n] - ev[:n].mean(), ef[:n] - ef[:n].mean()
        lags = range(-50, 51); off = lags[int(np.argmax([np.dot(ev[max(0, -L):n - max(0, L)], ef[max(0, L):n - max(0, -L)]) for L in lags]))] / 100
        print(f"film audio offset vs voice.wav: {off:+.2f}s")
        # the film must carry THIS voice.wav: compare loudness envelopes window by window (catches a stale mix.wav)
        bad = []
        for w0 in range(0, n - 500, 250):
            a_, b_ = ev[w0:w0 + 500], ef[w0:w0 + 500]
            if a_.std() < 1e-4: continue
            lg = [np.dot(a_[max(0, -L):500 - max(0, L)], b_[max(0, L):500 - max(0, -L)]) for L in range(-30, 31)]
            if abs(int(np.argmax(lg)) - 30) > 3: bad.append(round(w0 / 100, 1))
        dv = float(subprocess.run(["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(D / "voice.wav")], capture_output=True, text=True).stdout or 0)
        if bad: print("VOICE MISMATCH: the film's audio does not follow voice.wav near", bad, "s (stale mix.wav?)")
        fl = float(subprocess.run(["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(D / "final.mp4")], capture_output=True, text=True).stdout or 0)
        if fl < dv - .05: print(f"FILM TOO SHORT: film {fl:.2f}s < voice {dv:.2f}s (words cut off)")
        mismatch = bool(bad) or fl < dv - .05
        real, _ = voice.align_whisper(D / "voice.wav", spoken, cfg.get("lang", "id")); real = [(w, s0 + off, e0 + off) for w, s0, e0 in real]
    words = json.loads((D / "words.json").read_text())["words"]
    toks = [(d, s) for p in cfg["passages"] for d, s in voice.parse(p)]
    rows, k = [], 0
    for (d, s), w in zip(toks, words):
        n = len([x for x in s.split() if voice.norm(x)]) or 1
        if k < len(real): rows.append({"w": d, "caption": w["s"], "audio": round(real[k][1], 3), "drift": round(real[k][1] - w["s"], 3)})
        k += n
    worst = max(rows, key=lambda r: abs(r["drift"]))
    film = float(subprocess.run(["ffprobe", "-v", "quiet", "-show_entries", "format=duration", "-of", "csv=p=0", str(D / "final.mp4")],
                                capture_output=True, text=True).stdout or 0)
    res = {"max_abs_drift": abs(worst["drift"]), "worst": worst, "last_word_present": words[-1]["e"] <= film - 0.1,
           "film_duration": film, "rows": rows}
    res["pass"] = res["max_abs_drift"] <= 0.15 and res["last_word_present"] and not (a.aligner != "eleven" and mismatch)
    (D / "sync.json").write_text(json.dumps(res, indent=1, default=lambda o: o.item() if hasattr(o, "item") else bool(o))); wav.unlink(missing_ok=True)
    print(("SYNC OK" if res["pass"] else "SYNC FAIL"), f"max drift {res['max_abs_drift']:.3f}s at '{worst['w']}', last word present: {res['last_word_present']}")


if __name__ == "__main__":
    main()
