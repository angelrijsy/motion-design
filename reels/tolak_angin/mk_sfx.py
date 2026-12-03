"""Soft SFX anchored to word times: pen scratches when ink writes, a page glide between sketchbook panels,
coins, the robot's roll-in, stamp and typing. No bed under the voice. Run, then tools/sfx.py."""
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
for w, n in [('Namanya', 1), ('Tapi', 2), ('Dulu', 1), ('Terus', 1), ('Tiba-tiba', 1), ('Dan', 1), ('Cuma', 1), ('Jadi', 2)]:
    a(T(w, n) - .42, 'swish', .22, .5)                       # camera glides to the next sketchbook panel
a(T('nggak') - .04, 'pen', .45, .4); a(T('beli'), 'kaching', .3)
a(T('masuk') - .05, 'pen', .35, .45); a(T('kedokteran') - .05, 'pen', .3, .45); a(T('nggak', 2) - .05, 'pen', .3, .3); a(T('ketemu') + .2, 'pop', .3)
a(T('puluhan') - .05, 'pen', .3, .5); a(T('Tolak') - .05, 'pen', .35, .45); a(T('Tolak'), 'ding', .25)
a(T('minuman') - .05, 'pen', .3, .5); a(T('minuman', 2) - .05, 'pen', .3, .5); a(T('kampung') + .15, 'pen', .35, .25)
a(T('keluarin') - .1, 'swish', .25, 1.2)
for w, n in [('Orang', 1), ('Pintar', 1), ('Minum', 1), ('Tolak', 2)]: a(T(w, n) - .05, 'pen', .3, .3)
a(T('Tolak', 2) + .05, 'pop', .35)
a(T('lagi'), 'pen', .35, .2); a(T('pinter') - .05, 'pen', .35, .3); a(T('pinter') + .2, 'pop', .3)
a(T('nggak', 4) - .05, 'pen', .3, .35); a(T('ngoreksi') - .05, 'pen', .3, .35)
a(T('masuk', 2) - .05, 'pop', .3); a(T('masuk', 3) - .05, 'pop', .3)
a(T('AI') - .3, 'whoosh', .3, .5); a(T('bener') - .05, 'pop', .3)
a(T('ngoreksi', 2), 'stamp', .55); a(T('ngoreksi', 2) + .15, 'type', .3, .4)
a(T('sesama') - .05, 'pen', .3, .5); a(T('ngikutin') - .05, 'pop', .3); a(T('bahasa') - .05, 'pop', .3)
a(T('tim') - .05, 'pen', .3, .4); a(T('tim', 2) - .05, 'pen', .3, .4); a(T('kerokan') + .1, 'ding', .3)
E.sort(key=lambda e: e['t']); json.dump(E, open(D / 'sfx.json', 'w'), indent=0); print(len(E), 'events')
