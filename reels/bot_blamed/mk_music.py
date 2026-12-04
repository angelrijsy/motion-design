"""Original music bed for bot_blamed, synthesised in NumPy (no samples, no stock, no copied audio).
A D pedal under the whole film; the chord above it follows the story:
  Dm (the setup) -> Bb/D (refused: darker, a slow heartbeat starts) -> Gm/D (made them pay)
  -> A/D (the worst part: tension) -> Dm add9 building with a high shimmer (the demo vs real customers)
  -> under the closing question everything drops away to one thin high tone.
Kept about 20 dB under the voice and ducked a further ~4 dB while he speaks, lowpassed, no noise.
Usage: python3 mk_music.py  (reads words.json + voice.wav, writes music.wav)"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

D = Path(__file__).parent
SR = 48000
def duck_env(v, depth=.45, att=.03, rel=.25):
    """Same ducking curve as tools/sfx.py: 1.0 in silence, (1-depth) under speech, smoothed."""
    hop = 480; n = len(v) // hop + 1; e = np.array([np.sqrt(np.mean(v[i*hop:(i+1)*hop]**2) + 1e-12) for i in range(n)])
    on = (e > np.percentile(e, 60) * .35).astype(float); g = np.ones(n); cur = 1.0
    for i in range(n):
        tgt = 1 - depth * on[i]; k = att if tgt < cur else rel; cur += (tgt - cur) * min(1, (hop / SR) / k); g[i] = cur
    return np.interp(np.arange(len(v)), np.arange(n) * hop, g)

W = json.loads((D / 'words.json').read_text())['words']
voice, _ = sf.read(D / 'voice.wav')
N = len(voice); t = np.arange(N) / SR

def T(word, n=1):
    c = 0
    for w in W:
        if w['w'].strip('.,?!…"').lower().replace('’', "'") == word:
            c += 1
            if c == n: return w['s']
    raise KeyError(word)

K = dict(refused=T('refused'), pay=T('pay', 2), worst=T('worst'), demo=T('demo'), isnt=T("isn't"), so=T('so', 3))
END = N / SR - 0.2  # the film is cut 0.2 s before the end of voice.wav (render --tail -0.2)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)  # midi -> Hz
D2, A2, D3, F3, A3, E4 = 38, 45, 50, 53, 57, 64
Bb2, Bb3, G2, G3, Cs3, E3 = 46, 58, 43, 55, 49, 52

def tone(f, amp=1.0, harm=6, det=.0015):
    """Warm pad voice: 3 slightly detuned copies, soft harmonic roll-off, random phases."""
    rng = np.random.default_rng(int(f * 100))
    out = np.zeros(N)
    for d in (-det, 0, det):
        for h in range(1, harm + 1):
            out += np.sin(2 * np.pi * f * (1 + d) * h * t + rng.random() * 6.28) / h ** 1.4
    return out * amp / 3

def window(a, b, fade=.9):
    """1 inside [a, b], raised-cosine fades of `fade` s at both ends."""
    up = np.clip((t - (a - fade / 2)) / fade, 0, 1); dn = np.clip(((b + fade / 2) - t) / fade, 0, 1)
    return (np.sin(np.minimum(up, dn) * np.pi / 2)) ** 2

sections = [  # (start, end, notes, gain)
    (-1, K['refused'] - .45, [D3, F3, A3], .55),
    (K['refused'] - .45, K['pay'] - .3, [Bb2, D3, F3, Bb3], .62),
    (K['pay'] - .3, K['worst'] - .25, [G2, D3, G3, Bb3], .62),
    (K['worst'] - .25, K['demo'] - .35, [A2, Cs3, E3, A3], .66),
    (K['demo'] - .35, K['so'] - .25, [D3, F3, A3, E4], .7),
]
pad = np.zeros(N)
for a, b, notes, g in sections:
    w = window(a, b)
    for m in notes: pad += tone(hz(m), g) * w
# slow build through the demo / real customers section, peak on "isn't"
build = 1 + .45 * np.clip((t - K['demo']) / max(.1, K['isnt'] - K['demo']), 0, 1) * (t < K['so'])
pad *= build
pad = sosfilt(butter(2, 1300, 'low', fs=SR, output='sos'), pad)

# the pedal: D2 + its fifth, the whole film until the question, then it thins out
pedal = (tone(hz(D2), .9, harm=4) + tone(hz(A2), .35, harm=3)) * window(-1, K['so'] + .3, 1.4)
pedal = sosfilt(butter(2, 500, 'low', fs=SR, output='sos'), pedal)

# high shimmer in the demo section (soft sines with slow tremolo), and one thin tone under the question
shimmer = sum(np.sin(2 * np.pi * hz(m) * t) for m in (69, 74, 76)) / 3
shimmer *= (.5 + .5 * np.sin(2 * np.pi * .7 * t)) * window(K['demo'] + .4, K['so'] - .3, 1.2) * .22
held = (np.sin(2 * np.pi * hz(74) * t) + .4 * np.sin(2 * np.pi * hz(81) * t)) * window(K['so'] - .2, END - .6, 1.0) * .14

# heartbeat: soft low lub-dub, from the refusal to the payoff, again from the demo to "isn't"
beat = np.zeros(N)
def lubdub(at, g):
    for off, gg in ((0, 1), (.27, .65)):
        i = int((at + off) * SR); L = int(.3 * SR)
        if i + L > N: return
        tt = np.arange(L) / SR
        beat[i:i + L] += gg * g * (np.sin(2 * np.pi * 55 * tt) + .35 * np.sin(2 * np.pi * 110 * tt)) * np.exp(-tt / .07) * np.minimum(1, tt / .004)
for a, b, bpm, g in ((K['refused'] - .1, K['pay'] - .2, 64, .7), (K['demo'], K['isnt'] + .2, 72, .85)):
    x = a
    while x < b: lubdub(x, g * (.6 + .4 * (x - a) / max(.1, b - a))); x += 60 / bpm

music = pad * .5 + pedal * .9 + shimmer + held + beat * .9
music *= np.clip(t / 1.2, 0, 1) * np.clip((END - t) / .5, 0, 1)  # fade in over 1.2 s, out by the cut

# level: ~20 dB under the voice's speech RMS, then ducked ~4 dB while he speaks
frames = voice[: len(voice) // 480 * 480].reshape(-1, 480); fr = np.sqrt((frames ** 2).mean(1))
v_rms = np.sqrt(np.mean(fr[fr > np.percentile(fr, 60) * .35] ** 2))
m_rms = np.sqrt(np.mean(music[(t > 1) & (t < K['so'])] ** 2))
music *= v_rms * 10 ** (-20 / 20) / m_rms
music *= duck_env(voice, depth=.37)
sf.write(D / 'music.wav', music.astype(np.float32), SR)
print(json.dumps({'music_vs_voice_db': round(20 * np.log10(np.sqrt(np.mean(music[(t > 1) & (t < K['so'])] ** 2)) / v_rms), 1),
                  'peak': round(float(np.abs(music).max()), 3), 'K': {k: round(v, 2) for k, v in K.items()}}))
