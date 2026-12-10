// sketch.js: urban-sketch pen & wash engine for vertical reels (a concertina sketchbook the camera travels down).
// Direction from lemo-opuscar "urban-sketch" (grammar only; no code or text copied). Pure functions of t.
// Two layers that stay separate: a thin sepia fineliner (wobble, overshoot, small gaps, stroke-order draw-on) and
// transparent watercolour washes (misregistered, darker dried rim, granulation, arriving with a ragged wet front).
import { W, H, clamp, lerp, ease, prog, hash, T, startToon } from './toon.js';
export { W, H, clamp, lerp, ease, prog, hash, T };

export const S = {
  paper: '#F3EBDA', paper2: '#E9DEC6', ink: '#33241A', inkSoft: 'rgba(51,36,26,.38)', red: '#D7322A', redSoft: '#EE7A63',
  sky: '#7DB9E8', teal: '#38A89D', olive: '#A3BE4C', leaf: '#6FB043', ochre: '#F2B233', sand: '#E8CF98', rose: '#F08A74',
  violet: '#7F78C2', skin: '#F2C39C', hair: '#3D2B22', sachet: '#F7D51E', sachet2: '#D7262B', cream: '#FBF6EA',
};
export const HAND = 'Caveat', TYPE = '"Courier Prime"';
export const twos12 = t => Math.floor(t * 12 + 1e-6) / 12;   // figures boil at 12 fps; the page itself never boils

// ---------- deterministic noise ----------
const n1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 12.9898), hash((i + 1) * 12.9898), u) * 2 - 1; };
export const fbm1 = (x, o = 3) => { let a = 0, s = .5, f = 1; for (let i = 0; i < o; i++) { a += n1(x * f + i * 31.7) * s; s *= .5; f *= 2; } return a; };

