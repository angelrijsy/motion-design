// Pocari Sweat: "Minuman wajib pas DBD ini, lahir dari dokter yang minum infus."
// Mid-century cartoon classroom-film look (vendor/mid.js). One continuous film: stations joined by irises through
// round objects (sun, porthole, the drop/medallion) and colour-block wipes. Every beat anchored to T('word').
// Mystery rule: the product is a covered silhouette until "Pocari" (P5). Stand-in bottle, no real logo/trade dress.
import { W, H, clamp, lerp, ease, prog, hash, T, E, twos, arrive, leave, kick, M, P, SLAB, SANS, reg, cel, inkLine, stroke,
  plane, star4, starburst, rays, slabText, sansText, slam, captionCard, chip, drop, ivBag, bottle, medallion, bubble, person,
  iris, wipe, startMid, finish } from '../../vendor/mid.js';

let K = {};
const KEYS = new Set(['dbd', 'infus', 'diare', 'meksiko', 'kantong', 'pabrik', 'diminum', '1980', 'pocari', 'sweat', 'aneh',
  'sakit', '2010', 'naik', 'dehidrasi', 'takut', 'lupain', 'minum', 'apa']);

function anchors() {
  K = {
    minuman: T('Minuman'), wajib: T('wajib'), dbd: T('DBD'), lahir: T('lahir'), dari: T('dari'), infus1: T('infus'), minum1: T('minum'),
    cerita: T('Ceritanya'), peneliti: T('peneliti'), diare: T('diare'), meksiko: T('Meksiko'), dia1: T('Dia'), bedah: T('bedah'),
    minum2: T('minum', 2), kantong: T('kantong'), infus2: T('infus', 2), operasi: T('operasi'), kebetulan: T('Kebetulan'),
    pabrik: T('pabrik'), infus3: T('infus', 3), mikir: T('mikir'), gimana: T('gimana'), enak: T('enak'), diminum: T('diminum'),
    tahun1: T('Tahun'), y1980: T('1980'), lahirlah: T('lahirlah'), pocari1: T('Pocari'), sweat: T('Sweat'),
    namanya: T('Namanya'), aneh: T('aneh'), rasanya: T('rasanya'), biasa: T('biasa'), tapi: T('tapi'), kok: T('kok'),
    minuman2: T('minuman', 2), sakit: T('sakit'), tahun2: T('Tahun', 2), y2010: T('2010'), kasus: T('kasus'), naik: T('naik'),
    momen: T('momen'), pocari2: T('Pocari', 2), jangan: T('jangan'), sampe: T('sampe'), dehidrasi: T('dehidrasi'),
    dia2: T('Dia', 3), takut1: T('takut'), nemenin: T('nemenin'), takut2: T('takut', 2), lupain: T('lupain'), jujur: T('Jujur'),
    dbd3: T('DBD', 3), keluarga2: T('keluarga', 2), ngasih: T('ngasih'), minum3: T('minum', 3), apa: T('apa'),
  };
  K.end = window.WORDS_DATA.duration;
}

