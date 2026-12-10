"""Soft SFX cue list for keranjang_1212: ~1 event per on-screen action, anchored to the same words as scene.js.
Run from this folder: python3 mk_sfx.py  ->  sfx.json   (then: cp voice.wav mix.wav; python3 tools/sfx.py reels/keranjang_1212)"""
import json, re
W = json.load(open("words.json"))["words"]
cl = lambda s: re.sub(r"[^\w]", "", s.lower())
def T(w, n=1, key="s"):
    k = 0
    for x in W:
        if cl(x["w"]) == cl(w):
            k += 1
            if k == n: return x[key]
    raise SystemExit(f"missing {w} {n}")
E = lambda w, n=1: T(w, n, "e")
ev = []
BOOST = {"stamp": 2.9, "whoosh": 1.5, "zip": 3.4, "type": 3.2, "pop": 3.4, "ding": 7.0, "boing": 3.2, "swish": 2.0, "kaching": 2.4}
add = lambda t, ty, g, **k: ev.append(dict(t=round(max(0, t), 3), type=ty, gain=round(g * BOOST[ty], 3), **k))
# brands: (word, answer word, n, city word or None)
BR = [("polytron", "lokal", 1, "kudus"), ("lea", "lokal", 2, "tangerang"), ("terrypalmer", "lokal", 3, "palmerah"),
      ("sanken", "lokal", 4, None), ("hanasui", "lokal", 5, None), ("bata", "brand", 3, "ceko")]
# hook: tag swing in, 6 BRAND slam, finger on cuma, CUMA 1 LUAR slam, TEBAK! + six boxes launch and land
add(0.05, "whoosh", .2, len=.45); add(0.0, "pop", .12)
add(T("cuma") - .05, "boing", .12); add(T("satu") - .05, "pop", .14); add(T("luar") - .05, "stamp", .3)
add(T("tebak") - .04, "stamp", .32); add(T("tebak") + .1, "whoosh", .3, len=.6)
for i in range(6): add(T("tebak") + .05 + i * .07 + .55, "pop", .07)
for w, aw, n, city in BR:
    tn = T(w); ta = T(aw, n)
    add(tn - .3, "whoosh", .3, len=.45)           # whip to the station
    add(tn - .1, "pop", .16)                       # lid pops, card rises
    add(E(w) - .12, "zip", .18)                    # coin rises, starts spinning through the guess beat
    if w == "bata":
        add(T("nah") - .05, "boing", .16); add(T("dia") + .05, "pop", .1)   # host pops in; coin teases LOKAL
        add(ta - .02, "stamp", .5); add(ta + .02, "kaching", .2)            # LUAR slam
        add(T("luar", 2) - .02, "pop", .14)                                  # chip flips to BATA
    else:
        add(ta - .02, "stamp", .34)
    if city: add(T(city) - .06, "pop", .14)
    add(ta + .3, "whoosh", .12, len=.35); add(ta + .8, "pop", .1)   # product hops out of the box, lands on the belt
add(T("palmerah") - .05, "swish", .14, len=.35)                       # marker swipe behind PALMER
add(T("bukan") - .04, "pop", .14); add(T("beda") - .02, "stamp", .28)  # Sanken JP card, BEDA stamp
add(T("malah") - .05, "pop", .14); add(T("jepang", 2) - .05, "pop", .12); add(T("jepang", 2) + .25, "whoosh", .3, len=.7)
# timeline: whip across, box lands at 1931, flag rises, hop to the flag, peci drops
add(T("masuk") - .3, "whoosh", .34, len=.6); add(T("masuk") + .1, "stamp", .26); add(T("1931") - .04, "stamp", .32)
add(T("sebelum") - .04, "pop", .12); add(T("merdeka") - .04, "pop", .14); add(T("merdeka") + .3, "ding", .07)
add(T("pantes") - .05, "boing", .14); add(T("lokal", 6) + .03, "stamp", .2)
# end grid: six cards pop, arrow to the comments
add(T("tebakan") - .15, "whoosh", .25, len=.5); add(T("tebakan") - .04, "stamp", .3)
for i in range(6): add(T("tebakan") + .05 + i * .06, "pop", .06)
add(T("komen") - .1, "boing", .14); add(T("bawah"), "pop", .12)
for e in ev: e["gain"] = round(e["gain"] * .75, 3)
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
