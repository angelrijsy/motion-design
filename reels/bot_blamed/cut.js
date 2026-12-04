// cut.js: cut-paper engine for the "60s spy title" look, recoloured to the 8nabler palette.
// Edge/piece/texture technique ported from lemo-opuscar styles/spy-titles/demo/paper.js (MIT, (c) 2026 Lemomo / LemoLab).
// Every function takes the context explicitly and is pure in t (seeded noise, caches hold geometry only).
import { W, H, hash, clamp, lerp } from '../../vendor/toon.js';

// 8nabler palette (sampled from 8nabler.com: hero cyan, page navy, type ink, page white, buttons cobalt, logo coral + magenta)
export const P = {
  cyan: '#3AF0FD', cyanD: '#22CFDC', cyanDD: '#15A9B6', navy: '#050819', navyL: '#0E1533', navyLL: '#18224A',
  ink: '#111827', paper: '#F6F7FB', paper2: '#DCE2EE', cobalt: '#0041C8', cobaltL: '#2A63E0', coral: '#FE6C79', magenta: '#CF42DC',
  sg: 'SG', mr: 'MR',
};

const vn = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); };

export function rough(pts, seed = 1, amp = 1.4, step = 10, closed = true) {
  const n = pts.length, out = []; let s = 0; const E = closed ? n : n - 1;
  for (let i = 0; i < E; i++) {
    const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6;
    const nx = -dy / L, ny = dx / L, k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) {
      const u = j / k, ss = s + u * L, w = j === 0 ? .25 : 1;
      let o = (vn(ss / (step * 2.3) + seed * 17.13) * 2 - 1) * amp * w + (vn(ss / (step * .55) + seed * 5.7) * 2 - 1) * amp * .35 * w;
      if (hash(Math.floor(ss / (step * 3)) + seed * 91.7) > .965 && j > 0) o -= amp * 1.6;
      out.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]);
    }
    s += L;
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
const CACHE = new Map();
export const rc = (key, fn, seed = 1, amp = 1.4, step = 10) => { let r = CACHE.get(key); if (!r) { r = rough(fn(), seed, amp, step); CACHE.set(key, r); } return r; };
export const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const circP = (cx, cy, r, n = 0) => { n = n || Math.max(24, Math.round(r * .7)); const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; };
export const ellP = (cx, cy, rx, ry, n = 48) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
export function rrP(x, y, w, h, r, n = 6) { const o = [], cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }
export function smooth(pts, it = 2) { for (let k = 0; k < it; k++) { const o = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } pts = o; } return pts; }
const path = (g, p) => { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); };

// one paper piece: gap slit in the ground colour, soft paper shadow, flat ink
export function piece(g, polys, col, o = {}) {
  if (!Array.isArray(polys[0][0])) polys = [polys];
  g.beginPath(); for (const p of polys) path(g, p);
  if ((o.gap ?? 2.4) > 0 && o.ground) { g.lineJoin = 'round'; g.lineWidth = (o.gap ?? 2.4) * 2; g.strokeStyle = o.ground; g.stroke(); }
  g.save();
  if (o.shadow !== false) { g.shadowColor = `rgba(3,6,20,${o.shA ?? .34})`; g.shadowBlur = o.shB ?? 6; g.shadowOffsetX = o.shX ?? 3; g.shadowOffsetY = o.shY ?? 5; }
  g.fillStyle = col; g.fill('evenodd'); g.restore();
}

