// comic.js: "comic history" paper-puppet engine, Canvas2D, original code.
// Direction (not code or text) from lemo-opuscar's Comic History Cartoon style: a printed engraved map on a comic page,
// countries/sides as card puppets with brass split pins, land changes hands by paper actions (cut, slap, tear, stamp).
// Everything here is drawn procedurally: no images, no generated sheets.
import { clamp, lerp, ease, prog, hash } from '../../vendor/toon.js';

export const PAL = {
  table: '#6B5B4A', tableD: '#56483A', page: '#F1E7CF', pageD: '#E2D4B2', edge: '#FBF6E8', ink: '#2A211A', inkL: '#5B4D3F',
  sea: '#B3CFC9', seaD: '#93B6AF', land: '#E8D6A6', landRim: '#F4E8C6', grat: 'rgba(42,33,26,.28)',
  jak: '#4F72AC', jakD: '#3A5687', jakL: '#86A2CF',
  ochre: '#C9913F', ochreD: '#A06F2A', brick: '#B5573F', brickD: '#8C3F2D', sage: '#7F9B6A', sageD: '#5E7A4E',
  sand: '#D9B97E', plum: '#8D5D76', teal: '#4E8C86', tealD: '#386A65',
  red: '#C8463A', redD: '#9A2F26', brass: '#D6AC55', brassD: '#8C6926', cap: '#F6EAC3', capD: '#E5D29C',
  skin: '#EBC9A0', skinD: '#C99D70', hair: '#2E241D', nut: '#CFA163', nutD: '#A2763C', nutL: '#E6C48D', white: '#FBF6E8',
};
export const F = { print: '"OldStd", serif', shout: '"Lilita", sans-serif' };

export async function loadFonts(base) {
  const list = [['OldStd', 'OldStandard-Regular.ttf', '400'], ['OldStd', 'OldStandard-Bold.ttf', '700'], ['Lilita', 'LilitaOne-Regular.ttf', '400']];
  for (const [fam, file, w] of list) { const f = new FontFace(fam, `url(${base}fonts/${file})`, { weight: w }); await f.load(); document.fonts.add(f); }
  await document.fonts.load('700 60px OldStd'); await document.fonts.load('400 60px OldStd'); await document.fonts.load('60px Lilita');
}

// ---------- seeded helpers ----------
export const rnd = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const step = (t, fps = 12) => Math.floor(t * fps) / fps;          // puppets on twos (12 poses/s)
export const eOut5 = x => 1 - Math.pow(1 - clamp(x), 5);

// ---------- paper texture (mottle + fibres + grain), applied in world space so it sticks to the page ----------
let PAPER = null;
export function initPaper() {
  const n = 512, c = mk(n, n), x = c.getContext('2d'), id = x.createImageData(n, n), R = rnd(11);
  const gs = 24, grid = Array.from({ length: (gs + 1) * (gs + 1) }, () => R());
  for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) {
    const fx = xx / n * gs, fy = yy / n * gs, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
    const a = grid[iy * (gs + 1) + ix], b = grid[iy * (gs + 1) + ix + 1], cc = grid[(iy + 1) * (gs + 1) + ix], d = grid[(iy + 1) * (gs + 1) + ix + 1];
    const v = (a + (b - a) * tx) * (1 - ty) + (cc + (d - cc) * tx) * ty, j = (R() - .5) * .5, k = (yy * n + xx) * 4;
    const m = 128 + (v - .5) * 34 + j * 26; id.data[k] = m; id.data[k + 1] = m; id.data[k + 2] = m; id.data[k + 3] = 255;
  }
  x.putImageData(id, 0, 0); x.lineCap = 'round';
  for (let i = 0; i < 700; i++) { x.strokeStyle = R() > .45 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.12)'; x.lineWidth = .5 + R() * .8;
    const X = R() * n, Y = R() * n, a = R() * 6.3, L = 5 + R() * 22; x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a + .6) * L * .5, Y + Math.sin(a + .6) * L * .5, X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }
  PAPER = c;
}
// overlay blend of the texture over everything drawn so far inside rect (world coords)
export function paperGrain(g, x, y, w, h, a = .5) {
  g.save(); const p = g.createPattern(PAPER, 'repeat'); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.fillStyle = p; g.fillRect(x, y, w, h); g.restore();
}

// ---------- page, table, panels ----------
export function table(g, cam, Wd, Hd) {
  g.fillStyle = PAL.table; g.fillRect(-4000, -4000, 12000, 12000);
  g.save(); g.globalAlpha = .5; const R = rnd(3); g.strokeStyle = PAL.tableD; g.lineWidth = 3;
  for (let i = 0; i < 60; i++) { const y = -1500 + i * 120 + R() * 40; g.beginPath(); g.moveTo(-3000, y); g.bezierCurveTo(0, y + 30, 2000, y - 30, 5000, y + 10); g.stroke(); }
  g.restore();
}
export function page(g, P) {
  g.save(); g.fillStyle = 'rgba(20,12,6,.35)'; g.fillRect(P.x + 22, P.y + 30, P.w, P.h); g.restore();
  g.fillStyle = PAL.page; g.fillRect(P.x, P.y, P.w, P.h);
}
export function panelFrame(g, r, dark = 0) {
  g.save(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.lineJoin = 'miter'; g.strokeRect(r.x, r.y, r.w, r.h); g.restore();
  if (dark > 0) { g.save(); g.globalAlpha = dark; g.fillStyle = '#1d1a24'; g.fillRect(r.x, r.y, r.w, r.h); g.restore(); }
}
export const clipRect = (g, r) => { g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); };

