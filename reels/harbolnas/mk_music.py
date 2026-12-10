"""Subtle original music bed for the Harbolnas reel (synthesized here, no samples, no copyrighted music).
Soft marimba arpeggio on a generic IV-V-iii-vi loop in C, a soft round kick on beats 1 and 3, a pluck bass.
Sits about 17 dB under the voice (RMS), ducks a further 6 dB while someone speaks, fades in, and ends on a
C major marimba roll + bell just after the last word ('cantik.') so the reel closes on a resolved chord.
Reads voice.wav + words.json, adds onto mix_sfx.wav, loudness-normalizes to about -14 LUFS / -1.5 dBTP,
writes mix.wav."""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf

D = Path(__file__).parent
SR = 48000
words = json.loads((D / 'words.json').read_text())
W = [w for p in words['passages'] for w in p['words']] if 'passages' in words else words['words']
last_end = max(w['e'] for w in W)
TAIL = 1.0
N = int((words.get('duration', last_end) + TAIL) * SR)
t_all = np.arange(N) / SR
music = np.zeros(N)

def note(f): return 440 * 2 ** ((f - 69) / 12)

def marimba(m, dur=.5, amp=1.):
    n = int(dur * SR); t = np.arange(n) / SR; f = note(m)
    env = np.exp(-t * 9) * (1 - np.exp(-t * 900))
    s = np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)
    return amp * s * env

def pluck(m, dur=.4, amp=1.):
    n = int(dur * SR); t = np.arange(n) / SR; f = note(m)
    env = np.exp(-t * 7) * (1 - np.exp(-t * 600))
    return amp * (np.sin(2 * np.pi * f * t) + .15 * np.sin(2 * np.pi * 2 * f * t)) * env

def kick(amp=1.):
    n = int(.22 * SR); t = np.arange(n) / SR
    f = 52 + 60 * np.exp(-t * 35)
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16)

def bell(m, dur=1.2, amp=1.):
    n = int(dur * SR); t = np.arange(n) / SR; f = note(m)
    return amp * (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 4)) * np.exp(-t * 3.2)

def put(x, at):
    i = int(at * SR)
    if i >= N: return
    seg = x[:N - i]; music[i:i + len(seg)] += seg

BPM = 112; beat = 60 / BPM; bar = 4 * beat
# IV - V - iii - vi in C (F, G, Em, Am): root (bass) + arpeggio tones
CHORDS = [(41, [65, 69, 72, 77]), (43, [67, 71, 74, 79]), (40, [64, 67, 71, 76]), (45, [69, 72, 76, 81])]
PAT = [0, 1, 2, 3, 2, 1, 2, 3]          # eighth-note arpeggio order
stop = last_end + .02                    # the loop stops as the last word ends; the stinger takes over
b = 0
while b * bar < stop:
    root, tones = CHORDS[b % 4]
    for k in range(8):
        at = b * bar + k * beat / 2
        if at >= stop: break
        put(marimba(tones[PAT[k]], amp=.55 if k % 2 == 0 else .38), at)
    for k in (0, 2):
        at = b * bar + k * beat
        if at < stop: put(kick(.5), at); put(pluck(root, amp=.6), at)
    put(pluck(root + 7, amp=.35), b * bar + 3 * beat) if b * bar + 3 * beat < stop else None
    b += 1

# gentle fade-out of the loop over the last 0.12 s before the stinger
fo = (t_all > stop - .12) & (t_all < stop)
music[fo] *= np.linspace(1, 0, fo.sum())
music[t_all >= stop] = 0

# closing stinger: C major roll + bell (resolves the loop, wraps the video)
st = last_end + .06
for i, m in enumerate([60, 64, 67, 72, 76]):
    put(marimba(m, dur=1.1, amp=.55), st + i * .035)
put(pluck(36, dur=1.0, amp=.8), st); put(kick(.55), st)
put(bell(84, amp=.35), st + .05)

# fade in
fi = int(.6 * SR); music[:fi] *= np.linspace(0, 1, fi)

# level + ducking against the voice
voice, sr = sf.read(D / 'voice.wav'); assert sr == SR
if voice.ndim > 1: voice = voice.mean(1)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
win = int(.05 * SR)
venv = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, 'same'))
speech = venv > .02
hold = int(.4 * SR)   # keep the duck through short pauses: no pumping between words
speech = np.convolve(speech.astype(float), np.r_[np.zeros(hold), np.ones(hold + 1)], 'same') > 0
# smooth the duck gain (attack 40 ms, release 250 ms)
g = np.where(speech, 10 ** (-6 / 20), 1.)
sm = np.empty_like(g); cur = 1.
a_att, a_rel = np.exp(-1 / (.04 * SR)), np.exp(-1 / (.25 * SR))
for i in range(N):
    a = a_att if g[i] < cur else a_rel
    cur = a * cur + (1 - a) * g[i]; sm[i] = cur
st_i = int(st * SR); sm[st_i:] = np.maximum(sm[st_i:], 1.)   # the stinger plays at full bed level

v_rms = np.sqrt(np.mean(voice[speech] ** 2))
m_rms = np.sqrt(np.mean(music[:st_i] ** 2))
music *= (v_rms / m_rms) * 10 ** (-17 / 20)   # judge r4: -24 vanished on phone speakers
music[st_i:] *= 10 ** (4 / 20)          # stinger +8 dB over the bed, still well under the VO peak
music *= sm

mix, sr = sf.read(D / 'mix_sfx.wav'); assert sr == SR
if mix.ndim > 1: mix = mix.mean(1)
mix = np.pad(mix, (0, max(0, N - len(mix))))[:N]
out = mix + music
sf.write(D / 'mix_music_raw.wav', out, SR)

# gentle de-ess (judge r5: 's' peaks at -3.7 dBFS), then two-pass loudnorm to about -14 LUFS / -1.5 dBTP
def ln(extra):
    return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(D / 'mix_music_raw.wav'), '-af',
                           'highshelf=f=7000:g=-3,loudnorm=I=-14:TP=-1.5:LRA=11' + extra, '-ar', str(SR)] +
                          (['-f', 'null', '-'] if 'print' in extra else [str(D / 'mix.wav'), '-y']),
                          capture_output=True, text=True)
r = ln(':print_format=json')
js = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1])
ln(f":measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}"
   f":measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
(D / 'mix_music_raw.wav').unlink()
print(json.dumps({'stinger_at': round(st, 3), 'len': round(N / SR, 3), 'in_LUFS': js['input_i'], 'in_TP': js['input_tp']}))