// cut-paper type: each glyph re-cut (tiny rotation + baseline jitter), gap outline, shadow. Returns width.
export function cutText(g, str, x, y, size, col, o = {}) {
  g.save(); g.font = `${o.w ?? 700} ${size}px ${o.f ?? P.sg}`; g.textBaseline = 'alphabetic';
  const ls = o.ls ?? -size * .02, ws = [...str].map(c => g.measureText(c).width), tw = ws.reduce((a, b) => a + b, 0) + ls * (str.length - 1);
  let cx = o.align === 'center' ? x - tw / 2 : o.align === 'right' ? x - tw : x; const seed = o.seed ?? 1;
  [...str].forEach((ch, i) => {
    const k = o.land ? o.land(i) : { s: 1, a: 1, dy: 0 };
    if (k.a > .002 && ch !== ' ') {
      g.save(); g.globalAlpha = (o.alpha ?? 1) * k.a;
      g.translate(cx + ws[i] / 2, y + (hash(seed * 31 + i) - .5) * size * .02 + (k.dy || 0));
      g.rotate((hash(seed * 13 + i) - .5) * .028 + (k.r || 0)); g.scale(k.s, k.s);
      if (o.ground) { g.lineJoin = 'round'; g.lineWidth = o.gapW ?? 5; g.strokeStyle = o.ground; g.strokeText(ch, -ws[i] / 2, 0); }
      g.shadowColor = `rgba(3,6,20,${o.shA ?? .34})`; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
      g.fillStyle = o.colAt ? o.colAt(i) : col; g.fillText(ch, -ws[i] / 2, 0); g.restore();
    }
    cx += ws[i] + ls;
  });
  g.restore(); return tw;
}
export function textW(g, str, size, o = {}) { g.save(); g.font = `${o.w ?? 700} ${size}px ${o.f ?? P.sg}`; const w = g.measureText(str).width + (o.ls ?? -size * .02) * (str.length - 1); g.restore(); return w; }

// paper texture (cool white) multiplied over everything + missed-ink specks on dark inks; regenerated never (deterministic)
let TEX = null, SPK = null;
function makeTex() {
  TEX = document.createElement('canvas'); TEX.width = W; TEX.height = H;
  const t = TEX.getContext('2d'), im = t.createImageData(W, H), d = im.data; let sd = 4242; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296;
  const lw = W / 8 + 2, low = new Float32Array(lw * (H / 8 + 2)); for (let i = 0; i < low.length; i++) low[i] = rnd();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const gx = x / 8, gy = y / 8, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy;
    const l = (low[iy * lw + ix] * (1 - fx) + low[iy * lw + ix + 1] * fx) * (1 - fy) + (low[(iy + 1) * lw + ix] * (1 - fx) + low[(iy + 1) * lw + ix + 1] * fx) * fy;
    const v = 255 - (l * 12 + rnd() * 10), i4 = (y * W + x) * 4; d[i4] = v - 2; d[i4 + 1] = v - 1; d[i4 + 2] = v; d[i4 + 3] = 255;
  }
  t.putImageData(im, 0, 0); t.globalAlpha = .05; t.strokeStyle = '#3a4660'; t.lineWidth = 1;
  for (let i = 0; i < 2400; i++) { const x = rnd() * W, y = rnd() * H, a = rnd() * 6.28, l = 6 + rnd() * 22; t.beginPath(); t.moveTo(x, y); t.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); t.stroke(); }
  SPK = document.createElement('canvas'); SPK.width = W; SPK.height = H; const s = SPK.getContext('2d'); s.fillStyle = '#000'; s.fillRect(0, 0, W, H);
  for (let i = 0; i < 7000; i++) { const x = rnd() * W, y = rnd() * H, r = rnd() < .9 ? .6 + rnd() * .9 : 1.4 + rnd() * 1.4; s.fillStyle = `rgba(110,120,140,${.2 + rnd() * .45})`; s.beginPath(); s.arc(x, y, r, 0, 7); s.fill(); }
}
export function paperFinish(g, t) {
  if (!TEX) makeTex();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = .9; g.drawImage(TEX, 0, 0);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = .45; const B = Math.floor(t * 12); g.drawImage(SPK, -(hash(B) * 6), -(hash(B + 3) * 6));
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const v = g.createRadialGradient(W / 2, H * .45, H * .34, W / 2, H * .5, H * .8); v.addColorStop(0, 'rgba(3,6,20,0)'); v.addColorStop(1, 'rgba(3,6,20,.28)');
  g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore();
}