// ---------- printed map ----------
export function makeMap(rings, M) {
  const proj = (lon, lat) => [M.x0 + (lon - M.lon0) * M.s * Math.cos(M.latc * Math.PI / 180), M.y0 - (lat - M.lat0) * M.s];
  const land = new Path2D();
  for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = proj(lo, la); i ? land.lineTo(x, y) : land.moveTo(x, y); }); land.closePath(); }
  return { M, proj, land };
}
export function drawMap(g, map, r, o = {}) {
  const { M, proj, land } = map, gap = o.gap || 10;
  g.save(); clipRect(g, r);
  g.fillStyle = o.sea || PAL.sea; g.fillRect(r.x, r.y, r.w, r.h);
  // engraved ripple lines outside the coast: concentric offset strokes
  g.lineJoin = 'round';
  for (let k = 6; k >= 1; k--) {
    g.lineWidth = 2 * k * gap + 2.4; g.strokeStyle = `rgba(42,33,26,${.30 - k * .03})`; g.stroke(land);
    g.lineWidth = 2 * k * gap - 0.4; g.strokeStyle = o.sea || PAL.sea; g.stroke(land);
  }
  // dashed graticule
  g.save(); g.setLineDash([10, 9]); g.lineWidth = 2; g.strokeStyle = PAL.grat;
  const st = M.grat || 1;
  for (let lo = Math.ceil(M.lonA / st) * st; lo <= M.lonB; lo += st) { const [x] = proj(lo, 0); g.beginPath(); g.moveTo(x, r.y); g.lineTo(x, r.y + r.h); g.stroke(); }
  for (let la = Math.ceil(M.latA / st) * st; la <= M.latB; la += st) { const [, y] = proj(M.lon0, la); g.beginPath(); g.moveTo(r.x, y); g.lineTo(r.x + r.w, y); g.stroke(); }
  g.restore();
  // land: flat print with a lighter rim (plate inks thin at the edge)
  g.fillStyle = o.land || PAL.land; g.fill(land);
  g.save(); g.clip(land); g.lineWidth = o.rim || 34; g.strokeStyle = PAL.landRim; g.stroke(land); g.restore();
  g.lineWidth = 2.6; g.strokeStyle = PAL.ink; g.stroke(land);
  g.restore();
}
// place name in tracked small caps (uppercase Old Standard), pure ink, plus a printed dot
export function place(g, map, lon, lat, name, o = {}) {
  const [x, y] = map.proj(lon, lat);
  g.save(); g.fillStyle = PAL.ink; g.beginPath(); g.arc(x, y, o.dot || 7, 0, 7); g.fill();
  g.lineWidth = 2; g.strokeStyle = PAL.ink; g.beginPath(); g.arc(x, y, (o.dot || 7) + 5, 0, 7); g.stroke();
  g.font = `400 ${o.size || 30}px ${F.print}`; g.letterSpacing = (o.ls ?? 5) + 'px'; g.textAlign = o.align || 'left'; g.textBaseline = 'middle';
  const tx = x + (o.dx ?? 22), ty = y + (o.dy ?? 0), txt = name.toUpperCase();
  if (o.bg) { const w = g.measureText(txt).width, x0 = g.textAlign === 'center' ? tx - w / 2 : g.textAlign === 'right' ? tx - w : tx, sz = o.size || 30;
    g.save(); g.fillStyle = 'rgba(244,236,214,.88)'; g.fillRect(x0 - 10, ty - sz * .62, w + 14, sz * 1.24); g.restore(); }
  g.fillText(txt, tx, ty); g.restore();
  return [x, y];
}
export function compass(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2; g.strokeStyle = PAL.ink;
  g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2);
    g.beginPath(); g.moveTo(0, -78); g.lineTo(10, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = PAL.ink; g.fill();
    g.beginPath(); g.moveTo(0, -78); g.lineTo(-10, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = PAL.page; g.fill(); g.stroke(); g.restore(); }
  g.font = `700 26px ${F.print}`; g.textAlign = 'center'; g.fillStyle = PAL.ink; g.fillText('U', 0, -90); g.restore();
}
export function scaleBar(g, x, y, px100) {
  g.save(); g.lineWidth = 2; g.strokeStyle = PAL.ink;
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? PAL.page : PAL.ink; g.fillRect(x + i * px100 / 4, y, px100 / 4, 10); }
  g.strokeRect(x, y, px100, 10);
  g.font = `400 22px ${F.print}`; g.letterSpacing = '3px'; g.fillStyle = PAL.ink; g.textAlign = 'center';
  g.fillText('0', x, y + 36); g.fillText('100 KM', x + px100, y + 36); g.restore();
}

// ---------- generic paper part: drop shadow, cream card edge, flat fill, lighter rim, hairline ----------
export function sheet(g, path, fill, o = {}) {
  const sh = o.sh ?? 4;
  if (sh) { g.save(); g.translate(sh * .8, sh); g.fillStyle = `rgba(35,22,10,${o.sha ?? .24})`; g.fill(path, o.rule); g.restore(); }
  g.save(); g.lineJoin = 'round'; g.lineWidth = o.edge ?? 9; g.strokeStyle = o.edgeCol || PAL.edge; g.stroke(path); g.restore();
  g.fillStyle = fill; g.fill(path, o.rule);
  if (o.rim) { g.save(); g.clip(path, o.rule); g.lineWidth = o.rim; g.strokeStyle = o.rimCol || 'rgba(255,250,235,.22)'; g.stroke(path); g.restore(); }
  g.save(); g.lineWidth = o.hair ?? 1.6; g.strokeStyle = 'rgba(42,33,26,.55)'; g.stroke(path); g.restore();
}
export function pin(g, x, y, r = 8) {
  g.save(); g.fillStyle = 'rgba(35,22,10,.3)'; g.beginPath(); g.arc(x + 2, y + 3, r, 0, 7); g.fill();
  g.fillStyle = PAL.brass; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.lineWidth = 2; g.strokeStyle = PAL.brassD; g.stroke();
  g.fillStyle = 'rgba(255,248,220,.8)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .32, 0, 7); g.fill(); g.restore();
}
const rrP = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const polyP = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };
// a limb segment from (0,0) pointing down along +y with length L and width w (rounded card strip)
const limbP = (L, w, w2 = w) => { const p = new Path2D(); p.moveTo(-w / 2, 0); p.lineTo(w / 2, 0); p.lineTo(w2 / 2, L); p.arc(0, L, w2 / 2, 0, Math.PI); p.lineTo(-w / 2, 0); p.arc(0, 0, w / 2, Math.PI, 0); p.closePath(); return p; };

// two-bone IK: shoulder (sx,sy) -> target (tx,ty); returns absolute angles (0 = pointing down) for upper/forearm
export function ik(sx, sy, tx, ty, a, b, bend = 1) {
  const dx = tx - sx, dy = ty - sy, d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - .5);
  const base = Math.atan2(dx, dy); // angle from +y
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), A = Math.acos(ca);
  const cb = clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1), B = Math.PI - Math.acos(cb);
  const u = -(base - bend * A);
  return [u, u + bend * B];
}

