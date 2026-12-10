// Keranjang 12.12: "dari enam brand ini, cuma satu yang brand luar". Game-show toon world (toon.js + toon2.js):
// cart station -> six mystery boxes on a conveyor (one station each) -> 1931 timeline -> end grid.
// Every beat anchors to a word; nothing hardcoded in seconds except the 12.12 hook intro.
import { W, H, C, clamp, lerp, ease, prog, hash, wobble, T, E, amp, track, blob, inkFill, rrect, guy, boilText, captions, loadImg, startToon } from '../../vendor/toon.js';
import { twos, easeX, antic, take, arrive, leave, burst, dust, shadow, speedLines, paperFinish, slamLine, camVel, kick } from '../../vendor/toon2.js';
import { Toon3D, priceTag } from '../../vendor/toon3d.js';

const PINK = '#FF5FA2', TEAL = '#19B6A4', NAVY = '#1D2B6B', FLOOR = '#2B35F5', FLOOR2 = '#3F49FF';
const GAP = 1200, CART_X = -1350, TL_X = 5 * GAP + 1800, Y1945 = TL_X + 14 * 60, CY = -330;
const IMG = {}; let T3, TAG;

// ---------- the six brands ----------
const B = [
  { key: 'polytron', name: 'POLYTRON', word: 'polytron', ansN: 1, luar: false, city: 'KUDUS', cityW: 'kudus', bg: C.blue, box: C.orange, logoCol: '#1C3FAA' },
  { key: 'lea', name: 'Lea', word: 'lea', ansN: 2, luar: false, city: 'TANGERANG', cityW: 'tangerang', bg: PINK, box: C.lime, logoCol: '#C8102E' },
  { key: 'terry', name: 'Terry Palmer', word: 'terrypalmer', ansN: 3, luar: false, city: 'PABRIK AWAL: PALMERAH', cityW: 'palmerah', bg: TEAL, box: C.gold, logoCol: NAVY },
  { key: 'sanken', name: 'SANKEN', word: 'sanken', ansN: 4, luar: false, city: null, bg: C.orange, box: C.blue, logoCol: '#0B4EA2' },
  { key: 'hanasui', name: 'hanasui', word: 'hanasui', ansN: 5, luar: false, city: null, bg: C.lime, box: PINK, logoCol: '#E0407B' },
  { key: 'bata', name: 'Bata', word: 'bata', luar: true, city: 'CEKO', cityW: 'ceko', bg: C.red, box: C.gold, logoCol: '#E2001A' },
];
B.forEach((b, i) => { b.x = i * GAP; });
const tName = b => T(b.word), tQ = b => E(b.word);                               // brand said / brand question ends
const tAns = b => b.luar ? T('brand', 3) : T('lokal', b.ansN);                      // the stamp lands on this word
const tOpen = b => tName(b) - .1;

// ---------- camera: whip between stations, slow push while holding ----------
function cam(t) {
  const k = [
    { t: 0, x: CART_X - 90, y: -320, z: 1.12, r: -.03 },
    { t: .45, x: CART_X - 60, y: -330, z: 1.0, r: 0, e: easeX.land },
    { t: T('cuma') - .05, x: CART_X - 50, y: -330, z: 1.03 },
    { t: T('cuma') + .15, x: CART_X - 40, y: -340, z: 1.08, r: .01, e: easeX.land },
    { t: T('tebak') - .05, x: CART_X - 30, y: -340, z: 1.1 },
  ];
  B.forEach((b, i) => {
    const tn = tName(b), prev = k[k.length - 1];
    k.push({ t: tn - .58, x: prev.x - 50, y: prev.y, z: prev.z * .99, r: .02, e: ease.out });        // anticipation
    k.push({ t: tn - .06, x: b.x, y: CY, z: 1.0, r: -.01, e: ease.inOutExpo });                     // WHIP
    k.push({ t: tn + .2, x: b.x, y: CY, z: 1.0, r: 0, e: ease.out });                                // settle
    if (b.key === 'sanken') { k.push({ t: T('bukan') - .1, x: b.x, y: CY, z: 1.03 }); k.push({ t: T('bukan') + .3, x: b.x + 290, y: CY - 20, z: .86, e: easeX.land }); k.push({ t: T('perusahaan') + .4, x: b.x + 290, y: CY - 20, z: .89 }); }
    else if (b.key === 'hanasui') { k.push({ t: T('malah') - .1, x: b.x, y: CY, z: 1.04 }); k.push({ t: T('jepang', 2) + .25, x: b.x + 40, y: CY - 90, z: .95 }); }
    else if (b.key === 'bata') { k.push({ t: T('brand', 3) - .05, x: b.x, y: CY, z: 1.15, e: ease.in });   // creep in through the tease
      k.push({ t: T('brand', 3) + .25, x: b.x, y: CY, z: 1.05, e: easeX.land }); k.push({ t: T('masuk') - .5, x: b.x, y: CY, z: 1.08 }); }
    else k.push({ t: (B[i + 1] ? tName(B[i + 1]) - .6 : tn + 2), x: b.x + 15, y: CY, z: 1.06 });
  });
  const tm = T('masuk');
  k.push({ t: tm - .08, x: TL_X, y: -370, z: .95, r: -.01, e: ease.inOutExpo });
  k.push({ t: T('1931') + .1, x: TL_X + 30, y: -370, z: .97, e: ease.out });
  k.push({ t: T('merdeka') + .2, x: Y1945 - 60, y: -400, z: .92, e: ease.inOut });
  k.push({ t: T('pantes') + .4, x: Y1945 - 40, y: -330, z: 1.1, e: easeX.land });
  k.push({ t: T('tebakan'), x: Y1945 - 40, y: -320, z: 1.14 });
  k.forEach(q => { q.r ??= 0; });
  return track(k, t);
}
const hits = () => [...B.map(b => [tAns(b) + .02, b.luar ? 34 : 14]), [T('1931'), 18], [T('lokal', 6), 10]];

