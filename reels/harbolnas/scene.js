// Harbolnas: "Diskon 11.11 itu awalnya hari jomblo", staged as a candy GAME SHOW (vendor/gameshow.js, direction from
// lemo-opuscar "game-show": flat fills, heavy ink outline, hard offset shadows, round cards, judgement words).
// Structure: cold open -> RONDE 1 (1993, Hari Jomblo) -> RONDE 2 (2009, Hari Diskon) -> RONDE 3 (2012, Harbolnas)
// -> RONDE 4 (2025, Rp36,4 T) -> FINAL (2026, target Rp40 T) -> the twist (the timer) -> the quiz question.
// Frontal proscenium; the frame punches on hits, snap-zooms on the joke, hard cuts + white flash between rounds.
// No real logos: names only, on tags. Reels safe zone: small text inside x 35-1045, y 220-1470, out of x>945 & y>1160.
// Every beat anchored to T('word', n). Facts: script.json.sources.
import { W, H, clamp, lerp, ease, prog, hash, T, K, F, backOut, popS, dropY, hitSq, hopY, lastOf, inked, rr, circ, ell, poly, star,
  gtext, tw, gpop, setFill, stripes, dots, rays, floor, curtainTop, bean, nameTag, burst, judge, banner, priceTag, stamp,
  confetti, flash, telop, startShow } from '../../vendor/gameshow.js';

let A = {}, CUTS = [], HITS = [], SNAPS = [];
const KEYS = new Set(['1111', 'jomblo', 'lidi', 'sendirisendiri', 'peluang', 'diskon', '27', '50juta', 'sehari', 'harbolnas', '1212',
  'rp364triliun', 'rp40triliun', 'angka', 'jam', 'butuh', 'cantik']);
const FL = 1190;   // floor line: feet stand here
function anchors() {
  const a = (w, n = 1) => T(w, n);
  A = { diskon1: a('diskon'), d1111a: a('1111'), awalnya: a('awalnya'), hari1: a('hari'), jomblo1: a('jomblo'),
    konon: a('konon'), y1993: a('1993'), mahasiswa: a('mahasiswa'), di: a('di'), nanjing: a('nanjing'), hari2: a('hari', 2), d1111b: a('1111', 2),
    soalnya: a('soalnya'), satunya: a('satunya'), empat: a('empat'), batang: a('batang'), lidi: a('lidi'), berdiri: a('berdiri'), sendiri: a('sendirisendiri'),
    tahun2: a('tahun', 2), y2009: a('2009'), alibaba: a('alibaba'), lihat: a('lihat'), peluang: a('peluang'),
    hari3: a('hari', 3), dijadiin: a('dijadiin'), diskon2: a('diskon', 2), yang1: a('yang'), d27: a('27'), toko1: a('toko'),
    hasilnya: a('hasilnya'), sekitar: a('sekitar'), juta: a('50juta'), yuan: a('yuan'), dalam: a('dalam'), sehari: a('sehari'),
    tahun3: a('tahun', 3), y2012: a('2012'), toko2: a('toko', 2), nggak: a('nggak'), kalah: a('kalah'), cyber: a('cyber'), amerika: a('amerika'),
    lahirlah: a('lahirlah'), harbolnas1: a('harbolnas'), d1212: a('1212'),
    tahun4: a('tahun', 4), transaksinya: a('transaksinya'), rp364: a('rp364triliun'),
    desember: a('desember'), harbolnas2: a('harbolnas', 2), balik: a('balik'), sekarang: a('sekarang'), seminggu: a('seminggu'), penuh: a('penuh'), targetnya: a('targetnya'), rp40: a('rp40triliun'),
    padahal: a('padahal'), kembar: a('kembar'), cuma2: a('cuma', 2), angka3: a('angka', 3), yang2: a('yang', 2), buru: a('buruburu'), jam: a('jam'), jalan: a('jalan'), terus: a('terus'),
    jadi: a('jadi'), checkout: a('checkout'), butuh: a('butuh'), atau: a('atau'), tanggalnya: a('tanggalnya'), cantik: a('cantik') };
  A.end = window.WORDS_DATA.duration;
  const c = x => Math.ceil((x - .2) * 30) / 30;
  // scene starts (hard cuts on words)
  CUTS = [0, c(A.konon), c(A.mahasiswa), c(A.soalnya), c(A.tahun2), c(A.alibaba), c(A.yang1), c(A.hasilnya), c(A.tahun3), c(A.toko2),
    c(A.lahirlah), c(A.tahun4), c(A.transaksinya), c(A.desember), c(A.sekarang), c(A.padahal), c(A.yang2), c(A.jadi)];
  HITS = [A.d1111a, A.jomblo1, A.y1993, A.d1111b, A.lidi, A.sendiri, A.y2009, A.peluang, A.diskon2, A.d27, A.toko1, A.juta, A.sehari, A.y2012,
    A.kalah, A.harbolnas1, A.d1212, A.rp364, A.harbolnas2, A.rp40, A.angka3, A.jam, A.butuh, A.cantik];
  // snap zooms: [t0, t1, cx, cy, z]
  SNAPS = [[A.jam - .02, CUTS[17], 540, 880, 1.1],
    [A.awalnya + .2, A.jomblo1 - .02, 540, 760, 1.08]];
}
const sceneAt = t => { let i = 0; while (i < CUTS.length - 1 && t >= CUTS[i + 1]) i++; return i; };

// ---------- camera: locked frontal stage, slow push per scene, punches on hits, snap zooms ----------
function camAt(t) {
  const i = sceneAt(t), t0 = CUTS[i], t1 = CUTS[i + 1] ?? A.end + .5;
  let cx = 540, cy = 900, z = 1 + .035 * clamp((t - t0) / Math.max(1, t1 - t0));
  for (const [s0, s1, x, y, zz] of SNAPS) if (t >= s0 && t < s1) { cx = x; cy = y; z *= zz; }
  let p = 0; for (const h of HITS) if (t >= h - .02 && t < h + .5) p += .045 * Math.exp(-(t - h + .02) * 16);
  z *= 1 + Math.min(.07, p);
  return { cx, cy, z };
}