// ---------- puppets ----------
// ch: {kind:'human'|'peanut', coat, coatD, pants, hat, hairCol, ears, crest, scarf}
// st: {x,y (feet on map), s, f (1 faces right), lean, hop, armF:[u,l] or tgtF:[x,y] (local), armB, legF, legB, tilt, expr, mouth, pop, tag}
export function puppet(g, ch, st) {
  g.save(); g.translate(st.x, st.y - (st.hop || 0)); const s = st.s || 1; g.scale(s * (st.f || 1), s);
  // cast shadow on the map (larger offset when hopping = height is shadow)
  const lift = (st.hop || 0) / s;
  g.save(); g.translate(14 + lift * .35, 6 + lift); g.scale(1, .22); g.fillStyle = `rgba(35,22,10,${.22 - Math.min(.12, lift / 900)})`;
  g.beginPath(); g.ellipse(0, 0, 120 + lift * .2, 90, 0, 0, 7); g.fill(); g.restore();
  g.rotate(st.lean || 0);
  if (ch.kind === 'peanut') peanutBody(g, ch, st); else humanBody(g, ch, st);
  g.restore();
}
function arm(g, sx, sy, ang, col, col2, L1 = 108, L2 = 112, hand = PAL.skin, mitten = false) {
  g.save(); g.translate(sx, sy); g.rotate(ang[0]);
  sheet(g, limbP(L1, 40, 36), col, { sh: 3 });
  g.translate(0, L1); g.rotate(ang[1] - ang[0]);
  sheet(g, limbP(L2 - 30, 36, 32), col2 || col, { sh: 3 });
  const hp = new Path2D(); hp.ellipse(0, L2 - 22, mitten ? 26 : 22, mitten ? 26 : 28, 0, 0, 7); sheet(g, hp, hand, { sh: 2 });
  pin(g, 0, 0, 7); g.restore();
  g.save(); g.translate(sx, sy); pin(g, 0, 0, 8); g.restore();
}
function leg(g, hx, hy, ang, col, shoe = PAL.ink, L = 196) {
  g.save(); g.translate(hx, hy); g.rotate(ang);
  sheet(g, limbP(L - 18, 50, 44), col, { sh: 3 });
  const sp = new Path2D(); sp.ellipse(16, L - 10, 40, 20, 0, 0, 7); sheet(g, sp, shoe, { sh: 2, edge: 7 });
  g.restore(); g.save(); g.translate(hx, hy); pin(g, 0, 0, 8); g.restore();
}
function armAngles(st, which, sx, sy) {
  const tg = st['tgt' + which], a = st['arm' + which];
  if (tg) return ik(sx, sy, tg[0], tg[1], 108, 112, which === 'F' ? -1 : 1);
  return a || [.15, .05];
}
function humanBody(g, ch, st) {
  const shY = -392, hipY = -196;
  // back arm, legs
  arm(g, -54, shY, armAngles(st, 'B', -54, shY), ch.coatD || ch.coat, null, 108, 112, PAL.skinD);
  leg(g, -30, hipY, st.legB ?? .05, ch.pants || PAL.ink);
  leg(g, 30, hipY, st.legF ?? -.05, ch.pants || PAL.ink);
  // torso
  const tor = polyP([[-78, shY - 18], [78, shY - 18], [70, hipY + 14], [-70, hipY + 14]]);
  sheet(g, tor, ch.coat, { sh: 4, rim: 14 });
  if (ch.tie) { sheet(g, polyP([[0, shY - 10], [14, shY + 16], [6, shY + 110], [0, shY + 126], [-6, shY + 110], [-14, shY + 16]]), ch.tie, { sh: 2, edge: 5 }); }
  if (ch.lapel) { g.save(); g.strokeStyle = 'rgba(42,33,26,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-40, shY - 16); g.lineTo(-6, shY + 70); g.moveTo(40, shY - 16); g.lineTo(6, shY + 70); g.stroke(); g.restore(); }
  // head
  head(g, ch, st, 0, shY - 108);
  arm(g, 54, shY, armAngles(st, 'F', 54, shY), ch.coat, null, 108, 112, PAL.skin);
  pin(g, 0, shY - 14, 8);
}
export function tagIlustrasi(g, x, y) { // small printed label: this character is a dramatization
  g.save(); g.font = `700 24px ${F.print}`; g.letterSpacing = '2px'; const w = g.measureText('ILUSTRASI').width + 46;   // sized to its text: never clipped
  g.translate(x, y); if (g.getTransform().a < 0) { g.scale(-1, 1); g.translate(-w, 0); } g.rotate(-.06);   // never mirror the text
  sheet(g, rrP(0, 0, w, 40, 3), PAL.cap, { sh: 2, edge: 4 });
  g.fillStyle = PAL.red; g.beginPath(); g.arc(17, 20, 6, 0, 7); g.fill();
  g.fillStyle = PAL.ink; g.textBaseline = 'middle'; g.fillText('ILUSTRASI', 30, 21); g.restore();
}
function face(g, st, cx, cy, sc = 1, o = {}) {
  const ex = st.expr || 'neutral';
  g.save(); g.translate(cx, cy); g.scale(sc, sc); g.fillStyle = PAL.ink; g.strokeStyle = PAL.ink; g.lineCap = 'round';
  const blink = st.blink ? .15 : 1;
  const eye = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry * blink, 0, 0, 7); g.fill(); };
  if (ex === 'smug') {
    g.lineWidth = 7; g.beginPath(); g.moveTo(-46, -8); g.quadraticCurveTo(-30, -18, -14, -8); g.stroke();
    g.beginPath(); g.moveTo(16, -8); g.quadraticCurveTo(32, -18, 48, -8); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-52, -30); g.lineTo(-12, -40); g.moveTo(14, -42); g.lineTo(52, -28); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-26, 34); g.quadraticCurveTo(10, 52, 40, 26); g.stroke();
  } else if (ex === 'shock') {
    g.fillStyle = PAL.white; g.beginPath(); g.ellipse(-28, -6, 18, 22, 0, 0, 7); g.ellipse(28, -6, 18, 22, 0, 0, 7); g.fill();
    g.fillStyle = PAL.ink; eye(-26, -4, 7, 8); eye(30, -4, 7, 8);
    g.lineWidth = 6; g.beginPath(); g.moveTo(-46, -46); g.lineTo(-14, -40); g.moveTo(14, -40); g.lineTo(46, -46); g.stroke();
    g.beginPath(); g.ellipse(4, 42, 16, 20 + (st.mouth || 0) * 8, 0, 0, 7); g.fill();
  } else if (ex === 'angry') {
    eye(-26, -2, 8, 9); eye(28, -2, 8, 9);
    g.lineWidth = 8; g.beginPath(); g.moveTo(-50, -34); g.lineTo(-12, -18); g.moveTo(12, -18); g.lineTo(50, -34); g.stroke();
    g.beginPath(); g.moveTo(-22, 44); g.lineTo(26, 40); g.lineWidth = 7; g.stroke();
  } else if (ex === 'shout') {
    eye(-26, -8, 8, 9); eye(28, -8, 8, 9);
    g.lineWidth = 7; g.beginPath(); g.moveTo(-50, -40); g.lineTo(-12, -28); g.moveTo(12, -28); g.lineTo(50, -40); g.stroke();
    g.fillStyle = PAL.redD; g.beginPath(); g.moveTo(-30, 22); g.quadraticCurveTo(4, 16 , 36, 22); g.quadraticCurveTo(10, 78 + (st.mouth || 0) * 14, -30, 22); g.fill();
    g.fillStyle = PAL.ink; g.lineWidth = 4; g.stroke();
  } else if (ex === 'happy') {
    g.lineWidth = 7; g.beginPath(); g.arc(-26, -2, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(28, -2, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.fillStyle = PAL.redD; g.beginPath(); g.moveTo(-28, 26); g.quadraticCurveTo(4, 70, 36, 26); g.closePath(); g.fill();
  } else if (ex === 'determined') {
    eye(-26, -2, 8, 10); eye(28, -2, 8, 10);
    g.lineWidth = 7; g.beginPath(); g.moveTo(-48, -30); g.lineTo(-12, -24); g.moveTo(12, -24); g.lineTo(48, -30); g.stroke();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-18, 40); g.quadraticCurveTo(6, 46, 28, 36); g.stroke();
  } else {
    eye(-26, -2, 8, 10); eye(28, -2, 8, 10);
    g.lineWidth = 6; g.beginPath(); g.moveTo(-18, 38); g.quadraticCurveTo(6, 50 + (st.mouth || 0) * 10, 28, 36); g.stroke();
  }
  if (o.cheek) { g.fillStyle = 'rgba(200,70,58,.28)'; g.beginPath(); g.ellipse(-52, 26, 14, 9, 0, 0, 7); g.ellipse(56, 26, 14, 9, 0, 0, 7); g.fill(); }
  g.restore();
}
function head(g, ch, st, x, y) {
  g.save(); g.translate(x, y + 90); g.rotate(st.tilt || 0); const pp = st.pop || 1; g.scale(pp, pp); g.translate(0, -90);
  // back hair / hat brim behind
  const hp = new Path2D(); hp.ellipse(0, 0, 100, 96, 0, 0, 7); sheet(g, hp, PAL.skin, { sh: 4, rim: 12, rimCol: 'rgba(255,240,210,.35)' });
  // ear
  const ep = new Path2D(); ep.ellipse(-92, 14, 16, 24, 0, 0, 7); sheet(g, ep, PAL.skinD, { sh: 2, edge: 5 });
  if (ch.hat === 'quiff') { sheet(g, polyP([[-100, -20], [-96, -70], [-40, -108], [40, -118], [118, -96], [92, -60], [40, -66], [-20, -54], [-70, -14]]), ch.hairCol || PAL.hair, { sh: 3, rim: 8, rimCol: 'rgba(255,255,255,.12)' }); }
  if (ch.hat === 'caping') { sheet(g, polyP([[-176, -40], [0, -168], [176, -40], [150, -26], [-150, -26]]), PAL.sand, { sh: 5, rim: 12 });
    g.save(); g.strokeStyle = 'rgba(120,85,40,.45)'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(0, -166); g.lineTo(i * 52, -30); g.stroke(); } g.restore(); }
  if (ch.hat === 'peci') { sheet(g, rrP(-70, -128, 140, 56, 8), PAL.ink, { sh: 3 }); }
  if (ch.hat === 'cap') { sheet(g, polyP([[-96, -40], [-80, -100], [0, -118], [80, -100], [96, -40]]), ch.hatCol || PAL.brick, { sh: 3, rim: 8 }); sheet(g, polyP([[60, -46], [170, -40], [150, -24], [60, -28]]), ch.hatCol || PAL.brick, { sh: 3 }); }
  if (ch.hat === 'bun') { const b = new Path2D(); b.ellipse(-10, -112, 42, 34, 0, 0, 7); sheet(g, b, ch.hairCol || PAL.hair, { sh: 3 }); sheet(g, polyP([[-100, -10], [-90, -66], [-20, -100], [60, -96], [104, -50], [98, -14], [40, -60], [-40, -60]]), ch.hairCol || PAL.hair, { sh: 3 }); }
  if (ch.hat === 'headband') { sheet(g, polyP([[-100, -26], [-80, -92], [0, -106], [84, -88], [104, -26], [60, -58], [-60, -58]]), ch.hairCol || PAL.hair, { sh: 3 }); sheet(g, rrP(-102, -58, 206, 26, 6), ch.hatCol || PAL.red, { sh: 2, edge: 5 }); }
  if (ch.glasses) { g.save(); g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(-62, -22, 54, 30, 8); g.roundRect(4, -22, 56, 30, 8); g.fill(); g.fillRect(-10, -14, 16, 6); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-52, -16, 14, 6); g.fillRect(14, -16, 14, 6); g.restore(); }
  else face(g, st, 8, 6, 1, { cheek: ch.cheek });
  if (ch.glasses && (st.expr === 'smug' || st.expr === 'shout' || st.expr === 'shock')) {
    g.save(); g.translate(8, 6); g.strokeStyle = PAL.ink; g.fillStyle = PAL.redD; g.lineWidth = 6; g.lineCap = 'round';
    if (st.expr === 'smug') { g.beginPath(); g.moveTo(-26, 36); g.quadraticCurveTo(10, 54, 42, 26); g.stroke(); }
    else { g.beginPath(); g.ellipse(4, 44, 22, 18 + (st.mouth || 0) * 16, 0, 0, 7); g.fill(); g.stroke(); }
    g.restore();
  }
  g.restore();
}
function peanutBody(g, ch, st) {
  // legs + back arm, peanut shell body, face on the upper lobe, ears or crest
  leg(g, -30, -150, st.legB ?? .05, PAL.nutD, PAL.ink, 150);
  leg(g, 32, -150, st.legF ?? -.05, PAL.nutD, PAL.ink, 150);
  arm(g, -86, -300, armAngles(st, 'B', -86, -300), PAL.nutD, null, 100, 104, PAL.nutL, true);
  if (ch.ears) { for (const [x, r] of [[-34, -.22], [40, .16]]) { g.save(); g.translate(x, -520); g.rotate(r + (st.earFlop || 0) * (x < 0 ? -1 : 1));
      const e = new Path2D(); e.ellipse(0, -110, 34, 120, 0, 0, 7); sheet(g, e, PAL.white, { sh: 3 }); const ei = new Path2D(); ei.ellipse(0, -104, 16, 88, 0, 0, 7); g.fillStyle = '#E3A8A0'; g.fill(ei); g.restore(); } }
  const b = new Path2D(); // two lobes + waist
  b.moveTo(0, -560); b.bezierCurveTo(98, -560, 118, -470, 100, -410); b.bezierCurveTo(88, -372, 80, -350, 100, -300);
  b.bezierCurveTo(132, -230, 108, -130, 0, -126); b.bezierCurveTo(-108, -130, -132, -230, -100, -300);
  b.bezierCurveTo(-80, -350, -88, -372, -100, -410); b.bezierCurveTo(-118, -470, -98, -560, 0, -560); b.closePath();
  sheet(g, b, PAL.nut, { sh: 5, rim: 16, rimCol: 'rgba(255,240,205,.35)' });
  g.save(); g.clip(b); g.strokeStyle = 'rgba(120,80,30,.35)'; g.lineWidth = 3; // shell lattice
  for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(-140, -560 + i * 70); g.bezierCurveTo(-40, -540 + i * 70, 40, -520 + i * 70, 140, -500 + i * 70); g.stroke(); }
  for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 34, -570); g.bezierCurveTo(i * 44, -420, i * 30, -260, i * 40, -110); g.stroke(); }
  g.restore();
  if (ch.scarf) { sheet(g, polyP([[-104, -372], [104, -380], [96, -334], [-98, -330]]), ch.scarf, { sh: 3, rim: 6 });
    sheet(g, polyP([[-70, -350], [-40, -350], [-60, -230], [-104, -244]]), ch.scarf, { sh: 3 }); }
  if (ch.crest) { for (const [x, a, c] of [[-18, -.35, PAL.red], [6, 0, PAL.brass], [28, .3, PAL.red]]) { g.save(); g.translate(x, -548); g.rotate(a + (st.crestKick || 0));
      sheet(g, polyP([[-12, 0], [0, -86], [12, 0]]), c, { sh: 2, edge: 5 }); g.restore(); } }
  face(g, st, 4, -452, .9, { cheek: true });
  arm(g, 86, -300, armAngles(st, 'F', 86, -300), PAL.nut, null, 100, 104, PAL.nutL, true);
}

