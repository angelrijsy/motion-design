// Indomaret vs Alfamart: one isometric street, the camera travels along it. Engine: kit.js / engine.js (MIT, lemo-opuscar).
import { clamp, lerp, ease, T, E, track, startToon } from '../../vendor/toon.js';
import { iso, tri, C, TOPS, LEGS, onPlane, rect, fillPoly, phraseLayout, floorType, drawPerson, hash, seg, ss, eo, eio, mix, hex } from './kit.js';
const BASE = new URL('./', import.meta.url).href;
const W = 1080, H = 1920;
const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);
let K = {}, LOGO = {}, CH = [], PH = [], BAR = [];

// ---------- world: street along x; stores sit at y in [-7, -2] with their fronts (and signs) facing +y, the road is y in [0, 7] ----------
const FRONT = -2, DEPTH = 5, SW = 6, SH = 3.6;
const BRAND = {
  indomaret: { logo: 'indomaret', band: '#1B5DB0', wall: '#F3EEE4' },
  alfamart: { logo: 'alfamart', band: '#D7262E', wall: '#F3EEE4' },
};
const PAIRS = [   // x0 of each pair, which one is first (left), and the street stop
  { x: 0 }, { x: 60 }, { x: 170, solo: true }, { x: 205, soloAlfa: true }, { x: 232, final: true },
];
const FILL = [];  // shophouses between stops
for (let x = -40; x < 290; x += 7.5) {
  const busy = [[-2, 31], [56, 76], [96, 146], [166, 186], [201, 222], [228, 272]].some(([a, b]) => x > a - 7 && x < b);
  if (!busy) FILL.push({ x, h: 3 + 2.2 * hash(x), c: ['#C9B79A', '#B7C4B0', '#D7C3A4', '#C6B8C4'][Math.floor(hash(x * 3) * 4)] });
}

function timing() {
  K = {
    q: t('tetanggaan'), sa: t('saingan', 1),
    n0: t('per'), n1: t('23ribu'), n2: t('21ribu'),
    lo: t('logikanya'), jauh: t('menjauh'), nempel: t('nempel'),
    yus: t('kata'), buka: t('buka', 1), pasar: t('pasar'), dateng: t('dateng'), survei: t('survei'),
    hot: t('ekonom'), y29: t('1929'), dua: t('dua'), dekat: t('mendekat'), lepas: t('lepas'),
    cek: t('jadi'), rame: t('rame'), nongol: t('nongol'), balik: t('sebaliknya'),
    lawan: t('lawan'), pr: t('pr'),
    end: t('kalau'), deket: t('deketin'), jauh2: t('jauhjauh'), komen: t('komen'),
  };
  BAR = [{ id: 'bi', num: '23.441', name: 'INDOMARET', v: 23.441, x: 29, y0: 44, t0: K.n1 - .2, col: BRAND.indomaret.band },
         { id: 'ba', num: '20.925', name: 'ALFAMART', v: 20.925, x: 39, y0: 44, t0: K.n2 - .2, col: BRAND.alfamart.band }];
}