// ---------- paper: mottling + tooth, built once, moves with the page ----------
let PAPER = null;
function buildPaper() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), d = x.createImageData(512, 512);
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const m = (Math.sin(i * .021 + Math.sin(j * .013) * 2) + Math.sin(j * .017 + i * .006) * .7) * 5, tooth = (hash(i * 7.31 + j * 131.7) - .5) * 14;
    const v = 243 + m + tooth, k = (j * 512 + i) * 4; d.data[k] = v; d.data[k + 1] = v - 8; d.data[k + 2] = v - 25; d.data[k + 3] = 255;
  }
  x.putImageData(d, 0, 0); return c;
}
let GRAIN = null;
function buildGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let k = 0; k < 256 * 256; k++) { const v = 200 + hash(k * .37) * 55; d.data[k * 4] = d.data[k * 4 + 1] = d.data[k * 4 + 2] = v; d.data[k * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
// paper over a world rect (call inside the camera transform)
export function paper(g, x0, y0, w, h) { PAPER = PAPER || buildPaper(); g.save(); g.fillStyle = g.createPattern(PAPER, 'repeat'); g.fillRect(x0, y0, w, h); g.restore(); }

// ---------- the pen ----------
// pts: polyline in world px. o: {seed, lw, k (0..1 draw-on), boil (t or null), over (px), gap (bool), col, wob}
export function pen(g, pts, o = {}) {
  if (pts.length < 2) return; const seed = o.seed ?? 1, k = clamp(o.k ?? 1); if (k <= 0) return;
  const bs = o.boil != null ? Math.floor(o.boil * 12) * 7.13 : 0, wob = o.wob ?? 1.1, over = o.over ?? 5;
  // extend both ends (overshoot), resample, wobble perpendicular
  const a = pts[0], b = pts[1], y = pts[pts.length - 2], z = pts[pts.length - 1];
  const da = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dz = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1;
  const P2 = [[a[0] - (b[0] - a[0]) / da * over * hash(seed), a[1] - (b[1] - a[1]) / da * over * hash(seed)], ...pts,
    [z[0] + (z[0] - y[0]) / dz * over * hash(seed + 1), z[1] + (z[1] - y[1]) / dz * over * hash(seed + 1)]];
  const R = []; let L = 0;
  for (let i = 0; i < P2.length - 1; i++) { const p = P2[i], q = P2[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(d / 7));
    for (let j = 0; j < n; j++) { const u = j / n; R.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u), (q[1] - p[1]) / (d || 1), -(q[0] - p[0]) / (d || 1), L + d * u]); } L += d; }
  R.push([...P2[P2.length - 1], 0, 0, L]);
  const gapAt = (o.gap ?? L > 220) && hash(seed + 3) < .6 ? L * (.3 + hash(seed + 4) * .4) : -1, gapLen = 7 + hash(seed + 5) * 9;
  g.save(); g.strokeStyle = o.col ?? S.ink; g.lineWidth = o.lw ?? 3.1; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  let pen = false;
  for (const [x, yy, nx, ny, s] of R) {
    if (s > L * k) break;
    const w = fbm1(s * .02 + seed * 3.1 + bs) * wob, X = x + nx * w, Y = yy + ny * w;
    if (gapAt > 0 && s > gapAt && s < gapAt + gapLen) { pen = false; continue; }
    if (!pen) { g.moveTo(X, Y); pen = true; } else g.lineTo(X, Y);
  }
  g.stroke(); g.restore();
}
// shape helpers that return point lists
export const pts = {
  line: (x0, y0, x1, y1) => [[x0, y0], [x1, y1]],
  ell: (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }),
  quad: (a, c, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; }),
};
// a box drawn as four separate strokes whose corners cross (the sketcher's box)
export function penBox(g, x, y, w, h, o = {}) {
  const s = o.seed ?? 1, k = o.k ?? 1, e = [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
  e.forEach(([a, b, c, d], i) => pen(g, pts.line(a, b, c, d), { ...o, seed: s + i * 3, k: clamp(k * 4 - i), over: o.over ?? 7 }));
}
// parallel hatching inside a rect (shade), drawn on with k
export function hatch(g, x, y, w, h, o = {}) {
  const n = Math.max(2, Math.floor(w / (o.gap ?? 14))), k = o.k ?? 1, ang = o.ang ?? .8;
  for (let i = 0; i < n; i++) { const kk = clamp(k * n - i); if (kk <= 0) break; const x0 = x + i * w / n;
    pen(g, [[x0, y + h], [x0 + h * ang * .4, y]], { seed: (o.seed ?? 9) + i, lw: o.lw ?? 1.6, k: kk, over: 2, gap: false, col: o.col ?? S.inkSoft, boil: o.boil }); }
}

// ---------- the wash ----------
// a rough-edged watercolour patch over a polygon or ellipse; multiply, misregistered, darker dried rim, granulation.
// shape: {poly:[[x,y]..]} | {ell:[cx,cy,rx,ry]}. o: {a (alpha), seed, off (misregister px), arrive:{x,y,r}, rim}
export function wash(g, shape, col, o = {}) {
  const seed = o.seed ?? 1, off = o.off ?? 3, P = [];
  if (shape.ell) { const [cx, cy, rx, ry] = shape.ell; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, j = 1 + fbm1(i * .5 + seed) * .06; P.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } }
  else { const Q = shape.poly; for (let i = 0; i < Q.length; i++) { const p = Q[i], q = Q[(i + 1) % Q.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(d / 18));
    for (let j = 0; j < n; j++) { const u = j / n, nx = (q[1] - p[1]) / (d || 1), ny = -(q[0] - p[0]) / (d || 1), w = fbm1((i * 17 + j) * .35 + seed) * 5; P.push([lerp(p[0], q[0], u) + nx * w, lerp(p[1], q[1], u) + ny * w]); } } }
  const path = () => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x + off, y + off * .6) : g.moveTo(x + off, y + off * .6)); g.closePath(); };
  g.save();
  if (o.arrive) { const { x, y, r } = o.arrive; if (r <= 0) { g.restore(); return; } g.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, rr = r * (1 + fbm1(i * .4 + seed * 2) * .14); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.clip(); }
  const A = Math.min(.95, (o.a ?? .55) * 1.3);   // washes run rich, never muddy: colour must read on a phone
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = A; path(); g.fillStyle = col; g.fill();
  GRAIN = GRAIN || buildGrain(); g.globalAlpha = A * .28; g.fillStyle = g.createPattern(GRAIN, 'repeat'); path(); g.fill();
  if (o.bloom !== false) { path(); g.save(); g.clip(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const rr = Math.max(x1 - x0, y1 - y0) * .32;   // pigment pools: a few soft darker blooms inside the shape
    for (let i = 0; i < 3; i++) { const bx = lerp(x0, x1, hash(seed * 3.1 + i)), by = lerp(y0, y1, hash(seed * 5.7 + i * 2)), gr = g.createRadialGradient(bx, by, 0, bx, by, rr);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = A * .3; g.fillStyle = gr; g.fillRect(bx - rr, by - rr, rr * 2, rr * 2); }
    g.restore(); }
  g.globalAlpha = (o.rim ?? .45) * A * 1.3; g.strokeStyle = col; g.lineWidth = 3.5; path(); g.stroke();
  g.restore();
}
// a dab of colour (leaves, highlights, crowd blobs)
export function dab(g, x, y, r, col, o = {}) { wash(g, { ell: [x, y, r, r * (o.sq ?? .8)] }, col, { a: o.a ?? .5, seed: o.seed ?? x * .1 + y, off: 0, rim: .5 }); }