// world -> screen camera for one station: focus (x,y), zoom z, roll r
function cam(g, c) { g.translate(W / 2, H / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < .1 ? Math.abs(p - .05) / .05 : 1; };

// ---------- shared drawings ----------
function surgeon(g, t, x, y, s, o = {}) {
  const tc = twos(t), drinking = o.drinking ?? 1;
  const gulp = drinking * Math.max(0, Math.sin(tc * 9)) * .02;
  const level = clamp(lerp(.82, .38, prog(t, o.d0 ?? 0, o.d1 ?? 4, ease.inOut)), .3, .9);
  person(g, tc, { x, y, s, dir: 1, seed: 21, garment: M.tealL, cap: M.cream, mask: M.blueL, collar: M.teal2,
    eyes: o.eyes ?? 'shut', mouth: 'o', brow: o.brow ?? -.3, blink: blinkAt(t, 2), sq: gulp, tilt: -.05 - drinking * .04,
    hl: { x: -96, y: -250 }, hr: { x: 175, y: -520 + Math.sin(tc * 4.5) * 6 },
    held: (g2, h) => {
      // tube from the bag's port into the mouth
      const tube = P.quad([h.x, h.y + 20], [h.x + 10, h.y + 210], [46, -470]);
      stroke(g2, tube, 16, M.ink, tc, 3); stroke(g2, tube, 9, M.blueL, tc, 4);
      ivBag(g2, tc, h.x, h.y - 170, .82, { level, seed: 7 });
    } });
}
function coveredBottle(g, t, x, y, s = 1, o = {}) {
  const tc = twos(t), sway = Math.sin(tc * 2.4) * .02;
  g.save(); g.translate(x, y); g.rotate(sway); g.scale(s, s);
  cel(g, P.poly([[-95, 0], [-70, -260], [-30, -330], [30, -330], [70, -260], [95, 0]]), o.cloth ?? M.cream, { t: tc, seed: 61, lw: 4.5 });
  for (let i = 0; i < 3; i++) stroke(g, P.quad([-50 + i * 45, -20], [-45 + i * 45, -150], [-30 + i * 28, -300]), 3, M.ink, tc, 62 + i);
  // "?" tag on a string
  stroke(g, P.quad([40, -300], [90, -300], [110, -250]), 3, M.ink, tc, 65);
  cel(g, P.ell(118, -215, 38, 38), M.tomato, { t: tc, seed: 66, lw: 3.5 });
  slabText(g, '?', 118, -213, 50, M.cream, null);
  g.restore();
}

// ---------- S1: hook, operating room ----------
function S1(g, t) {
  const c = { x: 540, y: 960, z: lerp(1.32, 1.0, prog(t, 0, .7, ease.outExpo)) + prog(t, K.infus1 - .05, K.cerita, ease.inOut) * .05, r: 0 };
  const kk = kick(t, [[K.infus1, 16], [K.dbd, 8]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.teal, M.teal2, 1420);
  // OR lamp + soft cone
  g.save(); g.globalAlpha = .13; g.fillStyle = M.cream; g.beginPath(); g.moveTo(80, 660); g.lineTo(220, 660); g.lineTo(760, 1440); g.lineTo(330, 1440); g.closePath(); g.fill(); g.restore();
  stroke(g, P.open([[150, -200], [150, 560]]), 8, M.ink, t, 5);
  cel(g, P.ell(150, 640, 110, 70), M.cream, { t, seed: 6 }); cel(g, P.ell(150, 660, 70, 34), M.mustard, { t, seed: 7, lw: 3.5 });
  // trolley with the covered mystery bottle
  cel(g, P.rr(70, 1340, 250, 26, 8), M.cream, { t, seed: 8, lw: 3.5 });
  stroke(g, P.open([[100, 1366], [100, 1470]]), 6, M.ink, t, 9); stroke(g, P.open([[290, 1366], [290, 1470]]), 6, M.ink, t, 10);
  coveredBottle(g, t, 195, 1342, .78);
  surgeon(g, t, 600, 1500, 1.06, { d0: .3, d1: K.cerita, eyes: t < K.lahir ? 'wide' : 'shut' });
  // gulp bubbles in the bag
  for (let i = 0; i < 4; i++) { const p = ((twos(t) * .9 + i * .25) % 1); g.save(); g.globalAlpha = 1 - p; g.strokeStyle = M.cream; g.lineWidth = 3;
    g.beginPath(); g.arc(785 + hash(i) * 26, 770 - p * 80, 7 + i * 2, 0, Math.PI * 2); g.stroke(); g.restore(); }
  g.restore();
}
function S1hud(g, t) {
  const plate = M.ink;
  slam(g, t, [[['MINUMAN', M.cream, plate, K.minuman], ['WAJIB', M.cream, plate, K.wajib]], [['DBD', M.tomato, plate, K.dbd]]], 300, 128, { t1: K.lahir - .12 });
  slam(g, t, [[['LAHIR', M.cream, plate, K.lahir], ['DARI', M.cream, plate, K.dari]], [['INFUS?', M.mustard, plate, K.infus1 - .03]]], 300, 128, { t1: K.cerita - .2 });
}

// ---------- S2: Mexico, the diarrhea ----------
function S2(g, t) {
  const tc = twos(t), c = { x: 540, y: 980, z: lerp(1.0, 1.08, prog(t, K.cerita, K.dia1, ease.inOut)) };
  const kk = kick(t, [[K.diare, 10]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.sand, M.mustard, 1400);
  sunAt(g, t);
  const cactus = (x, y, s, seed) => { g.save(); g.translate(x, y); g.scale(s, s);
    cel(g, P.rr(-38, -380, 76, 380, 38), M.olive, { t: tc, seed });
    cel(g, P.rr(-120, -260, 50, 150, 25), M.olive, { t: tc, seed: seed + 1 }); cel(g, P.rr(-120, -150, 100, 44, 22), M.olive, { t: tc, seed: seed + 2, line: false });
    cel(g, P.rr(70, -320, 50, 170, 25), M.olive, { t: tc, seed: seed + 3 }); cel(g, P.rr(20, -190, 100, 44, 22), M.olive, { t: tc, seed: seed + 4, line: false });
    for (let i = 0; i < 4; i++) stroke(g, P.open([[-14 + i * 9, -350], [-14 + i * 9, -20]]), 2.5, M.olive2, tc, seed + 5 + i);
    g.restore(); };
  cactus(140, 1410, 1.0, 31); cactus(960, 1420, .8, 41);
  const cramp = prog(t, K.diare - .12, K.diare + .1, ease.out), exitK = leave(t, K.dia1 - .55, .4);
  const hand = { x: lerp(70, 40, cramp), y: lerp(-245, -300, cramp) };
  const shake = cramp * Math.sin(tc * 40) * 6;
  person(g, tc, { x: 540 + shake + exitK * 900, y: 1470, s: 1.22, dir: 1, seed: 71, garment: M.olive, collar: M.cream, glasses: true,
    hair: M.ink, hairFront: true, eyes: cramp > .5 ? 'wide' : 'dot', mouth: cramp > .5 ? 'wavy' : 'smile', brow: -cramp * .9,
    blink: blinkAt(t, 5), tilt: -cramp * .06 + exitK * .2, sq: -cramp * .03,
    hl: { x: -95, y: -150 }, hr: hand,
    held: (g2) => { // suitcase in the back hand (drawn with the front arm pass for simplicity)
      cel(g2, P.rr(-190, -170, 150, 110, 14), M.tomato, { t: tc, seed: 77 }); stroke(g2, P.rr(-145, -195, 60, 30, 10), 6, M.ink, tc, 78); } });
  // cramp swirls + sweat
  if (cramp > .05) for (let i = 0; i < 3; i++) {
    const a = tc * 6 + i * 2.1, r = 40 + i * 16; g.save(); g.globalAlpha = cramp; g.strokeStyle = M.ink; g.lineWidth = 4;
    g.beginPath(); g.arc(540 + exitK * 900 + 30 * 1.22, 1470 - 300 * 1.22, r, a, a + 1.6); g.stroke(); g.restore();
    drop(g, tc, 470 + i * 70 + exitK * 900, 1470 - 610 * 1.22 - ((tc * 2 + i * .3) % 1) * -60, .28, M.blueL, 90 + i);
  }
  g.restore();
}
function sunAt(g, t) {
  rays(g, 800, 600, 420, 18, M.cream, t * .15, .3);
  cel(g, P.ell(800, 600, 130, 130), M.cream, { t: twos(t), seed: 95, lw: 5 });
  cel(g, P.ell(800, 600, 95, 95), M.mustard, { t: twos(t), seed: 96, line: false });
}
function S2hud(g, t) { chip(g, t, K.meksiko - .05, 'MEKSIKO', 540, 420, { size: 44, t1: K.dia1 - .4 }); }

// ---------- S34: factory wall with the porthole (P3 inside, P4 pull back, P5 drop + 1980) ----------
function S34cam(t) {
  const back = prog(t, K.kebetulan - .1, K.kebetulan + .85, ease.inOut);
  const tilt = prog(t, K.tahun1 - .2, K.y1980, ease.inOut);
  return { x: lerp(600, 540, back), y: lerp(lerp(720, 960, back), 1000, tilt), z: lerp(1.95, 1.0, back), r: 0 };
}
function porthole(g, t, x, y, r) {
  const tc = twos(t);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
  g.translate(x, y); g.scale(r / 520, r / 520); g.translate(-540, -1000);
  plane(g, M.teal, M.teal2, 1420);
  // operating table edge + lamp: "after surgery"
  cel(g, P.rr(-40, 1250, 520, 60, 16), M.cream, { t: tc, seed: 101 }); stroke(g, P.open([[80, 1310], [80, 1500]]), 10, M.ink, tc, 102);
  cel(g, P.ell(240, 560, 130, 80), M.cream, { t: tc, seed: 103 }); cel(g, P.ell(240, 584, 84, 40), M.mustard, { t: tc, seed: 104, line: false });
  surgeon(g, t, 640, 1560, 1.3, { d0: K.minum2 - .2, d1: K.kebetulan + 1, eyes: 'shut' });
  g.restore();
  // brass ring + bolts
  g.save(); g.lineWidth = 46; g.strokeStyle = M.mustard; g.beginPath(); g.arc(x + 4, y + 4, r + 18, 0, Math.PI * 2); g.stroke(); g.restore();
  inkLine(g, P.ell(x, y, r, r), { t: tc, seed: 105, lw: 6 }); inkLine(g, P.ell(x, y, r + 42, r + 42), { t: tc, seed: 106, lw: 6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; cel(g, P.ell(x + Math.cos(a) * (r + 21), y + Math.sin(a) * (r + 21), 9, 9), M.ink, { t: tc, seed: 107 + i, line: false }); }
}
function S34(g, t) {
  const tc = twos(t), c = S34cam(t);
  const kk = kick(t, [[K.y1980, 18], [K.lahirlah, 8]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.olive, M.olive2, 1420);
  // wall rivet lines
  for (let i = 0; i < 6; i++) stroke(g, P.open([[-300, 300 + i * 220], [1400, 300 + i * 220]]), 3, M.olive2, tc, 120 + i);
  // conveyor of IV bags (P4)
  const conv = prog(t, K.pabrik - .35, K.pabrik + .1, ease.out);
  if (conv > .01) {
    g.save(); g.translate(0, (1 - conv) * 500);
    cel(g, P.rr(-200, 1330, 1500, 50, 25), M.ink, { t: tc, seed: 130, line: false });
    for (let i = 0; i < 9; i++) { const xx = ((i * 190 + (t - K.pabrik) * 160) % 1710) - 220; cel(g, P.ell(xx, 1355, 14, 14), M.mustard, { t: tc, seed: 131 + i, line: false }); }
    for (let i = 0; i < 6; i++) { const xx = ((i * 260 + (t - K.pabrik) * 160) % 1560) - 180; ivBag(g, tc, xx, 1225, .42, { level: .8, seed: 140 + i }); }
    g.restore();
  }
  // painted wall sign
  const sg = arrive(t, K.pabrik, .22, 1.8), sgOut = prog(t, K.enak - .3, K.enak - .05, ease.in);
  if (sg.on && sgOut < .99) { g.save(); g.translate(600, 380 - sgOut * 300); g.scale(sg.s, sg.s); g.globalAlpha = sg.a;
    cel(g, P.rr(-330, -62, 660, 124, 14), M.cream, { t: tc, seed: 150 }); slabText(g, 'PABRIK INFUS', 0, 4, 76, M.ink, M.mustard); g.restore(); }
  // porthole (shrinks away into the wall once the 1980 beat starts)
  const pr = 250 * (1 - prog(t, K.tahun1 - .25, K.tahun1 + .2, ease.in));
  if (pr > 4) porthole(g, t, 600, 720, pr);
  // the researcher peeking (P3) then standing beside (P4)
  const peek = prog(t, K.minum2 - .3, K.minum2 + .05, ease.out), take = prog(t, K.kantong - .05, K.kantong + .1, ease.out);
  const stand = prog(t, K.kebetulan + .3, K.kebetulan + .7, ease.out), gone = prog(t, K.tahun1 - .3, K.tahun1, ease.in);
  if (peek > .01 && gone < .99) {
    const px = lerp(410, 150, stand), py = lerp(1440 + (1 - peek) * 300, 1480, stand) + gone * 900;
    person(g, tc, { x: px, y: py, s: lerp(.95, .92, stand), dir: 1, seed: 71, garment: M.olive, collar: M.cream, glasses: true, hair: M.ink, hairFront: true,
      eyes: take > .5 ? 'wide' : 'dot', mouth: take > .5 ? 'o' : 'line', brow: take * .3 - (t > K.mikir ? .4 : 0), blink: blinkAt(t, 5),
      tilt: (t > K.mikir ? -.08 : 0) + Math.sin(tc * 2) * .01, sq: take > 0 && take < 1 ? -.04 : 0,
      hl: { x: -80, y: -200 }, hr: t > K.mikir ? { x: 60, y: -470 } : { x: 90, y: -230 } });
  }
  // thought bubble: an IV bag that becomes a (covered) bottle
  const tb = arrive(t, K.mikir - .05, .25, .3), tbOut = prog(t, K.tahun1 - .3, K.tahun1, ease.in);
  if (tb.on && tbOut < .99) {
    g.save(); g.translate(730, 1140); g.scale(tb.s * (1 - tbOut), tb.s * (1 - tbOut));
    bubble(g, tc, 0, 0, 430, 330, { thought: true, flip: false, seed: 160 });
    const mk = prog(t, K.enak - .1, K.diminum + .15, ease.inOut);
    if (mk < .99) { g.save(); g.scale(1 - mk, 1 - mk); ivBag(g, tc, 0, 10, .8, { level: .7, seed: 161 }); g.restore(); }
    if (mk > .01) { g.save(); g.scale(mk, mk); coveredBottle(g, t, 0, 150, .85); g.restore(); }
    g.restore();
  }
  // P5: big IV bag lowers on a hook, one drop forms and falls into the 1980 medallion
  const bag = arrive(t, K.tahun1 - .1, .5, 1);
  if (bag.on) {
    const by = lerp(-200, 520, bag.k);
    stroke(g, P.open([[540, -400], [540, by - 160]]), 6, M.ink, tc, 170);
    ivBag(g, tc, 540, by, 1.0, { level: .75, seed: 171 });
    const fall = prog(t, K.lahirlah - .42, K.lahirlah, ease.in), form = prog(t, K.y1980 + .3, K.lahirlah - .42, ease.inOut);
    if (t < K.lahirlah + .05) drop(g, tc, 540, lerp(by + 170 + form * 30, 1120, fall), .55 + form * .25, M.blue, 172);
  }
  medallion(g, t, K.y1980, 540, 1120, 180, '1980', { burst: M.mustard, plate: M.tomato });
  g.restore();
}
function S34hud(g, t) {
  slam(g, t, [[['INFUS', M.cream, M.ink, K.enak - .05]], [['DIMINUM?', M.mustard, M.ink, K.diminum]]], 290, 124, { t1: K.tahun1 - .15 });
}

// ---------- S56: the reveal + the weird name ----------
function S56cam(t) {
  const push = prog(t, K.namanya - .1, K.namanya + .55, ease.inOut), back = prog(t, K.biasa - .2, K.biasa + .25, ease.inOut);
  const z = lerp(1, lerp(2.25, 1.12, back), push);
  return { x: 540, y: lerp(1080, lerp(1150, 1080, back), push), z, r: 0 };
}
const BOT = { x: 540, y: 1400, s: 1.6 };
function S56(g, t) {
  const tc = twos(t), c = S56cam(t), kk = kick(t, [[K.pocari1, 14], [K.sweat, 6]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.blue, M.blue2, 1420);
  rays(g, BOT.x, 1060, 1500, 22, M.cream, t * .08, .22);
  cel(g, P.ell(540, 1410, 330, 60), M.cream, { t: tc, seed: 180 });
  const revealed = t >= K.pocari1 - .02;
  if (revealed) {
    starburst(g, BOT.x, 1100, 260, 330, 16, M.mustard, t * .2, prog(t, K.pocari1 - .02, K.pocari1 + .1) * (1 - prog(t, K.namanya, K.namanya + .3)));
    bottle(g, tc, BOT.x, BOT.y, BOT.s, { name: ['POCARI', 'SWEAT'], seed: 181 });
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 1, k = prog(t, K.pocari1 + i * .05, K.pocari1 + .35 + i * .05, ease.out) * (1 - prog(t, K.namanya - .3, K.namanya));
      if (k > .01) star4(g, BOT.x + Math.cos(a) * 300 * (.6 + k * .4), 1100 + Math.sin(a) * 340, 34 * k, t * 3, M.cream); }
  }
  // the cloth whips off up-left
  const off = prog(t, K.pocari1 - .06, K.pocari1 + .24, ease.in);
  if (off < .99) { g.save(); g.translate(BOT.x - off * 900, BOT.y - off * 1100); g.rotate(-off * 1.4); g.scale(1.85, 1.85); coveredBottle(g, t, 0, 0, 1, { cloth: M.cream }); g.restore(); }
  // P6: red ink circle around SWEAT on the label, drawn on
  const circ = prog(t, K.aneh - .06, K.aneh + .3, ease.out), circOut = prog(t, K.biasa - .2, K.biasa, ease.in);
  if (circ > .01 && circOut < .99) {
    const cx = BOT.x + 40 * BOT.s, cy = BOT.y - 360 * BOT.s * .32;
    g.save(); g.globalAlpha = 1 - circOut; g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = M.tomato;
    g.beginPath(); g.ellipse(cx, cy, 95, 34, -.06, -1.2, -1.2 + circ * Math.PI * 2.15); g.stroke(); g.restore();
  }
  // P6: someone sips, shrugs: "biasa aja"
  const sip = arrive(t, K.biasa - .15, .3, 1.4);
  if (sip.on && t < K.tahun2 + .3) {
    const shrug = prog(t, K.biasa + .25, K.biasa + .45, ease.out);
    person(g, tc, { x: 880, y: 1470, s: .78 * sip.s, dir: -1, seed: 191, garment: M.mustard, collar: M.cream, hair: M.ink, hairFront: true,
      eyes: shrug > .5 ? 'shut' : 'dot', mouth: shrug > .5 ? 'line' : 'o', brow: 0, blink: blinkAt(t, 9),
      hl: shrug > .5 ? { x: -150, y: -470 } : { x: -90, y: -240 }, hr: shrug > .5 ? { x: 150, y: -470 } : { x: 40, y: -470 },
      held: (g2, h) => { if (shrug < .5) bottle(g2, tc, h.x + 10, h.y + 60, .45, { label: false, seed: 192 }); } });
  }
  g.restore();
}
function S56hud(g, t) {
  slam(g, t, [[['POCARI', M.cream, M.ink, K.pocari1]], [['SWEAT', M.cream, M.tomato, K.sweat]]], 300, 150, { t1: K.namanya - .2 });
  const tag = arrive(t, K.aneh + .18, .24, 1.8);
  if (tag.on && t < K.biasa) { g.save(); g.translate(540, 360); g.scale(tag.s, tag.s); g.rotate(-.04); g.globalAlpha = tag.a;
    slabText(g, 'SWEAT = KERINGAT', 0, 0, 92, M.cream, M.tomato); g.restore(); }
  [[K.kok, 270, 520], [K.minuman2, 540, 450], [K.sakit, 810, 520]].forEach(([t0, x, y], i) => {
    const A = arrive(t, t0, .2, 2.2); if (!A.on || t > K.tahun2) return;
    g.save(); g.translate(x, y + Math.sin(t * 5 + i) * 6); g.scale(A.s, A.s); g.rotate((i - 1) * .14); slabText(g, '?', 0, 0, 190, M.cream, M.tomato); g.restore();
  });
}

// ---------- S7: 2010, the numbers, the tide ----------
function S7(g, t) {
  const tc = twos(t), kk = kick(t, [[K.y2010, 14], [K.jangan, 8]]);
  g.save(); g.translate(kk.x, kk.y);
  cam(g, { x: 540, y: 960, z: lerp(1.0, 1.04, prog(t, K.tahun2, K.dia2)), r: 0 });
  plane(g, M.tomato, M.tomato2, 1460);
  // chart card
  const card = arrive(t, K.kasus - .25, .3, 1.3);
  if (card.on) {
    g.save(); g.translate(540, 1010); g.scale(card.s, card.s); g.globalAlpha = card.a;
    cel(g, P.rr(-420, -300, 840, 600, 26), M.cream, { t: tc, seed: 200, lw: 5 });
    sansText(g, 'kasus DBD per 100.000 penduduk', 0, -248, 40, M.ink, { w: 600 });
    stroke(g, P.open([[-330, 200], [330, 200]]), 5, M.ink, tc, 201);
    const b1 = prog(t, K.kasus, K.kasus + .5, ease.out), b2 = prog(t, K.kasus + .5, K.naik + .25, ease.out);
    const bar = (x, v, k, col, lab, yr, seed) => { const h = v * 3.5 * k; if (h > 2) cel(g, P.rr(x - 95, 200 - h, 190, h, 10), col, { t: tc, seed, lw: 4 });
      sansText(g, yr, x, 245, 42, M.ink, { w: 700 }); if (k > .6) slabText(g, lab, x, 200 - h - 52, 72, M.ink, col === M.tomato ? M.mustard : M.cream); };
    bar(-150, 60, b1, M.sand, '60', '2009', 202);
    bar(150, 82, b2, M.tomato, '80+', '2010', 203);
    g.restore();
  }
  // mosquitoes crossing (whine is one short SFX, not a bed)
  for (let i = 0; i < 3; i++) {
    const p = prog(t, K.kasus + i * .35, K.kasus + 1.9 + i * .35, ease.lin); if (p <= 0 || p >= 1) continue;
    const x = lerp(-120, 1200, p), y = 640 + i * 120 + Math.sin(p * 20 + i) * 30; g.save(); g.translate(x, y); g.rotate(.1);
    cel(g, P.ell(0, 0, 34, 10), M.ink, { t: tc, seed: 210 + i, line: false }); stroke(g, P.open([[30, 0], [62, 6]]), 3, M.ink, tc, 214 + i);
    const flap = Math.sin(t * 90 + i) * .5 + .5; g.globalAlpha = .7;
    cel(g, P.ell(-6, -16 - flap * 6, 22, 9, -.6), M.cream, { t: tc, seed: 217 + i, lw: 2.5 });
    for (const k of [-1, 0, 1]) stroke(g, P.open([[k * 10, 8], [k * 14 - 6, 30]]), 2.5, M.ink, tc, 220 + i); g.restore();
  }
  // P7: the blue tide pushes the red back, the bottle rides it
  const tide = prog(t, K.pocari2 - .15, K.jangan + .1, ease.out);
  if (tide > .001) {
    const top = lerp(1950, 1240, tide);
    g.save(); g.beginPath(); g.moveTo(-200, 2200); g.lineTo(-200, top);
    for (let x = -200; x <= 1300; x += 40) g.lineTo(x, top + Math.sin(x * .012 + t * 3) * 22 + Math.sin(x * .03 - t * 4) * 8);
    g.lineTo(1300, 2200); g.closePath(); g.fillStyle = M.blue; g.fill(); g.lineWidth = 6; g.strokeStyle = M.ink; g.stroke(); g.restore();
    g.save(); g.translate(540, top + 40 + Math.sin(t * 3) * 10); g.rotate(Math.sin(t * 2.2) * .06); bottle(g, tc, 0, 0, .75, { name: ['POCARI', 'SWEAT'], seed: 230 }); g.restore();
  }
  medallion(g, t, K.y2010, 540, 520, 150, '2010', { burst: M.mustard, plate: M.tomato2, t1: K.jangan - .25 });
  g.restore();
}
function S7hud(g, t) {
  chip(g, t, K.naik, 'Sumber: CNN (2020)', 800, 1340, { size: 32, t1: K.pocari2 - .2 });
  slam(g, t, [[['JANGAN', M.cream, M.ink, K.jangan], ['SAMPE', M.cream, M.ink, K.sampe]], [['DEHIDRASI', M.blueL, M.ink, K.dehidrasi]]], 330, 120, { t1: K.dia2 - .3 });
  chip(g, t, K.dehidrasi + .2, '● BUKAN OBAT DBD', 540, 1520, { size: 38, bg: M.cream, col: M.tomato2, t1: K.dia2 - .3 });
}

// ---------- S89: night bedroom, the quiet breath, then the nightstand riot ----------
function S89cam(t) {
  const drift = prog(t, K.dia2, K.jujur, ease.inOut), push = prog(t, K.jujur - .15, K.jujur + .6, ease.inOut);
  return { x: lerp(lerp(540, 520, drift), 175, push), y: lerp(lerp(1000, 1020, drift), 1110, push), z: lerp(lerp(1.0, 1.12, drift), 2.15, push), r: 0 };
}
function S89(g, t) {
  const tc = twos(t), c = S89cam(t), kk = kick(t, [[K.apa, 10]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.night, M.night2, 1460);
  // window with moon
  cel(g, P.ell(560, 560, 170, 170), M.night2, { t: tc, seed: 240, lw: 6 });
  cel(g, P.ell(610, 520, 70, 70), M.cream, { t: tc, seed: 241, line: false });
  stroke(g, P.open([[390, 560], [730, 560]]), 6, M.ink, tc, 242); stroke(g, P.open([[560, 390], [560, 730]]), 6, M.ink, tc, 243);
  const cur = Math.sin(t * 1.3) * 10; cel(g, P.poly([[760, 330], [880 + cur, 330], [850 + cur * 1.4, 860], [770, 860]]), M.plum, { t: tc, seed: 244 });
  // lamp light pool (pulses warm on "lupain")
  const glow = .16 + .14 * prog(t, K.lupain - .2, K.lupain + .3, ease.out) * (1 - prog(t, K.jujur + .2, K.jujur + .8));
  const rg = g.createRadialGradient(150, 1080, 10, 150, 1080, 520); rg.addColorStop(0, `rgba(240,200,120,${glow * 2.4})`); rg.addColorStop(1, 'rgba(240,200,120,0)');
  g.fillStyle = rg; g.fillRect(-400, 500, 1200, 1100);
  // nightstand + lamp + the bottle and a glass
  cel(g, P.rr(10, 1240, 310, 240, 14), M.sand, { t: tc, seed: 250 }); stroke(g, P.open([[30, 1330], [300, 1330]]), 4, M.ink, tc, 251);
  stroke(g, P.open([[270, 1240], [270, 1010]]), 6, M.ink, tc, 252);
  cel(g, P.poly([[200, 1020], [340, 1020], [310, 930], [230, 930]]), M.mustard, { t: tc, seed: 253 });
  const items = [[K.minum3 - .02, 150, 'bottle'], [K.keluarga2, 50, 'jar'], [T('pas', 5), 245, 'guava'], [K.dbd3, 80, 'coconut'], [K.ngasih, 215, 'water']];
  // before P9 only the bottle and a glass of water are on the stand
  if (t < K.jujur + .2) { bottle(g, tc, 165, 1242, .5, { name: ['POCARI', 'SWEAT'], seed: 255 }); glassOf(g, tc, 240, 1242, M.blueL, 256); }
  else items.forEach(([t0, x, kind], i) => { const A = arrive(t, t0, .22, 2.2); if (!A.on) return; g.save(); g.translate(x, 1242); g.scale(A.s, A.s); g.translate(-x, -1242);
    if (kind === 'bottle') bottle(g, tc, x, 1244, .5, { name: ['POCARI', 'SWEAT'], seed: 255 });
    else if (kind === 'guava') glassOf(g, tc, x, 1242, M.pink, 257);
    else if (kind === 'water') glassOf(g, tc, x, 1242, M.blueL, 258);
    else if (kind === 'coconut') { cel(g, P.blob(x, 1196, 58, 50, 3, .05), M.olive2, { t: tc, seed: 259 }); cel(g, P.ell(x + 8, 1160, 22, 10), M.cream, { t: tc, seed: 260 }); stroke(g, P.open([[x + 10, 1160], [x + 30, 1080]]), 5, M.tomato, tc, 261); }
    else { cel(g, P.rr(x - 40, 1132, 80, 110, 12), M.tomato2, { t: tc, seed: 262 }); cel(g, P.rr(x - 44, 1118, 88, 24, 6), M.ink, { t: tc, seed: 263, line: false }); }
    g.restore(); });
  // mother first: she sits on the far side of the bed, the mattress hides her lower body
  const reach = prog(t, K.nemenin - .2, K.nemenin + .3, ease.inOut);
  person(g, tc, { x: 610, y: 1440, s: 1.0, dir: 1, seed: 281, garment: M.olive, collar: M.cream, hair: M.plum, bun: true, hairFront: true,
    eyes: 'dot', mouth: t > K.lupain ? 'smile' : 'line', brow: -.8 * (1 - reach * .6), blink: blinkAt(t, 3), lookX: .5, upper: true,
    tilt: .05 * reach, hl: { x: -60, y: -250 }, hr: { x: lerp(110, 250, reach), y: lerp(-240, -330, reach) } });
  // bed: headboard right, mattress, pillow
  cel(g, P.rr(980, 900, 80, 560, 20), M.sand, { t: tc, seed: 271 });
  cel(g, P.rr(340, 1200, 720, 250, 24), M.cream, { t: tc, seed: 270 });
  cel(g, P.blob(870, 1150, 120, 58, 4, .05), M.cream, { t: tc, seed: 272 });
  // the sick kid: head on the pillow facing us, compress on the forehead, thermometer, flushed cheeks
  const shiver = prog(t, K.takut1 - .1, K.takut1 + .2) * (1 - prog(t, K.nemenin, K.nemenin + .4)) * Math.sin(t * 60) * 4;
  g.save(); g.translate(shiver, 0);
  cel(g, P.blob(860, 1080, 78, 74, 7, .03), M.skin, { t: tc, seed: 273, lw: 4.5 });
  cel(g, P.blob(848, 1040, 82, 44, 8, .08), M.ink, { t: tc, seed: 274, line: false });
  cel(g, P.rr(800, 1022, 120, 34, 10), M.cream, { t: tc, seed: 275, lw: 3.5 });
  g.save(); g.strokeStyle = M.ink; g.lineWidth = 4.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(822, 1086); g.lineTo(842, 1090); g.moveTo(878, 1090); g.lineTo(898, 1086); g.stroke();
  g.fillStyle = M.tomato; g.globalAlpha = .5; g.beginPath(); g.ellipse(818, 1112, 16, 11, 0, 0, Math.PI * 2); g.ellipse(902, 1112, 16, 11, 0, 0, Math.PI * 2); g.fill(); g.restore();
  stroke(g, P.open([[860, 1124], [800, 1150]]), 6, M.ink, tc, 276); cel(g, P.ell(798, 1151, 6, 6), M.tomato, { t: tc, seed: 277, line: false });
  if (t < K.nemenin) drop(g, tc, 930, 1050 + ((tc * 1.5) % 1) * 30, .22, M.blueL, 278);
  // blanket over the body
  cel(g, g2 => { g2.beginPath(); g2.moveTo(350, 1330); g2.lineTo(350, 1236); g2.quadraticCurveTo(520, 1180, 700, 1196); g2.quadraticCurveTo(800, 1150, 860, 1160); g2.lineTo(900, 1190); g2.lineTo(1000, 1250); g2.lineTo(1000, 1330); g2.closePath(); }, M.mustard, { t: tc, seed: 279 });
  for (let i = 0; i < 4; i++) stroke(g, P.open([[420 + i * 130, 1220], [400 + i * 130, 1320]]), 3, M.olive2, tc, 280 + i);
  g.restore();
  // her hand rests on the compress on "nemenin" (drawn on top of the bed)
  if (reach > .5) cel(g, P.ell(lerp(610 + 110, 610 + 250, reach) + 0, 1440 - 330 * 1.0 + 0, 22, 20), M.skin, { t: tc, seed: 291, lw: 3.5 });
  g.restore();
}
function glassOf(g, tc, x, y, col, seed) {
  cel(g, P.poly([[x - 36, y - 130], [x + 36, y - 130], [x + 28, y], [x - 28, y]]), M.cream, { t: tc, seed, alpha: .8 });
  cel(g, P.poly([[x - 32, y - 92], [x + 32, y - 92], [x + 27, y - 4], [x - 27, y - 4]]), col, { t: tc, seed: seed + 50, line: false });
}
function S89hud(g, t) {
  slam(g, t, [[['MINUM', M.cream, M.ink, K.minum3], ['APA?', M.mustard, M.ink, K.apa]]], 330, 150, {});
}

// ---------- director ----------
function scene(g, t) {
  const st = [];
  if (t < K.cerita + .3) st.push('S1');
  const w12 = prog(t, K.cerita - .22, K.cerita + .25, ease.inOut);
  const i23 = prog(t, K.dia1 - .32, K.dia1 + .14, ease.in);
  const i45 = prog(t, K.lahirlah - .02, K.lahirlah + .4, ease.in);
  const w67 = prog(t, K.tahun2 - .28, K.tahun2 + .16, ease.inOut);
  const w78 = prog(t, K.dia2 - .38, K.dia2 + .06, ease.inOut);
  if (t < K.cerita - .22) S1(g, t);
  else if (t < K.dia1 - .32) { if (w12 < 1) { S1(g, t); wipe(g, w12, 'right', g2 => S2(g2, t), M.mustard); } else S2(g, t); }
  else if (t < K.lahirlah - .02) { if (i23 < 1) { S2(g, t); iris(g, i23, 800, 600 + (980 - 960) * 0, g2 => S34(g2, t)); } else S34(g, t); }
  else if (t < K.tahun2 - .28) { if (i45 < 1) { S34(g, t); iris(g, i45, 540, 1120 - (S34cam(t).y - 960), g2 => S56(g2, t), M.cream); } else S56(g, t); }
  else if (t < K.dia2 - .38) { if (w67 < 1) { S56(g, t); wipe(g, w67, 'up', g2 => S7(g2, t), M.tomato2); } else S7(g, t); }
  else { if (w78 < 1) { S7(g, t); wipe(g, w78, 'up', g2 => S89(g2, t), M.blue); } else S89(g, t); }
}
function hud(g, t) {
  if (t < K.cerita) S1hud(g, t);
  else if (t < K.dia1) S2hud(g, t);
  else if (t < K.lahirlah + .2) S34hud(g, t);
  else if (t < K.tahun2) S56hud(g, t);
  else if (t < K.dia2) S7hud(g, t);
  else S89hud(g, t);
}

startMid({
  build: async () => { anchors(); },
  draw: (g, t) => { scene(g, t); },
  overlay: (g, t) => { hud(g, t); captionCard(g, t, { keys: KEYS, y: 1660 }); finish(g, t); },
  blurSamples: 3,
});
