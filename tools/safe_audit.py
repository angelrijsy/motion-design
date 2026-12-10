"""Record every fillText/strokeText screen box per frame and test it against the IG Reels safe zone.
usage: python3 tools/safe_audit.py reels/<slug> [step=0.2]   (lists text boxes that enter the IG Reels unsafe areas)"""
import sys, asyncio, json
from pathlib import Path
sys.path.insert(0, "/home/user/motion-design/tools"); import render as R
HOOK = """(() => { if (window.__HOOKED) return; window.__HOOKED = 1; window.__TX = [];
 const P = CanvasRenderingContext2D.prototype;
 for (const fn of ['fillText', 'strokeText']) { const o = P[fn]; P[fn] = function (s, x, y, ...r) {
   try { if (this.canvas.width === 1080 && this.globalAlpha > .05) { const m = this.getTransform(), w = this.measureText(s).width,
     fs = parseFloat((this.font.match(/(\\d+(?:\\.\\d+)?)px/) || [0, 30])[1]);
     const al = this.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x;
     const bl = this.textBaseline, y0 = bl === 'middle' ? y - fs / 2 : bl === 'top' ? y : y - fs * .8;
     const pts = [[x0, y0], [x0 + w, y0], [x0, y0 + fs], [x0 + w, y0 + fs]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
     const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), sc = Math.hypot(m.a, m.b);
     window.__TX.push({ s: String(s), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), px: fs * sc }); } } catch (e) {}
   return o.call(this, s, x, y, ...r); }; } })()"""
def bad(b):
    if b['x1'] < 0 or b['x0'] > 1080 or b['y1'] < 0 or b['y0'] > 1920: return None   # off screen
    why = []
    if b['y0'] < 220: why.append('top')
    if b['y1'] > 1470: why.append('bottom')
    if b['x1'] > 1045: why.append('right')
    if b['x0'] < 35: why.append('left')
    if b['x1'] > 945 and b['y1'] > 1150: why.append('buttons')
    return why or None
async def main():
    vdir = Path(sys.argv[1]).resolve(); step = float(sys.argv[2]) if len(sys.argv) > 2 else .2
    dur = json.loads((vdir / 'words.json').read_text())['duration'] + .3
    pw, br, page, logs = await R.open_page(vdir); hits = {}
    try:
        await page.evaluate(HOOK); t = 0.0
        while t < dur:
            await page.evaluate("window.__TX = []"); await R.frame(page, t)
            for b in await page.evaluate("window.__TX"):
                w = bad(b)
                if w:
                    k = (b['s'].strip(), ','.join(w))
                    h = hits.setdefault(k, {'t0': t, 't1': t, 'px': b['px'], 'box': [round(b['x0']), round(b['y0']), round(b['x1']), round(b['y1'])]}); h['t1'] = t
            t = round(t + step, 3)
    finally:
        await br.close(); await pw.stop()
    for (s, w), h in sorted(hits.items(), key=lambda kv: kv[1]['t0']):
        print(f"{h['t0']:6.1f}-{h['t1']:5.1f}s  {w:16s} {h['px']:5.0f}px  {h['box']}  {s[:40]!r}")
asyncio.run(main())
