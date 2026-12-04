// Kota Ngaku part 2: comic-history paper reel (same page language as part 1). Every beat is anchored to a spoken word.
import { W, H, clamp, lerp, ease, prog, spring, T, E, track, startToon } from '../../vendor/toon.js';
import * as C from './comic.js';
const { PAL } = C;
const BASE = new URL('./', import.meta.url).href;

// ---------------- world layout (page units) ----------------
// one map at true geography (lon 94.6-117, lat -9.7-6.3): Sumatra north-west of Java, Kalimantan to the north.
// Jakarta's blue patch covers every Indonesian island; neighbours (MY, SG, BN) stay plain paper.
const PAGE = { x: -2260, y: -1180, w: 4900, h: 3700 };
const P1 = { x: -2180, y: -1100, w: 4740, h: 3520 };
const M1 = { lon0: 105.2, lat0: -7.0, x0: 80, y0: 1735, s: 210, latc: 0, lonA: 95, lonB: 117, latA: -10, latB: 6, grat: 1 };
let MAP1, JAVA;

const CITY = { jakarta: [106.85, -6.2], tangerang: [106.63, -6.18], semarang: [110.42, -6.97], solo: [110.82, -7.57], surabaya: [112.75, -7.26] };
const MEDAN = [98.67, 3.59];
const XY = {};

// ---------------- cast ----------------
const CH = {
  jak: { kind: 'human', coat: PAL.jak, coatD: PAL.jakD, pants: '#2E3B57', hat: 'quiff', glasses: true, tie: PAL.brass, lapel: true },
  surabaya: { kind: 'human', coat: PAL.teal, coatD: PAL.tealD, pants: PAL.ink, hat: 'peci' },
  solo: { kind: 'human', coat: PAL.brick, coatD: PAL.brickD, pants: '#3B2F28', hat: 'headband', hatCol: PAL.ochre, cheek: true },
  semarang: { kind: 'human', coat: PAL.sage, coatD: PAL.sageD, pants: PAL.ink, hat: 'cap', hatCol: PAL.teal },
  tangerang: { kind: 'human', coat: PAL.plum, coatD: '#6B455B', pants: PAL.ink, hat: 'bun', cheek: true },
};
// where each region's puppet stands (dx from its city) and which way it faces (-1 = looks west)
const STAND = { surabaya: [160, -1], solo: [200, -1], semarang: [-270, 1], tangerang: [-190, 1] };
// slip layout: [dx, dy, text, rot, size]; dy > 0 hangs below the dot, dy < 0 floats above it
const LAYOUT = { surabaya: [-40, -150, 'KAPAL API', -.03, 54], solo: [0, 150, 'PARAMEX', .03, 54], semarang: [90, -150, 'SIDO MUNCUL', -.03, 54], tangerang: [-40, 150, 'BANGO', .03, 54] };
const LABEL = { surabaya: { dy: 38, dx: -10, align: 'right' }, semarang: { dy: 38 }, solo: { dy: -38 }, tangerang: { dy: 42, dx: -14, align: 'right' } };

// ---------------- timing ----------------
let K = {};
const HOPS = ['tangerang', 'jak', 'semarang', 'solo', 'surabaya', 'medan'];
const hop = (t, t0, d) => t >= t0 && t < t0 + d ? Math.sin((t - t0) / d * Math.PI) : 0;
const REST = [1000, 1310];                 // where the face-down "?" card waits after the hook
let SOLO_SPOT, MEDAN_SPOT, MXY;
function timing() {
  const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);
  K = {
    hook: { pile: -.12, q: t('kira') - .02, hang: t('lahir'), stamp: t('jakarta', 1) - .04, flip0: e('jakarta', 1) + .12, conv: t('ada') - .05, satu: t('satu'), ring: t('ngecoh', 1) - .1, settle: e('ngecoh', 1) + .15 },
    surabaya: { cam: t('surabaya') - .4, pop: t('surabaya') + .1, tear: t('kapal') - .05, slip: t('api'), year: t('1927') },
    solo: { cam: t('solo', 1) - .35, pop: t('solo', 1) + .05, tear: t('paramex') - .08, slip: t('paramex') + .15 },
    semarang: { cam: t('semarang') - .35, pop: t('semarang') + .1, tear: t('sido') - .05, slip: t('muncul') },
    tangerang: { cam: t('tangerang') - .35, pop: t('tangerang') + .1, tear: t('kecap') - .05, slip: t('bango') },
    jak: { cam: t('kalau') - .35, slip: t('la') - .02, puff: t('betul'), tag: t('jakarta', 2) - .05 },
    q: { cam: t('terus') - .35, wob: t('ngecoh', 2), brand: t('brand', 1), apa: t('apa', 1), flip: t('ayam') - .06, ring: t('ayam') + .2 },
    fly: { t0: t('pendirinya') + .05, t1: t('solo', 3) - .02 },
    yank: { thread: t('tapi') - .05, taut: t('warung'), t0: t('pertamanya') - .12, t1: t('buka') + .08, stall: t('buka') + .1, year: t('1991') },
    end: { komen: t('komen'), cam: t('kota') - .6, q: t('kota') + .05, push: t('nyumbang') - .15, sc: t('kota') + .2, cut0: t('nyumbang') + .05, bawah: t('bawah'), cut: e('bawah') + .4 },
  };
  { const ws = window.WORDS_DATA.words; K.hook.lands = [1, 2, 3, 4, 5, 0].map(j => j ? ws[j].s - .04 : 0); }   // the '?' card is down on frame 1, then one logo per word: kira, brand-brand, ini, lahir, di
  K.medan = { tear: K.yank.stall - .12 };
  K.tears = ['surabaya', 'solo', 'semarang', 'tangerang', 'medan'].map(k => [k, K[k].tear]);
  K.end.hops = HOPS.map((_, i) => K.end.cam + .62 + i * .13);   // overview: every brand hops once, west to east then up to Medan
}

