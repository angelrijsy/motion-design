// Pocari Sweat: "Minuman wajib pas DBD ini, lahir dari dokter yang minum infus."
// Mid-century cartoon classroom-film look (vendor/mid.js). One continuous film: stations joined by irises through
// round objects (sun, porthole, the drop/medallion) and colour-block wipes. Every beat anchored to T('word').
// Mystery rule: the product is a covered silhouette until "Pocari" (P5). Stand-in bottle, no real logo/trade dress.
import { W, H, clamp, lerp, ease, prog, hash, T, E, twos, arrive, leave, kick, M, P, SLAB, SANS, reg, cel, inkLine, stroke,
  plane, star4, starburst, rays, slabText, sansText, slam, captionCard, chip, drop, ivBag, bottle, medallion, bubble, person,
  iris, wipe, startMid, finish, loadImg, imgCel } from '../../vendor/mid.js';

let K = {};
const FX = 1300;  // the factory sits FX px right of the hospital door: the camera trucks across
let PIMG = null, POUT = null;  // the real product image (footage/pocari.png) if present
// where the word SWEAT sits on the product image (fractions of width/height), for the red circle
const SWEAT_ON_IMG = { fx: .465, fy: .645, rx: .41, ry: .04 };  // measured on footage/pocari.png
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
    momen: T('momen'), keluarga1: T('keluarga'), pocari2: T('Pocari', 2), jangan: T('jangan'), sampe: T('sampe'), dehidrasi: T('dehidrasi'),
    dia2: T('Dia', 3), takut1: T('takut'), nemenin: T('nemenin'), takut2: T('takut', 2), lupain: T('lupain'), jujur: T('Jujur'),
    dbd3: T('DBD', 3), komen: T('Komen'), bawah: T('bawah'), susah: T('susah'), selesai: T('selesai'), cepet: T('cepet'), sering: T('sering'), keluarga2: T('keluarga', 2), ngasih: T('ngasih'), minum3: T('minum', 3), apa: T('apa'),
  };
  K.end = window.WORDS_DATA.duration;
}

// world -> screen camera for one station: focus (x,y), zoom z, roll r
function cam(g, c) { g.translate(W / 2, H / 2); g.rotate(c.r || 0); g.scale(c.z, c.z); g.translate(-c.x, -c.y); }
const blinkAt = (t, seed) => { const p = (t + seed * 1.37) % 3.3; return p < .1 ? Math.abs(p - .05) / .05 : 1; };

