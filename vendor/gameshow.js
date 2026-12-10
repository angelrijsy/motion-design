// gameshow.js: flat candy "rhythm game show" kit for vertical reels (Canvas2D, pure functions of t).
// Direction from lemo-opuscar "game-show" (grammar only: flat fills, one heavy ink outline, hard offset shadows,
// candy sets with stripes/dots/sunburst, toy bean mascots, round cards, judgement words, telop captions).
// No code or text copied from that repo.
import { W, H, clamp, lerp, ease, prog, hash, T, E, track, startToon } from './toon.js';
export { W, H, clamp, lerp, ease, prog, hash, T, E, track };

export const K = { ol: '#1B1B1B', white: '#FFFFFF', cream: '#FFF6E5', yellow: '#FFD23F', orange: '#FF8C42', red: '#FF5A5F',
  pink: '#FF8FB1', green: '#5BD68A', lime: '#C6F16D', sky: '#8ED1FC', blue: '#4D7CFE', purple: '#6B4FBB', purpleD: '#46318F',
  teal: '#3FB8AF', tealD: '#2B8F88', navy: '#26264A', gold: '#F7B32B', gray: '#C3CAD9', skin: '#FFD1A8', coral: '#FF7A59' };
export const F = '"Fredoka"';
const OW = 8;

