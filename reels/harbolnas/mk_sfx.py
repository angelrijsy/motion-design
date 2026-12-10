"""Toy game-show SFX anchored to word times (one soft event per action, no bed under the voice). Run, then tools/sfx.py."""
import json, re, math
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
    if gain is not None: e["gain"] = round(min(1.0, gain * (2.0 if typ in ('type', 'swish', 'whoosh') else 4.0)), 3)   # r2: SFX were 25-45 dB under the VO
    if L is not None: e["len"] = L
    E.append(e)
cut = lambda w, n=1: math.ceil((T(w, n) - .05) * 30) / 30
# round cards: a soft whoosh in, a ding when the year lands
for w, n, yr in [('Konon', 1, ('1993', 1)), ('Tahun', 2, ('2009', 1)), ('Tahun', 3, ('2012', 1)), ('Tahun', 4, ('lalu', 1)), ('Desember', 1, ('balik', 1))]:
    a(cut(w, n) - .2, 'whoosh', .22, .4); a(T(*yr) + .05, 'ding', .2)
# cold open
a(0.0, 'pop', .3); a(T('11.11') - .02, 'stamp', .3); a(T('hari') - .05, 'swish', .18, .3); a(T('jomblo') - .02, 'boing', .3)
# 1993 students
for i in (0, 2): a(T('mahasiswa') + i * .16 - .01, 'pop', .16)
a(T('Hari', 2) - .05, 'pop', .25); a(T('11.11', 2) - .02, 'stamp', .28)
# lidi
a(cut('Soalnya'), 'pop', .22); a(T('satunya'), 'pop', .2); a(T('empat') + .05, 'zip', .3); a(T('lidi') - .02, 'stamp', .22)
for i in (0, 3): a(T('Berdiri') + i * .1, 'pop', .12)
a(T('sendiri-sendiri') + .02, 'boing', .25)
# 2009
a(T('Alibaba') - .02, 'boing', .25); a(T('peluang') - .01, 'ding', .25)
a(T('Hari', 3) - .05, 'pop', .25); a(T('dijadiin'), 'swish', .16, .3); a(T('diskon', 2) - .02, 'stamp', .3)
for i in (0, 13, 26): a(T('Yang') + .1 + i * .027, 'pop', .1)
a(T('toko') + .05, 'boing', .2)
# 50 juta
a(T('Hasilnya?') + .05, 'pop', .25); a(T('Sekitar'), 'type', .15, .6); a(T('50 juta') + .35, 'kaching', .3); a(T('sehari.') - .02, 'stamp', .25)
# 2012 split stage
for i in range(3): a(T('toko', 2) + i * .12 - .01, 'pop', .15)
a(T('kalah') - .02, 'stamp', .22); a(T('Cyber') - .02, 'boing', .22); a(T('Amerika.') - .02, 'pop', .2)
a(T('Lahirlah') + .1, 'zip', .25); a(T('Harbolnas,') - .02, 'stamp', .3); a(T('12.12.') - .02, 'kaching', .28)
# 2025 / 2026 bars
a(T('transaksinya'), 'type', .14, .9); a(T('Rp36,4 triliun.') + .4, 'ding', .25)
for i in (0, 6): a(T('seminggu') + i * .065, 'pop', .12)
a(T('targetnya'), 'zip', .2); a(T('Rp40 triliun.') - .02, 'stamp', .28)
# twist
a(T('kembar') - .02, 'ding', .18); a(T('angka.', 2) - .02, 'boing', .25)
t0 = cut('Yang', 2)
for k in range(3): a(t0 + k, 'pop', .1)
a(T('buru-buru') - .05, 'whoosh', .18, .5); a(T('jam') - .02, 'stamp', .25); a(T('jalan') + .02, 'pop', .18)
# quiz
a(T('checkout') - .02, 'pop', .22); a(T('butuh') - .01, 'ding', .2); a(T('tanggalnya') + .05, 'stamp', .18)   # the closing chord of the music lands after 'cantik.'
E.sort(key=lambda e: e['t']); json.dump(E, open(D / 'sfx.json', 'w'), indent=0); print(len(E), 'events')
