// Bear Brand: "the case of the milk can". One long dossier page; the camera travels down it exhibit by exhibit.
import { W, H, clamp, lerp, ease, prog, hash, T, E, track, startToon } from '../../vendor/toon.js';
import * as D from './dossier.js';
const { PAL, F } = D;
const BASE = new URL('./', import.meta.url).href;
const SEC = 2100, Y = i => i * SEC;                     // section i occupies [Y(i), Y(i)+1920]
let K = {}, CH = [];
const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);

function timing() {
  K = {
    s1: t('juli') - .4, s2: t('harganya') - .35, s3: t('padahal') - .35, s4: t('terus') - .35, s5: t('orang', 3) - .35,
    s6: t('bear', 3) - .35, s7: t('iklan') - .35, s8: t('bear', 4) - .35,
  };
}
const SECT = () => [[0, 0], [1, K.s1], [2, K.s2], [3, K.s3], [4, K.s4], [5, K.s5], [6, K.s6], [7, K.s7], [8, K.s8]];
function camera(tt) {
  const keys = [{ t: 0, x: 540, y: 960, z: 1.0 }, { t: .18, x: 540, y: 960, z: 1.0 }, { t: .3, x: 540, y: 980, z: 1.035, e: ease.out }];
  for (const [i, ts] of SECT().slice(1)) {
    const prev = keys[keys.length - 1];
    keys.push({ t: ts - .02, x: 540 + (i % 2 ? 10 : -10), y: prev.y - 25, z: prev.z + .04, e: ease.inOut });   // slow push + drift while reading
    keys.push({ t: ts + .45, x: 540, y: Y(i) + 960, z: 1.0, e: ease.inOutExpo });         // whip down the file
  }
  // push-ins on reveals
  keys.push({ t: t('susu', 2) - .1, x: 540, y: Y(3) + 960, z: 1.0, e: ease.out }, { t: t('matiin') + .1, x: 540, y: Y(3) + 1060, z: 1.24, e: ease.inOutExpo },
    { t: t('ahli') - .15, x: 540, y: Y(3) + 1065, z: 1.26, e: ease.out }, { t: t('ahli') + .3, x: 540, y: Y(3) + 1020, z: 1.0, e: ease.inOutExpo },
    { t: t('salah', 1) - .2, x: 540, y: Y(8) + 960, z: 1.0, e: ease.out }, { t: t('komen') - .1, x: 540, y: Y(8) + 990, z: 1.05, e: ease.inOut });
  keys.sort((a, b) => a.t - b.t);
  const c = track(keys, tt);
  const hits = [[t('kebal'), 14], [t('ppkm'), 8], [t('17ribuan'), 12], [t('obat'), 16], [t('vaksin'), 16], [t('bear', 2), 6], [t('zaman'), 12], [t('kepercayaan'), 10], [t('hoaks'), 16], [t('komen') + .02, 18]];
  const sh = D.shake(tt, hits);
  return { x: c.x + sh.x, y: c.y + sh.y, z: c.z };
}
const secOn = (i, cam) => Math.abs(Y(i) + 960 - cam.y) < 2400;