// ---------- props ----------
function card(g, t, t0, o) {   // full-bleed round card: set colour + stripes, cream panel, pill, title, big tag (year)
  setFill(g, o.hue); stripes(g, t, o.hue2, { w: 80, speed: 60 }); floor(g, FL, o.floor ?? 'rgba(0,0,0,.25)');
  const s = popS(t, t0 - .16, .24), y = 790;
  g.save(); g.translate(540, y); g.scale(s, s); g.rotate(-.02);
  inked(g, rr(-450, -330, 900, 660, 54), K.cream, { lw: 10, sh: 16 });
  const pw = tw(g, o.pill, 54) + 70; inked(g, rr(-pw / 2, -390, pw, 92, 46), K.ol, { lw: 0 }); gtext(g, o.pill, 0, -344, 54, { fill: o.pillCol ?? K.yellow, stroke: 0 });
  g.restore();
  if (s > .5) { g.save(); g.translate(540, y - 150); g.scale(s, s); gtext(g, o.title, 0, 0, o.titleSize ?? 104, { fill: o.titleCol ?? K.white }); g.restore();
    gpop(g, t, (o.yearT ?? t0 + .35) - o.year.length * .045 - .12, o.year, 540, y + 90, o.yearSize ?? 230, { fill: o.hue, stroke: 36, gap: .045 }); }
  if (o.sub && t > (o.subT ?? t0 + .3)) gtext(g, o.sub, 540, y + 248, 50, { fill: K.ol, stroke: 0, w: 800 });
}
function signBoard(g, x, y, w, h, txt, o = {}) {   // a cream board on two poles
  g.save(); g.translate(x, y); if (o.s != null) g.scale(o.s, o.s); if (o.rot) g.rotate(o.rot);
  if (o.poles !== false) for (const sx of [-1, 1]) inked(g, rr(sx * w * .32 - 10, h / 2 - 10, 20, o.pole ?? 140, 6), '#C98A52', { lw: 6 });
  inked(g, rr(-w / 2, -h / 2, w, h, 26), o.col ?? K.cream, { lw: 9, sh: 12 });
  gtext(g, txt, 0, 4, o.size ?? h * .46, { fill: o.txtCol ?? K.red, stroke: o.stroke ?? 0 });
  if (o.heart) { g.save(); g.translate(-w / 2 + 2, -h / 2 + 4); g.rotate(-.3); inked(g, g => { g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-40, -4, -24, -40, 0, -18); g.bezierCurveTo(24, -40, 40, -4, 0, 22); }, K.pink, { lw: 6 }); g.restore(); }
  g.restore();
}
function calendar(g, x, y, s, top, big, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(o.rot ?? .04);
  inked(g, rr(-150, -160, 300, 320, 30), K.white, { lw: 9, sh: 14 });
  inked(g, g => { g.beginPath(); g.roundRect(-150, -160, 300, 92, [30, 30, 0, 0]); }, o.topCol ?? K.red, { lw: 9 });
  for (const sx of [-80, 80]) inked(g, rr(sx - 9, -184, 18, 46, 9), K.gray, { lw: 6 });
  gtext(g, top, 0, -112, 46, { fill: K.white, stroke: 0 });
  gtext(g, big, 0, 46, 150, { fill: K.ol, stroke: 0 });
  g.restore();
}
function lidiStick(g, t, x, h, o = {}) {   // a tall thin stick with a tiny face, feet on the floor
  g.save(); g.translate(x, FL); g.rotate(o.rot ?? 0); g.scale(1 + (o.sq ?? 0), 1 - (o.sq ?? 0));
  inked(g, rr(-27, -h, 54, h, 27), '#D9A35B', { lw: 8, sh: o.sh ?? 0 });
  g.strokeStyle = 'rgba(140,90,40,.5)'; g.lineWidth = 4; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(-10, -h * k / 5); g.lineTo(8, -h * k / 5 - 10); g.stroke(); }
  const fy = -h + 70, lk = o.look ?? 0;
  for (const sx of [-1, 1]) inked(g, ell(sx * 9 + lk * 4, fy, 5, 8), K.ol, { lw: 0 });
  g.strokeStyle = K.ol; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
  if (o.sad) g.arc(lk * 4, fy + 24, 7, Math.PI * 1.2, Math.PI * 1.8); else g.arc(lk * 4, fy + 12, 7, Math.PI * .2, Math.PI * .8); g.stroke();
  g.restore();
}
function spotlight(g, x, k) { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .32 * k; g.fillStyle = '#FFE98A';
  g.beginPath(); g.moveTo(x - 40, 150); g.lineTo(x + 40, 150); g.lineTo(x + 150, FL); g.lineTo(x - 150, FL); g.closePath(); g.fill();
  g.globalAlpha = .5 * k; g.beginPath(); g.ellipse(x, FL + 6, 150, 26, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
function stall(g, x, y, s, hue) {   // a tiny shop: striped awning + counter; centre-bottom (x, y)
  g.save(); g.translate(x, y); g.scale(s, s);
  inked(g, rr(-46, -64, 92, 64, 8), K.cream, { lw: 6 });
  inked(g, rr(-20, -40, 40, 40, 4), K.sky, { lw: 5 });
  inked(g, g => { g.beginPath(); g.moveTo(-56, -64); g.lineTo(-46, -100); g.lineTo(46, -100); g.lineTo(56, -64); g.closePath(); }, hue, { lw: 6 });
  g.fillStyle = K.white; for (let k = 0; k < 3; k++) { const x0 = -36 + k * 30; g.beginPath(); g.moveTo(x0, -98); g.lineTo(x0 + 14, -98); g.lineTo(x0 + 17, -66); g.lineTo(x0 - 3, -66); g.fill(); }
  g.restore();
}
function coin(g, x, y, r, rot, sym = '¥') { g.save(); g.translate(x, y); g.scale(Math.abs(Math.cos(rot)) * .8 + .2, 1); inked(g, circ(0, 0, r), K.gold, { lw: 6 }); inked(g, circ(0, 0, r * .72), K.yellow, { lw: 0 }); gtext(g, sym, 0, 3, r * 1.05, { fill: '#C98A0B', stroke: 0 }); g.restore(); }
function bar(g, x, w, val, max, col, o = {}) {   // a bar standing on the floor, height ∝ val
  const h = 600 * val / max; if (h <= 2) return;
  if (o.dash) { g.save(); g.setLineDash([22, 16]); g.lineWidth = 8; g.strokeStyle = K.ol; g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(x - w / 2, FL - h, w, h, [18, 18, 0, 0]); g.fill(); g.stroke(); g.restore(); return; }
  inked(g, g => { g.beginPath(); g.roundRect(x - w / 2, FL - h, w, h, [18, 18, 0, 0]); }, col, { lw: 9, sh: 12 });
}
function buzzer(g, x, y, col, lit, press) {   // a quiz buzzer: dome on a base
  g.save(); g.translate(x, y);
  if (lit > 0) { g.save(); g.globalAlpha = .45 * lit; g.fillStyle = col; g.beginPath(); g.arc(0, -70, 150, 0, Math.PI * 2); g.fill(); g.restore(); }
  inked(g, rr(-120, -40, 240, 70, 20), K.ol === col ? K.gray : '#3A3A5C', { lw: 8, sh: 10 });
  const dy = press * 16; inked(g, g => { g.beginPath(); g.ellipse(0, -36 + dy, 92, 80 - dy * 2, 0, Math.PI, 0); g.closePath(); }, lit > .5 ? col : shade(col), { lw: 8 });
  inked(g, ell(-34, -82 + dy, 22, 11, -.4), 'rgba(255,255,255,.7)', { lw: 0 });
  g.restore();
}
const shade = c => ({ [K.green]: '#3C9C62', [K.pink]: '#C9607F' }[c] ?? c);
function egg(g, t, x, y, k, crack) {   // k: 0 whole .. 1 opened
  g.save(); g.translate(x, y); g.rotate(Math.sin(t * 20) * .06 * clamp(1 - k) * (crack ? 1 : .3));
  const sh = g => { g.beginPath(); g.ellipse(0, -150, 120, 155, 0, 0, Math.PI * 2); };
  if (k <= 0) { inked(g, sh, K.cream, { lw: 9, sh: 12 }); for (let i = 0; i < 5; i++) inked(g, circ(-60 + i * 30, -150 + Math.sin(i * 2) * 60, 14), K.pink, { lw: 0 });
    if (crack) { g.strokeStyle = K.ol; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-110, -170); g.lineTo(-60, -140); g.lineTo(-20, -180); g.lineTo(20, -138); g.lineTo(70, -176); g.lineTo(112, -150); g.stroke(); } }
  else { const u = ease.out(k); // top half flies up/left, bottom stays
    g.save(); g.translate(-220 * u, -340 * u); g.rotate(-1.4 * u); inked(g, g => { g.beginPath(); g.ellipse(0, -150, 120, 155, 0, Math.PI, 0); g.lineTo(70, -176); g.lineTo(20, -138); g.lineTo(-20, -180); g.lineTo(-60, -140); g.closePath(); }, K.cream, { lw: 8 }); g.restore();
    inked(g, g => { g.beginPath(); g.moveTo(-120, -150); g.lineTo(-60, -140); g.lineTo(-20, -180); g.lineTo(20, -138); g.lineTo(70, -176); g.lineTo(120, -150); g.ellipse(0, -150, 120, 155, 0, 0, Math.PI); g.closePath(); }, K.cream, { lw: 8 }); }
  g.restore();
}
function cyberBadge(g, t, x, y, s) {   // an original emblem for the event (no real logo exists): laptop + cursor in a round badge, ribbon name
  g.save(); g.translate(x, y); g.scale(s, s);
  inked(g, circ(0, 0, 175), K.blue, { lw: 10, sh: 14 }); inked(g, circ(0, 0, 145), '#3A63E0', { lw: 0 });
  inked(g, rr(-95, -95, 190, 120, 14), K.ol, { lw: 0 }); inked(g, rr(-82, -84, 164, 98, 8), K.sky, { lw: 0 });
  inked(g, g => { g.beginPath(); g.moveTo(-120, 30); g.lineTo(120, 30); g.lineTo(140, 58); g.lineTo(-140, 58); g.closePath(); }, K.gray, { lw: 7 });
  gtext(g, '%', -20, -34, 66, { fill: K.yellow, stroke: 10 });
  const cl = Math.sin(t * 9) > .6 ? .85 : 1; g.save(); g.translate(40, -20); g.scale(cl, cl);
  inked(g, poly([[0, 0], [0, 58], [14, 44], [26, 68], [36, 63], [24, 40], [44, 40]]), K.white, { lw: 6 }); g.restore();
  inked(g, poly([[-210, 92], [210, 92], [190, 128], [210, 164], [-210, 164], [-190, 128]]), K.red, { lw: 8, sh: 8 });
  gtext(g, 'CYBER MONDAY', 0, 130, 54, { fill: K.white, stroke: 10 });
  g.restore();
}
function srcTag(g, txt, x = 1005, y = 252) {   // a dark chip, right-aligned at x
  const w = tw(g, txt, 30, { w: 600 }) + 36; inked(g, rr(x - w, y - 24, w, 48, 24), 'rgba(27,27,27,.88)', { lw: 0 });
  gtext(g, txt, x - w / 2, y + 2, 30, { fill: K.white, stroke: 0, w: 600 }); }
function alarm(g, t, x, y, s, t0) {   // a little alarm clock with a sweeping hand
  if (s <= 0) return; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 40) * .06);
  for (const sx of [-1, 1]) inked(g, circ(sx * 62, -86, 30), K.yellow, { lw: 7 });
  inked(g, circ(0, 0, 110), K.white, { lw: 9, sh: 10 }); g.strokeStyle = K.ol; g.lineWidth = 8; g.lineCap = 'round';
  const a = (t - t0) * 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * 80, -Math.cos(a) * 80); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.stroke(); g.restore(); }

