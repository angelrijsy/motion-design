// Jakarta Ngaku-ngaku: comic-history paper reel. Every beat is anchored to a spoken word with T()/E().
import { W, H, clamp, lerp, ease, prog, hash, spring, wobble, T, E, track, duration, startToon } from '../../vendor/toon.js';
import * as C from './comic.js';
const { PAL } = C;
const BASE = new URL('./', import.meta.url).href;

// ---------------- world layout (page units) ----------------
const PAGE = { x: 0, y: 0, w: 2000, h: 2990 };
const P1 = { x: 80, y: 80, w: 1840, h: 1420 };     // Java: the turf war
const P3 = { x: 80, y: 1570, w: 1840, h: 1340 };   // Pati: the peanut fight
const M1 = { lon0: 105, lat0: -7.3, x0: 130, y0: 900, s: 168, latc: 0, lonA: 104, lonB: 117, latA: -10, latB: -4, grat: 1 };
const M3 = { lon0: 111.04, lat0: -6.75, x0: 1000, y0: 2540, s: 1150, latc: 0, lonA: 110, lonB: 112, latA: -7.4, latB: -6, grat: .25 };
let MAP1, MAP3, JAVA;

const CITY = {
  jakarta: [106.85, -6.2], bandung: [107.61, -6.91], slawi: [109.14, -6.98], klaten: [110.6, -7.71],
  pati: [111.04, -6.75], surabaya: [112.75, -7.26], malang: [112.63, -7.98], bali: [115.2, -8.4],
};
const XY = {};

// ---------------- cast ----------------
const CH = {
  jak: { kind: 'human', coat: PAL.jak, coatD: PAL.jakD, pants: '#2E3B57', hat: 'quiff', glasses: true, tie: PAL.brass, lapel: true },
  slawi: { kind: 'human', coat: PAL.sage, coatD: PAL.sageD, pants: PAL.ink, hat: 'caping', cheek: true },
  malang: { kind: 'human', coat: PAL.brick, coatD: PAL.brickD, pants: '#3B2F28', hat: 'headband', hatCol: PAL.ochre, cheek: true },
  klaten: { kind: 'human', coat: PAL.ochre, coatD: PAL.ochreD, pants: '#3B2F28', hat: 'cap', hatCol: PAL.teal },
  bandung: { kind: 'human', coat: PAL.plum, coatD: '#6B455B', pants: PAL.ink, hat: 'bun', cheek: true },
  surabaya: { kind: 'human', coat: PAL.teal, coatD: PAL.tealD, pants: PAL.ink, hat: 'peci' },
  garuda: { kind: 'peanut', scarf: PAL.red, crest: true },
  kelinci: { kind: 'peanut', ears: true },
};

// ---------------- timing (built once words are loaded) ----------------
let K = {};
function timing() {
  const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);
  K = {
    // hook: Jakarta's patch is already slammed down at frame 0 and he shouts PUNYA GUE!, while the voice says Malang gave us Mie Gacoan
    slap: -1, punya: -1, pull: -1,
    hook: { pile: .02, q: t('jakarta', 1) - .05, flip0: e('jakarta', 1) + .12, cuma: t('cuma', 1) - .05, satu: t('satu', 1), bener: t('bener') }, 
    malang: { cam: t('malang') - .4, pop: t('malang') - .1, tear: t('ngasih', 1) + .05, slip: t('mie') },
    slawi: { cam: t('slawi') - .3, dash: t('slawi') + .1, cut0: t('ngasih', 2), cut1: t('sosro') - .12, pop: t('kita', 2), tear: t('sosro'), slip: e('sosro') + .06, year: t('1940') },
    klaten: { cam: t('klaten') - .3, pop: t('klaten') + .1, tear: t('aerostreet') - .05, slip: t('aerostreet') + .2 },
    bandung: { cam: t('bandung') - .3, pop: t('bandung') + .1, tear: t('eiger') - .05, slip: t('eiger') + .16 },
    surabaya: { cam: t('surabaya') - .3, pop: t('surabaya') + .1, tear: t('kapal') - .05, slip: t('api') },
    jak: { cam: t('jakarta', 2) - .3, slip: t('kopi'), puff: t('kenangan') },
    drop: { t0: e('kenangan') + .1, t1: t('nah') + .45 },
    nut: { garuda: t('nah') + .15, kelinci: t('kacang', 1) + .1, point: t('mereka', 1), pin: t('mereka', 1), big: 99, flex: 99, saking: 99, getup: t('2008') - .5,
      cloud0: t('bikin') - .05, cloud1: e('ricuh') + .2, court: t('mahkamah') - .05, slip: t('katom') - .2, tug: t('katom') + .1, ribut: t('alias'),
      stamp0: t('menang') - .4, stampHit: t('menang') - .02, tearK: t('menang'), win: t('menang') + .02, proud: t('menang') + .35, year: t('2008'), peace: t('berdamai') },
    etal: { cam: t('jadi') - .35, shop: t('etalase'), brands: t('brands'), pull: t('dapurnya'), daerah: t('daerah', 1) },
    end: { cam: t('kota') - .45, q: t('kota') + .05, sc: t('kota') + .15, komen: t('nyumbang'), kw: t('komen'), bawah: t('bawah'), cut: e('bawah') + .4 },
  };
  K.sciss = K.slawi.cam + .45;
  K.patiTear = K.nut.pin; K.tears = [['malang', K.malang.tear], ['slawi', K.slawi.tear], ['klaten', K.klaten.tear], ['bandung', K.bandung.tear], ['surabaya', K.surabaya.tear]];
}

// ---------------- Jakarta's big patch over Java ----------------
let BIG = null, HOLES = {};
function buildPatch() {
  const R = C.rnd(42), pts = [];
  const x0 = 150, x1 = 1830, y0 = 610, y1 = 1200;
  const side = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const u = i / n; pts.push([lerp(ax, bx, u) + (R() - .5) * 18, lerp(ay, by, u) + (R() - .5) * 18]); } };
  side(x0, y0, x1, y0, 40); side(x1, y0, x1, y1, 14); side(x1, y1, x0, y1, 40); side(x0, y1, x0, y0, 14);
  const inner = pts.map(([x, y]) => [x + Math.sign(990 - x) * 20, y + Math.sign(905 - y) * 20]);
  BIG = { pts, inner: C.pathOf(inner) };
  for (const [k, sd] of [['slawi', 11], ['malang', 12], ['klaten', 13], ['bandung', 14], ['surabaya', 15], ['pati', 16]]) {
    const [x, y] = XY[k]; HOLES[k] = C.tornPoly(x, y, 118, 104, sd);
  }
}