// ---------- separators between pages of the file ----------
function separator(g, i) {
  const y = Y(i) - 90; g.save(); g.fillStyle = PAL.paper2; g.fillRect(-200, y - 90, W + 400, 180);
  g.setLineDash([6, 14]); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]);
  for (const x of [200, 880]) { g.fillStyle = '#9AA0A8'; g.fillRect(x - 40, y - 8, 80, 16); g.strokeStyle = PAL.ink; g.lineWidth = 3; g.strokeRect(x - 40, y - 8, 80, 16); }
  D.text(g, `— HAL. ${i + 1} —`, W / 2, y + 60, 26, F.mono, PAL.ink, { align: 'center', weight: 800 }); g.restore();
}
function bigNum(g, s, x, y, size, a = 1) {   // giant halftone exhibit numeral bleeding off the frame
  g.save(); g.globalAlpha = a; g.font = `${size}px ${F.fat}`; g.textBaseline = 'alphabetic'; g.fillStyle = PAL.yel; g.fillText(s, x, y);
  const w = g.measureText(s).width; g.globalCompositeOperation = 'source-atop';
  D.halftone(g, x, y - size, w, size * 1.1, (px, py) => .25 + .6 * clamp((py - (y - size)) / size), PAL.red, 22, .26); g.restore();
}
function label(g, s, x, y, size = 30, fill = PAL.ink, col = PAL.white, o = {}) {
  g.save(); g.font = `800 ${size}px ${F.mono}`; const w = g.measureText(s).width; const bx = o.align === 'center' ? x - w / 2 - 18 : x - 18;
  g.fillStyle = fill; g.beginPath(); g.roundRect(bx, y - size * .95, w + 36, size * 1.45, 8); g.fill(); D.text(g, s, bx + 18, y + size * .1, size, F.mono, col, { weight: 800 }); g.restore();
}
function card(g, x, y, w, h, rot, body) {   // a pinned paper card with ink outline + overprint shadow
  g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = PAL.yel; g.globalCompositeOperation = 'multiply'; g.fillRect(-w / 2 + 12, -h / 2 + 12, w, h); g.globalCompositeOperation = 'source-over';
  g.fillStyle = PAL.white; g.fillRect(-w / 2, -h / 2, w, h); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.strokeRect(-w / 2, -h / 2, w, h); body(g, w, h);
  g.fillStyle = PAL.red; g.beginPath(); g.arc(0, -h / 2 + 4, 13, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.restore();
}
const popS = (tt, t0, d = .38) => D.back(tt, t0, d);

// ---------- S0 cover: the suspect ----------
function s0(g, tt) {
  const y = Y(0);
  // height chart
  g.save(); for (let k = 0; k <= 10; k++) { const yy = y + 800 + k * 70; g.fillStyle = PAL.ink; g.fillRect(140, yy, k % 2 ? 60 : 800, k % 2 ? 4 : 6);
    if (k % 2 === 0) D.text(g, String(200 - k * 10), 150, yy - 10, 34, F.mono, PAL.ink, { weight: 800 }); } g.restore();
  D.halftone(g, 120, y + 680, 840, 900, D.radial(540, y + 1190, 80, 470, .9), PAL.yel, 24, .26);
  const dk = clamp(tt / .18), drop = (1 - ease.in(dk)) * -140, sq = tt < .18 ? 1 : 1 + .07 * Math.exp(-10 * (tt - .18)) * Math.cos((tt - .18) * 32);
  const sc = { s: (tt < .18 ? 1.06 : 1) }; g.save(); g.translate(540, y + 1180 + drop); g.scale(1 / sq, sq); g.translate(-540, -(y + 1180));
  if (tt >= .18 && tt < .45) D.star(g, 540, y + 1330, 40, 90, 12, 0, PAL.yel, { seed: 2, lw: 5 });
  D.can(g, 540, y + 1180, 1.5 * sc.s, { rot: -.03 + .02 * Math.sin(tt * 2.2) }); g.restore();
  // name plate
  g.save(); g.translate(540, y + 1525); g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(-300, -46, 600, 92, 10); g.fill();
  D.text(g, 'TERSANGKA: SUSU BERUANG', 0, 14, 40, F.mono, PAL.white, { align: 'center', weight: 800 }); g.restore();
  D.headline(g, tt, -1.2, 'MINUM SUSU,', 70, y + 400, 120);
  D.headline(g, tt, -.9, [['KEBAL ', PAL.red], ['COVID?', PAL.red]], 70, y + 590, 170);
  if (tt > t('kebal') - .05) { const u = D.eOut((tt - t('kebal') + .05) / .25); g.save(); g.strokeStyle = PAL.red; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.ellipse(540, y + 540, 500, 100, -.03, Math.PI * .9, Math.PI * .9 + u * 6.5); g.stroke(); g.restore(); }
  D.stamp(g, tt, t('kebal'), 'KATANYA', 790, y + 1370, 64, .16);
  if (tt > .7) { const s = popS(tt, .7); g.save(); g.translate(70, y + 700); g.scale(s, s); label(g, 'PPKM DARURAT · JULI 2021', 18, 20, 34, PAL.ink, PAL.yel); g.restore(); }
}
// ---------- S1 exhibit 01: viral ----------
function s1(g, tt) {
  const y = Y(1); // typed date
  const date = '03.07.2021', n = Math.floor(clamp((tt - K.s1 - .12) / .5) * date.length);
  D.text(g, date.slice(0, n), 70, y + 400, 116, F.mono, PAL.ink, { weight: 800 });
  if (tt > t('ppkm') - .1) { const s = popS(tt, t('ppkm') - .1); g.save(); g.translate(70, y + 500); g.scale(s, s); label(g, 'PPKM DARURAT · HARI 1', 18, 20, 40, PAL.red, PAL.white); g.restore(); }
  // the phone: a shelf being emptied
  const t0 = K.s1 + .25; if (tt > t0) {
    const s = popS(tt, t0, .45); g.save(); g.translate(540, y + 1000); g.scale(s, s);
    D.phone(g, 0, 0, 540, 700, (g2, x, yy, w, h) => {
      g2.fillStyle = '#D9CBA8'; g2.fillRect(x, yy, w, h);
      for (let r = 0; r < 3; r++) { const sy = yy + 150 + r * 200; g2.fillStyle = PAL.ink; g2.fillRect(x, sy + 70, w, 10);
        for (let c2 = 0; c2 < 6; c2++) { const id = r * 6 + c2, gone = tt > t('ngeborong') - .2 + hash(id) * (t('kali') - t('ngeborong')); if (!gone) D.can(g2, x + 50 + c2 * 85, sy, .27); } }
      // grabbing hands
      for (let k = 0; k < 4; k++) { const ph = (tt * 1.6 + k * .27) % 1, reach = Math.sin(ph * Math.PI), hx = x + 70 + k * 130 + 20 * Math.sin(tt * 3 + k), hy = yy + h + 40 - reach * (h * (.45 + .15 * (k % 2)));
        if (tt > t('ngeborong') - .3) { g2.lineCap = 'round'; g2.lineWidth = 46; g2.strokeStyle = PAL.ink; g2.beginPath(); g2.moveTo(hx, hy); g2.lineTo(hx + 10, yy + h + 80); g2.stroke(); g2.lineWidth = 32; g2.strokeStyle = [PAL.blue, PAL.red, PAL.yel, '#7FB069'][k]; g2.stroke();
          if (reach < .7 && ph > .5) D.can(g2, hx, hy - 30, .22, { rot: .3 });
          g2.fillStyle = '#E9B98B'; g2.beginPath(); g2.ellipse(hx, hy - 10, 36, 40, 0, 0, 7); g2.fill(); g2.lineWidth = 6; g2.strokeStyle = PAL.ink; g2.stroke();
          for (let f = -1; f <= 1; f++) { g2.beginPath(); g2.ellipse(hx + f * 20, hy - 46, 10, 16, 0, 0, 7); g2.fillStyle = '#E9B98B'; g2.fill(); g2.stroke(); } } }
      g2.fillStyle = 'rgba(28,36,64,.78)'; g2.beginPath(); g2.arc(x + w / 2, yy + 56, 0, 0, 7); g2.fill();
      label(g2, '● VIRAL', x + 40, yy + 60, 30, PAL.red, PAL.white); label(g2, '● ILUSTRASI', x + w - 250, yy + 60, 28, PAL.ink, PAL.white);
    }); g.restore();
  }
  // view counter
  if (tt > t('ditonton') - .1) { const k = clamp((tt - t('ditonton')) / Math.max(.4, t('kali') - t('ditonton'))), v = 793.2 * ease.out(k);
    const s = popS(tt, t('ditonton') - .1); g.save(); g.translate(540, y + 1500); g.scale(s, s);
    D.text(g, v.toFixed(1).replace('.', ',') + ' RB', 0, 0, 120, F.fat, PAL.ink, { align: 'center', stroke: 0 });
    D.text(g, 'KALI DITONTON · 3/7/2021', 0, 60, 40, F.mono, PAL.ink, { align: 'center', weight: 800 }); g.restore(); }
}
// ---------- S2 exhibit 02: price ----------
function priceTag(g, x, y, s, rot, fill, txt, sub, dots) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const p = new Path2D(); p.moveTo(-320, -120); p.lineTo(220, -120); p.lineTo(320, 0); p.lineTo(220, 120); p.lineTo(-320, 120); p.closePath();
  g.fillStyle = fill; g.fill(p); if (dots) { g.save(); g.clip(p); g.globalCompositeOperation = 'multiply'; D.halftone(g, -330, -130, 660, 260, (px, py) => .2 + .5 * clamp((py - y + 110 * s) / (220 * s)), dots, 20, .26); g.restore(); }
  g.lineWidth = 8; g.strokeStyle = PAL.ink; g.stroke(p); g.fillStyle = PAL.paper; g.beginPath(); g.arc(245, 0, 20, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
  D.text(g, txt, -290, 62, 104, F.fat, PAL.ink); D.text(g, sub, -290, -72, 34, F.mono, PAL.ink, { weight: 800 }); g.restore();
}
function s2(g, tt) {
  const y = Y(2); D.headline(g, tt, K.s2 - .3, 'HAMPIR', 70, y + 400, 130);
  D.headline(g, tt, K.s2 - .05, '2X LIPAT', 70, y + 560, 150, { col: PAL.red });
  const a = popS(tt, K.s2 + .05); if (a > 0) {
    priceTag(g, 500, y + 830, a, -.06, PAL.white, 'Rp9.000', 'HARGA NORMAL', PAL.blue);
    if (tt > t('dijual')) { const k = clamp((tt - t('dijual')) / .3); g.save(); g.strokeStyle = PAL.red; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, y + 850); g.lineTo(lerp(190, 760, k), y + 850 - 40 * k); g.stroke(); g.restore(); }
  }
  const b = popS(tt, t('17ribuan') - .1, .42); if (b > 0) { priceTag(g, 520, y + 1240, b * 1.05, .05, PAL.red, 'Rp17.000', 'DI ONLINE · JULI 2021', PAL.ink);
    D.star(g, 900, y + 1030, 70, 112, 12, tt * .4, PAL.yel, { seed: 3 }); D.text(g, '≈2x', 900, y + 1050, 54, F.fat, PAL.ink, { align: 'center' }); }
  if (tt > t('online') - .1) D.text(g, 'Sumber: Kompas, Kontan, Katadata (Juli 2021)', 540, y + 1520, 36, F.mono, PAL.ink, { align: 'center', weight: 400 });
}
// ---------- S3 exhibit 03: what the experts said ----------
function s3(g, tt) {
  const y = Y(3); if (tt < t('ahli') - .1) D.headline(g, tt, K.s3 - .3, [['KATA ', PAL.ink], ['DOKTER', PAL.blue]], 70, y + 390, 140);
  else D.headline(g, tt, t('ahli') - .1, [['KATA ', PAL.ink], ['AHLI', PAL.blue]], 70, y + 390, 140);
  // the can lunges at the virus; the virus doesn't care
  const vt = K.s3 + .1, sv = popS(tt, vt);
  if (sv > 0) { const lunge = tt > t('matiin') - .15 ? Math.sin(clamp((tt - t('matiin') + .15) / .5) * Math.PI) : 0;
    D.virus(g, tt, 760, y + 900, .95 * sv, { expr: 'smug', spin: tt * .3, rot: .05 * Math.sin(tt * 3) });
    D.can(g, 320 + 200 * lunge, y + 900, 1.25 * sv, { rot: .25 * lunge - .05 });
    if (lunge > .8) D.star(g, 600, y + 880, 30, 60, 9, 0, PAL.yel, { seed: 9 });
    if (tt > t('virusnya') - .1) { const s = popS(tt, t('virusnya') - .1); g.save(); g.translate(540, y + 1210); g.scale(s, s);
      card(g, 0, 0, 840, 150, -.02, (g2) => { D.text(g2, 'IDI: susu tak bisa membunuh', 0, -12, 40, F.black, PAL.ink, { align: 'center' }); D.text(g2, 'virus Covid-19 (parafrase, Juli 2021)', 0, 44, 36, F.mono, PAL.ink, { align: 'center', weight: 400 }); }); g.restore(); }
  }
  // IPB: two stamps
  if (tt > t('ahli') - .1) { const s = popS(tt, t('ahli') - .1); g.save(); g.translate(540, y + 1420); g.scale(s, s);
    card(g, 0, 0, 840, 150, .02, (g2) => { D.text(g2, 'Pakar susu IPB: bukan obat', 0, -12, 40, F.black, PAL.ink, { align: 'center' }); D.text(g2, 'maupun vaksin (parafrase, 5 Juli 2021)', 0, 44, 36, F.mono, PAL.ink, { align: 'center', weight: 400 }); }); g.restore(); }
  D.stamp(g, tt, t('obat'), 'BUKAN OBAT', 410, y + 640, 70, -.12);
  D.stamp(g, tt, t('vaksin'), 'BUKAN VAKSIN', 650, y + 1075, 66, .08);
}
// ---------- S4 exhibit 04: line-up ----------
function s4(g, tt) {
  const y = Y(4);
  for (let k = 0; k <= 8; k++) { const yy = y + 700 + k * 80; g.fillStyle = PAL.ink; g.fillRect(40, yy, W - 80, k % 2 ? 3 : 5); }
  const hl = clamp((tt - t('bear', 2) + .1) / .3), sw0 = K.s4 + .5, sw1 = t('bear', 2) - .1, sw = clamp((tt - sw0) / Math.max(.3, sw1 - sw0));
  const spotX = tt < sw1 ? 160 + 760 * Math.sin(sw * Math.PI * .5) * (sw < 1 ? 1 : 0) + (sw >= 1 ? 380 : 0) : 540;
  if (tt > sw0 && tt < sw1) D.halftone(g, spotX - 220, y + 760, 440, 640, D.radial(spotX, y + 1060, 40, 220, .8), PAL.yel, 24, .26);
  if (hl > 0) D.halftone(g, 300, y + 600, 480, 1000, D.radial(540, y + 1060, 60, 380, hl), PAL.yel, 24, .26);
  const bands = [PAL.blue, PAL.red, null, PAL.yel, PAL.ink];
  for (let k = 0; k < 5; k++) { const x = 160 + k * 190, s = popS(tt, K.s4 + .05 + k * .07), big = k === 2 ? 1 + .12 * hl : 1;
    if (s <= 0) continue; D.can(g, x, y + 1060, .68 * s * big, k === 2 ? {} : { plain: true, band: bands[k] });
    g.save(); g.translate(x, y + 1250); g.fillStyle = PAL.ink; g.fillRect(-40, -34, 80, 60); D.text(g, String(k + 1), 0, 12, 40, F.mono, PAL.white, { align: 'center', weight: 800 }); g.restore(); }
  D.headline(g, tt, K.s4 - .3, [['KENAPA ', PAL.ink], ['DIA?', PAL.red]], 70, y + 400, 150);
  if (hl > 0) { g.save(); g.strokeStyle = PAL.red; g.lineWidth = 9; g.lineCap = 'round'; const u = ease.out(hl); g.beginPath(); g.ellipse(540, y + 1060, 150, 210, -.1, 0, u * 6.4); g.stroke(); g.restore(); }
}
// ---------- S5 exhibit 05: panic ----------
function s5(g, tt) {
  const y = Y(5), p0 = t('panik') - .2, fam = t('familiar');
  const panic = clamp((tt - p0) / 1.2), calm = clamp((tt - fam + .1) / .5);
  // dots crowd in from the edges (panic) and retreat into a clean halo round the can (familiar)
  D.halftone(g, -260, y - 40, W + 520, 2000, (px, py) => { const ex = Math.min(px, W - px, py - y, y + 1920 - py) / 520; const edge = clamp(1 - ex) * panic * .78 + panic * .06;
    const halo = calm * clamp(1 - Math.hypot(px - 540, py - (y + 1080)) / 430); return edge * (1 - halo * 1.4) * clamp((py - (y + 560)) / 320); }, PAL.ink, 24, .5);
  const pe = popS(tt, K.s5 + .25);
  if (pe > 0) { const hug = calm > 0, sh = (1 - calm) * panic * 6 * Math.sin(tt * 40);
    D.person(g, tt, { x: 540 + sh, y: y + 1150, s: 1.45 * pe, body: PAL.blue, hair: PAL.ink, expr: hug ? 'happy' : 'panic', armL: hug ? [-40, 40] : [-150, -150 + 20 * Math.sin(tt * 9)], armR: hug ? [40, 40] : [150, -150 + 20 * Math.cos(tt * 9)], seed: 4 });
    if (hug) D.can(g, 540, y + 1120, .75 * popS(tt, fam - .1)); }
  // the FAKTA card is offered and ignored (it flies off)
  const ft = t('fakta') - .25; if (tt > ft) { const k = clamp((tt - t('fakta') - .25) / .6), fx = lerp(860, 1300, ease.in(k)), fy = y + 840 - 260 * k;
    card(g, fx, fy, 260, 170, .12 + 1.2 * k, (g2) => { D.text(g2, 'FAKTA', 0, 18, 58, F.black, PAL.blue, { align: 'center' }); D.text(g2, '(dilewatin)', 0, 64, 36, F.mono, PAL.ink, { align: 'center', weight: 800 }); }); }
  D.headline(g, tt, K.s5 - .3, [['PANIK ', PAL.red], ['≠ FAKTA', PAL.ink]], 70, y + 400, 150);
  if (tt > fam - .15) { const s = popS(tt, fam - .15); g.save(); g.translate(540, y + 1490); g.scale(s, s); g.fillStyle = PAL.yel; g.beginPath(); g.roundRect(-250, -70, 500, 120, 14); g.fill(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.stroke();
    D.text(g, 'FAMILIAR', 0, 22, 84, F.slab, PAL.ink, { align: 'center' }); g.restore(); }
}
// ---------- S6 archive: grandparents ----------
function s6(g, tt) {
  const y = Y(6), s = popS(tt, K.s6 + .3, .5);
  D.headline(g, tt, K.s6 - .3, 'SEJAK ZAMAN', 70, y + 420, 116);
  D.headline(g, tt, t('zaman') - .05, 'KAKEK-NENEK', 70, y + 570, 116, { col: PAL.red });
  if (s > 0) { g.save(); g.translate(540, y + 920); g.rotate(-.05); g.scale(s * .72, s * .72);
    g.fillStyle = PAL.white; g.fillRect(-400, -340, 800, 760); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.strokeRect(-400, -340, 800, 760);
    g.save(); g.beginPath(); g.rect(-360, -300, 720, 600); g.clip(); g.fillStyle = '#E7CF9C'; g.fillRect(-360, -300, 720, 600);
    g.fillStyle = '#B98A4E'; g.fillRect(-360, 140, 720, 160);                                                // table
    D.person(g, tt, { x: -170, y: 60, s: .9, body: PAL.red, hair: '#BFC3C8', bun: '#BFC3C8', expr: 'happy', armR: [100, 70], seed: 2 });
    D.person(g, tt, { x: 190, y: 50, s: .95, body: PAL.blue, hair: '#BFC3C8', glasses: true, expr: 'sure', armL: [-110, 80], seed: 3 });
    D.can(g, 10, 120, .52, { old: 1 });
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(214,170,90,.45)'; g.fillRect(-360, -300, 720, 600); D.halftone(g, -360, -300, 720, 600, D.radial(0, 0, 200, 520, .55), '#8A5A2B', 18, .7);
    g.restore(); g.lineWidth = 5; g.strokeRect(-360, -300, 720, 600);
    D.text(g, 'arsip keluarga (ilustrasi)', 0, 384, 42, F.mono, PAL.ink, { align: 'center', weight: 800 }); g.restore(); }
  const ad1 = popS(tt, t('zaman') - .2, .4), ad2 = popS(tt, t('zaman') + .05, .4);
  if (ad1 > 0) { g.save(); g.translate(300, y + 1365); g.scale(ad1, ad1); D.print(g, D.art('ad_1906'), 0, 0, 250, 238, { rot: -.07, cap: 'IKLAN 1906' }); g.restore(); }
  if (ad2 > 0) { g.save(); g.translate(800, y + 1330); g.scale(ad2, ad2); D.print(g, D.art('ad_1953'), 0, 0, 128, 252, { rot: .06, cap: 'IKLAN 1953' }); g.restore(); }
  D.stamp(g, tt, t('kakeknenek'), 'ZAMAN DULU', 760, y + 690, 58, .14, PAL.red);
}
// ---------- S7 time: AI minute vs decades ----------
function s7(g, tt) {
  const y = Y(7);
  D.headline(g, tt, K.s7 - .3, '1 MENIT', 70, y + 390, 140, { col: PAL.blue });
  D.headline(g, tt, t('kepercayaan') - .1, [['vs ', PAL.ink], ['PULUHAN TAHUN', PAL.red]], 70, y + 540, 110);
  // left: AI ad card, glitching, with a fast timer
  const a = popS(tt, K.s7 + .05); if (a > 0) { g.save(); g.translate(290, y + 1020); g.scale(a, a);
    g.fillStyle = PAL.ink; g.beginPath(); g.roundRect(-210, -270, 420, 540, 20); g.fill();
    g.save(); g.beginPath(); g.rect(-190, -200, 380, 380); g.clip(); g.fillStyle = PAL.paper2; g.fillRect(-190, -200, 380, 380);
    for (let k = 0; k < 6; k++) { const off = (hash(Math.floor(tt * 12) + k) - .5) * 60; g.save(); g.beginPath(); g.rect(-190, -200 + k * 64, 380, 64); g.clip(); D.can(g, off, -10, .9, {}); g.restore(); }
    g.restore(); const sec = Math.min(60, Math.floor(clamp((tt - t('iklan')) / Math.max(.5, t('semenit') - t('iklan'))) * 60));
    D.text(g, sec >= 60 ? '01:00' : `00:${String(sec).padStart(2, '0')}`, 0, 240, 56, F.mono, PAL.yel, { align: 'center', weight: 800 });
    D.text(g, 'IKLAN AI', 0, -220, 34, F.mono, PAL.white, { align: 'center', weight: 800 }); D.text(g, '● ILUSTRASI', 0, 324, 38, F.mono, PAL.ink, { align: 'center', weight: 800 }); g.restore(); }
  if (tt > t('semenit')) { const s = popS(tt, t('semenit')); g.save(); g.translate(290, y + 1400); g.scale(s, s); label(g, 'IKLAN JADI ✓', 0, 0, 40, PAL.blue, PAL.white, { align: 'center' }); g.restore(); }
  // right: calendar pages stack up, year after year
  const b = t('semenit') + .25; if (tt > b) { const n = Math.floor(clamp((tt - b) / Math.max(.6, t('tahun') - b)) * 18);
    for (let k = 0; k < n; k++) { const s = popS(tt, b + k * .08, .25); g.save(); g.translate(790 + (hash(k) - .5) * 20, y + 1260 - k * 26); g.rotate((hash(k + 9) - .5) * .12); g.scale(s, s);
      g.fillStyle = PAL.white; g.fillRect(-150, -70, 300, 140); g.lineWidth = 5; g.strokeStyle = PAL.ink; g.strokeRect(-150, -70, 300, 140); g.fillStyle = PAL.red; g.fillRect(-150, -70, 300, 32); g.strokeRect(-150, -70, 300, 32);
      D.text(g, 'TAHUN', 0, 40, 40, F.black, PAL.ink, { align: 'center' }); g.restore(); } }
  D.stamp(g, tt, t('puluhan') + .05, 'IKLAN ≠ KEPERCAYAAN', 540, y + 1505, 52, -.05, PAL.red);
}
// ---------- S8 verdict ----------
function box(g, tt, t0, x, y, s1, s2) {
  const s = popS(tt, t0); if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s);
  g.lineWidth = 9; g.strokeStyle = PAL.ink; g.fillStyle = PAL.white; g.fillRect(-60, -60, 120, 120); g.strokeRect(-60, -60, 120, 120);
  D.text(g, s1, 100, -6, 56, F.black, PAL.ink); D.text(g, s2, 100, 52, 40, F.mono, PAL.ink, { weight: 800 }); g.restore();
}
function s8(g, tt) {
  const y = Y(8);
  D.headline(g, tt, K.s8 - .3, 'LAKU KERAS', 70, y + 380, 130);
  D.headline(g, tt, t('garagara') - .05, 'GARA-GARA', 70, y + 530, 100);
  D.stamp(g, tt, t('hoaks'), 'HOAKS', 560, y + 690, 84, -.1);
  box(g, tt, K.s8 + .45, 180, y + 920, 'SALAH BRAND?', 'yang jualan');
  box(g, tt, K.s8 + .6, 180, y + 1150, 'SALAH KITA?', 'yang gampang percaya');
  const cs = popS(tt, K.s8 + .4); if (cs > 0) D.can(g, 880, y + 1040, 1.0 * cs, { rot: .04 * Math.sin(tt * 2) });
  // the stamp hovers over the suspect, undecided, and lands on the comment line
  const h0 = t('salah', 1) + .25, land = t('komen');
  if (tt > h0 && tt < t('percaya') - .09) { const u = (tt - t('salah', 1)) * 2.6, yy = y + 1035 + 125 * Math.sin(u), s = 1.5 + .1 * Math.sin(u * 2);
    g.save(); g.translate(180, yy - 130); g.rotate(-.1); g.fillStyle = PAL.ink; g.globalAlpha = .22; g.beginPath(); g.ellipse(-10, 140, 120, 26, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#8B5A3C'; g.beginPath(); g.roundRect(-34, -150, 68, 120, 20); g.fill(); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(); g.fillStyle = PAL.red; g.fillRect(-90, -40, 180, 60); g.strokeRect(-90, -40, 180, 60); g.restore(); }
  D.stamp(g, tt, t('percaya'), '?', 235, y + 1035, 130, -.08, PAL.red);
  // the ending is a comment box, not a stamp: it slides up, types an answer, the send button pulses, an arrow points to the real comments
  const cb = clamp((tt - land + .25) / .35);
  if (cb > 0) { const e2 = ease.outBack(cb), by = y + 1450 + 260 * (1 - e2); g.save(); g.translate(540, by);
    g.fillStyle = PAL.yel; g.globalCompositeOperation = 'multiply'; g.beginPath(); g.roundRect(-440 + 12, -78 + 12, 880, 156, 40); g.fill(); g.globalCompositeOperation = 'source-over';
    g.fillStyle = PAL.white; g.beginPath(); g.roundRect(-440, -78, 880, 156, 40); g.fill(); g.lineWidth = 7; g.strokeStyle = PAL.ink; g.stroke();
    g.fillStyle = PAL.yel; g.beginPath(); g.arc(-360, 0, 46, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();                       // avatar
    g.fillStyle = PAL.ink; g.beginPath(); g.arc(-375, -8, 6, 0, 7); g.arc(-345, -8, 6, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(-360, 8, 16, .15 * Math.PI, .85 * Math.PI); g.stroke();
    const msg = 'Menurut gue, salah...', n = Math.floor(clamp((tt - land - .1) / .9) * msg.length), shown = msg.slice(0, n);
    D.text(g, n ? shown : 'Tulis komentar...', -290, 16, 46, F.black, n ? PAL.ink : 'rgba(28,36,64,.45)');
    if (Math.floor(tt * 3) % 2 === 0) { g.save(); g.font = `46px ${F.black}`; const cw = n ? g.measureText(shown).width : 0; g.fillStyle = PAL.ink; g.fillRect(-290 + cw + 6, -24, 5, 52); g.restore(); }
    const pulse = 1 + .12 * Math.max(0, Math.sin((tt - land) * 7)) * (tt > land + 1 ? 1 : 0);
    g.save(); g.translate(360, 0); g.scale(pulse, pulse); g.fillStyle = PAL.red; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = PAL.white; g.beginPath(); g.moveTo(-18, -22); g.lineTo(24, 0); g.lineTo(-18, 22); g.lineTo(-10, 0); g.closePath(); g.fill(); g.restore();
    g.restore(); }
  D.headline(g, tt, land - .15, [['KOMEN ', PAL.red], ['DI BAWAH', PAL.ink]], 540, y + 1330, 80, { align: 'center', maxW: 900 });
  if (tt > land + .2) { const bob = 14 * Math.sin((tt - land) * 6); g.save(); g.translate(540, y + 1585 + bob * .6); g.scale(.75, .75); g.fillStyle = PAL.red; g.beginPath(); g.moveTo(-26, -40); g.lineTo(26, -40); g.lineTo(26, 0); g.lineTo(46, 0); g.lineTo(0, 46); g.lineTo(-46, 0); g.lineTo(-26, 0); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.stroke(); g.restore(); }
}
const SCENES = [s0, s1, s2, s3, s4, s5, s6, s7, s8];
const CHIPS = [['SAMPUL', 'TERSANGKA'], ['BUKTI 01', 'VIRAL'], ['BUKTI 02', 'HARGA'], ['BUKTI 03', 'KATA AHLI'], ['BUKTI 04', 'LINE-UP'], ['BUKTI 05', 'PANIK'], ['BUKTI 06', 'ARSIP'], ['BUKTI 07', 'WAKTU'], ['PUTUSAN', '?']];
const secAt = tt => { let i = 0; for (const [k, ts] of SECT()) if (tt >= ts + .2) i = k; return i; };

function draw(g, tt) {
  const c = camera(tt);
  g.save(); g.fillStyle = PAL.paper; g.fillRect(0, 0, W, H);
  g.translate(91.8, 32.5); g.scale(.83, .83);   // safe-zone print area
  g.translate(W / 2, H / 2); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  for (let i = 0; i < SCENES.length; i++) { if (!secOn(i, c)) continue; if (i > 0) separator(g, i); SCENES[i](g, tt); }
  g.restore();
}
function overlay(g, tt) {
  // footer band: paper over the platforms' bottom UI zone, so the next page never peeks in
  g.save(); g.fillStyle = PAL.paper; g.fillRect(0, 1545, W, H - 1545); g.setLineDash([10, 10]); g.lineWidth = 3; g.strokeStyle = PAL.ink; g.beginPath(); g.moveTo(40, 1545); g.lineTo(W - 40, 1545); g.stroke(); g.restore();
  D.paperOver(g, tt);
  const i = secAt(tt); D.hud(g, tt, CHIPS[i][0], CHIPS[i][1], ['JULI 2021', '03.07.2021', 'JULI 2021', 'JULI 2021', 'JULI 2021', 'JULI 2021', '1906–2021', 'SEKARANG', 'PUTUSAN'][i]);
  const ch = CH.find(c => tt >= c[0].s - .15 && tt < c[c.length - 1].e + .25) || null; D.captionPill(g, tt, ch);
  const f0 = tt - .18; if (f0 > 0 && f0 < .25) { g.fillStyle = `rgba(255,255,255,${.22 * (1 - f0 / .25)})`; g.fillRect(0, 0, W, H); }
  const fk = tt - t('kebal'); if (fk > 0 && fk < .3) { g.fillStyle = `rgba(255,255,255,${.28 * (1 - fk / .3)})`; g.fillRect(0, 0, W, H); }
}
startToon({
  blurSamples: 1, shutter: .5,
  build: async () => { await D.loadFonts(BASE); await D.loadArt(BASE); D.initPaper(); timing(); CH = D.chunkWords(window.WORDS_DATA.words, 24); },
  draw, overlay,
});
