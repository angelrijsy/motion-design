"""Soft SFX cue list for kota_ngaku_2: ~1 event per on-screen action, anchored to the same words as scene.js.
Run from this folder: python3 mk_sfx.py  ->  sfx.json   (then: python3 tools/sfx.py reels/kota_ngaku_2)"""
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
BOOST = {"stamp": 2.9, "whoosh": 1.5, "zip": 3.4, "type": 3.2, "pop": 3.4, "ding": 7.0, "boing": 3.2}  # measured: soft hits peak ~10-16 dB under the voice
add = lambda t, ty, g, **k: ev.append(dict(t=round(max(0, t), 3), type=ty, gain=round(g * BOOST[ty], 3), **k))

# hook: six logo cards land (soft patter), JAKARTA? stamp, cards flick face-down, stack on "Ada", five leave on "satu", pen ring on "ngecoh"
add(0.02, "stamp", .3)
for i in (1, 2, 3, 4, 5): add(W[i]["s"] - .04 + .08, "pop", .12)
add(T("jakarta") - .04, "stamp", .55)
add(E("jakarta") + .25, "pop", .1); add(E("jakarta") + .5, "pop", .08)
add(T("ada") - .35, "whoosh", .3, len=.5)
add(T("satu"), "whoosh", .3, len=.45)
add(T("ngecoh") - .1, "type", .2, len=.35)
# cities: camera whip, tear (zip) + flap flung (short whoosh), logo slip slapped down (soft thump)
cities = [("surabaya", T("kapal") - .05, T("api")), ("solo", T("paramex") - .08, T("paramex") + .15),
          ("semarang", T("sido") - .05, T("muncul")), ("tangerang", T("kecap") - .05, T("bango"))]
for c, tear, slip in cities:
    add(T(c) - .35 + .2, "whoosh", .3, len=.45); add(tear, "zip", .32); add(tear + .12, "whoosh", .2, len=.35); add(slip, "stamp", .32)
add(T("1927"), "pop", .36)
# Jakarta's own brand: whip, La Fonte card slap, chest puff, ASLI JAKARTA stamp
add(T("kalau") - .35 + .2, "whoosh", .3, len=.45); add(T("la") - .02, "stamp", .38); add(T("betul"), "boing", .22); add(T("jakarta", 2) - .05, "stamp", .42)
# back to the mystery card: wobble, flip + ding on "Wong"
add(T("terus") - .35 + .2, "whoosh", .3, len=.45); add(T("ngecoh", 2), "pop", .14); add(T("brand", 1), "pop", .1)
add(T("ayam") - .06, "whoosh", .18, len=.25); add(T("ayam") + .05, "stamp", .35); add(T("ayam") + .1, "ding", .26)
# flies to Solo (pin), thread pulls taut, yank to Medan, stall slaps, 1991 tag
add(T("pendirinya") + .05, "whoosh", .3, len=.6); add(T("solo", 3) - .02, "stamp", .3)
add(T("warung"), "boing", .18); add(T("pertamanya") - .12, "whoosh", .42, len=.7)
add(T("buka") - .02, "zip", .26); add(T("buka") + .1, "stamp", .45); add(T("la") + .75, "pop", .1); add(T("1991"), "pop", .36); add(T("1991") + .5, "pop", .2)
# pull back over the page, push to the "?" patch, scissors snip, flip, hit on "bawah"
add(T("kota") - 1.25 + .2, "whoosh", .3, len=.6); add(T("kota") + .05, "pop", .3)
add(T("nyumbang") - .15, "whoosh", .25, len=.5); add(T("nyumbang") + .05, "type", .26, len=.45)
add(T("komen"), "type", .24, len=.6); add(T("bawah"), "stamp", .4)
for e in ev: e["gain"] = round(e["gain"] * .75, 3)   # round 4 judge: mix ran hot in the gaps
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