// ---------- set pieces ----------
function sunburst(g, x, y, col, t, k = 1) {
  if (k <= .01) return;
  g.save(); g.translate(x, y); g.rotate(t * .12); g.globalAlpha = k;
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1700, a, a + Math.PI / 18); g.closePath(); g.fillStyle = i % 2 ? col : 'rgba(255,255,255,.0)'; g.fill(); }
  g.globalAlpha = k * .22; g.fillStyle = C.white;                                               // halftone ring
  for (let r = 360; r < 1500; r += 70) for (let j = 0; j < r / 26; j++) { const a = j / (r / 26) * Math.PI * 2 + r; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 5 + r / 220, 0, 7); g.fill(); }
  g.restore();
}
function floor(g, x0, x1, t) {
  g.fillStyle = FLOOR; g.fillRect(x0, 40, x1 - x0, 2000);
  g.fillStyle = FLOOR2; for (let i = Math.floor(x0 / 240) - 1; i < x1 / 240 + 1; i++) { g.beginPath(); g.moveTo(i * 240, 40); g.lineTo(i * 240 + 120, 40); g.lineTo(i * 240 - 300, 2000); g.lineTo(i * 240 - 420, 2000); g.closePath(); g.fill(); }
  g.lineWidth = 8; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(x0, 40); g.lineTo(x1, 40); g.stroke();
}
function conveyor(g, x0, x1, t) {
  rrect(g, x0, -6, x1 - x0, 56, 28); inkFill(g, '#3A3532', 8);
  for (let x = x0 + 40; x < x1 - 20; x += 90) { g.save(); g.translate(x, 22); g.rotate(-t * 4); g.beginPath(); g.arc(0, 0, 18, 0, 7); inkFill(g, C.grey, 5); g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.lineWidth = 4; g.stroke(); g.restore(); }
}
function cart(g, x, y, t, sq = 0) {
  g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq);
  g.lineWidth = 10; g.strokeStyle = C.ink; g.lineCap = 'round';
  g.beginPath(); g.moveTo(330, -470); g.lineTo(270, -470); g.lineTo(230, -380); g.stroke();                 // handle
  g.beginPath(); g.moveTo(-270, -380); g.lineTo(250, -380); g.lineTo(200, -110); g.lineTo(-210, -110); g.closePath(); inkFill(g, C.orange, 10);
  g.save(); g.clip(); g.lineWidth = 5; g.strokeStyle = 'rgba(27,24,23,.35)';
  for (let i = -260; i < 260; i += 58) { g.beginPath(); g.moveTo(i, -380); g.lineTo(i * .82, -110); g.stroke(); }
  for (let j = -330; j < -110; j += 58) { g.beginPath(); g.moveTo(-280, j); g.lineTo(280, j); g.stroke(); } g.restore();
  g.lineWidth = 10; g.beginPath(); g.moveTo(-200, -110); g.lineTo(-180, -50); g.lineTo(190, -50); g.stroke();
  for (const wx of [-150, 150]) { g.beginPath(); g.arc(wx, -28, 28, 0, 7); inkFill(g, C.ink, 4); g.beginPath(); g.arc(wx, -28, 10, 0, 7); g.fillStyle = C.grey; g.fill(); }
  g.restore();
}
function box(g, x, y, col, s = 1, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s * (1 + (o.sq || 0)), s * (1 - (o.sq || 0)));
  rrect(g, -150, -250, 300, 250, 14); inkFill(g, col, 9);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-138, -238, 40, 226);
  if (!o.open) {
    g.save(); g.translate(o.lidX || 0, o.lidY || 0); g.rotate(o.lidR || 0);
    rrect(g, -168, -298, 336, 62, 12); inkFill(g, col, 9); g.fillStyle = C.ink; g.globalAlpha = .18; g.fillRect(-168, -248, 336, 12); g.restore();
  }
  if (o.q !== false) boilText(g, o.label || '?', 0, -122, o.size || 150, C.white, { stroke: 16, rot: -.05 });
  g.restore();
}
function lid(g, x, y, col, k) { // flying lid after opening
  if (k <= 0 || k >= 1) return;
  g.save(); g.translate(x - 320 * k, y - 298 - 900 * k + 1500 * k * k); g.rotate(-2.4 * k);
  rrect(g, -168, -31, 336, 62, 12); inkFill(g, col, 9); g.restore();
}
function logo(g, b, cx, cy, w, h) {
  const im = IMG[b.key];
  if (im) { const s = Math.min(w / im.width, h / im.height); g.drawImage(im, cx - im.width * s / 2, cy - im.height * s / 2, im.width * s, im.height * s); return; }
  // placeholder wordmark until the real logo file is in logos/
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = b.logoCol;
  const st = { polytron: `italic 900 92px ${C.font}`, lea: `900 150px ${C.font}`, terry: `800 78px ${C.font}`, sanken: `900 104px ${C.font}`, hanasui: `800 100px ${C.font}`, bata: `900 150px ${C.font}` }[b.key];
  g.font = st; let tw = g.measureText(b.name).width; const f = Math.min(1, w / tw); g.translate(cx, cy); g.scale(f, f);
  if (b.key === 'bata' || b.key === 'lea') { rrect(g, -tw / 2 - 30, -95, tw + 60, 190, 20); g.fillStyle = b.logoCol; g.fill(); g.fillStyle = C.white; }
  g.fillText(b.name, 0, 6); g.restore();
}
function card(g, b, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(wobble(t, tOpen(b) + .3, .05, 1.6, 3));
  rrect(g, -270 + 14, -140 + 16, 540, 280, 30); g.fillStyle = C.ink; g.fill();
  rrect(g, -270, -140, 540, 280, 30); inkFill(g, C.white, 9);
  if (b.key === 'terry') { const u = prog(t, T('palmerah') - .05, T('palmerah') + .35, ease.out);   // marker swipe behind PALMER
    if (u > 0) { g.save(); g.rotate(-.02); rrect(g, -72, -22, 300 * u, 58, 10); g.fillStyle = 'rgba(255,196,0,.85)'; g.fill(); g.restore(); } }
  logo(g, b, 0, 0, 440, 190);
  g.restore();
}
function coin(g, x, y, r, ph, s = 1) {
  const c = Math.cos(ph), sx = Math.max(.06, Math.abs(c)), luar = c < 0;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.scale(sx, 1); g.beginPath(); g.arc(14, 10, r, 0, 7); g.fillStyle = 'rgba(27,24,23,.9)'; g.fill(); g.restore();   // edge/thickness
  g.save(); g.scale(sx, 1); g.beginPath(); g.arc(0, 0, r, 0, 7); inkFill(g, luar ? C.red : C.lime, 9);
  g.beginPath(); g.arc(0, 0, r * .8, 0, 7); g.lineWidth = 5; g.strokeStyle = 'rgba(27,24,23,.5)'; g.stroke();
  g.font = `900 ${r * .5}px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = C.ink; g.lineJoin = 'round';
  const tx = luar ? 'LUAR' : 'LOKAL'; g.strokeText(tx, 0, 4); g.fillStyle = luar ? C.white : C.ink; g.fillText(tx, 0, 4);
  g.restore(); g.restore();
}
function coinPhase(b, t) {
  const t0 = tQ(b) - .12, ta = tAns(b) - .07;
  if (!b.luar) return 2 * Math.PI * 4 * ease.out(prog(t, t0, ta, ease.lin));
  const tD = T('dia') + .05;                                                            // tease: settles on LOKAL... then tips to LUAR
  if (t < tD) return 2 * Math.PI * 6 * ease.out(prog(t, t0, tD, ease.lin));
  return 2 * Math.PI * 6 + Math.PI * easeX.snap(prog(t, ta - .5, ta, ease.lin));
}
function stamp(g, x, y, luar, A, rot = -.16) {
  g.save(); g.translate(x, y); g.rotate(rot + (1 - A.k) * .2); g.scale(A.s, A.s); g.globalAlpha = A.a;
  const w = luar ? 260 : 300; rrect(g, -w / 2 + 8, -52 + 10, w, 104, 52); g.fillStyle = C.ink; g.fill();
  rrect(g, -w / 2, -52, w, 104, 52); inkFill(g, luar ? C.red : C.lime, 9);
  g.font = `900 70px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = luar ? C.white : C.ink; g.fillText(luar ? 'LUAR' : 'LOKAL', 0, 5);
  g.restore();
}
function pinChip(g, x, y, text, A, o = {}) {
  if (!A.on) return;
  g.save(); g.translate(x, y); g.scale(A.s, A.s); g.globalAlpha = A.a; g.rotate(o.rot ?? .02);
  g.font = `900 50px ${C.font}`; const tw = g.measureText(text).width, w = tw + 130 + (o.flag ? 80 : 0);
  rrect(g, -w / 2 + 8, -44 + 10, w, 88, 44); g.fillStyle = C.ink; g.fill(); rrect(g, -w / 2, -44, w, 88, 44); inkFill(g, C.white, 8);
  const px = -w / 2 + 52; g.beginPath(); g.arc(px, -8, 22, Math.PI, 0); g.lineTo(px, 30); g.closePath(); inkFill(g, C.red, 5);   // map pin
  g.beginPath(); g.arc(px, -8, 8, 0, 7); g.fillStyle = C.white; g.fill();
  let tx = px + 42; g.textBaseline = 'middle'; g.textAlign = 'left';
  if (o.hi) { const hw = g.measureText(o.hi).width, ho = g.measureText(text.slice(0, Math.max(0, text.indexOf(o.hi)))).width, k = o.hiK || 0; if (k > 0) { rrect(g, tx + ho - 6, -32, (hw + 12) * k, 64, 12); g.fillStyle = C.gold; g.fill(); } }
  g.fillStyle = C.ink; g.fillText(text, tx, 3);
  if (o.flag) o.flag(g, -w / 2 + tw + 190, 0);
  g.restore();
}
const czech = (g, x, y) => { g.save(); g.translate(x, y); rrect(g, -36, -24, 72, 48, 6); g.save(); g.clip(); g.fillStyle = C.white; g.fillRect(-36, -24, 72, 24); g.fillStyle = '#D7141A'; g.fillRect(-36, 0, 72, 24);
  g.fillStyle = '#11457E'; g.beginPath(); g.moveTo(-36, -24); g.lineTo(0, 0); g.lineTo(-36, 24); g.closePath(); g.fill(); g.restore(); rrect(g, -36, -24, 72, 48, 6); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke(); g.restore(); };
