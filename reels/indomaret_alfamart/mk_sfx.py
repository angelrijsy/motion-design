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


# shop doors chime on the opening pair, the '?' lands
add(0.05, "ding", .16); add(T("tetanggaan"), "pop", .3)
# camera rises to the wide shot, numbers and bars land
add(T("per") - .1, "whoosh", .25, len=.6); add(T("23ribu"), "type", .2, len=.6); add(T("21ribu"), "type", .2, len=.6)
# Alfamart slides away (stretch) and snaps back (thunk)
add(T("logikanya") - .1, "whoosh", .25, len=.5); add(T("menjauh"), "zip", .18); add(T("nempel"), "stamp", .5)
# the first store rises, the market builds, the second skips the survey (the board falls)
add(T("kata") - .1, "whoosh", .22, len=.5); add(T("buka"), "boing", .22); add(T("pasar"), "ding", .2)
add(T("dateng"), "boing", .22); add(T("survei"), "stamp", .35)
# Hotelling: carts drift together
add(T("ekonom") - .1, "whoosh", .22, len=.5); add(T("1929"), "pop", .3); add(T("mendekat"), "zip", .18)
# 'coba cek': busy store, the rival pops up; and the other way round
add(T("jadi") - .1, "whoosh", .22, len=.5); add(T("rame"), "pop", .25); add(T("nongol"), "boing", .26)
add(T("sebaliknya") - .1, "whoosh", .2, len=.4); add(T("sebaliknya") + .3, "boing", .22)
add(T("pr"), "stamp", .35)
# the choice + comment box
add(T("kalau", 1) - .1, "whoosh", .22, len=.5); add(T("deketin"), "pop", .25); add(T("jauhjauh"), "pop", .25)
add(T("komen") - .2, "whoosh", .18, len=.4); add(T("komen") + .1, "type", .16, len=.8)
json.dump(sorted(ev, key=lambda e: e["t"]), open("sfx.json", "w"), indent=0)
print(len(ev), "events")
