// Tolak Angin: "Dokter bilang penyakit ini nggak ada... tapi kita tetep beli obatnya."
// Urban-sketch pen & wash (vendor/sketch.js). The film is ONE concertina sketchbook ("Buku sketsa: penyakit yang nggak
// ada"); the camera glides down the strip panel to panel: a true one-take. Line before colour; the "dulu" memory is
// ink only (colour withheld); colour floods in when the tagline arrives. Humans write by hand; the AI robot types.
// One hero, Anto (ochre shirt). Every beat anchored to T('word'). Facts: see script.json.sources.
import { W, H, clamp, lerp, ease, prog, hash, T, S, HAND, TYPE, twos12, fbm1, paper, pen, pts, penBox, hatch, wash, dab, hand,
  handWidth, ring, arrow, figure, captionHand, startSketch, finishSketch } from '../../vendor/sketch.js';
import { track, loadImg } from '../../vendor/toon.js';

let K = {}, PIMG = null;
const PH = 1750, PX = i => (i % 2 ? 40 : -40), PY = i => i * PH;   // panel i occupies local (0..1080, 0..1750) at (PX, PY)
const KEYS = new Set(['nggak', 'ada', 'tetep', 'angin', 'kedokteran', 'ketemu', 'tolak', 'pintar', 'pinter', 'kuno', 'kampung',
  'ngoreksi', 'ai', 'bener', 'manusia', 'kerokan']);
function anchors() {
  const A = (w, n = 1) => T(w, n);
  K = { nggak1: A('nggak'), ada: A('ada'), tapi1: A('tapi'), tetep: A('tetep'), beli: A('beli'), obat1: A('obatnya'),
    namanya: A('Namanya'), masuk1: A('masuk'), angin1: A('angin'), di: A('Di'), buku: A('buku'), kedokteran: A('kedokteran'),
    nggak2: A('nggak', 2), ketemu: A('ketemu'), tapi2: A('tapi', 2), puluhan: A('puluhan'), tahun: A('tahun'), jualin: A('jualin'),
    obat2: A('obatnya', 2), tolak1: A('Tolak'), angin2: A('angin', 2), dulu: A('Dulu'), jamu1: A('jamu'), dianggap: A('dianggap'),
    minuman1: A('minuman'), orang0: A('orang'), kampung: A('kampung'), terus: A('Terus'),
    keluarin: A('keluarin'), tagline: A('tagline'), orang1: A('orang', 2), pintar1: A('Pintar'), minum1: A('Minum'),
    tolak2: A('Tolak', 2), angin3: A('angin', 3), tiba: A('Tiba-tiba'), minum2: A('minum', 2), kuno2: A('kuno'), lagi: A('lagi'),
    pinter: A('pinter'), nggak3: A('nggak', 3), dan: A('Dan'), nggak4: A('nggak', 4), pernah: A('pernah'), ngoreksi1: A('ngoreksi'),
    masuk2: A('masuk', 2), angin4: A('angin', 4), masuk3: A('masuk', 3), angin5: A('angin', 5), ai1: A('AI'), gitu: A('gitu'),
    ai2: A('AI', 2), bener: A('bener'), ngoreksi2: A('ngoreksi', 2), cuma: A('Cuma'), sesama: A('sesama'), manusia: A('manusia'),
    ngikutin: A('ngikutin'), mereka2: A('mereka', 2), jadi1: A('jadi', 1), bilang2: A('bilang', 2), mereka3: A('mereka', 3), dilatih: A('dilatih'), bahasa: A('bahasa'), jadi2: A('jadi', 2), tim1: A('tim'), orang3: A('orang', 3), pintar2: A('pintar', 2),
    tim2: A('tim', 2), kerokan: A('kerokan') };
  K.end = window.WORDS_DATA.duration;
  // panel start times (the camera arrives a beat before the first word)
  K.p = [0, K.namanya, K.tapi2, K.dulu, K.terus, K.tiba, K.dan, K.cuma, K.jadi2];
}
// ---------- camera: glides down the strip; slow push while dwelling; tiny hand-held roll ----------
// shots inside a panel (panel-local focus x, y, zoom), each a quick eased move landing ON the word
function shots() { const o = {
  // grammar: inside a panel the zoom only goes one way (slow push or hold). A new framing is a hard CUT on a word, never zoom in-out-in.
  0: [],
  1: [[K.di - .05, 540, 900, 1.0, 'cut']],
  2: [[K.tolak1 - .05, 540, 900, 1.0, 'cut']],
  3: [[K.jamu1 - .05, 500, 940, 1.08], [K.kampung - .05, 600, 940, 1.08]],
  5: [[K.pinter - .05, 450, 880, 1.22]],
  6: [[K.mereka2 - .05, 540, 880, 1.0, 'cut'], [K.bilang2 - .05, 450, 920, 1.15, 'cut'], [K.mereka3 - .05, 600, 920, 1.15], [K.ai1 - .1, 540, 880, 1.0, 'cut'], [K.ai2 - .05, 870, 1150, 1.45, 'cut'], [K.jadi1 - .05, 540, 820, 1.06, 'cut']],
  7: [[K.ngikutin - .05, 540, 900, 1.12]],
};
  o[0].arr = [540, 800, 1.0]; o[0].end = 1.06;  // hook: whole claim + both figures, one slow push from frame 0
  o[1].arr = [540, 560, 1.25]; o[1].end = 1.08; // book: close on the headline, CUT wide on "Di buku", then a slow push to the ring
  o[2].arr = [285, 750, 1.32];      // warung: close on the calendar, CUT wide as the brand blooms on "Tolak"
  o[6].arr = [560, 1100, 1.6];      // classroom opens close on the red pencil that never lands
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
      if (mode === 'cut') {                                                       // hold (tiny push), then a hard cut on the frame grid
        const tc = Math.ceil(ts * 30) / 30; put(tc - .002, cur.x + 4, cur.y + 10, cur.z * 1.025, ease.inOut);
        cur = { x: ox + lx, y: oy + ly + 50, z }; put(tc, cur.x, cur.y, z); continue; }
      put(ts - .38, cur.x + 6, cur.y + 14, cur.z * 1.02, ease.inOut);           // slow drift, then a quick move onto the word
      cur = { x: ox + lx, y: oy + ly + 50, z }; put(ts, cur.x, cur.y, z, ease.inOut); }
    const nx = K.p[i + 1] ?? K.end + 1; put(nx - .42, cur.x + 6, cur.y + 16, cur.z * (sh[i]?.end ?? 1.03), ease.inOut); });
  return keys.sort((a, b) => a.t - b.t);
}
function camAt(t) { CAMKEYS = CAMKEYS || camKeys(); const c = track(CAMKEYS, t); c.r = Math.sin(t * .7) * .006; return c; }
const cam = (g, c) => { g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y); };
const on = (t, i) => t > K.p[i] - 1.2 && t < (K.p[i + 1] ?? 99) + .8;          // panel visible range (culling)
const hop = (t, t0, h = 26) => { const u = twos12(t) - t0; return u < 0 || u > .34 ? 0 : -h * Math.sin(Math.PI * u / .34); };
const kd = (t, t0, d = .7) => prog(t, t0, t0 + d, ease.lin);                    // draw-on progress

