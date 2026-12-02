"""Pause edits after tools/voice.py (run from this folder): sentence pauses inside a line -> 0.45 s, the 'Alfamart?' beat -> 0.6 s.
Never touches a word (cuts only inside < -45 dB runs). Writes voice.wav AND mix.wav, keeps words.json + env.json in step."""
import subprocess, json, numpy as np
SR = 48000
pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', 'voice.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
W = json.load(open('words.json')); ws = W['words']; env = json.load(open('env.json')); fps = env['fps']
def shift(t0, dt):
    for w in ws:
        if w['s'] >= t0: w['s'] = round(w['s'] + dt, 3); w['e'] = round(w['e'] + dt, 3)
def quiet(a, b):
    hop = 480; e = np.array([np.abs(pcm[i:i + hop]).max() for i in range(int(a * SR), int(b * SR), hop)]); q = 20 * np.log10(e + 1e-9) < -45
    best = (0, 0); i = 0
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i > best[1] - best[0]: best = (i, j)
            i = j
        else: i += 1
    return a + best[0] / 100, a + best[1] / 100
def cut(at, dur):
    global pcm
    pcm = np.concatenate([pcm[:int(at * SR)], pcm[int(at * SR) + int(dur * SR):]]); shift(at, -dur); k = int(at * fps); del env['env'][k:k + int(dur * fps)]
for k in range(len(ws) - 1):
    w, nx = ws[k], ws[k + 1]
    if nx['p'] != w['p'] or not w['w'].endswith(('.', '?', '!')): continue
    keep = .6 if w['w'].lower().startswith('alfamart?') else .45
    a, b = quiet(w['e'] - .1, nx['s'] + .02)
    if b - a > keep + .08: cut(a + keep / 2, b - a - keep); print(f"{w['w']} -> {nx['w']}: {b - a:.2f} -> {keep}")
for f in ('voice.wav', 'mix.wav'):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f], input=pcm.astype(np.float32).tobytes(), check=True)
W['duration'] = round(len(pcm) / SR, 3); json.dump(W, open('words.json', 'w'), ensure_ascii=False, indent=1); json.dump(env, open('env.json', 'w'))
print('duration', W['duration'])
