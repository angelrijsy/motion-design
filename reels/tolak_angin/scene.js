// Tolak Angin: "Dokter bilang penyakit ini nggak ada... tapi kita tetep beli obatnya."
// Mid-century classroom-film look (vendor/mid.js), same series look as pocari_sweat.
// One hero all the way through: Anto (mustard shirt) has masuk angin, turns away from jamu, gets "pinter", says
// "masuk angin", gets kerokan. Every station change goes through a round object (head mirror, magnifier, oval photo,
// 1998 medallion, Anto's glasses, the robot's eye); the end is a two-colour split. Every beat anchored to T('word').
import { W, H, clamp, lerp, ease, prog, hash, T, twos, arrive, leave, kick, M, P, SLAB, SANS, cel, inkLine, stroke, plane,
  star4, starburst, rays, slabText, sansText, slam, captionCard, chip, medallion, bubble, person, iris, startMid, finish,
  loadImg, imgCel } from '../../vendor/mid.js';

let K = {}, PIMG = null, POUT = null;
const KEYS = new Set(['nggak', 'ada', 'tetep', 'angin', 'kedokteran', 'ketemu', 'tolak', '1998', 'pintar', 'pinter', 'kuno',
  'kampung', 'ngoreksi', 'ai', 'bener', 'manusia', 'kerokan']);
function anchors() {
  K = {
    nggak1: T('nggak'), ada: T('ada'), tapi1: T('tapi'), tetep: T('tetep'), beli: T('beli'), obat1: T('obatnya'),
    namanya: T('Namanya'), masuk1: T('masuk'), angin1: T('angin'), di: T('Di'), buku: T('buku'), kedokteran: T('kedokteran'),
    nggak2: T('nggak', 2), ketemu: T('ketemu'), tapi2: T('tapi', 2), puluhan: T('puluhan'), tahun1: T('tahun'), jualin: T('jualin'),
    obat2: T('obatnya', 2), tolak1: T('Tolak'), angin2: T('angin', 2), dulu: T('Dulu'), jamu1: T('jamu'), dianggap: T('dianggap'),
    minuman1: T('minuman'), orang1: T('orang'), tua: T('tua'), minuman2: T('minuman', 2), kampung: T('kampung'), terus: T('Terus'),
    y1998: T('1998'), mereka1: T('mereka'), keluarin: T('keluarin'), tagline: T('tagline'), orang2: T('Orang', 2),
    pintar1: T('Pintar'), minumT: T('Minum'), tolak2: T('Tolak', 2), angin3: T('angin', 3), tiba: T('Tiba-tiba'),
    minum2: T('minum', 2), kuno: T('kuno'), lagi: T('lagi'), tapi3: T('tapi', 3), pinter: T('pinter'), nggak3: T('nggak', 3),
    dan: T('Dan'), perhatiin: T('perhatiin'), nggak4: T('nggak', 4), pernah: T('pernah'), ngoreksi1: T('ngoreksi'),
    bilang2: T('bilang', 2), masuk2: T('masuk', 2), angin4: T('angin', 4), mereka3: T('mereka', 3), ikut: T('ikut'),
    masuk3: T('masuk', 3), angin5: T('angin', 5), ai1: T('AI'), gitu: T('gitu'), ai2: T('AI', 2), dilatih: T('dilatih'),
    bener: T('bener'), jadi1: T('jadi'), ngoreksi2: T('ngoreksi', 2), cuma: T('Cuma'), sesama: T('sesama'), manusia: T('manusia'),
    ngikutin: T('ngikutin'), bahasa: T('bahasa'), jadi2: T('jadi', 2), tim1: T('tim'), orang3: T('orang', 3), pintar2: T('pintar', 2),
    tim2: T('tim', 2), kerokan: T('kerokan'),
  };
  K.end = window.WORDS_DATA.duration;
}
function cam(g, c) { g.translate(W / 2, H / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }
const scr = (c, wx, wy) => ({ x: W / 2 + (wx - c.x) * c.z, y: H / 2 + (wy - c.y) * c.z });
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < .1 ? Math.abs(p - .05) / .05 : 1; };

// ---------- cast ----------
// Anto: the one hero (mustard shirt). o: x, y, s, dir, eyes, mouth, brow, hl, hr, glasses, cap, sq, tilt, cheeks, held
function anto(g, t, o) {
  const tc = twos(t);
  person(g, tc, { seed: 11, garment: M.mustard, collar: M.cream, hair: M.ink, hairFront: true, blink: blinkAt(t, 1), ...o });
  if (o.cap) { // graduation cap (mortarboard) over the hair, tassel lags
    const s = o.s ?? 1, d = o.dir ?? 1, hx = o.x, hy = o.y - 507 * s * (1 + (o.sq ?? 0)) - 64 * s;
    g.save(); g.translate(hx, hy); g.rotate((o.tilt ?? 0) * d);
    cel(g, P.poly([[-95 * s, 0], [0, -34 * s], [95 * s, 0], [0, 34 * s]]), M.ink, { t: tc, seed: 71, lw: 3 });
    cel(g, P.rr(-48 * s, 0, 96 * s, 40 * s, 8 * s), M.ink, { t: tc, seed: 72, line: false });
    const sw = Math.sin(t * 3) * .25; stroke(g, P.quad([60 * s, 2 * s], [70 * s + sw * 20, 40 * s], [62 * s + sw * 30, 70 * s]), 4, M.mustard, tc, 73);
    g.restore();
  }
}
function shiverLines(g, t, x, y, s, k = 1) {
  if (k <= .01) return; const tc = twos(t);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const ox = x + sd * (120 + i * 22) * s, oy = y - (380 - i * 40) * s;
    g.save(); g.globalAlpha = k; stroke(g, P.open([[ox, oy], [ox + sd * 14 * s, oy + 10 * s], [ox, oy + 20 * s], [ox + sd * 14 * s, oy + 30 * s]]), 3.5, M.ink, tc, 80 + i); g.restore(); }
}
// the product: the client's photo when present (vector-outlined cel), else a drawn generic sachet (no logo)
function sachet(g, tc, x, y, s = 1, seed = 5) {
  if (PIMG) { imgCel(g, tc, PIMG, x, y, 230 * s, { seed, poly: POUT && POUT.poly }); return; }
  const w = 130 * s, h = 200 * s;
  const body = g2 => { g2.beginPath(); const n = 8; g2.moveTo(x - w / 2, y - h);
    for (let i = 1; i <= n; i++) g2.lineTo(x - w / 2 + w * i / n, y - h + (i % 2 ? 8 * s : 0));
    g2.lineTo(x + w / 2, y); for (let i = n - 1; i >= 0; i--) g2.lineTo(x - w / 2 + w * i / n, y - (i % 2 ? 0 : 8 * s)); g2.closePath(); };
  cel(g, body, M.cream, { t: tc, seed, lw: 4 });
  cel(g, P.rr(x - w / 2, y - h * .62, w, h * .34, 0), M.mustard, { t: tc, seed: seed + 1, line: false });
  cel(g, P.blob(x, y - h * .45, 22 * s, 30 * s, seed, .1), M.olive, { t: tc, seed: seed + 2, lw: 3 });
  stroke(g, P.open([[x, y - h * .62], [x, y - h * .28]]), 2.5, M.ink, tc, seed + 3);
}