// ---------- scenes (screen-space, inside the camera) ----------
const JOMBLO = { col: K.pink, belly: '#FFD3E1', mark: 'heartBroken', markCol: K.red, name: 'JOMBLO', tagCol: K.ol };
function S0(g, t) {   // cold open: the 11.11 sale tag flips to its secret side
  setFill(g, K.yellow); rays(g, t, '#FFE27A', { y: 760 }); floor(g, FL, K.orange); curtainTop(g, t, K.red, 120);
  confetti(g, t, -0.6, 36);
  // DISKON sticker (already up on frame 1)
  // the 11.11 tag is up on frame 1, jolts on "11.11", swings on "awalnya…", flips on "hari"
  burst(g, t, .1, 540, 650, 320); burst(g, t, A.d1111a, 540, 650, 300);
  const dy = -40 * hitSq(t, A.d1111a, 1), sw = t > A.awalnya ? Math.sin((t - A.awalnya) * 6) * .1 * Math.exp(-(t - A.awalnya) * .8) : 0;
  const flip = Math.cos(Math.PI * clamp((t - A.awalnya - .25) / .22)), back = flip < 0;
  const slam = lerp(1.3, 1, ease.out(clamp((t + .02) / .16)));
  g.save(); g.translate(540, 250 + dy); g.rotate(sw); g.scale(slam, slam);
  g.strokeStyle = K.ol; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -700); g.lineTo(0, 0); g.stroke();
  g.translate(0, 400); g.rotate(Math.PI / 2); g.scale(1, Math.max(.02, Math.abs(flip)) * (1 + hitSq(t, A.d1111a, .1)));
  priceTag(g, 0, 0, 800, 760, '', { col: back ? K.pink : K.white, sh: 18 });
  g.rotate(-Math.PI / 2);
  if (!back) gtext(g, '11.11', 0, 90, 250, { fill: K.red, stroke: 38 });
  else { gtext(g, 'HARI', 0, 20, 160, { fill: K.white, stroke: 26 }); gtext(g, 'JOMBLO', 0, 190, 160, { fill: K.white, stroke: 26 }); }
  g.restore();
  { const s = .78 * popS(t, -.12, .22); g.save(); g.translate(840, 330); g.rotate(.16); g.scale(s * .8, s * .8); inked(g, star(14, 210, 175), K.red, { lw: 9, sh: 12 }); gtext(g, 'DISKON!', 0, 6, 92, { fill: K.yellow, stroke: 16 }); g.restore(); }
  // the lonely bean drops in on "jomblo"
  if (t > A.jomblo1 - .3) { const y = FL + dropY(t, A.jomblo1, 800, .26);
    burst(g, t, A.jomblo1, 870, FL - 110, 110, K.pink);
    bean(g, { ...JOMBLO, x: 870, y, s: 1.15, sq: hitSq(t, A.jomblo1, .25), mouth: 'sad', look: -1, name: null }); }
}
function C1(g, t) { card(g, t, CUTS[1], { hue: K.sky, hue2: '#A9DDFD', floor: K.blue, pill: 'NANJING, CHINA', title: 'HARI JOMBLO', year: '1993', yearT: A.y1993, titleCol: K.pink, sub: 'konon, versi paling populer', subT: A.y1993 + .3 }); }
function S2(g, t) {   // Nanjing students invent the day
  setFill(g, K.sky); dots(g, t, '#A9DDFD'); floor(g, FL, K.blue);
  const cols = [K.green, K.orange, K.purple, K.coral], xs = [175, 405, 675, 905];
  xs.forEach((x, i) => { const t0 = A.mahasiswa + i * .16; if (t < t0 - .3) return;
    bean(g, { x, y: FL + dropY(t, t0, 800) + hopY(t, 120, 10, i * .5), s: 1.05, col: cols[i], mark: 'cap', markCol: [K.blue, K.red, K.yellow, K.navy][i], sq: hitSq(t, t0, .18),
      arms: t > A.d1111b ? 'up' : 'down', mouth: t > A.hari2 ? 'open' : 'smile', look: i < 2 ? 1 : -1 }); });
  if (t > A.mahasiswa + .2) nameTag(g, 'MAHASISWA · NANJING', 540, FL + 44, 34, K.ol);
  if (t > A.hari2 - .05) signBoard(g, 540, 520, 760, 190, 'HARI JOMBLO', { s: popS(t, A.hari2 - .05), heart: true, pole: 60, size: 96, col: K.red, txtCol: K.white, stroke: 16 });
  if (t > A.d1111b - .04) { burst(g, t, A.d1111b, 540, 830, 190); calendar(g, 540, 830, popS(t, A.d1111b - .04, .2) * .92, 'NOVEMBER', '11'); }
  banner(g, t, CUTS[2] + .05, A.d1111b - .12, { big: '1993', small: 'Nanjing, China', col: K.blue });
}
function S3(g, t) {   // "angka satunya kayak empat batang lidi. Berdiri sendiri-sendiri."
  setFill(g, K.navy); stripes(g, t, '#2F2F59', { w: 70, speed: 20 }); floor(g, FL, '#1C1C38');
  const xs = [170, 400, 680, 910], m = prog(t, A.empat, A.batang + .1, ease.inOut), stick = t >= A.lidi - .12;
  // the four 1s spread apart and turn into sticks
  const full = '11.11';
  if (!stick) { const ws = [...full].map(c => tw(g, c, 330)), tot = ws.reduce((a, b) => a + b, 0); let x = 540 - tot / 2, k = 0;
    [...full].forEach((c, i) => { const cx = x + ws[i] / 2; x += ws[i];
      if (c === '.') { if (m < .5) gtext(g, c, cx, 760, 330, { fill: K.white, stroke: 40, sx: popS(t, A.soalnya, .2) * (1 - m * 2) }); return; }
      const tx = lerp(cx, xs[k], m), sat = t > A.satunya ? 1 + hitSq(t, A.satunya, .2) : 1, s = popS(t, A.soalnya + k * .04, .2);
      gtext(g, '1', tx, 760 + m * 140, 330 * (1 + m * .45), { fill: t > A.satunya ? K.yellow : K.white, stroke: 40, sx: s * sat }); k++; }); }
  else xs.forEach((x, i) => { const k = clamp((t - A.berdiri - i * .1) / .2); spotlight(g, x, k);
    const sq = hitSq(t, A.lidi + i * .05, .2), look = t > A.sendiri ? (i % 2 ? 1 : -1) : 0;
    lidiStick(g, t, x, 520 + Math.sin(i * 3) * 30, { sq, look, sad: t > A.sendiri + .1, rot: t > A.sendiri ? (i % 2 ? .05 : -.05) * clamp((t - A.sendiri) / .2) : 0 }); });
  if (stick) burst(g, t, A.lidi, 540, 800, 170);
  judge(g, t, A.sendiri + .02, 'SOLO!', 540, 420, { col: K.pink, size: 170 });
}
function C2(g, t) { card(g, t, CUTS[4], { hue: K.orange, hue2: '#FFA85A', floor: '#D9652B', pill: 'CHINA', title: 'HARI DISKON', year: '2009', yearT: A.y2009, titleCol: K.yellow }); }
const SHOP = { col: K.teal, belly: '#BFEDE9', mark: 'bulb', name: 'ALIBABA', tagCol: K.ol };
function S5(g, t) {   // the shop sees the chance; Hari Jomblo becomes Hari Diskon
  setFill(g, K.orange); stripes(g, t, '#FFA85A', { w: 80 }); floor(g, FL, '#D9652B');
  const glow = clamp((t - A.peluang) / .15);
  bean(g, { ...SHOP, x: 540, y: FL + dropY(t, A.alibaba, 800) + (t > A.peluang + .4 ? hopY(t, 120, 10) : 0), s: 1.45, sq: hitSq(t, A.alibaba, .18) + hitSq(t, A.peluang, .12),
    glow, eyes: t > A.peluang ? 'wide' : 'o', look: t > A.lihat && t < A.hari3 ? -1 : 0, mouth: t > A.diskon2 ? 'open' : 'smile', armsR: t > A.dijadiin ? 'point' : 'down', armsL: t > A.diskon2 ? 'up' : 'down' });
  burst(g, t, A.peluang, 540, FL - 410, 120);
  if (t > A.hari3 - .05) { const fl = t > A.dijadiin ? Math.cos(Math.PI * clamp((t - A.dijadiin) / .25)) : 1;
    signBoard(g, 540, 560, 780, 200, fl > 0 ? 'HARI JOMBLO' : 'HARI DISKON', { s: popS(t, A.hari3 - .05), heart: fl > 0, poles: false, rot: -.03, size: 100, col: fl > 0 ? K.cream : K.yellow, txtCol: fl > 0 ? K.red : K.ol });
    if (fl !== 1) { g.save(); g.restore(); } }
  if (t > A.diskon2 - .1) { g.save(); g.translate(0, 0); priceTag(g, 870, 360, 280, 140, '%', { col: K.red, rot: .25 + hitSq(t, A.diskon2, .2), s: popS(t, A.diskon2 - .06), size: 90 }); g.restore(); burst(g, t, A.diskon2, 870, 360, 140); }
  banner(g, t, CUTS[5] + .05, CUTS[6] - .2, { big: '2009', small: 'raksasa belanja online China', col: K.red });
}
function S6(g, t) {   // only 27 shops took part
  setFill(g, K.lime); dots(g, t, '#D7F79A'); floor(g, FL, K.green);
  const hues = [K.red, K.blue, K.orange, K.purple, K.pink, K.teal], rows = [7, 7, 7, 6]; let n = 0, landed = 0;
  rows.forEach((cnt, r) => { for (let c = 0; c < cnt; c++) { const t0 = A.yang1 + .1 + n * .027, x = 540 + (c - (cnt - 1) / 2) * 134, y = 640 + r * 150;
    if (t >= t0) landed++; if (t > t0 - .25) stall(g, x, y + dropY(t, t0, 500, .22), 1.12 * (1 + hitSq(t, t0, .12)), hues[(n * 5) % 6]); n++; } });
  const s = 1 + hitSq(t, A.d27, .15) + hitSq(t, A.toko1, .12);
  g.save(); g.translate(540, 370); g.scale(s, s); inked(g, rr(-300, -100, 600, 200, 40), K.ol, { lw: 0, sh: 0 });
  gtext(g, `${t >= A.d27 - .05 ? 27 : landed}`, -110, 6, 150, { fill: K.yellow, stroke: 0 }); gtext(g, 'TOKO', 110, 10, 86, { fill: K.white, stroke: 0 }); g.restore();
  judge(g, t, A.toko1 + .05, 'CUMA?!', 250, 285, { col: K.pink, size: 90, rot: -.12 });
  if (t > A.yang1 + .3) srcTag(g, 'sumber: CNBC, 9 Nov 2018');
}
function S7(g, t) {   // about 50 million yuan, in one day
  setFill(g, K.pink); rays(g, t, '#FFA6C2', { y: 640 }); floor(g, FL, '#E0628B');
  // coins rain after the number lands
  if (t > A.juta) for (let i = 0; i < 26; i++) { const u = t - A.juta - hash(i * 2.7) * .5; if (u < 0) continue; const y = -60 + u * (900 + hash(i) * 500); if (y > FL - 20) continue;
    coin(g, 60 + hash(i * 9.1) * 960, y, 30 + hash(i * 4.4) * 14, u * 6 + i); }
  const n = Math.round(50 * ease.out(clamp((t - A.sekitar) / (A.juta - .1 - A.sekitar))));
  const s = 1 + hitSq(t, A.juta, .1);
  burst(g, t, A.juta, 540, 620, 220);
  g.save(); g.translate(540, 620); g.scale(s, s);
  inked(g, rr(-420, -190, 840, 380, 50), K.cream, { lw: 10, sh: 16 });
  gtext(g, t < A.sekitar ? '???' : `${n} JUTA`, 0, -10, 150, { fill: K.yellow, stroke: 26 });
  if (t > A.sekitar - .05) gtext(g, 'SEKITAR', 0, -132, 44, { fill: K.ol, stroke: 0, sx: popS(t, A.sekitar - .05) });
  gtext(g, 'YUAN', 0, 122, 64, { fill: K.red, stroke: 12, sx: t > A.yuan - .05 ? 1 : 0 });
  g.restore();
  if (t < A.sekitar) judge(g, t, A.hasilnya + .05, '?', 870, 420, { col: K.yellow, size: 200, rot: .15 });
  bean(g, { ...SHOP, x: 540, y: FL + hopY(t, 120, t > A.juta ? 22 : 8), s: 1.2, glow: 1, arms: t > A.juta ? 'up' : 'down', mouth: t > A.juta ? 'open' : 'smile', eyes: t > A.sehari ? 'happy' : 'o' });
  judge(g, t, A.sehari, 'SEHARI!', 540, 330, { col: K.yellow, size: 140 });
  if (t > A.dalam - .05) { alarm(g, t, 880, 990, .6 * popS(t, A.dalam - .05), A.dalam); gtext(g, '24 JAM', 880, 1104, 46, { fill: K.white, stroke: 10, sx: popS(t, A.dalam) }); }
  if (t > A.juta) srcTag(g, 'sumber: CNN Indonesia (Fortune), 2018', 1030, 865);
}
function C3(g, t) { card(g, t, CUTS[8], { hue: K.green, hue2: '#7FE3A6', floor: '#2FA866', pill: 'INDONESIA', title: 'GILIRAN KITA', year: '2012', yearT: A.y2012, titleCol: K.yellow }); }
function S9(g, t) {   // split stage: Cyber Monday (USA) vs our online shops
  g.save(); g.beginPath(); g.rect(-60, -60, 600, H + 120); g.clip(); setFill(g, K.navy); dots(g, t, '#34345E', { r: 9 }); g.restore();
  g.save(); g.beginPath(); g.rect(540, -60, 600, H + 120); g.clip(); setFill(g, K.red); stripes(g, t, '#FF7478', { w: 70, speed: -40 }); g.restore();
  floor(g, FL, '#3A2A55');
  g.fillStyle = K.ol; g.fillRect(534, -60, 12, FL + 60);
  // right: our shops, nggak mau kalah
  const xs = [650, 800, 950];
  xs.forEach((x, i) => { const t0 = A.toko2 + i * .12; if (t < t0 - .3) return; const pump = t > A.nggak;
    bean(g, { x, y: FL + dropY(t, t0, 800) + (pump ? hopY(t, 240, 26, i * .33) : 0), s: .82, col: [K.yellow, K.lime, K.sky][i], mark: 'ball', markCol: K.red,
      arms: pump ? 'up' : 'down', mouth: pump ? 'open' : 'smile', eyes: t > A.kalah ? 'wide' : 'o', look: -1, sq: hitSq(t, A.kalah, .15) }); });
  if (t > A.toko2) { gtext(g, 'TOKO ONLINE', 800, 760, 64, { fill: K.white, stroke: 12, sx: popS(t, A.toko2) }); gtext(g, 'KITA', 800, 836, 80, { fill: K.yellow, stroke: 13, sx: popS(t, A.toko2 + .3) }); }
  // left: the rival appears on "Cyber"
  if (t > A.cyber - .3) { cyberBadge(g, t, 270, 880 + dropY(t, A.cyber, 900), 1 + hitSq(t, A.cyber, .12));
    if (t > A.amerika - .05) nameTag(g, 'AMERIKA', 270, 640, 46, K.ol); }
  else gtext(g, '?', 270, 900, 220, { fill: '#4A4A7A', stroke: 0 });
  // VS badge
  { const s = popS(t, CUTS[9] + .05) * (1 + hitSq(t, A.kalah, .2)); g.save(); g.translate(540, 420); g.scale(s, s); g.rotate(-.1); inked(g, star(10, 120, 92), K.yellow, { lw: 9, sh: 10 }); gtext(g, 'VS', 0, 6, 96, { fill: K.red, stroke: 16 }); g.restore(); }
}
const HB = { col: K.red, belly: '#FFD0D2', mark: 'ball', markCol: K.white };
function S10(g, t) {   // Harbolnas hatches; its date is 12.12
  setFill(g, K.teal); rays(g, t, '#57CBC2', { y: 900 }); floor(g, FL, K.tealD);
  const k = clamp((t - A.harbolnas1 + .04) / .35);
  burst(g, t, A.harbolnas1, 540, FL - 200, 230, K.yellow);
  if (k > 0) bean(g, { ...HB, x: 540, y: FL - 90 + dropY(t, A.harbolnas1 + .08, 200, .18) + hopY(t, 120, t > A.d1212 ? 20 : 0), s: 1.3, arms: 'up', mouth: 'open', eyes: t > A.d1212 + .4 ? 'happy' : 'o', sq: hitSq(t, A.harbolnas1 + .1, .2) });
  egg(g, t, 540, FL, k, t > A.lahirlah + .1);
  if (k > 0) { gpop(g, t, A.harbolnas1 - .3, 'HARBOLNAS', 540, 360, 136, { fill: K.yellow, gap: .035 });
    if (t > A.harbolnas1 + .45) gtext(g, 'Hari Belanja Online Nasional', 540, 460, 44, { fill: K.white, stroke: 10, w: 600 }); }
  if (t > A.d1212 - .1) { burst(g, t, A.d1212, 540, 640, 200); priceTag(g, 540, 640, 470, 200, '12.12', { col: K.yellow, txtCol: K.red, rot: -.05 + hitSq(t, A.d1212, .15), s: popS(t, A.d1212 - .06), size: 110 }); confetti(g, t, A.d1212, 40); }
}
function C4(g, t) { card(g, t, CUTS[11], { hue: K.blue, hue2: '#6E95FF', floor: '#2F57D6', pill: 'INDONESIA', title: 'TAHUN LALU', year: '2025', yearT: A.tahun4 + .15, titleCol: K.yellow }); }
function bars(g, t, mode) {   // shared chart for 2025 and the 2026 target
  const MAX = 44;
  gtext(g, '2024', 260, FL + 46, 44, { fill: K.white, stroke: 10 }); bar(g, 260, 190, 31.2, MAX, K.gray);
  gtext(g, 'Rp31,2 T', 260, FL - 600 * 31.2 / MAX - 44, 46, { fill: K.white, stroke: 10 });
  const g25 = mode === 0 ? ease.out(clamp((t - A.rp364 + .38) / .34)) : 1;   // hold, then grow fast so 2025 never reads lower than 2024
  gtext(g, '2025', 540, FL + 46, 44, { fill: K.white, stroke: 10 }); bar(g, 540, 190, 36.4 * g25, MAX, K.yellow);
  if (g25 > .02) gtext(g, `Rp${(36.4 * g25).toFixed(1).replace('.', ',')} T`, 540, FL - 600 * 36.4 * g25 / MAX - 46, 54, { fill: K.yellow, stroke: 12 });
  if (mode === 1) { const k = clamp((t - A.targetnya) / .4);
    gtext(g, '2026', 820, FL + 46, 44, { fill: K.white, stroke: 10 }); bar(g, 820, 190, 40 * ease.out(k), MAX, null, { dash: true });
    if (t > A.rp40 - .08) { stamp(g, t, A.rp40, 820, FL - 600 * 40 / MAX - 70, 'TARGET Rp40 T', { size: 44, rot: -.08, col: K.red }); } }
}
function S12(g, t) {   // last year: Rp36,4 trillion
  setFill(g, K.blue); stripes(g, t, '#6189FF', { w: 80 }); floor(g, FL, '#2F57D6');
  burst(g, t, A.rp364, 540, FL - 600 * 36.4 / 44, 150);
  bars(g, t, 0);
  if (t > A.rp364 + .8) { alarm(g, t, 860, 560, .55 * popS(t, A.rp364 + .8), A.rp364 + .8); gtext(g, '7 HARI', 860, 668, 46, { fill: K.white, stroke: 10, sx: popS(t, A.rp364 + .9) }); }
  if (t > A.rp364 + .15) { const s = popS(t, A.rp364 + .15); g.save(); g.translate(735, FL - 600 * 36.4 / 44 + 40); g.scale(s, s); g.rotate(.1); inked(g, rr(-70, -40, 140, 80, 40), K.green, { lw: 7, sh: 8 }); gtext(g, '+17%', 0, 3, 42, { fill: K.white, stroke: 0 }); g.restore(); }
  banner(g, t, CUTS[12] + .05, A.rp364 + .85, { big: '10–16 DES', small: 'transaksi Harbolnas 2025', col: K.red });
  if (t < A.rp364 + .9) srcTag(g, 'sumber: CNBC Indonesia, 5 Jan 2026', 1030, 440);
}
function C5(g, t) {   // FINAL card: December 2026
  card(g, t, CUTS[13], { hue: K.purple, hue2: '#8065D0', floor: K.purpleD, pill: 'INDONESIA', title: 'DESEMBER 2026', titleSize: 96, year: 'BALIK!', yearT: A.balik - .02, yearSize: 190, titleCol: K.yellow, sub: 'HARBOLNAS 10–16 DES', subT: A.harbolnas2 - .05 });
  if (t > CUTS[13] + .12 && t < A.balik - .3) { const s = popS(t, CUTS[13] + .12) * (1 - clamp((t - A.balik + .56) / .14));
    priceTag(g, 540, 880, 420, 170, '12.12', { col: K.yellow, txtCol: K.red, rot: -.06, s, size: 110 }); }
}
function S14(g, t) {   // a whole week now, aiming for Rp40 trillion
  setFill(g, K.purple); dots(g, t, '#7D63C9'); floor(g, FL, K.purpleD);
  bars(g, t, 1);
  // the week strip: 7 tiles light up one by one
  for (let i = 0; i < 7; i++) { const t0 = A.seminggu + i * .065, x = 540 + (i - 3) * 128, lit = t >= t0, s = popS(t, CUTS[14] + .02 + i * .02) * (1 + hitSq(t, t0, .15));
    g.save(); g.translate(x, 450); g.scale(s, s); inked(g, rr(-56, -64, 112, 128, 20), lit ? K.yellow : K.cream, { lw: 7, sh: 8 });
    gtext(g, `${10 + i}`, 0, 4, 64, { fill: lit ? K.red : '#B9B0C9', stroke: 0 }); g.restore(); }
  gtext(g, 'DESEMBER 2026', 540, 345, 50, { fill: K.white, stroke: 11, sx: popS(t, CUTS[14] + .05) });
  if (t > A.penuh - .05) judge(g, t, A.penuh, 'SEMINGGU!', 540, 572, { col: K.lime, size: 84, rot: -.05, t1: A.targetnya });
  srcTag(g, 'sumber: CNBC Indonesia, Agu & 7 Des 2026');
}
function S15(g, t) {   // the twin numbers are just numbers
  setFill(g, K.sky); stripes(g, t, '#A9DDFD', { w: 80 }); floor(g, FL, K.blue);
  const def = prog(t, A.cuma2 - .05, A.angka3 + .15, ease.out), s = popS(t, CUTS[15] + .02, .24);
  g.save(); g.translate(540, 640 + def * 140); g.scale(s * (1 + def * .15), s * (1 - def * .7) * (1 + hitSq(t, A.kembar, .1)));
  gtext(g, '12.12', 0, 0, 280, { fill: def > .5 ? K.gray : K.yellow, stroke: 40, sh: 14 }); g.restore();
  if (t < A.angka3 && t > A.kembar) for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; inked(g, star(4, 30, 10, 540 + Math.cos(a) * 420, 620 + Math.sin(a) * 160), K.white, { lw: 5 }); }
  const sad = t > A.cuma2;
  for (const [i, x] of [[0, 330], [1, 750]]) bean(g, { x, y: FL + (sad ? 0 : hopY(t, 120, 16, i * .5)), s: 1.3, col: K.yellow, belly: '#FFF0B3', mark: 'one', markCol: K.red, arms: sad ? 'side' : 'up', mouth: sad ? 'flat' : 'open', eyes: sad ? 'o' : 'happy', look: i ? -1 : 1, sq: hitSq(t, A.angka3, .15) });
  if (t > A.kembar - .05) nameTag(g, 'ANGKA KEMBAR', 540, FL + 70, 36, K.ol);
}
function S16(g, t) {   // the clock that keeps running
  setFill(g, K.red); stripes(g, t, '#FF7478', { w: 70, speed: 260 }); floor(g, FL, '#C93B45');
  // runners
  for (let i = 0; i < 5; i++) { const x = ((t - CUTS[16]) * (t > A.buru ? 520 : 140) + i * 260) % 1300 - 120;
    bean(g, { x, y: FL + hopY(t, t > A.buru ? 330 : 150, 30, i * .37), s: .9, col: [K.yellow, K.sky, K.lime, K.pink, K.orange][i], mark: 'ball', markCol: K.white, flip: true, arms: 'side', mouth: 'open', eyes: 'wide', sweat: t > A.buru }); }
  // speed lines
  if (t > A.buru) { g.save(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = 940 + i * 40, x = ((t * 1800 + i * 330) % 1400) - 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 140, y); g.stroke(); } g.restore(); }
  // the countdown timer
  const left = Math.max(0, 9 - Math.floor(t - CUTS[16])), tick = t - Math.floor(t - CUTS[16]) - CUTS[16];
  const s = popS(t, CUTS[16] + .02, .24) * (1 + .05 * Math.exp(-tick * 10));
  g.save(); g.translate(540, 640); g.scale(s, s);
  inked(g, rr(-400, -170, 800, 340, 60), K.ol, { lw: 0, sh: 0 }); inked(g, rr(-380, -150, 760, 300, 46), '#2A1418', { lw: 6 });
  gtext(g, 'SISA WAKTU', 0, -96, 48, { fill: K.yellow, stroke: 0 });
  gtext(g, `00:00:0${left}`, 0, 34, 150, { fill: Math.floor(t * 4) % 2 && t > A.jam ? K.white : '#FF6B6B', stroke: 0 });
  g.restore();
  // a little alarm clock with a sweeping hand
  if (t > A.jam - .05) { const s2 = popS(t, A.jam - .05); g.save(); g.translate(540, 300); g.scale(s2 * .8, s2 * .8); g.rotate(Math.sin(t * 40) * .08);
    for (const sx of [-1, 1]) inked(g, circ(sx * 62, -86, 30), K.yellow, { lw: 7 });
    inked(g, circ(0, 0, 110), K.white, { lw: 9, sh: 10 }); g.strokeStyle = K.ol; g.lineWidth = 8; g.lineCap = 'round';
    const a = (t - A.jam) * 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * 80, -Math.cos(a) * 80); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -50); g.stroke(); g.restore(); }
  judge(g, t, A.jalan, 'JALAN TERUS!', 540, 900, { col: K.yellow, size: 84, rot: -.08 });
}
function S17(g, t) {   // the final question
  setFill(g, K.navy); dots(g, t, '#35356A', { r: 10 }); floor(g, FL, '#191935');
  const L = t > A.butuh - .03 ? clamp((t - A.butuh + .03) / .1) : 0, R = t > A.cantik - .03 ? clamp((t - A.cantik + .03) / .1) : 0;
  const Lon = L * (t < A.atau ? 1 : .35) * (1 - clamp((t - A.end - .04) / .2)), Ron = R;
  spotlight(g, 540, 1);
  burst(g, t, A.butuh, 250, FL - 200, 130, K.green); burst(g, t, A.cantik, 830, FL - 200, 160, K.pink);
  const lean = ease.out(clamp((t - A.cantik + .12) / .12));
  bean(g, { ...JOMBLO, x: 540 + 50 * lean, y: FL - 70, s: 1.5, rot: .08 * lean, sq: hitSq(t, A.cantik, .18), name: null, mouth: R ? 'open' : 'flat', look: t > A.atau ? 1 : t > A.checkout ? -1 : 0, eyes: R ? 'wide' : 'o', armsL: t > A.butuh && t < A.atau ? 'point' : 'down', armsR: lean > .2 ? 'side' : 'down', sweat: t > A.tanggalnya, flip: false });
  // desk with two buzzers
  inked(g, rr(40, FL - 120, 1000, 150, 30), K.purple, { lw: 9, sh: 12 });
  buzzer(g, 250, FL - 120, K.green, Lon, hitSq(t, A.butuh, 1) > 0 ? 1 : 0); buzzer(g, 830, FL - 120, K.pink, Ron, hitSq(t, A.cantik, 1) > 0 ? 1 : 0);
  gtext(g, 'BUTUH', 250, FL - 46, 50, { fill: K.white, stroke: 10, sx: popS(t, A.checkout) });
  gtext(g, 'TANGGAL', 830, FL - 64, 40, { fill: K.white, stroke: 9, sx: popS(t, A.atau) }); gtext(g, 'CANTIK', 830, FL - 24, 46, { fill: K.pink, stroke: 10, sx: popS(t, A.atau + .05) });
  if (t > A.checkout - .05) { const s = popS(t, A.checkout - .05); g.save(); g.translate(540, 330); g.scale(s, s); inked(g, rr(-260, -60, 520, 120, 60), K.green, { lw: 8, sh: 10 }); gtext(g, 'CHECKOUT?', 0, 4, 66, { fill: K.white, stroke: 12 }); g.restore(); }
  const fin = A.end + .04, st = ease.out(clamp((t - fin) / .16));   // the closing chord: the 12.12 tag stamps onto TANGGAL CANTIK
  if (t > A.tanggalnya - .05) priceTag(g, 860 - 30 * st, FL - 300 + 70 * st, 230, 100, '12.12', { col: K.yellow, txtCol: K.red, rot: (.18 + hitSq(t, A.tanggalnya, .2)) * (1 - st) - .08 * st, s: popS(t, A.tanggalnya - .05) * (1 + .35 * st - .2 * hitSq(t, fin + .16, .2)), size: 56 });
  burst(g, t, fin + .16, 830, FL - 230, 190, K.yellow);
  judge(g, t, A.cantik + .12, '?', 560, 540, { col: K.yellow, size: 260, rot: .1 });
}
function audience(g, t) {   // silhouettes of the studio audience across the bottom, bobbing on the beat
  g.save(); g.fillStyle = 'rgba(20,14,40,.55)';
  for (let r = 0; r < 2; r++) for (let i = -1; i < 9; i++) { const x = i * 130 + (r ? 65 : 0) + 20, y = 1640 + r * 120 + hopY(t, 120, 8, i * .37 + r * .5), rr0 = 66;
    g.beginPath(); g.arc(x, y, rr0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x, y + 150, 120, 90, 0, Math.PI, 0); g.fill(); }
  g.restore();
}
const SCENES = [S0, C1, S2, S3, C2, S5, S6, S7, C3, S9, S10, C4, S12, C5, S14, S15, S16, S17];

