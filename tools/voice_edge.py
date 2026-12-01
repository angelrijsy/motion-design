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
        parts += [x, np.zeros(int(a.gap * SR), np.float32)]
        print(f"P{i + 1}: {len(x) / SR:.2f}s  {spoken(p)}")
    out = tk / "edge.wav"; sf.write(out, np.concatenate(parts[:-1]), SR)
    print(f"-> {out}  ({sum(len(p) for p in parts[:-1]) / SR:.2f}s, voice {voice}, rate {rate})")


if __name__ == "__main__":
    main()