// ---------- jagged torn outline (closed), seeded, around a centre ----------
export function tornPoly(cx, cy, rx, ry, seed, n = 46, amt = .16) {
  const R = rnd(seed), pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, j = 1 + (R() - .5) * amt * 2 + (i % 2 ? amt * .6 : -amt * .2);
    pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); }
  return pts;
}
export const pathOf = (pts, p = new Path2D()) => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };
// white fibres along a torn edge
export function fibres(g, pts, seed, col = 'rgba(251,246,232,.95)') {
  const R = rnd(seed); g.save(); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    for (let k = 0; k < 3; k++) { const u = R(), px = lerp(x, x2, u), py = lerp(y, y2, u), a = R() * 6.3, L = 4 + R() * 9;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); g.stroke(); } }
  g.restore();
}

// ---------- patch: opaque card with a dashed line printed inside the edge ----------
export function patch(g, pts, fill, o = {}) {
  const p = o.path || pathOf(pts);
  const h = o.h || 0; // height above the page 0..1: big soft shadow while in the air
  if (h > .01) { g.save(); g.translate(30 + 16 * h, 36 + 20 * h); g.fillStyle = `rgba(30,18,8,${.12 + .1 * h})`; g.fill(p, o.rule); g.restore(); }
  sheet(g, p, fill, { sh: h > .01 ? 0 : 4, edge: 8, rim: 22, rimCol: 'rgba(255,255,255,.14)', rule: o.rule });
  if (o.dash !== false) { g.save(); g.clip(p, o.rule); g.setLineDash([14, 10]); g.lineWidth = 2.4; g.strokeStyle = 'rgba(251,246,232,.7)';
    g.save(); g.lineWidth = 30; g.globalCompositeOperation = 'source-over'; g.restore();
    g.translate(0, 0); g.stroke(o.inner || p); g.restore(); }
  if (o.fib) fibres(g, o.fib, o.fibSeed || 1);
}

