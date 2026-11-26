// play.js: interactive "Gunting kotanya" for Jakarta Ngaku-ngaku. Same engine as the reel (comic.js), driven by
// pointer/touch: trace each city's dotted line to cut Jakarta's patch, then settle the Katom fight in Pati.
import { clamp, lerp, ease, prog } from '../../vendor/toon.js';
import * as C from './comic.js';
const { PAL } = C;
const BASE = new URL('./', import.meta.url).href;
const LOGO_FILES = { 'MIE GACOAN': 'mie_gacoan.png', 'SOSRO': 'sosro.png', 'AEROSTREET': 'aerostreet.png', 'EIGER': 'eiger.png', 'KAPAL API': 'kapal_api.png', 'KOPI KENANGAN': 'kopi_kenangan.png', 'GARUDA': 'garuda.png', 'DUA KELINCI': 'dua_kelinci.png' };
const W = 1080, H = 1920;

// ---- same world as the reel ----
const PAGE = { x: 0, y: 0, w: 2000, h: 2990 };
const P1 = { x: 80, y: 80, w: 1840, h: 1420 }, P3 = { x: 80, y: 1570, w: 1840, h: 1340 };
const M1 = { lon0: 105, lat0: -7.3, x0: 130, y0: 900, s: 168, latc: 0, lonA: 104, lonB: 117, latA: -10, latB: -4, grat: 1 };
const M3 = { lon0: 111.04, lat0: -6.75, x0: 1000, y0: 2540, s: 1150, latc: 0, lonA: 110, lonB: 112, latA: -7.4, latB: -6, grat: .25 };
const CITY = { jakarta: [106.85, -6.2], bandung: [107.61, -6.91], slawi: [109.14, -6.98], klaten: [110.6, -7.71], pati: [111.04, -6.75], surabaya: [112.75, -7.26], malang: [112.63, -7.98], bali: [115.2, -8.4] };
const ORDER = ['malang', 'slawi', 'klaten', 'bandung', 'surabaya'];
const BRAND = { malang: 'MIE GACOAN', slawi: 'SOSRO', klaten: 'AEROSTREET', bandung: 'EIGER', surabaya: 'KAPAL API' };
const CH = {
  jak: { kind: 'human', coat: PAL.jak, coatD: PAL.jakD, pants: '#2E3B57', hat: 'quiff', glasses: true, tie: PAL.brass, lapel: true },
  slawi: { kind: 'human', coat: PAL.sage, coatD: PAL.sageD, pants: PAL.ink, hat: 'caping', cheek: true },
  malang: { kind: 'human', coat: PAL.brick, coatD: PAL.brickD, pants: '#3B2F28', hat: 'headband', hatCol: PAL.ochre, cheek: true },
  klaten: { kind: 'human', coat: PAL.ochre, coatD: PAL.ochreD, pants: '#3B2F28', hat: 'cap', hatCol: PAL.teal },
  bandung: { kind: 'human', coat: PAL.plum, coatD: '#6B455B', pants: PAL.ink, hat: 'bun', cheek: true },
  surabaya: { kind: 'human', coat: PAL.teal, coatD: PAL.tealD, pants: PAL.ink, hat: 'peci' },
  garuda: { kind: 'peanut', scarf: PAL.red, crest: true }, kelinci: { kind: 'peanut', ears: true },
};
let MAP1, MAP3, JAVA; const XY = {}, HOLES = {}, RING = {};
const BINS = 36, NEED = 29;                       // trace ~80 % of the ring to cut it

// ---- state (wall-clock driven; the reel is the deterministic one) ----
const S = { phase: 'cut', idx: 0, bins: new Set(), tearAt: {}, ptr: null, ptrDown: false, cam: null, camFrom: null, camTo: null, camT0: 0,
  kopiAt: -1, patiAt: -1, stampAt: -1, peaceAt: -1, endAt: -1, done: 0 };
window.__play = S;                                   // exposed for the touch test
const now = () => performance.now() / 1000;
const view = (x, y, z) => ({ x, y, z });
const onCity = (k, z = 1.35) => { const [x, y] = XY[k]; return view(x + 60, y - 150, z); };
function goCam(v, dur = .8) { S.camFrom = { ...S.cam }; S.camTo = v; S.camT0 = now(); S.camDur = dur; }
function camNow() {
  if (!S.camTo) return S.cam;
  const k = ease.inOutExpo(clamp((now() - S.camT0) / S.camDur));
  S.cam = { x: lerp(S.camFrom.x, S.camTo.x, k), y: lerp(S.camFrom.y, S.camTo.y, k), z: lerp(S.camFrom.z, S.camTo.z, k) };
  if (k >= 1) S.camTo = null; return S.cam;
}
const toWorld = (sx, sy) => { const c = S.cam; return [(sx - W / 2) / c.z + c.x, (sy - H / 2) / c.z + c.y]; };

