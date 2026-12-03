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
for w, n in [('Namanya', 1), ('Tapi', 2), ('Dulu', 1), ('Terus', 1), ('Tiba-tiba', 1), ('Dan', 1), ('Mereka', 4)]:
    a(T(w, n) - .42, 'swish', .22, .5)                       # camera glides to the next sketchbook panel
a(T('nggak') - .04, 'pen', .45, .4); a(T('beli'), 'kaching', .3)
a(T('masuk') - .05, 'pen', .35, .45); a(T('kedokteran') - .05, 'pen', .3, .45); a(T('nggak', 2) - .05, 'pen', .3, .3); a(T('ini', 2) - .1, 'pen', .25, .35)
a(T('puluhan') - .05, 'pen', .3, .5); a(T('Tolak') - .05, 'pen', .35, .45); a(T('Tolak'), 'ding', .25)
a(T('minuman') - .05, 'pen', .3, .5); a(T('kampung') - .05, 'pen', .3, .4); a(T('kampung') + .3, 'pen', .35, .25)
a(T('keluarin') - .1, 'swish', .25, 1.2)
for w, n in [('Orang', 2), ('Pintar', 1), ('Minum', 1), ('Tolak', 2)]: a(T(w, n) - .05, 'pen', .3, .3)
a(T('Tolak', 2) + .05, 'pop', .35)
a(T('Jadi') + .35 - .42, 'swish', .22, .5)
a(T('lagi'), 'pen', .35, .2); a(T('pinter') - .05, 'pen', .35, .3); a(T('pinter') + .2, 'pop', .3)
a(T('nggak', 4) - .05, 'pen', .3, .35); a(T('ngoreksi') - .05, 'pen', .3, .35)
a(T('masuk', 2) - .05, 'pop', .3); a(T('masuk', 3) - .05, 'pop', .3)
a(T('angin', 5) + .05, 'pen', .35, .22)
a(T('jualan') - .25, 'pen', .3, .45); a(T('obat') + .15, 'pen', .4, .2); a(T('jualan', 2) - .05, 'pen', .3, .3); a(T('bahasa') - .05, 'pen', .35, .4); a(T('bahasa') + .1, 'pop', .3)
a(T('tim') - .05, 'pen', .3, .4); a(T('tim', 2) - .05, 'pen', .3, .4); a(T('kerokan') + .1, 'ding', .3)
E.sort(key=lambda e: e['t']); json.dump(E, open(D / 'sfx.json', 'w'), indent=0); print(len(E), 'events')
