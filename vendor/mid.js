// mid.js: Mid-century cartoon engine (1950s UPA / classroom-film look) for vertical reels.
// Direction ported from lemo-opuscar "midcentury-toon" (grammar only; no code or text copied).
// Look: every fill is a colour "cel" printed a few px off its broken, breathing ink line (re-rolled on twos),
// one flat colour plane per station, slab headlines in ink over an offset colour plate, paper caption cards.
// Everything is a pure function of t (frames render out of order). Uses toon.js runtime for words/env/blur.
import { W, H, clamp, lerp, ease, prog, hash, T, E, startToon } from './toon.js';
import { twos, arrive, leave, kick, paperFinish } from './toon2.js';
export { W, H, clamp, lerp, ease, prog, hash, T, E, twos, arrive, leave, kick };
export { loadImg } from './toon.js';

export const M = {
  paper: '#F1E6CF', paper2: '#E4D3B0', cream: '#FBF4E4', ink: '#2A211C', inkSoft: 'rgba(42,33,28,.18)',
  tomato: '#D9573B', tomato2: '#B8432C', mustard: '#E0A93B', sand: '#EBC48C', olive: '#8A8F3C', olive2: '#6E7330',
  teal: '#3E9C9A', teal2: '#2F7F7D', tealL: '#A9D3CC', blue: '#8FB8D9', blue2: '#5E8FB8', blueL: '#CFE2EF',
  night: '#2E3954', night2: '#3C4868', skin: '#F2C9A0', skin2: '#D9A77E', pink: '#E58C8C', plum: '#7A3B4E',
};
export const SLAB = '"Alfa Slab One"', SANS = 'Jost';

// ---------- registration (cel offset) re-rolled on twos ----------
const B2 = t => Math.floor(twos(t) * 15 + 1e-6);
export function reg(t, seed = 0, amt = 1) {
  const b = B2(t);
  return { x: (5 + (hash(b * 3.1 + seed) - .5) * 3) * amt, y: (4 + (hash(b * 5.7 + seed + 9) - .5) * 3) * amt };
}

// ---------- path builders (return fn(g) that builds a path) ----------
export const P = {
  ell: (x, y, rx, ry, r = 0) => g => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, Math.PI * 2); },
  rr: (x, y, w, h, r) => g => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); },
  poly: pts => g => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); },
  open: pts => g => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); },
  quad: (a, c, b) => g => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); },
  // wobbly closed blob (low-harmonic noise, never perfect geometry)
  blob: (x, y, rx, ry, seed = 0, amt = .06, n = 36) => g => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2, k = 1 + amt * (Math.sin(a * 2 + seed * 3.1) * .6 + Math.sin(a * 3 + seed * 1.7) * .4);
      const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  },
};

// ---------- the cel: offset fill + broken ink line ----------
// o: {t, seed, lw, line:false, alpha, amt (offset amount), dash:false}
export function cel(g, build, fill, o = {}) {
  const t = o.t ?? 0, seed = o.seed ?? 0;
  if (fill) {
    const r = reg(t, seed, o.amt ?? 1);
    g.save(); g.translate(r.x, r.y); build(g); g.fillStyle = fill; if (o.alpha != null) g.globalAlpha *= o.alpha; g.fill(); g.restore();
  }
  if (o.line !== false) inkLine(g, build, { t, seed, lw: o.lw ?? 4.5, closed: o.closed });
}
// broken, breathing ink line: two passes with different dash rhythms -> width varies, gaps never align
export function inkLine(g, build, o = {}) {
  const t = o.t ?? 0, seed = o.seed ?? 0, lw = o.lw ?? 4.5, b = B2(t);
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = o.col ?? M.ink;
  const d1 = [70 + hash(seed) * 150, 7 + hash(seed + 1) * 9, 40 + hash(seed + 2) * 90, 5 + hash(seed + 3) * 8];
  build(g); g.setLineDash(d1); g.lineDashOffset = hash(seed + b * .13) * 14; g.lineWidth = lw * (.78 + hash(seed + 4) * .12); g.stroke();
  const d2 = [25 + hash(seed + 5) * 60, 30 + hash(seed + 6) * 70];
  build(g); g.setLineDash(d2); g.lineDashOffset = hash(seed + 7 + b * .21) * 30; g.lineWidth = lw * 1.25; g.stroke();
  g.restore();
}
// plain ink stroke (wobbly-free, for details); still breathes slightly on twos
export function stroke(g, build, lw = 4, col = M.ink, t = 0, seed = 0) {
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = lw * (.9 + hash(seed + B2(t)) * .2); build(g); g.stroke(); g.restore();
}