// ---- input: pointer events cover mouse, pen and touch ----
function screenXY(ev, cv) { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
function onMove(sx, sy) {
  const [wx, wy] = toWorld(sx, sy); S.ptr = [wx, wy];
  if (S.phase !== 'cut' || !S.ptrDown || S.camTo || S.idx >= ORDER.length) return;
  const k = ORDER[S.idx], [cx, cy] = XY[k], dx = wx - cx, dy = wy - cy, r = Math.hypot(dx, dy);
  if (r > 55 && r < 240) { const a = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2); S.bins.add(Math.floor(a / (Math.PI * 2) * BINS)); }
  if (S.bins.size >= NEED) tear(k);
}
function onTap(sx, sy) {
  const [wx, wy] = toWorld(sx, sy);
  if (S.phase === 'pati' && S.stampAt < 0 && now() - S.patiAt > 1.2) { S.stampAt = now(); S.peaceAt = now() + 2.2; setTimeout(() => { S.phase = 'end'; S.endAt = now(); goCam(view(1000, 1495, .6), 1.1); }, 4200); }
  else if (S.phase === 'end' && now() - S.endAt > 1.5) restart();
}
function tear(k) {
  S.tearAt[k] = now(); S.bins = new Set(); S.idx++; S.done++;
  if (S.idx < ORDER.length) setTimeout(() => goCam(onCity(ORDER[S.idx])), 1100);
  else setTimeout(() => { S.phase = 'kopi'; S.kopiAt = now() + .6; goCam(onCity('jakarta', 1.4)); setTimeout(() => { S.phase = 'pati'; S.patiAt = now() + .8; goCam(view(1000, 2360, 1.15), 1.0); }, 2600); }, 1200);
}
function restart() { Object.assign(S, { phase: 'cut', idx: 0, bins: new Set(), tearAt: {}, kopiAt: -1, patiAt: -1, stampAt: -1, peaceAt: -1, endAt: -1, done: 0 }); goCam(onCity(ORDER[0]), 1.0); }