// ---------- land-shaped patch with torn holes, drawn on its own layer then composited with one shadow ----------
let LAYER = null;
export function landPatch(g, shape, holes, fill, o = {}) {
  if (!LAYER) { LAYER = mk(g.canvas.width, g.canvas.height); }
  const L = LAYER.getContext('2d'); L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, LAYER.width, LAYER.height);
  L.setTransform(g.getTransform());
  const d = o.dilate || 26; L.lineJoin = 'round';
  L.fillStyle = PAL.edge; L.fill(shape); L.lineWidth = d * 2 + 16; L.strokeStyle = PAL.edge; L.stroke(shape);
  L.fillStyle = fill; L.fill(shape); L.lineWidth = d * 2; L.strokeStyle = fill; L.stroke(shape);
  // lighter rim + printed dashed line inside the edge
  L.save(); L.lineWidth = d * 2 - 30; L.strokeStyle = 'rgba(255,255,255,.10)'; L.stroke(shape); L.restore();
  L.save(); L.setLineDash([16, 11]); L.lineWidth = 3; L.strokeStyle = 'rgba(251,246,232,.7)'; L.stroke(shape); L.restore();
  if (o.label) o.label(L);
  // holes: punch out, then white fibres on their torn edges
  L.globalCompositeOperation = 'destination-out';
  for (const h of holes) L.fill(pathOf(h));
  L.globalCompositeOperation = 'source-over';
  for (const h of holes) fibres(L, h, 5);
  const z = Math.hypot(g.getTransform().a, g.getTransform().b), h = o.h || 0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.shadowColor = `rgba(30,18,8,${.26 + .12 * h})`; g.shadowOffsetX = (5 + 34 * h) * z; g.shadowOffsetY = (6 + 44 * h) * z; g.shadowBlur = (2 + 16 * h) * z;
  g.drawImage(LAYER, 0, 0); g.restore();
}