// ---------- props ----------
function store(x0, brand, rise = 1, o = {}) {
  if (rise <= .01) return;
  const B = BRAND[brand], h = SH * eo(rise), y0 = FRONT - DEPTH;
  iso.box(x0, y0, 0, SW, DEPTH, h, tri(B.wall), {
    decal: () => onPlane(iso.g, x0, FRONT, h, 'xz', g => {      // u = +x, v = down from the roof line
      const r = h / SH;
      g.save(); g.scale(1, r);
      g.fillStyle = '#FFFFFF'; g.fillRect(.15, .08, SW - .3, .95);
      const img = LOGO[B.logo]; if (img) { const bw = SW - .6, bh = .82, k = Math.min(bw / img.width, bh / img.height), iw = img.width * k, ih = img.height * k; g.drawImage(img, SW / 2 - iw / 2, .55 - ih / 2, iw, ih); }
      g.fillStyle = B.band; g.fillRect(0, 1.06, SW, .2);
      g.fillStyle = '#BFD3D0'; g.fillRect(.45, 1.42, SW - .9, 2.0);                 // glass front
      g.fillStyle = '#9DB6B2'; for (let u = 1.5; u < SW - .5; u += 1.05) g.fillRect(u, 1.42, .06, 2.0);
      g.fillStyle = '#5E7471'; g.fillRect(SW / 2 - .5, 2.05, 1.0, 1.37);            // door
      g.restore();
    }),
  });
  if (o.crowd) crowd(x0 + SW / 2, o.crowd, o.seed || x0);
}
function house(x, h, c) {
  iso.box(x, FRONT - DEPTH + .5, 0, 6.2, DEPTH - .5, h, tri(c), {
    decal: () => onPlane(iso.g, x, FRONT, h, 'xz', g => { g.fillStyle = hex(mix(c, '#5B4434', .25)); g.fillRect(1.0, h - 2.2, 1.4, 2.2); g.fillStyle = '#E9E1D2'; g.fillRect(3.2, h - 2.4, 2.0, 1.2); }),
  });
}
function cart(x, y, col) {
  iso.box(x - .6, y - .4, 0, 1.2, .8, .95, tri(col));
  iso.box(x - .05, y - .05, .95, .1, .1, 1.1, tri('#6B6255'));
  iso.cone(x, y, 2.0, 1.0, .45, tri('#E9C46A'), { n: 8 });
}
// people: billboards seen from behind; walking ones move along x on the road
const person = (x, y, i, walking = 0, ph = 0) => iso.bill(x, y, 0, g => drawPerson(g, { h: 1.62 + .14 * hash(i), top: TOPS[i % 4], legs: LEGS[(i * 3) % 4], hairLong: hash(i * 7) > .6 }, { walking, phase: ph }));
function crowd(cx, n, seed) {   // a loose queue in front of a door, facing the store
  for (let i = 0; i < n; i++) { const r = hash(seed + i * 13); person(cx - 2.2 + (i % 4) * 1.15 + r * .3, FRONT + 1.0 + Math.floor(i / 4) * 1.1 + r * .3, seed + i); }
}
function walkers(t0, x0, x1, n, seed) {
  for (let i = 0; i < n; i++) { const sp = 1.2 + .4 * hash(seed + i), L = x1 - x0, x = x0 + ((hash(seed * 3 + i) * L + sp * t0) % L), y = .8 + 5 * hash(seed + i * 7); person(x, y, seed + i, 1, t0 * 7 + i); }
}

// ---------- ground ----------
function ground(g) {
  const strip = (y0, y1, col) => { const pts = rect(-80, 320, y0, y1).map(p => iso.P(p[0], p[1], 0)); fillPoly(g, pts, col); };
  strip(-40, FRONT, '#EFE6D5'); strip(FRONT, 0, '#E6DCCA'); strip(0, 7, '#DDD3C1'); strip(7, 9, '#E6DCCA'); strip(9, 60, '#EFE6D5');
  g.save(); g.strokeStyle = C.ginger; g.lineWidth = Math.max(1.5, .12 * iso.cam.k); g.setLineDash([2.2 * iso.cam.k, 1.6 * iso.cam.k]);
  const a = iso.P(-80, 3.5, 0), b = iso.P(320, 3.5, 0); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.restore();
}