// ---------- handwriting ----------
// written on left -> right by k (clip), sepia by default, optional scribbled underline
export function hand(g, txt, x, y, size, o = {}) {
  const k = clamp(o.k ?? 1); if (k <= 0) return;
  g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? HAND}`; g.textBaseline = 'middle'; g.textAlign = 'left';
  const w = g.measureText(txt).width, x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  g.translate(x0, y); g.rotate(o.rot ?? -.02);
  g.beginPath(); g.rect(-size * .2, -size, (w + size * .45) * k, size * 2); g.clip();
  g.fillStyle = o.col ?? S.ink; g.fillText(txt, 0, 0);
  g.restore();
  if (o.under && k > .9) { const u = clamp((k - .9) * 10); pen(g, [[x0, y + size * .52], [x0 + w * .55, y + size * .6], [x0 + w, y + size * .5]], { seed: o.seed ?? 7, lw: size * .05, k: u, col: o.underCol ?? S.red, over: 10 }); }
  return w;
}
export function handWidth(g, txt, size, o = {}) { g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? HAND}`; const w = g.measureText(txt).width; g.restore(); return w; }
// a hand-drawn circle around something (ring that doesn't quite close)
export function ring(g, cx, cy, rx, ry, o = {}) { pen(g, pts.ell(cx, cy, rx, ry, -1.3, -1.3 + Math.PI * 2.2 * clamp(o.k ?? 1), 40), { seed: o.seed ?? 5, lw: o.lw ?? 4, col: o.col ?? S.red, over: 0, gap: false }); }
// a hand-drawn arrow from a to b
export function arrow(g, a, b, o = {}) { const k = clamp(o.k ?? 1); const c = [(a[0] + b[0]) / 2 + (o.bend ?? 40), (a[1] + b[1]) / 2];
  pen(g, pts.quad(a, c, b), { seed: o.seed ?? 3, lw: o.lw ?? 3, k, col: o.col ?? S.ink });
  if (k > .95) { const ang = Math.atan2(b[1] - c[1], b[0] - c[0]); for (const s of [-1, 1]) pen(g, [[b[0], b[1]], [b[0] - Math.cos(ang + s * .5) * 26, b[1] - Math.sin(ang + s * .5) * 26]], { seed: (o.seed ?? 3) + s + 5, lw: o.lw ?? 3, col: o.col ?? S.ink, over: 0, gap: false }); } }

