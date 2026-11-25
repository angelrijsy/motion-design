"""Touch test for play.html: real CDP touch events (hasTouch + isMobile), phone viewport.
Usage (kit root): python3 reels/jakarta_ngaku/playtest.py   -> screenshots in reels/jakarta_ngaku/play_test/"""
import functools, http.server, math, threading, time, json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[2]; OUT = Path(__file__).parent / "play_test"; OUT.mkdir(exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{srv.server_address[1]}/reels/jakarta_ngaku/play.html"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_function("window.PLAY_READY === true", timeout=60000); time.sleep(2.0)
    cdp = ctx.new_cdp_session(pg)
    def css(wx, wy):  # world -> CSS px, using the live camera and canvas rect
        return pg.evaluate(f"""(()=>{{const c=window.__play.cam, r=document.getElementById('c').getBoundingClientRect();
          const sx=({wx}-c.x)*c.z+540, sy=({wy}-c.y)*c.z+960; return [r.left+sx/1080*r.width, r.top+sy/1920*r.height];}})()""")
    def touch(kind, x, y):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1}]})
    pg.screenshot(path=str(OUT / "00_start.png"))
    log = []
    for i in range(5):
        city = pg.evaluate("['malang','slawi','klaten','bandung','surabaya'][window.__play.idx]")
        cx, cy = pg.evaluate(f"window.__xy['{city}']")
        pts = [css(cx + 150 * math.cos(a), cy + 130 * math.sin(a)) for a in [k / 40 * 2 * math.pi for k in range(43)]]
        touch("touchStart", *pts[0])
        for q in pts[1:]: touch("touchMove", *q); time.sleep(.012)
        if i == 0: pg.screenshot(path=str(OUT / "01_cutting.png"))
        touch("touchEnd", 0, 0); time.sleep(.5)
        st = pg.evaluate("({done: window.__play.done, phase: window.__play.phase})"); log.append((city, st)); print("cut", city, st)
        pg.screenshot(path=str(OUT / f"0{i+2}_after_{city}.png")); time.sleep(1.2)
    time.sleep(3.2); print("phase", pg.evaluate("window.__play.phase")); pg.screenshot(path=str(OUT / "07_kopi_or_pati.png"))
    time.sleep(2.0)
    # tap the KATOM slip (Pati panel): world point above Pati
    kx, ky = pg.evaluate("window.__play.cam && [1000, 2540-300]")
    tx, ty = css(kx, ky); touch("touchStart", tx, ty); time.sleep(.08); touch("touchEnd", 0, 0); time.sleep(1.0)
    pg.screenshot(path=str(OUT / "08_stamp.png")); print("stampAt set:", pg.evaluate("window.__play.stampAt > 0"))
    time.sleep(5.0); print("phase", pg.evaluate("window.__play.phase")); pg.screenshot(path=str(OUT / "09_end.png"))
    print("page errors:", errs or "none")
    b.close()