// ---------- floor phrases (Newsreader kinds: n big ink, na big accent, ns small, en note) ----------
const ph = (id, sx, sy, t0, t1, lines, scale = 1) => { const P = { id, sx, sy, x: 0, y: 0, z: .01, t0, t1, scale, step: .1, lines }; PH.push([P, null]); return P; };
function place(P) {   // put the phrase's centre on screen point (sx, sy) for the camera at its landing time
  iso.cam = camera(P.t0 + .5); const L = phraseLayout(P);
  let u1 = 0, v1 = 0; for (const c of L) { u1 = Math.max(u1, c.u + c.cw); v1 = Math.max(v1, c.v); }
  if (P.wx != null) [P.sx, P.sy] = iso.P(P.wx, P.wy, 0);
  const size = L[0].size, [X, Y] = iso.unP(P.sx, P.sy, 0);
  P.x = X + size * .5 - v1 / 2; P.y = Y + u1 / 2; return phraseLayout(P);
}
function phrases() {
  PH = [];
  ph('q', 540, 1260, K.q - .1, K.n0 - .3, [[['TETANGGAAN', 'n'], ['?', 'na']]], 1.05);
  BAR.forEach(b => { const P = { id: b.id, x: b.x, y: b.y0, z: .01, t0: b.t0, t1: K.lo - .4, scale: 3.4, step: .1, lines: [[[b.num, 'n'], [' ' + b.name, 'ns']]] }; const L = phraseLayout(P); b.len = Math.max(...L.map(c => c.u + c.cw)); PH.push([P, L, true]); });
  ph('sep', 540, 1150, K.n0 + .3, K.n1 - .3, [[['SEP', 'n'], [' 2025', 'na']]], 3.0);
  ph('src', 540, 1360, K.n1, K.lo - .4, [[['Katadata, Sep 2025', 'en']]], 3.0);
  ph('jauh', 560, 1250, K.jauh - .1, K.nempel - .1, [[['MENJAUH', 'n']]], 1.25);
  ph('nempel', 540, 1250, K.nempel - .05, K.yus - .5, [[['NEMPEL', 'na']]], 1.35);
  ph('yus', 540, 1230, K.yus, K.pasar - .15, [[['Yuswohady', 'e']], [['pakar marketing', 'en']]], 1.3);
  ph('pasar', 520, 1300, K.pasar - .1, K.dateng - .2, [[['BANGUN PASAR', 'n']]], .95);
  ph('survei', 470, 1270, K.survei - .15, K.hot - .5, [[['TANPA SURVEI', 'na']]], .85);
  ph('1929', 540, 1180, K.y29 - .2, K.cek - .5, [[['1929', 'na']], [['Hotelling', 'e']]], 2.4);
  ph('rame', 540, 1250, K.rame - .1, K.nongol - .1, [[['RAME', 'n']]], 1.3);
  ph('nongol', 540, 1250, K.nongol - .05, K.balik - .2, [[['NONGOL', 'na']]], 1.3);
  ph('balik', 540, 1250, K.balik - .05, K.lawan - .5, [[['SEBALIKNYA', 'n']]], 1.15);
  ph('pr', 540, 1260, K.pr - .15, K.end - .4, [[['PR RISET', 'na']]], 1.5);
  Object.assign(ph('deket', 0, 0, K.deket - .1, 99, [[['DEKETIN', 'na']]], 1.0), { wx: 241.4, wy: -4.5 });
  Object.assign(ph('jauh2', 0, 0, K.jauh2 - .1, 99, [[['JAUHIN', 'n']]], 1.0), { wx: 254, wy: -4.5 });
  for (const p of PH) if (!p[2]) p[1] = place(p[0]);
}

// ---------- camera: translate + zoom only (the iso angle never changes) ----------
const cam = (x, y, k, tt, e) => ({ t: tt, x, y, z: 0, k, e });
function camera(tt) {
  const at = (x, k, tt, e) => cam(x + 6.2, -1.2, k, tt, e);     // x = left edge of the subject
  const keys = [
    at(2.6, 62, 0), at(2.6, 66, K.n0 - .5, ease.out),
    cam(34, 18, 15, K.n0 + .3, ease.inOut), cam(34, 18, 16, K.lo - .55, ease.out),
    at(6, 48, K.lo - .05, ease.inOut), at(6, 52, K.yus - .5, ease.out),
    at(62.6, 60, K.yus - .05, ease.inOut), at(62.6, 64, K.hot - .5, ease.out),
    cam(120, 3, 31, K.hot - .05, ease.inOut), cam(119, 3, 33, K.dua - .2, ease.inOut), cam(120, 6.5, 42, K.lepas + .2, ease.inOut), cam(120, 6.5, 43.5, K.cek - .5, ease.out),
    at(172.6, 60, K.cek - .05, ease.inOut), at(172.6, 64, K.balik - .3, ease.out),
    at(207.6, 60, K.balik + .1, ease.inOut), at(207.6, 46, K.lawan - .1, ease.inOut), at(207.6, 49, K.end - .4, ease.out),
    cam(246, -2.4, 42, K.end + .05, ease.inOut), cam(246, -2.4, 45, 99, ease.out),
  ];
  const c = track(keys, tt); return { x: c.x, y: c.y, z: 0, k: c.k };
}

