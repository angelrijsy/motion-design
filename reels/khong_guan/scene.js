// Khong Guan: "isinya rengginang, bapaknya ngilang". Urban-sketch pen & wash (vendor/sketch.js), the tolak_angin engine.
// ONE concertina sketchbook; the camera glides panel to panel, cuts inside a panel on a word, one zoom direction per panel.
// The tin is OUR OWN drawing (mum + two kids at a table, an empty chair), never the real tin art or logo: labelled ILUSTRASI.
// Every beat anchored to T('word', n). Facts: script.json.sources.
import { W, H, clamp, lerp, ease, prog, hash, T, S, twos12, fbm1, paper, pen, pts, penBox, hatch, wash, dab, hand,
  handWidth, ring, arrow, figure, captionHand, startSketch, finishSketch } from '../../vendor/sketch.js';
import { track } from '../../vendor/toon.js';

let K = {};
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
  0: [[K.bapak1 - .05, 720, 1010, 1.55, 'cut']],
  2: [[K.nggak1 - .05, 450, 900, 1.16, 'cut']],
  4: [[K.bapak3 - .05, 730, 850, 1.38, 'cut']],
  5: [[K.itu2 - .05, 700, 930, 1.14, 'cut']],
  7: [[K.brand - .05, 540, 860, 1.0, 'cut']],
};
  o[0].arr = [540, 880, 1.0]; o[0].end = 1.06;
  o[1] = []; o[1].arr = [540, 880, 1.0]; o[1].end = 1.05;
  o[2].arr = [540, 880, 1.0]; o[2].end = 1.05;
  o[3] = []; o[3].arr = [540, 860, 1.04]; o[3].end = 1.08;
  o[4].arr = [540, 860, 1.0]; o[4].end = 1.04;
  o[5].arr = [540, 880, 1.0]; o[5].end = 1.05;
  o[6] = []; o[6].arr = [540, 860, 1.0]; o[6].end = 1.05;
  o[7].arr = [540, 400, 1.35]; o[7].end = 1.05;
  o[8] = []; o[8].arr = [540, 870, 1.0]; o[8].end = 1.05;
  return o; }
let CAMKEYS = null;
function camKeys() {
  const keys = [], sh = shots(), put = (t, x, y, z, e) => keys.push({ t, x, y, z, e });
  K.p.forEach((t0, i) => { const ox = PX(i), oy = PY(i), x = ox + 540, y = oy + 950, last = keys.at(-1);
    const A = sh[i]?.arr, ax = A ? ox + A[0] : x, ay = A ? oy + A[1] + 50 : y, az = A ? A[2] : 1;
    put(Math.max(0, t0 - .42), last ? last.x : ax, last ? last.y : ay, last ? last.z : az);
    put(t0 + .05, ax, ay, az, ease.inOut);
    let cur = { x: ax, y: ay, z: az };
    for (const [ts, lx, ly, z, mode] of sh[i] ?? []) {
      if (mode === 'cut') { const tc = Math.ceil(ts * 30) / 30; put(tc - .002, cur.x + 4, cur.y + 10, cur.z * 1.025, ease.inOut);
        cur = { x: ox + lx, y: oy + ly + 50, z }; put(tc, cur.x, cur.y, z); continue; }
      put(ts - .38, cur.x + 6, cur.y + 14, cur.z * 1.02, ease.inOut);
      cur = { x: ox + lx, y: oy + ly + 50, z }; put(ts, cur.x, cur.y, z, ease.inOut); }
    const nx = K.p[i + 1] ?? K.end + 1; put(nx - .42, cur.x + 6, cur.y + 16, cur.z * (sh[i]?.end ?? 1.03), ease.inOut); });
  return keys.sort((a, b) => a.t - b.t);
}
const HITS = () => [K.aneh, K.rg1, K.ngilang, K.khusus, K.belanja, K.rg3, K.meme2, K.ngisi, K.sah, K.rg4];
function camAt(t) { CAMKEYS = CAMKEYS || camKeys(); const c = track(CAMKEYS, t); c.r = Math.sin(t * .7) * .006;
  for (const h of HITS()) { const u = t - h; if (u < 0 || u > .35) continue; const a = Math.exp(-u * 13);
    c.x += 14 * a * Math.sin(u * 95); c.y += 9 * a * Math.cos(u * 80); c.z *= 1 + .025 * a; c.r += .012 * a * Math.sin(u * 60); }
  return c; }