// ---------------- Jakarta's patch over Java ----------------
const HOLES = {};
const HOLE_R = { surabaya: [92, 78], solo: [80, 68], semarang: [80, 66], tangerang: [40, 36], medan: [96, 80] };
const HOLE_DX = { tangerang: -26 };   // Tangerang sits 46 px from Jakarta: keep its hole clear of Jakarta's dot
function buildHoles() { let sd = 11; for (const k in HOLE_R) { const [x, y] = XY[k]; HOLES[k] = C.tornPoly(x + (HOLE_DX[k] || 0), y, HOLE_R[k][0], HOLE_R[k][1], sd++); } }

// ---------------- camera ----------------
const view = (cx, cy, z, r = 0) => ({ x: cx, y: cy, z, r });
const onCity = (k, z = 1.45, dx = 100) => { const [x, y] = XY[k]; return view(x + dx, y - 100 / z, z); };
function camera(t) {
  const k = K, [rx, ry] = REST;
  const hook = view(830, 1420, 1.15);
  const keys = [
    { t: 0, ...view(1000, 1385, 1.72) },
    { t: k.hook.conv - .35, ...view(1000, 1390, 1.84), e: ease.inOut },
    { t: k.hook.conv + .2, ...hook, e: ease.inOutExpo },
    { t: k.hook.ring + .3, ...view(900, 1400, 1.22), e: ease.out },
    { t: k.surabaya.cam, ...view(900, 1400, 1.23), e: ease.out },
    { t: k.surabaya.cam + .45, ...onCity('surabaya', 1.42, 30), e: ease.inOutExpo },
    { t: k.solo.cam, ...onCity('surabaya', 1.56, 20), e: ease.inOut },
    { t: k.solo.cam + .4, ...onCity('solo', 1.45, 100), e: ease.inOutExpo },
    { t: k.semarang.cam, ...onCity('solo', 1.48, 95), e: ease.out },
    { t: k.semarang.cam + .4, ...onCity('semarang', 1.45, -40), e: ease.inOutExpo },
    { t: k.tangerang.cam, ...onCity('semarang', 1.48, -40), e: ease.out },
    { t: k.tangerang.cam + .42, ...onCity('tangerang', 1.4, 80), e: ease.inOutExpo },
    { t: k.jak.cam, ...onCity('tangerang', 1.42, 85), e: ease.out },
    { t: k.jak.cam + .4, ...view(470, 1390, 1.36), e: ease.inOutExpo },
    { t: k.jak.puff, ...view(470, 1385, 1.4), e: ease.out },
    { t: k.jak.puff + .3, ...view(480, 1450, 1.6), e: ease.outExpo },
    { t: k.q.cam, ...view(480, 1455, 1.66), e: ease.out },
    { t: k.q.cam + .45, ...view(1000, 1440, 1.62), e: ease.inOutExpo },
    { t: k.q.flip, ...view(1000, 1440, 1.72), e: ease.inOut },
    { t: k.q.flip + .3, ...view(1000, 1440, 1.66), e: ease.outExpo },
    { t: k.fly.t0, ...view(1000, 1440, 1.68), e: ease.out },
    { t: k.fly.t1 + .1, ...view(1400, 1770, 1.38), e: ease.inOutExpo },
    { t: k.yank.taut, ...view(1400, 1750, 1.36), e: ease.out },
    { t: k.yank.t0, ...view(1400, 1750, 1.36), e: ease.out },
    { t: (k.yank.t0 + k.yank.t1) / 2, ...view((1400 + MXY[0]) / 2, (1750 + MXY[1]) / 2, .62), e: ease.inOut },
    { t: k.yank.t1 + .05, ...view(MXY[0] - 34, MXY[1] + 200, 1.3), e: ease.inOut },
    { t: k.end.cam, ...view(MXY[0] - 34, MXY[1] + 190, 1.42), e: ease.inOut },
    { t: k.end.cam + .55, ...view(-450, 660, .56), e: ease.inOutExpo },   // the route from Medan runs down-right to Solo: drift along it
    { t: k.end.push, ...view(250, 670, .56), e: ease.inOut },
    { t: k.end.push + .55, ...view(900, 1095, .98), e: ease.inOutExpo },
    { t: k.end.cut + .2, ...view(900, 1090, 1.0), e: ease.inOut },
  ];
  const c = track(keys, t);
  const hits = [[k.surabaya.slip, 7], [k.solo.slip, 7], [k.semarang.slip, 7], [k.tangerang.slip, 7], [k.jak.slip + .1, 10], [k.jak.tag, 6],
    [k.q.flip + .2, 12], [k.q.wob, 6], [k.fly.t1, 6], [k.yank.stall, 9], [k.yank.year, 5], [k.end.bawah, 13], [k.jak.puff, 8], [k.hook.stamp, 8], [k.q.apa, 5], [k.end.q, 6], [k.surabaya.year, 5]];
  const sh = C.shake(t, hits);
  const v = clampToPage(safeFrame(c, t));
  return { x: v.x + sh.x / c.z, y: v.y + sh.y / c.z, z: c.z, r: (c.r || 0) + sh.r };
}
function clampToPage(c) {
  const hw = (W / 2 + 36) / c.z, hh = (H / 2 + 36) / c.z, o = { ...c };   // 36 px spare so the shake never shows the border
  o.x = P1.w > 2 * hw ? clamp(c.x, P1.x + hw, P1.x + P1.w - hw) : P1.x + P1.w / 2;   // keep the frame inside the map border
  o.y = P1.h > 2 * hh ? clamp(c.y, P1.y + hh, P1.y + P1.h - hh) : P1.y + P1.h / 2;
  return o;
}
// every slip being talked about must sit >= 60 px inside the frame and above the caption band
const SAFE = { l: 60, r: W - 60, t: 200, b: 1560 };
let MC = null;
function spokenSlips(t) {
  const out = [], add = (t0, t1, x, y, text, size) => { const w = Math.min(1, prog(t, t0 - .35, t0, ease.inOut), 1 - prog(t, t1, t1 + .35, ease.inOut)); if (w > 0) out.push({ x, y, hw: C.slip(MC, 0, 0, text, { size, dry: true, logoOnly: !!C.logoFor(text) }).w / 2, hh: (C.logoFor(text) ? 1.15 : .95) * size, w }); };
  const next = { surabaya: K.solo.cam, solo: K.semarang.cam, semarang: K.tangerang.cam, tangerang: K.jak.cam };
  for (const k in next) { const L = LAYOUT[k], [x, y] = XY[k]; add(K[k].slip, next[k], x + L[0], y + L[1], L[2], L[4]); }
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
const tp = t => C.step(t);                          // puppets act on twos
function popScale(t, t0) { if (t < t0) return 0; const k = clamp((t - t0) / .3); return 1 + .18 * (1 - C.eOut5(k)); }

function regionPuppet(g, t, key) {
  const R = K[key], [x, y] = XY[key], [dx, f] = STAND[key];
  const a = tp(t); if (a < R.pop) return;
  const life = R.tear + 1.5; if (a > life + .25) return;
  const exitK = clamp((a - life) / .25), sc = popScale(a, R.pop);
  if (sc <= .02) return;
  const reach = prog(a, R.pop + .1, R.tear - .08, ease.out), yank = prog(a, R.tear - .06, R.tear + .1, ease.out);
  const st = { x: x + dx + (key === 'tangerang' ? -1 : 1) * 700 * exitK * exitK,   // exit away from the next city's shot
     y: y + 40 - 60 * Math.sin(exitK * Math.PI), s: .56 * sc, f, expr: a < R.tear ? 'determined' : 'happy', hop: a > R.tear + .15 ? Math.abs(Math.sin((a - R.tear) * 9)) * 26 * clamp(1 - (a - R.tear - .15) / 1.2) : 0,
    lean: -.12 * yank + .04 * reach, legF: -.12, legB: .1 };
  const fx = 250 + 70 * yank, fy = -170 - 250 * yank;
  st.tgtF = [lerp(90, fx, reach), lerp(-230, fy, reach)];
  st.armB = [-.4 - .6 * yank, -.2];
  C.puppet(g, CH[key], st);
}
function flap(g, t, key) {
  const R = K[key], d = t - R.tear; if (d < 0 || d > .42) return;
  const pts = HOLES[key], [cx, cy] = XY[key], dir = key === 'tangerang' ? 1 : -1;
  const lift = C.eOut5(clamp(d / .08)), fly = clamp((d - .06) / .36), f2 = fly * fly;
  g.save(); g.translate(cx + dir * 900 * f2, cy - 200 * lift - 420 * fly + 600 * f2); g.rotate(dir * (.3 * lift + 4 * f2)); g.scale(1 - .35 * fly, 1 - .35 * fly); g.translate(-cx, -cy);
  C.patch(g, pts, PAL.jak, { h: .6 + .4 * lift, dash: false, fib: pts, fibSeed: 7 });
  g.restore();
}
function hung(g, t, t0, key) {
  const s = C.slap(t, t0); if (!s.on) return; const L = LAYOUT[key], [x, y] = XY[key], sx = x + L[0], sy = y + L[1] - 34 * hop(t, K.end.hops[HOPS.indexOf(key)], .34);
  if (s.land) { g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y + (L[1] > 0 && LABEL[key].dy > 0 ? 58 : 0)); g.lineTo(sx, sy - Math.sign(L[1]) * L[4] * 1.05); g.stroke(); g.restore(); }
  C.slip(g, sx, sy, L[2], { size: L[4], sc: s.sc, h: s.h, rot: L[3], logoOnly: !!C.logoFor(L[2]) });
}
function ring(g, x, y, rx, ry, t0, t, rot = -.08) {
  if (t < t0) return; const u = C.eOut5(clamp((t - t0) / .35));
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = PAL.red; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI + u * Math.PI * 2.1); g.stroke(); g.restore();
}