// ---------------------------------------------------------------- cast ----------------------------------------------------------------
// the bot: a cobalt speech bubble with two paper slit eyes. mood: 'calm' | 'smug' | 'shifty' | 'scared' | 'caught'
export function bot(g, x, y, s, o = {}) {
  const ground = o.ground;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s * (1 + (o.sq ?? 0)), s * (1 - (o.sq ?? 0)));
  const body = rc('bot', () => { const p = rrP(-170, -120, 340, 230, 70, 7); const i = p.findIndex(q => q[1] > 100 && q[0] < -40);
    p.splice(i + 1, 0, [-40, 110], [-95, 175], [-80, 110]); return smooth(p, 1); }, 7, 1.6);
  piece(g, body, o.col ?? P.cobalt, { ground });
  const look = o.look ?? 0, mood = o.mood ?? 'calm', bl = o.blink ?? 1;
  for (const ex of [-58, 58]) {
    g.save(); g.translate(ex + look * 18, -8);
    if (mood === 'smug') { g.beginPath(); g.moveTo(-30, 8); g.quadraticCurveTo(0, -24, 30, 8); g.lineWidth = 16; g.lineCap = 'round'; g.strokeStyle = P.paper; g.stroke(); }
    else {
      const h = (mood === 'scared' ? 64 : mood === 'shifty' ? 22 : mood === 'caught' ? 70 : 50) * bl, w = mood === 'scared' || mood === 'caught' ? 34 : 26;
      piece(g, rrP(-w / 2, -h / 2, w, Math.max(4, h), Math.min(w, h) / 2.2, 4), P.paper, { gap: 0, shA: .2, shB: 3, shX: 1, shY: 2 });
      if (mood === 'caught') { g.fillStyle = P.ink; g.beginPath(); g.arc(look * 6, 8, 9, 0, 7); g.fill(); }
    }
    g.restore();
  }
  g.restore();
}

// a man in profile (hat, coat), facing right. pose: {bow 0..1, arm (rad), phone bool}
export function man(g, x, y, s, o = {}) {
  const col = o.col ?? P.ink, ground = o.ground;
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  const coat = rc('coat', () => smooth([[-62, -330], [40, -335], [70, -250], [78, -40], [92, 0], [-88, 0], [-74, -40], [-80, -250]], 1), 3, 1.6);
  const legs = rc('legs', () => [[-46, -10], [-14, -10], [-16, 150], [10, 152], [12, 160], [-48, 160], [-44, 150]], 4, 1.2);
  const leg2 = rc('leg2', () => [[12, -10], [44, -10], [46, 150], [74, 152], [76, 160], [16, 160], [16, 150]], 5, 1.2);
  piece(g, legs, col, { ground }); piece(g, leg2, col, { ground }); piece(g, coat, col, { ground });
  // head + hat, bowing around the neck
  g.save(); g.translate(0, -335); g.rotate((o.bow ?? 0) * .55);
  piece(g, rc('head', () => ellP(4, -52, 46, 54, 30), 6, 1.3), col, { ground, shadow: false });
  piece(g, rc('nose', () => [[42, -62], [64, -40], [44, -34]], 8, .6), col, { ground, shadow: false });
  piece(g, rc('brim', () => [[-74, -88], [86, -92], [90, -78], [-70, -74]], 9, 1.1), col, { ground });
  piece(g, rc('crown', () => smooth([[-44, -86], [-36, -150], [0, -160], [40, -150], [52, -88]], 1), 10, 1.2), col, { ground });
  piece(g, rc('band', () => [[-42, -100], [50, -102], [51, -90], [-43, -88]], 11, .6), o.band ?? P.paper2, { gap: 0, shadow: false });
  g.restore();
  // arm from the shoulder
  g.save(); g.translate(18, -300); g.rotate(o.arm ?? .15);
  piece(g, rc('arm', () => [[-22, -10], [22, -10], [18, 200], [-14, 200]], 12, 1.2), col, { ground });
  if (o.phone) { g.translate(4, 214); g.rotate(-1.2 - (o.arm ?? 0)); piece(g, rc('phone', () => rrP(-26, -48, 52, 96, 10, 3), 13, .8), P.paper, { ground: col, gap: 2 }); piece(g, rc('scr', () => rrP(-19, -38, 38, 72, 6, 3), 14, .5), o.screen ?? P.cyan, { gap: 0, shadow: false }); }
  g.restore();
  g.restore();
}

