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
BOOST = {"stamp": .9, "whoosh": 1.3, "zip": 2.6, "type": 2.6, "pop": 2.6, "ding": 2.6, "boing": 2.6}  # measured: soft hits peak ~10-16 dB under the voice
add = lambda t, ty, g, **k: ev.append(dict(t=round(max(0, t), 3), type=ty, gain=round(g * BOOST[ty], 3), **k))


# section turns: a soft whoosh as the camera slides down the file
for w, n in [("juli", 1), ("harganya", 1), ("padahal", 1), ("terus", 1), ("orang", 3), ("bear", 3), ("iklan", 1), ("bear", 4)]:
    add(T(w, n) - .2, "whoosh", .22, len=.4)
# cover: headline pops, a camera flash on "kebal", the KATANYA stamp
add(0.17, "stamp", .55); add(T("yakin") - .05, "stamp", .4); add(T("kebal") - .02, "stamp", .55)
# 01 viral: typed date, PPKM label, phone, counter ticking
add(T("juli"), "type", .3, len=.55); add(T("ppkm") - .1, "pop", .3); add(T("video") - .25, "pop", .28); add(T("ditonton"), "type", .14, len=.5)
# 02 price: tag, strike, the new price slams
add(T("cuma") - .2, "pop", .3); add(T("dijual"), "zip", .22); add(T("17ribuan") - .02, "stamp", .55)
# 03 experts: the can bounces off the virus, the IDI card, two stamps
add(T("matiin"), "boing", .3); add(T("virusnya"), "pop", .25); add(T("obat"), "stamp", .6); add(T("vaksin"), "stamp", .6)
# 04 line-up: cans step in, spotlight ding
for i in (0, 4): add(T("terus") + .1 + i * .07, "pop", .12)
add(T("bear", 2), "ding", .22)
# 05 panic: the FAKTA card flies off, calm on "familiar"
add(T("fakta") + .25, "whoosh", .25, len=.5); add(T("familiar"), "ding", .26)
# 06 archive: photo, ads pinned, date stamp
add(T("bear", 3) + .1, "pop", .25); add(T("zaman") - .2, "pop", .2); add(T("zaman") + .05, "pop", .2); add(T("kakeknenek"), "stamp", .5)
# 07 time: the AI timer, calendar pages stacking, the stamp
add(T("iklan"), "type", .16, len=.5)
for i in (0, 8, 16): add(T("kepercayaan") + i * .08, "pop", .12)
add(T("puluhan") + .05, "stamp", .5)
# verdict: headline, HOAKS, two boxes, the stamp that can't decide, then lands on the comment line
add(T("laku") - .1, "pop", .25); add(T("hoaks"), "stamp", .7); add(T("salah", 1) - .1, "pop", .25); add(T("salah", 2) - .1, "pop", .25)
add(T("percaya") - .1, "whoosh", .18, len=.6); add(T("komen") - .25, "whoosh", .2, len=.4); add(T("komen") + .1, "type", .18, len=.9); add(T("komen") + 1.05, "pop", .25)
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