// the product: the client's sachet photo, sitting inside a sketched outline. Ink first; the photo arrives like a wash
// (a ragged circle grows from the centre) when colK > 0. y = bottom centre. o: {flip, tape, rot}
function sachet(g, t, x, y, s = 1, seed = 5, colK = 1, o = {}) {
  const w = 230 * s, h = PIMG ? w * PIMG.naturalHeight / PIMG.naturalWidth : w * .6;
  g.save(); g.translate(x, y - h / 2); g.rotate(o.rot ?? (-.03 + hash(seed) * .06)); if (o.flip) g.scale(-1, 1);
  const lw = Math.max(1.4, 2.4 * Math.min(1, s * 1.4));
  if (colK > 0) wash(g, { poly: [[-w / 2 + 10, -h / 2 + 12], [w / 2 + 10, -h / 2 + 12], [w / 2 + 10, h / 2 + 12], [-w / 2 + 10, h / 2 + 12]] }, S.ink, { a: .14 * colK, seed: seed + 9, off: 0, rim: 0 });
  if (colK > 0) { g.save(); const r = colK * Math.hypot(w, h) * .62; g.beginPath();
    for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr = r * (1 + fbm1(i * .5 + seed) * .12); i ? g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.clip(); if (PIMG) g.drawImage(PIMG, -w / 2, -h / 2, w, h); else { g.fillStyle = S.sachet; g.fillRect(-w / 2, -h / 2, w, h); } g.restore(); }
  const zz = xx => Array.from({ length: 7 }, (_, i) => [xx + (i % 2 ? 6 * s : 0), -h / 2 + h * i / 6]);
  pen(g, pts.line(-w / 2, -h / 2, w / 2, -h / 2), { seed, lw, over: 3 }); pen(g, pts.line(-w / 2, h / 2, w / 2, h / 2), { seed: seed + 1, lw, over: 3 });
  pen(g, zz(-w / 2), { seed: seed + 2, lw, gap: false, over: 1 }); pen(g, zz(w / 2), { seed: seed + 3, lw, gap: false, over: 1 });
  if (colK <= 0 || !PIMG) { pen(g, pts.line(-w * .3, -h * .05, w * .3, -h * .05), { seed: seed + 4, lw: lw * .8, col: S.inkSoft }); pen(g, pts.line(-w * .22, h * .15, w * .22, h * .15), { seed: seed + 5, lw: lw * .8, col: S.inkSoft }); }
  if (o.tape) for (const sd of [-1, 1]) { g.save(); g.translate(sd * w * .42, -h * .5); g.rotate(sd * .5); g.globalAlpha = .75; g.fillStyle = '#EDE3C8'; g.fillRect(-36, -14, 72, 28); g.globalAlpha = 1; g.restore(); }
  g.restore();
}
const bubble = (g, t, x, y, w, h, txt, o = {}) => { const k = o.k ?? 1; if (k <= 0) return;
  pen(g, [...pts.ell(x, y, w / 2, h / 2, Math.PI * .62, Math.PI * 2.5, 36), [x + (o.tail ?? -.2) * w, y + h * .9]], { seed: o.seed ?? 21, lw: 2.6, k: clamp(k * 1.6), gap: false, over: 2 });
  hand(g, txt, x, y, o.size ?? 62, { k: clamp(k * 1.6 - .6), align: 'center', col: o.col ?? S.ink, font: o.font, w: o.w }); };

