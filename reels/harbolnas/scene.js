// Harbolnas: "Diskon 11.11 itu awalnya hari jomblo". Urban-sketch pen & wash (vendor/sketch.js), the khong_guan engine.
// ONE long sketchbook page with a red timeline thread down its left edge (1993 -> 2009 -> 2012 -> 2025 -> 2026);
// the camera glides panel to panel along the thread and cuts inside a panel on a word. The lonely "jomblo" from the
// hook comes back as the shopper at the end. No real logos: names are handwritten, phones/shops are generic drawings.
// Reels safe zone: small text inside screen x 35-1045, y 220-1470, out of the icon column (x > 945, y > 1160).
// Every beat anchored to T('word', n). Facts: script.json.sources.
import { W, H, clamp, lerp, ease, prog, hash, T, S, twos12, fbm1, paper, pen, pts, penBox, hatch, wash, dab, hand,
  handWidth, ring, arrow, figure, captionHand, startSketch, finishSketch } from '../../vendor/sketch.js';
import { track } from '../../vendor/toon.js';

let K = {};
const PH = 1750, PX = i => (i % 2 ? 40 : -40), PY = i => i * PH, THX = 78;
const KEYS = new Set(['jomblo', 'lidi', 'sendirisendiri', 'peluang', 'diskon', '27', 'sehari', 'harbolnas', '1212',
  'rp364triliun', 'rp40triliun', 'angka', 'jam', 'butuh', 'cantik']);
const GOLD = '#E9B23A', TAGRED = '#D7322A', ME = { shirt: S.teal, pants: S.violet, seed: 611, hair: '#3D2B22' };
function anchors() {
  const A = (w, n = 1) => T(w, n);
  K = { diskon1: A('diskon'), d1111a: A('1111'), awalnya: A('awalnya'), hari1: A('hari'), jomblo1: A('jomblo'),
    konon: A('konon'), tahun1: A('tahun'), y1993: A('1993'), mahasiswa: A('mahasiswa'), nanjing: A('nanjing'), bikin1: A('bikin'), jomblo2: A('jomblo', 2), d1111b: A('1111', 2),
    soalnya: A('soalnya'), angka1: A('angka'), satunya: A('satunya'), empat: A('empat'), batang: A('batang'), lidi: A('lidi'), berdiri: A('berdiri'), sendiri: A('sendirisendiri'),
    tahun2: A('tahun', 2), y2009: A('2009'), alibaba: A('alibaba'), peluang: A('peluang'),
    hari3: A('hari', 3), jomblo3: A('jomblo', 3), dijadiin: A('dijadiin'), diskon2: A('diskon', 2), yang1: A('yang'), ikut: A('ikut'), d27: A('27'), toko1: A('toko'),
    hasilnya: A('hasilnya'), sekitar: A('sekitar'), juta: A('50juta'), yuan: A('yuan'), dalam: A('dalam'), sehari: A('sehari'),
    tahun3: A('tahun', 3), y2012: A('2012'), toko2: A('toko', 2), online: A('online'), kita1: A('kita'), nggak: A('nggak'), kalah: A('kalah'), cyber: A('cyber'), monday: A('monday'), amerika: A('amerika'),
    lahirlah: A('lahirlah'), harbolnas1: A('harbolnas'), si: A('si'), d1212: A('1212'),
    tahun4: A('tahun', 4), lalu: A('lalu'), transaksinya: A('transaksinya'), rp364: A('rp364triliun'),
    desember: A('desember'), harbolnas2: A('harbolnas', 2), balik: A('balik'), sekarang: A('sekarang'), seminggu: A('seminggu'), penuh: A('penuh'), targetnya: A('targetnya'), rp40: A('rp40triliun'),
    padahal: A('padahal'), angka2: A('angka', 2), kembar: A('kembar'), cuma2: A('cuma', 2), angka3: A('angka', 3), yang2: A('yang', 2), buru: A('buruburu'), jam: A('jam'), jalan: A('jalan'), terus: A('terus'),
    jadi: A('jadi'), lo: A('lo'), checkout: A('checkout'), butuh: A('butuh'), atau: A('atau'), tanggalnya: A('tanggalnya'), cantik: A('cantik') };
  K.end = window.WORDS_DATA.duration;
  K.p = [0, K.konon, K.soalnya, K.tahun2, K.hasilnya, K.tahun3, K.tahun4, K.desember, K.padahal, K.jadi];
}
// ---------- camera: glide between panels along the thread, hard cuts on words inside a panel ----------
function shots() { const o = {
  0: [[K.hari1 - .05, 540, 900, 1.1, 'cut']],
  1: [[K.mahasiswa - .05, 600, 900, 1.06, 'cut'], [K.d1111b - .05, 420, 860, 1.12, 'cut']],
  2: [[K.lidi - .05, 540, 700, 1.1, 'cut'], [K.berdiri - .05, 540, 740, 1.0, 'cut']],
  3: [[K.hari3 - .05, 430, 760, 1.2, 'cut'], [K.yang1 - .05, 540, 900, 1.0, 'cut']],
  4: [[K.sehari - .05, 600, 860, 1.08, 'cut']],
  5: [[K.cyber - .05, 540, 700, 1.06, 'cut'], [K.lahirlah - .05, 540, 1000, 1.0, 'cut']],
  6: [[K.rp364 - .05, 540, 880, 1.1, 'cut']],
  7: [[K.seminggu - .05, 540, 760, 1.12, 'cut'], [K.targetnya - .05, 540, 900, 1.0, 'cut']],
  8: [[K.yang2 - .05, 540, 960, 1.0, 'cut']],
  9: [[K.butuh - .05, 540, 900, 1.04, 'cut']],
};
  for (let i = 0; i < 10; i++) { o[i] = o[i] ?? []; o[i].arr = [540, 860, 1.0]; o[i].end = 1.05; }
  o[0].arr = [540, 820, 1.04]; o[2].arr = [540, 700, 1.0]; o[8].arr = [540, 760, 1.04];
  return o; }
