"""Soft SFX anchored to word times (one soft event per action, no bed under the voice). Run, then tools/sfx.py."""
import json, re
from pathlib import Path
D = Path(__file__).parent
W = json.load(open(D / 'words.json'))['words']
cl = lambda w: re.sub(r'[^\w]', '', w.lower())
def T(w, n=1):
    k = 0
    for x in W:
        if cl(x['w']) == cl(w):
            k += 1
            if k == n: return x['s']
    raise SystemExit('missing ' + w)
E = []
def a(t, typ, gain=None, L=None):
    e = {"t": round(max(0, t), 3), "type": typ}
    if gain is not None: e["gain"] = gain
    if L is not None: e["len"] = L
    E.append(e)
# panel glides
for w, n, d in [('Netizen', 1, 0), ('padahal', 1, 0), ('Yang', 1, 0), ('Jadi', 1, 0), ('Rengginang', 2, 0), ('Kalengnya', 3, 0), ('Kesimpulannya', 1, 0), ('Jadi', 2, 0)]:
    a(T(w, n) - .42, 'swish', .2, .5)
# 1 hook
a(.12, 'stamp', .35); a(T('aneh') - .03, 'pop', .35)
for i in range(4): a(T('rengginang') - .1 + i * .09, 'pop', .18)
a(T('bapaknya') - .05, 'zip', .5); a(T('ngilang') + .02, 'boing', .3)
# 2 memes
for w, n in [('Netizen', 1), ('sibuk', 1), ('bikin', 1), ('meme', 1), ('dan', 1), ('teori', 1)]: a(T(w, n), 'pop', .2)
# 3 painter
a(T('pelukisnya') - .08, 'stamp', .25); a(T('ditanya') - .25, 'zip', .4); a(T('soal') - .1, 'pop', .25)
a(T('Nggak') - .05, 'pen', .35, .35); a(T('alasan') - .05, 'pen', .3, .4); a(T('Bernardus') - .05, 'pen', .3, .5)
# 4 quote
a(T('Yang') - .05, 'pen', .3, .4); a(T('karena') - .05, 'pen', .3, .4); a(T('belanja') - .05, 'pen', .35, .3); a(T('belanja') + .15, 'kaching', .25)
# 5 painted
a(T('ibunya', 3) - .05, 'pen', .3, 1.0); a(T('dilukis') + .02, 'ding', .22); a(T('Bapaknya', 3) - .05, 'zip', .4); a(T('Nggak', 2), 'pen', .4, .3)
# 6 rengginang / emak
a(T('Rengginang', 2) - .1, 'stamp', .25); a(T('Guan', 2) + .1, 'pen', .4, .25); a(T('sayang') - .02, 'pop', .3)
for i in range(3): a(T('kalengnya', 2) + i * .06, 'pop', .15)
# 7 parallel
a(T('Kalengnya', 3) - .1, 'stamp', .22); a(T('kita'), 'zip', .35); a(T('rengginang', 3) - .05, 'pop', .3)
a(T('kita', 2), 'zip', .35)
for i in range(4): a(T('isi', 3) + i * .09, 'pop', .18)
# 8 insight
a(T('Kesimpulannya') - .02, 'pop', .3); a(T('ruang') - .2, 'pen', .3, .5)
for i in range(6): a(T('sering') + i * (T('ngisi') - T('sering')) / 5 - .1, 'pop', .16)
a(T('ngisi') + .05, 'ding', .25)
# 9 debate
a(T('kaleng') - .1, 'stamp', .25); a(T('sah') - .03, 'stamp', .35); a(T('biskuit') - .02, 'pop', .3); a(T('rengginang', 4) - .02, 'pop', .3)
a(T('Komen') - .05, 'zip', .35)
E.sort(key=lambda e: e['t']); json.dump(E, open(D / 'sfx.json', 'w'), indent=0); print(len(E), 'events')
