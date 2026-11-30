"""Pause edits on voice.wav after tools/voice.py (run from this folder): answer beat before passage 5, shorter pause after
'fakta', ~0.32 s before 'Komen', and per-word re-timing of chosen passages from a Whisper pass on just that stretch.
Keeps words.json and env.json in step. Re-run after every voice.py run."""
import subprocess, json, numpy as np, os
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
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
def insert(at, dur):
    global pcm
    pcm = np.concatenate([pcm[:int(at * SR)], np.zeros(int(dur * SR), np.float32), pcm[int(at * SR):]]); shift(at, dur); k = int(at * fps); env['env'][k:k] = [0.0] * int(dur * fps)
def cut(at, dur):
    global pcm
    pcm = np.concatenate([pcm[:int(at * SR)], pcm[int(at * SR) + int(dur * SR):]]); shift(at, -dur); k = int(at * fps); del env['env'][k:k + int(dur * fps)]
def word(text, n=1):
    k = 0
    for w in ws:
        if w['w'].lower().strip('.,?!') == text:
            k += 1
            if k == n: return w
# 1. answer beat before passage 5
p5 = [w for w in ws if w['p'] == 5][0]['s']; a, b = quiet(p5 - .9, p5 + .02); insert((a + b) / 2, .55); print('answer beat +0.55 s')
# 2. pause after 'fakta' to ~2/3 (the "two dots" read)
o4 = word('orang', 4)['s']; a, b = quiet(o4 - 1.4, o4 + .02); keep = (b - a) * .62
if b - a - keep > .1: cut(a + keep / 2, b - a - keep); print('fakta pause', round(b - a, 2), '->', round(keep, 2))
# 3. ~0.32 s before 'Komen'
ko = word('komen')['s']; a, b = quiet(ko - 1.4, ko + .02)
if b - a - .32 > .12: cut(a + .16, b - a - .32); print('pre-Komen pause', round(b - a, 2), '-> 0.32')
# 3b. inside each line: any quiet run over 0.55 s shrinks to 0.4 s (the panik line keeps its own read; 'semenit. Kepercayaan' to 0.25 s)
for w in list(ws):
    nxt = ws[ws.index(w) + 1] if ws.index(w) + 1 < len(ws) else None
    if not nxt or nxt['p'] != w['p'] or w['p'] == 5 or not w['w'].endswith((',', '.', '?')): continue
    a, b = quiet(w['e'] - .1, nxt['s'] + .02); keep = .25 if nxt['w'].lower().startswith('kepercayaan') else .4
    if b - a > keep + .12: cut(a + keep / 2, b - a - keep); print('trim', w['w'], '->', nxt['w'], round(b - a, 2), '->', keep)
# 4. re-time passages whose words the full-file aligner squeezed, from a Whisper pass on that stretch only
from faster_whisper import WhisperModel
M = WhisperModel('small', device='cpu', compute_type='int8')
hop = 160; x16 = np.interp(np.arange(0, len(pcm), SR / 16000), np.arange(len(pcm)), pcm).astype(np.float32)
e16 = np.sqrt(np.convolve(x16 ** 2, np.ones(hop) / hop, 'same')[::hop] + 1e-12); loud = 20 * np.log10(e16 / e16.max()) > -40
for p in [6]:
    pw = [w for w in ws if w['p'] == p]; a = pw[0]['s'] - .25; b = pw[-1]['e'] + .3
    seg, _ = M.transcribe(x16[int(a * 16000):int(b * 16000)], language='id', word_timestamps=True)
    hw = [(h.start + a, h.end + a, h.word.strip()) for s in seg for h in s.words]
    print('  heard:', [h[2] for h in hw])
    i = 0; merged = []
    for w in pw:   # a hyphenated script word (kakek-nenek) may be heard as two words: merge them
        n = w['w'].count('-') + 1 if len(hw) > len(pw) else 1
        grp = hw[i:i + n]; i += n
        if grp: merged.append((grp[0][0], grp[-1][1]))
    hw = merged if i == len(hw) else [(h[0], h[1]) for h in hw]
    if len(hw) == len(pw):
        for w, (s0, e0) in zip(pw, hw):
            i = int(s0 * 100)
            while i < len(loud) and not loud[i] and i / 100 < e0 - .04: i += 1
            w['s'] = round(max(s0, i / 100), 3); w['e'] = round(e0, 3)
        print('re-timed passage', p, [(w['w'], w['s']) for w in pw])
    else: print('passage', p, 'heard', len(hw), 'words vs', len(pw), ': left as is')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', 'voice.wav'], input=pcm.astype(np.float32).tobytes(), check=True)
# mix.wav is what tools/sfx.py layers SFX onto: it must carry the same edited voice
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', 'mix.wav'], input=pcm.astype(np.float32).tobytes(), check=True)
W['duration'] = round(len(pcm) / SR, 3); json.dump(W, open('words.json', 'w'), ensure_ascii=False, indent=1); json.dump(env, open('env.json', 'w'))
print('duration', W['duration'])