// ---------- a sketched figure (face left blank, one nose tick; boils at 12 fps) ----------
// o: {x, y (feet), s, dir, shirt, pants, hair, skin, hl:{x,y}, hr:{x,y} (local), k (draw-on), col (wash on/off 0..1), cap, glasses, sq, bun, coat}
export function figure(g, t, o) {
  const s = o.s ?? 1, d = o.dir ?? 1, tb = twos12(t), k = o.k ?? 1, cw = o.col ?? 1, seed = o.seed ?? 11, bo = tb;
  g.save(); g.translate(o.x, o.y); g.scale(s * d, s * (1 + (o.sq ?? 0)));
  const hip = -250, sh = -430, hy = -522;
  const hl = o.hl ?? { x: -64, y: -212 }, hr = o.hr ?? { x: 64, y: -212 };
  // two-bone arm: shoulder -> elbow -> hand (elbow bends down/outward)
  const arm = (sx, sy, h, side) => { let dx = h.x - sx, dy = h.y - sy, dd = Math.hypot(dx, dy) || 1; const L = 104; if (dd > 2 * L - 2) { h = { x: sx + dx / dd * (2 * L - 2), y: sy + dy / dd * (2 * L - 2) }; dx = h.x - sx; dy = h.y - sy; dd = 2 * L - 2; }
    const m = Math.sqrt(Math.max(0, L * L - dd * dd / 4)), px = -dy / dd, py = dx / dd, mx = (sx + h.x) / 2, my = (sy + h.y) / 2;
    const e1 = { x: mx + px * m, y: my + py * m }, e2 = { x: mx - px * m, y: my - py * m }, sc = e => e.y + .6 * Math.abs(e.x);   // elbows hang down and out
    return { e: sc(e1) >= sc(e2) ? e1 : e2, h }; };
  const A = arm(-48, sh + 16, hl, 1), B = arm(48, sh + 16, hr, -1);
  const torso = [[-50, sh + 4], [-20, sh - 8], [20, sh - 8], [50, sh + 4], [58, hip + 6], [-58, hip + 6]];
  if (cw > 0) {   // wash first (under the ink), misregistered
    wash(g, { poly: torso }, o.shirt ?? S.ochre, { a: .62 * cw, seed: seed + 1 });
    wash(g, { poly: [[-56, hip + 4], [56, hip + 4], [46, -14], [6, -14], [0, hip + 70], [-6, -14], [-46, -14]] }, o.pants ?? S.violet, { a: .55 * cw, seed: seed + 2 });
    wash(g, { ell: [2, hy, 44, 54] }, o.skin ?? S.skin, { a: .6 * cw, seed: seed + 3 });
    for (const q of [A, B]) wash(g, { ell: [q.h.x, q.h.y, 12, 11] }, o.skin ?? S.skin, { a: .6 * cw, seed: seed + 7 });
    wash(g, { poly: [[-46, hy - 6], [-40, hy - 46], [0, hy - 62], [40, hy - 46], [44, hy - 24], [10, hy - 36], [-20, hy - 20], [-30, hy + 10]] }, o.hair ?? S.hair, { a: .8 * cw, seed: seed + 4 });
    if (o.bun) wash(g, { ell: [-44, hy - 40, 24, 22] }, o.hair ?? S.hair, { a: .8 * cw, seed: seed + 5 });
    if (o.coat) wash(g, { poly: [[-58, sh], [58, sh], [74, -60], [-74, -60]] }, o.coat, { a: .5 * cw, seed: seed + 6 });
    for (const x of [-30, 30]) wash(g, { ell: [x + 8, -10, 26, 11] }, S.ink, { a: .55 * Math.max(cw, .6), seed: seed + 8, off: 0 });
  }
  const P = (p, i, extra = {}) => pen(g, p, { seed: seed + i * 7, lw: 3.1 / s * (extra.lw ?? 1), k: clamp(k * 12 - i), boil: bo, over: 4, ...extra });
  P(pts.ell(2, hy, 44, 54, -.2, Math.PI * 2 - .2), 0);                          // head
  P([[44, hy + 4], [56, hy + 16], [44, hy + 20]], 1, { over: 1, gap: false });     // nose
  P(pts.ell(-30, hy + 6, 8, 12, -1.2, 2.2, 10), 1, { over: 0, gap: false, lw: .8 });   // ear
  const ex = o.expr ?? 'calm';
  for (const x of [8, 30]) P(pts.ell(x, hy - 6, ex === 'shock' ? 5 : 3, ex === 'shock' ? 6 : 4), 2, { over: 0, gap: false, lw: 1.2 });
  if (ex === 'smile') P(pts.quad([14, hy + 26], [26, hy + 34], [38, hy + 24]), 2, { over: 0, gap: false });
  else if (ex === 'shock') P(pts.ell(28, hy + 30, 7, 9), 2, { over: 0, gap: false });
  else if (ex === 'frown') { P(pts.quad([14, hy + 32], [26, hy + 24], [38, hy + 32]), 2, { over: 0, gap: false }); P([[4, hy - 20], [18, hy - 16]], 2, { over: 0, gap: false, lw: .8 }); P([[26, hy - 16], [40, hy - 20]], 2, { over: 0, gap: false, lw: .8 }); }
  else P([[16, hy + 28], [36, hy + 27]], 2, { over: 0, gap: false });
  P([[-10, hy + 50], [-12, sh - 6]], 3, { lw: .8 }); P([[14, hy + 50], [16, sh - 6]], 3, { lw: .8 });   // neck
  P([...torso, torso[0]], 4);                                                      // shirt
  P([[-14, sh - 6], [0, sh + 18], [14, sh - 6]], 4, { lw: .8, over: 1, gap: false });  // collar
  for (const [q, sx, i] of [[A, -48, 5], [B, 48, 6]]) {                           // sleeves + forearms + hands
    P([[sx, sh + 16], [q.e.x, q.e.y], [q.h.x, q.h.y]], i);
    P(pts.ell(q.h.x, q.h.y, 11, 10), i, { over: 0, gap: false, lw: .9 }); }
  P([[-46, hip + 4], [-44, -14]], 7); P([[-8, hip + 70], [-10, -14]], 7, { lw: .7 });   // trousers
  P([[46, hip + 4], [44, -14]], 8); P([[8, hip + 70], [10, -14]], 8, { lw: .7 });
  for (const x of [-30, 30]) P(pts.ell(x + 8, -10, 26, 11, Math.PI, Math.PI * 2), 9, { over: 2, gap: false });   // shoes
  if (o.glasses) { P(pts.ell(8, hy - 6, 14, 12), 10, { lw: .9, over: 0, gap: false }); P(pts.ell(36, hy - 6, 12, 12), 10, { lw: .9, over: 0, gap: false }); P([[22, hy - 6], [24, hy - 6]], 10, { lw: .9 }); }
  if (o.cap) { P([[-64, hy - 48], [0, hy - 76], [64, hy - 48], [0, hy - 24], [-64, hy - 48]], 11, { lw: 1.1 }); P([[40, hy - 46], [48, hy - 6]], 11, { lw: .8 }); wash(g, { poly: [[-64, hy - 48], [0, hy - 76], [64, hy - 48], [0, hy - 24]] }, S.ink, { a: .8 * Math.max(cw, .6), seed: seed + 9, off: 1 }); }
  if (o.mirror) { P(pts.ell(10, hy - 46, 22, 22), 11, { over: 0, gap: false }); P([[-40, hy - 30], [0, hy - 50]], 11, { lw: .7 }); if (cw > 0) wash(g, { ell: [10, hy - 46, 18, 18] }, S.sky, { a: .7, seed: seed + 10, off: 0 }); }
  if (o.steth) P([[-22, sh], ...pts.quad([-22, sh], [-10, sh + 130], [18, sh + 84]), [22, sh + 96]], 11, { lw: .8, gap: false });
  if (o.held) o.held(g, B.h);
  g.restore();
}