// ---- drawing ----
function draw(g) {
  const t = now(), c = camNow();
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = PAL.table; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  C.table(g); C.page(g, PAGE);
  drawPati(g, t); drawJava(g, t);
  C.panelFrame(g, P1); C.panelFrame(g, P3);
  C.paperGrain(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, .5);
  g.restore();
  hint(g, t);
}
function drawJava(g, t) {
  C.drawMap(g, MAP1, P1, { gap: 9 }); C.compass(g, 1760, 300, .9); C.scaleBar(g, 1560, 1400, .9 * 168);
  g.save(); C.clipRect(g, P1);
  const holes = ORDER.filter(k => S.tearAt[k] !== undefined).map(k => HOLES[k]);
  C.landPatch(g, JAVA, holes, PAL.jak, { h: 0, dilate: 26 });
  for (const k of ORDER) if (S.tearAt[k] !== undefined) {
    const [lo, la] = CITY[k]; C.place(g, MAP1, lo, la, k, { dy: k === 'malang' || k === 'klaten' ? 34 : -30, dx: -10, size: 28 });
    const d = t - S.tearAt[k], [x, y] = XY[k];
    // flap flung away
    if (d < .75) { const lift = C.eOut5(d / .12), fly = clamp((d - .1) / .65), f2 = fly * fly;
      g.save(); g.translate(x - 900 * f2, y - 200 * lift - 420 * fly + 600 * f2); g.rotate(-.3 * lift - 4 * f2); g.translate(-x, -y);
      C.patch(g, HOLES[k], PAL.jak, { h: 1, dash: false, fib: HOLES[k], fibSeed: 7 }); g.restore(); }
    // brand slip slaps down
    const s = C.slap(t, S.tearAt[k] + .35); if (s.on) C.slip(g, x + 10, y, BRAND[k], { size: 40, sc: s.sc, h: s.h, rot: (k.length % 3 - 1) * .04 });
    // the city's puppet pops up, waves, then sinks
    const life = d - .05; if (life > 0 && life < 1.9) { const pop = life < .22 ? 1 + .35 * (1 - C.eOut5(life / .22)) : 1, out = clamp((life - 1.6) / .3);
      C.puppet(g, CH[k], { x: x + 200, y: y + 40, s: .58 * pop * (1 - .9 * out * out), f: -1, expr: 'happy', hop: Math.abs(Math.sin(life * 9)) * 24 * (1 - out), tgtF: [250, -480 + Math.sin(life * 12) * 40], armB: [-.5, -.2] }); }
  }
  // current city: dotted line with the traced part inked, scissors under the finger
  if (S.phase === 'cut' && !S.camTo && S.idx < ORDER.length) {
    const k = ORDER[S.idx], pts = HOLES[k], n = pts.length, pulse = .5 + .5 * Math.sin(t * 5);
    g.save(); g.setLineDash([16, 12]); g.lineDashOffset = -t * 40; g.lineWidth = 6; g.strokeStyle = `rgba(251,246,232,${.6 + .4 * pulse})`; g.stroke(C.pathOf(pts)); g.restore();
    g.save(); g.lineWidth = 8; g.strokeStyle = PAL.ink; g.lineCap = 'round';
    for (const b of S.bins) { const a0 = b / BINS * Math.PI * 2, a1 = (b + 1) / BINS * Math.PI * 2; const i0 = Math.floor(((a0 / (Math.PI * 2)) * n + n / 4 * 0) % n);
      g.beginPath(); for (let a = a0; a <= a1 + 1e-6; a += (a1 - a0) / 4) { const i = Math.round(a / (Math.PI * 2) * n) % n, [px, py] = pts[i]; a === a0 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
    g.restore();
    const [cx, cy] = XY[k], sp = S.ptr && S.ptrDown ? S.ptr : [cx + 150 + Math.cos(t * 2) * 10, cy - 120];
    C.slip(g, cx - 10, cy - 200, k.toUpperCase() + '?', { size: 46, rot: -.03 });   // which city is under the patch
    const ang = Math.atan2(sp[1] - cy, sp[0] - cx) + Math.PI / 2;
    C.scissors(g, sp[0], sp[1], S.ptrDown ? ang : -.5, S.ptrDown ? .2 + .35 * Math.abs(Math.sin(t * 20)) : .5, 1.05);
  }
  // Jakarta, watching; pastes his one brand later
  const [jx, jy] = XY.jakarta, shocked = S.done > 0 && S.phase === 'cut';
  C.puppet(g, CH.jak, { x: jx - 10, y: jy + 26, s: .62, f: 1, expr: S.phase === 'kopi' ? 'happy' : shocked ? 'shock' : 'smug', tgtF: shocked ? [150, -560] : [96, -232], tgtB: shocked ? [-150, -560] : [-96, -232] });
  if (S.kopiAt > 0) { const s = C.slap(t, S.kopiAt); if (s.on) C.slip(g, jx + 150, jy - 470, 'KOPI KENANGAN', { size: 36, sc: s.sc, h: s.h, rot: -.05, pin: false }); }
  if (S.phase === 'end') { const q = C.slap(t, S.endAt + .9, .24), [bx, by] = XY.bali;
    if (q.on) { g.save(); g.translate(bx - 80, by - 150); g.scale(q.sc, q.sc); g.rotate(-.06); C.patch(g, C.tornPoly(0, 0, 150, 120, 77, 40, .1), PAL.cap, { h: q.h });
      g.font = `140px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.red; g.fillText('?', 0, 10); g.restore(); } }
  g.restore();
}
function drawPati(g, t) {
  C.drawMap(g, MAP3, P3, { gap: 16, rim: 60 });
  if (S.patiAt < 0) return;
  g.save(); C.clipRect(g, P3);
  const [px, py] = MAP3.proj(...CITY.pati), a = t - S.patiAt;
  C.place(g, MAP3, 111.04, -6.75, '', { dot: 10 });
  const pn = C.slap(t, S.patiAt + .3); if (pn.on) C.slip(g, px, py - 620, 'PATI', { size: 64, sc: pn.sc, h: pn.h, rot: .02 });
  const stamped = S.stampAt > 0 && t >= S.stampAt + .25, peace = S.peaceAt > 0 && t >= S.peaceAt;
  const sx = px, sy = py - 300, trem = S.stampAt < 0 ? Math.sin(t * 40) * 6 : 0;
  if (!stamped) C.slip(g, sx + trem, sy, 'KATOM', { size: 76, rot: -.02, pin: false });
  else { g.save(); g.beginPath(); g.rect(sx - 400, sy - 200, 340, 400); g.clip(); C.slip(g, sx - 60, sy + 40, 'KATOM', { size: 76, rot: -.5, pin: false }); g.restore();
    g.save(); g.beginPath(); g.rect(sx - 40, sy - 200, 500, 400); g.clip(); C.slip(g, sx + 40, sy - 10, 'KATOM', { size: 76, rot: .04, pin: false }); g.restore();
    C.stampMark(g, sx - 10, sy + 175, 'SAH: DUA KELINCI', clamp((t - S.stampAt - .25) / .05), -.06, 38); }
  if (S.stampAt > 0 && t < S.stampAt + .9) { const h = t < S.stampAt + .25 ? 1 - C.eOut5((t - S.stampAt) / .25) : prog(t, S.stampAt + .5, S.stampAt + .9, ease.in);
    C.stamp(g, sx + 90, sy + 160, h, (t < S.stampAt + .25 ? 1 + 2 * (1 - (t - S.stampAt) / .25) : 1) * .9); }
  if (S.stampAt > 0) C.inkBurst(g, sx + 90, sy + 120, t, S.stampAt + .25, 170, 16, 5);
  const pop = x => x < 0 ? 0 : x < .22 ? 1 + .35 * (1 - C.eOut5(x / .22)) : 1, tug = !stamped, lose = stamped && !peace;
  const gs = pop(a), ks = pop(a - .25);
  if (gs) C.puppet(g, CH.garuda, { x: px - 235 + (peace ? 70 : 0), y: py + 20, s: .9 * gs, f: 1, expr: peace ? 'happy' : lose ? 'shock' : 'angry', lean: tug ? -.16 : lose ? -.3 : 0, crestKick: lose ? -.8 : 0,
    tgtF: tug ? [190, -360] : peace ? [230, -330] : [110, -270], armB: [-.3, -.1] });
  if (ks) C.puppet(g, CH.kelinci, { x: px + 235 - (peace ? 70 : 0), y: py + 20, s: .9 * ks, f: -1, expr: tug ? 'angry' : 'happy', lean: tug ? -.16 : .05, earFlop: tug ? Math.sin(t * 30) * .08 : 0,
    tgtF: tug ? [190, -360] : peace ? [230, -330] : [250, -520], armB: [-.3, -.1] });
  g.restore();
}
function hint(g, t) {
  const msg = S.phase === 'cut' ? (S.done === 0 ? 'Gunting garis putus-putusnya' : `Kota ${S.done + 1} dari 5: gunting lagi`)
    : S.phase === 'kopi' ? 'Jakarta dapet satu: Kopi Kenangan' : S.phase === 'pati' ? (S.stampAt < 0 ? 'Ketuk KATOM: siapa yang menang?' : 'Dua Kelinci menang. Damai, 2008.')
    : 'Kota lo nyumbang brand apa? Ketuk buat main lagi';
  const words = msg.split(' ').map((w, i, a) => ({ w, s: i === a.length - 1 ? 0 : -2, e: 1e9 }));
  C.captionBox(g, words, t, W, 1700, { size: 50 });
}

// ---- boot ----
(async () => {
  await C.loadFonts(BASE); C.initPaper();
  await C.loadLogos(BASE, LOGO_FILES); C.setIcons({ 'SOSRO': 'tea' });
  const D = await (await fetch(BASE + 'data/java.json')).json();
  MAP1 = C.makeMap(D.rings, M1); MAP3 = C.makeMap(D.detail, M3); JAVA = C.makeMap(D.java, M1).land;
  for (const k in CITY) XY[k] = MAP1.proj(...CITY[k]);
  [['slawi', 11], ['malang', 12], ['klaten', 13], ['bandung', 14], ['surabaya', 15]].forEach(([k, sd]) => { const [x, y] = XY[k]; HOLES[k] = C.tornPoly(x, y, 118, 104, sd); });
  const cv = document.getElementById('c'), g = cv.getContext('2d');
  S.cam = view(1000, 880, .6); goCam(onCity(ORDER[0]), 1.2);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); S.ptrDown = true; const [x, y] = screenXY(e, cv); S.downAt = [x, y, now()]; onMove(x, y); });
  cv.addEventListener('pointermove', e => { const [x, y] = screenXY(e, cv); onMove(x, y); });
  const up = e => { const [x, y] = screenXY(e, cv); if (S.downAt && Math.hypot(x - S.downAt[0], y - S.downAt[1]) < 30 && now() - S.downAt[2] < .5) onTap(x, y); S.ptrDown = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { S.ptrDown = false; });
  const loop = () => { try { draw(g); } catch (e) { console.error(e); } requestAnimationFrame(loop); }; loop();
  window.__xy = XY; window.PLAY_READY = true;
})();
