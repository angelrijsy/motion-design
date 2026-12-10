#!/usr/bin/env python3
"""Free TTS voice for a reel with Microsoft Edge neural voices (edge-tts), then hand off to voice.py.

  python3 tools/voice_edge.py reels/<slug> [--voice id-ID-ArdiNeural] [--rate +10%] [--gap .22]
  python3 tools/voice.py reels/<slug> --own-vo reels/<slug>/takes/edge.wav --aligner whisper

Renders each passage separately (spoken side of {display|spoken} tokens) and joins them with a short breath,
so passage pauses are controlled here, not left to the TTS. Never use edge-tts word boundaries for captions:
voice.py forced-aligns the final voice.wav with Whisper. Goes through $HTTPS_PROXY (edge-tts ignores it otherwise).
Note: edge-tts uses Microsoft's Edge read-aloud service unofficially; commercial-use rights are unclear.
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000


def spoken(p):
    return re.sub(r"\{[^|}]+\|([^}]+)\}", r"\1", p)


def edit_pause(x, pe, i, hop=.01, thr=.008, min_len=.12):
    """Set (or shift by delta) the longest internal silence of one passage, or {"cap": s} to cap all of them."""
    n = int(hop * SR); r = np.array([np.sqrt(np.mean(x[k:k + n] ** 2)) for k in range(0, len(x) - n, n)])
    quiet = r < thr; runs, k = [], 0
    while k < len(quiet):
        if quiet[k]:
            j = k
            while j < len(quiet) and quiet[j]: j += 1
            if k > 0 and j < len(quiet) and (j - k) * hop >= min_len: runs.append((k, j))
            k = j
        else: k += 1
    if not runs: print(f"P{i + 1}: no internal pause found"); return x
    if "cap" in pe:  # shorten EVERY internal pause longer than cap (keeps both edges), latest first so indices hold
        for k, j in sorted(runs, reverse=True):
            cur = (j - k) * hop
            if cur <= pe["cap"]: continue
            a0, a1 = k * n, j * n; keep = int(pe["cap"] * SR)
            x = np.concatenate([x[:a0 + keep // 2], x[a1 - (keep - keep // 2):]])
            print(f"P{i + 1}: pause at {a0 / SR:.2f}s {cur:.2f}s -> {pe['cap']:.2f}s")
        return x
    k, j = max(runs, key=lambda q: q[1] - q[0]); cur = (j - k) * hop
    new = max(.05, pe["set"]) if "set" in pe else max(.05, cur + pe.get("delta", 0))
    a0, a1 = k * n, j * n; mid = (a0 + a1) // 2; keep = int(new * SR)
    if keep <= a1 - a0: y = np.concatenate([x[:a0 + keep // 2], x[a1 - (keep - keep // 2):]])  # keep both edges of the pause
    else: y = np.concatenate([x[:mid], np.zeros(keep - (a1 - a0), np.float32), x[mid:]])
    print(f"P{i + 1}: pause at {a0 / SR:.2f}s {cur:.2f}s -> {new:.2f}s"); return y


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("dir"); ap.add_argument("--voice"); ap.add_argument("--rate"); ap.add_argument("--gap", type=float, default=.22)
    a = ap.parse_args()
    D = Path(a.dir); cfg = json.loads((D / "script.json").read_text()); v = cfg.get("voice", {})
    voice, rate = a.voice or v.get("voice", "id-ID-ArdiNeural"), a.rate or v.get("rate", "+10%")
    tk = D / "takes"; tk.mkdir(exist_ok=True)
    env = {**os.environ, "SSL_CERT_FILE": os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt")}
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    parts = []
    for i, p in enumerate(cfg["passages"]):
        mp3 = tk / f"edge_{voice}_{i:02d}.mp3"
        if not mp3.exists() or mp3.stat().st_size == 0:
            cmd = ["edge-tts", "--voice", voice, f"--rate={rate}", "--text", spoken(p), "--write-media", str(mp3)]
            if proxy: cmd[1:1] = ["--proxy", proxy]
            subprocess.run(cmd, check=True, env=env, capture_output=True)
        raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", str(mp3), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).copy()
        on = np.where(np.abs(x) > .01)[0]  # trim each passage's own lead/tail silence, keep 40 ms
        if len(on): x = x[max(0, on[0] - int(.04 * SR)):on[-1] + int(.04 * SR)]
        pe = v.get("pauses", {}).get(str(i))
        if pe: x = edit_pause(x, pe, i)
        gap = v.get("gaps_before", {}).get(str(i + 1), v.get("gap", a.gap))  # silence after this passage
        parts += [x, np.zeros(int(gap * SR), np.float32)]
        print(f"P{i + 1}: {len(x) / SR:.2f}s  {spoken(p)}")
    out = tk / "edge.wav"; sf.write(out, np.concatenate(parts[:-1]), SR)
    seg, t = [], 0.0  # passage boundaries in edge.wav time, for per-passage forced alignment
    for k in range(0, len(parts) - 1, 2): d = len(parts[k]) / SR; seg.append({"p": k // 2, "start": round(t, 3), "end": round(t + d, 3)}); t += d + len(parts[k + 1]) / SR
    (tk / "edge_segments.json").write_text(json.dumps(seg))
    print(f"-> {out}  ({sum(len(p) for p in parts[:-1]) / SR:.2f}s, voice {voice}, rate {rate})")


if __name__ == "__main__":
    main()
