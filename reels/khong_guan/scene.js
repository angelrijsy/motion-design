// Khong Guan: "isinya rengginang, bapaknya ngilang". Urban-sketch pen & wash (vendor/sketch.js), the tolak_angin engine.
// ONE concertina sketchbook; the camera glides panel to panel, cuts inside a panel on a word, one zoom direction per panel.
// Client brief: the REAL tin, painting, painter, biscuits and rengginang (press photos, credited on their first scene only). Keep drawn props above
// panel y ~1340 so nothing sits behind the caption card (screen y 1430-1530).
// Every beat anchored to T('word', n). Facts: script.json.sources.
import { W, H, clamp, lerp, ease, prog, hash, T, S, twos12, fbm1, paper, pen, pts, penBox, hatch, wash, dab, hand,
  handWidth, ring, arrow, figure, captionHand, startSketch, finishSketch } from '../../vendor/sketch.js';
import { track, loadImg } from '../../vendor/toon.js';

let K = {}, IMG = {};
const PH = 1750, PX = i => (i % 2 ? 40 : -40), PY = i => i * PH;
const KEYS = new Set(['aneh', 'rengginang', 'ngilang', 'meme', 'khusus', 'belanja', 'sengaja', 'emakemak', 'kosong', 'ngisi',
  'sah', 'biskuit', 'komen']);
const TINRED = '#C8302A', TINDARK = '#8E2019', GOLD = '#E9B23A';
function anchors() {
  const A = (w, n = 1) => T(w, n);
  K = { aneh: A('aneh'), isi1: A('isi'), kaleng1: A('kalengnya'), rg1: A('rengginang'), bapak1: A('bapaknya'), ngilang: A('ngilang'),
    netizen: A('Netizen'), sibuk: A('sibuk'), bikin1: A('bikin'), meme1: A('meme'), dan: A('dan'), teori: A('teori'),
    padahal: A('padahal'), pelukis1: A('pelukisnya'), ditanya: A('ditanya'), soal: A('soal'), bapak2: A('bapaknya', 2),
    nggak1: A('nggak'), ada1: A('ada'), alasan: A('alasan'), khusus: A('khusus'), sih: A('sih'), bern: A('Bernardus'), pelukis2: A('pelukisnya', 2),
    yang1: A('yang'), ada2: A('ada', 2), ibunya1: A('ibunya'), karena: A('karena'), belanja: A('belanja'), ibunya2: A('ibunya', 2),
    jadi1: A('jadi'), ibunya3: A('ibunya', 3), sengaja: A('sengaja'), dilukis1: A('dilukis'), bapak3: A('bapaknya', 3), nggak2: A('nggak', 2), dilukis2: A('dilukis', 2),
    rg2: A('rengginang', 2), bukan: A('bukan'), ide: A('ide'), guan2: A('guan', 2), itu2: A('itu', 2), emak: A('emak-emak'), sayang: A('sayang'), buang: A('buang'), kaleng2: A('kalengnya', 2),
    kaleng3: A('kalengnya', 3), kosong1: A('kosong'), kita1: A('kita'), isi2: A('isi', 2), rg3: A('rengginang', 3), bapak4: A('bapaknya', 4), nggak3: A('nggak', 3),
    kita2: A('kita', 2), isi3: A('isi', 3), meme2: A('meme', 2),
    kesimp: A('kesimpulannya'), brand: A('brand'), ruang: A('ruang'), kosong2: A('kosong', 2), sering: A('sering'), orang: A('orang'), ikut: A('ikut', 2), ngisi: A('ngisi'),
    jadi2: A('jadi', 2), kaleng4: A('kaleng'), sah: A('sah'), isinya: A('isinya'), biskuit: A('biskuit'), atau: A('atau'), rg4: A('rengginang', 4), komen: A('komen') };
  K.end = window.WORDS_DATA.duration;
  K.p = [0, K.netizen, K.padahal, K.yang1, K.jadi1, K.rg2, K.kaleng3, K.kesimp, K.jadi2];
}
// ---------- camera (tolak_angin grammar: glide between panels, hard cuts on words inside a panel) ----------
function shots() { const o = {
  0: [[K.bapak1 - .05, 540, 860, 1.0, 'cut']],
  2: [[K.nggak1 - .05, 520, 900, 1.08, 'cut'], [K.bern - .05, 470, 930, 1.12, 'cut']],
  4: [[K.bapak3 - .05, 460, 800, 1.12, 'cut']],
  5: [[K.itu2 - .05, 655, 900, 1.12, 'cut']],
  6: [[K.kita1 + .15, 545, 640, 1.15], [K.bapak4 - .05, 540, 860, 1.0, 'cut']],
  7: [[K.brand - .05, 540, 860, 1.0, 'cut']],
  8: [[K.komen - .05, 540, 900, 1.04, 'cut']],
};
  o[0].arr = [540, 880, 1.0]; o[0].end = 1.06;
  o[1] = []; o[1].arr = [540, 880, 1.0]; o[1].end = 1.05;
  o[2].arr = [540, 880, 1.0]; o[2].end = 1.05;
  o[3] = []; o[3].arr = [540, 860, 1.04]; o[3].end = 1.08;
  o[4].arr = [540, 860, 1.0]; o[4].end = 1.04;
  o[5].arr = [540, 880, 1.0]; o[5].end = 1.05;
  o[6].arr = [300, 620, 1.55]; o[6].end = 1.05;
  o[7].arr = [540, 400, 1.35]; o[7].end = 1.05;
  o[8].arr = [540, 870, 1.0]; o[8].end = 1.05;
  return o; }