// ---------------- camera ----------------
const view = (cx, cy, z, r = 0) => ({ x: cx, y: cy, z, r });
const onCity = (k, z = 1.5, dx = 110) => { const [x, y] = XY[k]; return view(x + dx, y - 100 / z, z); };
function camera(t) {
  const k = K, J = XY.jakarta;
  const wide = view(1000, 880, .6);
  const keys = [
    { t: 0, ...view(J[0] + 260, J[1] + 40, 1.25) },
    { t: k.hook.cuma, ...view(J[0] + 260, J[1] + 40, 1.3), e: ease.out },
    { t: k.malang.cam, ...view(J[0] + 260, J[1] + 40, 1.32), e: ease.out },
    { t: k.malang.cam + .45, ...onCity('malang', 1.62, 120), e: ease.inOutExpo },
    { t: k.slawi.cam - .1, ...onCity('malang', 1.5, 100), e: ease.out },
    { t: k.slawi.cam + .45, ...onCity('slawi', 1.5), e: ease.inOutExpo },
    { t: k.slawi.year + .6, ...onCity('slawi', 1.56, 90), e: ease.inOut },
    { t: k.klaten.cam, ...onCity('slawi', 1.56, 80), e: ease.inOut },
    { t: k.klaten.cam + .4, ...onCity('klaten', 1.5), e: ease.inOutExpo },
    { t: k.bandung.cam, ...onCity('klaten', 1.52, 130), e: ease.inOut },
    { t: k.bandung.cam + .38, ...onCity('bandung', 1.5), e: ease.inOutExpo },
    { t: k.surabaya.cam, ...onCity('bandung', 1.52, 130), e: ease.inOut },
    { t: k.surabaya.cam + .42, ...onCity('surabaya', 1.5, 120), e: ease.inOutExpo },
    { t: k.jak.cam, ...onCity('surabaya', 1.5, 110), e: ease.inOut },
    { t: k.jak.cam + .5, ...onCity('jakarta', 1.38, 60), e: ease.inOutExpo },
    { t: k.jak.slip - .25, ...onCity('jakarta', 1.4, 60), e: ease.out },
    { t: k.jak.slip + .08, ...view(J[0] + 150, J[1] - 220, 1.45), e: ease.outExpo },
    { t: k.jak.puff + .45, ...view(J[0] + 150, J[1] - 215, 1.48), e: ease.out },
    { t: k.jak.puff + .9, ...onCity('jakarta', 1.46, 60), e: ease.inOut },
    { t: k.drop.t0, ...onCity('jakarta', 1.48, 60), e: ease.out },
    { t: k.drop.t1, ...view(1000, 2380, 1.12), e: ease.inOutExpo },
    { t: k.nut.cloud0 - .1, ...view(1000, 2370, 1.14), e: ease.out },
    { t: k.nut.cloud0 + .25, ...view(1000, 2300, 1.34), e: ease.inOutExpo },
    { t: k.nut.point - .05, ...view(1000, 2310, 1.3), e: ease.out },
    { t: k.nut.point + .3, ...view(1000, 2450, 1.38), e: ease.inOutExpo },
    { t: k.nut.court + .3, ...view(1000, 1960, 1.2), e: ease.inOutExpo },
    { t: k.nut.slip - .05, ...view(1000, 1970, 1.22), e: ease.out },
    { t: k.nut.slip + .35, ...view(1000, 2290, 1.18), e: ease.inOutExpo },
    { t: k.nut.ribut, ...view(1000, 2290, 1.24, .04), e: ease.out },
    { t: k.nut.stamp0 - .05, ...view(1000, 2300, 1.26, .04), e: ease.out },
    { t: k.nut.stampHit, ...view(1000, 2290, 1.28), e: ease.inOutExpo },
    { t: k.nut.proud + .35, ...view(1180, 2310, 1.5), e: ease.inOutExpo },
    { t: k.nut.year - .1, ...view(1180, 2310, 1.52), e: ease.out },
    { t: k.nut.year + .35, ...view(1000, 2330, 1.06), e: ease.inOutExpo },
    { t: k.nut.peace + .05, ...view(1000, 2300, 1.36), e: ease.inOutExpo },
    { t: k.etal.cam, ...view(1000, 2360, 1.16), e: ease.inOut },
    { t: k.etal.cam + .5, ...onCity('jakarta', 1.3, 60), e: ease.inOutExpo },
    { t: k.etal.pull, ...onCity('jakarta', 1.32, 60), e: ease.out },
    { t: k.etal.pull + .45, ...view(640, 900, .9), e: ease.inOutExpo },
    { t: k.end.cam, ...view(1330, 920, .9), e: ease.inOut },
    { t: k.end.cam + .45, ...view(1480, 1010, 1.0), e: ease.inOutExpo },
    { t: k.end.komen + .5, ...view(1560, 800, 1.06), e: ease.out },
    { t: k.end.komen + .9, ...view(1500, 1150, 1.25), e: ease.inOutExpo },
    { t: k.end.komen + 1.25, ...view(1340, 1090, 1.08), e: ease.inOutExpo },
    { t: k.end.cut + .2, ...view(1350, 1100, 1.13), e: ease.inOut },
  ];
  // whip lean: a small counter-move before each expo whip is inherent in inOutExpo; add roll during whips
  const c = track(keys, t);
  const hits = [[k.slap, 26], [k.slawi.slip, 8], [k.malang.slip, 8], [k.klaten.slip, 7], [k.bandung.slip, 7], [k.surabaya.slip, 7], [k.jak.slip + .12, 14],
    [k.nut.pin, 6], [k.end.bawah, 9], [k.nut.stampHit, 30], [k.nut.win, 10], [k.nut.year, 6], [k.etal.shop, 10], [k.end.q, 9], [K.slawi.year, 5]];
  const sh = C.shake(t, hits);
  const v = safeFrame(clampToPage(c), t);
  return { x: v.x + sh.x / c.z, y: v.y + sh.y / c.z, z: c.z, r: (c.r || 0) + sh.r };
}
// never show the desk: keep the view inside the page (centre it when the page is smaller than the view)
function clampToPage(c) {
  const hw = W / 2 / c.z, hh = H / 2 / c.z, o = { ...c };
  o.x = PAGE.w > 2 * hw ? clamp(c.x, PAGE.x + hw, PAGE.x + PAGE.w - hw) : PAGE.x + PAGE.w / 2;
  o.y = PAGE.h > 2 * hh ? clamp(c.y, PAGE.y + hh, PAGE.y + PAGE.h - hh) : PAGE.y + PAGE.h / 2;
  return o;
}
// every slip that is being talked about (with a soft ramp in/out) must sit >= 60 px inside the frame and above the caption band
const SAFE = { l: 60, r: W - 60, t: 70, b: 1560 };
function spokenSlips(t) {
  const out = [], add = (t0, t1, x, y, text, size) => { const w = Math.min(1, prog(t, t0 - .35, t0, ease.inOut), 1 - prog(t, t1, t1 + .35, ease.inOut)); if (w > 0) out.push({ x, y, hw: C.slip(MC, 0, 0, text, { size, dry: true }).w / 2, hh: (C.logoFor(text) ? 1.15 : .95) * size, w }); };
  const nextCam = [K.slawi.cam, K.klaten.cam, K.bandung.cam, K.surabaya.cam, K.jak.cam, K.drop.t0];
  ['malang', 'slawi', 'klaten', 'bandung', 'surabaya'].forEach((k, i) => { const L = LAYOUT[k], [x, y] = XY[k]; add(K[k].slip, nextCam[i], x + L[0], y + L[1], L[2], L[4]); });
  const [jx, jy] = XY.jakarta; add(K.jak.cam + .4, K.drop.t0, jx + 150, jy - 470, 'KOPI KENANGAN', 46);
  const [bx, by] = XY.bali; add(K.end.komen + .5, 99, bx - 330, by + 300, 'KOTA LO: ____', 64);
  const [px, py] = MAP3.proj(...CITY.pati); add(K.nut.win, K.nut.year, px, py - 72, 'SAH: DUA KELINCI', 44); add(K.nut.slip, K.nut.win, px, py - 300, 'KATOM', 72);
  return out;
}
function safeFrame(c, t) {
  let dx = 0, dy = 0;
  for (const b of spokenSlips(t)) {
    const sx0 = (b.x - b.hw - c.x) * c.z + W / 2, sx1 = (b.x + b.hw - c.x) * c.z + W / 2, sy0 = (b.y - b.hh - c.y) * c.z + H / 2, sy1 = (b.y + b.hh - c.y) * c.z + H / 2;
    let nx = 0, ny = 0;
    if (sx0 < SAFE.l) nx = (sx0 - SAFE.l) / c.z; else if (sx1 > SAFE.r) nx = (sx1 - SAFE.r) / c.z;
    if (sy1 > SAFE.b) ny = (sy1 - SAFE.b) / c.z; else if (sy0 < SAFE.t) ny = (sy0 - SAFE.t) / c.z;
    if (Math.abs(nx * b.w) > Math.abs(dx)) dx = nx * b.w; if (Math.abs(ny * b.w) > Math.abs(dy)) dy = ny * b.w;
  }
  return clampToPage({ ...c, x: c.x + dx, y: c.y + dy });
}