const japan = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); rrect(g, -42, -28, 84, 56, 6); inkFill(g, C.white, 5); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fillStyle = '#BC002D'; g.fill(); g.restore(); };

// ---------- host (quiz MC) ----------
function host(g, x, t, tc, st) {
  shadow(g, x, 0, 110);
  guy(g, Object.assign({ x, y: 0, s: 1.0, shirt: C.blue, mouth: amp(tc) * 1.1, smile: .8, blink: ((tc * 1.3) % 3.3) < .12 ? .1 : 1 }, st), 7);
  // bow tie
  g.save(); g.translate(x + (st.lean || 0) * 200, (st.y || 0) - 205 * (st.s || 1)); g.scale(st.s || 1, st.s || 1); g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -18); g.lineTo(-34, 18); g.closePath(); inkFill(g, C.red, 5);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(34, -18); g.lineTo(34, 18); g.closePath(); inkFill(g, C.red, 5); g.beginPath(); g.arc(0, 0, 9, 0, 7); inkFill(g, C.red, 4); g.restore();
}

// ---------- stations ----------
function hookStation(g, t, tc) {
  const tt = T('tebak');
  const ca = antic(tc, tt, .6, .16, .3);
  shadow(g, CART_X, 0, 260);
  cart(g, CART_X, ca.dy * .3, t, ca.sq * .5);
  // six mini boxes inside the cart, then they launch to their stations on "tebak"
  B.forEach((b, i) => {
    const bx0 = CART_X - 160 + (i % 3) * 140, by0 = -360 - Math.floor(i / 3) * 110 + Math.sin(tc * 5 + i) * 4;
    const tl = tt + .05 + i * .07, f = prog(t, tl, tl + .55, ease.lin);
    if (f <= 0) { box(g, bx0, by0 + 60, b.box, .42, { rot: (hash(i) - .5) * .25, size: 150 }); return; }
    if (f >= 1) return;
    const x = lerp(bx0, b.x, f), y = lerp(by0, 0, f) - Math.sin(f * Math.PI) * 700;
    box(g, x, y + 60 * (1 - f), b.box, lerp(.42, 1, f), { rot: f * 6 });
  });
  // the 3D 12.12 price tag swinging from the handle (borrowed attention, no marketplace branding)
  const hx = CART_X + 320, hy = -470, sw = wobble(t, .1, .5, 1.1, 1.4) + wobble(t, tt, -.3, 1.2, 2) + Math.sin(t * 1.6) * .05;
  g.save(); g.translate(hx, hy); g.rotate(sw); g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 90); g.stroke();
  TAG.rotation.set(.1, Math.sin(t * 1.2) * .5 + (1 - easeX.land(prog(t, 0, .9, ease.lin))) * 6, 0);
  const cv = T3.render(Math.floor(t * 12)); const s = .5; g.drawImage(cv, -400 * s, 90 - 140 * s, 800 * s, 1000 * s); g.restore();
  // host: one finger on "cuma satu", points at the viewer on "tebak"
  const one = prog(tc, T('cuma') - .1, T('cuma') + .15, ease.out) * (1 - prog(tc, tt - .1, tt + .05));
  const pt = prog(tc, tt - .05, tt + .15, ease.out);
  const hp = antic(tc, T('cuma'), .5, .14, .28);
  const HX = CART_X - 400, HS = .85, hrx = lerp(lerp(30, 80, one), 150, pt), hry = lerp(lerp(95, -170, one), -40, pt);
  host(g, HX, t, tc, { y: hp.dy, s: HS, sq: hp.sq + take(tc, tt, .4), tilt: Math.sin(tc * 2) * .04 - one * .06, lookX: .4 - pt * .4,
    hrx, hry, hlx: -40, hly: 95, eyes: pt > .5 ? 'happy' : 'dot', wink: pt > .5 });
  if (one > .5 && pt < .5) { g.save(); g.translate(HX + (60 + hrx) * HS, hp.dy + (-195 + hry - 18) * HS); g.lineWidth = 9; g.strokeStyle = C.ink; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -40); g.stroke(); g.restore(); }
}