// one long studio: the sets stand side by side and the camera whips sideways from one to the next
const WHIP = .15;
function drawSet(g, i, t, dx) {
  const c = camAt(clamp(t, CUTS[i], (CUTS[i + 1] ?? 99) - .001));
  g.save(); g.translate(dx, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.translate(540, 960); g.scale(c.z, c.z); g.translate(-c.cx, -c.cy);
  SCENES[i](g, t);
  audience(g, t);
  g.restore();
}
function scene(g, t) {
  const j = CUTS.findIndex((c, k) => k > 0 && Math.abs(t - c) < WHIP);
  if (j < 0) { drawSet(g, sceneAt(t), t, 0); return; }
  const p = ease.inOutExpo(clamp((t - CUTS[j] + WHIP) / (2 * WHIP))), dx = -p * (W + 40);
  drawSet(g, j - 1, t, dx); g.fillStyle = K.ol; g.fillRect(dx + W, 0, 40, H); drawSet(g, j, t, dx + W + 40);
  // speed streaks while the frame travels
  const v = Math.sin(Math.PI * p); if (v > .05) { g.save(); g.globalAlpha = .55 * v; g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let k = 0; k < 14; k++) { const y = 120 + hash(k * 3.3 + j) * 1680, x = hash(k * 7.1 + j) * W, L = 200 + 400 * v; g.lineWidth = 6 + hash(k) * 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); }
    g.restore(); }
}

startShow({
  build: async () => { anchors(); },
  draw: (g, t) => scene(g, t),
  overlay: (g, t) => { telop(g, t, { keys: KEYS, y: 1395, size: 70 });  },
});
