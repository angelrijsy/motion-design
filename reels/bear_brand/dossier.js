// Halftone Dossier engine for the kit (Canvas2D). Own code; lemo-opuscar's halftone-dossier STYLE.md used as direction only.
// Paper multiplied over everything, halftone dots for all shading, 4 inks + paper, stamps that slam, a caption pill.
import { W, H, clamp, lerp, ease, hash } from '../../vendor/toon.js';

export const PAL = { paper: '#EFE5CE', paper2: '#E4D5B3', ink: '#1C2440', red: '#D8362F', yel: '#F2B32A', blue: '#2D55C4', white: '#FBF7EE' };
export const F = { slab: 'Slab', fat: 'Bagel', mono: 'JMono', black: 'ArchBlack' };
export async function loadFonts(base) {
  const list = [[F.slab, 'alfa-slab-one-latin-400-normal.woff2', '400'], [F.fat, 'bagel-fat-one-latin-400-normal.woff2', '400'],
    [F.mono, 'jetbrains-mono-latin-800-normal.woff2', '800'], [F.mono, 'jetbrains-mono-latin-400-normal.woff2', '400'], [F.black, 'archivo-black-latin-400-normal.woff2', '400']];
  for (const [fam, file, w] of list) { const f = new FontFace(fam, `url(${base}fonts/${file})`, { weight: w }); await f.load(); document.fonts.add(f); }
}
export const rnd = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const eOut = x => 1 - Math.pow(1 - clamp(x), 3);
export const back = (t, t0, d = .38) => t < t0 ? 0 : ease.outBack(clamp((t - t0) / d));          // enter with overshoot
export const on = (t, t0) => t >= t0;

// ---------- paper (screen space, multiplied over the frame) ----------
let PAPER = null;
export function initPaper() {
  const c = mk(W, H), x = c.getContext('2d'), R = rnd(7);
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
  const tile = mk(54, 96), tx = tile.getContext('2d'), id = tx.createImageData(54, 96);
  for (let i = 0; i < id.data.length; i += 4) { const v = 236 + R() * 19; id.data[i] = v; id.data[i + 1] = v - 3; id.data[i + 2] = v - 9; id.data[i + 3] = 255; }
  tx.putImageData(id, 0, 0); x.imageSmoothingEnabled = true; x.globalAlpha = .55; x.drawImage(tile, 0, 0, W, H); x.globalAlpha = 1;
  const g2 = x.getImageData(0, 0, W, H), d = g2.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - .5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n - 2; }
  x.putImageData(g2, 0, 0);
  const vg = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(150,120,80,.28)');
  x.fillStyle = vg; x.fillRect(0, 0, W, H);
  
  PAPER = c;
}
export function paperOver(g, t) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.drawImage(PAPER, 0, 0); g.globalCompositeOperation = 'source-over';
  const R = rnd(Math.floor(t * 15) + 3);                                 // dust on the print, reseeded every 2 frames
  g.fillStyle = 'rgba(250,244,230,.85)'; for (let i = 0; i < 260; i++) { const s = 1 + R() * 2.4; g.fillRect(R() * W, R() * H, s, s); }
  g.fillStyle = 'rgba(28,36,64,.55)'; for (let i = 0; i < 70; i++) { const s = .8 + R() * 1.6; g.fillRect(R() * W, R() * H, s, s); }
  g.restore();
}

// ---------- halftone: one path of dots on a rotated grid fixed to the page; radius follows a density field ----------
export function halftone(g, x0, y0, w, h, dens, col, step = 22, ang = .26, k = .7) {
  const c = Math.cos(ang), s = Math.sin(ang), us = [], vs = [];
  for (const [x, y] of [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]]) { us.push(x * c + y * s); vs.push(-x * s + y * c); }
  const u0 = Math.floor(Math.min(...us) / step) * step, u1 = Math.max(...us), v0 = Math.floor(Math.min(...vs) / step) * step, v1 = Math.max(...vs);
  g.save(); g.fillStyle = col; g.beginPath();
  for (let u = u0; u <= u1; u += step) for (let v = v0; v <= v1; v += step) {
    const px = u * c - v * s, py = u * s + v * c; if (px < x0 - step || px > x0 + w + step || py < y0 - step || py > y0 + h + step) continue;
    const r = clamp(dens(px, py)) * step * k; if (r < .7) continue; g.moveTo(px + r, py); g.arc(px, py, r, 0, 6.2832);
  }
  g.fill(); g.restore();
}
export const radial = (cx, cy, r0, r1, a = 1) => (x, y) => a * clamp(1 - (Math.hypot(x - cx, y - cy) - r0) / Math.max(1, r1 - r0));
export const linear = (y0, y1, a = 1) => (x, y) => a * clamp((y - y0) / (y1 - y0));
export const flat = a => () => a;
// a shape filled flat, then overprinted with darker dots clipped to it
export function dotFill(g, path, fill, dotCol, dens, step = 20, ang = .26) {
  const b = path.bounds; g.save(); g.fillStyle = fill; g.fill(path.p); g.clip(path.p);
  g.globalCompositeOperation = 'multiply'; halftone(g, b[0], b[1], b[2], b[3], dens, dotCol, step, ang); g.restore();
}
export const rrPath = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return { p, bounds: [x, y, w, h] }; };

