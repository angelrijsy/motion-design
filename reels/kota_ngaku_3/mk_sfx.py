"""Soft SFX cue list for kota_ngaku_3: ~1 event per on-screen action, anchored to the same words as scene.js.
Run from this folder: python3 mk_sfx.py  ->  sfx.json   (then: cp voice.wav mix.wav; python3 tools/sfx.py reels/kota_ngaku_3)"""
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
BOOST = {"stamp": 2.9, "whoosh": 1.5, "zip": 3.4, "type": 3.2, "pop": 3.4, "ding": 7.0, "boing": 3.2, "swish": 2.0}  # same levels as part 2
add = lambda t, ty, g, **k: ev.append(dict(t=round(max(0, t), 3), type=ty, gain=round(g * BOOST[ty], 3), **k))
bmo = T("bitungmanadooil")
# hook: PART 3 stamp, one card per word, IMPOR? stamp, tags pop; wobble on Ngaku, gather on satu, pen ring on nipu
add(0.02, "stamp", .3)
for w in ("kira", "ini", "brandbrand"): add(T(w) - .04 + .06, "pop", .12)
add(T("impor") - .06 + .06, "pop", .12)
add(T("impor") + .1, "stamp", .5); add(T("impor") + .3, "pop", .08); add(T("impor") + .45, "pop", .07)
add(T("ngaku"), "boing", .12); add(T("satu") - .05, "whoosh", .3, len=.45); add(T("nipu") - .05, "type", .2, len=.35)
# SilverQueen: lifts (? marks), flies to Garut, slap + tag rip
add(T("silverqueen"), "pop", .14); add(T("lahir") - .1, "whoosh", .3, len=.5); add(T("garut"), "stamp", .32); add(T("garut") + .12, "zip", .3)
# HokBen: Jakarta pops up, catches the card, rip, 1985 tag
add(T("hokben") - .1, "boing", .16); add(T("buka") - .55, "whoosh", .25, len=.5); add(T("jakarta"), "stamp", .34); add(T("jakarta") + .12, "zip", .3); add(T("1985"), "pop", .36); add(T("1985") + .3, "boing", .14)
# Bimoli: long whip east, pin, rip, four acronym slips, Sulawesi Utara print
add(T("bimoli") + .12 + .45, "whoosh", .42, len=.9); add(T("itu") + .02, "stamp", .32); add(bmo - .02, "zip", .26)
for d in (0, .42, .72, 1.02): add(bmo + d, "pop", .2)
add(T("sulawesi"), "pop", .14)
# Polygon: whip back, pin, rip, bike, IMPOR crossed out, EKSPOR stamp, two signposts, bike rides off
add(T("sepeda") - .45 + .5, "whoosh", .42, len=.9); add(T("sidoarjo"), "stamp", .32); add(T("sidoarjo") + .12, "zip", .3)
add(T("asalnya"), "pop", .14); add(T("bukan"), "stamp", .26); add(T("impor", 2), "swish", .2, len=.25)
add(T("diekspor") + .05, "stamp", .42); add(T("amerika"), "pop", .18); add(T("amerika") + .05, "ding", .08); add(T("eropa"), "pop", .18)
# Krisbow: whip to the deck, lift, name tag, rip on Indo, KRIS / BOW ticks, KRIS + BOW pop
add(T("krisbow") - .35 + .2, "whoosh", .3, len=.45); add(T("singkatan", 2), "stamp", .24); add(T("indo") + .05, "zip", .28)
add(T("krisnandi"), "pop", .14); add(T("wibowo") + .1, "pop", .14); add(E("wibowo") + .15, "boing", .14)
# J.CO: camera to the ? card, disguise sticks on, flip on Je, hit + ding on Ko, hat drop, hat off, salon snip, fly, pin, rip
add(T("terus") - .3 + .2, "whoosh", .3, len=.45); add(T("nyamar"), "boing", .16)
add(T("jco") - .02, "whoosh", .18, len=.25); add(T("jco") + .5, "stamp", .38); add(T("jco") + .55, "ding", .18)
add(T("amerika", 2), "pop", .2); add(T("padahal"), "swish", .2, len=.4)
add(T("pendirinya"), "pop", .12); add(T("salon"), "type", .2, len=.3)
add(T("asal") - .05 + .3, "whoosh", .34, len=.6); add(T("singkawang") + .15, "stamp", .32); add(T("singkawang") + .3, "zip", .3)
# Tangerang: thread, shop pops, yank, pin
add(T("gerai") - .05, "zip", .2); add(T("buka", 2) - .05, "pop", .3); add(T("buka", 2) + .25, "whoosh", .4, len=.6); add(T("tangerang"), "stamp", .42)
# end: pull back, cards hop, end card slap, pen scribble, arrow
add(T("brand", 1) - .25 + .25, "whoosh", .3, len=.6)
for i in range(6): add(T("brand", 1) - .25 + .55 + i * .12, "pop", .06)
add(T("kira", 2) - .3 + .25, "whoosh", .25, len=.5); add(T("dulu"), "stamp", .3)
for i in range(6): add(T("dulu") + .12 + i * .06, "pop", .05)
add(T("impor", 3), "stamp", .4); add(T("komen"), "type", .24, len=.6); add(T("bawah"), "stamp", .4)
for e in ev: e["gain"] = round(e["gain"] * .75, 3)
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
