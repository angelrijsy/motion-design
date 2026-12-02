"""Soft SFX cues anchored to word times: ~1 event per visible action, silence before the reveal,
only one warm ding in the quiet bedroom beat. Run: python3 reels/pocari_sweat/mk_sfx.py, then tools/sfx.py."""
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
a(T('Minuman'), 'stamp', .45); a(T('wajib'), 'pop', .5); a(T('DBD'), 'stamp', .55); a(T('lahir'), 'pop', .45); a(T('infus'), 'stamp', .65)
a(T('Ceritanya') - .24, 'swish', .3, .5); a(T('diare') - .05, 'boing', .45); a(T('Meksiko') - .05, 'pop', .4)
a(T('Dia') - .34, 'whoosh', .4, .5); a(T('kantong') - .05, 'boing', .35)
a(T('Kebetulan') - .1, 'whoosh', .35, .7); a(T('pabrik'), 'stamp', .4); a(T('mikir') - .05, 'pop', .45); a(T('enak'), 'ding', .35)
a(T('Tahun') - .1, 'whoosh', .3, .5); a(T('1980'), 'stamp', .8)
a(T('lahirlah'), 'pop', .55)
a(T('Pocari') - .06, 'whoosh', .35, .35); a(T('Pocari'), 'ding', .5); a(T('Sweat'), 'stamp', .4)
a(T('aneh') - .06, 'zip', .6); a(T('aneh') + .18, 'pop', .4); a(T('biasa') - .15, 'pop', .35); a(T('biasa') + .3, 'boing', .35)
a(T('kok'), 'pop', .4); a(T('minuman', 2), 'pop', .4); a(T('sakit'), 'pop', .45)
a(T('Tahun', 2) - .3, 'swish', .3, .5); a(T('2010'), 'stamp', .7); a(T('kasus') - .25, 'pop', .35); a(T('naik'), 'pop', .45)
a(T('Pocari', 2) - .15, 'whoosh', .35, .8); a(T('jangan'), 'stamp', .5); a(T('sampe'), 'pop', .35); a(T('dehidrasi'), 'stamp', .4)
a(T('Dia', 3) - .4, 'whoosh', .25, .6)
a(T('lupain') - .1, 'ding', .22)
a(T('Jujur') - .15, 'whoosh', .25, .6)
for w, n in [('pas', 5), ('DBD', 3), ('keluarga', 2), ('ngasih', 1), ('minum', 3)]: a(T(w, n), 'pop', .4)
a(T('apa'), 'stamp', .55); a(T('Komen'), 'pop', .5)
a(T('Kebetulan') + .4, 'whoosh', .3, .6)
E.sort(key=lambda e: e['t']); json.dump(E, open(D / 'sfx.json', 'w'), indent=0); print(len(E), 'events')