// ---------- easing / beat helpers ----------
export const backOut = u => { const c = 2.2; u = clamp(u); return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
export const popS = (t, t0, d = .22) => t < t0 ? 0 : backOut((t - t0) / d);                     // 0 -> overshoot -> 1
export const dropY = (t, t0, h = 700, d = .26) => t >= t0 ? 0 : t < t0 - d ? -h : -h * (1 - ease.in((t - t0 + d) / d));   // lands exactly at t0
export const hitSq = (t, t0, a = .16) => t < t0 || t > t0 + .45 ? 0 : a * Math.exp(-(t - t0) * 9) * Math.cos((t - t0) * 30);
export const hopY = (t, bpm = 120, h = 14, ph = 0) => { const u = ((t * bpm / 60) + ph) % 1; return -h * 4 * u * (1 - u); };
export const lastOf = (t, ts) => { let r = -1e9; for (const x of ts) if (x <= t && x > r) r = x; return r; };

// ---------- inked shapes: hard offset shadow, flat fill, one heavy outline ----------
export function inked(g, path, fill, o = {}) {
  const lw = o.lw ?? OW, sh = o.sh ?? 0;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (sh) { g.save(); g.translate(sh * .75, sh); path(g); g.fillStyle = K.ol; g.fill(); g.lineWidth = lw; g.strokeStyle = K.ol; g.stroke(); g.restore(); }
  path(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = K.ol; g.stroke(); }
  g.restore();
}
export const rr = (x, y, w, h, r) => g => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const circ = (x, y, r) => g => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
export const ell = (x, y, rx, ry, rot = 0) => g => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
export const poly = P => g => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
export function star(n, r0, r1, x = 0, y = 0, rot = -Math.PI / 2) { const P = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r1 : r0; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return poly(P); }

// ---------- outlined display text (stroke painted under the fill) ----------
export function gtext(g, txt, x, y, size, o = {}) {
  g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? F}`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.sx) g.scale(o.sx, o.sy ?? o.sx);
  const sw = o.stroke ?? size * .16;
  if (o.sh) { g.fillStyle = K.ol; g.lineWidth = sw; g.strokeStyle = K.ol; g.strokeText(txt, o.sh * .7, o.sh); g.fillText(txt, o.sh * .7, o.sh); }
  if (sw) { g.lineWidth = sw; g.strokeStyle = o.strokeCol ?? K.ol; g.strokeText(txt, 0, 0); }
  g.fillStyle = o.fill ?? K.white; g.fillText(txt, 0, 0); g.restore();
}
export function tw(g, txt, size, o = {}) { g.save(); g.font = `${o.w ?? 700} ${size}px ${o.font ?? F}`; const w = g.measureText(txt).width; g.restore(); return w; }
// glyph-by-glyph pop (titles)
export function gpop(g, t, t0, txt, x, y, size, o = {}) {
  const gap = o.gap ?? .045, ws = [...txt].map(c => tw(g, c, size, o)), total = ws.reduce((a, b) => a + b, 0) + (o.track ?? 0) * (ws.length - 1);
  let cx = x - total / 2;
  [...txt].forEach((c, i) => { const s = popS(t, t0 + i * gap, .2); if (s > 0 && c !== ' ') { g.save(); g.translate(cx + ws[i] / 2, y); g.scale(s, s); gtext(g, c, 0, 0, size, { ...o, align: 'center', rot: (o.rot ?? 0) + (hash(i * 7.3 + size) - .5) * (o.jit ?? .08) }); g.restore(); }
    cx += ws[i] + (o.track ?? 0); });
}

// ---------- sets ----------
export function setFill(g, col) { g.fillStyle = col; g.fillRect(-200, -200, W + 400, H + 400); }
export function stripes(g, t, col, o = {}) {   // diagonal bands, slowly scrolling
  const wdt = o.w ?? 90, sp = o.speed ?? 30, off = (t * sp) % (wdt * 2);
  g.save(); g.fillStyle = col; g.beginPath();
  for (let x = -H - wdt * 2 + off; x < W + wdt * 2; x += wdt * 2) { g.moveTo(x, -60); g.lineTo(x + wdt, -60); g.lineTo(x + wdt + H + 120, H + 60); g.lineTo(x + H + 120, H + 60); g.closePath(); }
  g.fill(); g.restore();
}
export function dots(g, t, col, o = {}) {
  const s = o.s ?? 96, r = o.r ?? 13, dy = (t * (o.speed ?? 12)) % s;
  g.save(); g.fillStyle = col; g.beginPath();
  for (let j = -1; j < H / s + 2; j++) for (let i = -1; i < W / s + 2; i++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s + dy; g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); }
  g.fill(); g.restore();
}
export function rays(g, t, col, o = {}) {   // a rotating sunburst
  const n = o.n ?? 18, cx = o.x ?? W / 2, cy = o.y ?? 820, R = 2400, a0 = t * (o.speed ?? .12);
  g.save(); g.fillStyle = col; g.beginPath();
  for (let i = 0; i < n; i++) { const a = a0 + i * Math.PI * 2 / n, b = a + Math.PI / n; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(b) * R, cy + Math.sin(b) * R); g.closePath(); }
  g.fill(); g.restore();
}
export function floor(g, y, col) { g.save(); g.fillStyle = col; g.fillRect(-60, y, W + 120, H - y + 60); g.fillStyle = K.ol; g.fillRect(-60, y - 4, W + 120, 8); g.restore(); }
export function curtainTop(g, t, col, y = 150) {   // a scalloped valance across the top
  const n = 7, w = (W + 120) / n;
  inked(g, g => { g.beginPath(); g.moveTo(-60, -60); g.lineTo(W + 60, -60); g.lineTo(W + 60, y);
    for (let i = n; i > 0; i--) { const x0 = -60 + i * w; g.quadraticCurveTo(x0 - w / 2, y + 70 + Math.sin(t * 2 + i) * 4, x0 - w, y); } g.closePath(); }, col, { lw: 7 });
}

// ---------- the bean mascot ----------
// o: x,y (feet), s, col, belly, mark ('ball'|'heart'|'heartBroken'|'bulb'|'one'|'none'|'hat'|'cap'), markCol, name, tagCol,
//    mouth ('smile'|'open'|'sad'|'flat'), arms ('down'|'up'|'side'|'point'|'hold'), eyes ('o'|'happy'|'x'|'wide'), sq, rot, blush, look
export function bean(g, o) {
  const s = o.s ?? 1, w = 160, h = 190, col = o.col ?? K.green, sq = o.sq ?? 0;
  g.save(); g.translate(o.x, o.y); if (o.rot) g.rotate(o.rot); g.scale(s * (1 + sq), s * (1 - sq));
  if (o.flip) g.scale(-1, 1);
  const body = g => { g.beginPath(); g.moveTo(-w / 2, -h * .46); g.bezierCurveTo(-w / 2, -h * 1.12, w / 2, -h * 1.12, w / 2, -h * .46);
    g.lineTo(w * .53, -h * .14); g.quadraticCurveTo(w * .55, 0, w * .36, 0); g.lineTo(-w * .36, 0); g.quadraticCurveTo(-w * .55, 0, -w * .53, -h * .14); g.closePath(); };
  // feet
  inked(g, ell(-w * .22, -4, 30, 16), col, { lw: 7 }); inked(g, ell(w * .22, -4, 30, 16), col, { lw: 7 });
  // arms (behind body for down/side, in front for up)
  const arm = (sx, pose) => { const sh = [sx * w * .44, -h * .42];
    const hand = pose === 'up' ? [sx * w * .7, -h * .98] : pose === 'side' ? [sx * w * .78, -h * .48] : pose === 'point' && sx > 0 ? [w * .86, -h * .7] : pose === 'hold' ? [sx * w * .4, -h * .5] : [sx * w * .6, -h * .2];
    g.save(); g.lineCap = 'round'; g.strokeStyle = K.ol; g.lineWidth = 30; g.beginPath(); g.moveTo(...sh); g.lineTo(...hand); g.stroke();
    g.strokeStyle = col; g.lineWidth = 15; g.beginPath(); g.moveTo(...sh); g.lineTo(...hand); g.stroke(); g.restore();
    inked(g, circ(hand[0], hand[1], 15), K.white, { lw: 6 }); };
  const armsL = o.armsL ?? o.arms ?? 'down', armsR = o.armsR ?? o.arms ?? 'down';
  if (armsL !== 'up') arm(-1, armsL); if (armsR !== 'up') arm(1, armsR);
  // head mark
  const mk = o.mark ?? 'ball', mc = o.markCol ?? K.yellow, top = -h * .96;
  if (mk !== 'none' && mk !== 'hat' && mk !== 'cap') { g.save(); g.strokeStyle = K.ol; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, top + 8); g.lineTo(0, top - 34); g.stroke(); g.restore();
    const my = top - 44;
    if (mk === 'ball') inked(g, circ(0, my, 13), mc, { lw: 6 });
    if (mk === 'bulb') { if (o.glow) { g.save(); g.globalAlpha = .35 * o.glow; g.fillStyle = K.yellow; g.beginPath(); g.arc(0, my - 6, 46 * o.glow, 0, Math.PI * 2); g.fill(); g.restore(); }
      inked(g, circ(0, my - 8, 18), o.glow ? K.yellow : K.cream, { lw: 6 }); inked(g, rr(-9, my + 8, 18, 10, 3), K.gray, { lw: 5 }); }
    if (mk === 'heart' || mk === 'heartBroken') { const hp = g => { g.beginPath(); g.moveTo(0, my + 14); g.bezierCurveTo(-26, my - 4, -16, my - 26, 0, my - 12); g.bezierCurveTo(16, my - 26, 26, my - 4, 0, my + 14); g.closePath(); };
      inked(g, hp, mc, { lw: 6 }); if (mk === 'heartBroken') { g.save(); g.strokeStyle = K.ol; g.lineWidth = 5; g.beginPath(); g.moveTo(1, my - 12); g.lineTo(-5, my - 3); g.lineTo(4, my + 3); g.lineTo(-1, my + 12); g.stroke(); g.restore(); } }
    if (mk === 'one') gtext(g, '1', 0, my - 6, 44, { fill: mc, stroke: 9 });
  }
  // body
  inked(g, body, col, { lw: OW });
  if (o.belly !== null) inked(g, ell(0, -h * .27, w * .3, h * .2), o.belly ?? 'rgba(255,255,255,.45)', { lw: 0 });
  if (mk === 'hat') { inked(g, rr(-w * .42, top + 20, w * .84, 16, 8), o.markCol ?? K.navy, { lw: 6 }); inked(g, rr(-w * .27, top - 28, w * .54, 52, 12), o.markCol ?? K.navy, { lw: 6 }); }
  if (mk === 'cap') { inked(g, g => { g.beginPath(); g.ellipse(0, top + 34, w * .4, 34, 0, Math.PI, 0); g.closePath(); }, mc, { lw: 6 }); inked(g, ell(w * .32, top + 34, 34, 9), mc, { lw: 6 }); }
  // face
  const ey = -h * .6, ex = w * .17, lk = o.look ?? 0, ev = o.eyes ?? 'o';
  for (const sx of [-1, 1]) { const x = sx * ex + lk * 6;
    if (ev === 'happy') { g.save(); g.strokeStyle = K.ol; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(x, ey + 6, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore(); }
    else if (ev === 'x') { g.save(); g.strokeStyle = K.ol; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, ey - 9); g.lineTo(x + 9, ey + 9); g.moveTo(x + 9, ey - 9); g.lineTo(x - 9, ey + 9); g.stroke(); g.restore(); }
    else { const r = ev === 'wide' ? 1.3 : 1; inked(g, ell(x, ey, 10 * r, 14 * r), K.ol, { lw: 0 }); inked(g, circ(x + 3, ey - 5, 4 * r), K.white, { lw: 0 }); } }
  if (o.blush !== false) { g.save(); g.fillStyle = 'rgba(255,120,150,.55)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * w * .29, -h * .5, 15, 8, 0, 0, Math.PI * 2); g.fill(); } g.restore(); }
  const mo = o.mouth ?? 'smile', my = -h * .5 + 4;
  g.save(); g.strokeStyle = K.ol; g.lineWidth = 6; g.lineCap = 'round';
  if (mo === 'smile') { g.beginPath(); g.arc(lk * 6, my - 6, 12, Math.PI * .2, Math.PI * .8); g.stroke(); }
  if (mo === 'sad') { g.beginPath(); g.arc(lk * 6, my + 8, 11, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  if (mo === 'flat') { g.beginPath(); g.moveTo(lk * 6 - 10, my); g.lineTo(lk * 6 + 10, my); g.stroke(); }
  g.restore();
  if (mo === 'open') inked(g, g => { g.beginPath(); g.ellipse(lk * 6, my, 14, 16, 0, 0, Math.PI * 2); }, '#E8434F', { lw: 6 });
  if (armsL === 'up') arm(-1, 'up'); if (armsR === 'up') arm(1, 'up');
  if (o.sweat) inked(g, g => { g.beginPath(); g.moveTo(w * .42, -h * .86); g.quadraticCurveTo(w * .52, -h * .7, w * .42, -h * .66); g.quadraticCurveTo(w * .32, -h * .7, w * .42, -h * .86); }, K.sky, { lw: 5 });
  g.restore();
  if (o.name) nameTag(g, o.name, o.x, o.y + 34 * s, Math.max(26, 30 * s), o.tagCol);
}
export function nameTag(g, txt, x, y, size = 30, col = K.ol) {
  const w = tw(g, txt, size) + size * .9; inked(g, rr(x - w / 2, y - size * .62, w, size * 1.24, size * .62), col, { lw: 5 });
  gtext(g, txt, x, y + 1, size, { stroke: 0, fill: K.white });
}

// ---------- UI kit ----------
export function burst(g, t, t0, x, y, r = 120, col = K.yellow) {   // star + ring + speed lines, 0.32 s
  const u = (t - t0) / .32; if (u < 0 || u > 1) return;
  g.save(); g.translate(x, y);
  if (u < .5) { const s = backOut(u / .5) * (1 - u); g.save(); g.scale(s, s); inked(g, star(8, r * .9, r * .45), col, { lw: 7 }); g.restore(); }
  g.strokeStyle = K.ol; g.lineWidth = 10 * (1 - u) + 8; g.beginPath(); g.arc(0, 0, r * (.5 + u), 0, Math.PI * 2); g.stroke();
  g.strokeStyle = K.white; g.lineWidth = 10 * (1 - u); g.beginPath(); g.arc(0, 0, r * (.5 + u), 0, Math.PI * 2); g.stroke();
  g.strokeStyle = K.ol; g.lineWidth = 8; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, r0 = r * (.7 + u * .9), r1 = r0 + r * .45 * (1 - u); g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
  g.restore();
}
export function judge(g, t, t0, word, x, y, o = {}) {   // a big outlined verdict word popping at an angle
  if (t < t0 || (o.t1 && t > o.t1)) return; const s = popS(t, t0, .2), out = o.t1 ? clamp((o.t1 - t) / .12) : 1;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.1); g.scale(s * out, s * out);
  gtext(g, word, 0, 0, o.size ?? 140, { fill: o.col ?? K.yellow, stroke: (o.size ?? 140) * .17, sh: 10 }); g.restore();
}
export function banner(g, t, t0, t1, o) {   // top-left sticker: big line + small line, slides in with a back-ease, lifts out
  if (t < t0 - .01 || t > t1 + .25) return;
  const inn = backOut(clamp((t - t0) / .3)), out = ease.in(clamp((t - t1) / .25));
  const x = lerp(-620, o.x ?? 56, inn), y = (o.y ?? 236) - out * 400;
  const w = o.w ?? Math.max(tw(g, o.big, 74) + 70, tw(g, o.small ?? '', 38) + 70), h = o.small ? 158 : 110;
  g.save(); g.translate(x, y); g.rotate(-.025);
  inked(g, rr(0, 0, w, h, 26), o.col ?? K.red, { sh: 10 });
  gtext(g, o.big, 34, 56, 74, { align: 'left', fill: K.white, stroke: 13 });
  if (o.small) gtext(g, o.small, 36, 122, 38, { align: 'left', fill: K.ol, stroke: 0, w: 600 });
  g.restore();
}
export function priceTag(g, x, y, w, h, txt, o = {}) {   // a swing tag with a punched hole; centre (x, y)
  const col = o.col ?? K.yellow, r = h * .16;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s != null) { if (o.s <= 0) { g.restore(); return; } g.scale(o.s, o.s); }
  const P = g => { g.beginPath(); g.moveTo(-w / 2 + h * .32, -h / 2); g.lineTo(w / 2 - r, -h / 2); g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); g.lineTo(w / 2, h / 2 - r);
    g.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); g.lineTo(-w / 2 + h * .32, h / 2); g.lineTo(-w / 2, 0); g.closePath(); };
  inked(g, P, col, { sh: o.sh ?? 14, lw: 9 });
  inked(g, circ(-w / 2 + h * .3, 0, h * .085), o.hole ?? K.cream, { lw: 6 });
  if (txt) gtext(g, txt, h * .14, 4, o.size ?? h * .5, { fill: o.txtCol ?? K.white, stroke: (o.size ?? h * .5) * .17 });
  g.restore();
}
export function stamp(g, t, t0, x, y, txt, o = {}) {   // slams down from 1.7x, rotated
  if (t < t0 - .1) return; const u = clamp((t - t0 + .1) / .1), s = lerp(1.7, 1, ease.in(u)) * (1 + hitSq(t, t0, .06)), size = o.size ?? 70;
  const w = tw(g, txt, size) + size * .9, h = size * 1.5, col = o.col ?? K.red;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.12); g.scale(s, s); g.globalAlpha = lerp(.3, 1, u);
  inked(g, rr(-w / 2, -h / 2, w, h, 18), K.cream, { lw: 0 });
  g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.roundRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 14); g.stroke();
  gtext(g, txt, 0, 4, size, { fill: col, stroke: 0 }); g.restore();
}
export function confetti(g, t, t0, n = 46, o = {}) {
  if (t < t0) return; const cols = [K.yellow, K.pink, K.sky, K.lime, K.white, K.orange];
  for (let i = 0; i < n; i++) { const u = t - t0 - hash(i * 3.1) * .25; if (u < 0) continue;
    const x = (hash(i * 7.7 + 1) * (W + 200)) - 100 + Math.sin(u * 3 + i) * 30, y = -40 + u * (380 + hash(i * 1.3) * 380) + (o.y0 ?? 0);
    if (y > H) continue; g.save(); g.translate(x, y); g.rotate(u * (3 + hash(i) * 5) + i); g.fillStyle = cols[i % cols.length]; g.fillRect(-12, -6, 24, 12); g.restore(); }
}
export function flash(g, t, cuts, d = .08) { for (const c of cuts) if (t >= c && t < c + d) { g.save(); g.globalAlpha = .85 * (1 - (t - c) / d); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } }

// ---------- telop captions: outlined plate at the bottom, the spoken word turns yellow ----------
let CH = null;
function chunks() { const ws = window.WORDS_DATA.words; CH = []; let cur = [], len = 0;
  ws.forEach((w, i) => { cur.push(w); len += w.w.length + 1; const n = ws[i + 1];
    if (!n || n.p !== w.p || /[,.!?:]$/.test(w.w) || cur.length >= 3 || len + (n ? n.w.length : 0) > 17 || n.s - w.e > .35) { CH.push(cur); cur = []; len = 0; } }); }
export function telop(g, t, o = {}) {
  if (!CH) chunks();
  const y = o.y ?? 1395, size = o.size ?? 70, keys = o.keys ?? new Set();
  let c = null, cs = 0;
  for (let i = 0; i < CH.length; i++) { const s = CH[i][0].s - .1, nx = CH[i + 1], last = CH[i].at(-1).e;
    const e = nx ? (nx[0].s - .1 - last < 1.4 ? nx[0].s - .1 : last + .7) : last + .9; if (t >= s && t < e) { c = CH[i]; cs = s; break; } }
  if (!c) return;
  const txts = c.map(w => w.w.replace(/\.\.\.$/, '…')), sp = size * .44, ws = txts.map(x => tw(g, x, size)), total = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const pw = total + 70, ph = size * 1.42, s = .86 + .14 * popS(t, cs, .16);
  g.save(); g.translate(W / 2 + (o.dx ?? 0), y); g.scale(s, s);
  inked(g, rr(-pw / 2, -ph / 2, pw, ph, ph / 2), o.plate ?? K.ol, { lw: 0, sh: 0 });
  let x = -total / 2;
  c.forEach((w, i) => { const on = t >= w.s - .04, key = keys.has(w.w.toLowerCase().replace(/[^\w]/g, ''));
    const act = on && t < w.e + .08, k = 1;
    gtext(g, txts[i], x + ws[i] / 2, 3 - (act ? 4 : 0), size, { fill: on ? (key ? K.yellow : K.white) : 'rgba(255,255,255,.62)', stroke: on ? size * .14 : 0, strokeCol: K.ol, sx: k });
    x += ws[i] + sp; });
  g.restore();
}

// ---------- runtime ----------
export async function startShow({ build, draw, overlay }) {
  for (const [wt, u] of [['600', '/vendor/fredoka-latin-600-normal.woff2'], ['700', '/vendor/fredoka-latin-700-normal.woff2']]) {
    const ff = new FontFace('Fredoka', `url(${u})`, { weight: wt }); await ff.load(); document.fonts.add(ff); }
  await document.fonts.load(`700 60px ${F}`); await document.fonts.load(`600 60px ${F}`);
  return startToon({ build, draw: (g, t, ctx) => draw(g, t, ctx), overlay, blurSamples: 1 });
}