// ---------- S1: clinic, the hook ----------
const DOC = { x: 330, y: 1480, s: 1.05 }, ANTO1 = { x: 800, y: 1490, s: 1.0 };
function S1cam(t) { const p = prog(t, K.tapi1 - .15, K.tapi1 + .3, ease.inOut); return { x: lerp(540, 680, p), y: lerp(1000, 1060, p), z: .95 + prog(t, 0, .5, ease.outExpo) * .05 + p * .28, r: 0 }; }
const MIRROR = () => ({ x: DOC.x + 8 * DOC.s, y: DOC.y - 575 * DOC.s });
function S1(g, t) {
  const tc = twos(t), c = S1cam(t), kk = kick(t, [[K.nggak1, 12], [K.beli, 10]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.teal, M.teal2, 1450);
  // eye chart + counter
  cel(g, P.rr(560, 560, 210, 280, 10), M.cream, { t: tc, seed: 201 });
  [[80, 'E'], [52, 'F P'], [36, 'T O Z'], [26, 'L P E D']].reduce((y, [sz, s]) => { slabText(g, s, 665, y, sz, M.ink, null); return y + sz + 14; }, 630);
  const shrug = prog(t, K.nggak1 - .15, K.nggak1 + .1, ease.out);
  person(g, tc, { x: DOC.x, y: DOC.y, s: DOC.s, dir: 1, seed: 21, garment: M.cream, collar: M.teal2, hair: M.ink, glasses: true,
    eyes: 'dot', mouth: shrug > .5 ? 'line' : 'o', brow: shrug * .4, blink: blinkAt(t, 3), lookX: .3,
    hl: shrug > .5 ? { x: -170, y: -400 } : { x: -90, y: -240 }, hr: shrug > .5 ? { x: 170, y: -400 } : { x: 60, y: -260 } });
  const m = MIRROR(); cel(g, P.ell(m.x, m.y, 30, 30), M.blueL, { t: tc, seed: 22, lw: 4 }); cel(g, P.ell(m.x - 6, m.y - 6, 8, 8), M.cream, { t: tc, seed: 23, line: false });
  // counter + Anto, wrapped in a sarong-blanket, shivering, then slapping coins down
  cel(g, P.rr(560, 1250, 560, 230, 14), M.sand, { t: tc, seed: 24 });
  const pay = prog(t, K.beli - .12, K.beli + .05, ease.out), shake = (1 - pay) * Math.sin(t * 50) * 4;
  anto(g, t, { x: ANTO1.x + shake, y: ANTO1.y, s: ANTO1.s, dir: -1, eyes: pay > .5 ? 'wide' : 'shut', mouth: pay > .5 ? 'o' : 'wavy',
    brow: -.8, cheeks: M.tomato, hl: { x: -40, y: -330 }, hr: pay > .5 ? { x: 150, y: -250 } : { x: 40, y: -330 } });
  cel(g, P.poly([[ANTO1.x - 95, ANTO1.y - 430], [ANTO1.x + 95, ANTO1.y - 430], [ANTO1.x + 130, ANTO1.y - 230], [ANTO1.x + 40, ANTO1.y - 250], [ANTO1.x - 60, ANTO1.y - 230], [ANTO1.x - 130, ANTO1.y - 240]]), M.olive, { t: tc, seed: 25 }); // sarong draped over the shoulders
  shiverLines(g, t, ANTO1.x, ANTO1.y, ANTO1.s, 1 - pay);
  if (pay > .01) for (let i = 0; i < 3; i++) { const k = prog(t, K.beli + i * .05, K.beli + .15 + i * .05, ease.out); cel(g, P.ell(lerp(ANTO1.x - 160, 700 - i * 40, k), lerp(1150, 1236 - i * 6, k), 24, 9), M.mustard, { t: tc, seed: 26 + i, lw: 3 }); }
  g.restore();
}
function S1hud(g, t) {
  slam(g, t, [[['PENYAKIT', M.cream, M.ink, -.4], ['INI', M.cream, M.ink, -.3]], [['NGGAK ADA', M.tomato, M.ink, K.nggak1]]], 250, 120, { t1: K.tapi1 - .12, sizes: [120, 190] });
  if (t >= K.nggak1 && t < K.nggak1 + 2.5 / 30) starburst(g, W / 2, 430, 170, 300, 16, M.mustard, .2, .95);
  slam(g, t, [[['TETEP', M.cream, M.ink, K.tetep], ['BELI', M.mustard, M.ink, K.beli]], [['OBATNYA', M.cream, M.ink, K.obat1]]], 250, 140, { t1: K.namanya - .3 });
}

// ---------- S2: the medical book, a gap where "masuk angin" should be ----------
function S2cam(t) { const p = prog(t, K.di - .2, K.kedokteran + .3, ease.inOut); return { x: lerp(540, 600, p), y: lerp(1000, 1060, p), z: lerp(1.0, 1.25, p), r: 0 }; }
const LENS = { x: 640, y: 1060, r: 150 };
function S2(g, t) {
  const tc = twos(t), c = S2cam(t), kk = kick(t, [[K.ketemu, 12]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.sand, M.olive2, 1500);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) cel(g, P.rr(-40 + i * 130 + (r * 40), 560 + r * 170, 46 + (i % 3) * 14, 150, 4), [M.tomato2, M.olive, M.teal2, M.mustard][(i + r) % 4], { t: tc, seed: 210 + i + r * 9, lw: 3 });
  // the open book, pages riffling until "kedokteran"
  cel(g, P.rr(150, 880, 780, 560, 16), M.tomato2, { t: tc, seed: 230 });
  cel(g, P.rr(170, 860, 360, 560, 10), M.cream, { t: tc, seed: 231 }); cel(g, P.rr(550, 860, 360, 560, 10), M.cream, { t: tc, seed: 232 });
  const riff = 1 - prog(t, K.di, K.kedokteran, ease.out);
  for (let i = 0; i < 4; i++) { const a = ((t * 3 + i * .25) % 1) * Math.PI * riff; if (riff < .05) break; g.save(); g.translate(540, 860); g.scale(Math.cos(a), 1);
    cel(g, P.rr(0, 0, 340, 540, 8), M.cream, { t: tc, seed: 233 + i, lw: 3 }); g.restore(); }
  // index entries: M... with a blank where "MASUK ANGIN" would be
  const rows = ['Maag', 'Malaria', '', 'Migrain', 'Miopi', 'Mual'];
  rows.forEach((w, i) => { const y = 930 + i * 70; if (w) { sansText(g, w, 600, y, 40, M.ink, { align: 'left', w: 600 }); stroke(g, P.open([[790, y + 8], [880, y + 8]]), 2.5, M.inkSoft, tc, 240 + i); }
    else { g.save(); g.setLineDash([10, 10]); g.strokeStyle = M.tomato; g.lineWidth = 4; g.strokeRect(596, y - 26, 280, 52); g.restore(); } });
  for (let i = 0; i < 7; i++) stroke(g, P.open([[200, 920 + i * 64], [500, 920 + i * 64]]), 3, M.inkSoft, tc, 250 + i);
  // magnifier lands on the gap
  const lm = prog(t, K.kedokteran - .2, K.kedokteran + .3, ease.out);
  if (lm > .01) { const lx = lerp(1000, LENS.x, lm), ly = lerp(1500, LENS.y, lm);
    stroke(g, P.open([[lx + 110, ly + 110], [lx + 260, ly + 260]]), 26, M.ink, tc, 260); stroke(g, P.open([[lx + 110, ly + 110], [lx + 250, ly + 250]]), 16, M.tomato2, tc, 261);
    g.save(); g.globalAlpha = .25; cel(g, P.ell(lx, ly, LENS.r, LENS.r), M.blueL, { t: tc, seed: 262, line: false }); g.restore();
    inkLine(g, P.ell(lx, ly, LENS.r, LENS.r), { t: tc, seed: 263, lw: 12 }); }
  g.restore();
}
function S2hud(g, t) {
  slam(g, t, [[['MASUK', M.cream, M.ink, K.masuk1], ['ANGIN', M.mustard, M.ink, K.angin1]]], 300, 150, { t1: K.nggak2 - .12 });
  slam(g, t, [[['NGGAK', M.cream, M.ink, K.nggak2], ['BAKAL', M.cream, M.ink, K.nggak2 + .12]], [['KETEMU', M.tomato, M.ink, K.ketemu]]], 260, 130, { t1: K.tapi2 - .3 });
  chip(g, t, K.buku, 'Sumber: Alodokter, KlikDokter', 540, 1520, { size: 38, t1: K.tapi2 - .3 });
}

// ---------- S3: warung, sachets hanging in strips; one slides out on "Tolak Angin" ----------
function S3cam(t) { const p = prog(t, K.tolak1 - .2, K.tolak1 + .3, ease.inOut), q = prog(t, K.dulu - .45, K.dulu - .05, ease.in);
  return { x: lerp(lerp(540, 540, p), 820, q), y: lerp(lerp(1000, 1080, p), 620, q), z: lerp(lerp(1.0, 1.2, p), 1.6, q), r: 0 }; }
const OVAL = { x: 820, y: 620 };
function S3(g, t) {
  const tc = twos(t), c = S3cam(t), kk = kick(t, [[K.tolak1, 12]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.mustard, M.tomato2, 1500);
  for (let i = 0; i < 9; i++) stroke(g, P.open([[-200 + i * 170, 300], [-200 + i * 170, 1500]]), 3, M.sand, tc, 300 + i); // plank wall
  // oval old photo on the wall (the door to "dulu")
  cel(g, P.ell(OVAL.x, OVAL.y, 120, 150), M.ink, { t: tc, seed: 310, lw: 5 }); cel(g, P.ell(OVAL.x, OVAL.y, 98, 128), M.paper2, { t: tc, seed: 311, line: false });
  cel(g, P.ell(OVAL.x, OVAL.y + 20, 40, 52), M.olive2, { t: tc, seed: 312, line: false }); cel(g, P.ell(OVAL.x, OVAL.y - 50, 30, 30), M.olive2, { t: tc, seed: 313, line: false });
  // hanging sachet strips (renteng)
  const sway = i => Math.sin(t * 2 + i) * .03;
  for (let i = 0; i < 4; i++) { const x = 140 + i * 150; g.save(); g.translate(x, 420); g.rotate(sway(i)); stroke(g, P.open([[0, -120], [0, 0]]), 4, M.ink, tc, 320 + i);
    for (let k = 0; k < 4; k++) sachet(g, tc, 0, 160 + k * 165, .62, 330 + i * 4 + k); g.restore(); }
  // calendar: pages fly on "puluhan tahun"
  cel(g, P.rr(780, 860, 200, 230, 10), M.cream, { t: tc, seed: 340 }); cel(g, P.rr(780, 860, 200, 50, 10), M.tomato, { t: tc, seed: 341, line: false });
  const flip = prog(t, K.puluhan - .1, K.obat2, ease.lin), yr = Math.round(lerp(1951, 2026, flip));
  slabText(g, String(yr), 880, 990, 64, M.ink, M.mustard);
  for (let i = 0; i < 6; i++) { const p = ((flip * 6 - i) % 1 + 1) % 1; if (flip <= 0 || flip >= 1 || p > .9) continue; g.save(); g.translate(880 + p * 260, 950 - p * 420); g.rotate(p * 2 + i);
    cel(g, P.rr(-50, -40, 100, 80, 6), M.cream, { t: tc, seed: 342 + i, lw: 3 }); g.restore(); }
  // the counter, and the one sachet that slides out into the light
  cel(g, P.rr(-100, 1300, 1300, 260, 10), M.sand, { t: tc, seed: 350 });
  const out = prog(t, K.tolak1 - .15, K.tolak1 + .2, ease.out);
  if (out > .01) { starburst(g, 540, 1080, 180 * out, 260 * out, 16, M.cream, t * .3, 1); }
  g.save(); g.translate(540, lerp(1500, 1300, out)); g.scale(lerp(.8, 1.9, out), lerp(.8, 1.9, out)); sachet(g, tc, 0, 0, 1, 360); g.restore();
  g.restore();
}
function S3hud(g, t) {
  slam(g, t, [[['PULUHAN', M.cream, M.ink, K.puluhan], ['TAHUN', M.cream, M.ink, K.tahun1]]], 300, 120, { t1: K.tolak1 - .25 });
  slam(g, t, [[['TOLAK', M.cream, M.ink, K.tolak1]], [['ANGIN', M.mustard, M.ink, K.angin2]]], 260, 170, { t1: K.dulu - .4 });
}

// ---------- S4: "dulu": a sepia kampung, grandma with the jamu basket, young Anto turns away ----------
function S4cam(t) { const p = prog(t, K.dulu, K.kampung + .3, ease.inOut); return { x: lerp(560, 520, p), y: 1000, z: lerp(1.08, 1.0, p), r: 0 }; }
function S4(g, t) {
  const tc = twos(t), c = S4cam(t), kk = kick(t, [[K.kampung, 10], [K.y1998, 16]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, '#E3D2AE', '#B8A27A', 1430);
  // kampung houses (joglo-ish roofs), all sepia
  for (let i = 0; i < 3; i++) { const x = 60 + i * 380; cel(g, P.poly([[x - 40, 900], [x + 140, 760], [x + 320, 900]]), '#9C7F57', { t: tc, seed: 400 + i });
    cel(g, P.rr(x, 900, 280, 300, 6), '#CDB48A', { t: tc, seed: 404 + i }); cel(g, P.rr(x + 100, 1040, 80, 160, 6), '#7A6244', { t: tc, seed: 408 + i, line: false }); }
  // grandma with the jamu gendong basket on her back
  const gm = { x: 330, y: 1470, s: .98 };
  cel(g, P.ell(gm.x - 110, gm.y - 330, 110, 120), '#A78A5E', { t: tc, seed: 420 });
  for (let i = 0; i < 4; i++) cel(g, P.rr(gm.x - 170 + i * 34, gm.y - 470, 26, 90, 8), '#E9DFC8', { t: tc, seed: 421 + i, lw: 3 });
  const offer = prog(t, K.jamu1 - .2, K.jamu1 + .2, ease.out);
  person(g, tc, { x: gm.x, y: gm.y, s: gm.s, dir: 1, seed: 431, garment: '#B5705A', collar: '#E9DFC8', hair: '#CFCBC2', bun: true, hairFront: true,
    skin: '#E2BE96', eyes: 'dot', mouth: 'smile', brow: .1, blink: blinkAt(t, 4), hl: { x: -80, y: -240 }, hr: { x: lerp(80, 220, offer), y: lerp(-240, -330, offer) },
    held: (g2, h) => { if (offer > .3) { cel(g2, P.rr(h.x - 26, h.y - 90, 52, 90, 6), '#7A6244', { t: tc, seed: 432 }); } } });
  // young Anto: wrinkles his nose on "orang tua", turns away on "kampung"
  const turn = prog(t, K.kampung - .1, K.kampung + .15, ease.out), yuck = prog(t, K.orang1 - .1, K.orang1 + .15, ease.out);
  anto(g, t, { x: 790 + turn * 60, y: 1480, s: .9, dir: turn > .5 ? 1 : -1, eyes: yuck > .5 ? 'shut' : 'dot', mouth: yuck > .5 ? 'wavy' : 'line', brow: yuck * .8,
    hl: { x: -70, y: -240 }, hr: yuck > .5 && turn < .5 ? { x: 120, y: -420 } : { x: 70, y: -240 } });
  // sepia grain + vignette so it reads as an old photo
  g.restore();
  g.save(); const vg = g.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .72); vg.addColorStop(0, 'rgba(90,60,30,0)'); vg.addColorStop(1, 'rgba(90,60,30,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); g.restore();
  // the "KAMPUNG" rubber stamp
  const st = arrive(t, K.kampung, .12, 2.4);
  if (st.on && t < K.y1998 + .6) { g.save(); g.translate(560, 820); g.scale(st.s, st.s); g.rotate(-.16); g.globalAlpha = .92;
    g.lineWidth = 10; g.strokeStyle = M.tomato; g.strokeRect(-290, -80, 580, 160); slabText(g, 'KAMPUNG', 0, 6, 110, M.tomato, null); g.restore(); }
}
function S4hud(g, t) {
  chip(g, t, K.dulu, 'DULU', 540, 200, { size: 54, bg: M.ink, col: M.cream, t1: K.y1998 + .3 });
  slam(g, t, [[['MINUMAN', M.cream, M.ink, K.minuman1]], [['ORANG TUA', M.mustard, M.ink, K.orang1]]], 330, 130, { t1: K.terus - .1 });
}

// ---------- S5/S6: 1998: the billboard gets pasted up, then the camera tilts down to "pinter" Anto in the street ----------
function S56cam(t) { const dn = prog(t, K.tiba - .35, K.tiba + .25, ease.inOut), cap = prog(t, K.pinter - .3, K.pinter + .1, ease.inOut);
  return { x: lerp(540, lerp(560, 580, cap), dn), y: lerp(900, lerp(1760, 1720, cap), dn), z: lerp(1.0, lerp(1.0, 1.3, cap), dn), r: 0 }; }
const GLASS = { x: 565, y: 1629 };  // Anto faces left (dir -1): eyes mirror to the left of his centre
function S56(g, t) {
  const tc = twos(t), c = S56cam(t), kk = kick(t, [[K.orang2, 8], [K.angin3, 14], [K.pinter, 10]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  g.fillStyle = M.blueL; g.fillRect(-2000, -2000, 5000, 3300);           // sky
  for (let i = 0; i < 4; i++) cel(g, P.blob(120 + i * 300, 300 + (i % 2) * 70, 110, 40, i, .1), M.cream, { t: tc, seed: 500 + i, line: false });
  g.fillStyle = M.sand; g.fillRect(-2000, 1300, 5000, 800); g.fillStyle = '#B8A27A'; g.fillRect(-2000, 2140, 5000, 900); // wall + pavement
  // billboard on two posts
  stroke(g, P.open([[260, 1300], [260, 1000]]), 22, M.ink, tc, 510); stroke(g, P.open([[820, 1300], [820, 1000]]), 22, M.ink, tc, 511);
  cel(g, P.rr(70, 420, 940, 600, 14), M.cream, { t: tc, seed: 512, lw: 6 });
  // paste roller sweeps across on "keluarin satu tagline"; the real tagline lands word by word
  const roll = prog(t, K.keluarin - .1, K.orang2 - .05, ease.inOut);
  if (roll > 0 && roll < 1) { const rx = lerp(80, 1000, roll); stroke(g, P.open([[rx, 430], [rx, 1010]]), 30, M.mustard, tc, 513); stroke(g, P.open([[rx, 720], [rx + 160, 1180]]), 10, M.ink, tc, 514); }
  const words = [['ORANG', K.orang2, 560, M.ink], ['PINTAR', K.pintar1, 700, M.tomato], ['MINUM', K.minumT, 840, M.ink], ['TOLAK ANGIN', K.tolak2, 950, M.teal2]];
  words.forEach(([w, t0, y, col], i) => { const A = arrive(t, t0, .14, 1.4); if (!A.on) return; g.save(); g.translate(540, y); g.scale(A.s, A.s); g.rotate(-.02 + (i % 2) * .03);
    slabText(g, w, 0, 0, i === 3 ? 96 : 120, col, i === 1 ? M.mustard : null); g.restore(); });
  // 1998 on a sticker in the corner of the billboard
  const st = arrive(t, K.y1998 + .4, .14, 1.6); if (st.on) { g.save(); g.translate(930, 470); g.scale(st.s, st.s); g.rotate(.2); cel(g, P.ell(0, 0, 70, 70), M.tomato, { t: tc, seed: 515 }); slabText(g, '1998', 0, 4, 40, M.cream, null); g.restore(); }
  // the street below: Anto now with glasses, cap and the sachet, proud
  const sip = prog(t, K.minum2 - .15, K.minum2 + .15, ease.out), proud = t > K.pinter;
  if (t > K.tiba - .45) anto(g, t, { x: 600, y: 2140, s: 1.0, dir: -1, glasses: true, cap: true, eyes: proud ? 'shut' : 'dot', mouth: proud ? 'smile' : (sip > .5 && sip < 1 ? 'o' : 'line'), brow: .3,
    hl: { x: -90, y: -240 }, hr: { x: lerp(120, 50, sip), y: lerp(-300, -470, sip) }, held: (g2, h) => sachet(g2, tc, h.x + 10, h.y + 60, .55, 520) });
  // KUNO: crossed out on "lagi"; PINTER? on "pinter"
  const kn = arrive(t, K.kuno, .14, 1.5); if (kn.on && t < K.dan) { g.save(); g.translate(270, 1620); g.scale(kn.s, kn.s); g.rotate(-.08);
    cel(g, P.rr(-160, -60, 320, 120, 14), M.paper2, { t: tc, seed: 530 }); slabText(g, 'KUNO', 0, 4, 78, '#7A6244', null);
    const x = prog(t, K.lagi, K.lagi + .15, ease.out); if (x > 0) { g.lineWidth = 12; g.strokeStyle = M.tomato; g.lineCap = 'round'; g.beginPath(); g.moveTo(-140, -50); g.lineTo(-140 + 280 * x, -50 + 100 * x); g.stroke(); } g.restore(); }
  g.restore();
}
function S56hud(g, t) {
  const pt = arrive(t, K.pinter - .02, .18, 1.2); if (pt.on && t < K.dan - .2) { g.save(); g.translate(W / 2, 330); g.scale(pt.s, pt.s); g.rotate(-.03);
    if (t < K.pinter + 2.5 / 30) starburst(g, 0, 0, 180, 320, 16, M.mustard, .2, .95); slabText(g, 'PINTER?', 0, 0, 190, M.cream, M.tomato); g.restore(); }
}

// ---------- S7/S8: classroom: the teacher's red pen never corrects; then the AI robot does ----------
function S78cam(t) { const r = prog(t, K.ai1 - .3, K.ai1 + .3, ease.inOut), st = prog(t, K.ngoreksi2 - .3, K.ngoreksi2 + .1, ease.inOut);
  return { x: lerp(lerp(540, 600, r), 520, st), y: lerp(1000, 1060, st), z: lerp(1.0, 1.2, st), r: 0 }; }
const ROBOT_EYE = () => ({ x: 830, y: 760 });
function robotX(t) { return lerp(1500, 830, arrive(t, K.ai1 - .1, .5, 1).k); }
function S78(g, t) {
  const tc = twos(t), c = S78cam(t), kk = kick(t, [[K.ai1, 12], [K.ngoreksi2, 14]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.olive, M.olive2, 1480);
  cel(g, P.rr(90, 300, 900, 420, 14), '#33463A', { t: tc, seed: 600, lw: 6 }); // blackboard
  for (let i = 0; i < 3; i++) stroke(g, P.open([[160, 380 + i * 90], [160 + 300 + i * 120, 380 + i * 90]]), 5, M.cream, tc, 601 + i);
  cel(g, P.rr(150, 1220, 780, 60, 10), M.sand, { t: tc, seed: 610 }); // desk
  // Anto at the desk, his paper says "masuk angin"
  anto(g, t, { x: 380, y: 1500, s: .95, dir: 1, glasses: true, eyes: t > K.ngoreksi2 ? 'wide' : 'dot', mouth: t > K.masuk2 && t < K.angin4 + .3 ? 'o' : 'line',
    brow: t > K.ngoreksi2 ? .6 : 0, hl: { x: -60, y: -260 }, hr: { x: 120, y: -270 } });
  cel(g, P.rr(470, 1150, 260, 80, 6), M.cream, { t: tc, seed: 611, lw: 3 }); sansText(g, 'masuk angin', 600, 1192, 34, M.ink, { w: 600 });
  // the teacher (before the robot): red pen hovers... and never lands
  const robotIn = arrive(t, K.ai1 - .1, .5, 1).k, tx = lerp(760, 1500, prog(t, K.ai1 - .4, K.ai1, ease.in));
  if (tx < 1400) { const hov = Math.sin(t * 6) * 10;
    person(g, tc, { x: tx, y: 1500, s: 1.0, dir: -1, seed: 621, garment: M.teal2, collar: M.cream, hair: M.ink, bun: true, hairFront: true, glasses: true,
      eyes: 'dot', mouth: t > K.ngoreksi1 ? 'smile' : 'line', brow: -.3, blink: blinkAt(t, 6), hl: { x: -80, y: -250 }, hr: { x: 200, y: -300 + hov },
      held: (g2, h) => { stroke(g2, P.open([[h.x, h.y], [h.x + 70, h.y + 60]]), 12, M.tomato, tc, 622); } }); }
  // speech bubbles: Anto says "masuk angin", the sachet answers "masuk angin" too
  const b1 = arrive(t, K.masuk2 - .05, .2, .4), b2 = arrive(t, K.masuk3 - .05, .2, .4), bOut = prog(t, K.ai1 - .2, K.ai1, ease.in);
  if (b1.on && bOut < 1) { g.save(); g.translate(380, 870); g.scale(b1.s * (1 - bOut), b1.s * (1 - bOut)); bubble(g, tc, 0, 0, 340, 140, { seed: 630 }); sansText(g, 'masuk angin', 0, 0, 46, M.ink, { w: 600 }); g.restore(); }
  if (b2.on && bOut < 1) { g.save(); g.translate(760, 980); g.scale(b2.s * (1 - bOut), b2.s * (1 - bOut)); bubble(g, tc, 0, 0, 340, 140, { seed: 631 }); sansText(g, 'masuk angin', 0, 0, 46, M.teal2, { w: 600 }); g.restore();
    sachet(g, tc, 760, 1210, .8, 632); }
  // the AI robot rolls in, corrects: stamps SALAH and writes "dispepsia?"
  if (t > K.ai1 - .2) { const rx = robotX(t), bob = Math.sin(t * 8) * 4;
    cel(g, P.rr(rx - 120, 900 + bob, 240, 360, 26), M.cream, { t: tc, seed: 640, lw: 5 });
    cel(g, P.rr(rx - 100, 640 + bob, 200, 230, 30), M.cream, { t: tc, seed: 641, lw: 5 });
    stroke(g, P.open([[rx, 640 + bob], [rx, 580 + bob]]), 6, M.ink, tc, 642); cel(g, P.ell(rx, 572 + bob, 16, 16), M.tomato, { t: tc, seed: 643 });
    for (const e of [-1, 1]) { cel(g, P.ell(rx + e * 48, 750 + bob, 34, 34), M.ink, { t: tc, seed: 644 + e }); cel(g, P.ell(rx + e * 48, 750 + bob, 12, 12), M.mustard, { t: tc, seed: 646 + e, line: false }); }
    cel(g, P.rr(rx - 60, 980 + bob, 120, 90, 10), M.teal, { t: tc, seed: 648 }); slabText(g, t > K.bener ? '100%' : '...', rx, 1026 + bob, 34, M.cream, null);
    for (const w of [-1, 1]) cel(g, P.ell(rx + w * 80, 1280, 40, 40), M.ink, { t: tc, seed: 649 + w }); }
  const sl = arrive(t, K.ngoreksi2, .12, 2.6);
  if (sl.on) { g.save(); g.translate(600, 1190); g.scale(sl.s, sl.s); g.rotate(-.12); g.lineWidth = 8; g.strokeStyle = M.tomato; g.strokeRect(-150, -50, 300, 100); slabText(g, 'SALAH', 0, 4, 66, M.tomato, null); g.restore();
    const wr = prog(t, K.ngoreksi2 + .1, K.ngoreksi2 + .4, ease.out); g.save(); g.beginPath(); g.rect(440, 1060, 320 * wr, 60); g.clip(); slabText(g, 'dispepsia?', 600, 1090, 44, M.tomato2, null); g.restore(); }
  g.restore();
}
function S78hud(g, t) {
  slam(g, t, [[['NGGAK', M.cream, M.ink, K.nggak4], ['PERNAH', M.cream, M.ink, K.pernah]], [['NGOREKSI', M.mustard, M.ink, K.ngoreksi1]]], 250, 120, { t1: K.bilang2 - .1 });
  slam(g, t, [[['AI', M.tomato, M.ink, K.ai1]]], 280, 240, { t1: K.ai2 - .15 });
  if (t >= K.ai1 && t < K.ai1 + 2.5 / 30) starburst(g, W / 2, 280, 160, 300, 16, M.mustard, .3, .95);
  slam(g, t, [[['DILATIH', M.cream, M.ink, K.dilatih]], [['BUAT BENER', M.mustard, M.ink, K.bener]]], 250, 120, { t1: K.cuma - .3 });
}

// ---------- S9: home: kerokan, both say "masuk angin" ----------
function S9cam(t) { const p = prog(t, K.cuma, K.bahasa + .3, ease.inOut); return { x: lerp(560, 520, p), y: lerp(1000, 1060, p), z: lerp(1.0, 1.18, p), r: 0 }; }
function S9(g, t) {
  const tc = twos(t), c = S9cam(t);
  g.save(); cam(g, c);
  plane(g, M.sand, M.tomato2, 1450);
  cel(g, P.rr(80, 1250, 920, 80, 14), M.olive, { t: tc, seed: 702 }); // bench
  // Anto sits with his back half-turned: red stripes appear as mom scrapes with a coin
  anto(g, t, { x: 420, y: 1460, s: 1.0, dir: 1, eyes: 'shut', mouth: 'smile', brow: .2, hl: { x: -80, y: -240 }, hr: { x: 80, y: -240 } });
  const sc = prog(t, K.cuma, K.ngikutin, ease.lin);
  for (let i = 0; i < 4; i++) { const k = clamp(sc * 4 - i); if (k <= 0) continue; g.save(); g.globalAlpha = .85; stroke(g, P.open([[380 - 40 + i * 30, 1060], [380 - 40 + i * 30 + 20, 1060 + 150 * k]]), 9, M.tomato, tc, 710 + i); g.restore(); }
  const cx = 380 + Math.sin(t * 14) * 40 * (sc < 1 ? 1 : 0), cy = 1080 + ((t * 3) % 1) * 120;
  person(g, tc, { x: 760, y: 1460, s: 1.0, dir: -1, seed: 731, garment: M.teal2, collar: M.cream, hair: M.plum, bun: true, hairFront: true,
    eyes: 'dot', mouth: 'smile', brow: .1, blink: blinkAt(t, 8), hl: { x: -80, y: -250 }, hr: { x: 760 - cx, y: cy - 1460 } });
  cel(g, P.ell(cx, cy, 20, 20), M.mustard, { t: tc, seed: 740, lw: 3 });
  const b1 = arrive(t, K.ngikutin - .05, .2, .4), b2 = arrive(t, K.bahasa - .05, .2, .4);
  if (b1.on) { g.save(); g.translate(330, 760); g.scale(b1.s, b1.s); bubble(g, tc, 0, 0, 320, 130, { seed: 750 }); sansText(g, 'masuk angin', 0, 0, 44, M.ink, { w: 600 }); g.restore(); }
  if (b2.on) { g.save(); g.translate(780, 860); g.scale(b2.s, b2.s); bubble(g, tc, 0, 0, 320, 130, { seed: 751 }); sansText(g, 'masuk angin', 0, 0, 44, M.ink, { w: 600 }); g.restore(); }
  g.restore();
}
function S9hud(g, t) { slam(g, t, [[['SESAMA', M.cream, M.ink, K.sesama]], [['MANUSIA', M.mustard, M.ink, K.manusia]]], 280, 150, { t1: K.jadi2 - .2 }); }

// ---------- S10: the split: TIM ORANG PINTAR vs TIM KEROKAN ----------
function S10(g, t) {
  const tc = twos(t), k = prog(t, K.jadi2 - .1, K.jadi2 + .3, ease.out);
  g.save(); g.fillStyle = M.tomato; g.fillRect(-W * (1 - k), 0, W / 2 + 2, H); g.fillStyle = M.teal; g.fillRect(W / 2 + W * (1 - k), 0, W / 2, H);
  stroke(g, P.open([[W / 2, -10], [W / 2, H + 10]]), 10, M.ink, tc, 800);
  // left: pinter Anto with the sachet; right: kerokan Anto
  const L = arrive(t, K.tim1, .2, 1.3), R = arrive(t, K.tim2, .2, 1.3);
  if (L.on) { g.save(); g.translate(270, 1330); g.scale(L.s, L.s); g.translate(-270, -1330);
    anto(g, t, { x: 270, y: 1330, s: .78, dir: 1, glasses: true, cap: true, eyes: 'shut', mouth: 'smile', brow: .3, hl: { x: -90, y: -240 }, hr: { x: 110, y: -330 }, held: (g2, h) => sachet(g2, tc, h.x + 10, h.y + 40, .7, 810) }); g.restore(); }
  if (R.on) { g.save(); g.translate(810, 1330); g.scale(R.s, R.s); g.translate(-810, -1330);
    anto(g, t, { x: 810, y: 1330, s: .78, dir: -1, eyes: 'shut', mouth: 'smile', brow: .2, hl: { x: -80, y: -240 }, hr: { x: 90, y: -380 }, held: (g2, h) => cel(g2, P.ell(h.x + 10, h.y - 10, 22, 22), M.mustard, { t: tc, seed: 820, lw: 3 }) });
    for (let i = 0; i < 3; i++) stroke(g, P.open([[770 + i * 26, 1010], [790 + i * 26, 1110]]), 8, M.tomato2, tc, 821 + i); g.restore(); }
  g.restore();
}
function S10hud(g, t) {
  slam(g, t, [[['TIM', M.cream, M.ink, K.tim1]], [['ORANG', M.cream, M.ink, K.orang3]], [['PINTAR', M.mustard, M.ink, K.pintar2]]], 360, 92, { x: 270, maxW: 470, sizes: [92, 92, 104] });
  slam(g, t, [[['TIM', M.cream, M.ink, K.tim2]], [['KEROKAN', M.mustard, M.ink, K.kerokan]]], 400, 92, { x: 810, maxW: 470, sizes: [92, 104] });
  const q = arrive(t, K.kerokan + .25, .16, 1.6); if (q.on) { g.save(); g.translate(W / 2, 760); g.scale(q.s, q.s); cel(g, P.ell(0, 0, 70, 70), M.cream, { t: twos(t), seed: 830, lw: 5 }); slabText(g, '?', 0, 6, 100, M.tomato, null); g.restore(); }
}

// ---------- director: irises through round objects ----------
function scene(g, t) {
  const i12 = prog(t, K.namanya - .32, K.namanya + .1, ease.in), i23 = prog(t, K.tapi2 - .32, K.tapi2 + .1, ease.in);
  const i34 = prog(t, K.dulu - .08, K.dulu + .3, ease.in), i45 = prog(t, K.y1998 + .8, K.mereka1 - .1, ease.in);
  const i67 = prog(t, K.dan - .32, K.dan + .1, ease.in), i89 = prog(t, K.cuma - .32, K.cuma + .1, ease.in);
  if (t < K.namanya - .32) S1(g, t);
  else if (t < K.tapi2 - .32) { if (i12 < 1) { S1(g, t); const m = MIRROR(), p = scr(S1cam(t), m.x, m.y); iris(g, i12, p.x, p.y, g2 => S2(g2, t)); } else S2(g, t); }
  else if (t < K.dulu - .08) { if (i23 < 1) { S2(g, t); const p = scr(S2cam(t), LENS.x, LENS.y); iris(g, i23, p.x, p.y, g2 => S3(g2, t)); } else S3(g, t); }
  else if (t < K.y1998 + .8) { if (i34 < 1) { S3(g, t); const p = scr(S3cam(t), OVAL.x, OVAL.y); iris(g, i34, p.x, p.y, g2 => S4(g2, t), '#7A6244'); } else S4(g, t);
    medallion(g, t, K.y1998, 540, 1000, 170, '1998', { burst: M.mustard, plate: M.tomato }); }
  else if (t < K.dan - .32) { if (i45 < 1) { S4(g, t); medallion(g, t, K.y1998, 540, 1000, 170, '1998', { burst: M.mustard, plate: M.tomato }); iris(g, i45, 540, 1000, g2 => S56(g2, t), M.cream); } else S56(g, t); }
  else if (t < K.cuma - .32) { if (i67 < 1) { S56(g, t); const p = scr(S56cam(t), GLASS.x, GLASS.y); iris(g, i67, p.x, p.y, g2 => S78(g2, t)); } else S78(g, t); }
  else if (t < K.jadi2 - .1) { if (i89 < 1) { S78(g, t); const e = ROBOT_EYE(), p = scr(S78cam(t), robotX(t) + 48, e.y); iris(g, i89, p.x, p.y, g2 => S9(g2, t)); } else S9(g, t); }
  else { S9(g, t); S10(g, t); }
}
function hud(g, t) {
  if (t < K.namanya - .1) S1hud(g, t);
  else if (t < K.tapi2 - .1) S2hud(g, t);
  else if (t < K.dulu) S3hud(g, t);
  else if (t < K.mereka1) S4hud(g, t);
  else if (t < K.dan - .1) S56hud(g, t);
  else if (t < K.cuma - .1) S78hud(g, t);
  else if (t < K.jadi2 - .1) S9hud(g, t);
  else S10hud(g, t);
}

startMid({
  build: async () => { anchors(); try { PIMG = await loadImg('./footage/product.png'); POUT = await (await fetch('./footage/product_outline.json')).json(); } catch (e) { PIMG = null; } },
  draw: (g, t) => { scene(g, t); },
  overlay: (g, t) => { hud(g, t); captionCard(g, t, { keys: KEYS, y: 1660 }); finish(g, t); },
  blurSamples: 1,
});