// ---------- product props (generic: bowl, bottle, sneaker, backpack, cup, iced cup, peanut). No logos, no trade dress. ----------
let ICONS = {}, LOGOS = {};
// real brand logos as die-cut paper stickers (white border + soft shadow), built once from transparent PNGs
export async function loadLogos(base, map) {
  for (const [text, file] of Object.entries(map)) {
    const img = new Image(); img.src = file.startsWith('data:') ? file : base + 'logos/' + file; try { await img.decode(); } catch (e) { console.warn('logo missing', file); continue; }
    const H = 240, k = H / img.height, w = Math.round(img.width * k), b = 12, cv = mk(w + 2 * b, H + 2 * b), x = cv.getContext('2d');
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; x.drawImage(img, b + Math.cos(a) * b, b + Math.sin(a) * b, w, H); }
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#FBF6EA'; x.fillRect(0, 0, cv.width, cv.height);
    x.globalCompositeOperation = 'source-over'; x.drawImage(img, b, b, w, H);
    LOGOS[text] = { cv, asp: cv.width / cv.height };
  }
}
export const logoFor = text => LOGOS[text];
// sticker box for a slip of this size: tall marks get 2.2x the text size, wide wordmarks are capped in width
export const logoBox = (text, size) => { const L = LOGOS[text]; if (!L) return null; let h = size * 2.2, w = h * L.asp; if (w > size * 4.4) { w = size * 4.4; h = w / L.asp; } return { w, h }; };
export const setIcons = m => { ICONS = m; };
export const iconFor = text => ICONS[text];
export function brandIcon(g, kind, x, y, s) {
  g.save(); g.translate(x, y); const k = s / 100; g.scale(k, k);
  const P = pts => pathOf(pts), E = (cx, cy, rx, ry) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, 7); return p; };
  if (kind === 'bowl') {
    g.save(); g.strokeStyle = '#8C6A44'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -48); g.lineTo(46, -8); g.moveTo(4, -52); g.lineTo(52, -16); g.stroke(); g.restore();
    sheet(g, E(0, -2, 52, 14), PAL.cap, { sh: 0, edge: 4 });
    g.save(); g.strokeStyle = '#E9C77E'; g.lineWidth = 5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 12, -8); g.quadraticCurveTo(i * 12 + 6, -16, i * 12 + 10, -4); g.stroke(); } g.restore();
    const b = new Path2D(); b.moveTo(-56, 0); b.lineTo(56, 0); b.bezierCurveTo(54, 40, 30, 52, 0, 52); b.bezierCurveTo(-30, 52, -54, 40, -56, 0); b.closePath(); sheet(g, b, PAL.red, { sh: 3, edge: 5, rim: 8 });
    sheet(g, E(-22, -14, 10, 6), '#D63A2A', { sh: 0, edge: 3 });
  } else if (kind === 'bottle') {
    const b = new Path2D(); b.moveTo(-11, -56); b.lineTo(11, -56); b.lineTo(11, -34); b.bezierCurveTo(26, -24, 26, -10, 26, 0); b.lineTo(26, 50); b.quadraticCurveTo(26, 56, 18, 56); b.lineTo(-18, 56); b.quadraticCurveTo(-26, 56, -26, 50); b.lineTo(-26, 0); b.bezierCurveTo(-26, -10, -26, -24, -11, -34); b.closePath();
    sheet(g, b, '#8A4B22', { sh: 3, edge: 5, rim: 8, rimCol: 'rgba(255,220,170,.35)' });
    sheet(g, (() => { const p = new Path2D(); p.rect(-14, -64, 28, 12); return p; })(), PAL.brass, { sh: 2, edge: 3 });
    sheet(g, (() => { const p = new Path2D(); p.rect(-24, 6, 48, 30); return p; })(), PAL.cap, { sh: 0, edge: 3 });
    g.save(); g.fillStyle = 'rgba(255,240,215,.35)'; g.fillRect(-18, -10, 6, 60); g.restore();
  } else if (kind === 'tea') {
    g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 6; g.beginPath(); g.ellipse(-46, 6, 14, 20, 0, Math.PI * .5, Math.PI * 1.5); g.stroke(); g.restore();
    const sp = new Path2D(); sp.moveTo(30, 0); sp.quadraticCurveTo(50, -2, 60, -26); sp.lineTo(66, -22); sp.quadraticCurveTo(58, 14, 32, 22); sp.closePath(); sheet(g, sp, '#7E5A3A', { sh: 2, edge: 4 });
    const b = new Path2D(); b.ellipse(0, 10, 40, 36, 0, 0, 7); sheet(g, b, '#7E5A3A', { sh: 3, edge: 5, rim: 8, rimCol: 'rgba(255,220,170,.3)' });
    sheet(g, (() => { const p = new Path2D(); p.ellipse(0, -24, 24, 8, 0, 0, 7); return p; })(), '#5E4028', { sh: 2, edge: 3 });
    sheet(g, (() => { const p = new Path2D(); p.ellipse(0, -34, 8, 7, 0, 0, 7); return p; })(), PAL.brass, { sh: 2, edge: 3 });
    g.save(); g.strokeStyle = 'rgba(90,70,50,.5)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, -34); g.bezierCurveTo(58, -46, 74, -54, 66, -66); g.stroke(); g.restore();
  } else if (kind === 'shoe') {
    const u = new Path2D(); u.moveTo(-58, 18); u.lineTo(-58, -12); u.quadraticCurveTo(-50, -34, -26, -32); u.lineTo(-6, -14); u.quadraticCurveTo(30, -6, 54, 6); u.quadraticCurveTo(62, 12, 60, 20); u.closePath();
    sheet(g, u, PAL.white, { sh: 3, edge: 5 });
    sheet(g, P([[-62, 16], [64, 16], [62, 30], [-60, 30]]), PAL.ink, { sh: 0, edge: 4 });
    g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-20 + i * 9, -24 + i * 3); g.lineTo(-10 + i * 9, -14 + i * 3); g.stroke(); } g.restore();
  } else if (kind === 'pack') {
    sheet(g, (() => { const p = new Path2D(); p.roundRect(-40, -46, 80, 102, 16); return p; })(), '#6E7B3E', { sh: 3, edge: 5, rim: 8 });
    sheet(g, (() => { const p = new Path2D(); p.roundRect(-40, -46, 80, 44, [16, 16, 8, 8]); return p; })(), '#55612D', { sh: 2, edge: 4 });
    sheet(g, (() => { const p = new Path2D(); p.roundRect(-24, 16, 48, 30, 6); return p; })(), '#55612D', { sh: 2, edge: 4 });
    g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 5; g.beginPath(); g.arc(0, -46, 16, Math.PI, 0); g.stroke(); g.restore(); pin(g, 0, -12, 6);
  } else if (kind === 'cup') {
    sheet(g, E(0, 46, 58, 12), PAL.white, { sh: 3, edge: 4 });
    const cp = new Path2D(); cp.moveTo(-38, -10); cp.lineTo(38, -10); cp.lineTo(30, 40); cp.lineTo(-30, 40); cp.closePath(); sheet(g, cp, PAL.white, { sh: 3, edge: 5, rim: 6, rimCol: 'rgba(0,0,0,.06)' });
    g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 5; g.beginPath(); g.ellipse(44, 12, 12, 15, 0, -1.4, 1.4); g.stroke(); g.restore();
    sheet(g, E(0, -10, 38, 8), '#5A3520', { sh: 0, edge: 3 });
    g.save(); g.strokeStyle = 'rgba(90,70,50,.55)'; g.lineWidth = 4; g.lineCap = 'round'; for (const dx of [-14, 4, 20]) { g.beginPath(); g.moveTo(dx, -24); g.bezierCurveTo(dx - 8, -36, dx + 8, -44, dx, -58); g.stroke(); } g.restore();
  } else if (kind === 'iced') {
    const cp = new Path2D(); cp.moveTo(-30, -26); cp.lineTo(30, -26); cp.lineTo(22, 56); cp.lineTo(-22, 56); cp.closePath(); sheet(g, cp, '#E8DCC4', { sh: 3, edge: 5 });
    sheet(g, P([[-28, -6], [28, -6], [22, 56], [-22, 56]]), '#7A4A2A', { sh: 0, edge: 3 });
    const lid = new Path2D(); lid.ellipse(0, -26, 34, 18, 0, Math.PI, 0); lid.closePath(); sheet(g, lid, 'rgba(240,236,226,1)', { sh: 2, edge: 4 });
    g.save(); g.strokeStyle = PAL.red; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -40); g.lineTo(20, -70); g.stroke(); g.restore();
    g.save(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-14, 4, 8, 12); g.fillRect(4, 18, 8, 12); g.restore();
  } else if (kind === 'peanut') {
    const b = new Path2D(); b.moveTo(0, -56); b.bezierCurveTo(30, -56, 36, -28, 28, -12); b.bezierCurveTo(22, 0, 22, 6, 30, 18); b.bezierCurveTo(40, 44, 24, 58, 0, 58); b.bezierCurveTo(-24, 58, -40, 44, -30, 18); b.bezierCurveTo(-22, 6, -22, 0, -28, -12); b.bezierCurveTo(-36, -28, -30, -56, 0, -56); b.closePath();
    sheet(g, b, PAL.nut, { sh: 3, edge: 5, rim: 8 });
    g.save(); g.clip(b); g.strokeStyle = 'rgba(120,80,30,.4)'; g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-40, i * 18); g.lineTo(40, i * 18 + 10); g.stroke(); } g.restore();
  }
  g.restore();
}

