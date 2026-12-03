"""Soft SFX cue list for jakarta_ngaku: ~1 event per on-screen action, anchored to the same words as scene.js.
Run from this folder: python3 mk_sfx.py  ->  sfx.json   (then: python3 tools/sfx.py reels/jakarta_ngaku)"""
import json, re
W = json.load(open("words.json"))["words"]
cl = lambda s: re.sub(r"[^\w]", "", s.lower())
def T(w, n=1):
    k = 0
    for x in W:
        if cl(x["w"]) == cl(w):
            k += 1
            if k == n: return x["s"]
    raise SystemExit(f"missing {w} {n}")
def E(w, n=1):
    k = 0
    for x in W:
        if cl(x["w"]) == cl(w):
            k += 1
            if k == n: return x["e"]
    raise SystemExit(f"missing {w} {n}")
ev = []
BOOST = {"stamp": 1.6, "whoosh": 1.5, "zip": 3.4, "type": 3.2, "pop": 3.4, "ding": 4.2, "boing": 3.2}  # measured: soft hits peak ~10-16 dB under the voice
add = lambda t, ty, g, **k: ev.append(dict(t=round(max(0, t), 3), type=ty, gain=round(g * BOOST[ty], 3), **k))

# hook: logo cards land (a soft patter, not a burst), "JAKARTA?" stamp, cards flick face-down in the pause,
# shuffle on "Cuma", seven leave on "satu", a pen ring on "bener"
for i in range(0, 8, 2): add(.02 + i * .035, "pop", .16)
add(T("jakarta") - .05, "stamp", .5)
for i in range(8): add(E("jakarta") + .12 + i * .1 + .1, "pop", .1)
add(T("cuma") - .05, "whoosh", .22, len=.35)
add(T("satu"), "whoosh", .3, len=.45)
add(T("bener"), "type", .2, len=.35)
# hook: Jakarta's patch slams onto Java (shadow lands first), whip to Malang
add(T("malang") + .02, "whoosh", .38, len=.5)
# each region: tear (zip) + the flap flung away (short whoosh) + brand slip slapped down (soft thump)
regions = [("rame", "itu", None), ("sosro", None, "1940"), ("aerostreet", None, None), ("eiger", None, None), ("kapal", "api", None)]
tears = {"rame": T("rame"), "sosro": T("sosro"), "aerostreet": T("aerostreet") - .05, "eiger": T("eiger") - .05, "kapal": T("kapal") - .05}
slips = {"rame": T("itu") + .05, "sosro": E("sosro") + .06, "aerostreet": T("aerostreet") + .2, "eiger": T("eiger") + .16, "kapal": T("api")}
for k in tears:
    add(tears[k], "zip", .32); add(tears[k] + .12, "whoosh", .22, len=.35); add(slips[k], "stamp", .32)
# camera whips between cities
for w, n in [("slawi", 1), ("klaten", 1), ("bandung", 1), ("surabaya", 1), ("jakarta", 2)]: add(T(w, n) - .3 + .2, "whoosh", .3, len=.45)
# Slawi: scissors snip along the dotted line, year tag pops on
add(T("ngasih", 2), "type", .32, len=max(.3, T("sosro") - .12 - T("ngasih", 2)))
add(T("1940"), "pop", .38)
# Jakarta's one brand: slip thump + a small ding on SATU!
add(T("kopi") - .08, "whoosh", .2, len=.3); add(T("kopi") + .14, "stamp", .4); add(T("kenangan"), "ding", .26)
# drop to Pati, the peanuts pop up, both point at the Pati dot, a short fight cloud, the court inset, Katom slip, verdict stamp, peace
add(E("kenangan") + .15, "whoosh", .42, len=.7)
add(T("garuda"), "boing", .3); add(T("kelinci"), "boing", .26)
add(T("mereka"), "stamp", .32)
for i in range(3): add(T("bikin") + i * .17, "pop", .2)
add(T("mahkamah") - .05, "stamp", .45)
add(T("soal"), "pop", .3)
add(T("menang") - .4, "whoosh", .34, len=.4); add(T("menang"), "stamp", .85)
add(T("2008"), "pop", .32); add(T("berdamai"), "ding", .28)
# Jakarta in the shop window, pull back to the page, the '?' patch, scissors snap on 'Komen'
add(T("jadi") - .3 + .25, "whoosh", .32, len=.5); add(T("etalase"), "stamp", .45)
add(T("dapurnya"), "whoosh", .3, len=.6)
add(T("kota") - .3 + .25, "whoosh", .3, len=.5); add(T("nyumbang"), "pop", .36)
add(T("komen"), "type", .26, len=.35)
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