// ---------- the film ----------
function draw(g, tt) {
  iso.g = g; iso.cam = camera(tt);
  g.fillStyle = '#EFE6D5'; g.fillRect(0, 0, W, H);
  ground(g);
  for (const [P, L] of PH) floorType(g, tt, P, L);
  // bars on the ground for the store counts: each bar continues its number's line, length in proportion
  const bo = 1 - seg(tt, K.lo - .5, K.lo - .2);
  if (bo > 0) for (const b of BAR) { const k = eo(seg(tt, b.t0 + .25, b.t0 + 1.0)); if (k <= 0) continue;
    const ys = b.y0 - b.len - 1.2, len = b.v * .85 * k; g.save(); g.globalAlpha = bo; fillPoly(g, rect(b.x - 3.4, b.x - .2, ys - len, ys).map(p => iso.P(p[0], p[1], .02)), b.col); g.restore(); }
  // shophouses
  for (const f of FILL) house(f.x, f.h, f.c);
  // stop 1: the opening pair; in the 'logikanya' beat Alfamart slides away, then snaps back
  const away = ss(seg(tt, K.lo + .1, K.jauh + .2)) * (1 - eio(seg(tt, K.nempel - .35, K.nempel + .05)));
  store(0, 'indomaret', 1, { crowd: 3, seed: 3 }); store(6.4 + 17 * away, 'alfamart', 1, { crowd: 3, seed: 9 });
  // stop 2: the first store builds the market, the second arrives without a survey
  const r1 = seg(tt, K.buka - .3, K.buka + .3), r2 = seg(tt, K.dateng - .2, K.dateng + .4);
  store(60, 'indomaret', tt < K.yus - .4 ? 0 : r1, { crowd: Math.round(8 * seg(tt, K.pasar - .8, K.pasar + .6)), seed: 61 });
  store(66.4, 'alfamart', r2, { crowd: Math.round(4 * seg(tt, K.dateng + .3, K.survei + .3)), seed: 67 });
  surveyBoard(g, tt);
  // stop 3: Hotelling's line of buyers and two carts drifting to the middle
  const m = eio(seg(tt, K.dua, K.dekat + .4));
  for (let i = 0; i < 13; i++) person(105 + i * 2.5, 5.0, 300 + i);
  cart(lerp(104, 119.3, m), 2.0, '#3D6B59'); cart(lerp(136, 120.7, m), 2.0, '#D0573A');
  // stop 4: wherever one is busy, the other turns up next door (and the other way round)
  store(170, 'indomaret', 1, { crowd: Math.round(9 * seg(tt, K.rame - .6, K.rame + .4)), seed: 171 });
  store(176.4, 'alfamart', seg(tt, K.nongol - .25, K.nongol + .35), { crowd: Math.round(3 * seg(tt, K.nongol + .4, K.nongol + 1.2)), seed: 177 });
  store(205, 'alfamart', 1, { crowd: 8, seed: 206 });
  store(211.4, 'indomaret', seg(tt, K.balik - .1, K.balik + .5), { crowd: Math.round(3 * seg(tt, K.balik + .5, K.balik + 1.2)), seed: 212 });
  // stop 5: the viewer's choice: the plot next door, or far away
  store(232, 'indomaret', 1, { crowd: 5, seed: 233 });
  plot(g, 238.4, tt >= K.deket - .2); plot(g, 251, tt >= K.jauh2 - .2);
  walkers(tt, -30, 300, 26, 11);
  iso.flush();
}
function plot(g, x, lit) {   // an empty lot outlined on the ground; the accent outline is the choice being named
  const pts = rect(x, x + SW, FRONT - DEPTH, FRONT).map(p => iso.P(p[0], p[1], .02));
  g.save(); g.setLineDash([.5 * iso.cam.k, .35 * iso.cam.k]); g.lineWidth = Math.max(2, .1 * iso.cam.k); g.strokeStyle = lit ? C.accent : C.soft;
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); g.restore();
}
function surveyBoard(g, tt) {   // a 'SURVEI LOKASI' board on a stand that tips over when the second store skips it
  if (tt < K.dateng - .5 || tt > K.hot) return;
  const fall = eio(seg(tt, K.survei - .1, K.survei + .45)), x = 74.6, y = -1.2;
  iso.bill(x, y, 0, g2 => {
    g2.save(); g2.rotate(fall * 1.35);
    g2.fillStyle = '#6B6255'; g2.fillRect(-.05, -1.4, .1, 1.4);
    g2.fillStyle = '#FAF4E8'; g2.fillRect(-.75, -2.25, 1.5, .95); g2.strokeStyle = C.ink; g2.lineWidth = .05; g2.strokeRect(-.75, -2.25, 1.5, .95);
    g2.fillStyle = C.ink; g2.font = '600 .26px Newsreader'; g2.textAlign = 'center'; g2.fillText('SURVEI', 0, -1.85); g2.fillText('LOKASI', 0, -1.52);
    g2.restore();
  }, { r: 3 });
}