// ---------- slip: small printed paper with a word (brand names, year tags, score) ----------
export function slip(g, x, y, text, o = {}) {
  const size = o.size || 46;
  g.save(); g.font = `700 ${size}px ${F.print}`; g.letterSpacing = (o.ls ?? 3) + 'px'; const tw = g.measureText(text).width; g.restore();
  let lb = o.logo === false ? null : logoBox(text, size);
  if (o.logoOnly) { const L = LOGOS[text]; let lh = size * 2.2, lw = lh * L.asp; if (lw > size * 4.2) { lw = size * 4.2; lh = lw / L.asp; } lb = { w: lw, h: lh }; }
  const icon = lb || o.icon === false ? null : (o.icon || ICONS[text]), iw = lb ? lb.w + size * .35 : icon ? size * 1.55 : 0;
  let w = Math.max(o.minW || 0, tw + size * 1.2 + iw), hgt = size * (icon || lb ? 1.9 : 1.7);
  if (o.logoOnly) { w = Math.max(o.minW || 0, lb.w + size * .9, size * 3.2); hgt = Math.max(lb.h + size * .7, size * 2.4); }
  if (o.dry) return { w, h: hgt };
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); const sc = o.sc || 1; g.scale(sc, sc);
  const h = o.h || 0;
  const p = rrP(-w / 2, -hgt / 2, w, hgt, 4);
  if (h > .01) { g.save(); g.translate(24 + 18 * h, 30 + 18 * h); g.fillStyle = `rgba(30,18,8,${.14 + .1 * h})`; g.fill(p); g.restore(); }
  sheet(g, p, o.fill || PAL.cap, { sh: h > .01 ? 0 : 3, edge: 6, rim: 8, rimCol: 'rgba(255,255,255,.3)' });
  g.save(); g.setLineDash([9, 7]); g.lineWidth = 2; g.strokeStyle = 'rgba(42,33,26,.45)'; g.strokeRect(-w / 2 + 9, -hgt / 2 + 9, w - 18, hgt - 18); g.restore();
  if (o.back) { g.font = `${size * 1.7}px ${F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.red; g.fillText('?', 0, size * .1);
    if (o.pin !== false && h < .01) pin(g, 0, -hgt / 2 + 2, 8); g.restore(); return { w: w * (o.sc || 1), h: hgt * (o.sc || 1) }; }
  if (o.logoOnly) { const L = LOGOS[text]; g.drawImage(L.cv, -lb.w / 2, -lb.h / 2, lb.w, lb.h); if (o.pin !== false && h < .01) pin(g, 0, -hgt / 2 + 2, 8); g.restore(); return { w: w * (o.sc || 1), h: hgt * (o.sc || 1) }; }
  if (icon) brandIcon(g, icon, -w / 2 + size * .5 + iw / 2 - size * .2, 0, size * 1.2);
  const rs = o.logoRight ? -1 : 1;
  if (lb) { const L = LOGOS[text], lx = o.logoRight ? w / 2 - size * .35 - lb.w : -w / 2 + size * .35, ly = -lb.h / 2; g.save(); g.translate(lx + lb.w / 2, 0); g.rotate(-.035);
    g.shadowColor = 'rgba(40,25,10,.28)'; g.shadowBlur = size * .25; g.shadowOffsetY = size * .08; g.drawImage(L.cv, -lb.w / 2, ly, lb.w, lb.h); g.restore(); }
  g.font = `700 ${size}px ${F.print}`; g.letterSpacing = (o.ls ?? 3) + 'px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.col || PAL.ink;
  g.fillText(o.label ?? text, rs * iw / 2, size * .06);
  if (o.under) { g.fillRect(-tw / 2, size * .55, tw, 3); }
  if (o.pin !== false && h < .01) pin(g, 0, -hgt / 2 + 2, 8);
  g.restore();
  return { w: w * (o.sc || 1), h: hgt * (o.sc || 1) };
}
// slap timing: in the air (held, oversize, big shadow) -> lands at t0 in ~5 frames, eOut5
export function slap(t, t0, dur = .2) {
  if (t < t0 - dur) return { on: false };
  const k = clamp((t - (t0 - dur)) / dur), e = 1 - eOut5(k) ;
  return { on: true, h: e, sc: 1 + .55 * e, land: t >= t0, k };
}

// ---------- speech bubble: jagged card for shouts, rounded for talk ----------
export function bubble(g, x, y, text, tail, o = {}) {
  const size = o.size || 64; g.save(); g.font = `${size}px ${F.shout}`; const tw = g.measureText(text).width; g.restore();
  const w = tw + size * 1.1, h = size * 1.75, sc = o.sc ?? 1;
  g.save(); g.translate(x, y); g.scale(sc, sc);
  const p = new Path2D();
  if (o.shout) { const pts = []; const n = 26, R = rnd(o.seed || 5); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = i % 2 ? 1 : 1.18 + R() * .1; pts.push([Math.cos(a) * w * .56 * r, Math.sin(a) * h * .62 * r]); } pathOf(pts, p); }
  else p.ellipse(0, 0, w * .58, h * .62, 0, 0, 7);
  if (tail) { const tp = new Path2D(); tp.moveTo(-26, h * .3); tp.lineTo(26, h * .3); tp.lineTo((tail[0] - x) / sc, (tail[1] - y) / sc); tp.closePath(); sheet(g, tp, PAL.white, { sh: 3, edge: 6 }); }
  sheet(g, p, PAL.white, { sh: 4, edge: 7, hair: 3 });
  if (tail) { g.fillStyle = PAL.white; g.fillRect(-24, h * .2, 48, h * .16); }
  g.font = `${size}px ${F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.col || PAL.ink; g.fillText(text, 0, size * .06);
  g.restore();
}

// ---------- scissors: red handles, steel blades, opening angle ----------
export function scissors(g, x, y, ang, open, s = 1) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.save(); g.translate(16, 22); g.fillStyle = 'rgba(30,18,8,.1)'; g.beginPath(); g.ellipse(-40, 0, 140, 24, 0, 0, 7); g.fill(); g.restore();
  for (const sgn of [-1, 1]) { g.save(); g.rotate(sgn * open * .5);
    sheet(g, polyP([[0, -9 * sgn], [150, -2 * sgn], [168, 0], [150, 6 * sgn], [0, 10 * sgn]]), '#C9CDD0', { sh: 2, edge: 4, rim: 4, rimCol: 'rgba(255,255,255,.6)' });
    const hd = new Path2D(); hd.ellipse(-88, 22 * sgn, 46, 30, sgn * .3, 0, 7); hd.ellipse(-88, 22 * sgn, 26, 14, sgn * .3, 0, 7);
    sheet(g, hd, PAL.red, { sh: 2, edge: 5, rule: 'evenodd' });
    sheet(g, polyP([[-50, 4 * sgn], [0, -8 * sgn], [0, 10 * sgn], [-50, 16 * sgn]]), PAL.red, { sh: 0, edge: 4 });
    g.restore(); }
  pin(g, 0, 0, 9); g.restore();
}

// ---------- rubber stamp with wooden handle ----------
export function stamp(g, x, y, h, sc, label) {
  g.save(); g.translate(x, y - h * 420); g.scale(sc, sc);
  if (h > .02) { g.save(); g.translate(30 + h * 60, 40 + h * 420); g.fillStyle = `rgba(30,18,8,${.25 - h * .1})`; g.beginPath(); g.ellipse(0, 0, 150, 60, 0, 0, 7); g.fill(); g.restore(); }
  sheet(g, polyP([[-46, -260], [46, -260], [56, -120], [-56, -120]]), '#9C6A3C', { sh: 3, rim: 10, rimCol: 'rgba(255,220,170,.25)' });
  const kn = new Path2D(); kn.ellipse(0, -290, 70, 48, 0, 0, 7); sheet(g, kn, '#B07A46', { sh: 3, rim: 10, rimCol: 'rgba(255,220,170,.3)' });
  sheet(g, rrP(-150, -130, 300, 70, 10), '#7A4F2B', { sh: 3 });
  sheet(g, rrP(-140, -62, 280, 50, 6), PAL.redD, { sh: 2 });
  g.restore();
}
export function stampMark(g, x, y, text, a = 1, rot = -.08, size = 54) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.font = `700 ${size}px ${F.print}`; g.letterSpacing = '4px';
  const tw = g.measureText(text).width; g.strokeStyle = PAL.redD; g.lineWidth = 7; g.strokeRect(-tw / 2 - 26, -size * .9, tw + 52, size * 1.8);
  g.lineWidth = 2.5; g.strokeRect(-tw / 2 - 16, -size * .9 + 10, tw + 32, size * 1.8 - 20);
  g.fillStyle = PAL.redD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * .06);
  // ink breakup: knock out specks
  g.globalCompositeOperation = 'destination-out'; const R = rnd(text.length * 7 + 3);
  for (let i = 0; i < 45; i++) { g.beginPath(); g.arc((R() - .5) * (tw + 60), (R() - .5) * size * 1.8, 1 + R() * 2.2, 0, 7); g.fill(); }
  g.restore();
}

// ---------- year tag: bold lining figures with a printed rule under ----------
export function yearTag(g, x, y, year, sc = 1, h = 0) {
  const p = slip(g, x, y, year, { size: 70, ls: 2, sc, h, under: true, rot: -.03 });
  return p;
}