// ---------- shared drawings ----------
function prodBottle(g, tc, x, y, s, seed) {
  if (PIMG) imgCel(g, tc, PIMG, x, y, 406 * s, { seed, poly: POUT && POUT.poly });
  else bottle(g, tc, x, y, s, { name: ['POCARI', 'SWEAT'], seed });
}
function surgeon(g, t, x, y, s, o = {}) {
  const tc = twos(t), drinking = o.drinking ?? 1;
  const gulp = drinking * Math.max(0, Math.sin(tc * 9)) * .02;
  const level = clamp(lerp(.82, .12, prog(t, o.d0 ?? 0, o.d1 ?? 4, ease.inOut)), .08, .9);
  person(g, tc, { x, y, s, dir: 1, seed: 21, garment: M.tealL, cap: M.cream, mask: M.blueL, collar: M.teal2,
    eyes: o.eyes ?? 'shut', mouth: o.ahh ? 'smile' : 'o', brow: o.brow ?? -.3, blink: blinkAt(t, 2), sq: gulp, tilt: -.05 - drinking * .04,
    hl: { x: -96, y: -250 }, hr: { x: 175, y: -520 + Math.sin(tc * 4.5) * 6 },
    held: (g2, h) => {
      // tube from the bag's port into the mouth
      const tube = P.quad([h.x, h.y + 20], [h.x + 10, h.y + 210], [46, -470]);
      stroke(g2, tube, 16, M.ink, tc, 3); stroke(g2, tube, 9, M.blueL, tc, 4);
      g2.save(); g2.setLineDash([16, 20]); g2.lineDashOffset = -t * 260; g2.lineCap = 'round'; tube(g2); g2.lineWidth = 7; g2.strokeStyle = M.blue2; g2.stroke(); g2.restore();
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
function S1cam(t) { const p = prog(t, K.lahir - .1, K.lahir + .35, ease.inOut); return { x: lerp(540, 680, p), y: lerp(1000, 960, p), z: .93 + prog(t, 0, .5, ease.outExpo) * .07 + p * .45, r: 0 }; }
function S1(g, t) {
  const c = S1cam(t);
  const kk = kick(t, [[0, 8], [K.infus1, 16], [K.dbd, 10]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.teal, M.teal2, 1420);
  // OR lamp + soft cone
  g.save(); g.globalAlpha = .13; g.fillStyle = M.cream; g.beginPath(); g.moveTo(80, 660); g.lineTo(220, 660); g.lineTo(760, 1440); g.lineTo(330, 1440); g.closePath(); g.fill(); g.restore();
  stroke(g, P.open([[-120, 520], [110, 520], [150, 575]]), 8, M.ink, t, 5);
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
  // frame 0 already carries the claim; DBD re-hits on its word
  const pulse = 1 + .12 * Math.exp(-12 * Math.max(0, t - K.dbd)) * (t >= K.dbd ? 1 : 0);
  if (t >= K.dbd && t < K.dbd + 2.5 / 30) starburst(g, W / 2, 440, 170, 300, 16, M.cream, .3, .95);
  if (t < .35) { const k = 1 - t / .35; starburst(g, W / 2, 440, 150 * (.6 + .4 * k), 280 * (.6 + .4 * k), 16, M.mustard, .1 + t * 2, .9); }
  g.save(); g.translate(W / 2, 420); g.scale(pulse, pulse); g.translate(-W / 2, -420);
  slam(g, t, [[['MINUMAN', M.cream, plate, -.4], ['WAJIB', M.cream, plate, -.3]], [['DBD', M.tomato, plate, -.2]]], 250, 120, { t1: K.lahir - .12, sizes: [120, 230] });
  g.restore();
  slam(g, t, [[['LAHIR', M.cream, plate, K.lahir], ['DARI', M.cream, plate, K.dari]], [['INFUS?', M.mustard, plate, K.infus1 - .03]]], 250, 130, { t1: K.cerita - .2, sizes: [130, 200] });
}

// ---------- S2: Mexico, the diarrhea ----------
function S2(g, t) {
  const tc = twos(t), c = S2cam(t);
  const kk = kick(t, [[K.diare, 10]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.sand, M.mustard, 1400);
  sunAt(g, t);
  const cactus = (x, y, s, seed) => { g.save(); g.translate(x, y); g.scale(s, s);
    cel(g, P.rr(-38, -380, 76, 380, 38), M.olive, { t: tc, seed });
    cel(g, P.rr(-120, -260, 50, 150, 25), M.olive, { t: tc, seed: seed + 1 }); cel(g, P.rr(-120, -150, 100, 44, 22), M.olive, { t: tc, seed: seed + 2, line: false });
    cel(g, P.rr(70, -320, 50, 170, 25), M.olive, { t: tc, seed: seed + 3 }); cel(g, P.rr(20, -190, 100, 44, 22), M.olive, { t: tc, seed: seed + 4, line: false });
    for (let i = 0; i < 4; i++) stroke(g, P.open([[-14 + i * 9, -350], [-14 + i * 9, -20]]), 2.5, M.olive2, tc, seed + 5 + i);
    g.restore(); };
  cactus(150, 1420, .85, 31); cactus(960, 1420, .8, 41);
  const cramp = prog(t, K.diare - .12, K.diare + .1, ease.out), exitK = leave(t, K.dia1 - .55, .4);
  const hand = { x: lerp(70, 40, cramp), y: lerp(-245, -300, cramp) };
  const shake = cramp * Math.sin(tc * 40) * 6;
  person(g, tc, { x: 540 + shake + exitK * 900, y: 1470, s: 1.22, dir: 1, seed: 71, garment: M.olive, collar: M.cream, glasses: true,
    hair: M.ink, hairFront: true, eyes: cramp > .5 ? 'wide' : 'dot', mouth: cramp > .5 ? 'wavy' : 'smile', brow: -cramp * .9,
    blink: blinkAt(t, 5), tilt: -cramp * .06 + exitK * .2, sq: cramp * .07,
    hl: { x: -95, y: -150 }, hr: hand,
    held: (g2) => { const fall = prog(t, K.diare, K.diare + .18, ease.in), dy = fall * 60, rot = fall * .45;
      g2.save(); g2.translate(-115, -115 + dy); g2.rotate(rot); cel(g2, P.rr(-75, -55, 150, 110, 14), M.tomato, { t: tc, seed: 77 }); stroke(g2, P.rr(-30, -80, 60, 30, 10), 6, M.ink, tc, 78); g2.restore(); } });
  // cramp swirls + sweat
  if (cramp > .05) for (let i = 0; i < 3; i++) {
    const a = tc * 6 + i * 2.1, r = 40 + i * 16; g.save(); g.globalAlpha = cramp; g.strokeStyle = M.ink; g.lineWidth = 4;
    g.beginPath(); g.arc(540 + exitK * 900 + 30 * 1.22, 1470 - 300 * 1.22, r, a, a + 1.6); g.stroke(); g.restore();
    drop(g, tc, 470 + i * 70 + exitK * 900, 1470 - 610 * 1.22 - ((tc * 2 + i * .3) % 1) * -60, .28, M.blueL, 90 + i);
  }
  g.restore();
}
const SUN = { x: 180, y: 600 };
function S2cam(t) { const p = prog(t, K.diare - .15, K.diare + .35, ease.inOut); return { x: lerp(540, 600, p), y: lerp(980, 1020, p), z: lerp(1.0, 1.4, p) }; }
function sunAt(g, t) {
  rays(g, SUN.x, SUN.y, 520, 18, M.cream, t * .15, .3);
  cel(g, P.ell(SUN.x, SUN.y, 130, 130), M.cream, { t: twos(t), seed: 95, lw: 5 });
  cel(g, P.ell(SUN.x, SUN.y, 95, 95), M.mustard, { t: twos(t), seed: 96, line: false });
}
function S2hud(g, t) { chip(g, t, K.diare + .35, 'MEKSIKO', 640, 470, { size: 66, t1: K.dia1 - .36 }); }

// ---------- S34: factory wall with the porthole (P3 inside, P4 pull back, P5 drop + 1980) ----------
function S34cam(t) {
  const back = prog(t, K.kebetulan - .1, K.kebetulan + .55, ease.inOut), walk = prog(t, K.kebetulan + .4, K.pabrik + .05, ease.inOut);
  const tilt = prog(t, K.tahun1 - .2, K.y1980, ease.inOut);
  const bub = prog(t, K.mikir - .1, K.mikir + .5, ease.inOut) * (1 - prog(t, K.tahun1 - .35, K.tahun1 + .05, ease.inOut));
  const pin = prog(t, K.dia1, K.bedah + .3, ease.inOut), deep = prog(t, K.selesai - .15, K.selesai + .35, ease.inOut);
  const truck = prog(t, K.pabrik + .1, K.mikir, ease.inOut);
  const base = { x: lerp(lerp(lerp(600, 640, pin), 690, deep), 540, back) + walk * FX + truck * 40, y: lerp(lerp(lerp(720, 700, pin), 640, deep), 960, back) + tilt * 40, z: lerp(lerp(lerp(1.95, 2.3, pin), 3.1, deep), 1.0, back) + truck * .1 };
  return { x: lerp(base.x, 400 + FX, bub), y: lerp(base.y, 930, bub), z: lerp(base.z, 1.3, bub), r: 0 };
}
function porthole(g, t, x, y, r) {
  const tc = twos(t);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.clip();
  g.translate(x, y); g.scale(r / 520, r / 520); g.translate(-540, -1000);
  plane(g, M.teal, M.teal2, 1420);
  // operating table edge + lamp: "after surgery"
  cel(g, P.rr(-40, 1250, 520, 60, 16), M.cream, { t: tc, seed: 101 }); stroke(g, P.open([[80, 1310], [80, 1500]]), 10, M.ink, tc, 102);
  cel(g, P.ell(240, 560, 130, 80), M.cream, { t: tc, seed: 103 }); cel(g, P.ell(240, 584, 84, 40), M.mustard, { t: tc, seed: 104, line: false });
  surgeon(g, t, 640, 1560, 1.3, { d0: K.minum2 - .2, d1: K.operasi, eyes: 'shut', ahh: t > K.operasi });
  if (t > K.operasi) for (let i = 0; i < 3; i++) { const k = prog(t, K.operasi + i * .08, K.operasi + .3 + i * .08, ease.out); star4(g, 760 + i * 70, 760 - i * 60 - k * 30, 30 * k, t * 3, M.cream); }
  g.restore();
  // brass ring + bolts
  g.save(); g.lineWidth = 46; g.strokeStyle = M.mustard; g.beginPath(); g.arc(x + 4, y + 4, r + 18, 0, Math.PI * 2); g.stroke(); g.restore();
  inkLine(g, P.ell(x, y, r, r), { t: tc, seed: 105, lw: 6 }); inkLine(g, P.ell(x, y, r + 42, r + 42), { t: tc, seed: 106, lw: 6 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2; cel(g, P.ell(x + Math.cos(a) * (r + 21), y + Math.sin(a) * (r + 21), 9, 9), M.ink, { t: tc, seed: 107 + i, line: false }); }
}
function S34(g, t) {
  const tc = twos(t), c = S34cam(t);
  const kk = kick(t, [[K.y1980, 18], [K.lahirlah, 8]]); g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.sand, M.olive2, 1420);
  for (let i = 0; i < 6; i++) stroke(g, P.open([[1000, 300 + i * 220], [3400, 300 + i * 220]]), 3, M.olive2, tc, 120 + i);
  // hospital corridor: tiled wall, the operating-room door with the porthole, a sign
  g.fillStyle = M.tealL; g.fillRect(-2000, -2000, 3040, 3420); g.fillStyle = M.teal2; g.fillRect(-2000, 1420, 3040, 1000);
  for (let i = 0; i < 26; i++) stroke(g, P.open([[-1600 + i * 100, -400], [-1600 + i * 100, 1420]]), 2, M.teal, tc, 400 + i);
  for (let i = 0; i < 18; i++) stroke(g, P.open([[-2000, -400 + i * 100], [1040, -400 + i * 100]]), 2, M.teal, tc, 430 + i);
  cel(g, P.rr(1040, -400, 70, 1900, 0), M.olive2, { t: tc, seed: 450, lw: 5 });
  cel(g, P.rr(290, 380, 620, 1060, 16), M.sand, { t: tc, seed: 451, lw: 5 });
  g.save(); g.translate(600, 190); cel(g, P.rr(-300, -54, 600, 108, 14), M.cream, { t: tc, seed: 452 }); slabText(g, 'RUANG OPERASI', 0, 4, 62, M.ink, M.tomato); g.restore();
  g.save(); g.translate(FX, 0);
  // conveyor of IV bags (P4)
  const conv = prog(t, K.pabrik - .35, K.pabrik + .1, ease.out);
  if (conv > .01) {
    g.save(); g.translate(0, (1 - conv) * 500);
    cel(g, P.rr(-200, 1330, 1500, 50, 25), M.ink, { t: tc, seed: 130, line: false });
    for (let i = 0; i < 9; i++) { const xx = ((i * 190 + (t - K.pabrik) * 160) % 1710) - 220; cel(g, P.ell(xx, 1355, 14, 14), M.mustard, { t: tc, seed: 131 + i, line: false }); }
    for (let i = 0; i < 6; i++) { const xx = ((i * 260 + (t - K.pabrik) * 160) % 1560) - 180; ivBag(g, tc, xx, 1225, .42, { level: .8, seed: 140 + i }); }
    g.restore();
  }
  const crates = prog(t, K.pabrik - .1, K.infus3 + .2, ease.out);
  if (crates > .01) for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { g.save(); g.translate(760 + i * 120, 1310 - r * 150 + (1 - crates) * 400); cel(g, P.rr(-55, -140, 110, 140, 8), M.sand, { t: tc, seed: 300 + r * 4 + i, lw: 3.5 }); ivBag(g, tc, 0, -78, .32, { level: .8, seed: 310 + r * 4 + i }); g.restore(); }
  // painted wall sign
  const sg = arrive(t, K.pabrik, .22, 1.8), sgOut = prog(t, K.mikir - .2, K.mikir + .05, ease.in);
  if (sg.on && sgOut < .99) { g.save(); g.translate(600, 380 - sgOut * 300); g.scale(sg.s, sg.s); g.globalAlpha = sg.a;
    cel(g, P.rr(-330, -62, 660, 124, 14), M.cream, { t: tc, seed: 150 }); slabText(g, 'PABRIK INFUS', 0, 4, 76, M.ink, M.mustard); g.restore(); }
  g.restore();
  porthole(g, t, 600, 720, 250);
  // the researcher peeking (P3) then standing beside (P4)
  const peek = prog(t, K.minum2 - .3, K.minum2 + .05, ease.out), take = prog(t, K.kantong - .05, K.kantong + .1, ease.out);
  const stand = prog(t, K.kebetulan + .3, K.kebetulan + .7, ease.out), gone = prog(t, K.tahun1 - .3, K.tahun1, ease.in);
  if (peek > .01 && gone < .99) {
    const wk = prog(t, K.kebetulan + .4, K.pabrik + .05, ease.inOut), px = lerp(480, 200, stand) + wk * (FX - 50), py = lerp(1300 + (1 - peek) * 300, 1480, stand) + gone * 900 - Math.abs(Math.sin(t * 16)) * 18 * (wk > .02 && wk < .98 ? 1 : 0);
    person(g, tc, { x: px, y: py, s: lerp(.95, .92, stand), dir: 1, seed: 71, garment: M.olive, collar: M.cream, glasses: true, hair: M.ink, hairFront: true,
      eyes: take > .5 ? 'wide' : 'dot', mouth: take > .5 ? 'o' : 'line', brow: take * .3 - (t > K.mikir ? .4 : 0), blink: blinkAt(t, 5),
      tilt: (t > K.mikir ? -.08 : 0) + Math.sin(tc * 2) * .01, sq: take > 0 && take < 1 ? -.04 : 0,
      hl: { x: -80, y: -200 }, hr: t > K.mikir ? { x: 60, y: -470 } : { x: 90, y: -230 } });
  }
  g.save(); g.translate(FX, 0);
  // thought bubble: an IV bag that becomes a (covered) bottle
  const tb = arrive(t, K.mikir - .05, .25, .3), tbOut = prog(t, K.tahun1 - .3, K.tahun1, ease.in);
  if (tb.on && tbOut < .99) {
    g.save(); g.translate(560, 820); g.scale(tb.s * (1 - tbOut), tb.s * (1 - tbOut));
    bubble(g, tc, 0, 0, 430, 330, { thought: true, flip: false, seed: 160 });
    const mk = prog(t, K.enak - .1, K.diminum + .15, ease.inOut);
    if (mk < .99) { g.save(); g.scale(1 - mk, 1 - mk); ivBag(g, tc, 0, 10, .8, { level: .7, seed: 161 }); g.restore(); }
    if (mk > .01) { g.save(); g.scale(mk, mk); bottle(g, tc, 0, 150, .7, { label: false, seed: 162 }); g.restore();
      for (let i = 0; i < 4; i++) { const k = prog(t, K.diminum + i * .05, K.diminum + .3 + i * .05, ease.out); if (k > .01 && k < .99) star4(g, Math.cos(i * 1.6) * 150, -40 + Math.sin(i * 1.6) * 110, 34 * Math.sin(k * Math.PI), t * 4, M.mustard); } }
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
  g.restore();
}
function S34hud(g, t) {
  slam(g, t, [[['INFUS', M.cream, M.ink, K.enak - .05]], [['DIMINUM?', M.mustard, M.ink, K.diminum]]], 290, 124, { t1: K.tahun1 - .15 });
}

// ---------- S56: the reveal + the weird name ----------
function S56cam(t) {
  const push = prog(t, K.namanya - .1, K.namanya + .55, ease.inOut), back = prog(t, K.biasa - .2, K.biasa + .25, ease.inOut);
  const z = lerp(1, lerp(1.45, 1.12, back), push);
  const sip = prog(t, K.biasa - .25, K.biasa + .2, ease.inOut), wide = prog(t, K.kok - .25, K.kok + .15, ease.inOut);
  const c = { x: 540, y: lerp(1080, lerp(1150, 1080, back), push), z };
  c.x = lerp(lerp(c.x, 800, sip), 540, wide); c.y = lerp(lerp(c.y, 1180, sip), 1060, wide); c.z = lerp(lerp(c.z, 1.7, sip), 1.0, wide);
  return { ...c, r: 0 };
}
const BOT = { x: 540, y: 1400, s: 1.6 };
function S56(g, t) {
  const tc = twos(t), c = S56cam(t), kk = kick(t, [[K.pocari1, 14], [K.sweat, 6]]);
  const land = t >= K.pocari1 ? 1 - .06 * Math.exp(-14 * (t - K.pocari1)) * Math.cos((t - K.pocari1) * 40) : 1;
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.sand, M.olive2, 1420);
  // lab wall: shelves of flasks and IV bags (same factory, the drawn world continues)
  for (let r = 0; r < 2; r++) { const SY = 300; cel(g, P.rr(-200, 520 + SY + r * 300, 1480, 22, 6), M.olive, { t: tc, seed: 480 + r, lw: 3.5 });
    for (let i = 0; i < 7; i++) { const x = -60 + i * 190 + r * 90; if (i % 2) ivBag(g, tc, x, 440 + SY + r * 300, .34, { level: .7, seed: 490 + i + r * 7 });
      else { cel(g, P.poly([[x - 40, 518 + SY + r * 300], [x + 40, 518 + SY + r * 300], [x + 14, 420 + SY + r * 300], [x + 14, 380 + SY + r * 300], [x - 14, 380 + SY + r * 300], [x - 14, 420 + SY + r * 300]]), M.blueL, { t: tc, seed: 500 + i + r * 7, lw: 3.5 }); } } }
  // spotlight from above + the bench
  g.save(); g.globalAlpha = .22; g.fillStyle = M.cream; g.beginPath(); g.moveTo(430, -100); g.lineTo(650, -100); g.lineTo(900, 1440); g.lineTo(180, 1440); g.closePath(); g.fill(); g.restore();
  cel(g, P.rr(60, 1400, 960, 60, 14), M.mustard, { t: tc, seed: 180, lw: 4.5 });
  const revealed = t >= K.pocari1 - .02;
  if (revealed) {
    { const bk = prog(t, K.pocari1 - .02, K.pocari1 + .1) * (1 - prog(t, K.namanya - .1, K.namanya + .2, ease.in)); if (bk > .01) starburst(g, BOT.x, 1100, 260 * bk, 330 * bk, 16, M.mustard, t * .2, 1); }
    g.save(); g.translate(BOT.x, BOT.y); g.scale(1 + (1 - land) * .5, land); g.translate(-BOT.x, -BOT.y); prodBottle(g, tc, BOT.x, BOT.y, BOT.s, 181); g.restore();
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 1, k = prog(t, K.pocari1 + i * .05, K.pocari1 + .35 + i * .05, ease.out) * (1 - prog(t, K.namanya - .3, K.namanya, ease.in));
      if (k > .01) star4(g, BOT.x + Math.cos(a) * 300 * (.6 + k * .4), 1100 + Math.sin(a) * 340, 34 * k, t * 3, M.cream); }
  }
  // the cloth whips off up-left
  const off = prog(t, K.pocari1 - .06, K.pocari1 + .24, ease.in);
  if (off < .99) { g.save(); g.translate(BOT.x - off * 900, BOT.y - off * 1100); g.rotate(-off * 1.4); g.scale(1.85, 1.85); coveredBottle(g, t, 0, 0, 1, { cloth: M.cream }); g.restore(); }
  // P6: red ink circle around SWEAT on the label, drawn on
  const circ = prog(t, K.aneh + .02, K.aneh + .3, ease.out), circOut = prog(t, K.biasa - .2, K.biasa, ease.in);
  if (circ > .01 && circOut < .99) {
    let cx = BOT.x + 40 * BOT.s, cy = BOT.y - 360 * BOT.s * .32, crx = 95, cry = 34;
    if (PIMG) { const h = 406 * BOT.s, w = h * PIMG.naturalWidth / PIMG.naturalHeight; cx = BOT.x - w / 2 + w * SWEAT_ON_IMG.fx; cy = BOT.y - h + h * SWEAT_ON_IMG.fy; crx = w * SWEAT_ON_IMG.rx; cry = h * SWEAT_ON_IMG.ry; }
    g.save(); g.globalAlpha = 1 - circOut; g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = M.tomato;
    g.beginPath(); g.ellipse(cx, cy, crx, cry, -.06, -1.2, -1.2 + circ * Math.PI * 2.15); g.stroke(); g.restore();
  }
  // P6: someone sips, shrugs: "biasa aja"
  const sip = arrive(t, K.biasa - .15, .3, 1.4);
  if (sip.on && t < K.y2010 + .6) {
    const shrug = prog(t, K.biasa + .25, K.biasa + .45, ease.out) > .5 && t < K.sakit - .1, sick = t >= K.sakit - .1;
    const shiver = sick ? Math.sin(t * 55) * 4 : 0;
    const hop = leave(t, K.y2010 - .05, .25), crouch = prog(t, K.y2010 - .16, K.y2010 - .05) * (1 - prog(t, K.y2010 - .05, K.y2010 + .02));
    person(g, tc, { x: 880 + shiver + hop * 500, y: 1470 - Math.sin(hop * Math.PI) * 160, sq: crouch * .12, s: .78 * sip.s, dir: -1, seed: 191, garment: M.mustard, collar: M.cream, hair: M.ink, hairFront: true,
      eyes: sick ? 'shut' : shrug ? 'shut' : 'dot', mouth: sick ? 'wavy' : shrug ? 'line' : 'o', brow: sick ? -.9 : 0, blink: blinkAt(t, 9), cheeks: sick ? M.tomato : null,
      hl: shrug ? { x: -150, y: -470 } : sick ? { x: -40, y: -330 } : { x: -90, y: -240 }, hr: shrug ? { x: 150, y: -470 } : sick ? { x: 30, y: -330 } : { x: 40, y: -470 },
      held: (g2, h) => { if (!shrug) { g2.save(); g2.translate(h.x + 10, 0); g2.scale(-1, 1); prodBottle(g2, tc, 0, h.y + 60, .45, 192); g2.restore(); } } });  // the figure is mirrored (dir -1): un-mirror the real label
    if (sick) { stroke(g, P.open([[880 + shiver - 30 * .78, 1470 - 470 * .78], [880 + shiver - 75 * .78, 1470 - 450 * .78]]), 5, M.ink, tc, 193);
      if (hop < .05) for (let i = 0; i < 2; i++) drop(g, tc, 820 + i * 90, 1050 - ((tc * 1.6 + i * .5) % 1) * -50, .2, M.blueL, 194 + i); }
  }
  g.restore();
}
function S56hud(g, t) {
  slam(g, t, [[['POCARI', M.cream, M.ink, K.pocari1]], [['SWEAT', M.cream, M.tomato, K.sweat]]], 300, 150, { t1: K.namanya - .2 });
  const tag = arrive(t, K.aneh + .18, .24, 1.8);
  if (tag.on && t < K.biasa) { g.save(); g.translate(540, 250); g.scale(tag.s, tag.s); g.rotate(-.04); g.globalAlpha = tag.a;
    cel(g, P.rr(-470, -78, 940, 156, 28), M.ink, { t: twos(t), seed: 470, lw: 4 }); slabText(g, 'SWEAT = KERINGAT', 0, 4, 84, M.cream, M.tomato); g.restore(); }
  [[K.kok, 270, 520], [K.minuman2, 540, 450], [K.sakit, 810, 520]].forEach(([t0, x, y], i) => {
    const A = arrive(t, t0, .2, 2.2); if (!A.on || t > K.tahun2) return;
    g.save(); g.translate(x, y + Math.sin(t * 5 + i) * 6); g.scale(A.s, A.s); g.rotate((i - 1) * .14); slabText(g, '?', 0, 0, 190, M.cream, M.tomato); g.restore();
  });
}

// ---------- S7: 2010, the numbers, the tide ----------
function S7(g, t) {
  const tc = twos(t), kk = kick(t, [[K.y2010, 14], [K.jangan, 8]]);
  g.save(); g.translate(kk.x, kk.y);
  const bar = prog(t, K.naik - .2, K.naik + .4, ease.inOut), tdn = prog(t, K.pocari2 - .3, K.jangan, ease.inOut);
  const crane = prog(t, K.kasus - .4, K.kasus + .5, ease.inOut);
  cam(g, { x: 540, y: lerp(560, 960, crane), z: lerp(1.2, 1.0, crane), r: 0 });
  plane(g, M.tomato, M.tomato2, 1460);
  // chart card
  const card = arrive(t, K.kasus - .25, .3, 1.3);
  if (card.on) {
    g.save(); g.translate(540, 1010); g.scale(card.s, card.s); g.globalAlpha = card.a;
    cel(g, P.rr(-420, -300, 840, 600, 26), M.cream, { t: tc, seed: 200, lw: 5 });
    sansText(g, 'kasus DBD per 100.000 penduduk', 0, -248, 48, M.ink, { w: 600 });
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
    const x = lerp(-120, 1200, p), y = 600 + i * 30 + Math.sin(p * 20 + i) * 22; g.save(); g.translate(x, y); g.rotate(.1);
    cel(g, P.ell(0, 0, 34, 10), M.ink, { t: tc, seed: 210 + i, line: false }); stroke(g, P.open([[30, 0], [62, 6]]), 3, M.ink, tc, 214 + i);
    const flap = Math.sin(t * 90 + i) * .5 + .5; g.globalAlpha = .7;
    cel(g, P.ell(-6, -16 - flap * 6, 22, 9, -.6), M.cream, { t: tc, seed: 217 + i, lw: 2.5 });
    for (const k of [-1, 0, 1]) stroke(g, P.open([[k * 10, 8], [k * 14 - 6, 30]]), 2.5, M.ink, tc, 220 + i); g.restore();
  }
  // P7: the blue tide pushes the red back, the bottle rides it
  const tide = prog(t, K.momen + .2, K.pocari2 + .35, ease.inOut);
  if (tide > .001) {
    const fill = prog(t, K.dia2 - .65, K.dia2 - .2, ease.in), top = lerp(lerp(1950, 1000, tide), -300, fill);
    g.save(); g.beginPath(); g.moveTo(-200, 2200); g.lineTo(-200, top);
    for (let x = -200; x <= 1300; x += 40) g.lineTo(x, top + Math.sin(x * .012 + t * 3) * 22 + Math.sin(x * .03 - t * 4) * 8);
    g.lineTo(1300, 2200); g.closePath(); g.fillStyle = M.blue; g.fill(); g.lineWidth = 6; g.strokeStyle = M.ink; g.stroke(); g.restore();
    // house treatment: a darker lower band, a dashed highlight under the crest, rising bubbles
    g.save(); g.fillStyle = M.blue2; g.globalAlpha = .55; g.beginPath(); g.moveTo(-200, 2200);
    for (let x = -200; x <= 1300; x += 40) g.lineTo(x, top + 260 + Math.sin(x * .01 - t * 2.4) * 26); g.lineTo(1300, 2200); g.closePath(); g.fill(); g.restore();
    g.save(); g.setLineDash([26, 18]); g.lineWidth = 5; g.strokeStyle = M.blueL; g.beginPath();
    for (let x = -200; x <= 1300; x += 40) g.lineTo(x, top + 34 + Math.sin(x * .012 + t * 3) * 18); g.stroke(); g.restore();
    for (let i = 0; i < 10; i++) { const p = (t * .5 + hash(i)) % 1; cel(g, P.ell(80 + hash(i + 3) * 920, lerp(top + 900, top + 60, p), 8 + hash(i) * 10, 8 + hash(i) * 10), M.blueL, { t: tc, seed: 330 + i, lw: 2.5 }); }
    { g.save(); g.translate(540, Math.max(top + 300, 1300 - fill * 120) + Math.sin(t * 3) * 10); g.rotate(Math.sin(t * 2.2) * .06); g.scale(1 + fill * .5, 1 + fill * .5); prodBottle(g, tc, 0, 0, .85, 230); g.restore(); }
  }
  medallion(g, t, K.y2010, 540, 400, 150, '2010', { burst: M.mustard, plate: M.tomato2, t1: K.naik + .3 });
  g.restore();
}
function S7hud(g, t) {
  if (t >= K.jangan && t < K.jangan + 2.5 / 30) starburst(g, W / 2, 400, 200, 360, 16, M.mustard, .2, .95);
  chip(g, t, K.kasus, 'Sumber: CNN (2020)', 800, 1372, { size: 40, t1: K.pocari2 });
  slam(g, t, [[['JANGAN', M.cream, M.ink, K.jangan], ['SAMPE', M.cream, M.ink, K.sampe]], [['DEHIDRASI', M.blueL, M.ink, K.dehidrasi]]], 330, 120, { t1: K.dia2 - .3, from: 1.0 });
  
}

// ---------- S89: night bedroom, the quiet breath, then the nightstand riot ----------
function S89cam(t) {
  const a = prog(t, K.cepet - .3, K.cepet + .2, ease.inOut), b = prog(t, K.nemenin - .2, K.nemenin + .3, ease.inOut), c2 = prog(t, K.lupain - .5, K.lupain + .1, ease.inOut);
  const push = prog(t, K.jujur - .15, K.jujur + .6, ease.inOut);
  let x = 540, y = 1000, z = 1.0;
  x = lerp(x, 830, a); y = lerp(y, 1110, a); z = lerp(z, 1.55, a);
  x = lerp(x, 900, b); y = lerp(y, 1080, b); z = lerp(z, 2.0, b);
  x = lerp(x, 400, c2); y = lerp(y, 1110, c2); z = lerp(z, 1.3, c2);
  return { x: lerp(x, 135, push), y: lerp(y, 1110, push), z: lerp(z, 2.15, push), r: 0 };
}
function S89(g, t) {
  const tc = twos(t), c = S89cam(t), kk = kick(t, [[K.apa, 10]]);
  g.save(); g.translate(kk.x, kk.y); cam(g, c);
  plane(g, M.night, M.night2, 1460);
  // window with moon
  cel(g, P.ell(560, 560, 170, 170), M.night2, { t: tc, seed: 240, lw: 6 });
  const mh = prog(t, K.cepet - .1, K.nemenin + .9, ease.inOut);
  g.save(); g.beginPath(); g.arc(560, 560, 168, 0, Math.PI * 2); g.clip(); cel(g, P.ell(lerp(470, 650, mh), lerp(600, 500, mh), 70, 70), M.cream, { t: tc, seed: 241, line: false }); g.restore();
  stroke(g, P.open([[390, 560], [730, 560]]), 6, M.ink, tc, 242); stroke(g, P.open([[560, 390], [560, 730]]), 6, M.ink, tc, 243);
  const cur = Math.sin(t * 1.3) * 10; cel(g, P.poly([[760, 330], [880 + cur, 330], [850 + cur * 1.4, 860], [770, 860]]), M.plum, { t: tc, seed: 244 });
  // wall clock: hours pass on "cepet dan sering"
  const hrs = prog(t, K.cepet - .1, K.nemenin + .9, ease.inOut) * 3;
  cel(g, P.ell(990, 620, 82, 82), M.cream, { t: tc, seed: 245, lw: 5 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(g, P.open([[990 + Math.cos(a) * 64, 620 + Math.sin(a) * 64], [990 + Math.cos(a) * 72, 620 + Math.sin(a) * 72]]), 3, M.ink, tc, 246); }
  const ah = -Math.PI / 2 + (2 + hrs) / 12 * Math.PI * 2, am = -Math.PI / 2 + hrs * Math.PI * 2;
  stroke(g, P.open([[990, 620], [990 + Math.cos(ah) * 38, 620 + Math.sin(ah) * 38]]), 7, M.ink, tc, 247);
  stroke(g, P.open([[990, 620], [990 + Math.cos(am) * 58, 620 + Math.sin(am) * 58]]), 4, M.tomato, tc, 248);
  // lamp light pool (pulses warm on "lupain")
  const glow = .16 + .14 * prog(t, K.lupain - .2, K.lupain + .3, ease.out) * (1 - prog(t, K.jujur + .2, K.jujur + .8));
  const rg = g.createRadialGradient(60, 1080, 10, 60, 1080, 560); rg.addColorStop(0, `rgba(240,200,120,${glow * 2.4})`); rg.addColorStop(1, 'rgba(240,200,120,0)');
  g.fillStyle = rg; g.fillRect(-800, 200, 1800, 1800);
  // nightstand + lamp + the bottle and a glass
  cel(g, P.rr(-90, 1240, 420, 240, 14), M.sand, { t: tc, seed: 250 }); stroke(g, P.open([[-60, 1330], [300, 1330]]), 4, M.ink, tc, 251);
  stroke(g, P.open([[-70, 1222], [-70, 1010]]), 6, M.ink, tc, 252); cel(g, P.rr(-110, 1218, 80, 22, 8), M.ink, { t: tc, seed: 254, line: false });
  cel(g, P.poly([[-140, 1020], [0, 1020], [-30, 930], [-110, 930]]), M.mustard, { t: tc, seed: 253 });
  const items = [[-1, 140, 'bottle'], [-1, 295, 'water'], [T('pas', 5), 220, 'guava'], [K.dbd3, 55, 'coconut'], [K.keluarga2, -25, 'jar']];
  const bump = t >= K.minum3 ? 1 + .1 * Math.exp(-10 * (t - K.minum3)) * Math.cos((t - K.minum3) * 30) : 1;
  [...items].sort((a, b) => (a[2] === 'bottle') - (b[2] === 'bottle')).forEach(([t0, x, kind]) => { const A = t0 < 0 ? { on: true, s: 1 } : arrive(t, t0, .2, 1.5); if (!A.on) return;
    const ap = t >= K.apa ? 1 + .08 * Math.exp(-14 * (t - K.apa)) : 1, s2 = A.s * (kind === 'bottle' ? bump : 1) * ap; g.save(); g.translate(x, 1242); g.scale(s2, s2); g.translate(-x, -1242);
    if (kind === 'bottle') prodBottle(g, tc, x, 1244, .5, 255);
    else if (kind === 'guava') glassOf(g, tc, x, 1242, M.pink, 257);
    else if (kind === 'water') glassOf(g, tc, x, 1242, M.blueL, 258);
    else if (kind === 'coconut') { cel(g, P.blob(x, 1196, 58, 50, 3, .05), M.olive2, { t: tc, seed: 259 }); cel(g, P.ell(x + 8, 1160, 22, 10), M.cream, { t: tc, seed: 260 }); stroke(g, P.open([[x + 10, 1160], [x + 30, 1080]]), 5, M.tomato, tc, 261); }
    else { cel(g, P.rr(x - 40, 1132, 80, 110, 12), M.tomato2, { t: tc, seed: 262 }); cel(g, P.rr(x - 44, 1118, 88, 24, 6), M.ink, { t: tc, seed: 263, line: false }); }
    g.restore(); });
  g.save(); g.translate(70, 0);
  // mother first: she sits on the far side of the bed, the mattress hides her lower body
  const give = prog(t, K.cepet - .2, K.cepet + .2, ease.inOut) * (1 - prog(t, K.nemenin - .25, K.nemenin, ease.inOut));
  const reach = prog(t, K.nemenin - .2, K.nemenin + .3, ease.inOut);
  const hr = { x: lerp(lerp(110, 205, give), 240, reach), y: lerp(lerp(-240, -300, give), -380, reach) };
  person(g, tc, { x: 610, y: 1440, s: 1.0, dir: 1, seed: 281, garment: M.tomato2, collar: M.cream, hair: M.plum, bun: true, hairFront: true,
    eyes: 'dot', mouth: t > K.nemenin + .3 ? 'smile' : t < K.cepet ? 'frown' : 'line', brow: t < K.nemenin ? -1.2 : -.3, blink: blinkAt(t, 3), lookX: .5, upper: true,
    tilt: .05 * reach, hl: { x: -60, y: -250 }, hr,
    });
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
  if (t > K.lupain) { g.beginPath(); g.arc(860, 1120, 16, .3, Math.PI - .3); g.stroke(); }
  g.fillStyle = M.tomato; g.globalAlpha = .5; g.beginPath(); g.ellipse(818, 1112, 16, 11, 0, 0, Math.PI * 2); g.ellipse(902, 1112, 16, 11, 0, 0, Math.PI * 2); g.fill(); g.restore();
  if (t < K.lupain) { stroke(g, P.open([[860, 1124], [800, 1150]]), 6, M.ink, tc, 276); cel(g, P.ell(798, 1151, 6, 6), M.tomato, { t: tc, seed: 277, line: false }); }
  if (t < K.nemenin) drop(g, tc, 930, 1050 + ((tc * 1.5) % 1) * 30, .22, M.blueL, 278);
  // blanket over the body
  cel(g, g2 => { g2.beginPath(); g2.moveTo(350, 1330); g2.lineTo(350, 1236); g2.quadraticCurveTo(520, 1180, 700, 1196); g2.quadraticCurveTo(800, 1150, 860, 1160); g2.lineTo(900, 1190); g2.lineTo(1000, 1250); g2.lineTo(1000, 1330); g2.closePath(); }, M.mustard, { t: tc, seed: 279 });
  for (let i = 0; i < 4; i++) stroke(g, P.open([[420 + i * 130, 1220], [400 + i * 130, 1320]]), 3, M.olive2, tc, 280 + i);
  g.restore();
  // her hand rests on the compress on "nemenin" (drawn on top of the bed)
  if (give > .3) glassOf(g, tc, 610 + hr.x - 10, 1440 + hr.y + 70, M.blueL, 292);
  if (reach > .5 || give > .3) cel(g, P.ell(610 + hr.x, 1440 + hr.y, 22, 20), M.skin, { t: tc, seed: 291, lw: 3.5 });
  g.restore();
  g.restore();
}
function glassOf(g, tc, x, y, col, seed) {
  cel(g, P.poly([[x - 36, y - 130], [x + 36, y - 130], [x + 28, y], [x - 28, y]]), M.cream, { t: tc, seed, alpha: .8 });
  cel(g, P.poly([[x - 32, y - 92], [x + 32, y - 92], [x + 27, y - 4], [x - 27, y - 4]]), col, { t: tc, seed: seed + 50, line: false });
}
function S89hud(g, t) {
  const km = arrive(t, K.komen - .04, .18, 1.2), press = t >= K.bawah ? 1 - .08 * Math.exp(-16 * (t - K.bawah)) : 1;
  if (km.on) { g.save(); g.translate(W / 2, 1470); g.scale(km.s * press, km.s * press); g.rotate(-.02);
    cel(g, P.rr(-400, -70, 800, 140, 26), M.tomato, { t: twos(t), seed: 460, lw: 5 });
    slabText(g, 'KOMEN DI BAWAH', -45, 4, 56, M.cream, M.ink);
    const by = 8 + Math.sin(t * 9) * 8; cel(g, P.poly([[322, -24 + by], [356, -24 + by], [356, 6 + by], [376, 6 + by], [339, 44 + by], [302, 6 + by], [322, 6 + by]]), M.cream, { t: twos(t), seed: 461, lw: 4 });
    g.restore(); }
  // the principle sits on its own paper title card (the window must not cut through it)
  const cd = arrive(t, K.susah - .04, .18, 1.15), cdOut = leave(t, K.jujur - .12, .22);
  if (cd.on && cdOut < .999) { g.save(); g.translate(W / 2, 360); g.scale(cd.s * (1 - cdOut), cd.s * (1 - cdOut)); g.rotate(-.02);
    cel(g, P.rr(-430, -180, 860, 360, 30), M.night2, { t: twos(t), seed: 420, lw: 5, amt: 1.6 }); g.restore(); }
  slam(g, t, [[['SUSAH', M.cream, M.ink, K.susah]], [['DILUPAIN', M.mustard, M.ink, K.lupain]]], 280, 150, { t1: K.jujur - .12, sizes: [150, 150] });
  slam(g, t, [[['JUJUR...', M.cream, M.ink, K.jujur]]], 280, 170, { t1: K.minum3 - .12 });
  slam(g, t, [[['MINUM', M.cream, M.ink, K.minum3]], [['APA?', M.mustard, M.ink, K.apa]]], 240, 190, { sizes: [150, 210] });
}

// ---------- director: every station change goes through a round object ----------
const scr = (c, wx, wy) => ({ x: W / 2 + (wx - c.x) * c.z, y: H / 2 + (wy - c.y) * c.z });
function scene(g, t) {
  const i12 = prog(t, K.cerita - .26, K.cerita + .16, ease.in);
  const i23 = prog(t, K.dia1 - .32, K.dia1 + .14, ease.in);
  const i45 = prog(t, K.lahirlah - .02, K.lahirlah + .4, ease.in);
  const i67 = prog(t, K.y2010 + .16, K.y2010 + .56, ease.in);
  const i78 = prog(t, K.dia2 - .22, K.dia2 + .22, ease.in);
  if (t < K.cerita - .26) S1(g, t);
  else if (t < K.dia1 - .32) { if (i12 < 1) { S1(g, t); const p = scr(S1cam(t), 150, 640); iris(g, i12, p.x, p.y, g2 => S2(g2, t)); } else S2(g, t); }
  else if (t < K.lahirlah - .02) { if (i23 < 1) { S2(g, t); const p = scr(S2cam(t), SUN.x, SUN.y); iris(g, i23, p.x, p.y, g2 => S34(g2, t)); } else S34(g, t); }
  else if (t < K.y2010 + .16) { if (i45 < 1) { S34(g, t); const p = scr(S34cam(t), 540 + FX, 1120); iris(g, i45, p.x, p.y, g2 => S56(g2, t), M.cream); } else S56(g, t);
    medallion(g, t, K.y2010, 540, 400, 150, '2010', { burst: M.mustard, plate: M.tomato2 }); }
  else if (t < K.dia2 - .22) { if (i67 < 1) { S56(g, t); medallion(g, t, K.y2010, 540, 400, 150, '2010', { burst: M.mustard, plate: M.tomato2 }); iris(g, i67, 540, 400, g2 => S7(g2, t), M.cream); } else S7(g, t); }
  else { if (i78 < 1) { S7(g, t); const p = scr(S89cam(t), 610, 520); iris(g, i78, p.x, p.y, g2 => S89(g2, t), M.cream); } else S89(g, t); }
}
function hud(g, t) {
  if (t < K.cerita) S1hud(g, t);
  else if (t < K.dia1) S2hud(g, t);
  else if (t < K.lahirlah + .2) S34hud(g, t);
  else if (t < K.y2010 + .3) S56hud(g, t);
  else if (t < K.dia2) S7hud(g, t);
  else S89hud(g, t);
  // health disclaimer: big, stamped, held through the quiet beat
  if (t < K.dia2 - .2) chip(g, t, K.jangan, '● BUKAN OBAT DBD', 540, 600, { size: 52, bg: M.cream, col: M.tomato2, t1: K.dia2 - .3 });
  else chip(g, t, K.dia2 + .15, '● BUKAN OBAT DBD', 540, 1520, { size: 52, bg: M.cream, col: M.tomato2, t1: K.nemenin });
  // the bottle is a stand-in, not the real pack
}

startMid({
  build: async () => { anchors(); try { PIMG = await loadImg('./footage/pocari.png'); POUT = await (await fetch('./footage/pocari_outline.json')).json(); } catch (e) { PIMG = null; } },
  draw: (g, t) => { scene(g, t); },
  overlay: (g, t) => { hud(g, t); if (t < K.komen - .1) captionCard(g, t, { keys: KEYS, y: 1660 }); finish(g, t); },
  blurSamples: 1,
});