// ---------------- helpers ----------------
const tp = t => C.step(t);                          // puppet acting on twos
const after = (t, t0) => t >= t0;
function popScale(t, t0) { if (t < t0) return 0; const k = clamp((t - t0) / .3); return 1 + .18 * (1 - C.eOut5(k)); }

// region puppet acting
function regionPuppet(g, t, key, ch) {
  const R = K[key], [x, y] = XY[key];
  const a = tp(t); if (a < R.pop) return;
  const life = R.tear + 1.6; if (a > life + .25) return;
  const exitK = clamp((a - life) / .25), sc = popScale(a, R.pop) * (1 - .9 * exitK * exitK);
  if (sc <= .02) return;
  const reach = prog(a, R.pop + .1, R.tear - .08, ease.out), yank = prog(a, R.tear - .06, R.tear + .1, ease.out);
  const st = { x: x + ({ bandung: 120 }[key] ?? 260), y: y + 40, s: .58 * sc, f: -1, expr: a < R.tear ? 'determined' : 'happy', hop: a > R.tear + .15 ? Math.abs(Math.sin((a - R.tear) * 9)) * 26 * clamp(1 - (a - R.tear - .15) / 1.2) : 0,
    lean: -.12 * yank + .04 * reach, legF: -.12, legB: .1 };
  // reach for the flap edge, then yank up/back
  const fx = 250 + 70 * yank, fy = -170 - 250 * yank; // local (facing flipped): reach to the flap edge, yank up/back
  st.tgtF = [lerp(90, fx, reach), lerp(-230, fy, reach)];
  st.armB = [-.4 - .6 * yank, -.2];
  C.puppet(g, ch, st);
}
function flap(g, t, key) {
  const R = K[key], d = t - R.tear; if (d < 0 || d > .75) return;
  const pts = HOLES[key], [cx, cy] = XY[key];
  const lift = C.eOut5(d / .12), fly = clamp((d - .1) / .65), f2 = fly * fly;
  g.save(); g.translate(cx - 900 * f2, cy - 200 * lift - 420 * fly + 600 * f2); g.rotate(-.3 * lift - 4 * f2); g.scale(1 + .15 * lift, 1 + .15 * lift); g.translate(-cx, -cy);
  C.patch(g, pts, PAL.jak, { h: .6 + .4 * lift, dash: false, fib: pts, fibSeed: 7 });
  g.restore();
}

// year tag pasted top-left of the city shot, peeled off when the camera leaves
function yearAt(g, t, city, yr, t0, tOut) {
  if (t < t0 - .2 || t > tOut + .3) return; const [x, y] = XY[city], s = C.slap(t, t0), off = prog(t, tOut - .05, tOut + .3, ease.in);
  if (s.on) C.yearTag(g, x - 110 - 300 * off, y - 500 - 500 * off, yr, s.sc * (1 + .3 * off), Math.max(s.h, off));
}
// slip layout: [dx, dy, text, rot, size]; dy > 0 hangs below the dot, dy < 0 floats above it (sea)
const LAYOUT = { malang: [0, 125, 'MIE GACOAN', .03, 60], slawi: [0, 100, 'SOSRO', -.04, 46], klaten: [0, 100, 'AEROSTREET', -.03, 40],
  bandung: [0, 100, 'EIGER', .04, 44], surabaya: [-20, -118, 'KAPAL API', -.03, 40] };