// ---------------- the mystery card (Wong Solo): face-down in the hook, flipped on 'Wong', flown to Solo, yanked to Medan ----------------
const PILE = ['KAPAL API', 'PARAMEX', 'SIDO MUNCUL', 'BANGO', 'LA FONTE', 'WONG SOLO'];
const KEEP = 5;
const card = (g, x, y, txt, f, o) => {   // f: 0 face up, 1 face down
  const sx = Math.max(.04, Math.abs(Math.cos(f * Math.PI))); g.save(); g.translate(x, y); g.scale(sx, 1);
  C.slip(g, 0, 0, txt, { size: o.size || 44, logoOnly: !!C.logoFor(txt), back: f >= .5, fill: f >= .5 ? '#E6D6B2' : undefined, ...o }); g.restore(); };
function hookPile(g, t) {
  const H = K.hook; if (t > K.surabaya.cam + .6) return;
  const [cx, cy] = REST, conv = C.eOut5(clamp((t - H.conv) / .3));
  const order = [2, 4, 0, 3, 1, 5];      // stacking after the shuffle: the kept card ends on top
  PILE.forEach((txt, i) => {
    if (i === KEEP && t >= H.satu) return;          // the kept card is drawn by mysteryCard from here on
    const col = i % 2, row = Math.floor(i / 2), x0 = 845 + col * 310, y0 = 1260 + row * 150;
    const s = C.slap(t, H.lands[i], .16); if (!s.on) return;
    const f = i === KEEP ? 1 : clamp((t - H.flip0 - i * .06) / .2);
    const hang = t > H.hang && t < H.conv ? .05 * Math.sin((t - H.hang) * 9 + i * 1.7) * Math.min(1, (t - H.hang) * 3) : 0;
    const k = order.indexOf(i), sat = clamp((t - H.satu - k * .03) / .5), sat2 = sat * sat;
    if (sat >= 1) return;
    const x = lerp(x0, cx + (k - 2.5) * 5, conv) + (k % 2 ? 1 : -1) * 900 * sat2, y = lerp(y0, cy - k * 5, conv) - 500 * sat + 150 * sat2;
    card(g, x, y, txt, f, { size: 52, sc: s.sc, h: Math.max(s.h, .5 * Math.sin(sat * Math.PI), .4 * Math.sin(f * Math.PI)), rot: lerp((i % 2 ? .04 : -.04) + hang, (k - 2.5) * .05, conv) + 1.4 * sat2 * (k % 2 ? 1 : -1) });
  });
}
// JAKARTA? stamp over the pile: drawn above the panel frames so the gutter never clips it
function hookStamp(g, t) {
  const H = K.hook;
  const q = C.slap(t, H.stamp, .16); if (q.on && t < H.conv + .4) { const fa = 1 - clamp((t - H.conv - .2) / .2), sc = 1 + .5 * (1 - C.eOut5(clamp((t - H.stamp) / .16)));
    g.save(); g.translate(990, 1122); g.scale(sc, sc); C.stampMark(g, 0, 0, 'JAKARTA?', fa, -.06, 74); g.restore(); }
}
function cardPos(t) {
  const [rx, ry] = REST, F = K.fly, Y = K.yank;
  if (t < F.t0) return { x: rx, y: ry, h: 0 };
  if (t < F.t1) { const u = prog(t, F.t0, F.t1, ease.inOut); return { x: lerp(rx, SOLO_SPOT[0], u), y: lerp(ry, SOLO_SPOT[1], u) - 260 * Math.sin(u * Math.PI), h: Math.sin(u * Math.PI) * .9 }; }
  if (t < Y.t0) { const tug = t >= Y.taut ? Math.sin((t - Y.taut) * 40) * 6 * prog(t, Y.taut, Y.t0) : 0; return { x: SOLO_SPOT[0] + tug, y: SOLO_SPOT[1] - 18 * prog(t, Y.taut, Y.t0), h: .15 * prog(t, Y.taut, Y.t0) }; }
  if (t < Y.t1) { const u = prog(t, Y.t0, Y.t1, ease.inOutExpo); return { x: lerp(SOLO_SPOT[0], MEDAN_SPOT[0], u), y: lerp(SOLO_SPOT[1], MEDAN_SPOT[1], u), h: Math.sin(u * Math.PI) * .9 }; }
  return { x: MEDAN_SPOT[0], y: MEDAN_SPOT[1], h: 0 };
}
function mysteryCard(g, t) {
  const H = K.hook, Q = K.q, Y = K.yank; if (t < H.lands[KEEP] - .16) return;
  if (t < H.satu) return;   // still part of the pile
  const [cx, cy] = REST, k = 5;
  const p = cardPos(t);
  const f = 1 - clamp((t - Q.flip) / .22);                        // 1 face down -> 0 face up on 'Wong'
  const wob = t >= Q.wob - .1 && t < Q.flip ? .12 * Math.sin((t - Q.wob) * 16) * clamp((t - Q.wob + .1) * 4) : 0;
  const jump = 46 * hop(t, Q.apa, .34);   // the card hops on 'apa?'
  const hit = t >= Q.flip + .11 ? 1 + .25 * (1 - C.eOut5(clamp((t - Q.flip - .11) / .3))) : 1;
  const atMedan = t >= Y.t1;
  let size = 55 * (1 + .25 * C.eOut5(clamp((t - H.satu) / .3)) - .25 * C.eOut5(clamp((t - H.settle) / .4)));
  if (t >= Q.flip) size = 76 * hit; if (t >= K.fly.t0 && !atMedan) size = lerp(76, 58, prog(t, K.fly.t0, K.fly.t1, ease.inOut)); if (atMedan) size = 54;
  const rot = t < H.settle ? (k - 2.5) * .05 * (1 - C.eOut5(clamp((t - H.satu) / .3))) : -.04 + wob;
  if (t >= K.fly.t1 && t < Y.t0 + .05) { g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(...XY.solo); g.lineTo(p.x - 130, p.y + 10); g.stroke(); g.restore(); }
  // 'brand apa?': little red question marks pop round the face-down card, gone on the flip
  if (t >= Q.brand && t < Q.flip + .12) { const QM = [[-250, -60, -.25, 70], [235, -95, .2, 84], [-180, 120, .15, 58], [260, 95, -.18, 64]];
    QM.forEach(([dx, dy, r, sz], i) => { const s = C.slap(t, Q.brand + i * .1, .14); if (!s.on) return; const out = clamp((t - Q.flip) / .12), j = hop(t, Q.apa + i * .04, .3);
      g.save(); g.translate(cx + dx * (1 + .4 * out), cy + dy - 30 * j - 40 * out); g.rotate(r + .08 * Math.sin(C.step(t) * 6 + i)); g.scale(s.sc * (1 - out), s.sc * (1 - out)); g.globalAlpha = 1 - out;
      g.font = `${sz}px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = PAL.cap; g.strokeText('?', 0, 0); g.fillStyle = PAL.red; g.fillText('?', 0, 0); g.restore(); }); }
  card(g, p.x, p.y - k * 5 * (t < H.settle ? 1 : 0) - jump - 34 * hop(t, K.end.hops[5], .34), 'WONG SOLO', f, { size, sc: 1, h: Math.max(p.h, .4 * Math.sin(f * Math.PI)), rot: atMedan ? -.03 : rot, pin: p.h < .05 });
  // ring in the hook ('ngecoh') and again on the reveal
  if (t >= H.ring && t < K.surabaya.cam + .3) ring(g, cx, cy, 190, 120, H.ring, t, -.12);
  if (t >= Q.ring && t < K.fly.t0) ring(g, cx, cy, 270, 140, Q.ring, t, -.06);
  C.inkBurst(g, cx, cy, t, Q.flip + .11, 230, 16, 4);
}
// red thread from Medan pulling the card north
// after the yank: the route stays printed on the map, Solo to the warung in Medan
function routeLine(g, t) {
  const Y = K.yank; if (t < Y.t1) return;
    const [ax, ay] = XY.solo, bx = MEDAN_SPOT[0], by = MEDAN_SPOT[1] + 70, u = C.eOut5(clamp((t - Y.t1) / .5));
    g.save(); g.setLineDash([22, 16]); g.lineWidth = 7; g.strokeStyle = PAL.red; g.lineCap = 'round'; g.globalAlpha = lerp(.85, .5, prog(t, K.end.cam, K.end.cam + .6));
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((ax + bx) / 2 + 260, (ay + by) / 2, lerp(bx, ax, u), lerp(by, ay, u)); g.stroke(); g.restore();
    C.pin(g, bx, by, 10);
}
function thread(g, t) {
  const Y = K.yank; if (t < Y.thread) return;
  if (t >= Y.t1) return;   // after the yank the route is printed on the map (routeLine), under the cards
  const p = cardPos(t), [mx, my] = MXY, grow = C.eOut5(clamp((t - Y.thread) / .3)), taut = prog(t, Y.taut - .1, Y.taut + .1, ease.out);
  const ex = lerp(p.x, mx, grow), ey = lerp(p.y, my, grow), sag = (1 - taut) * 160;
  g.save(); g.strokeStyle = PAL.red; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(p.x, p.y - 50); g.quadraticCurveTo((p.x + ex) / 2 + sag, (p.y + ey) / 2, ex, ey); g.stroke();
  g.restore();
  if (t >= Y.t1 - .05) { C.pin(g, mx, my, 10); }
}

// ---------------- Jakarta himself ----------------
function drawJakarta(g, t) {
  const a = tp(t), [jx, jy] = XY.jakarta, x = jx + 120, y = jy + 30, J = K.jak;
  const st = { x, y, s: .6, f: 1, expr: 'smug', legF: -.08, legB: .1, tgtF: [96, -232], tgtB: [-96, -232], lean: .02 };
  if (a >= K.hook.q && a < K.hook.conv) { st.lean = .04 * Math.sin((a - K.hook.q) * 5); }
  if (a >= K.hook.conv && a < J.cam + .3) { st.expr = 'shock'; st.tgtF = [150, -560]; st.tgtB = [-150, -560]; }
  if (a >= K.tangerang.cam + .3 && a < J.cam + .3) st.f = -1;     // spins round: Tangerang is right behind him
  if (a >= J.cam + .3 && a < K.q.cam + .2) { const pf = a >= J.puff ? spring(a, J.puff, 1.6, 6) : 0; st.expr = a >= J.slip ? 'happy' : 'smug';
    st.s = .6 * (1 + .08 * pf); st.lean = -.1 * pf; st.tgtF = [96, -232]; st.tgtB = [-96, -232]; }
  if (a >= K.q.cam + .2) { st.expr = a >= K.q.flip ? 'shock' : 'smug'; st.tgtF = [96, -232]; st.tgtB = [-96, -232]; }
  if (a >= K.fly.t0) { st.expr = 'smug'; st.tgtF = [96, -232]; }
  C.puppet(g, CH.jak, st);
  // LA FONTE held overhead: his own brand
  if (a >= J.cam + .2) {
    const s = C.slap(a, J.slip, .2), pf = a >= J.puff ? spring(a, J.puff, 1.6, 6) : 0, out = prog(a, K.q.cam, K.q.cam + .3, ease.in), set = prog(a, K.q.cam, K.q.cam + .4, ease.inOut);
    if (s.on) C.slip(g, x - lerp(230, 140, set), y - lerp(400, 415, set) - 30 * pf - 34 * hop(a, K.end.hops[1], .34) - 22 * hop(a, J.slip + .75, .3), 'LA FONTE', { size: lerp(54, 40, set), logoOnly: !!C.logoFor('LA FONTE'), sc: s.sc * (1 + .06 * pf), h: s.h, rot: -.04 });
    const bg = C.slap(a, J.tag, .16); if (bg.on && out < 1) { g.save(); g.globalAlpha = 1 - out; C.slip(g, x - 250, y - 262 - 600 * out, 'BOGASARI, JAKUT', { size: 16, sc: bg.sc, h: bg.h, rot: .03 }); g.restore(); }
    const tg = C.slap(a, J.puff + .05, .16);
    if (tg.on && out < 1) { g.save(); g.globalAlpha = 1 - out; g.translate(x - 232, y - 318 - 30 * pf - 600 * out); g.rotate(-.06); const sc2 = 1 + .4 * (1 - C.eOut5(clamp((a - J.puff - .05) / .16))); g.scale(sc2, sc2); g.fillStyle = PAL.cap; g.fillRect(-98, -21, 196, 42); g.strokeStyle = PAL.redD; g.lineWidth = 4; g.strokeRect(-92, -16, 184, 32); g.font = `700 21px ${C.F.print}`; g.letterSpacing = '2px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.redD; g.fillText('BUKAN ITALIA', 0, 1); g.restore(); }
  }
}

// ---------------- Medan: the first warung ----------------
function warung(g, t) {
  const Y = K.yank, s = C.slap(t, Y.stall, .22); if (!s.on) return;
  const [mx, my] = MXY, x = mx - 20, y = my - 10;
  g.save(); g.translate(x, y); g.scale(s.sc, s.sc);
  if (s.h > .01) { g.save(); g.translate(30, 40); g.fillStyle = `rgba(30,18,8,${.15 + .1 * s.h})`; g.fillRect(-190, -300, 380, 300); g.restore(); }
  for (const px of [-160, 160]) C.sheet(g, (() => { const p = new Path2D(); p.rect(px - 10, -250, 20, 250); return p; })(), '#8C6A44', { sh: 2, edge: 5 });
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-180, -110, 360, 110); return p; })(), PAL.ochre, { sh: 3, edge: 6, rim: 10 });
  g.save(); g.strokeStyle = 'rgba(42,33,26,.35)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-180 + i * 60, -104); g.lineTo(-180 + i * 60, -6); g.stroke(); } g.restore();
  for (let i = 0; i < 8; i++) { const p = new Path2D(); const x0 = -200 + i * 50; p.moveTo(x0, -300); p.lineTo(x0 + 50, -300); p.lineTo(x0 + 50, -250); p.arc(x0 + 25, -250, 25, 0, Math.PI); p.closePath(); C.sheet(g, p, i % 2 ? PAL.cap : PAL.red, { sh: 2, edge: 5 }); }
  // a little grill with smoke curls
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-120, -150, 120, 40); return p; })(), PAL.ink, { sh: 2, edge: 4 });
  g.save(); g.strokeStyle = 'rgba(251,246,232,.85)'; g.lineWidth = 6; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const ph = C.step(t) * 3 + i * 2.1, ox = -95 + i * 35; g.beginPath(); for (let k = 0; k <= 10; k++) { const yy = -160 - k * 9, xx = ox + Math.sin(ph + k * .6) * 8; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
  g.restore(); g.restore();
  g.save(); g.font = `400 22px ${C.F.print}`; g.letterSpacing = '4px'; g.textAlign = 'center'; g.fillStyle = PAL.inkL; g.globalAlpha = Math.min(1, s.sc); g.fillText('● ILUSTRASI', x - 60, y - 322); g.restore();
}
// Medan, north Sumatra: the first warung, in its own torn hole of the same patch
function drawMedan(g, t) {
  if (t >= K.yank.stall - .05) C.place(g, MAP1, ...MEDAN, 'medan', { dy: 44, dx: 0, size: 34, align: 'center', ls: 6, bg: true });
  warung(g, t);
  const y9 = C.slap(t, K.yank.year); if (y9.on) C.yearTag(g, MXY[0] + 235, MXY[1] - 250, '1991', y9.sc, y9.h);
  const po = C.slap(t, K.yank.year + .5, .18); if (po.on) C.slip(g, MXY[0] + 205, MXY[1] + 62, 'POLONIA', { size: 30, sc: po.sc, h: po.h, rot: .05 });
}
// island names in light tracked print, so a gap of sea never reads as a hole in the map
const REGION = [['SUMATERA', 101.2, .2, 44], ['KALIMANTAN', 113.2, -1.2, 44], ['MADURA', 113.95, -7.02, 24], ['BALI', 115.15, -8.4, 22]];
function regionLabels(g) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [n, lo, la, sz] of REGION) { const [x, y] = MAP1.proj(lo, la); g.font = `400 ${sz}px ${C.F.print}`; g.letterSpacing = Math.round(sz * .35) + 'px';
    g.fillStyle = 'rgba(251,246,232,.82)'; g.fillText(n, x, y); }
  g.restore();
}

// ---------------- Java panel ----------------
function yearAt(g, t, city, yr, t0, tOut) {
  if (t < t0 - .2 || t > tOut + .3) return; const [x, y] = XY[city], s = C.slap(t, t0), off = prog(t, tOut - .05, tOut + .3, ease.in);
  if (s.on) C.yearTag(g, x - 150 - 300 * off, y - 420 - 500 * off, yr, s.sc * (1 + .3 * off), Math.max(s.h, off));
}
function drawP1(g, t) {
  C.drawMap(g, MAP1, P1, { gap: 9 });
  C.compass(g, 1790, 1200, .8);
  g.save(); C.clipRect(g, P1);
  const holes = K.tears.filter(([, tt]) => t >= tt).map(([k]) => HOLES[k]);
  C.landPatch(g, JAVA, holes, PAL.jak, { h: 0, dilate: 22 });
  regionLabels(g);
  drawMedan(g, t);
  routeLine(g, t);
  for (const k in LAYOUT) hung(g, t, K[k].slip, k);
  yearAt(g, t, 'surabaya', '1927', K.surabaya.year, K.solo.cam);
  for (const [k] of K.tears) flap(g, t, k);
  for (const k in STAND) regionPuppet(g, t, k);
  drawJakarta(g, t);
  for (const k in LABEL) if (t >= K[k].pop) { const o = k === 'semarang' && t >= K.end.cam + .3 ? { dy: -38, dx: -30 } : LABEL[k]; C.place(g, MAP1, ...CITY[k], k, { dy: o.dy, dx: o.dx ?? 0, size: 30, align: o.align || 'center', ls: 6, bg: true }); }
  if (t >= K.jak.cam) C.place(g, MAP1, ...CITY.jakarta, 'jakarta', { dy: -84, dx: 70, size: 30, align: 'center', ls: 6, bg: true });   // named only when its own brand is
  hookPile(g, t);
  ending(g, t);
  g.restore();
}
// the viewer's city: a "?" patch at the spot where the mystery card waited, cut out and flipped to KOTA LO: ____
function ending(g, t) {
  const q = C.slap(t, K.end.q, .24); if (!q.on) return;
  const [cx, cy] = [920, 1350], E0 = K.end.cut0;
  const cutK = prog(t, E0, E0 + .45, ease.inOut), flip = prog(t, E0 + .48, E0 + .78, ease.inOut), back = flip > .5;
  g.save(); g.translate(cx, cy); g.scale(q.sc * Math.max(.03, Math.abs(Math.cos(flip * Math.PI))), q.sc); g.rotate(-.06);
  if (!back) { const pts = C.tornPoly(0, 0, 160, 125, 77, 40, .1); C.patch(g, pts, PAL.cap, { h: Math.max(q.h, .6 * Math.sin(flip * Math.PI)) });
    g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.beginPath(); g.ellipse(0, 0, 120, 90, 0, 0, 7); g.stroke(); g.restore();
    if (cutK > 0) { g.save(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.beginPath(); g.ellipse(0, 0, 120, 90, 0, -Math.PI / 2, -Math.PI / 2 + cutK * Math.PI * 2); g.stroke(); g.restore(); }
    g.font = `150px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.red; g.fillText('?', 0, 10);
  } else { const hit = t >= K.end.bawah ? C.eOut5((t - K.end.bawah) / .18) : 1; C.slip(g, 0, 0, 'KOTA LO: ____', { size: 60, rot: 0, sc: 1 + .3 * (1 - hit), h: Math.max(.4 * Math.sin(flip * Math.PI), .5 * (1 - hit)) });
    const u = prog(t, K.end.komen, K.end.bawah + .2, ease.lin);   // 'Komen': a red pen scribbles in the blank
    if (u > 0) { g.save(); g.strokeStyle = PAL.red; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      for (let i = 0; i <= 40 * u; i++) { const xx = 70 + i * 4.6, yy = -8 + Math.sin(i * 1.3) * 16 * (1 - i / 60); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); } }
  g.restore();
  const sd = C.slap(t, K.end.sc, .22);
  if (sd.on && t < E0 + .7) { let x = cx + 220, y = cy + 40, ang = 2.6, open = .35 + .3 * Math.abs(Math.sin((t - K.end.sc) * 9));
    if (t >= E0) { const an = -Math.PI / 2 + cutK * Math.PI * 2; x = cx + Math.cos(an) * 120; y = cy + Math.sin(an) * 90; ang = an + Math.PI; open = .15 + .4 * Math.abs(Math.sin(t * 24)); }
    const lv = prog(t, E0 + .45, E0 + .7, ease.in); C.scissors(g, x + 300 * lv, y - 400 * lv, ang, open, 1.05 * (sd.sc || 1)); }
}

// ---------------- frame ----------------
function draw(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);
  const c = camera(t);
  g.save(); g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  C.table(g); C.page(g, PAGE);
  drawP1(g, t);
  C.panelFrame(g, P1);
  hookStamp(g, t);
  // the mystery card and its thread travel across both panels, so they sit above the frames
  thread(g, t);
  mysteryCard(g, t);
  C.paperGrain(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, .55);
  g.restore();
}
let CHUNKS = [];
function overlay(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);
  let cur = null; for (let i = 0; i < CHUNKS.length; i++) { const c = CHUNKS[i], s = c[0].s - .05, e = (CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - .05, c.at(-1).e + .9) : c.at(-1).e + .9); if (t >= s && t < e) { cur = c; break; } }
  if (cur) C.captionBox(g, cur, t, W, 1650, { size: 60 });
  // PART 2: locked to the screen during the hook, so the camera never crops it
  if (t < K.hook.conv + .5) { const p2 = C.slap(t, 0, .2), fa = 1 - clamp((t - K.hook.conv - .2) / .3); if (p2.on) { g.save(); g.globalAlpha = fa; C.stampMark(g, 200, 250, 'PART 2', 1, -.07, 64 * p2.sc); g.restore(); } }
  // 'bawah': a big red arrow drops over the caption, pointing down at the comments, bobbing on twos
  const ar = C.slap(t, K.end.bawah, .14);
  if (ar.on) { const bob = 16 * Math.abs(Math.sin(C.step(t) * 7)); g.save(); g.translate(W / 2 - 40, 1420 + bob); g.scale(1.5 * ar.sc, 1.5 * ar.sc); g.fillStyle = PAL.red; g.strokeStyle = PAL.ink; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-22, -70); g.lineTo(22, -70); g.lineTo(22, 10); g.lineTo(55, 10); g.lineTo(0, 75); g.lineTo(-55, 10); g.lineTo(-22, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, 'rgba(40,20,8,.32)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

const LOGO_FILES = { 'KAPAL API': 'kapal_api.png', 'PARAMEX': 'paramex.png', 'SIDO MUNCUL': 'sido_muncul.png', 'BANGO': 'bango.png', 'LA FONTE': 'la_fonte.png', 'WONG SOLO': 'wong_solo.png' };
startToon({
  blurSamples: 1, shutter: .5,
  build: async () => {
    await C.loadFonts(BASE); C.initPaper();
    const D = await (await fetch(BASE + 'data/indo.json')).json();
    MAP1 = C.makeMap([...D.idn, ...D.foreign], M1); JAVA = C.makeMap(D.idn, M1).land;
    for (const k in CITY) XY[k] = MAP1.proj(...CITY[k]);
    MXY = MAP1.proj(...MEDAN); XY.medan = MXY;
    SOLO_SPOT = [XY.solo[0] + 345, XY.solo[1] + 150]; MEDAN_SPOT = [MXY[0] - 235, MXY[1] - 170];
    timing(); buildHoles();
    await C.loadLogos(BASE, LOGO_FILES);
    MC = document.createElement('canvas').getContext('2d');
    CHUNKS = C.chunkWords(window.WORDS_DATA.words, 22, ['kapal', 'sido', 'kecap', 'la', 'ayam', 'bakar', 'wong']);
  },
  draw, overlay,
});