// ---------- caption box (screen space): pale card, ink border, one line, current word in red ----------
export function captionBox(g, words, t, Wd, y, o = {}) {
  if (!words.length) return;
  const size = o.size || 60; g.save(); g.font = `700 ${size}px ${F.print}`; g.letterSpacing = '0px';
  const sp = size * .28, ws = words.map(w => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const pad = 34, bw = tw + pad * 2, bh = size * 1.55;
  const k = prog(t, words[0].s - .1, words[0].s + .08, ease.out), sc = 1.06 - .06 * k;
  g.translate(Wd / 2, y); g.scale(sc, sc); g.rotate(-.006);
  g.fillStyle = 'rgba(30,18,8,.35)'; g.fillRect(-bw / 2 + 10, -bh / 2 + 12, bw, bh);
  g.fillStyle = '#F6EBC4'; g.fillRect(-bw / 2, -bh / 2, bw, bh); g.lineWidth = 5; g.strokeStyle = PAL.ink; g.strokeRect(-bw / 2, -bh / 2, bw, bh);
  let x = -tw / 2; g.textBaseline = 'middle';
  let curI = -1; words.forEach((w, i) => { if (t >= w.s - .04) curI = i; });
  words.forEach((w, i) => { const said = t >= w.s - .04; g.fillStyle = (i === curI && t < w.e + .25) ? PAL.red : said ? PAL.ink : 'rgba(42,33,26,.78)';
    g.fillText(w.w, x, size * .04); x += ws[i] + sp; });
  g.restore();
}
// group words into one-line chunks (<= maxChars), break after punctuation when possible
export function chunkWords(words, maxChars = 20, glue = []) {   // glue: words that must stay with the next word (brand names)
  const out = []; let cur = [], len = 0;
  for (const w of words) {
    const L = w.w.length + (cur.length ? 1 : 0), stick = cur.length && glue.includes(cur.at(-1).w.toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (cur.length && ((len + L > maxChars && !stick && !(/[.?!]$/.test(w.w) && len + L <= maxChars + 6)) || cur[0].p !== w.p)) { out.push(cur); cur = []; len = 0; }
    cur.push(w); len += w.w.length + (cur.length > 1 ? 1 : 0);
    if (/[.?!]$/.test(w.w) && len > 8) { out.push(cur); cur = []; len = 0; }
  }
  if (cur.length) out.push(cur);
  return out;
}

// ---------- camera shake (decaying noise) ----------
export function shake(t, hits) {
  let x = 0, y = 0, r = 0;
  for (const [t0, amp] of hits) { const d = t - t0; if (d < 0 || d > .5) continue; const a = amp * Math.exp(-d * 9);
    x += (hash(Math.floor(t * 60) * 1.7 + t0) - .5) * 2 * a; y += (hash(Math.floor(t * 60) * 3.1 + t0 + 9) - .5) * 2 * a; r += (hash(Math.floor(t * 60) + t0 * 3) - .5) * a * .0012; }
  return { x, y, r };
}
// ink burst lines radiating from a point (impact), for 3 frames
export function inkBurst(g, x, y, t, t0, R0 = 140, n = 14, seed = 1) {
  const d = t - t0; if (d < 0 || d > .12) return;
  const k = d / .12, R = rnd(seed); g.save(); g.strokeStyle = PAL.ink; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R() * .3, r1 = R0 * (.7 + k * .5), r2 = r1 + 60 + R() * 60 * (1 - k);
    g.lineWidth = 9 * (1 - k) + 2; g.beginPath(); g.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); g.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); g.stroke(); }
  g.restore();
}
// paper scraps flying from an impact (pure function of t)
export function scraps(g, x, y, t, t0, n = 10, cols = [PAL.cap, PAL.jakL, PAL.edge], seed = 3) {
  const d = t - t0; if (d < 0 || d > .9) return; const R = rnd(seed);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6, v = 500 + R() * 600, px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 1400 * d * d, s = 10 + R() * 14;
    g.save(); g.translate(px, py); g.rotate(d * (R() * 16 - 8)); g.globalAlpha = 1 - d / .9; g.fillStyle = cols[i % cols.length]; g.fillRect(-s / 2, -s / 3, s, s * .66); g.restore(); }
}

// ---------- comic fight cloud: a jagged paper dust cloud with fists, feet and stars poking out ----------
export function fightCloud(g, x, y, t, t0, t1, s = 1) {
  if (t < t0 || t > t1 + .18) return;
  const inK = eOut5((t - t0) / .16), outK = clamp((t - t1) / .18), sc = s * (inK * (1 + .25 * (1 - inK))) * (1 - outK * .6), wob = Math.floor(t * 12);
  if (sc <= .02) return;
  g.save(); g.translate(x + (hash(wob) - .5) * 14, y + (hash(wob + 7) - .5) * 10); g.scale(sc, sc); g.globalAlpha = 1 - outK;
  // limbs poking out (paper sticks with mitten ends), flipping every 2 frames
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + hash(wob * 3 + i) * .8, L = 230 + hash(wob + i * 9) * 60;
    g.save(); g.rotate(a); sheet(g, rrP(-14, 120, 28, L - 120, 12), i % 2 ? PAL.nutD : PAL.nut, { sh: 2, edge: 5 });
    const m = new Path2D(); m.ellipse(0, L, 26, 26, 0, 0, 7); sheet(g, m, PAL.nutL, { sh: 2, edge: 5 }); g.restore(); }
  // who is in there: a bunny ear and a red crest poke out of the top
  g.save(); g.translate(70, -200); g.rotate(.25 + (hash(wob) - .5) * .2); const ear = new Path2D(); ear.ellipse(0, -60, 30, 100, 0, 0, 7); sheet(g, ear, PAL.white, { sh: 2 });
  const ei = new Path2D(); ei.ellipse(0, -56, 14, 72, 0, 0, 7); g.fillStyle = '#E3A8A0'; g.fill(ei); g.restore();
  for (const [cx, an, c] of [[-110, -.4, PAL.red], [-86, -.1, PAL.brass], [-62, .2, PAL.red]]) { g.save(); g.translate(cx, -175); g.rotate(an + (hash(wob + cx) - .5) * .3); sheet(g, polyP([[-12, 0], [0, -80], [12, 0]]), c, { sh: 2, edge: 5 }); g.restore(); }
  const pts = []; const n = 22;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = (i % 2 ? 175 : 215) + hash(wob * 5 + i) * 30; pts.push([Math.cos(a) * r * 1.15, Math.sin(a) * r * .9]); }
  sheet(g, pathOf(pts), PAL.white, { sh: 6, edge: 8, hair: 3 });
  g.save(); g.strokeStyle = 'rgba(42,33,26,.35)'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = hash(wob + i * 13) * 6.28, r = 40 + i * 22; g.beginPath(); g.arc(0, 0, r, a, a + 1.6); g.stroke(); } g.restore();
  for (let i = 0; i < 4; i++) { const a = hash(wob * 7 + i) * 6.28, r = 90 + hash(i + wob) * 60; star(g, Math.cos(a) * r, Math.sin(a) * r * .7, 28, i % 2 ? PAL.brass : PAL.red); }
  g.restore();
}
function star(g, x, y, r, col) { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - Math.PI / 2, rr = i % 2 ? r * .45 : r; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } sheet(g, pathOf(p), col, { sh: 2, edge: 4 }); }