// ---------- overlay: captions (max 3 words, a new caption at every punctuation mark, a negation never ends one) + the end comment box ----------
function chunks(words) {
  const out = []; let cur = [];
  for (const w of words) {
    if (cur.length && (cur.length >= 3 || cur[0].p !== w.p)) {
      const neg = cur.length > 1 && cur[0].p === w.p && /^(gak|nggak|tidak|bukan|tak)$/i.test(cur[cur.length - 1].w) ? cur.pop() : null;
      out.push(cur); cur = neg ? [neg] : [];
    }
    cur.push(w); if (/[.,?!:;]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur); return out;
}
function caption(g, tt) {
  const ch = CH.find(c => tt >= c[0].s - .12 && tt < c[c.length - 1].e + .22); if (!ch) return;
  const y = 1560, size = 58; g.save(); g.font = `600 ${size}px Newsreader`;
  const ws = ch.map(w => g.measureText(w.w).width), sp = g.measureText(' ').width, tw = ws.reduce((a, b) => a + b, 0) + sp * (ch.length - 1), pw = tw + 70;
  g.fillStyle = 'rgba(250,245,236,.94)'; g.beginPath(); g.roundRect(W / 2 - pw / 2, y - 52, pw, 104, 10); g.fill();
  g.strokeStyle = 'rgba(42,46,41,.18)'; g.lineWidth = 2; g.stroke();
  let x = W / 2 - tw / 2; g.textBaseline = 'middle';
  ch.forEach((w, i) => { const cur = tt >= w.s - .04 && (tt < w.e + .06 || (i === ch.length - 1)); g.fillStyle = cur ? C.accent : tt > w.e ? C.ink : 'rgba(42,46,41,.55)'; g.fillText(w.w, x, y + 4); x += ws[i] + sp; });
  g.restore();
}
function commentBox(g, tt) {
  const k = seg(tt, K.komen - .25, K.komen + .15); if (k <= 0) return;
  const by = 1360 + 220 * (1 - eo(k)); g.save(); g.globalAlpha = Math.min(1, k * 2);
  g.fillStyle = '#FAF4E8'; g.beginPath(); g.roundRect(110, by - 70, 860, 140, 70); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 4; g.stroke();
  g.fillStyle = C.ginger; g.beginPath(); g.arc(190, by, 44, 0, 7); g.fill();
  const msg = 'Menurut gue, mending...', n = Math.floor(seg(tt, K.komen + .1, K.komen + 1.0) * msg.length);
  g.font = '500 46px Newsreader'; g.textBaseline = 'middle'; g.fillStyle = n ? C.ink : 'rgba(42,46,41,.45)'; g.fillText(n ? msg.slice(0, n) : 'Tulis komentar...', 260, by + 2);
  g.fillStyle = C.accent; g.beginPath(); g.arc(900, by, 44, 0, 7); g.fill(); g.fillStyle = '#FFF'; g.beginPath(); g.moveTo(884, by - 20); g.lineTo(922, by); g.lineTo(884, by + 20); g.closePath(); g.fill();
  g.restore();
}
function overlay(g, tt) { commentBox(g, tt); caption(g, tt); }

startToon({
  blurSamples: 1, shutter: .5,
  build: async () => {
    for (const [w, f] of [['500', 'newsreader-latin-500-normal.woff2'], ['600', 'newsreader-latin-600-normal.woff2'], ['700', 'newsreader-latin-700-normal.woff2']]) { const ff = new FontFace('Newsreader', `url(${BASE}fonts/${f})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
    for (const k of ['indomaret', 'alfamart']) { const im = new Image(); im.src = BASE + 'logos/' + k + '.png'; await im.decode(); LOGO[k] = im; }
    timing(); phrases(); CH = chunks(window.WORDS_DATA.words);
  },
  draw, overlay,
});