let CAMKEYS = null; const CUTIN = new Set([]);
function camKeys() {
  const keys = [], sh = shots(), put = (t, x, y, z, e) => keys.push({ t, x, y, z, e });
  K.p.forEach((t0, i) => { const ox = PX(i), oy = PY(i), x = ox + 540, y = oy + 950, last = keys.at(-1);
    const A = sh[i]?.arr, ax = A ? ox + A[0] : x, ay = A ? oy + A[1] + 50 : y, az = A ? A[2] : 1;
    if (CUTIN.has(i)) { const tc = Math.ceil((t0 - .05) * 30) / 30; put(tc - .002, last.x, last.y, last.z); put(tc, ax, ay, az); }
    else { put(Math.max(0, t0 - .42), last ? last.x : ax, last ? last.y : ay, last ? last.z : az); put(t0 + .05, ax, ay, az, ease.inOut); }
    let cur = { x: ax, y: ay, z: az };
    for (const [ts, lx, ly, z, mode] of sh[i] ?? []) {
      if (mode === 'cut') { const tc = Math.ceil(ts * 30) / 30; put(tc - .002, cur.x + 4, cur.y + 10, cur.z * 1.025, ease.inOut);
        cur = { x: ox + lx, y: oy + ly + 50, z }; put(tc, cur.x, cur.y, z); continue; }
      put(ts - .38, cur.x + 6, cur.y + 14, cur.z * 1.02, ease.inOut);
      cur = { x: ox + lx, y: oy + ly + 50, z }; put(ts, cur.x, cur.y, z, ease.inOut); }
    const nx = K.p[i + 1] ?? K.end + 1; put(CUTIN.has(i + 1) ? nx - .1 : nx - .42, cur.x + 6, cur.y + 16, cur.z * (sh[i]?.end ?? 1.03), ease.inOut); });
  return keys.sort((a, b) => a.t - b.t);
}
const HITS = () => [.1, K.jomblo1, K.d1111b, K.lidi, K.peluang, K.diskon2, K.d27, K.juta, K.d1212, K.rp364, K.rp40, K.angka3, K.jam, K.cantik];
const ZG = .92, DYG = 30;   // Reels safe zone: everything a bit smaller and higher
function camAt(t) { CAMKEYS = CAMKEYS || camKeys(); const c = track(CAMKEYS, t); c.z *= ZG; c.y += DYG; c.r = Math.sin(t * .7) * .006;
  for (const h of HITS()) { const u = t - h; if (u < 0 || u > .35) continue; const a = Math.exp(-u * 13);
    c.x += 14 * a * Math.sin(u * 95); c.y += 9 * a * Math.cos(u * 80); c.z *= 1 + .025 * a; c.r += .012 * a * Math.sin(u * 60); }
  return c; }
const cam = (g, c) => { g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y); };
const on = (t, i) => t > K.p[i] - 1.2 && t < (K.p[i + 1] ?? 99) + .8;
const kd = (t, t0, d = .7) => prog(t, t0, t0 + d, ease.lin);
const pop = (t, t0, d = .2) => { if (t < t0) return 0; const u = t - t0; return u < d ? lerp(.55, 1.1, ease.out(u / d)) : 1 + .1 * Math.exp(-(u - d) * 12) * Math.cos((u - d) * 30); };
const fill = (g, poly, col) => { g.save(); g.fillStyle = col; g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore(); };
const tag = (g, txt, x, y, o = {}) => hand(g, txt, x, y, o.size ?? 38, { col: 'rgba(51,36,26,.72)', w: 700, align: o.align ?? 'left', k: o.k ?? 1 });
const zoomAt = (g, x, y, z, fn) => { if (z <= 0) return; g.save(); g.translate(x, y); g.scale(z, z); fn(); g.restore(); };
const swing = (t, t0, a = .16) => t < t0 ? 0 : a * Math.exp(-(t - t0) * 2.6) * Math.sin((t - t0) * 7.5);

// ---------- props ----------
function yearChip(g, t, x, y, txt, t0) {   // a cream chip on the thread with the year in red
  const z = pop(t, t0 - .08, .18); zoomAt(g, x, y, z, () => {
    const w = handWidth(g, txt, 70) + 56, R = [[-20, -46], [w - 20, -50], [w - 14, 44], [-24, 48]];
    wash(g, { poly: R.map(([a, b]) => [a + 7, b + 9]) }, S.ink, { a: .14, seed: 801, off: 0, rim: 0 }); fill(g, R, '#FFFCF3');
    pen(g, [...R, R[0]], { seed: 802 + x, lw: 2.6, gap: false, over: 2 }); dab(g, 0, 0, 11, S.red, { a: .9, seed: 803 });
    hand(g, txt, 22, 0, 70, { col: S.red, rot: 0 }); }); }