// ---------- caption: handwritten into the lower margin over a pale wash band ----------
let CH = null;
function chunks() { const ws = window.WORDS_DATA.words; CH = []; let cur = [], len = 0;
  ws.forEach((w, i) => { cur.push(w); len += w.w.length + 1; const n = ws[i + 1];
    if (!n || n.p !== w.p || /[,.!?:]$/.test(w.w) || cur.length >= 3 || len + (n ? n.w.length : 0) > 18 || n.s - w.e > .35) { CH.push(cur); cur = []; len = 0; } }); }
export function captionHand(g, t, o = {}) {
  if (!CH) chunks();
  const y = o.y ?? 1660, cx = o.cx ?? W / 2, size = o.size ?? 74, keys = o.keys ?? new Set();
  let c = null;
  for (let i = 0; i < CH.length; i++) { const s = CH[i][0].s - .12, nx = CH[i + 1], last = CH[i].at(-1).e;
    const e = nx ? (nx[0].s - .12 - last < 1.5 ? nx[0].s - .12 : last + .8) : last + .6; if (t >= s && t < e) { c = CH[i]; break; } }
  if (!c) return;
  g.save(); g.font = `700 ${size}px ${HAND}`; const sp = size * .3, ws = c.map(w => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1); g.restore();
  // pale wash band behind (a strip of paper, not a box)
  { const Q = [[cx - tw / 2 - 46, y - size * .55], [cx + tw / 2 + 46, y - size * .6], [cx + tw / 2 + 52, y + size * .55], [cx - tw / 2 - 40, y + size * .62]]; g.save(); g.fillStyle = 'rgba(60,40,20,.16)'; g.beginPath(); Q.forEach(([x, yy], k) => k ? g.lineTo(x + 5, yy + 7) : g.moveTo(x + 5, yy + 7)); g.fill();
    g.fillStyle = '#FFFCF3'; g.beginPath(); Q.forEach(([x, yy], k) => k ? g.lineTo(x, yy) : g.moveTo(x, yy)); g.fill(); g.restore(); }   // an opaque paper strip, taped on
  let x = cx - tw / 2;
  c.forEach((w, i) => { const k = prog(t, w.s - .1, w.s + Math.min(.18, w.e - w.s), ease.lin), key = keys.has(w.w.toLowerCase().replace(/[^\w]/g, ''));
    g.save(); g.globalAlpha = o.ghostA ?? .64; hand(g, w.w, x, y, size, { k: 1, col: o.ghostCol ?? '#8A7B6C', rot: 0 }); g.restore();      // the whole phrase is pencilled in faintly,
    hand(g, w.w, x, y, size, { k, col: key ? S.red : S.ink, rot: 0 }); x += ws[i] + sp; });                // then inked word by word as it is spoken
}