// ---------- type ----------
export function text(g, s, x, y, size, font, col, o = {}) {
  g.save(); g.font = `${o.weight || ''} ${size}px ${font}`.trim(); g.fillStyle = col; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  if (o.ls != null) g.letterSpacing = o.ls + 'px';
  if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.stroke; g.strokeStyle = o.strokeCol || PAL.ink; g.strokeText(s, x, y); }
  g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w;
}
export function measure(g, s, size, font, ls = 0) { g.save(); g.font = `${size}px ${font}`; g.letterSpacing = ls + 'px'; const w = g.measureText(s).width; g.restore(); return w; }
// headline: per-character drop + squash with stagger, misregistration shadow in the overprint ink
export function headline(g, t, t0, s, x, y, size, o = {}) {
  if (t < t0) return 0; const font = o.font || F.slab, sh = o.shadow || PAL.yel, st = o.stagger ?? .045, ls = o.ls ?? 1;
  const parts = typeof s === 'string' ? [[s, o.col || PAL.ink]] : s;           // [[text, colour], ...] on one line
  g.save(); g.letterSpacing = ls + 'px'; g.font = `${size}px ${font}`;
  const full = parts.map(p => p[0]).join(''); let total = g.measureText(full).width;
  const maxW = o.maxW || (W - x - 130); if (total > maxW) { size *= maxW / total; g.font = `${size}px ${font}`; total = g.measureText(full).width; }
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x, i = 0;
  for (const [str, col] of parts) for (const ch of str) {
    const cw = g.measureText(ch).width + ls, k = clamp((t - t0 - i * st) / .32); i++;
    if (k > 0 && ch !== ' ') {
      const e = ease.outBack(k), dy = (1 - e) * -70, sq = 1 + .25 * Math.exp(-7 * k) * Math.sin(k * 9);
      g.save(); g.translate(cx + cw / 2, y + dy); g.scale(1 / sq, sq); g.globalAlpha = Math.min(1, k * 4);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = sh; g.fillText(ch, -cw / 2 + size * .07, size * .07);
      g.globalCompositeOperation = 'source-over'; g.fillStyle = col; g.fillText(ch, -cw / 2, 0); g.restore();
    }
    cx += cw;
  }
  g.restore(); return total;
}
// ---------- stamp: double rounded rectangle + bold text, rough mottled ink, slams in ----------
const STAMPS = {};
function stampCanvas(s, size, col) {
  const key = s + size + col; if (STAMPS[key]) return STAMPS[key];
  const tmp = mk(10, 10).getContext('2d'); tmp.font = `${size}px ${F.black}`; tmp.letterSpacing = '3px';
  const tw = tmp.measureText(s).width, w = Math.ceil(tw + size * 1.4), h = Math.ceil(size * 1.9), c = mk(w + 20, h + 20), x = c.getContext('2d');
  x.translate(10, 10); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = size * .11; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, size * .22); x.stroke();
  x.lineWidth = size * .04; x.beginPath(); x.roundRect(size * .2, size * .2, w - size * .4, h - size * .4, size * .14); x.stroke();
  x.font = `${size}px ${F.black}`; x.letterSpacing = '3px'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + size * .06);
  x.globalCompositeOperation = 'destination-out'; const R = rnd(s.length * 31 + size);
  for (let i = 0; i < w * h / 55; i++) { x.globalAlpha = .25 + R() * .75; const r = .6 + R() * 2.2; x.beginPath(); x.arc(R() * w, R() * h, r, 0, 7); x.fill(); }
  for (let i = 0; i < 9; i++) { x.globalAlpha = .35; x.fillRect(R() * w, R() * h, 2 + R() * w * .3, 1 + R() * 2); }
  STAMPS[key] = c; return c;
}
export function stampK(t, t0) { // 0..; scale and alpha of a slam that lands at t0
  if (t < t0 - .09) return null; if (t < t0) { const k = (t - (t0 - .09)) / .09; return { s: lerp(2.6, 1, ease.in(k)), a: .3 + .63 * k }; }
  const d = t - t0; return { s: 1 + .07 * Math.exp(-9 * d) * Math.cos(d * 34), a: .93 };
}
export function stamp(g, t, t0, s, x, y, size, rot = -.12, col = PAL.red, o = {}) {
  const k = stampK(t, t0); if (!k) return false; const c = stampCanvas(s, size, col);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k.s * (o.sc || 1), k.s * (o.sc || 1)); g.globalAlpha = k.a * (o.a ?? 1);
  g.globalCompositeOperation = 'multiply'; g.drawImage(c, -c.width / 2, -c.height / 2); g.restore(); return true;
}