let CAMKEYS = null; const CUTIN = new Set([3, 7, 8]);
function camKeys() {
  const keys = [], sh = shots(), put = (t, x, y, z, e) => keys.push({ t, x, y, z, e });
  K.p.forEach((t0, i) => { const ox = PX(i), oy = PY(i), x = ox + 540, y = oy + 950, last = keys.at(-1);
    const A = sh[i]?.arr, ax = A ? ox + A[0] : x, ay = A ? oy + A[1] + 50 : y, az = A ? A[2] : 1;
    if (CUTIN.has(i)) { const tc = Math.ceil((t0 - .05) * 30) / 30; put(tc - .002, last.x, last.y, last.z); put(tc, ax, ay, az); }   // hard cut into the panel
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
const HITS = () => [.14, K.aneh, K.rg1, K.ngilang, K.khusus, K.belanja, K.rg3, K.meme2, K.ngisi, K.sah, K.rg4, K.komen];
const ZG = .92, DYG = 30;   // Reels safe zone (top 220, bottom 450, sides 35, icon column bottom-right): everything a bit smaller and higher
function camAt(t) { CAMKEYS = CAMKEYS || camKeys(); const c = track(CAMKEYS, t); c.z *= ZG; c.y += DYG; c.r = Math.sin(t * .7) * .006;
  for (const h of HITS()) { const u = t - h; if (u < 0 || u > .35) continue; const a = Math.exp(-u * 13);
    c.x += 14 * a * Math.sin(u * 95); c.y += 9 * a * Math.cos(u * 80); c.z *= 1 + .025 * a; c.r += .012 * a * Math.sin(u * 60); }
  return c; }
const cam = (g, c) => { g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y); };
const on = (t, i) => t > K.p[i] - 1.2 && t < (K.p[i + 1] ?? 99) + .8;
const hop = (t, t0, h = 26) => { const u = twos12(t) - t0; return u < 0 || u > .34 ? 0 : -h * Math.sin(Math.PI * u / .34); };
const kd = (t, t0, d = .7) => prog(t, t0, t0 + d, ease.lin);
const pop = (t, t0, d = .2) => { if (t < t0) return 0; const u = t - t0; return u < d ? lerp(.55, 1.1, ease.out(u / d)) : 1 + .1 * Math.exp(-(u - d) * 12) * Math.cos((u - d) * 30); };
const fill = (g, poly, col) => { g.save(); g.fillStyle = col; g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore(); };
const tag = (g, txt, x, y, o = {}) => hand(g, txt, x, y, o.size ?? 38, { col: 'rgba(51,36,26,.7)', w: 700, align: o.align ?? 'left', k: o.k ?? 1 });

// ---------- props ----------
function rg(g, x, y, r, seed) {   // rengginang: a real photo piece (footage/rg1|rg2.png, cut from detikFood/Istimewa 2020), rotated per seed
  const im = hash(seed * 1.7) > .5 ? IMG.rg1 : IMG.rg2;
  if (im) { const s = r * 2.5; if (r > 45) { g.save(); g.globalAlpha = .12; g.fillStyle = S.ink; g.beginPath(); g.ellipse(x + 6, y + r * .55, r * .95, r * .3, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.save(); g.translate(x, y); g.rotate((hash(seed + 3) - .5) * 1.4); if (hash(seed + 5) > .5) g.scale(-1, 1); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); return; }
  fill(g, pts.ell(x, y, r * .97, r * .76, 0, Math.PI * 2, 22), S.cream); dab(g, x, y, r, S.sand, { a: .9, seed, sq: .78 }); pen(g, pts.ell(x, y, r, r * .78, 0, Math.PI * 2, 22), { seed: seed + 1, lw: 2.4, over: 0, gap: false });
  for (let i = 0; i < 8; i++) { const a = hash(seed + i) * 6.28, d = Math.sqrt(hash(seed + i * 3 + 9)) * r * .72, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .78, q = hash(seed + i * 7) * 3;
    pen(g, [[px - 5 * Math.cos(q), py - 5 * Math.sin(q)], [px + 5 * Math.cos(q), py + 5 * Math.sin(q)]], { seed: seed + 20 + i, lw: 2.2, col: 'rgba(51,36,26,.55)', over: 0, gap: false, wob: 0 }); }
}
function biscuit(g, x, y, r, seed) {
  fill(g, pts.ell(x, y, r * .97, r * .68, 0, Math.PI * 2, 22), S.cream); dab(g, x, y, r, GOLD, { a: .85, seed, sq: .7 }); pen(g, pts.ell(x, y, r, r * .7, 0, Math.PI * 2, 22), { seed: seed + 1, lw: 2.4, over: 0, gap: false });
  for (const dx of [-.35, 0, .35]) dab(g, x + dx * r, y - r * .05, 3.5, S.ink, { a: .7, seed: seed + 5 + dx * 9 });
}
function chair(g, x, y, u, seed, k = 1) {   // bottom centre (x, y); u = scale
  const o = { seed, lw: 3 * Math.min(1.2, u), k };
  wash(g, { poly: [[x + 10 * u, y - 280 * u], [x + 40 * u, y - 280 * u], [x + 40 * u, y - 120 * u], [x + 10 * u, y - 120 * u]] }, S.ochre, { a: .35 * k, seed: seed + 9, off: 0 });
  pen(g, [[x + 30 * u, y], [x + 36 * u, y - 290 * u]], o); pen(g, [[x - 60 * u, y], [x - 58 * u, y - 120 * u]], { ...o, seed: seed + 1 });
  pen(g, [[x - 70 * u, y - 120 * u], [x + 44 * u, y - 122 * u]], { ...o, seed: seed + 2, lw: o.lw * 1.4 });
  pen(g, [[x + 8 * u, y - 126 * u], [x + 12 * u, y - 280 * u]], { ...o, seed: seed + 3 }); pen(g, [[x + 6 * u, y - 280 * u], [x + 42 * u, y - 290 * u]], { ...o, seed: seed + 4 });
  pen(g, [[x - 4 * u, y], [x + 2 * u, y - 116 * u]], { ...o, seed: seed + 5, lw: o.lw * .7 });
}
// the tin's painting: reference frame 560 x 400 centred on (cx, cy); o: {mum (colour 0..1), ghost (0..1), ring (k), x (k), kids}
function art(g, t, cx, cy, h, o = {}) {
  const u = h / 400, w = 560 * u, P = (X, Y) => [cx + X * u, cy + Y * u], x0 = cx - w / 2, y0 = cy - h / 2;
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  fill(g, [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], S.cream);
  wash(g, { poly: [[x0, y0], [x0 + w, y0], [x0 + w, cy + 110 * u], [x0, cy + 110 * u]] }, S.sky, { a: .25, seed: 301, off: 0, rim: 0 });
  wash(g, { poly: [[x0, cy + 110 * u], [x0 + w, cy + 110 * u], [x0 + w, y0 + h], [x0, y0 + h]] }, S.sand, { a: .35, seed: 302, off: 0, rim: 0 });
  const [chx, chy] = P(200, 200); chair(g, chx, chy, u * .75, 310);
  if ((o.ghost ?? 0) > 0) { g.save(); g.globalAlpha = .55 * o.ghost; const [gx, gy] = P(205, 235);
    figure(g, t, { x: gx, y: gy, s: .55 * u, dir: -1, seed: 351, col: 0, expr: 'calm' }); g.restore(); }
  const fam = [[-150, 235, .56, 1, { bun: true, shirt: S.rose, expr: 'smile', col: o.mum ?? 1, seed: 321 }], [-30, 215, .42, 1, { shirt: S.leaf, expr: 'smile', seed: 331, col: o.kids ?? 1 }],
    [70, 205, .4, -1, { shirt: S.ochre, bun: true, expr: 'smile', seed: 341, col: o.kids ?? 1, hair: '#5A3A28' }]];
  for (const [X, Y, s, d, f] of fam) { const [fx, fy] = P(X, Y); figure(g, t, { x: fx, y: fy, s: s * u, dir: d, ...f }); }
  const tcl = [P(-250, 50), P(150, 50), P(165, 200), P(-265, 200)];                  // long tablecloth hides the legs
  fill(g, tcl, S.cream); wash(g, { poly: tcl }, S.redSoft, { a: .25, seed: 303, off: 0 });
  pen(g, [tcl[0], tcl[1]], { seed: 304, lw: 2.6 * u }); pen(g, [tcl[1], tcl[2]], { seed: 305, lw: 2.2 * u }); pen(g, [tcl[0], tcl[3]], { seed: 306, lw: 2.2 * u });
  const [px, py] = P(-60, 44); pen(g, pts.ell(px, py, 46 * u, 10 * u), { seed: 307, lw: 2 * u, over: 0, gap: false });
  for (let i = 0; i < 3; i++) dab(g, px - 22 * u + i * 22 * u, py - 8 * u, 10 * u, GOLD, { a: .8, seed: 308 + i, sq: .6 });
  g.restore();
  penBox(g, x0, y0, w, h, { seed: 309, lw: 2.4 * Math.min(1.3, u) });
  if ((o.ring ?? 0) > 0) ring(g, chx + 8 * u, chy - 150 * u, 90 * u, 140 * u, { k: o.ring, seed: 311, lw: 6 });
  if ((o.x ?? 0) > 0) { const k = o.x, [ax, ay] = P(205, 60); pen(g, [[ax - 80 * u, ay - 120 * u], [ax + 80 * u, ay + 60 * u]], { seed: 312, lw: 9, col: S.red, over: 0, gap: false, k: clamp(k * 2) });
    pen(g, [[ax + 80 * u, ay - 120 * u], [ax - 80 * u, ay + 60 * u]], { seed: 313, lw: 9, col: S.red, over: 0, gap: false, k: clamp(k * 2 - 1) }); }
  return { chair: [chx, chy - 140 * u], mum: P(-150, -40), u };
}
// the tin, front-on with a 3/4 top; (x, y) = bottom centre. o: {lid 0..1, fill: 'rengginang'|'biskuit'|'half'|'empty', n (items shown 0..1), art:{}, seed}
function tin(g, t, x, y, w, o = {}) {
  const h = w * .82, d = w * .2, x0 = x - w / 2, yT = y - h, sd = o.seed ?? 400, dx = d * .7, dy = d * .55;
  const front = [[x0, yT], [x0 + w, yT], [x0 + w, y], [x0, y]], side = [[x0 + w, yT], [x0 + w + dx, yT - dy], [x0 + w + dx, y - dy], [x0 + w, y]];
  const top = [[x0, yT], [x0 + dx, yT - dy], [x0 + w + dx, yT - dy], [x0 + w, yT]];
  wash(g, { poly: [[x0 + 14, y - 4], [x0 + w + dx + 20, y - dy], [x0 + w + dx + 30, y + 16], [x0 + 20, y + 22]] }, S.ink, { a: .14, seed: sd + 1, off: 0, rim: 0 });
  fill(g, front, S.paper); fill(g, side, S.paper); fill(g, top, S.paper);
  wash(g, { poly: front }, TINRED, { a: .62, seed: sd + 2, off: 0 }); wash(g, { poly: side }, TINDARK, { a: .7, seed: sd + 3, off: 0 });
  for (const [a, b] of [[.03, .11], [.89, .97]]) wash(g, { poly: [[x0, yT + h * a], [x0 + w, yT + h * a], [x0 + w, yT + h * b], [x0, yT + h * b]] }, GOLD, { a: .7, seed: sd + 4 + a * 10, off: 0, rim: .2 });
  hand(g, 'Khong Guan', x, yT + h * .07, w * .065, { align: 'center', col: S.cream, rot: 0 });
  const A = art(g, t, x, yT + h * .5, w * .56, o.art);
  const lw = Math.max(2.2, w / 200);
  pen(g, [[x0, yT], [x0, y]], { seed: sd + 5, lw }); pen(g, [[x0 + w, yT], [x0 + w, y]], { seed: sd + 6, lw }); pen(g, [[x0, y], [x0 + w, y]], { seed: sd + 7, lw });
  pen(g, [[x0 + w + dx, yT - dy], [x0 + w + dx, y - dy], [x0 + w, y]], { seed: sd + 8, lw, gap: false });
  const lid = o.lid ?? 0;
  if (lid <= 0) { wash(g, { poly: top }, TINRED, { a: .55, seed: sd + 9, off: 0 }); pen(g, [...top, top[0]], { seed: sd + 10, lw, gap: false, over: 2 }); }
  else {
    wash(g, { poly: top }, '#4A1A12', { a: .6, seed: sd + 11, off: 0, rim: 0 }); pen(g, [...top, top[0]], { seed: sd + 12, lw, gap: false, over: 2 });
    const f = o.fill ?? 'rengginang', n = o.n ?? 1, cols = 5;
    for (let i = 0; i < cols * 2; i++) { const row = Math.floor(i / cols), c = i % cols, k = clamp(n * cols * 2 - i); if (k <= 0) continue;
      const fx = x0 + dx * (.35 + row * .35) + w * (.12 + c * .19), fy = yT - dy * (.62 - row * .38) - 10 * (1 - k) * 0, r = w * .085 * (.7 + .3 * k);
      const kind = f === 'half' ? (c < 2 || (c === 2 && row === 0) ? 'b' : 'r') : f === 'biskuit' ? 'b' : f === 'empty' ? '' : 'r';
      const hb = o.hb ?? 1, hr = o.hr ?? 1;
      if (kind === 'r' && hr > 0) rg(g, fx, fy - 8 - 10 * (1 - hr), r * hr, sd + 30 + i * 3); else if (kind === 'b' && hb > 0) biscuit(g, fx, fy - 8, r * hb, sd + 60 + i * 3); }
    if (lid >= 1) return A;
    const lx = x + w * 1.1 * ease.in(lid), ly = yT - h * .9 * lid; g.save(); g.translate(lx, ly); g.rotate(.7 * lid);   // the lid flips off, up and out of frame
    const L = top.map(([px, py]) => [px - x, py - yT]); fill(g, L, S.paper); wash(g, { poly: L }, TINRED, { a: .6, seed: sd + 13, off: 0 });
    wash(g, { poly: [[L[0][0], 0], [L[3][0], 0], [L[3][0], 22], [L[0][0], 22]] }, TINDARK, { a: .7, seed: sd + 14, off: 0 });
    pen(g, [...L, L[0]], { seed: sd + 15, lw, gap: false, over: 2 }); g.restore(); }
  return A;
}
function note(g, t, x, y, txt, t0, o = {}) {   // a yellow sticky note that slaps on
  const z = pop(t, t0, .16); if (z <= 0) return; const w = o.w ?? 330, h = o.h ?? 190, out = o.out ?? 0;
  g.save(); g.translate(x - out * 900, y + out * 120); g.rotate((o.rot ?? 0) - out * .6); g.scale(z, z); g.globalAlpha = 1 - out;
  const R = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  wash(g, { poly: R.map(([a, b]) => [a + 8, b + 10]) }, S.ink, { a: .12, seed: 501, off: 0, rim: 0 }); fill(g, R, '#FFF3B0');
  wash(g, { poly: R }, S.sachet, { a: .32, seed: 502 + x, off: 0, rim: .3 });
  txt.split('\n').forEach((l, i, a) => hand(g, l, 0, (i - (a.length - 1) / 2) * (o.size ?? 52), o.size ?? 52, { align: 'center', rot: 0 }));
  g.restore();
}
const bubble = (g, t, x, y, w, h, txt, o = {}) => { const k = o.k ?? 1; if (k <= 0) return; g.save(); g.globalAlpha = o.a ?? 1;
  fill(g, pts.ell(x, y, w / 2, h / 2, 0, Math.PI * 2, 30), S.cream);
  pen(g, [...pts.ell(x, y, w / 2, h / 2, Math.PI * .62, Math.PI * 2.5, 36), [x + (o.tail ?? -.2) * w, y + h * .9]], { seed: o.seed ?? 21, lw: 2.8, k: clamp(k * 1.6), gap: false, over: 2 });
  hand(g, txt, x, y, o.size ?? 60, { k: clamp(k * 1.6 - .6), align: 'center', col: o.col ?? S.ink, w: o.w }); g.restore(); };
const heart = (g, x, y, r, seed, k = 1) => { const P = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return [x + r * Math.pow(Math.sin(a), 3), y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  if (k > 0) { wash(g, { poly: P }, S.red, { a: .6 * k, seed, off: 0 }); pen(g, P, { seed: seed + 1, lw: 3, col: S.red, over: 0, gap: false, k }); } };
const cross = (g, x, y, r, k, seed) => { pen(g, [[x - r, y - r], [x + r, y + r]], { seed, lw: 10, col: S.red, over: 0, gap: false, k: clamp(k * 2) }); pen(g, [[x + r, y - r], [x - r, y + r]], { seed: seed + 1, lw: 10, col: S.red, over: 0, gap: false, k: clamp(k * 2 - 1) }); };
const tick = (g, x, y, r, k, seed) => pen(g, [[x - r, y], [x - r * .3, y + r * .7], [x + r, y - r * .8]], { seed, lw: 10, col: S.teal, over: 0, gap: false, k });


// ---------- the real images (footage/): tin product shot, the tin painting, the painter, the printed biscuits ----------
function photoTin(g, t, x, y, w, o = {}) {   // bottom centre (x, y); o: {heap: 'rengginang', n 0..1, rot}
  const im = IMG.tin; if (!im) return; const h = w * im.naturalHeight / im.naturalWidth, yT = y - h;
  let dy = 0, sq = 1;   // o.t0: drops in (decelerating), lands, squashes and settles
  if (o.t0 != null) { const u = t - o.t0; if (u < -.02) return; const p = clamp(u / .22); dy = -(1 - p * p) * 260;
    const v = u - .22; if (v > 0) sq = 1 - .07 * Math.exp(-v * 11) * Math.cos(v * 34); }
  g.save(); g.translate(x, y + dy); g.rotate(o.rot ?? 0); g.scale(1 / Math.sqrt(sq), sq); g.translate(-x, -y);
  wash(g, { poly: [[x - w * .46, y - 6], [x + w * .56, y - 14], [x + w * .6, y + 18], [x - w * .42, y + 22]] }, S.ink, { a: .16, seed: 700 + w, off: 0, rim: 0 });
  g.drawImage(im, x - w / 2, yT, w, h);
  pen(g, [[x - w / 2 + 2, yT + h * .07], [x - w / 2 + 4, y - h * .03], [x + w / 2 - 6, y - h * .01], [x + w / 2 - 4, yT + h * .05]], { seed: 710 + w, lw: Math.max(2, w / 150), gap: false, over: 2, col: 'rgba(51,36,26,.75)' });
  const n = o.n ?? 1;
  if (o.heap === 'rengginang') for (let i = 0; i < 9; i++) { const k = clamp(n * 9 - i); if (k <= 0) continue;
    const row = i < 5 ? 0 : 1, c = row ? i - 5 : i, fx = x - w * .36 + (c + row * .5) * w * .18, fy = yT + h * .04 - row * w * .1 - 18 * (1 - ease.out(k)) + (row ? 0 : 6);
    rg(g, fx, fy, w * .095 * (.6 + .4 * k), 720 + i * 3); }
  g.restore();
  return { top: yT, h, oval: [x - w * .233, yT + h * .347, w * .25, h * .19] };
}
// the painting close-up, masked to the tin's oval; map(px, py) -> screen. o: {col 0..1 colour reveal around the mum, gray, ghost, ring, x}
let FEATHER = null; const PW = 1024, PHh = 681, CHAIR = [322, 262], MUM = [770, 260], DAD = [205, 640];
function painting(g, t, cx, cy, w, o = {}) {
  const im = IMG.paint; if (!im) return null; const k = w / PW, h = PHh * k, x0 = cx - w / 2, y0 = cy - h / 2, map = (px, py) => [x0 + px * k, y0 + py * k];
  const oval = () => { g.beginPath(); g.ellipse(cx, cy + 4 * k, w * .47, h * .47, 0, 0, Math.PI * 2); };
  g.save(); oval(); g.fillStyle = S.ink; g.globalAlpha = .18; g.translate(10, 14); g.fill(); g.restore();
  g.save(); oval(); g.clip();
  if ((o.gray ?? 0) > 0) { g.filter = 'grayscale(1) contrast(.85) brightness(1.12)'; g.drawImage(im, x0, y0, w, h); g.filter = 'none';
    const r = (o.col ?? 0) * w * 1.15; if (r > 0) { const [mx, my] = map(...MUM);   // feathered colour bloom around the mum (no hard seam)
      const c = FEATHER || (FEATHER = document.createElement('canvas')); c.width = Math.ceil(w); c.height = Math.ceil(h); const q = c.getContext('2d');
      q.drawImage(im, 0, 0, w, h); q.globalCompositeOperation = 'destination-in'; const gr = q.createRadialGradient(mx - x0, my - y0, r * .45, mx - x0, my - y0, r);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over';
      g.drawImage(c, x0, y0); } }
  else g.drawImage(im, x0, y0, w, h);
  g.restore();
  pen(g, pts.ell(cx, cy + 4 * k, w * .47, h * .47, 0, Math.PI * 2, 44), { seed: 730, lw: 4, over: 0, gap: false });
  if ((o.ghost ?? 0) > 0) { g.save(); const [gx, gy] = map(CHAIR[0] + 10, CHAIR[1] + 230); g.globalAlpha = .6 * o.ghost; g.fillStyle = S.cream; g.beginPath(); g.ellipse(gx, gy - 190 * k, 95 * k, 175 * k, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = o.ghost;
    figure(g, t, { x: gx, y: gy, s: .62 * k, dir: 1, seed: 351, col: 0, expr: 'calm' }); g.restore(); }
  if ((o.ring ?? 0) > 0) { const [rx, ry] = map(...CHAIR); ring(g, rx, ry, 95 * k, 80 * k, { k: o.ring, seed: 731, lw: 7 }); }
  if ((o.x ?? 0) > 0) { const [ax, ay] = map(CHAIR[0] + 10, CHAIR[1] - 20); cross(g, ax, ay, 95 * k, o.x, 732); }
  return { map, k };
}
function polaroid(g, im, x, y, w, rot, o = {}) {   // centre (x, y)
  if (!im) return; const h = w * im.naturalHeight / im.naturalWidth, m = 22, mb = o.mb ?? 120, z = o.z ?? 1;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z);
  const R = [[-w / 2 - m, -h / 2 - m], [w / 2 + m, -h / 2 - m], [w / 2 + m, h / 2 + mb], [-w / 2 - m, h / 2 + mb]];
  wash(g, { poly: R.map(([a, b]) => [a + 12, b + 16]) }, S.ink, { a: .16, seed: 740, off: 0, rim: 0 }); fill(g, R, '#FFFDF6');
  g.drawImage(im, -w / 2, -h / 2, w, h); pen(g, [...R, R[0]], { seed: 741, lw: 2.2, gap: false, over: 3, col: 'rgba(51,36,26,.6)' });
  for (const sd of [-1, 1]) { g.save(); g.translate(sd * w * .36, -h / 2 - m); g.rotate(sd * .45); g.globalAlpha = .8; g.fillStyle = '#EDE3C8'; g.fillRect(-46, -16, 92, 32); g.restore(); }
  if (o.draw) o.draw(g, w, h);
  g.restore();
}
function photoPatch(g, im, x, y, w, k, seed) {   // a ragged wash-edged cut of a photo that blooms open with k
  if (!im || k <= 0) return; const h = w * im.naturalHeight / im.naturalWidth, r = k * Math.hypot(w, h) * .55;
  g.save(); g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, rr = Math.min(r * (1 + fbm1(i * .45 + seed) * .14), 1e4);
    const px = x + Math.max(-w / 2, Math.min(w / 2, Math.cos(a) * rr)), py = y + Math.max(-h / 2, Math.min(h / 2, Math.sin(a) * rr)); i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.clip(); g.drawImage(im, x - w / 2, y - h / 2, w, h); g.restore();
  if (k >= 1) penBox(g, x - w / 2, y - h / 2, w, h, { seed, lw: 2.4, col: 'rgba(51,36,26,.7)' });
}

// ---------- panel 0: the hook ----------
function P0(g, t) {
  const pre = t < Math.ceil((K.bapak1 - .05) * 30) / 30;   // the cut on 'bapaknya' lands on the painting close-up
  if (pre) {
    wash(g, { poly: [[90, 620], [990, 620], [990, 1270], [90, 1270]] }, S.teal, { a: .14, seed: 1 });
    { const z = pop(t, -.1, .16); g.save(); g.translate(540, 220); g.scale(z, z); hand(g, 'Khong Guan itu...', 0, 0, 118, { align: 'center' }); g.restore(); }
    if (false) for (let i = 0; i < 3; i++) pen(g, [[380 + i * 160, 470 - t * 600], [380 + i * 160, 600 - t * 600]], { seed: 9 + i, lw: 5, over: 0, gap: false, col: 'rgba(51,36,26,.5)' });   // speed lines
    { const z = pop(t, K.aneh - .04); if (z > 0) { g.save(); g.translate(540, 360); g.scale(z, z); g.rotate(-.04); hand(g, 'ANEH!', 0, 0, 170, { col: S.red, align: 'center' }); g.restore(); } }
    { const T0 = photoTin(g, t, 540, 1250, 430, { t0: -.2, heap: 'rengginang', n: prog(t, K.rg1 - .12, K.rg1 + .3, ease.lin), rot: .01 });
      if (T0) { const [ox, oy, rx, ry] = T0.oval, k = kd(t, -.3, .4), pu = 6 * Math.sin(twos12(t) * 14); ring(g, ox, oy, rx + 12 + pu, ry + 12 + pu, { k, seed: 5, lw: 10 });
        const z = pop(t, -.04, .16), fa = 1 - prog(t, K.rg1 - .35, K.rg1 - .12); if (z > 0 && fa > 0) { g.save(); g.globalAlpha = fa; arrow(g, [ox - 150, 655], [ox - rx + 10, oy - ry + 20], { k: clamp(z), col: S.red, seed: 7, bend: -40, lw: 5 }); g.save(); g.translate(330, 620); g.scale(z, z); hand(g, 'bapaknya?', 0, 0, 86, { col: S.red, align: 'center', rot: -.12 }); g.restore(); g.restore(); } } }
    { const z = pop(t, K.rg1 - .02); if (z > 0) { g.save(); g.translate(540, 500); g.scale(z, z); hand(g, 'isinya rengginang?!', 0, 0, 80, { col: S.red, align: 'center', rot: -.03 }); g.restore(); } }
    tag(g, 'foto kaleng: CNN Indonesia, 2024', 540, 1300, { align: 'center', size: 32 });
    tag(g, 'foto rengginang: Istimewa via detikFood, 2020', 540, 1338, { align: 'center', size: 32, k: kd(t, K.rg1 - .4, .25) });
    return; }
  hand(g, 'bapaknya?', 540, 380, 130, { col: S.red, align: 'center', k: kd(t, K.bapak1 - .05, .25) });
  const ghost = prog(t, K.bapak1, K.bapak1 + .2) * (1 - prog(t, K.ngilang, K.ngilang + .12));
  const P = painting(g, t, 540, 900, 1000, { ghost, ring: kd(t, K.ngilang + .08, .25) });
  tag(g, 'lukisan kaleng Khong Guan (foto: CNBC Indonesia, 2022)', 120, 1290);
  if (P && t > K.ngilang && t < K.ngilang + .3) { const u = (t - K.ngilang) / .3, [cx, cy] = P.map(DAD[0], 330);   // poof
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r0 = 70 + u * 130; pen(g, [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * (r0 + 44), cy + Math.sin(a) * (r0 + 44)]], { seed: 20 + i, lw: 6, over: 0, gap: false }); } }
}
// ---------- panel 1: netizen theories ----------
function P1(g, t) {
  hand(g, 'kata netizen:', 80, 240, 96, { k: kd(t, K.netizen - .3, .25) }); tag(g, '(contoh tebakan, bukan kutipan)', 84, 322, { size: 38, k: kd(t, K.netizen - .1, .2) });
  photoTin(g, t, 540, 1330, 330, { t0: K.netizen - .3, rot: -.02 });
  const N = [[760, 270, 'bapaknya yang\nmotoin?', -.05, K.netizen - .1], [250, 470, 'lagi beli\nrokok?', -.07, K.sibuk], [800, 500, 'kerja di\nluar kota?', .06, K.bikin1],
    [540, 700, 'mudik\nduluan?', -.03, K.meme1 - .1], [210, 800, 'ketiduran?', .05, K.dan], [870, 800, 'bapaknya yang\nngelukis!', -.06, K.teori]];
  const sweep = prog(t, K.padahal - .25, K.padahal + .25, ease.in);
  N.forEach(([x, y, s, r, ts], i) => note(g, t, x, y, s, ts, { rot: r, out: clamp(sweep * 1.4 - i * .08) }));
}
// ---------- panel 2: the painter, asked about the dad ----------
function P2(g, t) {
  const t0 = K.p[2];
  for (const [a, b, i] of [[[660, 1320], [760, 700]], [[880, 1320], [780, 700]], [[770, 1320], [772, 980]]].map((p, i) => [...p, i])) pen(g, [a, b], { seed: 72 + i, lw: 4, k: kd(t, t0 - .3, .5) });
  painting(g, t, 770, 840, 430, { ring: kd(t, K.bapak2 - .05, .35) });
  pen(g, [[570, 1000], [970, 996]], { seed: 76, lw: 5 });
  const bump = (1 + .05 * Math.exp(-Math.max(0, t - K.sih) * 10) * (t > K.sih ? 1 : 0)) * pop(t, K.pelukis1 - .22, .18);
  if (bump > 0) polaroid(g, IMG.bern, 300, 860, 400, -.035, { mb: 190, z: bump, draw: (g2, w, h) => {
    hand(g2, 'Bernardus Prasodjo', 0, h / 2 + 50, 50, { align: 'center', k: kd(t, K.bern - .1, .25), rot: 0 });
    hand(g2, 'pelukis kaleng Khong Guan', 0, h / 2 + 96, 38, { align: 'center', k: kd(t, K.pelukis2 - .1, .3), col: S.inkSoft, rot: 0 });
    hand(g2, 'foto: X/@andreasprasadja', 0, h / 2 + 136, 30, { align: 'center', col: 'rgba(51,36,26,.62)', rot: 0 }); hand(g2, 'via CNN Indonesia, 2024', 0, h / 2 + 168, 30, { align: 'center', col: 'rgba(51,36,26,.55)', rot: 0 }); } });
  const mic = prog(t, K.ditanya - .3, K.ditanya + .05, ease.out);
  if (mic > 0) { const mx = lerp(-160, 215, mic), my = 760; pen(g, [[mx - 260, my + 190], [mx - 30, my + 40]], { seed: 79, lw: 11, over: 0, gap: false });
    pen(g, [[mx - 40, my + 46], [mx, my + 10]], { seed: 80, lw: 15, over: 0, gap: false, wob: 0 }); dab(g, mx + 8, my, 28, S.ink, { a: .9, seed: 81, sq: 1 }); }
  const qa = 1 - prog(t, K.nggak1 - .1, K.nggak1 + .1);
  bubble(g, t, 330, 470, 470, 150, 'bapaknya ke mana?', { k: kd(t, K.soal - .15, .45), seed: 82, tail: -.25, a: qa, col: S.red });
  hand(g, 'NGGAK ADA', 70, 300, 130, { k: kd(t, K.nggak1 - .05, .3), col: S.red });
  hand(g, 'alasan khusus', 70, 430, 100, { k: kd(t, K.alasan - .05, .35) });
  hand(g, 'sih.', 70 + handWidth(g, 'alasan khusus ', 100), 430, 100, { k: kd(t, K.sih - .05, .25), col: '#5E5248' });
  if (t > K.nggak1) tag(g, 'sumber: CNBC Indonesia, 28/4/2022', 74, 515);
}
// ---------- panel 3: the real quote ----------
function P3(g, t) {
  const t0 = K.p[3];
  const FY = 1330; wash(g, { poly: [[560, 1150], [1080, 1142], [1080, FY], [560, FY]] }, S.sand, { a: .2, seed: 89 });
  { const z = pop(t, t0 - .04, .18); if (z > 0) { g.save(); g.translate(150, 250); g.scale(z, z); hand(g, '\u201C', 0, 0, 300, { col: S.red, align: 'center', rot: 0 }); g.restore(); } }
  const mx = 860, s = 1.1, lift = prog(t, K.belanja - .25, K.belanja + .1, ease.out);
  const hr = { x: lerp(60, 110, lift), y: lerp(-300, -360, lift) };
  if (t > t0 - .4) figure(g, t, { x: mx, y: FY + hop(t, K.ibunya2, 14), s, dir: -1, seed: 121, shirt: S.rose, pants: S.rose, bun: true, expr: 'smile', k: kd(t, t0 - .35, .6), col: kd(t, t0 - .2, .4), hl: { x: -70, y: -250 }, hr });
  const bx = mx + 70 * s, by = FY - 250 * s;  // basket on her other arm
  wash(g, { poly: [[bx - 70, by], [bx + 70, by], [bx + 55, by + 90], [bx - 55, by + 90]] }, S.ochre, { a: .55, seed: 125, off: 0 });
  pen(g, [[bx - 70, by], [bx + 70, by], [bx + 55, by + 90], [bx - 55, by + 90], [bx - 70, by]], { seed: 126, lw: 3, gap: false }); pen(g, pts.ell(bx, by, 60, 60, Math.PI, Math.PI * 2, 16), { seed: 127, lw: 3, over: 0, gap: false });
  photoTin(g, t, mx - hr.x * s + 30, FY + hr.y * s + 175, 180, { rot: .03 });
  hand(g, 'Yang penting', 250, 300, 96, { k: kd(t, K.yang1 - .2, .22) });
  hand(g, 'ada ibunya...', 96, 420, 96, { k: kd(t, K.ada2 - .05, .3) });
  hand(g, '...karena yang', 96, 550, 96, { k: kd(t, K.karena - .05, .3) });
  { const wb = handWidth(g, 'BELANJA', 112); hand(g, 'BELANJA', 96, 670, 112, { k: kd(t, K.belanja - .05, .25), col: S.red });
    hand(g, 'ibunya."', 96 + wb + 26, 670, 88, { k: kd(t, K.ibunya2 - .05, .3) });
    ring(g, 96 + wb / 2, 672, wb / 2 + 16, 70, { k: kd(t, K.belanja + .15, .35), seed: 128, lw: 6 }); }
  tag(g, 'Bernardus Prasodjo, CNBC Indonesia 2022', 96, 790, { k: kd(t, K.ibunya2 - .05, .2) });
}
// ---------- panel 4: the mum was painted on purpose; the dad simply wasn't ----------
function P4(g, t) {
  const t0 = K.p[4];
  const col = prog(t, K.ibunya3 - .05, K.dilukis1 + .35, ease.inOut);
  const ghost = prog(t, K.bapak3 - .05, K.bapak3 + .3) * (1 - prog(t, K.dilukis2 + .15, K.dilukis2 + .7));
  const P = painting(g, t, 540, 870, 900, { gray: 1, col, ghost, x: kd(t, K.nggak2 - .02, .35) });
  pen(g, [[100, 1176], [980, 1172]], { seed: 145, lw: 6 });

  if (P && col > 0 && col < 1) { const [bx, by] = P.map(...MUM), ox = Math.sin(t * 22) * 60, oy = Math.cos(t * 17) * 80;   // a brush paints her in
    pen(g, [[bx + ox, by + oy], [bx + ox + 170, by + oy - 230]], { seed: 146, lw: 13, over: 0, gap: false, wob: 0, col: '#7A4A2A' }); dab(g, bx + ox, by + oy, 15, S.rose, { a: .95, seed: 147 }); }
  if (t < K.bapak3 - .05) { hand(g, 'ibunya:', 70, 300, 90, { k: kd(t, K.ibunya3 - .05, .3) });
    hand(g, 'sengaja dilukis', 70 + handWidth(g, 'ibunya: ', 90), 300, 90, { k: kd(t, K.sengaja - .05, .4), col: S.teal, under: true, underCol: S.teal, seed: 148 });
    tick(g, 940, 290, 36, kd(t, K.dilukis1, .2), 149); }
  hand(g, 'bapaknya?', 90, 330, 110, { k: kd(t, K.bapak3 - .02, .3), col: S.red });
  hand(g, 'nggak ikut dilukis.', 90, 450, 84, { k: kd(t, K.nggak2 - .05, .45) });
}
// ---------- panel 5: rengginang was never the brand's idea; it was the mums ----------
function P5(g, t) {
  const t0 = K.p[5];
  const pre = t < K.itu2 - .05;
  if (pre) { hand(g, 'rengginang:', 70, 250, 100, { k: kd(t, K.rg2 - .05, .35), col: S.red });
  hand(g, 'ide Khong Guan?', 70, 380, 92, { k: kd(t, K.ide - .1, .4) });
  pen(g, [[60, 386], [70 + handWidth(g, 'ide Khong Guan?', 92) + 10, 372]], { seed: 160, lw: 9, col: S.red, over: 0, gap: false, k: kd(t, K.guan2 + .1, .2) });
  hand(g, 'bukan!', 70 + handWidth(g, 'ide Khong Guan? ', 92) + 20, 380, 92, { k: kd(t, K.guan2 + .2, .25), col: S.red }); }
  photoTin(g, t, 345, 1290, 280, { t0: K.rg2 - .15, heap: 'rengginang', rot: -.02 });
  wash(g, { poly: [[560, 1130], [1080, 1122], [1080, 1330], [560, 1330]] }, S.sand, { a: .22, seed: 161 });
  // trash bin
  { const bx = 960, by = 1330; wash(g, { poly: [[bx - 80, by - 260], [bx + 80, by - 260], [bx + 64, by], [bx - 64, by]] }, S.olive, { a: .45, seed: 162, off: 0 });
    pen(g, [[bx - 80, by - 260], [bx - 64, by], [bx + 64, by], [bx + 80, by - 260]], { seed: 163, lw: 3.4, gap: false }); pen(g, [[bx - 96, by - 262], [bx + 96, by - 266]], { seed: 164, lw: 5 });
    for (let i = 0; i < 3; i++) pen(g, [[bx - 40 + i * 40, by - 220], [bx - 34 + i * 34, by - 30]], { seed: 165 + i, lw: 1.8, col: S.inkSoft }); }
  const grab = prog(t, K.sayang - .15, K.buang + .15, ease.inOut);
  const tx = lerp(930, 720, grab), ty = lerp(960, 1000, grab) + Math.sin(t * 9) * 6 * (1 - grab);
  const fx = 640, s = 1.15, FY = 1330;
  if (t > K.itu2 - .35) figure(g, t, { x: fx, y: FY + hop(t, K.kaleng2, 16), s, dir: 1, seed: 171, col: kd(t, K.itu2 - .2, .4), shirt: S.violet, pants: S.violet, bun: true, expr: grab > .6 ? 'smile' : 'calm', k: kd(t, K.itu2 - .3, .6),
    hl: grab > .5 ? { x: (tx - 60 - fx) / s, y: (ty - FY) / s + 10 } : { x: -64, y: -212 }, hr: { x: (tx - fx) / s, y: (ty - FY) / s } });
  if (t > K.itu2 - .2) photoTin(g, t, tx, ty + 90, 150, { rot: .06 - grab * .06 });
  if (t > K.sayang) { const z = pop(t, K.sayang); g.save(); g.translate(560, 640); g.scale(z, z); g.translate(-560, -640); bubble(g, t, 560, 640, 360, 140, 'sayang!', { k: 1, seed: 172, tail: .15, col: S.red, size: 70 }); g.restore(); }
  for (let i = 0; i < 3; i++) heart(g, 760 + i * 70, 860 - i * 40 + hop(t, K.kaleng2 + i * .06, 20), 22, 180 + i * 3, kd(t, K.kaleng2 + i * .06, .2));
  hand(g, 'emak-emak', 590, 520, 92, { k: kd(t, K.emak - .05, .35), under: true, seed: 173, align: 'left' });
}
// ---------- panel 6: same move twice: empty tin -> rengginang, missing dad -> meme ----------
function P6(g, t) {
  const t0 = K.p[6];
  pen(g, [[60, 880], [1020, 872]], { seed: 190, lw: 2.4, col: S.inkSoft, k: kd(t, t0, .5) });
  hand(g, 'kaleng kosong', 270, 380, 68, { k: kd(t, K.kaleng3 - .05, .4), align: 'center' });
  photoTin(g, t, 260, 840, 260, { t0: K.kaleng3 - .1 });
  arrow(g, [450, 660], [640, 660], { k: kd(t, K.kita1 - .05, .25), col: S.red, seed: 191, bend: -30, lw: 6 });
  hand(g, 'isi rengginang', 815, 380, 68, { k: kd(t, K.isi2 - .05, .35), align: 'center', col: S.red });
  photoTin(g, t, 830, 840, 260, { t0: K.kita1, heap: 'rengginang', n: prog(t, K.isi2, K.rg3 + .15, ease.lin) });
  hand(g, 'bapak nggak ada', 280, 960, 60, { k: kd(t, K.bapak4 - .2, .25), align: 'center' });
  if (t > K.bapak4 - .3) chair(g, 260, 1330, 1.0, 192, kd(t, K.bapak4 - .3, .3));
  g.save(); g.globalAlpha = .3 * kd(t, K.nggak3 - .1, .3); figure(g, t, { x: 270, y: 1350, s: .62, dir: -1, seed: 351, col: 0 }); g.restore();
  arrow(g, [450, 1160], [640, 1160], { k: kd(t, K.kita2 - .05, .25), col: S.red, seed: 193, bend: -30, lw: 6 });
  hand(g, 'isi meme', 820, 950, 64, { k: kd(t, K.isi3 - .05, .3), align: 'center', col: S.red });
  if (t > K.kita2 - .4) chair(g, 830, 1330, 1.0, 194, kd(t, K.kita2 - .4, .4));
  [[690, 1080, 'motoin?', -.08], [895, 1068, 'ngelukis!', .06], [695, 1205, 'mudik?', .05], [895, 1195, 'beli rokok?', -.06]].forEach(([x, y, s, r], i) =>
    note(g, t, x, y, s, K.isi3 + i * .09, { rot: r, w: 200, h: 105, size: 40 }));
}
// ---------- panel 7: the takeaway ----------
function P7(g, t) {
  const t0 = K.p[7];
  { const z = pop(t, t0 - .02); if (z > 0) { g.save(); g.translate(540, 400); g.scale(z, z); hand(g, 'Kesimpulannya?', 0, 0, 120, { align: 'center' }); g.restore(); } }
  { const a = prog(t, t0 - .12, t0 - .02) * (1 - prog(t, K.brand - .25, K.brand - .05)); if (a > 0) { g.save(); g.globalAlpha = a; const z = pop(t, t0 - .12, .2); g.translate(540, 720); g.scale(z, z);
    const B = pts.ell(0, 0, 70, 80, Math.PI * .72, Math.PI * 2.28, 30); wash(g, { poly: B }, GOLD, { a: .7, seed: 205, off: 0 }); pen(g, [...B, [26, 90], [-26, 90], B[0]], { seed: 206, lw: 4, gap: false, over: 0 });
    for (const yy of [100, 116]) pen(g, [[-26, yy], [26, yy]], { seed: 207 + yy, lw: 4, over: 0, gap: false });
    const tw = twos12(t); for (let i = 0; i < 7; i++) { const ang = -Math.PI * .95 + i * Math.PI * .95 / 3, r0 = 105 + 8 * Math.sin(tw * 9 + i); pen(g, [[Math.cos(ang) * r0, Math.sin(ang) * r0], [Math.cos(ang) * (r0 + 40), Math.sin(ang) * (r0 + 40)]], { seed: 210 + i, lw: 5, over: 0, gap: false, col: S.red }); }
    g.restore(); } }
  const bx = 290, by = 610, bw = 500, bh = 420, kb = kd(t, K.ruang - .2, .4);
  for (let i = 0; i < 24; i++) { const u0 = i / 24, u1 = u0 + .028, per = (u) => { const L = 2 * (bw + bh), d = u * L; return d < bw ? [bx + d, by] : d < bw + bh ? [bx + bw, by + d - bw] : d < 2 * bw + bh ? [bx + bw - (d - bw - bh), by + bh] : [bx, by + bh - (d - 2 * bw - bh)]; };
    if (u0 < kb) pen(g, [per(u0), per(u1)], { seed: 200 + i, lw: 4, over: 0, gap: false, col: t > K.ngisi ? S.red : S.ink }); }
  hand(g, 'ruang kosong', 540, 820, 70, { k: kd(t, K.ruang - .05, .4), align: 'center', col: `rgba(51,36,26,${.78 * (1 - prog(t, K.sering, K.orang))})` });
  hand(g, 'brand', 540, 560, 76, { k: kd(t, K.brand - .05, .3), align: 'center' });
  if (t > K.brand - .06) figure(g, t, { x: 150, y: 1330, s: .95, dir: 1, seed: 211, col: kd(t, K.brand - .15, .3), shirt: S.olive, pants: S.violet, expr: 'smile', k: kd(t, K.brand - .06, .5), hl: { x: -64, y: -212 }, hr: { x: 170, y: -470 } });
  if (t > K.brand - .06) figure(g, t, { x: 930, y: 1330, s: .95, dir: -1, seed: 221, col: kd(t, K.brand - .05, .3), shirt: S.rose, pants: S.violet, bun: true, expr: 'smile', k: kd(t, K.brand - .02, .5), hl: { x: -64, y: -212 }, hr: { x: 170, y: -470 } });
  const items = [['rg', 360, 700], ['note', 470, 940], ['heart', 700, 700], ['rg', 620, 950], ['note', 690, 820], ['rg', 400, 860]];
  items.forEach(([k, x, y], i) => { const ts = lerp(K.sering, K.ngisi, i / (items.length - 1)) - .1, p = prog(t, ts - .25, ts, ease.out); if (p <= 0) return;
    const sx = i % 2 ? 790 : 290, sy = 980, cx = lerp(sx, x, p), cy = lerp(sy, y, p) - Math.sin(Math.PI * p) * 140;
    if (k === 'rg') rg(g, cx, cy, 50, 230 + i * 5); else if (k === 'heart') heart(g, cx, cy, 34, 240 + i); else note(g, t, cx, cy, 'meme', ts - .25, { w: 170, h: 100, size: 44, rot: (i % 2 ? .1 : -.1) }); });
  hand(g, 'orang ikut ngisi', 540, 1150, 84, { k: kd(t, K.orang - .05, .5), align: 'center', col: S.red, under: true, seed: 250 });
}
// ---------- panel 8: the debate ----------
function P8(g, t) {
  const t0 = K.p[8];
  wash(g, { poly: [[30, 470], [530, 470], [530, 1330], [30, 1330]] }, S.teal, { a: .16 * prog(t, t0, t0 + .4), seed: 260, off: 0 });
  wash(g, { poly: [[550, 470], [1050, 470], [1050, 1330], [550, 1330]] }, S.ochre, { a: .2 * prog(t, t0, t0 + .4), seed: 261, off: 0 });
  pen(g, [[540, 480], [544, 940]], { seed: 262, lw: 3.4, k: kd(t, t0 + .1, .4) });
  hand(g, 'kaleng Khong Guan', 540, 250, 96, { k: kd(t, K.kaleng4 - .1, .35), align: 'center' });
  hand(g, 'yang', 280, 380, 96, { k: kd(t, K.sah - .25, .15), align: 'center' });
  { const z = pop(t, K.sah - .04); if (z > 0) { g.save(); g.translate(540, 380); g.scale(z, z); g.rotate(-.08); hand(g, 'SAH', 0, 0, 120, { align: 'center', col: S.red });
    pen(g, pts.ell(0, 4, 118, 66, 0, Math.PI * 2, 30), { seed: 263, lw: 6, col: S.red, over: 0, gap: false }); g.restore(); } }
  hand(g, 'isinya...', 810, 380, 96, { k: kd(t, K.isinya - .05, .3), align: 'center' });
  { const z = pop(t, K.biskuit - .03); if (z > 0) { g.save(); g.translate(270, 560); g.scale(z, z); hand(g, 'BISKUIT', 0, 0, 96, { align: 'center', col: '#1F6F67' }); g.restore();
    polaroid(g, IMG.bisk, 280, 770, 360, -.03, { mb: 30, z: pop(t, K.biskuit + .05, .2) });
    tag(g, 'foto: IG Khong Guan/CNBC, 2022', 70, 945, { size: 30, k: kd(t, K.biskuit + .2, .2) }); } }
  { const z = pop(t, K.rg4 - .03); if (z > 0) { g.save(); g.translate(800, 560); g.scale(z, z); hand(g, 'RENGGINANG', 0, 0, 74, { align: 'center', col: S.red }); g.restore();
    for (let i = 0; i < 5; i++) { const p = prog(t, K.rg4 + i * .05, K.rg4 + .2 + i * .05, ease.out); if (p > 0) rg(g, 665 + (i % 3) * 135 + (i > 2 ? 68 : 0), 720 + (i > 2 ? 120 : 0) - (1 - p) * 60, 66, 290 + i * 4); } } }
  photoTin(g, t, 540, 1310, 220, { t0: t0 - .02, heap: 'rengginang', n: prog(t, K.rg4, K.rg4 + .3, ease.lin) });
  { const k = kd(t, K.komen - .3, .25), b = Math.sin(Math.max(0, t - K.komen) * 9) * 14 * (t > K.komen ? 1 : 0), z = pop(t, K.komen - .05, .18);
    arrow(g, [900, 1010 + b], [900, 1290 + b], { k, col: S.red, seed: 264, bend: 0, lw: 9 });
    if (z > 0) { g.save(); g.translate(900, 950 + b); g.scale(z, z); hand(g, 'komen!', 0, 0, 84, { col: S.red, align: 'center' }); g.restore(); } }
}
const PANELS = [P0, P1, P2, P3, P4, P5, P6, P7, P8];

function scene(g, t) {
  const c = camAt(t);
  g.save(); cam(g, c);
  paper(g, -800, -800, 2700, PH * PANELS.length + 1600);
  PANELS.forEach((P, i) => { if (!on(t, i)) return; g.save(); g.translate(PX(i), PY(i));
    if (i) { g.save(); g.globalAlpha = .18; const fold = g.createLinearGradient(0, -30, 0, 30); fold.addColorStop(0, 'rgba(90,60,30,0)'); fold.addColorStop(.5, 'rgba(90,60,30,1)'); fold.addColorStop(1, 'rgba(90,60,30,0)'); g.fillStyle = fold; g.fillRect(-800, -30, 2700, 60); g.restore(); }
    P(g, t); g.restore(); });
  g.restore();
}

startSketch({
  build: async () => { anchors(); const L = async (k, f) => { try { IMG[k] = await loadImg('./footage/' + f); } catch (e) { IMG[k] = null; } };
    await Promise.all([L('rg1', 'rg1.png'), L('rg2', 'rg2.png'), L('tin', 'tin.png'), L('paint', 'painting.jpg'), L('bern', 'bernardus.jpg'), L('bisk', 'biskuit.jpg')]); },
  draw: (g, t) => scene(g, t),
  overlay: (g, t) => { if (!(t >= K.kesimp - .2 && t < K.brand - .12)) captionHand(g, t, { keys: KEYS, y: 1398, cx: 490, size: 80, ghostA: .9, ghostCol: '#62564B' }); finishSketch(g); },   // 'Kesimpulannya?' is already the big title
});