// pointing hand (ink sleeve, paper cuff), pointing to +x
export function hand(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s);
  piece(g, rc('sleeve', () => [[-900, -95], [-150, -105], [-140, 105], [-900, 95]], 21, 2), P.ink, { ground: o.ground });
  piece(g, rc('cuff', () => [[-170, -112], [-110, -116], [-104, 116], [-166, 112]], 22, 1.5), P.paper, { ground: o.ground });
  const hp = rc('hand', () => smooth([[-110, -90], [20, -92], [70, -60], [300, -58], [318, -40], [300, -20], [110, -18], [118, 12], [100, 40], [104, 70], [80, 96], [-110, 92]], 1), 23, 1.5);
  piece(g, hp, P.ink, { ground: o.ground });
  g.restore();
}

// airliner side view, nose +x
export function plane(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s);
  piece(g, rc('fus', () => smooth([[-300, -34], [250, -40], [330, -14], [340, 10], [300, 34], [-290, 30], [-330, 0]], 1), 31, 1.5), o.col ?? P.ink, { ground: o.ground });
  piece(g, rc('tail', () => [[-300, -30], [-240, -32], [-300, -160], [-340, -160]], 32, 1.2), o.col ?? P.ink, { ground: o.ground });
  piece(g, rc('wing', () => [[-40, 10], [70, 10], [-80, 150], [-130, 150]], 33, 1.2), o.col ?? P.ink, { ground: o.ground });
  for (let i = 0; i < 9; i++) piece(g, rc('win' + i, () => rrP(-200 + i * 50, -14, 22, 16, 6, 2), 40 + i, .5), o.win ?? P.cyan, { gap: 0, shadow: false });
  g.restore();
}

// stamp (rough border box + word), slammed by the caller via scale
export function stamp(g, x, y, s, word, col, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.12); g.scale(s, s); g.globalAlpha = o.a ?? 1;
  g.font = `700 ${o.size ?? 150}px ${P.sg}`; const w = g.measureText(word).width + 90, h = (o.size ?? 150) * 1.1;
  const outer = rc('st_o' + word, () => rectP(-w / 2, -h / 2, w, h), 51, 3, 14), inner = rc('st_i' + word, () => rectP(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32), 52, 3, 14);
  piece(g, [outer, inner], col, { gap: 0, shA: .25 });
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, h * .05);
  // ink breakup: paper-coloured specks knocked out of the stamp
  g.fillStyle = o.ground ?? P.navy;     // ground-coloured specks (never knock holes through the canvas)
  for (let i = 0; i < 70; i++) { const px = (hash(i * 3.1 + w) - .5) * w, py = (hash(i * 7.7 + h) - .5) * h; g.beginPath(); g.arc(px, py, 1 + hash(i) * 2.6, 0, 7); g.fill(); }
  g.restore();
}

// scissors (open angle a), pointing +x
export function scissors(g, x, y, s, a, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(s, s);
  for (const sg of [-1, 1]) {
    g.save(); g.rotate(sg * a / 2);
    piece(g, rc('blade' + sg, () => [[-10, -14 * sg], [260, -3 * sg], [262, 4 * sg], [-10, 12 * sg]], 60 + sg, 1), P.paper2, { ground: o.ground });
    const ring = rc('ring' + sg, () => ellP(-90, 0, 70, 46, 28), 62 + sg, 1.2), hole = rc('hole' + sg, () => ellP(-92, 0, 42, 24, 24), 64 + sg, 1);
    piece(g, [ring, hole], P.coral, { ground: o.ground });
    g.restore();
  }
  piece(g, rc('pivot', () => ellP(0, 0, 12, 12, 12), 66, .4), P.ink, { gap: 0, shadow: false });
  g.restore();
}

// hook on a line from the top of frame
export function hook(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  piece(g, rc('line', () => rectP(-6, -2400, 12, 2300), 71, .8, 30), o.col ?? P.paper2, { ground: o.ground, shadow: true });
  const outer = rc('hk', () => smooth([[-26, -110], [26, -110], [26, 120], [0, 175], [-60, 190], [-120, 150], [-130, 70], [-96, 58], [-86, 118], [-50, 140], [-14, 126], [-26, 100]], 1), 72, 1.4);
  piece(g, outer, o.col ?? P.paper2, { ground: o.ground });
  g.restore();
}