// a hanging price tag, notched on the left, swinging on its string from (x, y - h*.9); txt in cream
function priceTag(g, t, x, y, w, h, txt, o = {}) {
  const z = o.z ?? 1; if (z <= 0) return; const r = swing(t, o.t0 ?? 0, o.amp ?? .16);
  g.save(); g.translate(x, y - h * .95); g.rotate(r); g.translate(0, h * .95); g.scale(z, z);
  pen(g, [[-w * .5 + 34, -h * .02], [0, -h * .95]], { seed: 811, lw: 2.4, gap: false, col: 'rgba(51,36,26,.7)' });
  const P = [[-w / 2 + h * .32, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2 + h * .32, h / 2], [-w / 2, 0]];
  wash(g, { poly: P.map(([a, b]) => [a + 12, b + 16]) }, S.ink, { a: .16, seed: 812, off: 0, rim: 0 }); fill(g, P, S.paper);
  wash(g, { poly: P }, o.col ?? TAGRED, { a: .82, seed: 813, off: 0 }); pen(g, [...P, P[0]], { seed: 814, lw: 3.4, gap: false, over: 2 });
  fill(g, pts.ell(-w / 2 + h * .26, 0, 16, 16, 0, Math.PI * 2, 16), S.paper); pen(g, pts.ell(-w / 2 + h * .26, 0, 16, 16, 0, Math.PI * 2, 16), { seed: 815, lw: 2.2, gap: false, over: 0 });
  if (o.draw) o.draw(g, w, h); else if (txt) hand(g, txt, h * .14, 4, h * .62, { align: 'center', col: S.cream, rot: 0 });
  g.restore();
}
function stamp(g, t, x, y, txt, t0, o = {}) {   // a red rubber stamp: slams down from 1.6x, ink a little patchy
  if (t < t0) return; const u = t - t0, z = u < .1 ? lerp(1.7, .96, ease.in(u / .1)) : 1 + .04 * Math.exp(-(u - .1) * 14) * Math.cos((u - .1) * 40);
  const size = o.size ?? 90, w = handWidth(g, txt, size, { font: '"Courier Prime"', w: 700 }) + size * .7, h = size * 1.35;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.12); g.scale(z, z); g.globalAlpha = u < .1 ? .5 : .9;
  for (const [s, lw] of [[1, 6], [.9, 3]]) { g.strokeStyle = o.col ?? S.red; g.lineWidth = lw; g.beginPath(); g.rect(-w * s / 2, -h * s / 2, w * s, h * s); g.stroke(); }
  hand(g, txt, 0, 4, size, { align: 'center', col: o.col ?? S.red, rot: 0, font: '"Courier Prime"' });
  g.fillStyle = S.paper; g.globalAlpha = .55; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc((hash(i + x) - .5) * w * .9, (hash(i * 3 + y) - .5) * h * .9, 2 + hash(i * 7) * 4, 0, Math.PI * 2); g.fill(); }
  g.restore();
}
function calPage(g, t, x, y, w, top, big, o = {}) {   // tear-off calendar page, centre (x, y)
  const z = o.z ?? 1; if (z <= 0) return; const h = w * 1.18;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -.04); g.scale(z, z);
  const R = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  wash(g, { poly: R.map(([a, b]) => [a + 12, b + 16]) }, S.ink, { a: .15, seed: 821, off: 0, rim: 0 }); fill(g, R, '#FFFCF3');
  const band = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, -h / 2 + h * .24], [-w / 2, -h / 2 + h * .24]];
  wash(g, { poly: band }, S.red, { a: .85, seed: 822, off: 0 }); hand(g, top, 0, -h / 2 + h * .12, h * .13, { align: 'center', col: S.cream, rot: 0 });
  for (let i = 0; i < 5; i++) pen(g, pts.ell(-w * .32 + i * w * .16, -h / 2, 7, 10, 0, Math.PI * 2, 10), { seed: 823 + i, lw: 2, gap: false, over: 0 });
  pen(g, [...R, R[0]], { seed: 828, lw: 3, gap: false, over: 2 });
  hand(g, big, 0, h * .12, o.bigSize ?? h * .42, { align: 'center', col: S.ink, rot: 0 });
  if (o.sub) hand(g, o.sub, 0, h * .38, h * .1, { align: 'center', col: S.red, rot: 0 });
  if (o.draw) o.draw(g, w, h);
  g.restore();
}
function brokenHeart(g, x, y, r, seed, k = 1) {
  if (k <= 0) return; const P = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  wash(g, { poly: P }, S.red, { a: .6 * k, seed, off: 0 }); pen(g, P, { seed: seed + 1, lw: 3, col: S.red, over: 0, gap: false, k });
  pen(g, [[x - 4, y - r * .6], [x + 8, y - r * .2], [x - 6, y + r * .1], [x + 6, y + r * .5], [x, y + r * .9]], { seed: seed + 2, lw: 4, col: S.cream, over: 0, gap: false, k });
}
function cloud(g, t, x, y, r, seed, rain = true) {
  const P = []; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2; P.push([x + Math.cos(a) * r * (1 + .18 * Math.sin(a * 5)), y + Math.sin(a) * r * .55 * (1 + .18 * Math.sin(a * 5))]); }
  fill(g, P, S.cream); wash(g, { poly: P }, '#9AA3B5', { a: .5, seed, off: 0 }); pen(g, P, { seed: seed + 1, lw: 2.6, gap: false, over: 0 });
  if (rain) { const tb = twos12(t); for (let i = 0; i < 5; i++) { const rx = x - r * .6 + i * r * .3, ry = y + r * .55 + ((tb * 140 + i * 37) % 70);
    pen(g, [[rx, ry], [rx - 6, ry + 22]], { seed: seed + 5 + i, lw: 2.6, col: S.sky, gap: false, over: 0, wob: 0 }); } }
}
function dorm(g, x, y, w, h, k, seed) {   // bottom centre (x, y); draws on with k
  if (k <= 0) return; const x0 = x - w / 2, y0 = y - h;
  wash(g, { poly: [[x0, y0], [x0 + w, y0], [x0 + w, y], [x0, y]] }, S.sand, { a: .45 * clamp(k * 2 - 1), seed, off: 0 });
  pen(g, [[x0, y], [x0, y0], [x0 + w, y0], [x0 + w, y]], { seed: seed + 1, lw: 3.4, k: clamp(k * 1.5) });
  pen(g, [[x0 - 30, y0 + 4], [x, y0 - h * .22], [x0 + w + 30, y0 + 4]], { seed: seed + 2, lw: 3.4, k: clamp(k * 1.5 - .3) });
  wash(g, { poly: [[x0 - 30, y0 + 4], [x, y0 - h * .22], [x0 + w + 30, y0 + 4]] }, S.red, { a: .5 * clamp(k * 2 - 1), seed: seed + 3, off: 0 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const kk = clamp(k * 3 - 1 - (r * 4 + c) * .08); if (kk <= 0) continue;
    const wx = x0 + w * (.12 + c * .21), wy = y0 + h * (.12 + r * .22); fill(g, [[wx, wy], [wx + w * .13, wy], [wx + w * .13, wy + h * .14], [wx, wy + h * .14]], (r + c) % 3 ? '#CFE3F2' : '#FBE7A1');
    penBox(g, wx, wy, w * .13, h * .14, { seed: seed + 10 + r * 4 + c, lw: 2 }); }
  const dx = x - w * .08; pen(g, [[dx, y], [dx, y - h * .2], [dx + w * .16, y - h * .2], [dx + w * .16, y]], { seed: seed + 30, lw: 3, k: clamp(k * 2 - 1) });
}
function stall(g, x, y, s, seed, k = 1) {   // a tiny shop: striped awning + counter; bottom centre (x, y)
  if (k <= 0) return; g.save(); g.translate(x, y - 40 * s * (1 - ease.out(k))); const w = 70 * s, h = 64 * s;
  fill(g, [[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]], S.cream); penBox(g, -w / 2, -h, w, h, { seed, lw: 2 });
  for (let i = 0; i < 4; i++) { const ax = -w / 2 - 6 * s + i * (w + 12 * s) / 4, P = [[ax, -h], [ax + (w + 12 * s) / 4, -h], [ax + (w + 12 * s) / 4, -h - 22 * s], [ax, -h - 22 * s]];
    if (i % 2 === 0) wash(g, { poly: P }, S.red, { a: .8, seed: seed + i, off: 0, rim: 0 }); }
  pen(g, [[-w / 2 - 6 * s, -h - 22 * s], [w / 2 + 6 * s, -h - 22 * s], [w / 2 + 6 * s, -h], [-w / 2 - 6 * s, -h], [-w / 2 - 6 * s, -h - 22 * s]], { seed: seed + 5, lw: 2, gap: false, over: 0 });
  wash(g, { poly: [[-w * .3, -h * .55], [w * .3, -h * .55], [w * .3, -h * .1], [-w * .3, -h * .1]] }, hash(seed) > .5 ? S.ochre : S.leaf, { a: .6, seed: seed + 6, off: 0 });
  g.restore();
}
function coin(g, x, y, r, seed) { fill(g, pts.ell(x, y, r, r * .34, 0, Math.PI * 2, 20), S.cream); wash(g, { ell: [x, y, r, r * .34] }, GOLD, { a: .9, seed, off: 0 });
  pen(g, pts.ell(x, y, r, r * .34, 0, Math.PI * 2, 20), { seed: seed + 1, lw: 2, gap: false, over: 0 }); }
function coinStack(g, x, y, n, r, seed) { for (let i = 0; i < n; i++) coin(g, x + (hash(seed + i) - .5) * 6, y - i * r * .26, r, seed + i * 3); }
function clock(g, t, x, y, r, o = {}) {
  const z = o.z ?? 1; if (z <= 0) return; g.save(); g.translate(x, y); g.scale(z, z);
  fill(g, pts.ell(0, 0, r, r, 0, Math.PI * 2, 40), '#FFFCF3'); wash(g, { ell: [0, 0, r, r] }, o.col ?? S.sand, { a: .3, seed: 841, off: 0 });
  pen(g, pts.ell(0, 0, r, r, 0, Math.PI * 2, 40), { seed: 842, lw: 4, gap: false, over: 2 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; pen(g, [[Math.cos(a) * r * .82, Math.sin(a) * r * .82], [Math.cos(a) * r * .92, Math.sin(a) * r * .92]], { seed: 843 + i, lw: 3, gap: false, over: 0, wob: 0 }); }
  const am = o.min ?? 0, ah = o.hr ?? 0;
  pen(g, [[0, 0], [Math.sin(ah) * r * .5, -Math.cos(ah) * r * .5]], { seed: 860, lw: 7, gap: false, over: 0, wob: 0 });
  pen(g, [[0, 0], [Math.sin(am) * r * .78, -Math.cos(am) * r * .78]], { seed: 861, lw: 4, gap: false, over: 0, wob: 0, col: S.red });
  dab(g, 0, 0, 9, S.ink, { a: .9, seed: 862 });
  if (o.label) hand(g, o.label, 0, r * .42, r * .28, { align: 'center', col: S.red, rot: 0 });
  g.restore(); }
function phone(g, x, y, w, h, o = {}) {   // centre (x, y)
  const z = o.z ?? 1; if (z <= 0) return; g.save(); g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(z, z);
  const R = (a, b, c, d) => { const P = []; for (let i = 0; i < 4; i++) { const cx = i % 3 ? c - 30 : a + 30, cy = i < 2 ? b + 30 : d - 30, s0 = [Math.PI, -Math.PI / 2, 0, Math.PI / 2][i];
    for (let j = 0; j <= 6; j++) { const an = s0 + j / 6 * Math.PI / 2; P.push([cx + Math.cos(an) * 30, cy + Math.sin(an) * 30]); } } return P; };
  const B = R(-w / 2, -h / 2, w / 2, h / 2); wash(g, { poly: B.map(([a, b]) => [a + 12, b + 16]) }, S.ink, { a: .16, seed: 871, off: 0, rim: 0 });
  fill(g, B, '#3B3530'); pen(g, [...B, B[0]], { seed: 872, lw: 3.4, gap: false, over: 2 });
  const sw = w - 36, sh = h - 70; fill(g, [[-sw / 2, -sh / 2], [sw / 2, -sh / 2], [sw / 2, sh / 2], [-sw / 2, sh / 2]], '#FFFCF3');
  if (o.draw) { g.save(); g.beginPath(); g.rect(-sw / 2, -sh / 2, sw, sh); g.clip(); o.draw(g, sw, sh); g.restore(); }
  g.restore(); }
function cart(g, x, y, s, seed, o = {}) {   // bottom of wheels at y; handle on the left
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  const B = [[-60, -150], [90, -150], [70, -60], [-40, -60]];
  if (o.items) { for (const [ix, iy, c] of [[-20, -170, S.ochre], [25, -180, S.leaf], [60, -165, S.rose]]) wash(g, { ell: [ix, iy, 30, 26] }, c, { a: .7, seed: seed + ix, off: 0 }); }
  wash(g, { poly: B }, S.sky, { a: .25, seed, off: 0 }); pen(g, [[-110, -190], [-80, -190], [-60, -150], ...B.slice(1), [-40, -60], [-50, -30], [70, -30]], { seed: seed + 1, lw: 4, gap: false, over: 0 });
  for (const gx of [-30, 0, 30, 60]) pen(g, [[gx, -150], [gx - 4, -60]], { seed: seed + 2 + gx, lw: 2, gap: false, over: 0, col: 'rgba(51,36,26,.6)' });
  for (const wx of [-30, 55]) { pen(g, pts.ell(wx, -14, 14, 14, 0, Math.PI * 2, 14), { seed: seed + 9 + wx, lw: 3, gap: false, over: 0 }); }
  g.restore(); }
function receipt(g, t, x, yTop, w, len, rows, o = {}) {   // a till receipt unrolling downward from a slot at yTop
  if (len <= 0) return; const yb = yTop + len, P = [[x - w / 2, yTop], [x + w / 2, yTop]];
  for (let i = 0; i <= 14; i++) P.push([x + w / 2 - i * w / 14, yb + (i % 2 ? 14 : 0)]);
  wash(g, { poly: P.map(([a, b]) => [a + 10, b + 12]) }, S.ink, { a: .12, seed: 881, off: 0, rim: 0 }); fill(g, P, '#FFFEF8');
  pen(g, [...P, P[0]], { seed: 882, lw: 2.4, gap: false, over: 0, col: 'rgba(51,36,26,.7)' });
  g.save(); g.beginPath(); g.rect(x - w / 2, yTop, w, len); g.clip();
  rows.forEach((r, i) => { const ry = yTop + 60 + i * 64; if (ry > yb - 30) return;
    if (r === '-') { g.save(); g.setLineDash([8, 8]); g.strokeStyle = 'rgba(51,36,26,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 2 + 24, ry); g.lineTo(x + w / 2 - 24, ry); g.stroke(); g.restore(); return; }
    const [a, b] = r; hand(g, a, x - w / 2 + 28, ry, 40, { font: '"Courier Prime"', col: 'rgba(51,36,26,.8)', rot: 0 }); if (b) hand(g, b, x + w / 2 - 28, ry, 40, { font: '"Courier Prime"', col: 'rgba(51,36,26,.8)', align: 'right', rot: 0 }); });
  g.restore();
  const sx = [x - w / 2 - 40, x + w / 2 + 40]; fill(g, [[sx[0], yTop - 34], [sx[1], yTop - 34], [sx[1], yTop + 4], [sx[0], yTop + 4]], '#5B4F46'); pen(g, [[sx[0], yTop + 4], [sx[1], yTop + 4]], { seed: 883, lw: 4, gap: false, over: 0 });
}
function banner(g, t, x, y, w, txt, k) {   // a ribbon banner unrolling from the centre
  if (k <= 0) return; const ww = w * ease.out(k), h = 130;
  const L = [[x - ww / 2 - 60, y - h * .3], [x - ww / 2, y - h * .3], [x - ww / 2, y + h * .5], [x - ww / 2 - 60, y + h * .5], [x - ww / 2 - 30, y + h * .1]];
  const Rr = L.map(([a, b]) => [2 * x - a, b]);
  for (const P of [L, Rr]) { fill(g, P, S.paper); wash(g, { poly: P }, '#A8231D', { a: .85, seed: 891, off: 0 }); pen(g, [...P, P[0]], { seed: 892, lw: 2.6, gap: false, over: 0 }); }
  const M = [[x - ww / 2, y - h / 2], [x + ww / 2, y - h / 2], [x + ww / 2, y + h / 2 - 20], [x - ww / 2, y + h / 2 - 20]];
  fill(g, M, S.paper); wash(g, { poly: M }, S.red, { a: .9, seed: 893, off: 0 }); pen(g, [...M, M[0]], { seed: 894, lw: 3, gap: false, over: 0 });
  g.save(); g.beginPath(); g.rect(x - ww / 2, y - h, ww, h * 2); g.clip(); hand(g, txt, x, y - 10, 96, { align: 'center', col: S.cream, rot: 0 }); g.restore();
}
const sparkle = (g, x, y, r, k, seed) => { if (k <= 0) return; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .3; pen(g, [[x + Math.cos(a) * r * .3 * k, y + Math.sin(a) * r * .3 * k], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], { seed: seed + i, lw: 5, col: GOLD, gap: false, over: 0, wob: 0 }); } };
const lidi = (g, x, y0, y1, seed, k = 1) => { if (k <= 0) return; wash(g, { poly: [[x - 7, y0], [x + 7, y0 + 4], [x + 9, y1], [x - 5, y1]] }, '#B98A4A', { a: .8, seed, off: 0 });
  pen(g, [[x - 6, y0], [x - 4, y1]], { seed: seed + 1, lw: 3, k, gap: false }); pen(g, [[x + 7, y0 + 4], [x + 9, y1]], { seed: seed + 2, lw: 3, k, gap: false }); };

// ---------- panel 0: the hook ----------
function P0(g, t) {
  hand(g, 'Diskon', 540, 270, 120, { k: kd(t, -.5, .35), align: 'center' });
  priceTag(g, t, 560, 530, 640, 270, '11.11', { t0: 0, amp: .2 });
  stamp(g, t, 580, 790, 'HARI JOMBLO', K.hari1 - .02, { size: 88, rot: -.1 });
  const kf = kd(t, -.6, .5);
  figure(g, t, { x: 310, y: 1330, s: .72, dir: 1, ...ME, expr: t > K.jomblo1 - .1 ? 'frown' : 'calm', k: kf, col: kd(t, -.3, .4), hl: { x: -40, y: -200 }, hr: { x: 40, y: -200 } });
  if (t > K.hari1) cloud(g, t, 310, 905 + 20 * (1 - ease.out(kd(t, K.hari1, .3))), 105, 851);
  brokenHeart(g, 770, 1050, 92 * pop(t, K.jomblo1 - .02, .2), 855, kd(t, K.jomblo1 - .02, .25));
  if (t > K.jomblo1) hand(g, '...sendiri', 770, 1230, 60, { k: kd(t, K.jomblo1 + .15, .3), align: 'center', col: '#6B5D50' });
}
// ---------- panel 1: Nanjing, 1993 (konon) ----------
function P1(g, t) {
  yearChip(g, t, THX + 34, 300, '1993', K.tahun1);
  tag(g, 'konon: cerita populer, belum terbukti', 150, 385, { size: 42, k: kd(t, K.konon, .5) });
  dorm(g, 700, 1000, 420, 410, kd(t, K.konon - .1, 1.2), 901);
  hand(g, 'Univ. Nanjing', 700, 480, 62, { k: kd(t, K.nanjing - .1, .4), align: 'center' });
  hand(g, 'China', 700, 540, 40, { k: kd(t, K.nanjing + .1, .3), align: 'center', col: '#6B5D50' });
  [[480, S.ochre], [600, S.rose], [720, S.leaf], [840, S.sky]].forEach(([x, c], i) => { const t0 = K.mahasiswa - .15 + i * .1;
    if (t > t0) figure(g, t, { x, y: 1320, s: .5, dir: i < 2 ? 1 : -1, seed: 920 + i * 10, shirt: c, expr: 'calm', k: kd(t, t0, .4), col: kd(t, t0 + .1, .3) }); });
  calPage(g, t, 270, 820, 250, 'NOVEMBER', '11', { z: pop(t, K.d1111b - .08, .2), rot: -.06, sub: 'hari jomblo', draw: (g, w, h) => { if (t > K.jomblo2) brokenHeart(g, w * .36, h * .3, 30, 931, kd(t, K.jomblo2, .25)); } });
  if (t > K.bikin1) arrow(g, [380, 640], [500, 560], { k: kd(t, K.bikin1, .3), col: S.red, seed: 935, bend: -30, lw: 5 });
}
// ---------- panel 2: 1111 -> four sticks -> four lonely people ----------
function P2(g, t) {
  const xs = [250, 420, 660, 830], toStick = kd(t, K.lidi - .1, .3), spread = ease.inOut(kd(t, K.sendiri - .05, .6));
  const dig = 1 - toStick;
  if (dig > 0) { g.save(); g.globalAlpha = dig; xs.forEach((x, i) => hand(g, '1', x, 600, 430, { k: kd(t, K.soalnya + i * .08, .25), align: 'center' }));
    dab(g, 540, 760, 16, S.ink, { a: .9 * kd(t, K.soalnya + .2, .1), seed: 941 }); g.restore(); }
  xs.forEach((x0, i) => { const x = lerp(x0, [150, 400, 680, 930][i], spread), lean = (i - 1.5) * .05 * spread; if (toStick <= 0) return;
    g.save(); g.translate(x, 840); g.rotate(lean); g.translate(-x, -840);
    lidi(g, x, 420 + 30 * (1 - toStick), 840, 950 + i * 5, toStick);
    const hk = kd(t, K.berdiri - .05 + i * .07, .2);
    if (hk > 0) { fill(g, pts.ell(x + 1, 380, 40 * hk, 44 * hk, 0, Math.PI * 2, 20), S.cream); dab(g, x + 1, 380, 38 * hk, S.skin, { a: .6, seed: 960 + i });
      pen(g, pts.ell(x + 1, 380, 40 * hk, 44 * hk, 0, Math.PI * 2, 20), { seed: 965 + i, lw: 3, gap: false, over: 0 });
      for (const ex of [-12, 12]) dab(g, x + ex, 376, 4, S.ink, { a: .9 * hk, seed: 970 + i + ex });
      pen(g, [[x - 10, 402], [x + 12, 400]], { seed: 975 + i, lw: 2.4, gap: false, over: 0, k: hk }); }
    g.restore();
  });
  pen(g, [[90, 846], [990, 842]], { seed: 980, lw: 2.4, col: S.inkSoft, k: kd(t, K.soalnya, .5) });
  hand(g, 'empat batang lidi', 540, 1010, 80, { k: kd(t, K.empat - .05, .5), align: 'center' });
  hand(g, 'berdiri sendiri-sendiri', 540, 1150, 80, { k: kd(t, K.berdiri - .05, .6), align: 'center', col: S.red });
}
// ---------- panel 3: 2009, Alibaba sees a chance; jomblo day -> diskon day; 27 shops ----------
function P3(g, t) {
  yearChip(g, t, THX + 34, 300, '2009', K.tahun2);
  hand(g, 'Alibaba', 560, 300, 96, { k: kd(t, K.alibaba - .05, .35), align: 'center' });
  tag(g, '(marketplace raksasa China)', 560, 370, { size: 36, align: 'center', k: kd(t, K.alibaba + .2, .4) });
  const pl = t > K.peluang - .05;
  calPage(g, t, 360, 640, 270, 'NOVEMBER', '11', { z: pop(t, K.tahun2 + .1, .2), rot: -.05, sub: t > K.diskon2 ? '' : 'hari jomblo',
    draw: (g, w, h) => { if (t > K.jomblo3 - .05 && t < K.diskon2 + .4) { const k = kd(t, K.jomblo3, .25); pen(g, [[-w * .4, h * .36], [w * .4, h * .4]], { seed: 991, lw: 7, col: S.red, gap: false, over: 0, k }); } } });
  if (pl) ring(g, 360, 650, 190, 200, { k: kd(t, K.peluang - .05, .35), seed: 992, lw: 7 });
  sparkle(g, 560, 470, 44, kd(t, K.peluang, .2), 993); sparkle(g, 180, 820, 34, kd(t, K.peluang + .08, .2), 995);
  figure(g, t, { x: 790, y: 1000, s: .7, dir: -1, seed: 1001, shirt: '#E6E0D6', coat: '#3F4A6B', glasses: true, expr: pl ? 'smile' : 'calm', k: kd(t, K.tahun2, .5), col: kd(t, K.tahun2 + .1, .4),
    hl: { x: -64, y: -212 }, hr: pl ? { x: 150, y: -470 } : { x: 50, y: -330 } });
  stamp(g, t, 380, 790, 'DISKON', K.diskon2 - .02, { size: 80, rot: -.12 });
  // 27 shops pop in a 9 x 3 grid
  const kk = prog(t, K.d27 - .35, K.d27 + .45, ease.lin);
  for (let i = 0; i < 27; i++) { const r = Math.floor(i / 9), c = i % 9, k = clamp(kk * 27 - i); if (k <= 0) continue;
    stall(g, 140 + c * 92 + (r % 2) * 28, 1150 + r * 95, .9, 1010 + i * 3, k); }
  const z = pop(t, K.d27 - .05, .2); zoomAt(g, 540, 990, z, () => hand(g, 'cuma 27 toko', 0, 0, 96, { align: 'center', col: S.red }));
}
// ---------- panel 4: ~50 juta yuan in a day ----------
function P4(g, t) {
  hand(g, 'Hasilnya?', 540, 290, 100, { k: kd(t, K.hasilnya - .05, .35), align: 'center' });
  const g0 = prog(t, K.sekitar - .2, K.yuan + .2, ease.out);
  [[260, 14], [400, 22], [540, 30], [680, 22], [820, 14]].forEach(([x, n], i) => coinStack(g, x, 1280, Math.round(n * g0), 56, 1101 + i * 40));
  for (let i = 0; i < 6; i++) { const ft = K.sekitar + i * .17, u = t - ft; if (u < 0 || u > .5) continue; coin(g, 300 + i * 95, lerp(480, 1100, Math.min(1, u * u * 8)), 50, 1200 + i * 3); }
  const z = pop(t, K.juta - .04, .22); zoomAt(g, 540, 560, z, () => { hand(g, '¥50 juta', 0, 0, 170, { align: 'center', col: S.red }); hand(g, 'sekitar', -230, -110, 52, { align: 'center', col: '#6B5D50' }); });
  if (z > 0) tag(g, '(nilai barang terjual, Singles Day 2009)', 540, 700, { size: 38, align: 'center' });
  const zc = pop(t, K.dalam - .05, .2), sp = prog(t, K.sehari - .1, K.sehari + .5, ease.inOut) * Math.PI * 2;
  clock(g, t, 860, 860, 100, { z: zc, min: sp * 12, hr: sp, label: '1 hari' });
  tag(g, 'sumber: CNN Indonesia (via Fortune), 2018', 110, 1335, { size: 34, k: kd(t, K.juta + .3, .3) });
}
// ---------- panel 5: 2012, Indonesia doesn't want to lose to Cyber Monday; Harbolnas, 12.12 ----------
function P5(g, t) {
  yearChip(g, t, THX + 34, 300, '2012', K.tahun3);
  phone(g, 760, 600, 250, 430, { z: pop(t, K.y2012 + .25, .2), rot: .05, draw: (g, w, h) => { hand(g, 'toko online', 0, -h * .36, 34, { align: 'center', rot: 0 }); cart(g, 0, h * .18, .7, 1301, { items: true }); } });
  hand(g, 'Indonesia', 760, 340, 60, { k: kd(t, K.y2012 + .3, .4), align: 'center', col: S.red });
  hand(g, 'toko online kita', 760, 880, 56, { k: kd(t, K.kita1 - .1, .35), align: 'center' });
  const kc = pop(t, K.cyber - .06, .2); zoomAt(g, 300, 600, kc, () => {
    const B = [[-110, -90], [110, -90], [130, 150], [-130, 150]]; fill(g, B, '#FFFCF3'); wash(g, { poly: B }, S.sky, { a: .5, seed: 1311, off: 0 }); pen(g, [...B, B[0]], { seed: 1312, lw: 3, gap: false, over: 2 });
    pen(g, pts.ell(0, -90, 50, 50, Math.PI, Math.PI * 2, 16), { seed: 1313, lw: 4, gap: false, over: 0 });
    hand(g, 'CYBER', 0, 0, 56, { align: 'center', rot: 0 }); hand(g, 'MONDAY', 0, 70, 56, { align: 'center', rot: 0 }); });
  hand(g, 'Amerika', 300, 845, 52, { k: kd(t, K.amerika - .05, .3), align: 'center', col: '#6B5D50' });
  if (t > K.nggak - .1) { const z = pop(t, K.kalah - .05, .18); zoomAt(g, 540, 720, z, () => hand(g, 'vs', 0, 0, 90, { align: 'center', col: S.red })); }
  banner(g, t, 540, 1020, 780, 'HARBOLNAS', kd(t, K.lahirlah - .05, .5));
  tag(g, 'Hari Belanja Online Nasional', 540, 1120, { size: 40, align: 'center', k: kd(t, K.harbolnas1 + .2, .4) });
  priceTag(g, t, 560, 1235, 340, 130, '12.12', { z: pop(t, K.d1212 - .06, .2), t0: K.d1212 - .06, amp: .22 });
  tag(g, 'inspirasinya Cyber Monday (ketua Harbolnas 2015, via CNN Indonesia)', 100, 1350, { size: 32, k: kd(t, K.lahirlah + .4, .4) });
}
// ---------- panel 6: last year, Rp36,4 T on one long receipt ----------
function P6(g, t) {
  yearChip(g, t, THX + 34, 300, '2025', K.tahun4);
  hand(g, 'Harbolnas 2025', 600, 300, 70, { k: kd(t, K.tahun4 + .1, .4), align: 'center' });
  tag(g, '10-16 Desember, 7 hari', 600, 360, { size: 38, align: 'center', k: kd(t, K.lalu, .4) });
  const len = prog(t, K.tahun4 + .1, K.rp364 + .05, ease.out) * 820;
  const rows = [['diskon', 'x1'], ['ongkir', 'x1'], ['voucher', 'x2'], ['flash sale', 'x3'], ['diskon', 'x5'], ['cashback', 'x8'], ['live', 'x13'], '-', ['', ''], ['', '']];
  receipt(g, t, 540, 430, 460, len, rows);
  if (t > K.rp364 - .05) { const z = pop(t, K.rp364 - .05, .2); zoomAt(g, 540, 1060, z, () => { hand(g, 'TOTAL', -170, -70, 48, { font: '"Courier Prime"', rot: 0 }); hand(g, 'Rp36,4 T', 0, 10, 120, { align: 'center', col: S.red, rot: 0 }); }); }
  if (t > K.rp364 + .1) ring(g, 540, 1075, 270, 90, { k: kd(t, K.rp364 + .1, .35), seed: 1401, lw: 6 });
  tag(g, '(ilustrasi struk; angka: Kemendag via CNBC Indonesia, 5/1/2026)', 540, 1300, { size: 32, align: 'center', k: kd(t, K.rp364 + .3, .3) });
}
// ---------- panel 7: December 2026, a full week, target Rp40 T ----------
function P7(g, t) {
  yearChip(g, t, THX + 34, 300, '2026', K.desember);
  hand(g, 'Desember 2026', 600, 300, 76, { k: kd(t, K.desember, .4), align: 'center' });
  const x0 = 170, y0 = 420, cw = 110, chh = 88, days = ['S', 'S', 'R', 'K', 'J', 'S', 'M'], k = kd(t, K.desember + .05, .6);
  days.forEach((d, i) => hand(g, d, x0 + i * cw + cw / 2, y0, 40, { align: 'center', col: i === 6 ? S.red : '#6B5D50', k }));
  const hk = kd(t, K.seminggu - .05, .5);
  for (let dd = 1; dd <= 31; dd++) { const idx = dd, c = idx % 7, r = Math.floor(idx / 7), cx = x0 + c * cw + cw / 2, cy = y0 + 80 + r * chh;   // 1 Dec 2026 = Tuesday (col 1)
    if (dd >= 10 && dd <= 16) { const hh = clamp(hk * 7 - (dd - 10)); if (hh > 0) wash(g, { poly: [[cx - cw / 2 + 4, cy - 36], [cx - cw / 2 + 4 + (cw - 8) * hh, cy - 36], [cx - cw / 2 + 4 + (cw - 8) * hh, cy + 36], [cx - cw / 2 + 4, cy + 36]] }, S.sachet, { a: .75, seed: 1500 + dd, off: 0 }); }
    hand(g, String(dd), cx, cy, 44, { align: 'center', k: clamp(k * 2 - dd / 31), col: dd === 12 ? S.red : S.ink, rot: 0 }); }
  if (t > K.seminggu) { const c12 = 12 % 7, r12 = Math.floor(12 / 7); ring(g, x0 + c12 * cw + cw / 2, y0 + 80 + r12 * chh, 46, 40, { k: kd(t, K.seminggu + .3, .3), seed: 1540, lw: 5 }); }
  { const z = pop(t, K.penuh - .05, .2); zoomAt(g, 860, 870, z, () => hand(g, '7 hari!', 0, 0, 80, { align: 'center', col: S.red })); }
  { const z = pop(t, K.rp40 - .04, .22); zoomAt(g, 540, 1080, z, () => { hand(g, 'target', -250, -60, 52, { align: 'center', col: '#6B5D50' }); hand(g, 'Rp40 T', 0, 10, 150, { align: 'center', col: S.red }); }); }
  tag(g, 'tahun lalu Rp36,4 T', 540, 1210, { size: 40, align: 'center', k: kd(t, K.rp40 + .3, .3) });
  tag(g, 'sumber: Kemendag via CNBC Indonesia, 27/8/2026', 110, 1310, { size: 32, k: kd(t, K.targetnya, .3) });
}
// ---------- panel 8: twin numbers are just numbers; the clock does the selling ----------
function P8(g, t) {
  const fall = i => { const t0 = K.cuma2 + i * .08; return t < t0 ? null : clamp(t - t0); };
  priceTag(g, t, 560, 520, 600, 250, '', { t0: K.padahal - .1, amp: .14, draw: (g, w, h) => { ['1', '2', '.', '1', '2'].forEach((d, i) => { if (fall(i) !== null) return; hand(g, d, -w * .2 + i * w * .14 + w * .1, 6, h * .62, { align: 'center', col: S.cream, rot: 0 }); }); } });
  ['1', '2', '.', '1', '2'].forEach((d, i) => { const u = fall(i); if (u === null) return; const x = 560 - 600 * .2 + i * 600 * .14 + 600 * .1, yy = Math.min(900, 526 + 1400 * u * u), rot = (hash(i) - .5) * 2 * clamp(u * 3);
    g.save(); g.translate(x + (hash(i + 5) - .5) * 120 * clamp(u * 2), yy); g.rotate(rot * .35); hand(g, d, 0, 0, 150, { align: 'center', col: S.ink, rot: 0 }); g.restore(); });
  pen(g, [[160, 970], [960, 966]], { seed: 1601, lw: 2.4, col: S.inkSoft, k: kd(t, K.padahal, .4) });
  { const z = pop(t, K.angka3 - .04, .2); zoomAt(g, 540, 300, z, () => hand(g, 'cuma angka.', 0, 0, 90, { align: 'center' })); }
  const ck = pop(t, K.jam - .06, .2), spin = Math.max(0, t - K.jam) * 9;
  clock(g, t, 790, 1110, 130, { z: ck, min: spin, hr: spin / 12 });
  if (t > K.yang2 - .1) { const run = prog(t, K.buru - .2, K.terus + .3, ease.lin), x = lerp(120, 470, run), tb = twos12(t), bob = Math.abs(Math.sin(tb * 18)) * 14;
    figure(g, t, { x, y: 1330 - bob, s: .62, dir: 1, ...ME, expr: 'shock', k: 1, col: 1, hl: { x: 150, y: -280 }, hr: { x: 150, y: -300 } });
    cart(g, x + 170, 1330, .9, 1611, { items: true });
    for (let i = 0; i < 3; i++) pen(g, [[x - 150 - i * 20, 1130 + i * 50], [x - 80 - i * 20, 1130 + i * 50]], { seed: 1620 + i + Math.floor(tb * 12), lw: 3, gap: false, over: 0, col: S.inkSoft }); }
}
// ---------- panel 9: checkout because you need it, or because the date is pretty? ----------
function P9(g, t) {
  const tb = twos12(t), fy = Math.sin(tb * 7) * 10;
  phone(g, 540, 700, 470, 800, { z: pop(t, K.jadi - .1, .2), draw: (g, w, h) => {
    wash(g, { poly: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, -h / 2 + 90], [-w / 2, -h / 2 + 90]] }, S.red, { a: .8, seed: 1701, off: 0 });
    hand(g, '12.12', 0, -h / 2 + 46, 56, { align: 'center', col: S.cream, rot: 0 });
    for (let i = 0; i < 3; i++) { const iy = -h / 2 + 170 + i * 120; wash(g, { poly: [[-w / 2 + 30, iy - 40], [-w / 2 + 110, iy - 40], [-w / 2 + 110, iy + 40], [-w / 2 + 30, iy + 40]] }, [S.ochre, S.leaf, S.rose][i], { a: .6, seed: 1702 + i, off: 0 });
      pen(g, [[-w / 2 + 140, iy - 14], [w / 2 - 40, iy - 14]], { seed: 1710 + i, lw: 4, gap: false, over: 0, col: 'rgba(51,36,26,.5)' }); pen(g, [[-w / 2 + 140, iy + 18], [w / 2 - 120, iy + 18]], { seed: 1715 + i, lw: 4, gap: false, over: 0, col: 'rgba(51,36,26,.3)' }); }
    const by = h / 2 - 110, press = t > K.cantik + .1 ? 1 : 0;
    fill(g, [[-w / 2 + 30, by - 50], [w / 2 - 30, by - 50], [w / 2 - 30, by + 50], [-w / 2 + 30, by + 50]], press ? '#A8231D' : S.red);
    hand(g, 'CHECKOUT', 0, by + 2, 58, { align: 'center', col: S.cream, rot: 0, font: '"Courier Prime"' }); } });
  { const press = t > K.cantik + .1, fx = 610, fyy = press ? 1000 : 1040 + fy;   // a finger hovering over the button
    if (t > K.checkout - .1) { g.save(); g.translate(fx, fyy); const P = [[-26, 0], [26, 0], [30, 220], [-30, 220]]; fill(g, P, S.skin); wash(g, { poly: P }, S.skin, { a: .8, seed: 1720, off: 0 }); pen(g, [...pts.ell(0, 0, 26, 30, Math.PI, Math.PI * 2, 12), [26, 220]], { seed: 1721, lw: 3, gap: false, over: 0 }); pen(g, [[-26, 0], [-30, 220]], { seed: 1722, lw: 3, gap: false, over: 0 }); g.restore(); } }
  { const z = pop(t, K.butuh - .05, .2); zoomAt(g, 250, 1245, z, () => priceTag(g, t, 0, 0, 320, 125, 'butuh?', { col: S.teal, t0: K.butuh, amp: .1 })); }
  { const z = pop(t, K.tanggalnya - .05, .2); zoomAt(g, 680, 1245, z, () => priceTag(g, t, 0, 0, 430, 125, 'tgl cantik?', { t0: K.tanggalnya, amp: .1 })); }
}
const PANELS = [P0, P1, P2, P3, P4, P5, P6, P7, P8, P9];

function thread(g) {   // the red timeline string down the left edge of the whole page
  const P = []; PANELS.forEach((_, i) => { P.push([PX(i) + THX, PY(i) - 870]); P.push([PX(i) + THX, PY(i) + 870]); });
  g.save(); g.setLineDash([22, 14]); g.strokeStyle = 'rgba(215,50,42,.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function scene(g, t) {
  const c = camAt(t);
  g.save(); cam(g, c);
  paper(g, -800, -800, 2700, PH * PANELS.length + 1600);
  thread(g);
  PANELS.forEach((P, i) => { if (!on(t, i)) return; g.save(); g.translate(PX(i), PY(i)); P(g, t); g.restore(); });
  g.restore();
}

startSketch({
  build: async () => { anchors(); },
  draw: (g, t) => scene(g, t),
  overlay: (g, t) => { captionHand(g, t, { keys: KEYS, y: 1398, cx: 490, size: 80, ghostA: .9, ghostCol: '#62564B' }); finishSketch(g); },
});