// ---------- flat colour plane + darker floor band (one ground per station) ----------
export function plane(g, col, floor = null, floorY = 1380) {
  g.fillStyle = col; g.fillRect(-4000, -4000, 9000, 9000);
  if (floor) { g.fillStyle = floor; g.fillRect(-4000, floorY, 9000, 5000); }
}
// atomic-age ornaments
export function star4(g, x, y, r, rot = 0, col = M.cream) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr = i % 2 ? r * .22 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); g.restore();
}
export function starburst(g, x, y, r0, r1, n, col, rot = 0, alpha = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= alpha; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r0 : r1; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fillStyle = col; g.fill(); g.restore();
}
export function rays(g, x, y, r, n, col, rot = 0, alpha = .35) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= alpha; g.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a, a + Math.PI / n * .9); g.closePath(); g.fill(); }
  g.restore();
}

// ---------- type ----------
export function slabText(g, txt, x, y, size, col = M.ink, plate = M.mustard, o = {}) {
  g.save(); g.font = `${size}px ${SLAB}`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle';
  if (plate) { g.fillStyle = plate; g.fillText(txt, x + size * .055, y + size * .05); }
  if (o.outline) { g.lineWidth = o.outline; g.strokeStyle = o.outlineCol ?? M.ink; g.lineJoin = 'round'; g.strokeText(txt, x, y); }
  g.fillStyle = col; g.fillText(txt, x, y); g.restore();
}
export function sansText(g, txt, x, y, size, col = M.ink, o = {}) {
  g.save(); g.font = `${o.w ?? 600} ${size}px ${SANS}`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle';
  if (o.ls) g.letterSpacing = o.ls + 'px'; g.fillStyle = col; g.fillText(txt, x, y); g.restore();
}
// headline: lines of words, each word slams in from oversize at its own time; exits accelerating up at o.t1
// lines: [[[text, col, plate, t0], ...], ...]
export function slam(g, t, lines, y0, size, o = {}) {
  const out = o.t1 != null ? leave(t, o.t1, .13) : 0; if (out >= .999) return;
  g.save(); g.font = `${size}px ${SLAB}`;
  let yAcc = y0;
  lines.forEach((ln, li) => {
    const sz = (o.sizes && o.sizes[li]) || size; g.font = `${sz}px ${SLAB}`;
    const sp = sz * .34, ws = ln.map(w => g.measureText(w[0]).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ln.length - 1);
    const fit = Math.min(1, (o.maxW ?? 900) / tot); let x = (o.x ?? W / 2) - tot * fit / 2; const y = yAcc + (li ? sz * .54 : 0); yAcc = y + sz * .54;
    ln.forEach(([txt, col, plate, ts], i) => {
      const A = arrive(t, ts, o.dur ?? .18, o.from ?? 1.15), cx = x + ws[i] * fit / 2; x += (ws[i] + sp) * fit;
      if (!A.on) return;
      g.save(); g.translate(cx - out * 1500 * (1 + li * .15), y); const s = A.s * fit; g.scale(s * (1 + out * .25), s * (1 - out * .2));
      g.rotate((1 - A.k) * (i % 2 ? .07 : -.07) + (o.rot ?? -.025)); g.globalAlpha = 1 - out;
      g.font = `${sz}px ${SLAB}`; slabText(g, txt, 0, 0, sz, col ?? M.ink, plate === undefined ? M.mustard : plate, { outline: o.outline, outlineCol: o.outlineCol });
      g.restore();
    });
  });
  g.restore();
}