// ---------- panel 0: clinic (the hook) ----------
function P0(g, t) {
  const tb = twos12(t);
  wash(g, { poly: [[40, 560], [1040, 560], [1040, 1490], [40, 1490]] }, S.teal, { a: .2, arrive: { x: 300, y: 1000, r: lerp(800, 1300, prog(t, 0, .7)) }, seed: 1 });
  hand(g, 'Kata dokter, penyakit ini...', 50, 230, 86);                                         // frame 0 carries the claim
  { const k = 1, z = 1 + .16 * Math.exp(-twos12(t) * 9) * Math.cos(twos12(t) * 18) + .1 * Math.exp(-Math.max(0, t - K.nggak1) * 9) * (t >= K.nggak1); g.save(); g.translate(540, 410); g.scale(z, z); g.rotate(-.05 * Math.exp(-twos12(t) * 9) * Math.cos(twos12(t) * 18)); g.translate(-540, -410);
    hand(g, 'NGGAK ADA!', 540, 410, 168, { k, col: S.red, align: 'center' }); { const w = handWidth(g, 'NGGAK ADA!', 168); pen(g, [[540 - w / 2, 498], [540, 504], [540 + w / 2, 494]], { seed: 3, lw: 8, col: S.red, over: 10, k: prog(t, K.ada - .05, K.ada + .2, ease.lin) }); } g.restore(); }
  sachet(g, t, 540, 1168, .5, 8, 0, { rot: .06 });                               // the product stays a mystery until 'Tolak Angin'
  g.save(); { const q = 1 + .07 * Math.sin(twos12(t) * 7); g.translate(540, 1132); g.scale(q, q); g.rotate(.05 * Math.sin(twos12(t) * 5)); g.translate(-540, -1132); }
  dab(g, 540, 1132, 62, S.cream, { a: .97, seed: 12, sq: 1 }); pen(g, pts.ell(540, 1132, 62, 62), { seed: 13, lw: 3, over: 0, gap: false });
  pen(g, [...pts.ell(540, 1116, 18, 17, Math.PI * 1.05, Math.PI * 2.35, 12), [540, 1142], [540, 1150]], { seed: 14, lw: 7, col: S.red, over: 0, gap: false, boil: twos12(t) }); dab(g, 540, 1170, 6, S.red, { a: .95, seed: 15, sq: 1 }); g.restore();
  // little counter between them
  penBox(g, 470, 1170, 250, 40, { seed: 4 }); pen(g, [[490, 1210], [490, 1480]], { seed: 5 }); pen(g, [[700, 1210], [700, 1480]], { seed: 6 });
  hatch(g, 495, 1215, 200, 260, { seed: 7 });
  const shrug = prog(t, K.nggak1 - .15, K.nggak1 + .1, ease.out);
  figure(g, t, { x: 290, y: 1480, s: 1.35, dir: 1, seed: 31, shirt: S.cream, coat: '#E6EEF0', pants: S.violet, glasses: true, mirror: true, steth: true,
    hl: { x: lerp(-64, -150, shrug), y: lerp(-212, -470, shrug) + 28 * prog(t, K.nggak1 - .4, K.nggak1 - .15) * (1 - shrug) }, hr: { x: lerp(64, 150, shrug), y: lerp(-212, -470, shrug) + 28 * prog(t, K.nggak1 - .4, K.nggak1 - .15) * (1 - shrug) }, sq: hop(t, K.nggak1 - .1, .02) });
  // Anto shivering in a sarong, then the coins land
  const pay = prog(t, K.beli - .15, K.beli + .05, ease.out), sh = (1 - pay) * Math.sin(t * 48) * 7;
  figure(g, t, { x: 840 + sh, y: 1480, s: 1.3, dir: -1, seed: 41, shirt: S.ochre, pants: S.violet, expr: 'frown',
    hl: { x: -10, y: -275 + Math.sin(t * 30) * 4 }, hr: pay > .5 ? { x: 150, y: -240 } : { x: 28, y: -270 + Math.sin(t * 30 + 1) * 4 } });
  wash(g, { poly: [[760 + sh, 900], [925 + sh, 900], [965 + sh, 1210], [720 + sh, 1210]] }, S.olive, { a: .55, seed: 42 });
  pen(g, [[765 + sh, 905], [725 + sh, 1205]], { seed: 43, boil: tb }); pen(g, [[920 + sh, 905], [960 + sh, 1205]], { seed: 44, boil: tb });
  for (let i = 0; i < 4; i++) pen(g, [[770 + i * 45 + sh, 1205], [785 + i * 45 + sh, 1090]], { seed: 47 + i, boil: tb, lw: 1.6, col: S.inkSoft });
  if (pay < .9) for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) pen(g, [[840 + sd * (140 + i * 26), 960 + i * 50], [840 + sd * (158 + i * 26), 978 + i * 50], [840 + sd * (140 + i * 26), 996 + i * 50]], { seed: 45 + i, boil: tb, lw: 2.6, over: 1, gap: false });
  for (let i = 0; i < 3; i++) { const k = prog(t, K.beli + i * .06, K.beli + .16 + i * .06, ease.out); if (k <= 0) continue; const cx = lerp(650, 560 + i * 44, k), cy = 1158;
    dab(g, cx, cy, 20, S.ochre, { a: .75, seed: 50 + i }); pen(g, pts.ell(cx, cy, 20, 9), { seed: 52 + i, lw: 2.4, over: 0, gap: false }); }
  hand(g, 'tapi tetep beli!', 560, 650, 76, { k: kd(t, K.tetep - .05, .4), col: S.red, rot: -.04, align: 'center' });
  arrow(g, [560, 700], [580, 1120], { k: kd(t, K.beli - .05, .25), col: S.red, seed: 55, bend: 30, lw: 4 });
  for (let j = 0; j < 3; j++) pen(g, [[868 + sh, 868 + j * 13], [896 + sh, 878 + j * 13]], { seed: 56 + j, lw: 4, col: S.red, over: 0, gap: false });   // old kerokan streaks on his nape
}
// ---------- panel 1: the medical book, a blank where "masuk angin" should be ----------
function P1(g, t) {
  const t0 = K.p[1];
  hand(g, 'MASUK ANGIN', 170, 210, 108, { k: kd(t, K.namanya - .1, .45) });
  hand(g, '= ?', 790, 210, 108, { k: kd(t, K.angin1 - .05, .2), col: S.red });
  wash(g, { poly: [[120, 440], [960, 420], [970, 1400], [110, 1420]] }, S.rose, { a: .32, arrive: { x: 540, y: 900, r: lerp(0, 950, prog(t, K.namanya + .1, K.namanya + .9)) }, seed: 61 });
  penBox(g, 120, 440, 420, 960, { seed: 62, k: kd(t, t0 - .35, .5) }); penBox(g, 540, 440, 420, 960, { seed: 63, k: kd(t, t0 - .2, .5) });
  hand(g, 'Buku Kedokteran', 160, 540, 60, { k: kd(t, t0 + .1, .4), w: 700 });
  for (let i = 0; i < 6; i++) pen(g, pts.line(160, 640 + i * 110, 500, 640 + i * 110 + (i % 2) * 4), { seed: 64 + i, lw: 1.6, col: S.inkSoft, k: kd(t, t0 - .1 + i * .06, .3) });
  ['Maag', 'Malaria', '', 'Migrain', 'Miopi', 'Morbili'].forEach((w, i) => { const y = 580 + i * 130;
    if (w) hand(g, w, 590, y, 70, { k: kd(t, t0 + i * .08, .25), w: 600 });
    else pen(g, pts.line(590, y + 26, 900, y + 22), { seed: 70, lw: 2, col: S.inkSoft, k: kd(t, t0 + i * .08, .25) }); });
  ring(g, 745, 840, 205, 64, { k: kd(t, K.kedokteran - .05, .45), seed: 71, lw: 5 });
  hand(g, 'nggak', 170, 940, 96, { k: kd(t, K.nggak2 - .05, .3), col: S.red, rot: -.08 }); hand(g, 'ketemu!', 170, 1060, 96, { k: kd(t, K.ketemu - .05, .3), col: S.red, rot: -.08 });
  arrow(g, [420, 960], [580, 860], { k: kd(t, K.ketemu + .2, .25), col: S.red, seed: 72, bend: -20, lw: 4 });
  hand(g, 'Alodokter: "bukan istilah medis', 140, 330, 52, { k: kd(t, K.namanya + .4, .5), w: 600 });
  hand(g, 'dan bukan pula suatu penyakit"', 140, 390, 52, { k: kd(t, K.namanya + .8, .5), w: 600 });
}
// ---------- panel 2: warung, sachet strips are the one coloured thing ----------
function P2(g, t) {
  const t0 = K.p[2], tb = twos12(t);
  hand(g, 'puluhan tahun!', 70, 200, 100, { k: kd(t, K.puluhan - .05, .5) });
  hand(g, 'TOLAK ANGIN', 70, 380, 150, { k: kd(t, K.tolak1 - .05, .45), col: S.red, under: true, seed: 111 });
  pen(g, [[300, 650], [650, 530], [1010, 650]], { seed: 80, k: kd(t, t0 - .35, .5), lw: 3.4 });       // warung roof
  penBox(g, 330, 650, 660, 680, { seed: 81, k: kd(t, t0 - .25, .6) }); penBox(g, 330, 1270, 660, 80, { seed: 82, k: kd(t, t0, .4) });
  hatch(g, 340, 1350, 640, 130, { seed: 83, k: kd(t, t0 + .2, .5) });
  const col = prog(t, K.tolak1 - .2, K.tolak1 + .5);
  for (let i = 0; i < 3; i++) { const x = 470 + i * 190, sw = Math.sin(t * 2 + i) * 4; pen(g, [[x, 660], [x + sw, 700]], { seed: 90 + i, boil: tb });
    for (let j = 0; j < 4; j++) sachet(g, t, x + sw, 822 + j * 112, .75, 100 + i * 5 + j, clamp(col * 3 - Math.hypot(i - 1, j - 1.5) * .5), { rot: 0 }); }
  // calendar on the wall: 1940 -> 2026 on "puluhan tahun ... obatnya"
  const fl = prog(t, K.puluhan - .1, K.obat2, ease.inOut), yr = Math.round(lerp(1940, 2026, fl));
  penBox(g, 100, 560, 160, 150, { seed: 110, k: kd(t, t0 - .2, .4) }); pen(g, [[100, 600], [260, 600]], { seed: 112, k: kd(t, t0, .3) });
  hand(g, String(yr), 180, 655, 62, { k: kd(t, t0, .3), w: 700, col: S.red, align: 'center' });
  hand(g, 'sejak 1940', 180, 755, 52, { k: kd(t, K.tahun, .4), col: S.ink, w: 700, align: 'center' });
  figure(g, t, { x: 190, y: 1480, s: 1.2, dir: 1, seed: 41, shirt: S.ochre, pants: S.violet, k: kd(t, t0 - .3, .6), hl: { x: -64, y: -212 }, hr: { x: 200, y: -400 } });
}
// ---------- panel 3: "dulu": ink only, colour withheld (memory) ----------
function P3(g, t) {
  const t0 = K.p[3];
  hand(g, 'dulu...', 60, 150, 110, { k: kd(t, t0 - .1, .4), col: S.inkSoft });
  for (let i = 0; i < 3; i++) { const x = 60 + i * 340, o = { col: S.inkSoft, lw: 2.2 };
    pen(g, [[x, 780], [x + 140, 660], [x + 280, 780]], { ...o, seed: 120 + i, k: kd(t, t0 + i * .1, .5) });
    penBox(g, x + 20, 780, 240, 260, { ...o, seed: 124 + i, k: kd(t, t0 + .2 + i * .1, .5) }); }
  pen(g, [[0, 1480], [1080, 1470]], { seed: 129, col: S.inkSoft, lw: 2.2 });
  // grandma with a jamu-gendong basket offers a glass; young Anto turns away
  const offer = prog(t, K.jamu1 - .2, K.jamu1 + .2, ease.out);
  pen(g, pts.ell(185, 1060, 80, 100), { seed: 130 }); hatch(g, 125, 990, 120, 140, { seed: 131, gap: 20 });
  for (let i = 0; i < 4; i++) pen(g, [[145 + i * 26, 975], [145 + i * 26, 905]], { seed: 132 + i, lw: 2.4 });
  figure(g, t, { x: 300, y: 1480, s: 1.25, dir: 1, seed: 141, col: 0, bun: true, expr: 'smile', hl: { x: -70, y: -300 }, hr: { x: lerp(70, 200, offer), y: lerp(-250, -350, offer) } });
  if (offer > .3) { const gx = 300 + 200 * 1.25, gy = 1480 - 350 * 1.25; penBox(g, gx - 18, gy - 70, 36, 64, { seed: 142, lw: 2.4 }); }
  const turn = prog(t, K.kampung - .1, K.kampung + .15, ease.out);
  figure(g, t, { x: 820 + turn * 50, y: 1480, s: 1.2, dir: turn > .5 ? 1 : -1, seed: 41, col: 0, expr: 'frown',
    hl: { x: -64, y: -212 }, hr: turn < .5 && t > K.minuman1 ? { x: 120, y: -440 } : { x: 64, y: -212 } });
  hand(g, '"minuman orang', 330, 330, 88, { k: kd(t, K.minuman1 - .05, .5) });
  hand(g, 'kampung"', 400, 460, 88, { k: kd(t, K.kampung - .05, .4) });
  pen(g, [[390, 492], [760, 482]], { seed: 150, lw: 5, col: S.red, k: kd(t, K.kampung + .3, .25) });
}
// ---------- panel 4: the tagline; colour floods the page ----------
function P4(g, t) {
  const t0 = K.p[4], ar = { x: 540, y: 700, r: lerp(0, 1500, prog(t, K.orang1 - .1, K.minum1 + .4)) };
  for (const poly of [[[0, 260], [1080, 260], [1080, 420], [0, 420]], [[0, 420], [100, 420], [100, 1040], [0, 1040]], [[980, 420], [1080, 420], [1080, 1040], [980, 1040]], [[0, 1040], [1080, 1040], [1080, 1300], [0, 1300]]])
    wash(g, { poly }, S.sky, { a: .42, arrive: ar, seed: 160 + poly[0][1] });
  wash(g, { poly: [[0, 1300], [1080, 1290], [1080, 1490], [0, 1490]] }, S.sand, { a: .5, arrive: ar, seed: 167 });
  for (let i = 0; i < 2; i++) pen(g, [[300 + i * 480, 1470], [300 + i * 480, 1040]], { seed: 161 + i, lw: 5, k: kd(t, t0 - .2, .5) });
  penBox(g, 100, 420, 880, 620, { seed: 164, k: kd(t, t0 - .1, .6), lw: 4 });
  const roll = prog(t, K.keluarin - .1, K.orang1 - .05, ease.inOut), out = prog(t, K.orang1 - .05, K.orang1 + .55, ease.in);
  if (roll > 0) wash(g, { poly: [[120, 430], [lerp(120, 960, roll), 430], [lerp(120, 960, roll), 1030], [120, 1030]] }, S.cream, { a: .8, seed: 168, off: 0 });
  if (out < 1 && t > K.terus - .3) { const rx = lerp(120, 960, roll) + out * 520;
    pen(g, [[rx, 430], [rx, 1030]], { seed: 165, lw: 22, col: S.ochre, over: 0, gap: false, wob: 0 }); pen(g, [[rx, 740], [rx + 160, 1180]], { seed: 166, lw: 6 });
    figure(g, t, { x: rx + 200, y: 1480, s: 1.1, dir: -1, seed: 251, shirt: S.leaf, pants: S.violet, expr: 'calm', hl: { x: 40, y: -250 }, hr: { x: 36, y: -273 } }); }
  [['ORANG', K.orang1, 540, S.ink], ['PINTAR', K.pintar1, 680, S.red], ['MINUM', K.minum1, 820, S.ink], ['TOLAK ANGIN', K.tolak2, 950, S.teal]].forEach(([w, t1, y, c]) =>
    hand(g, w, 540, y, w.length > 6 ? 120 : 132, { k: kd(t, t1 - .08, .22), align: 'center', col: c, rot: -.01 }));
  if (t > K.tolak2 - .1) { const p = prog(t, K.tolak2 - .1, K.tolak2 + .15, ease.out); sachet(g, t, 790, 1250 + (1 - p) * 40, 1.25 * (1 + (1 - p) * .2), 169, 1, { tape: true, rot: .07 }); }
  hand(g, 'lalu keluar satu tagline:', 70, 180, 74, { k: kd(t, K.terus - .1, .7) });
}
// ---------- panel 5: street, Anto now "pinter" ----------
function P5(g, t) {
  const t0 = K.p[5];
  wash(g, { poly: [[0, 1240], [1080, 1220], [1080, 1490], [0, 1490]] }, S.sand, { a: .22, seed: 170 });
  hand(g, 'tiba-tiba...', 80, 320, 96, { k: kd(t, K.tiba - .05, .4) });
  pen(g, [[0, 1240], [1080, 1222]], { seed: 171, k: kd(t, t0 - .3, .5) });
  const sip = prog(t, K.minum2 - .15, K.minum2 + .15, ease.out);
  const proud = prog(t, K.pinter - .1, K.pinter + .12, ease.out);
  figure(g, t, { x: 780, y: 1480 + hop(t, K.lagi, 18) + hop(t, K.pinter, 28), s: 1.35, dir: -1, seed: 41, shirt: S.ochre, pants: S.violet, glasses: true, cap: true, expr: 'smile', k: kd(t, t0 - .35, .6),
    hl: { x: -64, y: -212 }, hr: { x: lerp(lerp(110, 90, sip), 150, proud), y: lerp(lerp(-300, -400, sip), -520, proud) }, held: (g2, h) => sachet(g2, t, h.x + 20, h.y + 36, .42, 175, 1, { flip: true, rot: -.5 }) });
  hand(g, 'kuno', 80, 560, 130, { k: kd(t, K.kuno2 - .05, .3) });
  pen(g, [[60, 510], [370, 610]], { seed: 176, lw: 8, col: S.red, k: kd(t, K.lagi, .2) });
  hand(g, 'pinter?', 70, 840, 160, { k: kd(t, K.pinter - .05, .3), col: S.red, rot: -.08 });
  ring(g, 290, 840, 280, 125, { k: kd(t, K.pinter + .2, .35), seed: 177, lw: 5 });
  arrow(g, [575, 870], [650, 760], { k: kd(t, K.pinter + .45, .25), col: S.red, seed: 178, bend: -30, lw: 4 });
}
// ---------- panel 6: classroom; the teacher's red pen never lands; then the AI robot (ruler-straight, types) ----------
function P6(g, t) {
  const t0 = K.p[6];
  wash(g, { poly: [[90, 220], [990, 220], [990, 560], [90, 560]] }, '#3E5446', { a: .75, arrive: { x: 540, y: 400, r: lerp(0, 700, prog(t, t0 - .2, t0 + .6)) }, seed: 180 });
  penBox(g, 90, 220, 900, 340, { seed: 181, k: kd(t, t0 - .3, .5), lw: 3.4 });
  hand(g, 'nggak pernah', 140, 320, 96, { k: kd(t, K.nggak4 - .05, .35), col: S.cream });
  hand(g, 'ngoreksi', 140, 460, 112, { k: kd(t, K.ngoreksi1 - .05, .35), col: '#F0C3B8', under: true, underCol: S.cream, seed: 182 });
  const wipe = prog(t, K.ai1 - .05, K.ai1 + .45, ease.inOut);                  // the board is wiped when the AI arrives
  if (wipe > 0) { g.save(); g.fillStyle = '#445544'; g.fillRect(100, 232, 880 * wipe, 318); if (wipe < 1) { const ex = 100 + 880 * wipe; g.fillStyle = S.sand; g.fillRect(ex - 34, 300 + 40 * Math.sin(wipe * 18), 68, 150); } g.globalAlpha = .25; g.fillStyle = S.cream;
    g.restore(); }
  hand(g, 'AI: PASTI NGOREKSI', 540, 320, 66, { font: TYPE, w: 700, align: 'center', col: S.cream, rot: 0, k: prog(t, K.ai1 + .5, K.ai1 + 2.0, ease.lin) });
  hand(g, '(kata gue)', 990, 600, 58, { align: 'right', col: S.ink, k: kd(t, K.ai2, .3) });
  figure(g, t, { x: 330 - 14 * prog(t, K.ngoreksi2, K.ngoreksi2 + .08, ease.out), y: 1480 + hop(t, K.ngoreksi2, 16), s: 1.2, dir: 1, seed: 41, shirt: S.ochre, pants: S.violet, glasses: true, expr: t > K.ngoreksi2 ? 'shock' : 'calm', hl: { x: -60, y: -260 }, hr: { x: 120, y: -270 } });
  { g.save(); g.fillStyle = S.paper; g.globalAlpha = .9; g.fillRect(122, 1232, 516, 248); g.restore(); }
  penBox(g, 120, 1230, 520, 40, { seed: 183, k: kd(t, t0, .5) }); hatch(g, 130, 1270, 500, 210, { seed: 184, k: kd(t, t0 + .2, .5) });
  // teacher with a red pencil that hovers and never lands (leaves when the robot arrives)
  const tx = lerp(800, 1500, prog(t, K.ai1 - .5, K.ai1 - .1, ease.in));
  if (tx < 1400) { const hov = Math.sin(t * 6) * 10;
    figure(g, t, { x: tx, y: 1480, s: 1.25, dir: -1, seed: 191, shirt: S.teal, pants: S.violet, bun: true, glasses: true, expr: 'smile', hl: { x: -64, y: -212 }, hr: { x: 200, y: -330 + hov },
      held: (g2, h) => pen(g2, [[h.x - 10, h.y + 10], [h.x + 70, h.y + 60]], { seed: 192, lw: 9, col: S.red, over: 0, gap: false, wob: 0 }) }); }
  const bOut = prog(t, K.ai1 - .25, K.ai1, ease.in);
  bubble(g, t, 330, 640, 400, 150, 'masuk angin', { k: kd(t, K.masuk2 - .05, .4), seed: 193, tail: -.05 });
  sachet(g, t, 560, 1228, .75, 196, 1);
  if (t > K.masuk3 - .2) bubble(g, t, 760, 640, 400, 150, 'masuk angin', { k: kd(t, K.masuk3 - .05, .4) * (1 - prog(t, K.ai1 - .7, K.ai1 - .35, ease.lin)), seed: 195, tail: -.45, col: S.sachet2 });
  // the robot: drawn with a ruler (no wobble), labels typed
  if (t > K.ai1 - .3) { const rx = lerp(1450, 820, prog(t, K.ai1 - .3, K.ai1 + .25, ease.out)), straight = { wob: 0, over: 0, gap: false, lw: 3.4 };
    const box = (x, y, w, h, s) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]].forEach((q, i) => pen(g, pts.line(...q), { ...straight, seed: s + i }));
    wash(g, { poly: [[rx - 120, 920], [rx + 120, 920], [rx + 120, 1280], [rx - 120, 1280]] }, '#B9C3C9', { a: .6, seed: 200, off: 2 });
    wash(g, { poly: [[rx - 95, 720], [rx + 95, 720], [rx + 95, 900], [rx - 95, 900]] }, '#B9C3C9', { a: .6, seed: 201, off: 2 });
    box(rx - 120, 920, 240, 360, 201); box(rx - 95, 720, 190, 180, 205); pen(g, pts.line(rx - 20, 900, rx - 20, 920), straight); pen(g, pts.line(rx + 20, 900, rx + 20, 920), straight);
    for (const e of [-1, 1]) { pen(g, pts.ell(rx + e * 45, 800, 28, 28), { ...straight, seed: 209 + e }); dab(g, rx + e * 45, 800, 12, S.ochre, { a: .85, seed: 211 + e }); }
    pen(g, pts.line(rx, 720, rx, 670), { ...straight, seed: 213 }); dab(g, rx, 662, 14 + 8 * (Math.floor(t * 6) % 2) * (t > K.ai2), S.red, { a: .85, seed: 214 });
    for (const w of [-1, 1]) pen(g, pts.ell(rx + w * 80, 1310, 36, 36), { ...straight, seed: 215 + w });
    hand(g, 'AI', rx, 1030, 80, { font: TYPE, w: 700, align: 'center', rot: 0, k: kd(t, K.ai1, .2) });
    hand(g, 'BENER', rx, 1160, 64, { font: TYPE, w: 700, align: 'center', col: S.ink, rot: 0, k: kd(t, K.bener - .05, .3) }); }
  // the correction: a typed strip slapped over the board, and a SALAH stamp on the bubble
  const st = prog(t, K.ngoreksi2 - .02, K.ngoreksi2 + .1, ease.lin);
  if (st > 0) { const z = st < 1 ? lerp(1.9, .9, st) : 1 - .1 * Math.exp(-(t - K.ngoreksi2 - .1) * 18) * Math.cos((t - K.ngoreksi2 - .1) * 40), sk = st >= 1 ? Math.exp(-(t - K.ngoreksi2 - .1) * 14) * Math.sin(t * 90) * 6 : 0;
    g.save(); g.translate(560 + sk, 770); g.rotate(-.12); g.scale(z * .75, z * .75); g.globalAlpha = .94;
    g.lineWidth = 7; g.strokeStyle = S.red; g.strokeRect(-140, -46, 280, 92); g.font = `700 72px ${TYPE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = S.red; g.fillText('SALAH', 0, 4); g.restore();
    pen(g, [[200, 642], [460, 636]], { wob: 0, over: 0, gap: false, lw: 5, col: S.red, k: prog(t, K.ngoreksi2 - .02, K.ngoreksi2 + .1, ease.lin) }); }
  const sp = prog(t, K.bener - .05, K.bener + .1, ease.out);
  if (sp > 0) { g.save(); g.translate(540, 462); g.rotate(-.025); const z = 1 + (1 - sp) * .15; g.scale(z, z);
    g.fillStyle = S.cream; g.fillRect(-420, -62, 840, 124); g.lineWidth = 2; g.strokeStyle = S.ink; g.strokeRect(-420, -62, 840, 124); g.restore();
    hand(g, 'BUKAN PENYAKIT.', 540, 464, 76, { font: TYPE, w: 700, align: 'center', rot: -.025, k: prog(t, K.bener + .1, K.bener + .7, ease.lin) }); }
}
// ---------- panel 7: home: kerokan, both say "masuk angin" ----------
function P7(g, t) {
  const t0 = K.p[7], tb = twos12(t);
  hand(g, 'sesama manusia', 130, 220, 124, { k: kd(t, K.sesama - .05, .5), under: true, seed: 220 });
  wash(g, { poly: [[40, 1300], [1040, 1290], [1040, 1490], [40, 1490]] }, S.ochre, { a: .16, seed: 222 });
  pen(g, [[40, 1300], [1040, 1290]], { seed: 221, k: kd(t, t0 - .3, .5) });
  figure(g, t, { x: 700, y: 1480, s: 1.25, dir: 1, seed: 41, shirt: S.skin, pants: S.violet, expr: 'smile', hl: { x: -64, y: -212 }, hr: { x: 64, y: -212 } });
  const sc = prog(t, t0, K.ngikutin, ease.lin);
  for (let j = 0; j < 7; j++) { const k = clamp(sc * 7 - j); if (k > 0) pen(g, [[632, 975 + j * 27], [632 + 42 * k, 975 + j * 27 + 22 * k]], { seed: 223 + j, lw: 7, col: S.red, over: 0, gap: false }); }
  pen(g, [[630, 965], [632, 1160]], { seed: 230, lw: 2, col: S.inkSoft });
  const cx = 660 + Math.sin(t * 14) * 30 * (sc < 1 ? 1 : 0), cy = 990 + ((t * 2.4) % 1) * 130;
  figure(g, t, { x: 380, y: 1480, s: 1.25, dir: 1, seed: 231, shirt: S.rose, pants: S.olive, bun: true, expr: 'smile', hl: { x: -64, y: -212 }, hr: { x: (cx - 380) / 1.25, y: (cy - 1480) / 1.25 } });
  dab(g, cx, cy, 18, S.ochre, { a: .85, seed: 232 }); pen(g, pts.ell(cx, cy, 18, 18), { seed: 233, boil: tb, over: 0, gap: false });
  bubble(g, t, 370, 560, 380, 140, 'masuk angin', { k: kd(t, K.ngikutin - .05, .4), seed: 234, tail: .05, col: S.red });
  bubble(g, t, 760, 600, 380, 140, 'masuk angin', { k: kd(t, K.bahasa - .05, .4), seed: 235, tail: -.05, col: S.red });
}
// ---------- panel 8: the split: tim orang pintar | tim kerokan ----------
function P8(g, t) {
  const t0 = K.p[8];
  pen(g, [[540, 120], [545, 1500]], { seed: 240, lw: 3.4, k: kd(t, t0 - .3, .5) });
  wash(g, { poly: [[20, 140], [530, 140], [530, 1500], [20, 1500]] }, S.ochre, { a: .2, arrive: { x: 270, y: 800, r: lerp(0, 1100, prog(t, t0 - .1, t0 + .7)) }, seed: 241 });
  wash(g, { poly: [[550, 140], [1060, 140], [1060, 1500], [550, 1500]] }, S.teal, { a: .2, arrive: { x: 810, y: 800, r: lerp(0, 1100, prog(t, t0 + .2, t0 + 1.0)) }, seed: 242 });
  g.save(); g.globalAlpha = .45 * prog(t, t0, t0 + .3); for (const [w, x, y, z] of [['tim', 270, 260, 100], ['orang pintar', 270, 390, 90], ['tim', 810, 260, 100], ['kerokan', 810, 390, 116]]) hand(g, w, x, y, z, { align: 'center', col: '#8A7B6C' }); g.restore();
  hand(g, 'tim', 270, 260, 100, { k: kd(t, K.tim1 - .05, .2), align: 'center' }); hand(g, 'orang pintar', 270, 390, 90, { k: kd(t, K.orang3 - .05, .35), align: 'center', col: S.red });
  hand(g, 'tim', 810, 260, 100, { k: kd(t, K.tim2 - .05, .2), align: 'center' }); hand(g, 'kerokan', 810, 390, 116, { k: kd(t, K.kerokan - .05, .3), align: 'center', col: S.red });
  figure(g, t, { x: 270, y: 1440 + hop(t, K.pintar2, 30), s: 1.05, dir: 1, seed: 41, shirt: S.ochre, pants: S.violet, glasses: true, cap: true, expr: 'smile', k: kd(t, t0 - .35, .6),
    hl: { x: -64, y: -212 }, hr: { x: 110, y: -340 }, held: (g2, h) => sachet(g2, t, h.x + 8, h.y + 50, .6, 243) });
  figure(g, t, { x: 810, y: 1440 + hop(t, K.kerokan, 30), s: 1.05, dir: -1, seed: 41, shirt: S.skin, pants: S.violet, expr: 'smile', k: kd(t, t0 - .25, .6), hl: { x: -64, y: -212 }, hr: { x: 64, y: -212 } });
  for (let j = 0, hy = hop(t, K.kerokan, 30); j < 6; j++) pen(g, [[866, 1005 + j * 27 + hy], [828, 1005 + j * 27 + 20 + hy]], { seed: 244 + j, lw: 6, col: S.red, over: 0, gap: false, k: kd(t, t0 + j * .06, .15) });
  if (t > K.kerokan - .1) { const p = prog(t, K.kerokan - .1, K.kerokan + .1, ease.out); const z = 1 + .25 * Math.exp(-Math.max(0, t - K.kerokan - .1) * 12); g.save(); g.translate(540, 800); g.scale(1.3 * z, 1.3 * z); g.translate(-540, -800);
    dab(g, 540, 800, 95 * p, S.cream, { a: .95, seed: 249, sq: 1 }); pen(g, pts.ell(540, 800, 95 * p, 95 * p), { seed: 248, lw: 3, over: 0, gap: false }); }
  pen(g, [...pts.ell(540, 775, 38, 36, Math.PI * 1.05, Math.PI * 2.35, 16), [540, 830], [540, 850]], { seed: 247, lw: 11, col: S.red, over: 0, gap: false, k: kd(t, K.kerokan, .18) });
  if (t > K.kerokan + .18) dab(g, 540, 892, 9, S.red, { a: .95, seed: 246, sq: 1 });
  if (t > K.kerokan - .1) g.restore();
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
  build: async () => { anchors(); try { PIMG = await loadImg('./footage/product.png'); } catch (e) { PIMG = null; } },
  draw: (g, t) => scene(g, t),
  overlay: (g, t) => { captionHand(g, t, { keys: KEYS, y: 1680, size: 82 }); finishSketch(g); },
});