// ---------- props ----------
export function inkStroke(g, lw = 7, col = PAL.ink) { g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = col; g.stroke(); }
export function star(g, x, y, r0, r1, n, rot, fill, o = {}) { // starburst
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? r0 : r1 * (1 + (hash(i * 7 + (o.seed || 0)) - .5) * .18); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = fill; g.fill(); inkStroke(g, o.lw || 7); g.restore();
}
// the real can (photo cut-out) as a die-cut print: ink edge + paper margin, built once
let CAN = null; const IMGS = {};
async function loadImg(src) { const i = new Image(); i.src = src; await i.decode(); return i; }
export async function loadArt(base) {
  const img = await loadImg(base + 'can.png'), b = 9, c = mk(img.width + 4 * b, img.height + 4 * b), x = c.getContext('2d');
  const ring = (r, col) => { const t = mk(c.width, c.height), tx = t.getContext('2d'); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; tx.drawImage(img, 2 * b + Math.cos(a) * r, 2 * b + Math.sin(a) * r); }
    tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, t.width, t.height); x.drawImage(t, 0, 0); };
  ring(b * 1.7, PAL.ink); ring(b * .8, PAL.white); x.drawImage(img, 2 * b, 2 * b); CAN = c;
  for (const k of ['ad_1906', 'ad_1953']) IMGS[k] = await loadImg(base + 'archive/' + k + '.jpg');
}
export const art = k => IMGS[k];
// a printed photo: image + light halftone overprint so it belongs to the page
export function print(g, img, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.fillStyle = PAL.white; g.fillRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36 + (o.cap ? 44 : 0)); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.strokeRect(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36 + (o.cap ? 44 : 0));
  g.drawImage(img, -w / 2, -h / 2, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(226,196,140,.55)'; g.fillRect(-w / 2, -h / 2, w, h);
  g.globalCompositeOperation = 'source-over'; if (o.cap) text(g, o.cap, 0, h / 2 + 44, 26, F.mono, PAL.ink, { align: 'center', weight: 800 }); g.restore();
}
// the can: white body, red band, a round emblem of our own (no brand artwork), brand named in type, halftone shading
export function can(g, x, y, s, o = {}) {
  if (CAN && !o.plain) { const h = 330 * s * (o.sy || 1), w = h * CAN.width / CAN.height * (o.sx || 1) / (o.sy || 1);
    g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.drawImage(CAN, -w / 2, -h / 2, w, h);
    if (o.old) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; g.fillStyle = '#D9B26A'; g.fillRect(-w / 2, -h / 2, w, h); }
    g.restore(); return; }
  const w = 230, h = 300; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s * (o.sx || 1), s * (o.sy || 1));
  const old = o.old || 0, ink = PAL.ink, misx = 6 * old, misy = 4 * old;
  const body = new Path2D(); body.moveTo(-w / 2, -h / 2 + 18); body.lineTo(-w / 2, h / 2 - 18); body.ellipse(0, h / 2 - 18, w / 2, 22, 0, Math.PI, 0, true); body.lineTo(w / 2, -h / 2 + 18); body.ellipse(0, -h / 2 + 18, w / 2, 22, 0, 0, Math.PI, true); body.closePath();
  g.save(); g.translate(misx, misy); g.fillStyle = old ? '#F3E6C4' : PAL.white; g.fill(body);
  g.save(); g.clip(body);
  g.fillStyle = o.plain ? (o.band || PAL.blue) : PAL.red; g.fillRect(-w / 2, -h / 2 + 46, w, 52); g.fillRect(-w / 2, h / 2 - 70, w, 30);
  if (!o.plain) { // emblem: navy disc, bear head made of circles
    g.fillStyle = ink; g.beginPath(); g.arc(0, 30, 62, 0, 7); g.fill();
    g.fillStyle = PAL.white; for (const [ex, ey, er] of [[-30, -2, 15], [30, -2, 15], [0, 34, 38]]) { g.beginPath(); g.arc(ex, ey + 4, er, 0, 7); g.fill(); }
    g.fillStyle = ink; g.beginPath(); g.arc(-12, 30, 4.5, 0, 7); g.arc(12, 30, 4.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 44, 8, 6, 0, 0, 7); g.fill();
  } else { g.fillStyle = o.band || PAL.blue; g.globalAlpha = .9; g.beginPath(); g.arc(0, 30, 50, 0, 7); g.fill(); g.globalAlpha = 1; text(g, 'SUSU', 0, 42, 28, F.black, PAL.white, { align: 'center' }); }
  g.globalCompositeOperation = 'multiply'; halftone(g, -w / 2, -h / 2, w, h, (px, py) => clamp((px - x - w * s * .05) / (w * s * .55)) * .55, PAL.blue, 15, .26);
  if (old) { g.globalAlpha = .35 * old; g.fillStyle = '#C9A15A'; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha = 1; }
  g.restore(); g.restore();
  g.lineWidth = 7; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(body);
  g.beginPath(); g.ellipse(0, -h / 2 + 18, w / 2, 22, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(0, -h / 2 + 18, w / 2 - 22, 12, 0, 0, 7); g.lineWidth = 4; g.stroke();
  if (!o.plain) text(g, o.label || 'BEAR BRAND', misx, -h / 2 + 84 + misy, 31, F.black, PAL.white, { align: 'center', ls: 1 });
  g.restore();
}
// a chunky character: heavy outline, flat fills, glossy eyes. st: {x,y,s,f(acing), body, skin, expr, armL:[dx,dy], armR, hair, hat, label}
export function person(g, t, st) {
  const R = rnd(Math.floor(t * 10) * 13 + (st.seed || 1)), j = () => (R() - .5) * 2.2;    // line boil on twos-ish (10 fps)
  g.save(); g.translate(st.x, st.y); g.scale((st.s || 1) * (st.f || 1), st.s || 1);
  const skin = st.skin || '#F2C9A0', body = st.body || PAL.blue, ink = PAL.ink;
  // legs
  g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 26; g.beginPath(); g.moveTo(-30, 120); g.lineTo(-34 + j(), 230); g.moveTo(30, 120); g.lineTo(34 + j(), 230); g.stroke();
  // body
  const b = new Path2D(); b.roundRect(-82 + j(), -40 + j(), 164, 180, [70, 70, 30, 30]); g.fillStyle = body; g.fill(b); g.lineWidth = 7; g.stroke(b);
  if (st.coat) { g.fillStyle = PAL.white; g.beginPath(); g.moveTo(-20, -36); g.lineTo(0, 40); g.lineTo(20, -36); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }
  // arms to targets (relative to shoulders)
  for (const [sx, tgt] of [[-70, st.armL || [-110, 90]], [70, st.armR || [110, 90]]]) {
    g.lineWidth = 34; g.strokeStyle = ink; g.beginPath(); g.moveTo(sx, -10); g.quadraticCurveTo((sx + tgt[0]) / 2 + j(), (-10 + tgt[1]) / 2 + 22, tgt[0], tgt[1]); g.stroke();
    g.lineWidth = 20; g.strokeStyle = body; g.stroke();
    g.fillStyle = skin; g.beginPath(); g.arc(tgt[0], tgt[1], 21, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = ink; g.stroke();
  }
  // head
  const hx = j() * .5, hy = -122;
  g.fillStyle = skin; g.beginPath(); g.ellipse(hx, hy, 74, 70, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke();
  if (st.hair) { g.fillStyle = st.hair; g.beginPath(); g.ellipse(hx, hy - 42, 70, 34, 0, Math.PI * 1.02, Math.PI * 1.98); g.lineTo(hx + 60, hy - 30); g.lineTo(hx - 60, hy - 30); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); }
  if (st.bun) { g.fillStyle = st.bun; g.beginPath(); g.arc(hx, hy - 78, 24, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); }
  if (st.glasses) { g.lineWidth = 5; g.beginPath(); g.arc(hx - 25, hy + 2, 19, 0, 7); g.arc(hx + 25, hy + 2, 19, 0, 7); g.stroke(); g.beginPath(); g.moveTo(hx - 6, hy + 2); g.lineTo(hx + 6, hy + 2); g.stroke(); }
  // eyes
  const ex = st.expr || 'calm';
  for (const sx of [-25, 25]) {
    if (ex === 'happy') { g.lineWidth = 6; g.beginPath(); g.arc(hx + sx, hy + 8, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    const ry = ex === 'panic' ? 17 : 13; g.fillStyle = ink; g.beginPath(); g.ellipse(hx + sx + (st.look || 0), hy + 2, 10, ry, 0, 0, 7); g.fill();
    g.fillStyle = PAL.white; g.beginPath(); g.arc(hx + sx + 3 + (st.look || 0), hy - 4, 4, 0, 7); g.arc(hx + sx - 3 + (st.look || 0), hy + 6, 2, 0, 7); g.fill();
  }
  g.lineWidth = 6; g.beginPath();
  if (ex === 'panic') { g.fillStyle = PAL.red; g.ellipse(hx, hy + 42, 16, 20, 0, 0, 7); g.fill(); g.stroke(); }
  else if (ex === 'happy') { g.arc(hx, hy + 30, 22, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  else if (ex === 'sure') { g.moveTo(hx - 18, hy + 40); g.quadraticCurveTo(hx, hy + 30, hx + 22, hy + 34); g.stroke(); }
  else { g.moveTo(hx - 16, hy + 38); g.lineTo(hx + 16, hy + 38); g.stroke(); }
  if (ex === 'panic') { g.fillStyle = PAL.blue; g.beginPath(); g.ellipse(hx + 74, hy - 30, 9, 15, .3, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  g.restore();
}
export function virus(g, t, x, y, s, o = {}) {
  const R = rnd(Math.floor(t * 10) + 5), j = () => (R() - .5) * 2.4;
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot || 0);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + (o.spin || 0); g.save(); g.rotate(a);
    g.lineWidth = 12; g.strokeStyle = PAL.ink; g.lineCap = 'round'; g.beginPath(); g.moveTo(80, 0); g.lineTo(122 + j(), 0); g.stroke();
    g.fillStyle = PAL.red; g.beginPath(); g.arc(128, 0, 17, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.restore(); }
  g.fillStyle = PAL.yel; g.beginPath(); g.arc(j(), j(), 92, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.stroke();
  g.save(); g.clip(); g.globalCompositeOperation = 'multiply'; halftone(g, -100, -100, 200, 200, (px, py) => .15 + .5 * clamp((px - x + 40 * s) / (160 * s)), PAL.blue, 16 * s, .26); g.restore();
  const ex = o.expr || 'smug';
  for (const sx of [-30, 30]) { g.fillStyle = PAL.ink; if (ex === 'smug') { g.lineWidth = 7; g.beginPath(); g.moveTo(sx - 14, -10); g.lineTo(sx + 14, -14); g.stroke(); g.beginPath(); g.ellipse(sx, 4, 8, 10, 0, 0, 7); g.fill(); }
    else { g.beginPath(); g.ellipse(sx, -2, 10, 14, 0, 0, 7); g.fill(); g.fillStyle = PAL.white; g.beginPath(); g.arc(sx + 3, -7, 4, 0, 7); g.fill(); } }
  g.lineWidth = 7; g.beginPath(); if (ex === 'smug') { g.moveTo(-26, 40); g.quadraticCurveTo(6, 56, 34, 30); } else { g.arc(0, 32, 20, .1 * Math.PI, .9 * Math.PI); } g.stroke();
  g.restore();
}
export function phone(g, x, y, w, h, body) {
  g.save(); g.translate(x, y); const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 44); g.fillStyle = PAL.ink; g.fill(p);
  const sc = new Path2D(); sc.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 30); g.fillStyle = PAL.paper2; g.fill(sc); g.save(); g.clip(sc); body(g, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36); g.restore();
  g.lineWidth = 7; g.strokeStyle = PAL.ink; g.stroke(p); g.restore();
}
// caption pill: dark ink, overprint shadow, paper text, current word in the highlight ink
export function captionPill(g, t, chunk, y = 1560) {
  if (!chunk) return; const size = 56; g.save(); g.font = `${size}px ${F.black}`; g.letterSpacing = '1px';
  const parts = chunk.map(w => w.w), sp = g.measureText(' ').width, ws = parts.map(s => g.measureText(s).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const pw = Math.min(W - 60, tw + 80), ph = 112, x = W / 2 - pw / 2;
  const a = clamp((t - chunk[0].s + .12) / .12), sy = 1 + .12 * (1 - ease.outBack(a));
  g.translate(W / 2, y); g.scale(sy, sy); g.translate(-W / 2, -y);
  g.fillStyle = PAL.red; g.beginPath(); g.roundRect(x + 9, y - ph / 2 + 9, pw, ph, 30); g.fill();
  g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(x, y - ph / 2, pw, ph, 30); g.fill();
  let cx = W / 2 - tw / 2; g.textBaseline = 'middle';
  chunk.forEach((w, i) => { const cur = t >= w.s - .05 && (t < w.e + .08 || i === chunk.length - 1 && t < w.e + .3); g.fillStyle = cur ? PAL.yel : t > w.e ? PAL.white : 'rgba(251,247,238,.78)'; g.fillText(parts[i], cx, y + 3); cx += ws[i] + sp; });
  g.restore();
}
export function chunkWords(words, maxChars = 24, maxWords = 3) {
  // a new caption at every punctuation mark and at most 3 words per caption; 'Bear Brand' never splits
  const out = []; let cur = [];
  for (const w of words) {
    const glue = cur.length && /^bear$/i.test(cur[cur.length - 1].w);
    if (cur.length && !glue && (cur.length >= maxWords || cur[0].p !== w.p)) {
      const neg = cur.length > 1 && cur[0].p === w.p && /^(gak|nggak|tidak|bukan|tak|ga|ppkm|laku)$/i.test(cur[cur.length - 1].w) ? cur.pop() : null;
      out.push(cur); cur = neg ? [neg] : [];
    }
    cur.push(w);
    if (/[.,?!…:;]$/.test(w.w)) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur); return out;
}
// HUD: case number + chapter chip top-left, REC/date box top-right
export function hud(g, t, chip, title, date) {
  g.save(); g.fillStyle = PAL.paper; g.fillRect(0, 0, W, 184); g.setLineDash([10, 10]); g.lineWidth = 3; g.strokeStyle = PAL.ink; g.beginPath(); g.moveTo(40, 184); g.lineTo(W - 40, 184); g.stroke(); g.setLineDash([]); text(g, 'BERKAS No. 2021/07-SUSU', 60, 92, 30, F.mono, PAL.ink, { weight: 800 });
  g.font = `800 30px ${F.mono}`; const cw = g.measureText(chip).width, tw2 = g.measureText(title).width; g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(56, 112, cw + tw2 + 56, 52, 8); g.fill();
  text(g, chip, 74, 148, 30, F.mono, PAL.yel, { weight: 800 }); text(g, title, 74 + cw + 18, 148, 30, F.mono, PAL.white, { weight: 800 });
  g.font = `800 32px ${F.mono}`; const dw = g.measureText(date).width + 70; g.lineWidth = 5; g.strokeStyle = PAL.ink; g.beginPath(); g.roundRect(W - 60 - dw, 58, dw, 64, 10); g.stroke();
  if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = PAL.red; g.beginPath(); g.arc(W - 60 - dw + 30, 90, 11, 0, 7); g.fill(); }
  text(g, date, W - 60 - dw + 52, 102, 32, F.mono, PAL.ink, { weight: 800 }); g.restore();
}
export function shake(t, hits) { let x = 0, y = 0; for (const [t0, a] of hits) { const d = t - t0; if (d < 0 || d > .5) continue; const k = a * Math.pow(1 - d / .5, 2); x += (hash(Math.floor(t * 60) + t0 * 7) - .5) * 2 * k; y += (hash(Math.floor(t * 60) * 3 + t0) - .5) * 2 * k; } return { x, y }; }