// ---------- caption card (bottom centre, Jost, key word in accent) ----------
let CH = null;
function chunks() {
  const ws = window.WORDS_DATA.words; CH = []; let cur = [], len = 0;
  ws.forEach((w, i) => {
    cur.push(w); len += w.w.length + 1; const n = ws[i + 1];
    if (!n || n.p !== w.p || /[,.!?:]$/.test(w.w) || cur.length >= 3 || len + (n ? n.w.length : 0) > 17 || n.s - w.e > .35) { CH.push(cur); cur = []; len = 0; }
  });
}
export function captionCard(g, t, o = {}) {
  if (!CH) chunks();
  const y = o.y ?? 1650, size = o.size ?? 64, keys = o.keys ?? new Set(), accent = o.accent ?? M.tomato;
  let c = null, ci = -1;
  for (let i = 0; i < CH.length; i++) {
    const s = CH[i][0].s - .14, nx = CH[i + 1], last = CH[i].at(-1).e;
    const e = nx ? (nx[0].s - .14 - last < 1.5 ? nx[0].s - .14 : last + .8) : last + .6;
    if (t >= s && t < e) { c = CH[i]; ci = i; break; }
  }
  if (!c) return;
  g.save(); g.font = `600 ${size}px ${SANS}`; g.textBaseline = 'middle';
  const sp = size * .28, ws = c.map(w => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const k = prog(t, c[0].s - .14, c[0].s - .07, ease.out), pw = tw + 96, ph = size * 1.5;
  g.translate(W / 2, y); g.scale(.9 + .1 * k, .9 + .1 * k);
  const r = reg(t, 77 + ci);
  g.fillStyle = M.mustard; g.beginPath(); g.roundRect(-pw / 2 + r.x, -ph / 2 + r.y, pw, ph, ph / 2); g.fill();
  g.fillStyle = M.cream; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, ph / 2); g.fill();
  g.lineWidth = 3.5; g.strokeStyle = M.ink; g.stroke();
  star4(g, -pw / 2 - 26, 0, 17, t * 2.2, M.cream); star4(g, pw / 2 + 26, 0, 17, -t * 2.2, M.cream);
  star4(g, -pw / 2 - 26, 0, 9, t * 2.2, M.ink); star4(g, pw / 2 + 26, 0, 9, -t * 2.2, M.ink);
  let x = -tw / 2;
  c.forEach((w, i) => {
    const act = t >= w.s - .03 && t < w.e + .06, key = keys.has(w.w.toLowerCase().replace(/[^\w]/g, ''));
    g.fillStyle = key && t >= w.s - .03 ? accent : M.ink;
    g.save(); g.translate(x, 0); if (act) { g.translate(0, -3); }
    g.fillText(w.w, 0, 2); g.restore(); x += ws[i] + sp;
  });
  g.restore();
}
// small round label chip (sources, ILUSTRASI, warnings)
export function chip(g, t, t0, txt, x, y, o = {}) {
  const A = arrive(t, t0, .22, 1.6); if (!A.on) return; const out = o.t1 != null ? leave(t, o.t1, .2) : 0; if (out >= .999) return;
  g.save(); g.font = `600 ${o.size ?? 34}px ${SANS}`; const w = g.measureText(txt).width + 54, h = (o.size ?? 34) * 1.6;
  g.translate(x, y); g.scale(A.s * (1 - out), A.s * (1 - out));
  g.fillStyle = o.bg ?? M.cream; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.lineWidth = 3; g.strokeStyle = M.ink; g.stroke();
  g.fillStyle = o.col ?? M.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2); g.restore();
}