const cam = (g, c) => { g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y); };
const on = (t, i) => t > K.p[i] - 1.2 && t < (K.p[i + 1] ?? 99) + .8;
const hop = (t, t0, h = 26) => { const u = twos12(t) - t0; return u < 0 || u > .34 ? 0 : -h * Math.sin(Math.PI * u / .34); };
const kd = (t, t0, d = .7) => prog(t, t0, t0 + d, ease.lin);
const pop = (t, t0, d = .2) => { if (t < t0) return 0; const u = t - t0; return u < d ? lerp(.55, 1.1, ease.out(u / d)) : 1 + .1 * Math.exp(-(u - d) * 12) * Math.cos((u - d) * 30); };
const fill = (g, poly, col) => { g.save(); g.fillStyle = col; g.beginPath(); poly.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore(); };
const tag = (g, txt, x, y) => hand(g, txt, x, y, 40, { col: 'rgba(51,36,26,.62)', w: 700 });

// ---------- props ----------
function rg(g, x, y, r, seed) {   // rengginang: a lumpy pale disc of stuck rice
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

// ---------- panel 0: the hook ----------
function P0(g, t) {
  wash(g, { poly: [[60, 600], [1020, 600], [1020, 1420], [60, 1420]] }, S.teal, { a: .14, seed: 1 });
  const pre = t < K.bapak1 - .05;   // after the cut only the chair matters
  if (pre) hand(g, 'Khong Guan itu...', 540, 240, 104, { align: 'center' });
  { const z = pre ? pop(t, K.aneh - .04) : 0; if (z > 0) { g.save(); g.translate(540, 390); g.scale(z, z); g.rotate(-.04); hand(g, 'ANEH.', 0, 0, 180, { col: S.red, align: 'center' }); g.restore(); } }
  const lid = prog(t, K.isi1 - .15, K.kaleng1 + .1, ease.out), n = prog(t, K.rg1 - .1, K.rg1 + .35, ease.lin);
  const ghost = prog(t, K.bapak1, K.bapak1 + .2) * (1 - prog(t, K.ngilang, K.ngilang + .12));
  const A = tin(g, t, 540, 1330, 700, { lid, fill: 'rengginang', n, art: { ghost, ring: kd(t, K.ngilang + .08, .25) } });
  { const z = pre ? pop(t, K.rg1 - .02) : 0; if (z > 0) { g.save(); g.translate(560, 545); g.scale(z, z); hand(g, 'isinya rengginang?!', 0, 0, 78, { col: S.red, align: 'center', rot: -.03 }); g.restore(); } }
  if (t > K.ngilang && t < K.ngilang + .3) { const u = (t - K.ngilang) / .3, [cx, cy] = A.chair;   // poof
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r0 = 60 + u * 120; pen(g, [[cx + Math.cos(a) * r0, cy - 60 + Math.sin(a) * r0], [cx + Math.cos(a) * (r0 + 40), cy - 60 + Math.sin(a) * (r0 + 40)]], { seed: 20 + i, lw: 5, over: 0, gap: false, col: S.ink }); } }
  { const z = pop(t, K.bapak1 + .1); if (z > 0) { g.save(); g.translate(700, 560); g.scale(z, z); hand(g, 'bapaknya?', 0, 0, 96, { col: S.red, align: 'center', rot: -.03 }); g.restore();
    arrow(g, [800, 620], [A.chair[0] + 30, A.chair[1] - 190], { k: kd(t, K.bapak1 + .2, .2), col: S.red, seed: 31, bend: 40, lw: 5 }); } }
  if (pre) tag(g, '● ILUSTRASI, bukan gambar asli kaleng', 80, 1392);
}
// ---------- panel 1: netizen theories (illustration) ----------
function P1(g, t) {
  const t0 = K.p[1];
  hand(g, 'kata netizen:', 80, 240, 96, { k: kd(t, K.netizen - .05, .4) });
  tin(g, t, 540, 1330, 420, { seed: 420, art: { ring: 1 } });
  const N = [[760, 270, 'bapaknya yang\nmotoin?', -.05, K.netizen + .15], [250, 470, 'lagi beli\nrokok?', -.07, K.sibuk], [800, 500, 'kerja di\nluar kota?', .06, K.bikin1],
    [540, 700, 'mudik\nduluan?', -.03, K.meme1], [200, 820, 'ketiduran?', .05, K.dan], [880, 820, 'bapaknya yang\nngelukis!', -.06, K.teori]];
  const sweep = prog(t, K.padahal - .25, K.padahal + .25, ease.in);
  N.forEach(([x, y, s, r, ts], i) => note(g, t, x, y, s, ts, { rot: r, out: clamp(sweep * 1.4 - i * .08) }));
  tag(g, '● ILUSTRASI: contoh meme', 80, 1392);
}
// ---------- panel 2: the painter is asked ----------
function P2(g, t) {
  const t0 = K.p[2];
  wash(g, { poly: [[0, 1260], [1080, 1250], [1080, 1480], [0, 1480]] }, S.sand, { a: .25, seed: 70 });
  pen(g, [[0, 1262], [1080, 1250]], { seed: 71, k: kd(t, t0 - .3, .5) });
  // easel + canvas showing the family painting
  for (const [a, b, s] of [[[640, 1480], [740, 560]], [[860, 1480], [760, 560]], [[750, 1480], [752, 900]]].map((p, i) => [...p, i])) pen(g, [a, b], { seed: 72 + s, lw: 4, k: kd(t, t0 - .3, .5) });
  art(g, t, 750, 790, 300, { ring: kd(t, K.bapak2 - .05, .35) });
  pen(g, [[560, 960], [940, 958]], { seed: 76, lw: 5 });
  const shrug = prog(t, K.khusus - .2, K.khusus + .05, ease.out) * (1 - prog(t, K.bern - .2, K.bern + .1));
  const paint = Math.sin(t * 9) * 12 * (1 - shrug) * (t < K.ditanya ? 1 : .2);
  figure(g, t, { x: 340, y: 1480 + hop(t, K.sih, 14), s: 1.2, dir: 1, seed: 61, shirt: S.teal, pants: S.violet, glasses: true, hair: '#A89C90', expr: t > K.nggak1 ? 'smile' : 'calm', k: kd(t, t0 - .35, .6),
    hl: { x: lerp(-64, -150, shrug), y: lerp(-212, -470, shrug) }, hr: { x: lerp(250, 150, shrug), y: lerp(-430 + paint, -470, shrug) },
    held: (g2, h) => { if (shrug < .5) { pen(g2, [[h.x - 30, h.y + 40], [h.x + 60, h.y - 40]], { seed: 77, lw: 6, over: 0, gap: false, wob: 0, col: '#7A4A2A' }); dab(g2, h.x + 66, h.y - 46, 9, S.rose, { a: .9, seed: 78 }); } } });
  // the interviewer's microphone slides in from the left
  const mic = prog(t, K.ditanya - .3, K.ditanya + .05, ease.out);
  if (mic > 0) { const mx = lerp(-120, 190, mic), my = 830; pen(g, [[mx - 260, my + 170], [mx - 30, my + 40]], { seed: 79, lw: 10, over: 0, gap: false, col: S.ink });
    pen(g, [[mx - 40, my + 46], [mx, my + 10]], { seed: 80, lw: 14, over: 0, gap: false, col: S.ink, wob: 0 }); dab(g, mx + 8, my, 26, S.ink, { a: .9, seed: 81, sq: 1 }); }
  const qa = 1 - prog(t, K.nggak1 - .1, K.nggak1 + .1);
  bubble(g, t, 300, 560, 470, 150, 'bapaknya ke mana?', { k: kd(t, K.soal - .15, .45), seed: 82, tail: -.25, a: qa, col: S.red });
  // his answer (a paraphrase, so no quote marks)
  hand(g, 'NGGAK ADA', 70, 330, 130, { k: kd(t, K.nggak1 - .05, .3), col: S.red });
  hand(g, 'alasan khusus', 70, 460, 100, { k: kd(t, K.alasan - .05, .35) });
  hand(g, '...sih.', 70 + handWidth(g, 'alasan khusus ', 100), 460, 100, { k: kd(t, K.sih - .05, .25), col: S.inkSoft });
  hand(g, 'Bernardus Prasodjo', 70, 600, 76, { k: kd(t, K.bern - .05, .45), under: true, seed: 83, underCol: S.ink });
  hand(g, 'pelukis kalengnya', 70, 690, 56, { k: kd(t, K.pelukis2 - .05, .45), col: S.inkSoft });
  if (t > K.nggak1) tag(g, 'sumber: CNBC, 28/4/2022', 440, 1310);
}
// ---------- panel 3: the real quote ----------
function P3(g, t) {
  const t0 = K.p[3];
  wash(g, { poly: [[560, 1290], [1080, 1282], [1080, 1480], [560, 1480]] }, S.sand, { a: .2, seed: 89 });
  const mx = 860, s = 1.25, lift = prog(t, K.belanja - .25, K.belanja + .1, ease.out);
  const hr = { x: lerp(60, 110, lift), y: lerp(-300, -360, lift) };
  if (t > t0 - .4) figure(g, t, { x: mx, y: 1480 + hop(t, K.ibunya2, 14), s, dir: -1, seed: 121, shirt: S.rose, pants: S.rose, bun: true, expr: 'smile', k: kd(t, t0 - .35, .6), col: kd(t, t0 - .2, .4), hl: { x: -70, y: -250 }, hr });
  const bx = mx + 70 * s, by = 1480 - 250 * s;  // basket on her other arm
  wash(g, { poly: [[bx - 70, by], [bx + 70, by], [bx + 55, by + 90], [bx - 55, by + 90]] }, S.ochre, { a: .55, seed: 125, off: 0 });
  pen(g, [[bx - 70, by], [bx + 70, by], [bx + 55, by + 90], [bx - 55, by + 90], [bx - 70, by]], { seed: 126, lw: 3, gap: false }); pen(g, pts.ell(bx, by, 60, 60, Math.PI, Math.PI * 2, 16), { seed: 127, lw: 3, over: 0, gap: false });
  tin(g, t, mx - hr.x * s - 30, 1480 + hr.y * s + 120, 210, { seed: 430 });
  hand(g, '"Yang penting', 96, 280, 96, { k: kd(t, K.yang1 - .05, .3) });
  hand(g, 'ada ibunya..."', 96, 400, 96, { k: kd(t, K.ada2 - .05, .35) });
  hand(g, '"...karena yang', 96, 540, 96, { k: kd(t, K.karena - .05, .4) });
  { const wb = handWidth(g, 'BELANJA', 112); hand(g, 'BELANJA', 96, 670, 112, { k: kd(t, K.belanja - .05, .25), col: S.red });
    hand(g, 'ibunya."', 96 + wb + 26, 670, 88, { k: kd(t, K.ibunya2 - .05, .3) });
    ring(g, 96 + wb / 2, 672, wb / 2 + 30, 72, { k: kd(t, K.belanja + .15, .35), seed: 128, lw: 6 }); }
  tag(g, '— Bernardus Prasodjo (CNBC Indonesia, 2022)', 96, 780);
}
// ---------- panel 4: the mum was painted on purpose; the dad simply wasn't ----------
function P4(g, t) {
  const t0 = K.p[4];
  for (const [a, b, i] of [[[260, 1480], [420, 1180]], [[820, 1480], [660, 1180]], [[540, 1480], [540, 1190]]].map((p, i) => [...p, i])) pen(g, [a, b], { seed: 140 + i, lw: 5, k: kd(t, t0 - .3, .4) });
  const mum = prog(t, K.ibunya3 - .05, K.dilukis1 + .15, ease.lin);
  const ghost = prog(t, K.bapak3 - .05, K.bapak3 + .3) * (1 - prog(t, K.dilukis2 + .15, K.dilukis2 + .7));
  const A = art(g, t, 540, 870, 600, { mum, ghost, x: kd(t, K.nggak2 - .02, .35) });
  pen(g, [[90, 1182], [990, 1178]], { seed: 145, lw: 6 });
  if (mum > 0 && mum < 1) { const [bx, by] = A.mum, ox = Math.sin(t * 22) * 50, oy = Math.cos(t * 17) * 70;   // a brush paints her in
    pen(g, [[bx + ox, by + oy], [bx + ox + 170, by + oy - 230]], { seed: 146, lw: 12, over: 0, gap: false, wob: 0, col: '#7A4A2A' }); dab(g, bx + ox, by + oy, 14, S.rose, { a: .95, seed: 147 }); }
  if (t < K.bapak3 - .05) { hand(g, 'ibunya:', 70, 300, 90, { k: kd(t, K.ibunya3 - .05, .3) });
    hand(g, 'sengaja dilukis', 70 + handWidth(g, 'ibunya: ', 90), 300, 90, { k: kd(t, K.sengaja - .05, .4), col: S.teal, under: true, underCol: S.teal, seed: 148 });
    tick(g, 940, 290, 36, kd(t, K.dilukis1, .2), 149); }
  hand(g, 'bapaknya?', 420, 360, 104, { k: kd(t, K.bapak3 - .02, .3), col: S.red });
  hand(g, 'nggak ikut dilukis.', 420, 480, 84, { k: kd(t, K.nggak2 - .05, .45) });
}
// ---------- panel 5: rengginang was never the brand's idea; it was the mums ----------
function P5(g, t) {
  const t0 = K.p[5];
  const pre = t < K.itu2 - .05;
  if (pre) { hand(g, 'rengginang:', 70, 250, 100, { k: kd(t, K.rg2 - .05, .35), col: S.red });
  hand(g, 'ide Khong Guan?', 70, 380, 92, { k: kd(t, K.ide - .1, .4) });
  pen(g, [[60, 386], [70 + handWidth(g, 'ide Khong Guan?', 92) + 10, 372]], { seed: 160, lw: 9, col: S.red, over: 0, gap: false, k: kd(t, K.guan2 + .1, .2) });
  hand(g, 'bukan!', 70 + handWidth(g, 'ide Khong Guan? ', 92) + 20, 380, 92, { k: kd(t, K.guan2 + .2, .25), col: S.red }); }
  tin(g, t, 290, 1250, 380, { seed: 440, lid: 1, fill: 'rengginang' });
  wash(g, { poly: [[560, 1270], [1080, 1262], [1080, 1480], [560, 1480]] }, S.sand, { a: .22, seed: 161 });
  // trash bin
  { const bx = 960, by = 1480; wash(g, { poly: [[bx - 80, by - 260], [bx + 80, by - 260], [bx + 64, by], [bx - 64, by]] }, S.olive, { a: .45, seed: 162, off: 0 });
    pen(g, [[bx - 80, by - 260], [bx - 64, by], [bx + 64, by], [bx + 80, by - 260]], { seed: 163, lw: 3.4, gap: false }); pen(g, [[bx - 96, by - 262], [bx + 96, by - 266]], { seed: 164, lw: 5 });
    for (let i = 0; i < 3; i++) pen(g, [[bx - 40 + i * 40, by - 220], [bx - 34 + i * 34, by - 30]], { seed: 165 + i, lw: 1.8, col: S.inkSoft }); }
  const grab = prog(t, K.sayang - .15, K.buang + .15, ease.inOut);
  const tx = lerp(930, 720, grab), ty = lerp(1110, 1150, grab) + Math.sin(t * 9) * 6 * (1 - grab);
  const fx = 640, s = 1.25, sh = { x: 48, y: -414 };
  if (t > K.itu2 - .35) figure(g, t, { x: fx, y: 1480 + hop(t, K.kaleng2, 16), s, dir: 1, seed: 171, col: kd(t, K.itu2 - .2, .4), shirt: S.violet, pants: S.violet, bun: true, expr: grab > .6 ? 'smile' : 'calm', k: kd(t, K.itu2 - .3, .6),
    hl: grab > .5 ? { x: (tx - 60 - fx) / s, y: (ty - 1480) / s + 10 } : { x: -64, y: -212 }, hr: { x: (tx - fx) / s, y: (ty - 1480) / s } });
  if (t > K.itu2 - .2) tin(g, t, tx, ty + 70, 170, { seed: 450, lid: 1, fill: 'empty' });
  if (t > K.sayang) { const z = pop(t, K.sayang); g.save(); g.translate(560, 640); g.scale(z, z); g.translate(-560, -640); bubble(g, t, 560, 640, 360, 140, 'sayang!', { k: 1, seed: 172, tail: .15, col: S.red, size: 70 }); g.restore(); }
  for (let i = 0; i < 3; i++) heart(g, 760 + i * 70, 860 - i * 40 + hop(t, K.kaleng2 + i * .06, 20), 22, 180 + i * 3, kd(t, K.kaleng2 + i * .06, .2));
  hand(g, 'emak-emak', 590, 520, 92, { k: kd(t, K.emak - .05, .35), under: true, seed: 173, align: 'left' });
}
// ---------- panel 6: same move twice: empty tin -> rengginang, missing dad -> meme ----------
function P6(g, t) {
  const t0 = K.p[6];
  pen(g, [[60, 870], [1020, 862]], { seed: 190, lw: 2.4, col: S.inkSoft, k: kd(t, t0, .5) });
  hand(g, 'kaleng kosong', 260, 300, 78, { k: kd(t, K.kaleng3 - .05, .4), align: 'center' });
  tin(g, t, 260, 800, 320, { seed: 460, lid: 1, fill: 'empty' });
  arrow(g, [450, 640], [640, 640], { k: kd(t, K.kita1 - .05, .25), col: S.red, seed: 191, bend: -30, lw: 6 });
  hand(g, 'isi rengginang', 830, 300, 78, { k: kd(t, K.isi2 - .05, .35), align: 'center', col: S.red });
  tin(g, t, 830, 800, 320, { seed: 470, lid: 1, fill: 'rengginang', n: prog(t, K.isi2, K.rg3 + .15, ease.lin) });
  hand(g, 'bapak nggak ada', 260, 960, 76, { k: kd(t, K.bapak4 - .05, .45), align: 'center' });
  chair(g, 260, 1390, 1.25, 192, kd(t, K.bapak4 - .2, .5));
  g.save(); g.globalAlpha = .3 * kd(t, K.nggak3 - .1, .3); figure(g, t, { x: 270, y: 1420, s: .75, dir: -1, seed: 351, col: 0 }); g.restore();
  arrow(g, [450, 1170], [640, 1170], { k: kd(t, K.kita2 - .05, .25), col: S.red, seed: 193, bend: -30, lw: 6 });
  hand(g, 'isi meme', 830, 960, 78, { k: kd(t, K.isi3 - .05, .3), align: 'center', col: S.red });
  chair(g, 830, 1390, 1.25, 194);
  [[790, 1120, 'motoin?', -.12], [900, 1180, 'beli rokok?', .1], [800, 1260, 'mudik?', .05], [880, 1060, 'ngelukis!', -.05]].forEach(([x, y, s, r], i) =>
    note(g, t, x, y, s, K.isi3 + i * .09, { rot: r, w: 220, h: 110, size: 44 }));
}
// ---------- panel 7: the takeaway ----------
function P7(g, t) {
  const t0 = K.p[7];
  { const z = pop(t, t0 - .02); if (z > 0) { g.save(); g.translate(540, 400); g.scale(z, z); hand(g, 'Kesimpulannya?', 0, 0, 120, { align: 'center' }); g.restore(); } }
  const bx = 290, by = 610, bw = 500, bh = 420, kb = kd(t, K.ruang - .2, .4);
  for (let i = 0; i < 24; i++) { const u0 = i / 24, u1 = u0 + .028, per = (u) => { const L = 2 * (bw + bh), d = u * L; return d < bw ? [bx + d, by] : d < bw + bh ? [bx + bw, by + d - bw] : d < 2 * bw + bh ? [bx + bw - (d - bw - bh), by + bh] : [bx, by + bh - (d - 2 * bw - bh)]; };
    if (u0 < kb) pen(g, [per(u0), per(u1)], { seed: 200 + i, lw: 4, over: 0, gap: false, col: t > K.ngisi ? S.red : S.ink }); }
  hand(g, 'ruang kosong', 540, 820, 70, { k: kd(t, K.ruang - .05, .4), align: 'center', col: 'rgba(51,36,26,.4)' });
  hand(g, 'brand', 540, 560, 76, { k: kd(t, K.brand - .05, .3), align: 'center' });
  if (t > K.brand - .3) figure(g, t, { x: 150, y: 1480, s: 1.05, dir: 1, seed: 211, col: kd(t, K.brand - .15, .3), shirt: S.olive, pants: S.violet, expr: 'smile', k: kd(t, K.brand - .3, .6), hl: { x: -64, y: -212 }, hr: { x: 170, y: -470 } });
  if (t > K.brand - .2) figure(g, t, { x: 930, y: 1480, s: 1.05, dir: -1, seed: 221, col: kd(t, K.brand - .05, .3), shirt: S.rose, pants: S.violet, bun: true, expr: 'smile', k: kd(t, K.brand - .2, .6), hl: { x: -64, y: -212 }, hr: { x: 170, y: -470 } });
  const items = [['rg', 360, 700], ['note', 470, 940], ['heart', 700, 700], ['rg', 620, 950], ['note', 690, 820], ['rg', 400, 860]];
  items.forEach(([k, x, y], i) => { const ts = lerp(K.sering, K.ngisi, i / (items.length - 1)) - .1, p = prog(t, ts - .25, ts, ease.out); if (p <= 0) return;
    const sx = i % 2 ? 790 : 290, sy = 980, cx = lerp(sx, x, p), cy = lerp(sy, y, p) - Math.sin(Math.PI * p) * 140;
    if (k === 'rg') rg(g, cx, cy, 50, 230 + i * 5); else if (k === 'heart') heart(g, cx, cy, 34, 240 + i); else note(g, t, cx, cy, 'meme', ts - .25, { w: 170, h: 100, size: 44, rot: (i % 2 ? .1 : -.1) }); });
  hand(g, 'orang ikut ngisi', 540, 1140, 84, { k: kd(t, K.orang - .05, .5), align: 'center', col: S.red, under: true, seed: 250 });
}
// ---------- panel 8: the debate ----------
function P8(g, t) {
  const t0 = K.p[8];
  wash(g, { poly: [[30, 500], [530, 500], [530, 1420], [30, 1420]] }, S.teal, { a: .16, arrive: { x: 270, y: 800, r: lerp(0, 1100, prog(t, K.biskuit - .3, K.biskuit + .3)) }, seed: 260 });
  wash(g, { poly: [[550, 500], [1050, 500], [1050, 1420], [550, 1420]] }, S.ochre, { a: .2, arrive: { x: 810, y: 800, r: lerp(0, 1100, prog(t, K.rg4 - .3, K.rg4 + .3)) }, seed: 261 });
  pen(g, [[540, 500], [544, 960]], { seed: 262, lw: 3.4, k: kd(t, K.isinya - .2, .4) });
  hand(g, 'kaleng Khong Guan', 540, 250, 96, { k: kd(t, K.kaleng4 - .05, .45), align: 'center' });
  hand(g, 'yang', 280, 380, 96, { k: kd(t, K.sah - .25, .15), align: 'center' });
  { const z = pop(t, K.sah - .04); if (z > 0) { g.save(); g.translate(540, 380); g.scale(z, z); g.rotate(-.08); hand(g, 'SAH', 0, 0, 120, { align: 'center', col: S.red });
    pen(g, pts.ell(0, 4, 118, 66, 0, Math.PI * 2, 30), { seed: 263, lw: 6, col: S.red, over: 0, gap: false }); g.restore(); } }
  hand(g, 'isinya...', 810, 380, 96, { k: kd(t, K.isinya - .05, .3), align: 'center' });
  { const z = pop(t, K.biskuit - .03); if (z > 0) { g.save(); g.translate(270, 600); g.scale(z, z); hand(g, 'BISKUIT', 0, 0, 104, { align: 'center', col: '#1F6F67' }); g.restore();
    for (let i = 0; i < 5; i++) { const p = prog(t, K.biskuit + i * .05, K.biskuit + .2 + i * .05, ease.out); if (p > 0) biscuit(g, 130 + (i % 3) * 140 + (i > 2 ? 70 : 0), 740 + (i > 2 ? 110 : 0) - (1 - p) * 60, 56, 270 + i * 4); } } }
  { const z = pop(t, K.rg4 - .03); if (z > 0) { g.save(); g.translate(810, 600); g.scale(z, z); hand(g, 'RENGGINANG', 0, 0, 92, { align: 'center', col: S.red }); g.restore();
    for (let i = 0; i < 5; i++) { const p = prog(t, K.rg4 + i * .05, K.rg4 + .2 + i * .05, ease.out); if (p > 0) rg(g, 670 + (i % 3) * 140 + (i > 2 ? 70 : 0), 740 + (i > 2 ? 110 : 0) - (1 - p) * 60, 58, 290 + i * 4); } } }
  tin(g, t, 540, 1330, 380, { seed: 480, lid: 1, fill: 'half', hb: prog(t, K.biskuit, K.biskuit + .25, ease.out), hr: prog(t, K.rg4, K.rg4 + .25, ease.out) });
  { const k = kd(t, K.komen - .1, .3), b = Math.sin(Math.max(0, t - K.komen) * 9) * 14 * (t > K.komen ? 1 : 0);
    arrow(g, [930, 1060 + b], [930, 1370 + b], { k, col: S.red, seed: 264, bend: 0, lw: 9 });
    hand(g, 'komen', 930, 1000 + b, 80, { k, col: S.red, align: 'center' }); }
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
  build: async () => { anchors(); },
  draw: (g, t) => scene(g, t),
  overlay: (g, t) => { captionHand(g, t, { keys: KEYS, y: 1480, size: 82 }); finishSketch(g); },
});