const LABEL_BELOW = { malang: 1, pati: 1, surabaya: 1 };
function hung(g, t, t0, key, x, y, L) {
  const s = C.slap(t, t0); if (!s.on) return; const sx = x + L[0], sy = y + L[1];
  if (s.land) { g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + (LABEL_BELOW[key] && L[1] > 0 ? 58 : 0)); g.lineTo(sx, sy - Math.sign(L[1]) * L[4] * .85); g.stroke(); g.restore(); }
  C.slip(g, sx, sy, L[2], { size: L[4], sc: s.sc, h: s.h, rot: L[3] });
}
// brand slip with slap
function brand(g, t, t0, x, y, txt, rot = -.04, size = 40) {
  const s = C.slap(t, t0); if (!s.on) return;
  C.slip(g, x, y, txt, { size, sc: s.sc, h: s.h, rot });
}

// ---------------- draw: P1 Java ----------------
function drawP1(g, t) {
  C.drawMap(g, MAP1, P1, { gap: 9 });
  C.compass(g, 1760, 300, .9);
  // places visible once revealed
  const shown = k => k === 'jakarta' || (K[k] && t >= K[k].tear);
  g.save(); C.clipRect(g, P1);
  // Jakarta's big patch, holes torn as the story goes
  const hAir = t < K.slap - .2 ? 1 : 1 - C.eOut5(prog(t, K.slap - .2, K.slap, ease.lin)), sl = { h: hAir, sc: 1 + .14 * hAir, land: t >= K.slap };
  {
    const holes = K.tears.filter(([, tt]) => t >= tt).map(([k]) => HOLES[k]); if (t >= K.patiTear) holes.push(HOLES.pati);
    g.save(); const c = [990, 880 - 160 * hAir]; g.translate(c[0], c[1]); g.scale(sl.sc, sl.sc); g.rotate(-.03 * hAir); g.translate(-990, -880);
    C.landPatch(g, JAVA, holes, PAL.jak, { h: sl.h, dilate: 26, });
    g.restore();
  }
  for (const k of ['bandung', 'slawi', 'klaten', 'surabaya', 'malang', 'pati']) if (k === 'pati' ? t >= K.patiTear : shown(k)) {
    const [lo, la] = CITY[k]; C.place(g, MAP1, lo, la, k, { dy: LABEL_BELOW[k] ? 38 : -38, dx: 0, size: 30, align: 'center', ls: 6 });
  }
  // dashed cut line + scissors around Slawi
  const S = K.slawi, [sx, sy] = XY.slawi;
  if (t >= S.dash && t < S.tear + .05) {
    const pts = HOLES.slawi, n = pts.length, cutK = prog(t, S.cut0, S.cut1, ease.inOut);
    const pr = prog(t, S.dash, S.dash + .3, ease.out);
    g.save(); g.setLineDash([16, 12]); g.lineDashOffset = -t * 40; g.lineWidth = 5; g.strokeStyle = PAL.white; g.beginPath();
    for (let i = 0; i <= Math.ceil(n * pr); i++) { const [x, y] = pts[i % n]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.setLineDash([]); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.beginPath();
    for (let i = 0; i <= Math.floor(n * cutK); i++) { const [x, y] = pts[i % n]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
  }
  // brand slips (after each tear)
  for (const k of ['slawi', 'malang', 'klaten', 'bandung', 'surabaya']) hung(g, t, K[k].slip, k, XY[k][0], XY[k][1], LAYOUT[k]);
  yearAt(g, t, 'slawi', '1940', S.year, K.klaten.cam);
  if (t >= K.patiTear) { const [qx, qy] = XY.pati; hung(g, t, K.patiTear, 'pati', qx, qy, [-70, -120, 'GARUDA', -.04, 30]); hung(g, t, K.patiTear + .1, 'pati', qx, qy, [80, -175, 'DUA KELINCI', .04, 30]); }
  // flaps flung toward Jakarta
  for (const [k] of K.tears) flap(g, t, k);
  // region puppets
  regionPuppet(g, t, 'slawi', CH.slawi); regionPuppet(g, t, 'malang', CH.malang); regionPuppet(g, t, 'klaten', CH.klaten);
  regionPuppet(g, t, 'bandung', CH.bandung); regionPuppet(g, t, 'surabaya', CH.surabaya);
  // scissors
  drawScissors(g, t);
  // Jakarta himself
  drawJakarta(g, t);
  windowDisplay(g, t);
  hookPile(g, t);
  // the "?" patch for the viewer's city (ending)
  const q = C.slap(t, K.end.q, .24);
  if (q.on) { const [bx, by] = XY.bali, cx = bx - 330, cy = by + 300, E0 = K.end.komen;
    const cutK = prog(t, E0, E0 + .45, ease.inOut), flip = prog(t, E0 + .48, E0 + .78, ease.inOut), back = flip > .5;
    g.save(); g.translate(cx, cy); g.scale(q.sc * Math.max(.03, Math.abs(Math.cos(flip * Math.PI))), q.sc); g.rotate(-.06);
    if (!back) { const pts = C.tornPoly(0, 0, 150, 120, 77, 40, .1); C.patch(g, pts, PAL.cap, { h: Math.max(q.h, .6 * Math.sin(flip * Math.PI)) });
      g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.beginPath(); g.ellipse(0, 0, 112, 86, 0, 0, 7); g.stroke(); g.restore();
      if (cutK > 0) { g.save(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.beginPath(); g.ellipse(0, 0, 112, 86, 0, -Math.PI / 2, -Math.PI / 2 + cutK * Math.PI * 2); g.stroke(); g.restore(); }
      g.font = `140px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.red; g.fillText('?', 0, 10);
    } else { const hit = t >= K.end.bawah ? C.eOut5((t - K.end.bawah) / .18) : 1; C.slip(g, 0, 0, 'KOTA LO: ____', { size: 64, rot: 0, sc: 1 + .14 * (1 - hit), h: .4 * Math.sin(flip * Math.PI) }); }
    g.restore();
    // scissors: hover, then run once round the dotted line on 'Komen', then leave
    const sd = C.slap(t, K.end.sc, .22);
    if (sd.on && t < E0 + .7) { let x = cx + 210, y = cy + 40, ang = 2.6, open = .35 + .3 * Math.abs(Math.sin((t - K.end.sc) * 9));
      if (t >= E0) { const a = -Math.PI / 2 + cutK * Math.PI * 2; x = cx + Math.cos(a) * 112; y = cy + Math.sin(a) * 86; ang = a + Math.PI; open = .15 + .4 * Math.abs(Math.sin(t * 24)); }
      const lv = prog(t, E0 + .45, E0 + .7, ease.in); C.scissors(g, x + 300 * lv, y - 400 * lv, ang, open, 1.05 * (sd.sc || 1)); } }
  g.restore();
}
function drawScissors(g, t) {
  const S = K.slawi, [sx, sy] = XY.slawi, pts = HOLES.slawi, n = pts.length;
  if (t < K.sciss - .25 || t > S.tear + .5) return;
  let x, y, ang, open, s = 1.15;
  const drop = C.slap(t, K.sciss, .25);
  if (t < S.cut0) { x = sx + 160; y = sy - 120; ang = -.5; open = .5 + .2 * Math.sin(t * 6); s *= drop.sc || 1; }
  else { const u = prog(t, S.cut0, S.cut1, ease.inOut), i = Math.floor(u * (n - 1)), [px, py] = pts[i], [qx, qy] = pts[(i + 1) % n];
    x = px; y = py; ang = Math.atan2(qy - py, qx - px) + Math.PI; open = .25 + .35 * Math.abs(Math.sin(t * 22)); }
  const leave = prog(t, S.tear, S.tear + .5, ease.in);
  C.scissors(g, x + 300 * leave, y - 500 * leave, ang, open, s);
}

function drawJakarta(g, t) {
  const a = tp(t), [x, y] = XY.jakarta;
  // hook: arms up holding the patch, slam down on the slap, then shout PUNYA GUE
  const down = prog(a, K.slap - .16, K.slap, ease.in), shout = false;
  let st = { x: x - 10, y: y + 26, s: .62, f: 1, expr: 'smug', legF: -.08, legB: .1 };
  st.tgtF = [lerp(80, 170, down), lerp(-640, -300, down)]; st.tgtB = [lerp(-80, -150, down), lerp(-640, -300, down)];
  st.lean = .06 * down - .04 * (1 - down);
  if (a > K.slap) { st.tgtF = [96, -232]; st.tgtB = [-96, -232]; st.lean = .02; }
  if (shout) { st.expr = 'shout'; st.mouth = .5 + .5 * Math.abs(Math.sin(a * 14)); st.tgtF = [250, -600]; st.tgtB = undefined; st.armB = [.25, .1]; st.lean = -.06; }
  // later: annoyed while his patch is torn, smug again for Kopi Kenangan, chest puff
  if (a >= K.hook.q && a < K.hook.cuma + .1) { st.expr = 'smug'; st.tgtF = [210, 60]; st.lean = .04 * Math.sin((a - K.hook.q) * 5); }
  if (a >= K.hook.cuma + .1 && a <= K.malang.cam + .5) { st.expr = 'shock'; st.tgtF = [150, -560]; st.tgtB = [-150, -560]; }
  if (a > K.malang.cam + .5 && a < K.jak.cam + .3) { st.expr = 'shock'; st.tgtF = [150, -560]; st.tgtB = [-150, -560]; }
  if (a >= K.jak.cam + .3) { st.expr = 'smug'; const pf = a >= K.jak.puff ? spring(a, K.jak.puff, 1.6, 6) : 0;
    st.s = .62 * (1 + .08 * pf); st.lean = -.1 * pf; st.tgtF = a < K.jak.cam + .45 ? [200, -150] : [300, -700]; st.tgtB = a < K.jak.cam + .45 ? [-110, -300] : [40, -700]; st.armB = undefined;
    if (a >= K.jak.slip && a < K.jak.puff) { st.expr = 'happy'; } }
  if (a >= K.etal.cam + .2) { st.expr = 'smug'; st.s = .62; st.lean = 0; st.tgtF = [96, -232]; st.tgtB = [-96, -232]; }
  const pop = a >= K.punya && a < K.punya + .08 ? 1.08 : 1; st.pop = pop;
  // pile of torn blue scraps that keep hitting his feet
  const nT = K.tears.filter(([, tt]) => a > tt + .7).length;
  for (let i = 0; i < nT; i++) { const R = C.rnd(i + 30); g.save(); g.translate(x - 120 + i * 28, y + 40 - i * 6); g.rotate((R() - .5) * 1.2);
    C.patch(g, C.tornPoly(0, 0, 46, 34, 60 + i, 22, .2), PAL.jak, { dash: false }); g.restore(); }
  // the patch held overhead before the slap (in the air: oversize + big shadow is drawn by the big patch itself)
  C.puppet(g, CH.jak, st);
  if (a >= K.jak.cam + .2) { const s = C.slap(a, K.jak.cam + .45, .2), up = a >= K.etal.cam + .2 ? 0 : 1;   // face-down card from the hook, flipped on 'Kopi'; pinned on his shop window later
    const f = clamp((a - K.jak.slip + .06) / .22), sx = Math.max(.04, Math.abs(Math.cos(f * Math.PI))), px = x + 150 - 140 * (1 - up), py = y - 470 + 80 * (1 - up);
    g.save(); g.translate(px, py); g.scale(sx, 1);
    const big = up ? 1 : .9;
    if (f < .5) C.slip(g, 0, 0, 'KOPI KENANGAN', { size: 40 * big, logoOnly: true, back: true, fill: '#E6D6B2', sc: s.sc || 1, h: Math.max(s.h || 0, .4 * Math.sin(f * Math.PI)), rot: -.05 });
    else C.slip(g, 0, 0, 'KOPI KENANGAN', { size: 40 * big, sc: (s.sc || 1) * (1 + .22 * (1 - C.eOut5(clamp((a - K.jak.slip - .1) / .3)))), h: .4 * Math.sin(f * Math.PI), rot: -.05, pin: !up });
    g.restore();
    // the red ring from the hook comes back round the answer
    if (up && a >= K.jak.slip + .14 && a < K.drop.t0) { const u = C.eOut5(clamp((a - K.jak.slip - .14) / .35)); g.save(); g.translate(px, py); g.rotate(-.08); g.strokeStyle = PAL.red; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.ellipse(0, 0, 330, 95, 0, Math.PI, Math.PI + u * Math.PI * 2.1); g.stroke(); g.restore(); } }
  // shop window ("etalase") slapped around him
  const sw = C.slap(a, K.etal.shop, .2);
  if (sw.on) { g.save(); g.translate(x + 10, y - 230); g.scale(sw.sc, sw.sc);
    const fr = new Path2D(); fr.rect(-230, -290, 460, 570); fr.rect(-200, -230, 400, 490);
    if (sw.h > .01) { g.save(); g.translate(30, 40); g.fillStyle = 'rgba(30,18,8,.2)'; g.fill(fr, 'evenodd'); g.restore(); }
    C.sheet(g, fr, '#8C6A44', { rule: 'evenodd', sh: 4, rim: 8 });
    for (let i = 0; i < 8; i++) { const p = new Path2D(); p.moveTo(-250 + i * 62.5, -290); p.lineTo(-250 + (i + 1) * 62.5, -290); p.lineTo(-250 + (i + 1) * 62.5, -220); p.arc(-250 + (i + .5) * 62.5, -220, 31.25, 0, Math.PI); p.closePath();
      C.sheet(g, p, i % 2 ? PAL.cap : PAL.jak, { sh: 2, edge: 5 }); }
    g.save(); g.globalAlpha = .18; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-200, -120); g.lineTo(-80, -230); g.lineTo(-40, -230); g.lineTo(-200, -60); g.fill(); g.restore();
    g.restore(); }
}

// 'etalase brands besar ini': a copy of every regional slip flies from its home city into Jakarta's shop window
function windowDisplay(g, t) {
  const t0 = K.etal.brands; if (t < t0) return; const [jx, jy] = XY.jakarta;
  const items = [['malang', 'MIE GACOAN'], ['slawi', 'SOSRO'], ['klaten', 'AEROSTREET'], ['bandung', 'EIGER'], ['surabaya', 'KAPAL API'], ['pati', 'GARUDA'], ['pati', 'DUA KELINCI']];
  const slots = [[-175, -340], [205, -340], [-175, -250], [205, -250], [-175, -160], [205, -160], [205, -70]];
  items.forEach(([k, txt], i) => { const ti = t0 + i * .07, u = clamp((t - ti) / .45); if (u <= 0) return;
    const L = LAYOUT[k] || [0, -150, txt, 0, 30], [cx, cy] = XY[k], fx = cx + L[0], fy = cy + L[1], tx = jx + slots[i][0], ty = jy + slots[i][1];
    const e = C.eOut5(u), arc = Math.sin(u * Math.PI) * 160;
    C.slip(g, lerp(fx, tx, e), lerp(fy, ty, e) - arc, txt, { size: 40, sc: lerp(1, .56, e) * (u < 1 ? 1.08 : 1), h: u < 1 ? .7 * (1 - e) : 0, rot: (i % 2 ? .05 : -.05) * e, pin: u >= 1 }); });
}

// ---------------- the hook: 'Lo kira brand-brand ini lahir di Jakarta? Cuma satu yang bener.' ----------------
const LOGO_FILES = { 'MIE GACOAN': 'mie_gacoan.png', 'SOSRO': 'sosro.png', 'AEROSTREET': 'aerostreet.png', 'EIGER': 'eiger.png', 'KAPAL API': 'kapal_api.png', 'KOPI KENANGAN': 'kopi_kenangan.png', 'GARUDA': 'garuda.png', 'DUA KELINCI': 'dua_kelinci.png' };
let MC = null;
const PILE = ['MIE GACOAN', 'SOSRO', 'AEROSTREET', 'EIGER', 'KAPAL API', 'KOPI KENANGAN', 'GARUDA', 'DUA KELINCI'];
function hookPile(g, t) {
  const H = K.hook; if (t > K.malang.cam + .6) return; const [jx, jy] = XY.jakarta;
  const cx = jx + 235, cy = jy + 300, size = 48;
  const back = i => H.flip0 + i * .07, conv = C.eOut5(clamp((t - H.cuma) / .3));
  const card = (x, y, txt, f, o) => { const sx = Math.max(.04, Math.abs(Math.cos(f * Math.PI))); g.save(); g.translate(x, y); g.scale(sx, 1);
    if (f < .5) C.slip(g, 0, 0, txt, { size, logoOnly: !!C.logoFor(txt), ...o }); else C.slip(g, 0, 0, txt, { size, logoOnly: !!C.logoFor(txt), back: true, fill: '#E6D6B2', ...o }); g.restore(); };
  const order = [3, 6, 0, 5, 1, 7, 4, 2];   // stacking after the shuffle: card 5 (any face-down card) ends on top
  PILE.forEach((txt, i) => {
    const col = i % 3, row = Math.floor(i / 3), x0 = jx - 10 + col * 245 + (row === 2 ? 122 : 0), y0 = jy + 118 + row * 142;
    const s = C.slap(t, H.pile + i * .035, .16); if (!s.on) return;
    const f = clamp((t - back(i)) / .2);                                // 0 face up -> 1 face down
    const hang = t > H.q && t < H.cuma ? .04 * Math.sin((t - H.q) * 9 + i * 1.7) * Math.min(1, (t - H.q) * 3) : 0;
    const k = order.indexOf(i), keep = k === 7, sat = clamp((t - H.satu - k * .03) / .5), sat2 = sat * sat;
    if (!keep && sat >= 1) return;
    const sx0 = lerp(x0, cx + (k - 3.5) * 4, conv), sy0 = lerp(y0, cy - k * 5, conv);
    const grow = keep ? 1 + .35 * C.eOut5(clamp((t - H.satu) / .3)) : 1;
    card(sx0 + (keep ? 0 : (k % 2 ? 1 : -1) * 900 * sat2), sy0 - (keep ? 0 : 500 * sat - 150 * sat2), txt, f,
      { sc: s.sc * grow, h: Math.max(s.h, keep ? 0 : .5 * Math.sin(sat * Math.PI), .4 * Math.sin(f * Math.PI)), rot: lerp((i % 3 - 1) * .04 + hang, (k - 3.5) * .05, conv) * (keep ? 1 - C.eOut5(clamp((t - H.satu) / .3)) : 1) + (keep ? 0 : 1.4 * sat2 * (k % 2 ? 1 : -1)) });
  });
  // 'bener': a red ring drawn round the one card left, answer still hidden
  if (t >= H.bener) { const u = C.eOut5(clamp((t - H.bener) / .35)); g.save(); g.translate(cx, cy - 30); g.rotate(-.2); g.strokeStyle = PAL.red; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, 0, 175, 130, 0, 0, u * Math.PI * 2.1); g.stroke(); g.restore(); }
  const q = C.slap(t, H.q, .16); if (q.on && t < H.cuma + .4) { const fa = 1 - clamp((t - H.cuma - .2) / .2), sc = 1 + .5 * (1 - C.eOut5(clamp((t - H.q) / .16))); g.save(); g.translate(jx + 330, jy - 430); g.scale(sc, sc);
    g.globalAlpha = .92 * fa; g.fillStyle = PAL.cap; g.fillRect(-235, -60, 470, 120); g.globalAlpha = 1; C.stampMark(g, 0, 0, 'JAKARTA?', fa, -.06, 62); g.restore(); }
}
// ---------------- draw: P3 Pati ----------------
function drawP3(g, t) {
  const N = K.nut, a = tp(t);
  if (a > K.etal.cam + .6) { C.drawMap(g, MAP3, P3, { gap: 16, rim: 60 }); g.save(); C.clipRect(g, P3); C.place(g, MAP3, 111.04, -6.75, 'pati', { dot: 10, dy: 40, dx: 0, align: 'center', size: 44, ls: 8 }); g.restore(); return; }
  C.drawMap(g, MAP3, P3, { gap: 16, rim: 60 });
  g.save(); C.clipRect(g, P3);
  const [px, py] = MAP3.proj(...CITY.pati);
  C.place(g, MAP3, 111.04, -6.75, 'pati', { dot: 10, dy: -46, dx: 0, align: 'center', size: 44, ls: 8 });
  C.scaleBar(g, 1560, 2830, 0.9 * 1150 / 10 * 1);
  // pin PATI drops
  const pn = C.slap(a, N.pin, .2); if (pn.on && a < N.court) { C.slip(g, px, py - 95, 'PATI', { size: 64, sc: pn.sc, h: pn.h, rot: .02 }); }
  // the court gets its own slip, pinned above on 'Mahkamah'
  const ma = { on: false }; if (false) C.slip(g, px, py - 915, 'MAHKAMAH AGUNG · JAKARTA', { size: 46, sc: ma.sc, h: ma.h, rot: -.02, fill: PAL.capD });
  // the KATOM slip between them
  const tug = a >= N.tug, torn = a >= N.tearK;
  const sx = px, sy = py - 300;
  const tremble = tug && !torn ? Math.sin(a * 40) * 6 : 0, stretch = tug && !torn ? prog(a, N.tug, N.stamp0, ease.out) : 0;
  const slipOn = C.slap(a, N.slip, .18);
  if (slipOn.on && !torn) C.slip(g, sx + tremble, sy, 'KATOM', { size: 70 + 6 * stretch, sc: (slipOn.sc || 1) * (1 + .12 * stretch), h: slipOn.h, rot: -.02, pin: false });
  if (torn) { // two halves: Kelinci keeps the big one
    const k = C.eOut5((a - N.tearK) / .2);
    // (drawn on top of the puppets further down: whole slip, pulled to Kelinci's side)
  }
  // stamp crashes in (3x oversize, ~4 frames)
  if (a >= N.stamp0 - .1 && a < N.win + .6) {
    const h = a < N.stampHit ? 1 - C.eOut5(prog(a, N.stamp0 - .1, N.stampHit)) : prog(a, N.win + .15, N.win + .5, ease.in);
    const sc = a < N.stampHit ? 1 + 2 * (1 - prog(a, N.stamp0 - .1, N.stampHit)) : 1;
    C.stamp(g, sx, sy + 245, h, sc * .9);
  }
  C.inkBurst(g, sx, sy + 225, a, N.stampHit, 170, 16, 5);
  C.scraps(g, sx - 150, sy, a, N.tearK, 8, [PAL.cap, PAL.capD, PAL.edge], 9);
  for (const [nm, t0, dx] of [['GARUDA', N.garuda, -245], ['DUA KELINCI', N.kelinci, 240]]) { const s = C.slap(a, t0 + .28, .18); if (s.on && !(a >= N.cloud0 && a < N.cloud1 + .06) && !(a >= N.court + .1 && a < N.slip + .05)) C.slip(g, px + dx, py + 48, nm, { size: 32, sc: s.sc, h: s.h, rot: dx < 0 ? -.03 : .03, logoRight: dx > 0 }); }
  // 'ricuh': a fight cloud over Pati that clears to reveal the two peanuts
  C.fightCloud(g, px, py - 280, a, N.cloud0, N.cloud1, 1.6);
  const inCloud = a >= N.cloud0 + .08 && a < N.cloud1 + .06;
  // peanuts
  const gr = popScale(a, N.garuda), kl = popScale(a, N.kelinci), big = a >= N.big ? 1 + .12 * C.eOut5((a - N.big) / .25) : 1;
  const pointK = a >= N.point && a < N.court ? 1 : 0, flexK = a >= N.flex && a < N.point ? Math.max(0, Math.sin((a - N.flex) * 9)) : 0, up = a >= N.getup ? C.eOut5((a - N.getup) / .4) : 0;
  const tugK = tug && !torn ? 1 : 0, lose = a >= N.win ? C.eOut5((a - N.win) / .3) : 0, peace = a >= N.peace ? C.eOut5((a - N.peace) / .3) : 0;
  if (gr && !inCloud) { const st = { x: px - 235 - 75 * tugK - 20 * lose + 70 * peace, y: py + 20, s: .9 * gr * big * (1 + .05 * flexK), f: 1, expr: lose && !peace && up < .5 ? 'shock' : (peace || up > .5) ? 'happy' : tug ? 'angry' : 'determined',
      lean: -.16 * tugK - .3 * lose * (1 - peace) * (1 - up) + .02 * peace, crestKick: lose * (1 - peace) * -.8, legF: -.1 - .1 * tugK, legB: .12 };
    st.tgtF = pointK ? [95, -70] : flexK > .02 ? [40, -580] : tug && !torn ? [150, -360] : peace ? [230, -330] : [70, -190]; st.armB = [-.3, -.1]; C.puppet(g, CH.garuda, st); }
  if (kl && !inCloud) { const st = { x: px + 235 + 75 * tugK + 85 * lose - 70 * peace, y: py + 20, s: .9 * kl * big * (1 + .05 * flexK), f: -1, expr: lose && !peace ? 'happy' : peace ? 'happy' : tug ? 'angry' : 'determined',
      lean: -.16 * tugK + .05 * lose, earFlop: tug ? Math.sin(a * 30) * .08 : 0, legF: -.1 - .1 * tugK, legB: .12, hop: a >= N.proud && a < N.year ? Math.abs(Math.sin((a - N.proud) * 10)) * 30 : 0 };
    st.tgtF = pointK ? [95, -70] : flexK > .02 ? [40, -580] : tug && !torn ? [150, -360] : peace ? [230, -330] : lose ? [250, -520] : [70, -190]; st.armB = [-.3, -.1]; C.puppet(g, CH.kelinci, st); }
  // text on top: the KATOM slip (before it tears) and the verdict stamp are never hidden behind a limb
  if (slipOn.on && !torn) C.slip(g, sx + tremble, sy, 'KATOM', { size: 70 + 6 * stretch, sc: (slipOn.sc || 1) * (1 + .12 * stretch), h: slipOn.h, rot: -.02, pin: false });
  if (torn) { const k = C.eOut5((a - N.tearK) / .25); C.slip(g, sx + 40 * k, sy - 20 * k, 'KATOM', { size: 72, rot: -.02 + .05 * k, pin: false }); }
  if (torn && a >= N.win) { const va = clamp((a - N.win) / .05); g.save(); g.translate(sx, sy + 228); g.rotate(-.02); g.globalAlpha = .94 * va; g.fillStyle = PAL.cap; g.fillRect(-345, -40, 690, 80); g.restore(); C.stampMark(g, sx, sy + 228, 'SAH: DUA KELINCI', va, -.02, 40); }
  courthouse(g, a, N.court, N.slip + .05, px, py);
  // year tag 2008 + handshake glint
  const y8 = C.slap(a, N.year); if (y8.on) C.yearTag(g, px - 300, py - 760, '2008', y8.sc, y8.h);
  if (a >= N.peace) { const k = C.eOut5((a - N.peace) / .3); g.save(); g.globalAlpha = 1 - k * .6; g.strokeStyle = PAL.brass; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28, r1 = 60 + 40 * k, r2 = r1 + 40; g.beginPath(); g.moveTo(px + Math.cos(an) * r1, py - 300 + Math.sin(an) * r1); g.lineTo(px + Math.cos(an) * r2, py - 300 + Math.sin(an) * r2); g.stroke(); } g.restore(); }
  g.restore();
}

// 'ke Mahkamah Agung': a comic inset card pinned on the Pati panel (the court sits in Jakarta), slapped in on 'Mahkamah'
function courthouse(g, a, t0, tOut, px, py) {
  const s = C.slap(a, t0, .2); if (!s.on) return;
  const out = clamp((a - tOut) / .35); if (out >= 1) return;   // a cutaway: peels off upward when the line moves on
  const cx = px + 260 * out * out, cy = py - 820 - 1100 * out * out;
  g.save(); g.translate(cx, cy); g.scale(s.sc * (1 + .15 * out), s.sc * (1 + .15 * out)); g.rotate(-.02 + .5 * out * out);
  if (s.h > .01) { g.save(); g.translate(30 + 30 * s.h, 40 + 30 * s.h); g.fillStyle = `rgba(30,18,8,${.2 + .1 * s.h})`; g.fillRect(-250, -260, 500, 520); g.restore(); }
  const card = new Path2D(); card.rect(-250, -260, 500, 520); C.sheet(g, card, PAL.page, { sh: s.h > .01 ? 0 : 5, edge: 8, hair: 2 });
  g.save(); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.strokeRect(-232, -242, 464, 484); g.restore();
  const stone = '#E9DFC8', shade = '#CFC2A3';
  const ped = new Path2D(); ped.moveTo(-170, -95); ped.lineTo(0, -185); ped.lineTo(170, -95); ped.closePath(); C.sheet(g, ped, stone, { sh: 3, edge: 6, rim: 10 });
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-185, -95, 370, 28); return p; })(), shade, { sh: 2, edge: 5 });
  for (let i = 0; i < 5; i++) { const x = -150 + i * 75; const col = new Path2D(); col.rect(x - 17, -67, 34, 150); C.sheet(g, col, stone, { sh: 3, edge: 5 });
    g.save(); g.strokeStyle = 'rgba(42,33,26,.25)'; g.lineWidth = 2; for (const dx of [-8, 0, 8]) { g.beginPath(); g.moveTo(x + dx, -62); g.lineTo(x + dx, 78); g.stroke(); } g.restore(); }
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-200, 83, 400, 22); p.rect(-220, 105, 440, 22); return p; })(), shade, { sh: 2, edge: 5 });
  C.pin(g, -218, -238, 10); C.pin(g, 218, -238, 10);
  C.slip(g, 0, 190, 'MAHKAMAH AGUNG · JAKARTA', { size: 30, pin: false, rot: 0 });
  g.restore();
}
// ---------------- frame ----------------
function draw(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);   // hard cut: never show black; the file is trimmed at the cut
  const c = camera(t);
  g.save(); g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  C.table(g); C.page(g, PAGE);
  drawP3(g, t); drawP1(g, t);
  C.panelFrame(g, P1); C.panelFrame(g, P3, 0);
  C.paperGrain(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, .55);
  g.restore();
}
let CHUNKS = [];
function overlay(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);
  // caption box: current chunk
  let cur = null; for (let i = 0; i < CHUNKS.length; i++) { const c = CHUNKS[i], s = c[0].s - .05, e = (CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - .05, c.at(-1).e + .9) : c.at(-1).e + .9); if (t >= s && t < e) { cur = c; break; } }
  if (cur) C.captionBox(g, cur, t, W, 1650, { size: 60 });   // the last line rides on open sea at the top
  // warm vignette
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, 'rgba(40,20,8,.32)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

startToon({
  blurSamples: 1, shutter: .5,
  build: async () => {
    await C.loadFonts(BASE); C.initPaper();
    const D = await (await fetch(BASE + 'data/java.json')).json();
    MAP1 = C.makeMap(D.rings, M1); MAP3 = C.makeMap(D.detail, M3); JAVA = C.makeMap(D.java, M1).land;
    for (const k in CITY) XY[k] = MAP1.proj(...CITY[k]);
    timing(); buildPatch();
    await C.loadLogos(BASE, LOGO_FILES);
    C.setIcons({ 'SOSRO': 'tea' });   // fallback prop only while a logo file is missing
    MC = document.createElement('canvas').getContext('2d');
    CHUNKS = C.chunkWords(window.WORDS_DATA.words, 22);
  },
  draw, overlay,
});