function brandStation(g, b, t, tc) {
  const to = tOpen(b), ta = tAns(b), x = b.x;
  // box: idle bounce, shake before opening (Bata shakes through the whole tease)
  const shake = b.luar ? (t > to - .4 && t < ta ? Math.sin(t * 60) * 6 * (1 + prog(t, to, ta, ease.in) * 2) : 0) : (t > to - .35 && t < to ? Math.sin(t * 70) * 5 : 0);
  const op = antic(tc, to, .7, .14, .22), opened = t >= to;
  shadow(g, x, 0, 170);
  // card rises out of the box
  const cr = prog(t, to + .02, to + .42, ease.outBack);
  if (opened) card(g, b, x, lerp(-140, -620, cr), lerp(.35, 1, cr), t);
  box(g, x + shake, -op.dy * .4, b.box, 1, { open: opened, sq: op.sq, rot: shake * .004, label: opened ? '' : '?', q: !opened });
  lid(g, x, -op.dy * .4, b.box, prog(t, to, to + .7, ease.lin));
  if (opened) dust(g, tc, to, x, 0, 6, .8);
  // coin: rises on the question, spins through the guess beat, slams down as the stamp
  const t0 = tQ(b) - .12, rise = prog(t, t0, t0 + .3, ease.outBack), sl = prog(t, ta - .07, ta + .02, ease.in);
  if (t > t0 && sl < 1) {
    const cx = lerp(x, x + 175, sl), cyy = lerp(lerp(-250, -870, rise), -800, sl);
    burst(g, t, t0 + .1, x, -870, 200, C.white, 12);
    coin(g, cx, cyy + Math.sin(t * 9) * 8 * (1 - sl), 112, coinPhase(b, t), lerp(1, .6, sl));
  }
  const A = arrive(t, ta - .02, .2, 1.9);
  if (A.on) { burst(g, t, ta, x + 175, -800, 260, b.luar ? C.red : C.lime, 16); stamp(g, x + 175, -800, b.luar, A); }
  // city pin
  if (b.city) { const P = arrive(t, T(b.cityW) - .06, .26, 1.7);
    pinChip(g, x - 10, -400, b.city, P, { hi: b.key === 'terry' ? 'PALMER' : null, hiK: prog(t, T('palmerah') + .05, T('palmerah') + .35, ease.out), flag: b.key === 'bata' ? czech : null }); }
  productHop(g, b, t, tc);
  if (b.key === 'sanken' && t < tName(B[4]) - .25) sankenJP(g, b, t);
  if (b.key === 'hanasui') hanasuiFly(g, b, t, tc);
  if (b.key === 'bata') { // host pops in pointing on "nah, ini dia"
    const tn = T('nah'), hin = easeX.land(prog(tc, tn - .1, tn + .25, ease.lin)), hp = antic(tc, tn, .8, .12, .26);
    if (hin > 0) host(g, x - 390 - (1 - hin) * 500, t, tc, { y: hp.dy, s: .85, sq: hp.sq + take(tc, ta, .6), lean: .06, hrx: 175, hry: -60, hlx: -60, hly: -150,
      eyes: t > ta ? 'wide' : 'dot', lookX: .9, brow: t > ta ? 0 : -1, smile: t > ta ? -.2 : .9 });
  }
}
// ---------- products: each box coughs up what the brand sells, lands on the belt next to it ----------
function product(g, key) {
  g.lineJoin = 'round';
  if (key === 'polytron') { rrect(g, -120, -190, 240, 150, 14); inkFill(g, C.ink, 8); rrect(g, -104, -176, 208, 122, 8); g.fillStyle = C.blue; g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-90, -170); g.lineTo(-40, -170); g.lineTo(-80, -62); g.lineTo(-100, -62); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-14, -40); g.lineTo(14, -40); g.lineTo(40, 0); g.lineTo(-40, 0); g.closePath(); inkFill(g, '#4A4440', 6); }
  else if (key === 'lea') { g.beginPath(); g.moveTo(-72, -190); g.lineTo(72, -190); g.lineTo(86, 0); g.lineTo(14, 0); g.lineTo(0, -110); g.lineTo(-14, 0); g.lineTo(-86, 0); g.closePath(); inkFill(g, '#3767C9', 8);
    g.lineWidth = 6; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-72, -158); g.lineTo(72, -158); g.stroke();
    g.setLineDash([10, 9]); g.strokeStyle = C.gold; g.lineWidth = 4; g.beginPath(); g.moveTo(-40, -150); g.quadraticCurveTo(-34, -112, -8, -110); g.moveTo(40, -150); g.quadraticCurveTo(34, -112, 8, -110); g.stroke(); g.setLineDash([]); }
  else if (key === 'terry') { [[TEAL, 0], [C.white, -56], [PINK, -112]].forEach(([c, y], i) => { g.save(); g.translate((i - 1) * 6, y); rrect(g, -110, -56, 220, 56, 22); inkFill(g, c, 7);
    g.fillStyle = 'rgba(27,24,23,.15)'; g.fillRect(-100, -24, 200, 9); g.restore(); }); }
  else if (key === 'sanken') { rrect(g, -70, -220, 140, 220, 16); inkFill(g, C.white, 8); g.lineWidth = 7; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(-70, -140); g.lineTo(70, -140); g.stroke();
    g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(46, -200); g.lineTo(46, -165); g.moveTo(46, -120); g.lineTo(46, -60); g.stroke(); }
  else if (key === 'hanasui') { g.scale(1.35, 1.35); rrect(g, -34, -90, 68, 90, 10); inkFill(g, C.gold, 7); g.beginPath(); g.moveTo(-26, -90); g.lineTo(-26, -150); g.lineTo(26, -178); g.lineTo(26, -90); g.closePath(); inkFill(g, '#E0407B', 7);
    g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-18, -84, 9, 78); }
  else if (key === 'bata') { g.beginPath(); g.moveTo(-130, -20); g.lineTo(-126, -110); g.quadraticCurveTo(-100, -130, -60, -110); g.quadraticCurveTo(-20, -70, 60, -64); g.quadraticCurveTo(130, -60, 132, -20); g.closePath(); inkFill(g, '#8A3B1E', 8);
    rrect(g, -136, -24, 272, 24, 10); inkFill(g, C.ink, 4); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(50, -78, 34, 8, -.1, 0, 7); g.fill(); }
}
function productHop(g, b, t, tc) {
  const t0 = tAns(b) + .3, u = prog(t, t0, t0 + .5, ease.lin); if (u <= 0) return;
  const x = lerp(b.x, b.x + 300, u), y = -200 * (1 - u) - Math.sin(u * Math.PI) * 330, s = lerp(.35, .95, Math.min(1, u * 1.6));
  const d = t - t0 - .5, sq = u >= 1 ? .16 * Math.exp(-9 * d) * Math.cos(d * 26) : 0;
  if (u >= 1) shadow(g, x, 0, 120);
  g.save(); g.translate(x, y); g.rotate((1 - u) * -1.2 + (u >= 1 ? wobble(t, t0 + .5, .1, 1.5, 4) : 0)); g.scale(s * (1 + sq), s * (1 - sq)); product(g, b.key); g.restore();
  if (u >= 1) dust(g, tc, t0 + .5, x, 0, 5, .6);
}
function sankenJP(g, b, t) {
  const A = arrive(t, T('bukan') - .04, .3, 1.6); if (!A.on) return;
  const x = b.x + 650, y = -620;
  g.save(); g.translate(x + (1 - A.k) * 300, y); g.rotate(.05); g.globalAlpha = A.a;
  rrect(g, -190 + 12, -120 + 14, 380, 240, 26); g.fillStyle = C.ink; g.fill(); rrect(g, -190, -120, 380, 240, 26); inkFill(g, '#D8D3CC', 8);
  g.font = `900 66px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#77716A'; g.fillText('SANKEN', 0, -24);
  japan(g, -70, 62, .9); g.font = `800 38px ${C.font}`; g.fillStyle = '#5C564F'; g.textAlign = 'left'; g.fillText('JEPANG', -16, 64);
  g.restore();
  // zigzag split + BEDA stamp
  const z = prog(t, T('beda') - .12, T('beda') + .1, ease.out);
  if (z > 0) { g.save(); g.lineWidth = 12; g.strokeStyle = C.red; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= 8; i++) { const yy = -760 + i * 62 * z, xx = b.x + 395 + (i % 2 ? 24 : -24); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }
  const S = arrive(t, T('beda') - .02, .18, 2.2);
  if (S.on) { burst(g, t, T('beda'), b.x + 395, -400, 220, C.red, 14);
    g.save(); g.translate(b.x + 395, -400); g.rotate(-.12 + (1 - S.k) * .2); g.scale(S.s, S.s); g.globalAlpha = S.a;
    rrect(g, -150, -56, 300, 112, 20); g.lineWidth = 12; g.strokeStyle = C.red; g.fillStyle = C.white; g.fill(); g.stroke();
    g.font = `900 78px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.red; g.fillText('BEDA', 0, 5); g.restore(); }
}
function bottle(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rrect(g, -60, -170, 120, 170, 26); inkFill(g, PINK, 8); rrect(g, -34, -230, 68, 66, 12); inkFill(g, C.white, 7);
  g.beginPath(); g.arc(0, -246, 26, Math.PI, 0); inkFill(g, C.ink, 4);
  rrect(g, -44, -120, 88, 70, 10); inkFill(g, C.white, 5); g.fillStyle = PINK; g.font = `900 22px ${C.font}`; g.textAlign = 'center'; g.fillText('SERUM', 0, -80);
  g.restore();
}
function hanasuiFly(g, b, t, tc) {
  const tm = T('malah'), tj = T('jepang', 2), x0 = b.x - 340;
  const up = prog(t, tm - .05, tm + .3, ease.outBack); if (up <= 0) return;
  const fl = prog(t, tj + .25, tj + 1.0, ease.in);
  const q = (a, c2, e2, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * c2 + u * u * e2;
  const fx = q(x0, b.x, b.x + 380, fl), fy = q(lerp(-60, -330, up), -1350, -1000, fl);
  japan(g, b.x + 380, -1000, 1.6 * prog(t, tj - .1, tj + .2, ease.outBack));
  if (fl > 0) { g.save(); g.setLineDash([18, 18]); g.lineWidth = 7; g.strokeStyle = C.ink; g.globalAlpha = .55; g.beginPath(); g.moveTo(x0, -330); for (let u = .02; u <= fl; u += .02) g.lineTo(q(x0, b.x, b.x + 380, u), q(-330, -1350, -1000, u)); g.stroke(); g.restore(); }
  bottle(g, fx, fy, lerp(.9, .5, fl) * (1 + wobble(tc, tm + .2, .08, 2, 5)), lerp(-.05, .5, fl));
  const tg = arrive(t, tj - .05, .22, 1.8);
  if (tg.on && fl < .95) { g.save(); g.translate(fx + 40, fy - 40); g.rotate(.1); g.scale(tg.s * lerp(1, .5, fl), tg.s * lerp(1, .5, fl)); g.globalAlpha = tg.a;
    rrect(g, 0, -40, 260, 80, 16); inkFill(g, C.gold, 7); g.font = `900 44px ${C.font}`; g.fillStyle = C.ink; g.textBaseline = 'middle'; g.fillText('→ JEPANG', 18, 3); g.restore(); }
}
function timeline(g, t, tc) {
  const tm = T('masuk'), tf = T('sebelum'), tmd = T('merdeka'), tp = T('pantes'), tl6 = T('lokal', 6);
  // ruler 1925..1950, 60 px per year
  const x0 = TL_X - 6 * 60, x1 = Y1945 + 5 * 60;
  rrect(g, x0, -230, x1 - x0, 70, 20); inkFill(g, C.white, 8);
  for (let y = 1925; y <= 1950; y++) { const x = TL_X + (y - 1931) * 60; g.lineWidth = y % 5 ? 4 : 7; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(x, -230); g.lineTo(x, y % 5 ? -205 : -185); g.stroke(); }
  for (const [yr, xx, col] of [[1931, TL_X, C.gold], [1945, Y1945, C.red]]) { g.save(); g.translate(xx, -80); rrect(g, -110, -50, 220, 100, 22); inkFill(g, col, 8);
    g.font = `900 70px ${C.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col === C.red ? C.white : C.ink; g.fillText(String(yr), 0, 4); g.restore(); }
  // flag rises on "sebelum ... merdeka"
  const px = Y1945 + 90; g.lineWidth = 10; g.strokeStyle = C.ink; g.beginPath(); g.moveTo(px, -160); g.lineTo(px, -740); g.stroke(); g.beginPath(); g.arc(px, -745, 14, 0, 7); inkFill(g, C.gold, 5);
  const fr = prog(t, tf, tmd + .35, ease.inOut), fy = lerp(-300, -720, fr);
  g.save(); g.translate(px, fy); g.beginPath(); const wv = k => Math.sin(t * 6 + k * 3) * 10 * k;
  g.moveTo(0, 0); g.lineTo(220, wv(1)); g.lineTo(220, 140 + wv(1)); g.lineTo(0, 140); g.closePath(); g.save(); g.clip(); g.fillStyle = C.white; g.fillRect(0, -40, 240, 220); g.fillStyle = '#E70011'; g.fillRect(0, -40, 240, 110); g.restore();
  g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); g.restore();
  // the Bata box arrives at 1931, hops to the flag on "pantes", gets a peci on "lokal"
  const land = arrive(t, tm - .2, .3, 1); if (!land.on) return;
  const hop = prog(tc, tp - .05, tp + .55, ease.inOut), bx = lerp(TL_X, Y1945 - 170, hop), by = -230 - Math.sin(hop * Math.PI) * 220 - (1 - land.k) * 900;
  const sq = antic(tc, tp - .05, .5, .1, .5).sq;
  shadow(g, bx, -230, 90, -by - 230);
  g.save(); g.translate(bx, by); g.scale(.62 * (1 + sq), .62 * (1 - sq));
  rrect(g, -150, -250, 300, 250, 14); inkFill(g, C.gold, 9);
  g.save(); g.translate(0, -125); g.scale(.55, .55); logo(g, B[5], 0, 0, 440, 190); g.restore();
  const pc = prog(t, tl6 - .25, tl6 + .05, ease.in);
  if (pc > 0) { g.save(); g.translate(0, lerp(-900, -250, pc)); g.rotate(-.08);
    g.beginPath(); g.moveTo(-120, 0); g.lineTo(-104, -110); g.quadraticCurveTo(0, -130, 104, -110); g.lineTo(120, 0); g.closePath(); inkFill(g, '#1B1817', 6);
    g.lineWidth = 4; g.strokeStyle = '#5A524C'; g.beginPath(); g.moveTo(-110, -40); g.lineTo(110, -40); g.stroke(); g.restore();
    if (pc >= 1) dust(g, tc, tl6 + .05, 0, -250, 5, .6); }
  g.restore();
}

// ---------- world ----------
function world(g, t) {
  const c = cam(t), kk = kick(t, hits()), tc = twos(t);
  g.fillStyle = '#FFF4DC'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2 + kk.x, H * .5 + kk.y); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  const vx0 = c.x - 1400 / c.z, vx1 = c.x + 1400 / c.z;
  const near = x => Math.abs(c.x - x) < 1500 / c.z;
  // 1 backdrops (sunbursts) -> 2 floor + conveyor -> 3 props and characters
  const vis = x => clamp(1 - (Math.abs(c.x - x) - 300) / 500);
  sunburst(g, CART_X, -420, C.gold, t, vis(CART_X));
  B.forEach(b => sunburst(g, b.x, -620, b.bg, t + b.x, vis(b.x) * (.35 + .65 * prog(t, tOpen(b) - .2, tOpen(b) + .25, ease.out))));
  sunburst(g, TL_X + 420, -560, C.gold, t, vis(TL_X + 420));
  floor(g, vx0, vx1, t);
  if (vx1 > -700 && vx0 < B[5].x + 600) conveyor(g, Math.max(vx0, -700), Math.min(vx1, B[5].x + 600), t);
  if (near(CART_X)) hookStation(g, t, tc);
  B.forEach(b => { if (near(b.x)) brandStation(g, b, t, tc); });
  if (c.x > TL_X - 1500) timeline(g, t, tc);
  g.restore();
}

// ---------- overlay (screen space) ----------
function chip(g, x, y, label, dot, o = {}) {
  g.save(); g.font = `800 32px ${C.font}`; const w = g.measureText(label).width + 76 + (o.extra || 0);
  rrect(g, x, y, w, 64, 32); g.fillStyle = C.ink; g.fill(); g.fillStyle = dot; g.beginPath(); g.arc(x + 32, y + 32, 10, 0, 7); g.fill();
  g.fillStyle = C.white; g.textBaseline = 'middle'; g.fillText(label, x + 54, y + 34); g.restore(); return w;
}
function overlay(g, t) {
  const v = camVel(cam, t); speedLines(g, t, v.vx, v.vy);
  const te = T('tebakan'), tl = T('luar', 2) - .02;
  // quiz chips (inside the IG safe area: y >= 240)
  chip(g, 56, 244, 'KUIS 12.12', C.orange);
  const sb = prog(t, T('luar') - .1, T('luar') + .2, ease.outBack);
  if (sb > 0) { g.save(); g.translate(56, 324); g.scale(sb, sb);
    const flip = t >= tl, w = chip(g, 0, 0, 'BRAND LUAR:', C.red, { extra: flip ? 130 : 60 });
    const F = arrive(t, tl, .22, 2.2); g.font = `900 36px ${C.font}`; g.textBaseline = 'middle';
    if (!flip) { g.fillStyle = C.gold; g.fillText('?', w - 52, 34 + Math.sin(t * 6) * 3); }
    else { g.save(); g.translate(w - 76, 33); g.scale(F.s, F.s); rrect(g, -62, -24, 124, 48, 12); g.fillStyle = C.red; g.fill(); g.fillStyle = C.white; g.textAlign = 'center'; g.fillText('BATA', 0, 3); g.restore(); }
    // progress dots: one per box, filled when its stamp lands
    B.forEach((b, i) => { const on = t >= tAns(b); g.beginPath(); g.arc(22 + i * 40, 96, 14, 0, 7); g.fillStyle = on ? (b.luar ? C.red : '#2E9E4A') : C.white; g.fill(); g.lineWidth = 5; g.strokeStyle = C.ink; g.stroke();
      if (on) { g.save(); g.translate(22 + i * 40, 96); g.lineWidth = 5; g.strokeStyle = C.white; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        if (b.luar) { g.moveTo(-6, -6); g.lineTo(6, 6); g.moveTo(6, -6); g.lineTo(-6, 6); } else { g.moveTo(-7, 0); g.lineTo(-2, 6); g.lineTo(7, -6); } g.stroke(); g.restore(); } });
    g.restore(); }
  // hook headlines (land 0-2 frames before they are heard)
  const out1 = T('tebak') - .08;
  slamLine(g, t, 0, [['6', C.orange], ['BRAND', C.white]], 520, 140, { ts: [-.45, -.38], t1: out1 });   // on frame 1: the claim is the hook
  slamLine(g, t, 0, [['CUMA', C.white], ['1', C.orange], ['LUAR', C.red]], 680, 128, { ts: [T('cuma') - .05, T('satu') - .05, T('luar') - .05], t1: out1 });
  slamLine(g, t, 0, [['TEBAK!', C.gold]], 600, 170, { ts: [T('tebak') - .04], t1: tName(B[0]) - .5, from: 3 });
  slamLine(g, t, 0, [['1931', C.gold]], 560, 220, { ts: [T('1931') - .04], t1: T('sebelum') - .1, from: 3 });
  slamLine(g, t, 0, [['SEBELUM', C.white], ['MERDEKA', C.red]], 560, 104, { ts: [T('sebelum') - .04, T('merdeka') - .04], t1: T('pantes') - .1 });
  // end grid: all six, five LOKAL + one LUAR
  const eg = prog(t, te - .15, te + .2, ease.out);
  if (eg > 0) {
    g.save(); g.globalAlpha = eg; g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.restore(); sunburst(g, W / 2, 780, C.gold, t, eg * .75);   // same sunburst world, not a flat card
    slamLine(g, t, 0, [['TEBAKAN', C.white], ['LO?', C.orange]], 420, 132, { ts: [te - .04, T('lo') - .04] });
    B.forEach((b, i) => { const A = arrive(t, te + .05 + i * .06, .26, 1.8); if (!A.on) return;
      const cx = 205 + (i % 3) * 335, cy = 640 + Math.floor(i / 3) * 265;
      g.save(); g.translate(cx, cy); g.scale(A.s, A.s); g.globalAlpha = A.a; g.rotate((hash(i) - .5) * .08);
      rrect(g, -150 + 10, -105 + 12, 300, 210, 24); g.fillStyle = C.ink; g.fill(); rrect(g, -150, -105, 300, 210, 24); inkFill(g, C.white, b.luar ? 12 : 7);
      if (b.luar) { rrect(g, -150, -105, 300, 210, 24); g.lineWidth = 10; g.strokeStyle = C.red; g.stroke(); }
      logo(g, b, 0, -32, 240, 100); g.restore();
      stamp(g, cx + 62, cy + 90, b.luar, { k: 1, s: A.s * .62, a: A.a }, -.12); });
    const ar = prog(t, T('komen') - .1, T('komen') + .2, ease.outBack);
    const kc = arrive(t, te + .5, .26, 1.8);   // the twist stays on screen under the grid
    if (kc.on) { g.save(); g.translate(W / 2, 1110); g.scale(kc.s, kc.s); g.globalAlpha = kc.a; g.rotate(-.02); g.font = `900 50px ${C.font}`; const kt = 'BATA: DI SINI SEJAK 1931', kw = g.measureText(kt).width + 150;
      rrect(g, -kw / 2 + 8, -40 + 10, kw, 80, 40); g.fillStyle = C.ink; g.fill(); rrect(g, -kw / 2, -40, kw, 80, 40); inkFill(g, C.white, 7);
      g.save(); g.translate(-kw / 2 + 62, 0); g.scale(.62, .62); rrect(g, -50, -34, 100, 68, 6); g.fillStyle = C.white; g.fill(); g.fillStyle = '#E70011'; g.fillRect(-50, -34, 100, 34); rrect(g, -50, -34, 100, 68, 6); g.lineWidth = 7; g.strokeStyle = C.ink; g.stroke(); g.restore();
      g.fillStyle = C.ink; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(kt, -kw / 2 + 112, 3); g.restore(); }
    if (ar > 0) { g.save(); g.translate(W / 2, 1240 + Math.sin(t * 9) * 10); g.scale(ar * .7, ar * .7); g.beginPath(); g.moveTo(-50, -40); g.lineTo(50, -40); g.lineTo(50, 0); g.lineTo(90, 0); g.lineTo(0, 80); g.lineTo(-90, 0); g.lineTo(-50, 0); g.closePath(); inkFill(g, C.gold, 9); g.restore(); }
  }
  captions(g, t, { y: 1415, size: 56, dim: .82 });
  paperFinish(g, t, .06);
}

startToon({
  build: async () => {
    for (const b of B) { try { IMG[b.key] = await loadImg(`./logos/${b.key}.png`); } catch (e) { IMG[b.key] = null; } }
    T3 = new Toon3D(800, 1000);
    TAG = priceTag(T3, { color: C.gold, side: '#C99A2E', print: (x, w, h) => {
      x.fillStyle = C.ink; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `900 210px ${C.font}`; x.fillText('12', w / 2, h * .42); x.fillText('12', w / 2, h * .70);
      x.fillRect(w * .3, h * .555, w * .4, 18);
      x.font = `900 70px ${C.font}`; x.fillText('SALE', w / 2, h * .9);
      x.beginPath(); x.arc(w / 2, h * (70 / 440), 34, 0, 7); x.fillStyle = '#2b2b2b'; x.fill();
    } });
  },
  draw: (g, t) => world(g, t), overlay, blurSamples: 5,
});