// ---------- runtime ----------
export async function startSketch({ build, draw, overlay }) {
  const faces = [['Caveat', '/vendor/caveat-latin-500-normal.woff2', '500'], ['Caveat', '/vendor/caveat-latin-700-normal.woff2', '700'],
    ['Courier Prime', '/vendor/courier-prime-latin-400-normal.woff2', '400'], ['Courier Prime', '/vendor/courier-prime-latin-700-normal.woff2', '700']];
  for (const [f, u, w] of faces) { const ff = new FontFace(f, `url(${u})`, { weight: w }); await ff.load(); document.fonts.add(ff); }
  await document.fonts.load(`700 60px ${HAND}`); await document.fonts.load(`700 60px ${TYPE}`);
  return startToon({ build, draw: (g, t, ctx) => { g.fillStyle = S.paper; g.fillRect(0, 0, W, H); draw(g, t, ctx); }, overlay, blurSamples: 1 });
}
// warm vignette only (the paper is drawn in world space)
export function finishSketch(g) { const v = g.createRadialGradient(W / 2, H * .48, H * .3, W / 2, H / 2, H * .8); v.addColorStop(0, 'rgba(90,60,30,0)'); v.addColorStop(1, 'rgba(90,60,30,.11)'); g.save(); g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore(); }