// ---------- props ----------
export function drop(g, t, x, y, s = 1, col = M.blue, seed = 0) {
  const b = g2 => { g2.beginPath(); g2.moveTo(x, y - 60 * s); g2.bezierCurveTo(x + 10 * s, y - 30 * s, x + 38 * s, y - 2 * s, x + 38 * s, y + 22 * s);
    g2.arc(x, y + 22 * s, 38 * s, 0, Math.PI); g2.bezierCurveTo(x - 38 * s, y - 2 * s, x - 10 * s, y - 30 * s, x, y - 60 * s); g2.closePath(); };
  cel(g, b, col, { t, seed, lw: 4 });
  g.save(); g.fillStyle = M.cream; g.globalAlpha = .9; g.beginPath(); g.ellipse(x - 14 * s, y + 12 * s, 7 * s, 12 * s, .4, 0, Math.PI * 2); g.fill(); g.restore();
}
// IV bag: hanging tab, soft bag, fluid level, port + optional tube end
export function ivBag(g, t, x, y, s = 1, o = {}) {
  const seed = o.seed ?? 3, w = 170 * s, h = 250 * s, lvl = o.level ?? .72;
  cel(g, P.rr(x - 26 * s, y - h / 2 - 46 * s, 52 * s, 50 * s, 12 * s), M.cream, { t, seed: seed + 1, lw: 3.5 });
  g.save(); g.fillStyle = M.ink; g.beginPath(); g.ellipse(x, y - h / 2 - 28 * s, 10 * s, 7 * s, 0, 0, Math.PI * 2); g.fill(); g.restore();
  const bag = P.rr(x - w / 2, y - h / 2, w, h, 34 * s);
  cel(g, bag, M.cream, { t, seed, line: false });
  g.save(); bag(g); g.clip(); const r = reg(t, seed);
  g.fillStyle = M.blue; g.fillRect(x - w / 2 + r.x, y + h / 2 - h * lvl + r.y + Math.sin(t * 3 + seed) * 3 * s, w, h);
  g.fillStyle = M.blueL; g.globalAlpha = .7; g.fillRect(x - w / 2 + 18 * s, y - h / 2 + 22 * s, 16 * s, h * .55); g.restore();
  inkLine(g, bag, { t, seed, lw: 4.5 });
  for (let i = 0; i < 4; i++) stroke(g, P.open([[x + 30 * s, y - h / 2 + (50 + i * 26) * s], [x + 62 * s, y - h / 2 + (50 + i * 26) * s]]), 3, M.ink, t, seed + i);
  cel(g, P.rr(x - 13 * s, y + h / 2 - 4 * s, 26 * s, 44 * s, 6 * s), M.blueL, { t, seed: seed + 2, lw: 3.5 });
}
// stand-in bottle (no real logo or trade dress): cream-white body, clear blue fluid, plain paper label
export function bottle(g, t, x, y, s = 1, o = {}) {
  const seed = o.seed ?? 11, bw = 150 * s, bh = 360 * s;
  const body = g2 => { g2.beginPath(); g2.moveTo(x - bw * .28, y - bh); g2.lineTo(x + bw * .28, y - bh);
    g2.quadraticCurveTo(x + bw * .3, y - bh * .78, x + bw / 2, y - bh * .66); g2.lineTo(x + bw / 2, y - 14 * s);
    g2.quadraticCurveTo(x + bw / 2, y, x + bw / 2 - 14 * s, y); g2.lineTo(x - bw / 2 + 14 * s, y); g2.quadraticCurveTo(x - bw / 2, y, x - bw / 2, y - 14 * s);
    g2.lineTo(x - bw / 2, y - bh * .66); g2.quadraticCurveTo(x - bw * .3, y - bh * .78, x - bw * .28, y - bh); g2.closePath(); };
  cel(g, body, M.blueL, { t, seed, line: false });
  g.save(); body(g); g.clip(); const r = reg(t, seed);
  g.fillStyle = M.blue; g.globalAlpha = .55; g.fillRect(x - bw + r.x, y - bh * .7 + r.y, bw * 2, bh); g.globalAlpha = .8; g.fillStyle = M.cream;
  g.fillRect(x - bw * .38, y - bh * .9, 14 * s, bh * .8); g.restore();
  inkLine(g, body, { t, seed, lw: 5 });
  cel(g, P.rr(x - bw * .3, y - bh - 46 * s, bw * .6, 50 * s, 10 * s), M.blue2, { t, seed: seed + 1, lw: 4 });
  for (let i = 0; i < 5; i++) stroke(g, P.open([[x - bw * .22 + i * bw * .11, y - bh - 40 * s], [x - bw * .22 + i * bw * .11, y - bh]]), 2.5, M.ink, t, seed + i);
  const lab = P.rr(x - bw / 2 - 2 * s, y - bh * .55, bw + 4 * s, bh * .34, 8 * s);
  cel(g, lab, M.cream, { t, seed: seed + 2, lw: 4 });
  if (o.label !== false) {
    drop(g, t, x - bw * .26, y - bh * .4, .42 * s, M.blue2, seed + 3);
    g.save(); g.fillStyle = M.ink; g.font = `${Math.round(30 * s)}px ${SLAB}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    if (o.name) { const x0 = x - bw * .1, maxW = bw * .54;
      let f1 = 30 * s; g.font = `${f1}px ${SLAB}`; f1 *= Math.min(1, maxW / g.measureText(o.name[0]).width); g.font = `${f1}px ${SLAB}`; g.fillText(o.name[0], x0, y - bh * .45);
      let f2 = 26 * s; g.font = `${f2}px ${SLAB}`; f2 *= Math.min(1, maxW / g.measureText(o.name[1]).width); g.font = `${f2}px ${SLAB}`; g.fillText(o.name[1], x0, y - bh * .32); }
    g.restore();
  }
}
// medallion: ink disc, paper numeral, stamps from oversize in ~4 frames
export function medallion(g, t, t0, x, y, r, txt, o = {}) {
  const A = arrive(t, t0, .14, o.from ?? 2.6); if (!A.on) return; const out = o.t1 != null ? leave(t, o.t1, .2) : 0; if (out >= .999) return;
  const d = t - t0; if (d >= 0 && d < 2.5 / 30) starburst(g, x, y, r * 1.5, r * 2.3, 14, M.cream, hash(Math.floor(t0 * 30)) * 3, .95);
  g.save(); g.translate(x, y - out * 900); g.scale(A.s, A.s); g.rotate(-.06 + (1 - A.k) * .2);
  starburst(g, 0, 0, r * 1.08, r * 1.28, 18, o.burst ?? M.mustard, t * .3);
  cel(g, P.ell(0, 0, r, r), o.fill ?? M.ink, { t, seed: 41, lw: 4 });
  g.lineWidth = 3; g.strokeStyle = M.cream; g.setLineDash([6, 10]); g.beginPath(); g.arc(0, 0, r * .84, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  slabText(g, txt, 0, 4, r * .62, M.cream, o.plate ?? M.tomato);
  g.restore();
}
// thought / speech bubble
export function bubble(g, t, x, y, w, h, o = {}) {
  const seed = o.seed ?? 51; cel(g, P.blob(x, y, w / 2, h / 2, seed, .07), M.cream, { t, seed, lw: 4 });
  if (o.thought) [[.42, .62, 26], [.55, .82, 16], [.62, .98, 10]].forEach(([a, b, r], i) => cel(g, P.ell(x - w * a * (o.flip ? -1 : 1), y + h * b, r, r), M.cream, { t, seed: seed + i + 1, lw: 3.5 }));
}

// ---------- characters (geometric, limited animation: body held, hands/eyes act) ----------
// o: {x,y (feet), s, dir (+1 faces right), garment, pants, skin, cap, mask, glasses, hair, eyes ('dot'|'wide'|'shut'|'worry'),
//     mouth ('line'|'o'|'smile'|'frown'|'wavy'), brow (-1 worried .. 1 angry), hl:{x,y}, hr:{x,y} hand targets (local units),
//     sq (squash), tilt, lookX, upper (only above y=-260), held:fn(g, handPos)}
export function person(g, t, o) {
  const s = o.s ?? 1, dir = o.dir ?? 1, seed = o.seed ?? 1, gar = o.garment ?? M.olive, skin = o.skin ?? M.skin;
  g.save(); g.translate(o.x, o.y); g.scale(s * dir, s * (1 + (o.sq ?? 0))); g.rotate(o.tilt ?? 0);
  const shY = -415, hipY = -230, bw = o.bw ?? 150;
  // legs
  if (!o.upper) {
    cel(g, P.rr(-42, hipY - 10, 30, 230, 12), o.pants ?? M.ink, { t, seed: seed + 1, lw: 3.5, line: false });
    cel(g, P.rr(14, hipY - 10, 30, 230, 12), o.pants ?? M.ink, { t, seed: seed + 2, lw: 3.5, line: false });
    cel(g, P.ell(-22, -6, 40, 16), M.ink, { t, seed: seed + 3, line: false }); cel(g, P.ell(40, -6, 40, 16), M.ink, { t, seed: seed + 4, line: false });
  }
  const arm = (side, hand) => {
    const sx = side * bw * .42, sy = shY + 22, hx = hand?.x ?? side * (bw * .55), hy = hand?.y ?? hipY + 10;
    const mx = (sx + hx) / 2 + side * 26, my = (sy + hy) / 2 + 10;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const r = reg(t, seed + side * 7);
    g.strokeStyle = gar; g.lineWidth = 34; g.beginPath(); g.moveTo(sx + r.x, sy + r.y); g.quadraticCurveTo(mx + r.x, my + r.y, hx + r.x, hy + r.y); g.stroke();
    g.restore();
    inkLine(g, g2 => { g2.beginPath(); g2.moveTo(sx, sy); g2.quadraticCurveTo(mx, my, hx, hy); }, { t, seed: seed + side * 5, lw: 3.5 });
    cel(g, P.ell(hx, hy, 22, 20), skin, { t, seed: seed + side * 9, lw: 3.5 });
  };
  // back arm first
  arm(-1, o.hl);
  // torso (trapezoid garment)
  const torso = P.poly([[-bw * .42, shY], [bw * .42, shY], [bw * .56, hipY + 20], [-bw * .56, hipY + 20]]);
  cel(g, torso, gar, { t, seed: seed + 5, lw: 4.5 });
  if (o.collar) cel(g, P.poly([[-30, shY], [30, shY], [0, shY + 50]]), o.collar, { t, seed: seed + 6, lw: 3 });
  // neck + head (egg, nose is part of the outline on the facing side)
  cel(g, P.rr(-16, shY - 34, 32, 40, 8), skin, { t, seed: seed + 7, line: false });
  const hx = o.lookX ? o.lookX * 6 : 0, hy = shY - 92, hr = 66;
  const head = g2 => { g2.beginPath(); g2.ellipse(hx, hy, hr * .84, hr, 0, -Math.PI * .5, Math.PI * .02);
    g2.lineTo(hx + hr * .98, hy + 14); g2.lineTo(hx + hr * .8, hy + 22); g2.ellipse(hx, hy, hr * .84, hr, 0, Math.PI * .2, Math.PI * 1.5); g2.closePath(); };
  if (o.hair) cel(g, P.blob(hx - 8, hy - 30, hr * .9, hr * .72, seed + 8, .08), o.hair, { t, seed: seed + 8, lw: 3.5 });
  if (o.bun) cel(g, P.ell(hx - 52, hy - 54, 30, 28), o.hair ?? M.ink, { t, seed: seed + 9, lw: 3.5 });
  cel(g, head, skin, { t, seed: seed + 10, lw: 4.5 });
  if (o.hairFront) cel(g, P.blob(hx - 10, hy - 48, hr * .78, hr * .38, seed + 11, .1), o.hair, { t, seed: seed + 11, lw: 3.5 });
  if (o.cap) cel(g, g2 => { g2.beginPath(); g2.ellipse(hx - 4, hy - 30, hr * .92, hr * .62, -.05, Math.PI * 1.02, Math.PI * 1.98); g2.lineTo(hx + hr * .86, hy - 22); g2.lineTo(hx - hr * .94, hy - 22); g2.closePath(); }, o.cap, { t, seed: seed + 12, lw: 4 });
  // face
  const ex = hx + 18, ey = hy - 4, eyes = o.eyes ?? 'dot', blink = o.blink ?? 1;
  g.save(); g.fillStyle = M.ink; g.strokeStyle = M.ink; g.lineCap = 'round';
  for (const k of [0, 1]) {
    const x = ex + k * 34, y = ey;
    if (eyes === 'shut' || blink < .2) { g.lineWidth = 4; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.stroke(); }
    else if (eyes === 'wide') { g.fillStyle = M.cream; g.beginPath(); g.ellipse(x, y, 13, 16 * blink, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = M.ink; g.beginPath(); g.arc(x + 3, y + 2, 5.5, 0, Math.PI * 2); g.fill(); }
    else { g.beginPath(); g.ellipse(x, y, 6.5, 8 * blink, 0, 0, Math.PI * 2); g.fill(); }
  }
  const br = o.brow ?? 0; g.lineWidth = 4.5;
  if (o.brows !== false) for (const k of [0, 1]) { const x = ex + k * 34; g.beginPath(); g.moveTo(x - 11, ey - 26 - (k ? -br : br) * 6); g.lineTo(x + 11, ey - 26 + (k ? -br : br) * 6); g.stroke(); }
  if (o.glasses) { g.lineWidth = 4; g.strokeStyle = M.ink; for (const k of [0, 1]) { g.beginPath(); g.arc(ex + k * 34, ey, 18, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(ex + 18, ey); g.lineTo(ex + 16, ey); g.stroke(); g.beginPath(); g.moveTo(ex - 18, ey - 2); g.lineTo(hx - 40, ey - 8); g.stroke(); }
  const mx = hx + 34, my = hy + 34, m = o.mouth ?? 'line'; g.lineWidth = 4.5; g.beginPath();
  if (m === 'o') { g.fillStyle = M.plum; g.ellipse(mx, my, 10, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else if (m === 'smile') { g.arc(mx, my - 10, 16, .3, Math.PI - .3); g.stroke(); }
  else if (m === 'frown') { g.arc(mx, my + 10, 14, Math.PI + .4, -.4); g.stroke(); }
  else if (m === 'wavy') { for (let i = 0; i <= 6; i++) g.lineTo(mx - 16 + i * 5.4, my + (i % 2 ? 4 : -3)); g.stroke(); }
  else { g.moveTo(mx - 12, my); g.lineTo(mx + 12, my); g.stroke(); }
  if (o.cheeks) { g.fillStyle = o.cheeks; g.globalAlpha = .55; g.beginPath(); g.ellipse(hx + 8, hy + 22, 13, 9, 0, 0, Math.PI * 2); g.ellipse(hx + 58, hy + 22, 11, 8, 0, 0, Math.PI * 2); g.fill(); }
  g.restore();
  if (o.mask) cel(g, P.rr(hx - 18, hy + 74, hr * 1.05, 26, 10), o.mask, { t, seed: seed + 13, lw: 3.5 });
  if (o.held) o.held(g, o.hr);
  arm(1, o.hr);
  g.restore();
}

// ---------- transitions (screen space) ----------
// iris: new scene inside a growing circle around (x,y); ring of ink on the edge
export function iris(g, k, x, y, drawNew, ring = M.ink) {
  if (k <= 0) return; const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.02, r = R * k;
  g.save(); g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); g.clip(); drawNew(g); g.restore();
  if (k < 1) { g.save(); g.lineWidth = 16; g.strokeStyle = ring; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); g.restore(); }
}
// colour-block wipe: a band of colour sweeps across, the new scene is behind it. dir: 'left'|'right'|'up'
export function wipe(g, k, dir, drawNew, band = M.mustard, bw = 260) {
  if (k <= 0) return; const L = dir === 'up' ? H + bw : W + bw, p = k * L;
  g.save(); g.beginPath();
  if (dir === 'right') g.rect(-10, -10, p - bw + 10, H + 20); else if (dir === 'left') g.rect(W - p + bw, -10, p, H + 20); else g.rect(-10, H - p + bw, W + 20, p);
  g.clip(); drawNew(g); g.restore();
  g.save(); g.fillStyle = band;
  if (dir === 'right') g.fillRect(p - bw, -10, bw, H + 20); else if (dir === 'left') g.fillRect(W - p, -10, bw, H + 20); else g.fillRect(-10, H - p, W + 20, bw);
  g.restore();
}

// ---------- runtime ----------
export async function startMid({ build, draw, overlay, blurSamples = 3, shutter = .5 }) {
  const faces = [new FontFace('Alfa Slab One', 'url(/vendor/alfa-slab-one-latin-400-normal.woff2)')];
  for (const w of [500, 600, 700]) faces.push(new FontFace('Jost', `url(/vendor/jost-latin-${w}-normal.woff2)`, { weight: String(w) }));
  for (const f of faces) { await f.load(); document.fonts.add(f); }
  await document.fonts.load(`64px ${SLAB}`); for (const w of [500, 600, 700]) await document.fonts.load(`${w} 64px ${SANS}`);
  return startToon({ build, draw, overlay: (g, t, ctx) => { overlay(g, t, ctx); }, blurSamples, shutter });
}
export function finish(g, t) { paperFinish(g, t, .06); }

// ---------- a real image given the cel treatment (ink outline + off-register colour shadow) ----------
const SIL = new Map();
function silhouette(img, col) {
  const key = img.src + col; if (SIL.has(key)) return SIL.get(key);
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); SIL.set(key, c); return c;
}
// draws img bottom-centred at (x, y) with height h
export function imgCel(g, t, img, x, y, h, o = {}) {
  const w = h * img.naturalWidth / img.naturalHeight, x0 = x - w / 2, y0 = y - h, r = reg(t, o.seed ?? 5, 1.2);
  if (o.poly) {  // vector outline (fractions of w/h): crisp edge + house ink line at any size
    const path = (g2, dx = 0, dy = 0) => { g2.beginPath(); o.poly.forEach(([u, v], i) => i ? g2.lineTo(x0 + u * w + dx, y0 + v * h + dy) : g2.moveTo(x0 + u * w + dx, y0 + v * h + dy)); g2.closePath(); };
    g.save(); path(g, r.x * 1.6, r.y * 1.6); g.fillStyle = o.shadow ?? M.blue2; g.fill(); g.restore();
    g.save(); path(g); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(img, x0, y0, w, h); g.restore();
    inkLine(g, g2 => path(g2), { t, seed: o.seed ?? 5, lw: Math.max(3.5, h * .011) });
    return;
  }
  g.drawImage(silhouette(img, o.shadow ?? M.blue2), x0 + r.x * 1.6, y0 + r.y * 1.6, w, h);
  const ink = silhouette(img, M.ink), lw = Math.max(2.5, h * .012);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.drawImage(ink, x0 + Math.cos(a) * lw, y0 + Math.sin(a) * lw, w, h); }
  g.drawImage(img, x0, y0, w, h);
}
