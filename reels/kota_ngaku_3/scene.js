// Kota Ngaku part 3 ("dikira impor"): same comic-history paper map as parts 1 and 2, stretched east to North Sulawesi.
// Six brand cards land on the Java Sea wearing IMPOR luggage tags; each is dealt to the city it really comes from,
// the tag is ripped off, and the card is pinned there. Every beat is anchored to a spoken word.
import { W, H, clamp, lerp, ease, prog, spring, T, E, track, startToon } from '../../vendor/toon.js';
import * as C from './comic.js';
const { PAL } = C;
const BASE = new URL('./', import.meta.url).href;

// ---------------- world layout (page units) ----------------
// one plate-carree map at true geography (lon 94.6-127.4, lat -10.5-6.3). Every Indonesian island blue, neighbours tan.
const M1 = { lon0: 105.2, lat0: -7.0, x0: 80, y0: 1735, s: 210, latc: 0, lonA: 95, lonB: 127, latA: -10, latB: 6, grat: 1 };
const CLAMP = { x: -2180, y: -1100, w: 6900, h: 3520 };          // the page the camera was framed on
const P1 = { x: CLAMP.x - 260, y: CLAMP.y - 220, w: CLAMP.w + 520, h: CLAMP.h + 1040 };   // drawn page: extra margin for the safe-area remap
const PAGE = { x: P1.x - 80, y: P1.y - 80, w: P1.w + 160, h: P1.h + 180 };
let MAP1, IDN, MC;

const CITY = { garut: [107.90, -7.22], jakarta: [106.85, -6.20], tangerang: [106.63, -6.18], sidoarjo: [112.72, -7.45],
  singkawang: [108.98, 0.91], bitung: [125.19, 1.44], manado: [124.84, 1.49] };
const XY = {};
const DECK = [930, 1300], MYS = [1255, 1335];        // the deck and the face-down card wait in the Java Sea
let SPOT = {};                                        // where each brand card is pinned

// ---------------- cast ----------------
const CH = { jak: { kind: 'human', coat: PAL.jak, coatD: PAL.jakD, pants: '#2E3B57', hat: 'quiff', glasses: true, tie: PAL.brass, lapel: true } };

// ---------------- brands ----------------
const BR = ['SILVERQUEEN', 'HOKBEN', 'BIMOLI', 'POLYGON', 'KRISBOW'];   // deal order (top of the deck first)
const MYST = 'J.CO';
const LOGO_FILES = { 'BIMOLI': 'bimoli.png', 'SILVERQUEEN': 'silverqueen.png', 'HOKBEN': 'hokben.png', 'POLYGON': 'polygon.png', 'KRISBOW': 'krisbow.png', 'J.CO': 'jco.png' };
const isLogo = txt => !!C.logoFor(txt);

// ---------------- timing ----------------
let K = {};
function timing() {
  const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);
  const bmo = t('bitungmanadooil');
  K = {
    hook: { lands: [0, 0, 0, 0, 0], words: [t('lo'), t('kira'), t('ini'), t('brandbrand'), t('impor', 1) - .06], stamp: t('impor', 1) + .1, tags: 0,
      ngaku: t('ngaku'), gather: t('satu') - .05, ring: t('nipu') - .05 },
    sq: { lift: t('silverqueen') - .05, fly0: t('lahir') - .1, land: t('garut'), rip: t('garut') + .12 },
    hb: { pop: t('hokben') - .1, lift: t('hokben'), fly0: t('buka') - .1, land: t('jakarta', 1), rip: t('jakarta', 1) + .12, year: t('1985'), puff: t('1985') + .3 },
    bm: { lift: t('bimoli') - .05, whip0: t('bimoli') + .12, land: t('itu') + .02, rip: bmo - .02, acro: [bmo, bmo + .42, bmo + .72], dua: t('dua'), sul: t('sulawesi') },
    pg: { lift: t('sepeda') - .6, whip0: t('sepeda') - .45, land: t('sidoarjo'), rip: t('sidoarjo') + .12, bike: t('asalnya'), bukan: t('bukan'), x: t('impor', 2), eks: t('diekspor') + .05, us: t('amerika', 1), eu: t('eropa') },
    kb: { cam: t('krisbow') - .35, lift: t('krisbow') - .05, tag: t('singkatan', 2), rip: t('indo') + .05, kris: t('krisnandi'), bow: t('wibowo') + .1, join: e('wibowo') + .15 },
    jc: { cam: t('terus') - .3, dis: t('nyamar'), flip: t('jco') - .02, hit: t('jco') + .5, us: t('amerika', 2), tag: t('banget') + .02, off: t('padahal'), salon: t('pendirinya'), snip: t('salon'),
      fly0: t('asal') - .05, land: t('singkawang') + .15, rip: t('singkawang') + .3, thread: t('gerai') - .05, shop: t('buka', 2) - .05, yank0: t('buka', 2) + .05, yank1: t('tangerang') + .02 },
    end: { cam: t('brand', 1) - .25, push: t('kira', 2) - .3, card: t('impor', 3), komen: t('komen'), bawah: t('bawah'), cut: e('bawah') + .1 },
  };
  K.hook.ctr = K.hook.gather;
  K.end.hops = [0, 1, 2, 3, 4, 5].map(i => K.end.cam + .55 + i * .12);
}

// per-card flight plan: deck slot -> optional hover -> pinned spot
function plans() {
  const k = K, hov = (dx, dy) => [DECK[0] + dx, DECK[1] + dy];
  return {
    SILVERQUEEN: { lift: k.sq.lift, hover: [1070, 1070], fly0: k.sq.fly0, land: k.sq.land, rip: k.sq.rip, to: SPOT.SILVERQUEEN, big: 76, size: 66 },
    HOKBEN: { lift: k.hb.lift, hover: null, fly0: k.hb.fly0 - .45, land: k.hb.land, rip: k.hb.rip, to: SPOT.HOKBEN, size: 66 },
    BIMOLI: { lift: k.bm.lift, hover: null, fly0: k.bm.whip0, land: k.bm.land, rip: k.bm.rip, to: SPOT.BIMOLI, size: 66, arc: -900 },
    POLYGON: { lift: k.pg.lift, hover: null, fly0: k.pg.whip0, land: k.pg.land, rip: k.pg.rip, to: SPOT.POLYGON, size: 66, arc: -500 },
    KRISBOW: { lift: k.kb.lift, hover: null, fly0: k.kb.lift + .05, land: k.kb.lift + .5, rip: k.kb.rip, to: SPOT.KRISBOW, size: 80 },
  };
}
let PLAN = {};

// ---------------- camera ----------------
const view = (x, y, z) => ({ x, y, z });
function camera(t) {
  const k = K, S = SPOT;
  const keys = [
    { t: 0, ...view(1067, 1335, 1.4) },
    { t: k.hook.lands[4] + .1, ...view(1067, 1340, 1.14), e: ease.out },
    { t: k.hook.gather, ...view(1067, 1310, 1.3), e: ease.inOut },
    { t: k.hook.gather + .4, ...view(1100, 1280, 1.3), e: ease.inOutExpo },
    { t: k.sq.lift, ...view(1090, 1260, 1.32), e: ease.out },
    { t: k.sq.fly0, ...view(1060, 1260, 1.28), e: ease.out },
    { t: k.sq.land + .05, ...view(S.SILVERQUEEN[0] - 130, S.SILVERQUEEN[1] - 170, 1.42), e: ease.inOutExpo },
    { t: k.hb.pop - .2, ...view(S.SILVERQUEEN[0] - 140, S.SILVERQUEEN[1] - 190, 1.46), e: ease.out },
    { t: k.hb.pop + .3, ...view(XY.jakarta[0] + 220, XY.jakarta[1] - 360, 1.3), e: ease.inOutExpo },
    { t: k.hb.year, ...view(700, 1250, 1.55), e: ease.inOut },
    { t: k.bm.whip0, ...view(705, 1252, 1.58), e: ease.out },
    { t: (k.bm.whip0 + k.bm.land) / 2, ...view((XY.jakarta[0] + S.BIMOLI[0]) / 2, (XY.jakarta[1] + S.BIMOLI[1]) / 2 - 150, .56), e: ease.inOut },
    { t: k.bm.land + .1, ...view(S.BIMOLI[0] - 200, S.BIMOLI[1] + 260, 1.12), e: ease.inOut },
    { t: k.bm.dua, ...view(S.BIMOLI[0] - 200, S.BIMOLI[1] + 270, 1.16), e: ease.out },
    { t: k.bm.dua + .5, ...view(XY.manado[0] - 330, XY.manado[1] + 300, .82), e: ease.inOutExpo },
    { t: k.pg.whip0 - .15, ...view(XY.manado[0] - 340, XY.manado[1] + 310, .86), e: ease.out },
    { t: k.pg.whip0 + .4, ...view((XY.manado[0] + S.POLYGON[0]) / 2, (XY.manado[1] + S.POLYGON[1]) / 2, .56), e: ease.inOut },
    { t: k.pg.whip0 + .95, ...view(S.POLYGON[0] - 60, S.POLYGON[1] + 120, 1.08), e: ease.inOut },
    { t: k.pg.land - .15, ...view(S.POLYGON[0] - 30, S.POLYGON[1] + 140, 1.18), e: ease.inOut },
    { t: k.pg.bukan, ...view(S.POLYGON[0] - 30, S.POLYGON[1] + 150, 1.22), e: ease.out },
    { t: k.pg.eks, ...view(S.POLYGON[0] + 20, S.POLYGON[1] + 80, 1.3), e: ease.inOut },
    { t: k.pg.us - .3, ...view(S.POLYGON[0] + 10, S.POLYGON[1] + 160, 1.02), e: ease.inOut },
    { t: k.kb.cam, ...view(S.POLYGON[0] + 10, S.POLYGON[1] + 160, 1.04), e: ease.out },
    { t: k.kb.cam + .45, ...view(DECK[0] + 105, DECK[1] - 265, 1.38), e: ease.inOutExpo },
    { t: k.kb.kris, ...view(DECK[0] + 95, DECK[1] - 150, 1.66), e: ease.inOutExpo },
    { t: k.kb.join + .2, ...view(DECK[0] + 105, DECK[1] - 270, 1.56), e: ease.inOut },
    { t: k.jc.cam, ...view(DECK[0] + 105, DECK[1] - 275, 1.6), e: ease.out },
    { t: k.jc.cam + .45, ...view(MYS[0] - 40, MYS[1] - 140, 1.74), e: ease.inOutExpo },
    { t: k.jc.flip, ...view(MYS[0] - 40, MYS[1] - 140, 1.86), e: ease.inOut },
    { t: k.jc.flip + .35, ...view(MYS[0] - 40, MYS[1] - 150, 1.74), e: ease.outExpo },
    { t: k.jc.us + .15, ...view(MYS[0] - 40, MYS[1] - 70, 1.98), e: ease.inOutExpo },
    { t: k.jc.salon + .1, ...view(MYS[0] - 140, MYS[1] - 330, 1.02), e: ease.inOutExpo },
    { t: k.jc.fly0, ...view(MYS[0] - 150, MYS[1] - 345, 1.0), e: ease.out },
    { t: k.jc.land, ...view(S.JCO1[0] + 100, S.JCO1[1] + 230, 1.3), e: ease.inOutExpo },
    { t: k.jc.thread, ...view(S.JCO1[0] + 100, S.JCO1[1] + 240, 1.34), e: ease.out },
    { t: (k.jc.yank0 + k.jc.yank1) / 2, ...view((S.JCO1[0] + S.JCO2[0]) / 2, (S.JCO1[1] + S.JCO2[1]) / 2, .62), e: ease.inOut },
    { t: k.jc.yank1 + .1, ...view(S.JCO2[0] + 110, S.JCO2[1] + 200, 1.25), e: ease.inOut },
    { t: k.end.cam, ...view(S.JCO2[0] + 110, S.JCO2[1] + 200, 1.3), e: ease.out },
    { t: k.end.cam + .55, ...view(900, 980, .5), e: ease.inOutExpo },
    { t: k.end.push, ...view(1000, 1060, .52), e: ease.inOut },
    { t: k.end.push + .5, ...view(1165, 1265, .76), e: ease.inOutExpo },
    { t: k.end.cut + .3, ...view(1165, 1250, .8), e: ease.inOut },
  ];
  const c = track(keys, t);
  const hits = [[k.hook.stamp, 9], [k.sq.land, 7], [k.hb.land, 7], [k.hb.year, 5], [k.bm.land, 7], [k.pg.land, 7], [k.pg.eks, 8], [k.kb.join, 6],
    [k.jc.hit, 12], [k.jc.land, 7], [k.jc.yank1, 9], [k.end.card, 10], [k.end.bawah, 8]];
  const sh = C.shake(t, hits);
  const v = clampToPage(c);
  return { x: v.x + sh.x / c.z, y: v.y + sh.y / c.z, z: c.z, r: sh.r };
}
function clampToPage(c) {
  // clamp on the original framing (CLAMP); the page itself is larger so the safe-area remap never shows the table
  const hw = (W / 2 + 36) / c.z, hh = (H / 2 + 36) / c.z, o = { ...c }, Q = CLAMP;
  o.x = Q.w > 2 * hw ? clamp(c.x, Q.x + hw, Q.x + Q.w - hw) : Q.x + Q.w / 2;
  o.y = Q.h > 2 * hh ? clamp(c.y, Q.y + hh, Q.y + Q.h - hh) : Q.y + Q.h / 2;
  return o;
}

// ---------------- helpers ----------------
const tp = t => C.step(t);
const hop = (t, t0, d) => t >= t0 && t < t0 + d ? Math.sin((t - t0) / d * Math.PI) : 0;
const card = (g, x, y, txt, f, o) => {   // f: 0 face up, 1 face down
  const sx = Math.max(.04, Math.abs(Math.cos(f * Math.PI))); g.save(); g.translate(x, y); g.scale(sx, 1);
  const r = C.slip(g, 0, 0, txt, { size: o.size || 52, logoOnly: isLogo(txt), back: f >= .5, fill: f >= .5 ? '#E6D6B2' : undefined, ...o }); g.restore(); return r; };
const dims = (txt, size) => C.slip(MC, 0, 0, txt, { size, dry: true, logoOnly: isLogo(txt) });
function ring(g, x, y, rx, ry, t0, t, rot = -.08) {
  if (t < t0) return; const u = C.eOut5(clamp((t - t0) / .35));
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = PAL.red; g.lineWidth = 10; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, Math.PI, Math.PI + u * Math.PI * 2.1); g.stroke(); g.restore();
}
function qmarks(g, t, t0, t1, cx, cy, spread = 1, skip = -1) {   // little red "?" pop round a card
  if (t < t0 || t > t1 + .15) return;
  const QM = [[-250, -70, -.25, 70], [240, -95, .2, 84], [-190, 120, .15, 58], [255, 100, -.18, 64]];
  QM.forEach(([dx, dy, r, sz], i) => { if (i === skip) return; const s = C.slap(t, t0 + i * .09, .14); if (!s.on) return; const out = clamp((t - t1) / .15);
    g.save(); g.translate(cx + dx * spread * (1 + .4 * out), cy + dy - 40 * out); g.rotate(r + .08 * Math.sin(C.step(t) * 6 + i)); g.scale(s.sc * (1 - out), s.sc * (1 - out));
    g.font = `${sz}px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = PAL.cap; g.strokeText('?', 0, 0); g.fillStyle = PAL.red; g.fillText('?', 0, 0); g.restore(); });
}
// IMPOR luggage tag: cream card with airmail stripes, hung from the card's corner on a string
function impTag(g, x, y, rot, sc = 1, a = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = a;
  g.strokeStyle = PAL.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(10, 20, 4, 38); g.stroke();
  const p = new Path2D(); p.moveTo(-58, 38); p.lineTo(58, 38); p.lineTo(58, 104); p.lineTo(-58, 104); p.closePath();
  const q = new Path2D(); q.moveTo(-58, 46); q.lineTo(-40, 30); q.lineTo(40, 30); q.lineTo(58, 46); q.lineTo(58, 110); q.lineTo(-58, 110); q.closePath();
  C.sheet(g, q, PAL.cap, { sh: 3, edge: 5 });
  g.save(); g.clip(q); for (let i = -6; i < 8; i++) { g.fillStyle = i % 2 ? PAL.red : PAL.jak; g.beginPath(); g.moveTo(-70 + i * 22, 98); g.lineTo(-58 + i * 22, 98); g.lineTo(-46 + i * 22, 112); g.lineTo(-58 + i * 22, 112); g.closePath(); g.fill(); } g.restore();
  g.fillStyle = PAL.ink; g.beginPath(); g.arc(0, 40, 6, 0, 7); g.fill();
  g.font = `700 30px ${C.F.print}`; g.letterSpacing = '3px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.redD; g.fillText('IMPOR', 2, 72);
  g.restore();
}
// tag on a card: hangs from the top-right corner; at rip it flies off spinning
function cardTag(g, t, x, y, hw, hh, rot, t0, rip, seed = 1) {
  if (t < t0) return; const s = C.slap(t, t0, .14);
  const ax = x + Math.cos(rot) * (hw - 4) - Math.sin(rot) * (-hh + 12), ay = y + Math.sin(rot) * (hw - 4) + Math.cos(rot) * (-hh + 12);
  const sway = -.75 + .06 * Math.sin(C.step(t) * 4 + seed);
  if (rip == null || t < rip) { impTag(g, ax, ay, sway + rot, .85 * (s.sc || 1)); return; }
  const d = t - rip; if (d > .7) return;
  const dir = seed % 2 ? 1 : -1;
  impTag(g, ax + dir * 520 * d, ay - 700 * d + 1500 * d * d, sway + dir * d * 9, 1 - .3 * d, 1 - clamp((d - .45) / .25));
  if (d < .15) { g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -1.9 + i * .45, r1 = 40 + d * 300; g.beginPath(); g.moveTo(ax + Math.cos(a) * r1, ay + Math.sin(a) * r1); g.lineTo(ax + Math.cos(a) * (r1 + 40), ay + Math.sin(a) * (r1 + 40)); g.stroke(); } g.restore(); }
  C.scraps(g, ax, ay, t, rip, 8, [PAL.cap, PAL.red, PAL.jakL], seed + 4);
}
// two-tone slip: parts = [[text, highlighted]], highlighted letters red and underlined
function acro(g, x, y, parts, size, o = {}) {
  g.save(); g.font = `700 ${size}px ${C.F.print}`; g.letterSpacing = '2px';
  const ws = parts.map(([s]) => g.measureText(s).width), tw = ws.reduce((a, b) => a + b, 0);
  const w = tw + size * 1.1, h = size * 1.7; g.restore();
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.sc || 1, o.sc || 1);
  const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 4);
  if ((o.h || 0) > .01) { g.save(); g.translate(24 + 18 * o.h, 30 + 18 * o.h); g.fillStyle = `rgba(30,18,8,${.14 + .1 * o.h})`; g.fill(p); g.restore(); }
  C.sheet(g, p, o.fill || PAL.cap, { sh: (o.h || 0) > .01 ? 0 : 3, edge: 6, rim: 8, rimCol: 'rgba(255,255,255,.3)' });
  if (o.head) { g.font = `700 ${size * .42}px ${C.F.print}`; g.letterSpacing = '4px'; g.textAlign = 'center'; g.fillStyle = PAL.inkL; g.textBaseline = 'middle'; g.fillText(o.head, 0, -h / 2 - size * .02 + size * .32); }
  g.font = `700 ${size}px ${C.F.print}`; g.letterSpacing = '2px'; g.textBaseline = 'middle'; g.textAlign = 'left';
  let xx = -tw / 2; const hl = o.hl ?? 1, yy = o.head ? size * .18 : size * .06;
  parts.forEach(([s, on], i) => { const lit = on && hl > 0; g.fillStyle = lit ? PAL.red : PAL.ink; g.fillText(s, xx, yy);
    if (lit) { g.fillStyle = PAL.red; g.fillRect(xx, yy + size * .5, ws[i] * Math.min(1, hl), 5); } xx += ws[i]; });
  if (o.pin !== false && (o.h || 0) < .01) C.pin(g, 0, -h / 2 + 2, 8);
  g.restore(); return { w, h };
}

// ---------------- brand cards ----------------
function deckSlot(i) { const col = i % 2, row = Math.floor(i / 2); return [845 + col * 445, 1160 + row * 175]; }   // hook grid (slot 5 = J.CO)
function cardState(name, t) {
  const i = BR.indexOf(name), H0 = K.hook, P = PLAN[name];
  const [gx, gy] = deckSlot(i), gat = C.eOut5(clamp((t - H0.gather - i * .04) / .32));
  const dx = DECK[0] + (i - 2) * 4, dy = DECK[1] - (4 - i) * 6;    // SILVERQUEEN ends on top
  let x = lerp(gx, dx, gat), y = lerp(gy, dy, gat), size = 54, h = 0, rot = lerp(i % 2 ? .04 : -.04, (i - 2) * .03, gat), z = 0;
  const wob = t > H0.ngaku - .05 && t < H0.gather ? .06 * Math.sin((t - H0.ngaku) * 18 + i * 1.7) * Math.exp(-(t - H0.ngaku) * 2) : 0; rot += wob;
  if (t < P.lift) return { x, y, size, h, rot, z, stage: 'deck' };
  const lift = C.eOut5(clamp((t - P.lift) / .3));
  let ox = x, oy = y;
  if (P.hover) { x = lerp(ox, P.hover[0], lift); y = lerp(oy, P.hover[1], lift); size = lerp(54, P.big, lift); h = .6 * lift; rot = lerp(rot, -.03, lift); ox = P.hover[0]; oy = P.hover[1]; }
  else { y -= 60 * lift; h = .5 * lift; oy = y; }
  z = 1;
  if (t < P.fly0) return { x, y, size, h, rot, z, stage: 'lift' };
  const u = prog(t, P.fly0, P.land, ease.inOut);
  if (u < 1) { const arc = P.arc ?? -260; return { x: lerp(ox, P.to[0], u), y: lerp(oy, P.to[1], u) + arc * Math.sin(u * Math.PI), size: lerp(P.hover ? P.big : 54, P.size, u), h: Math.max(.2, Math.sin(u * Math.PI) * .9), rot: lerp(-.03, P.rot ?? -.03, u) + .25 * Math.sin(u * Math.PI), z: 1, stage: 'fly' }; }
  const s = C.slap(t, P.land + .001, .001), land = t - P.land, sq = land < .25 ? .14 * (1 - C.eOut5(land / .25)) : 0;
  return { x: P.to[0], y: P.to[1], size: P.size * (1 + sq), h: 0, rot: P.rot ?? -.03, z: 1, stage: 'pinned' };
}
function drawBrand(g, t, name, idx) {
  const P = PLAN[name]; if (t < K.hook.lands[BR.indexOf(name)] - .1) return;
  if (name === 'KRISBOW' && t >= T('dulu') + .3) return;   // no city: it is collected into the recap panel
  const st = cardState(name, t);
  const s0 = C.slap(t, K.hook.lands[BR.indexOf(name)], .1);
  let sc = s0.sc || 1, h = Math.max(st.h, s0.h || 0);
  const hp = st.stage === 'pinned' ? 34 * hop(t, K.end.hops[idx], .34) : st.stage === 'deck' ? 40 * hop(t, K.hook.words[BR.indexOf(name)], .3) : 0;
  if (name === 'HOKBEN' && st.stage === 'pinned') return;   // held by Jakarta, drawn with him
  if (name === 'HOKBEN' && st.stage === 'fly') {}
  const y = st.y - hp;
  card(g, st.x, y, name, 0, { size: st.size, sc, h, rot: st.rot, pin: st.stage === 'pinned' || st.stage === 'deck' });
  const d = dims(name, st.size);
  const topDeck = BR.find(n => cardState(n, t).stage === 'deck');
  if (st.stage !== 'deck' || t < K.hook.gather || name === topDeck) cardTag(g, t, st.x, y, d.w / 2 * sc, d.h / 2 * sc, st.rot, K.hook.tags + BR.indexOf(name) * .07, P.rip, idx + 1);
  if (st.stage === 'pinned' && t - P.land < .12) C.inkBurst(g, st.x, st.y, t, P.land, d.h * .95, 10, idx + 3);
}
// pins and threads from a pinned card to its city dot (drawn under the card)
function threadTo(g, t, t0, ax, ay, bx, by) {
  if (t < t0) return; const u = C.eOut5(clamp((t - t0) / .3));
  g.save(); g.strokeStyle = PAL.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(ax, ay); g.lineTo(lerp(ax, bx, u), lerp(ay, by, u)); g.stroke(); g.restore();
}

// ---------------- Jakarta himself (HokBen: the one that really is Jakarta) ----------------
function drawJakarta(g, t) {
  const a = tp(t), H0 = K.hb; if (a < H0.pop || a > K.bm.whip0 + .8) return;
  const [jx, jy] = XY.jakarta, x = SPOT.HOKBEN[0], y = SPOT.HOKBEN[1] + 455;
  const sc = 1 + .18 * (1 - C.eOut5(clamp((a - H0.pop) / .3)));
  const pf = a >= H0.puff ? spring(a, H0.puff, 1.6, 6) : 0;
  const st = { x, y, s: .58 * sc * (1 + .06 * pf), f: -1, expr: a >= H0.land ? 'happy' : 'smug', legF: -.08, legB: .1, lean: -.08 * pf };
  const catchK = prog(a, H0.land - .25, H0.land, ease.out);
  st.tgtF = [lerp(96, 140, catchK), lerp(-232, -700, catchK)]; st.tgtB = [lerp(-96, -140, catchK), lerp(-232, -700, catchK)];
  C.puppet(g, CH.jak, st);
  // HokBen card, once caught, held overhead
  if (t >= PLAN.HOKBEN.land) {
    const S = SPOT.HOKBEN, bob = 10 * Math.sin(C.step(t) * 5), land = t - PLAN.HOKBEN.land, sq = land < .25 ? .14 * (1 - C.eOut5(land / .25)) : 0;
    const cy = S[1] - 30 * pf + bob - 34 * hop(t, K.end.hops[1], .34);
    card(g, S[0], cy, 'HOKBEN', 0, { size: 66 * (1 + sq), rot: -.04, pin: false });
    const d = dims('HOKBEN', 66); cardTag(g, t, S[0], cy, d.w / 2, d.h / 2, -.04, K.hook.tags + .07, PLAN.HOKBEN.rip, 2);
    C.inkBurst(g, S[0], cy, t, PLAN.HOKBEN.land, d.h * .95, 10, 5);
  }
}
// after Jakarta leaves, the HokBen card stays pinned where he held it
function hokbenPinned(g, t) {
  if (t <= K.bm.whip0 + .8) return; const S = SPOT.HOKBEN;
  threadTo(g, t, 0, XY.jakarta[0], XY.jakarta[1], S[0], S[1] + 60);
  card(g, S[0], S[1] - 34 * hop(t, K.end.hops[1], .34), 'HOKBEN', 0, { size: 66, rot: -.04 });
}

// ---------------- props ----------------
function bike(g, x, y, s, t, roll = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.translate(10, 8); g.scale(1, .2); g.fillStyle = 'rgba(35,22,10,.22)'; g.beginPath(); g.ellipse(0, 0, 170, 60, 0, 0, 7); g.fill(); g.restore();
  const wheel = (cx) => { g.save(); g.translate(cx, -62); g.lineWidth = 12; g.strokeStyle = PAL.ink; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke();
    g.lineWidth = 3; g.strokeStyle = PAL.inkL; g.rotate(roll); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-52, 0); g.lineTo(52, 0); g.stroke(); } g.restore(); };
  wheel(-95); wheel(95);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = PAL.teal; g.lineWidth = 13;
  g.beginPath(); g.moveTo(-95, -62); g.lineTo(-20, -62); g.lineTo(50, -138); g.lineTo(-40, -138); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(-40, -138); g.lineTo(-95, -62); g.moveTo(-20, -62); g.lineTo(-48, -160); g.moveTo(50, -138); g.lineTo(95, -62); g.moveTo(50, -138); g.lineTo(60, -175); g.stroke();
  g.strokeStyle = PAL.ink; g.lineWidth = 10; g.beginPath(); g.moveTo(40, -178); g.lineTo(84, -182); g.stroke();
  g.beginPath(); g.moveTo(-74, -166); g.lineTo(-24, -166); g.stroke();
  C.pin(g, -20, -62, 7);
  g.restore();
}
function flag(g, kind, x, y, fw, fh) {   // drawn flags: US stripes + canton, EU ring of 12 stars
  g.save(); g.translate(x, y);
  if (kind === 'AMERIKA') {
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#B22234'; g.fillRect(0, i * fh / 13, fw, fh / 13 + .5); }
    const cw = fw * .42, ch = fh * 7 / 13; g.fillStyle = '#3C3B6E'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#FFFFFF';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { g.beginPath(); g.arc(cw * (c + .5) / 5 + (r % 2 ? 1.2 : -1.2), ch * (r + .5) / 4, 1.5, 0, 7); g.fill(); }
  } else {
    g.fillStyle = '#003399'; g.fillRect(0, 0, fw, fh); g.fillStyle = '#FFCC00';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sx = fw / 2 + Math.cos(a) * fh * .33, sy = fh / 2 + Math.sin(a) * fh * .33;
      g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.4 : 3.4, b = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(sx + Math.cos(b) * r, sy + Math.sin(b) * r); } g.closePath(); g.fill(); }
  }
  g.strokeStyle = PAL.ink; g.lineWidth = 2.5; g.strokeRect(0, 0, fw, fh); g.restore();
}
function signpost(g, x, y, text, dir, sc, h) {   // arrow-shaped sign on a stick, with the country's flag on the flat end
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.fillStyle = '#8C6A44'; g.fillRect(-7, -10, 14, 150);
  g.font = `700 40px ${C.F.print}`; g.letterSpacing = '3px'; const tw = g.measureText(text).width, fw = 64, fh = 42, gap = 16, w = tw + 70 + fw + gap, hh = 66;
  const p = new Path2D(); if (dir > 0) { p.moveTo(-w / 2, -hh / 2); p.lineTo(w / 2 - 6, -hh / 2); p.lineTo(w / 2 + 28, 0); p.lineTo(w / 2 - 6, hh / 2); p.lineTo(-w / 2, hh / 2); }
  else { p.moveTo(w / 2, -hh / 2); p.lineTo(-w / 2 + 6, -hh / 2); p.lineTo(-w / 2 - 28, 0); p.lineTo(-w / 2 + 6, hh / 2); p.lineTo(w / 2, hh / 2); } p.closePath();
  g.translate(dir * (w / 2 - 20), -20);
  if (h > .01) { g.save(); g.translate(20 + 16 * h, 24 + 16 * h); g.fillStyle = 'rgba(30,18,8,.2)'; g.fill(p); g.restore(); }
  C.sheet(g, p, PAL.cap, { sh: h > .01 ? 0 : 3, edge: 6, rim: 8 });
  const fx = dir > 0 ? -w / 2 + 20 : w / 2 - 20 - fw, tx = dir > 0 ? fx + fw + gap + tw / 2 : fx - gap - tw / 2;
  flag(g, text, fx, -fh / 2, fw, fh);
  g.fillStyle = PAL.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, tx, 3); g.restore();
}
function hat(g, x, y, rot, s) {   // paper cowboy hat
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const b = new Path2D(); b.moveTo(-170, 10); b.quadraticCurveTo(-150, -20, -90, -12); b.lineTo(90, -12); b.quadraticCurveTo(150, -20, 170, 10); b.quadraticCurveTo(0, 46, -170, 10); b.closePath();
  const c = new Path2D(); c.moveTo(-82, -8); c.bezierCurveTo(-92, -90, -60, -128, -30, -112); c.quadraticCurveTo(0, -96, 30, -112); c.bezierCurveTo(60, -128, 92, -90, 82, -8); c.closePath();
  C.sheet(g, c, '#A8763A', { sh: 3, edge: 6, rim: 10 }); C.sheet(g, b, '#B9854A', { sh: 3, edge: 6, rim: 8 });
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-82, -34, 164, 20); return p; })(), PAL.ink, { sh: 0, edge: 3 });
  g.restore();
}
function disguise(g, x, y, s, rot) {   // stuck-on paper shades + moustache
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const sh = new Path2D(); sh.roundRect(-110, -40, 96, 52, [6, 6, 26, 26]); sh.roundRect(14, -40, 96, 52, [6, 6, 26, 26]);
  C.sheet(g, sh, PAL.ink, { sh: 2, edge: 5 }); g.fillStyle = PAL.ink; g.fillRect(-16, -34, 32, 10);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-96, -30, 22, 8); g.fillRect(28, -30, 22, 8);
  const m = new Path2D(); m.moveTo(0, 46); m.bezierCurveTo(-40, 30, -90, 40, -110, 70); m.bezierCurveTo(-70, 60, -30, 74, 0, 62); m.bezierCurveTo(30, 74, 70, 60, 110, 70); m.bezierCurveTo(90, 40, 40, 30, 0, 46); m.closePath();
  C.sheet(g, m, PAL.hair, { sh: 2, edge: 5 });
  g.restore();
}
function comb(g, x, y, rot, s) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const p = new Path2D(); p.roundRect(-110, -24, 220, 26, 8); for (let i = 0; i < 18; i++) p.rect(-104 + i * 12, 0, 6, 34);
  C.sheet(g, p, PAL.plum, { sh: 2, edge: 5 }); g.restore();
}
function shop(g, x, y, sc, h, t) {   // generic mall shopfront with donuts in the window
  g.save(); g.translate(x, y); g.scale(sc, sc);
  if (h > .01) { g.save(); g.translate(30, 40); g.fillStyle = `rgba(30,18,8,${.15 + .1 * h})`; g.fillRect(-190, -300, 380, 300); g.restore(); }
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-180, -250, 360, 250); return p; })(), PAL.cap, { sh: 3, edge: 6, rim: 10 });
  C.sheet(g, (() => { const p = new Path2D(); p.rect(-150, -170, 190, 140); return p; })(), '#BFD8D2', { sh: 0, edge: 5 });
  C.sheet(g, (() => { const p = new Path2D(); p.rect(70, -170, 80, 170); return p; })(), '#8C6A44', { sh: 0, edge: 5 });
  for (let i = 0; i < 3; i++) { const dn = new Path2D(); dn.ellipse(-110 + i * 60, -70, 25, 25, 0, 0, 7); dn.ellipse(-110 + i * 60, -70, 9, 9, 0, 0, 7); C.sheet(g, dn, [PAL.ochre, PAL.plum, PAL.nutL][i], { sh: 2, edge: 4, rule: 'evenodd' }); }
  for (let i = 0; i < 8; i++) { const p = new Path2D(); const x0 = -200 + i * 50; p.moveTo(x0, -300); p.lineTo(x0 + 50, -300); p.lineTo(x0 + 50, -250); p.arc(x0 + 25, -250, 25, 0, Math.PI); p.closePath(); C.sheet(g, p, i % 2 ? PAL.cap : PAL.teal, { sh: 2, edge: 5 }); }
  g.restore();
}

// ---------------- beats ----------------
function hookStamp(g, t) {
  const H0 = K.hook, q = C.slap(t, 0, .1); if (!q.on || t > H0.gather + .4) return;
  const fa = 1 - clamp((t - H0.gather - .1) / .25), sc = (q.sc || 1) * (t >= H0.stamp ? 1 + .35 * (1 - C.eOut5(clamp((t - H0.stamp) / .2))) : 1);
  g.save(); g.translate(1035, 985); g.scale(sc, sc); C.stampMark(g, 0, 0, 'IMPOR?', fa, -.06, 100); g.restore();
}
function mystery(g, t) {
  const H0 = K.hook, J = K.jc; if (t >= J.fly0) return;
  const [gx, gy] = deckSlot(5), gat = C.eOut5(clamp((t - H0.gather - .1) / .4));
  const x = lerp(gx, MYS[0], gat), y = lerp(gy, MYS[1], gat);
  const f = 1 - prog(t, J.flip, J.flip + .22, ease.inOut);
  const wob = t >= J.dis - .1 && t < J.flip ? .1 * Math.sin((t - J.dis) * 16) * clamp((t - J.dis + .1) * 4) : 0;
  const hit = t >= J.hit ? 1 + .25 * (1 - C.eOut5(clamp((t - J.hit) / .3))) : 1;
  let size = lerp(54, 60, gat); if (t >= J.cam) size = lerp(56, 62, prog(t, J.cam, J.cam + .4)); if (t >= J.flip) size = 76 * hit;
  const rot = -.04 + wob, s0 = C.slap(t, 0, .16), hh = .4 * Math.sin(f * Math.PI);
  card(g, x, y, MYST, f, { size, sc: s0.sc || 1, h: Math.max(s0.h || 0, hh), rot, pin: hh < .05 });
  // 'nipu': red ring on the hidden card
  if (t >= H0.ring && t < K.sq.fly0) ring(g, x, y, 165, 115, H0.ring, t, -.1);
  if (t >= H0.ring) qmarks(g, t, H0.ring + .1, K.sq.lift - .2, x, y, .6, 0);
  // 'nyamar?': shades + moustache stuck on the back; blown off on the flip
  const ds = C.slap(t, J.dis, .14);
  if (ds.on && t < J.flip + .5) { const off = clamp((t - J.flip) / .5), o2 = off * off; disguise(g, x + 400 * o2, y - 10 - 500 * off + 800 * o2, .9 * (ds.sc || 1), -.05 + 5 * o2); }
  C.inkBurst(g, x, y, t, J.hit, 240, 16, 4);
  if (t >= J.hit) ring(g, x, y, 280, 150, J.hit, t, -.06);
  // 'Amerika banget': cowboy hat drops on; IMPOR tag hangs; 'padahal': hat flies off
  const hs = C.slap(t, J.us, .18);
  if (hs.on) { const off = clamp((t - J.off) / .45), o2 = off * off; const d = dims(MYST, size);
    if (off < 1) hat(g, x - 10 - 600 * o2, y - d.h / 2 - 40 - 520 * off + 900 * o2 - 30 * hop(t, T('banget'), .3), -.08 - 4 * o2, .95 * (hs.sc || 1)); }
  if (t >= J.tag) { const d = dims(MYST, size); cardTag(g, t, x, y, d.w / 2, d.h / 2, rot, J.tag, null, 6); }
  // 'bos salon': scissors snip and a comb beside the card
  const sl = C.slap(t, J.salon, .16);
  if (false && sl.on && t < J.fly0 + .1) { const snip = t >= J.snip ? Math.abs(Math.sin((t - J.snip) * 16)) * clamp(1 - (t - J.snip) / .8) : 0;
    C.scissors(g, x + 215, y - 175, 2.5, .2 + .45 * snip, 1.0 * (sl.sc || 1)); comb(g, x - 260, y + 160, -.35, .95 * (sl.sc || 1)); }
}
// J.CO after 'asal': flies north to Singkawang, then is yanked down to its first outlet in Tangerang
function jcoCard(g, t) {
  const J = K.jc, S = SPOT; if (t < J.fly0) return;
  let x, y, h = 0, size = 76;
  if (t < J.land) { const u = prog(t, J.fly0, J.land, ease.inOut); x = lerp(MYS[0], S.JCO1[0], u); y = lerp(MYS[1], S.JCO1[1], u) - 260 * Math.sin(u * Math.PI); h = Math.sin(u * Math.PI) * .9; size = lerp(76, 68, u); }
  else if (t < J.yank0) { const tug = t >= J.thread + .3 ? Math.sin((t - J.thread) * 40) * 6 * prog(t, J.thread + .3, J.yank0) : 0; x = S.JCO1[0] + tug; y = S.JCO1[1]; size = 68; }
  else if (t < J.yank1) { const u = prog(t, J.yank0, J.yank1, ease.inOutExpo); x = lerp(S.JCO1[0], S.JCO2[0], u); y = lerp(S.JCO1[1], S.JCO2[1], u); h = Math.sin(u * Math.PI) * .9; size = 68; }
  else { x = S.JCO2[0]; y = S.JCO2[1] - 34 * hop(t, K.end.hops[5], .34); size = 68; }
  const land = t >= J.yank1 ? t - J.yank1 : t >= J.land ? t - J.land : 9, sq = land < .25 ? .14 * (1 - C.eOut5(land / .25)) : 0;
  card(g, x, y, MYST, 0, { size: size * (1 + sq), h, rot: -.04, pin: h < .05 });
  const d = dims(MYST, size); cardTag(g, t, x, y, d.w / 2, d.h / 2, -.04, 0, J.rip, 6);
  C.inkBurst(g, x, y, t, J.land, 200, 12, 7); C.inkBurst(g, x, y, t, J.yank1, 200, 12, 8);
}
// red thread from Tangerang pulling the card down; after the yank the route stays printed, Singkawang to Tangerang
function jcoRoute(g, t) {
  const J = K.jc, S = SPOT; if (t < J.thread) return;
  const [ax, ay] = XY.singkawang, [bx, by] = XY.tangerang;
  if (t < J.yank1) { const grow = C.eOut5(clamp((t - J.thread) / .35)), taut = prog(t, J.yank0 - .15, J.yank0, ease.out), sag = (1 - taut) * 180;
    const px = t < J.yank0 ? S.JCO1[0] : lerp(S.JCO1[0], S.JCO2[0], prog(t, J.yank0, J.yank1, ease.inOutExpo)), py = t < J.yank0 ? S.JCO1[1] : lerp(S.JCO1[1], S.JCO2[1], prog(t, J.yank0, J.yank1, ease.inOutExpo));
    const ex = lerp(px, bx, grow), ey = lerp(py + 60, by, grow);
    g.save(); g.strokeStyle = PAL.red; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py + 60); g.quadraticCurveTo((px + ex) / 2 + sag, (py + ey) / 2, ex, ey); g.stroke(); g.restore();
    if (grow > .95) C.pin(g, bx, by, 10); return; }
  const u = C.eOut5(clamp((t - J.yank1) / .5));
  g.save(); g.setLineDash([22, 16]); g.lineWidth = 7; g.strokeStyle = PAL.red; g.lineCap = 'round'; g.globalAlpha = .75;
  g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo((ax + bx) / 2 - 260, (ay + by) / 2, lerp(bx, ax, u), lerp(by, ay, u)); g.stroke(); g.restore();
  C.pin(g, ax, ay, 9);
}
function bimoliExtras(g, t) {
  const B = K.bm, S = SPOT.BIMOLI; if (t < B.acro[0] - .2) return;
  const rows = [[['BI', 1], ['TUNG', 0]], [['M', 1], ['ANADO', 0]], [['O', 1], ['IL', 0]], [['LI', 1], ['MITED', 0]]];
  const at = [B.acro[0], B.acro[1], B.acro[2], B.acro[2] + .3];
  const pos = [[S[0] - 390, S[1] + 10], [S[0] - 390, S[1] + 140], [S[0] - 390, S[1] + 270], [S[0] - 390, S[1] + 390]];
  rows.forEach((r, i) => { const s = C.slap(t, at[i], .14); if (!s.on) return; const hl = clamp((t - at[i] - .05) / .25);
    acro(g, pos[i][0], pos[i][1] - 30 * hop(t, K.end.hops[2], .34), r, i === 3 ? 38 : 50, { sc: s.sc, h: s.h, rot: [-.03, .02, -.02, .03][i], hl }); });
}
function polygonExtras(g, t) {
  const P = K.pg, S = SPOT.POLYGON, [sx, sy] = XY.sidoarjo, fo = 1 - prog(t, K.kb.cam + .3, K.kb.cam + .6, ease.in); if (fo <= 0) return;
  g.save(); g.translate(sx, sy); g.scale(1, fo); g.translate(-sx, -sy);
  const b = C.slap(t, P.bike, .18);
  if (b.on) { const ride = prog(t, P.us - .05, P.us + 1.3, ease.inOut), roll = C.step(t) * 7 * (ride > 0 && ride < 1 ? 1 : 0);
    bike(g, sx + 200 + 900 * ride, sy + 250 - 40 * Math.sin(ride * Math.PI), .8 * (b.sc || 1), t, roll); }
  // 'Bukan impor': a stamped IMPOR gets a red X
  const bk = C.slap(t, P.bukan, .14);
  if (bk.on && t < P.eks + .1) { g.save(); g.translate(S[0] + 40, S[1] - 175); g.scale(bk.sc, bk.sc); C.stampMark(g, 0, 0, 'IMPOR', 1, -.08, 50);
    const xk = clamp((t - P.x) / .22); g.strokeStyle = PAL.red; g.lineWidth = 14; g.lineCap = 'round';
    if (xk > 0) { g.beginPath(); g.moveTo(-130, -55); g.lineTo(lerp(-130, 130, Math.min(1, xk * 2)), lerp(-55, 55, Math.min(1, xk * 2))); g.stroke(); }
    if (xk > .5) { g.beginPath(); g.moveTo(130, -55); g.lineTo(lerp(130, -130, (xk - .5) * 2), lerp(-55, 55, (xk - .5) * 2)); g.stroke(); } g.restore(); }
  // 'diekspor': EKSPOR stamp lands where IMPOR was
  const ek = C.slap(t, P.eks, .16);
  if (ek.on) { g.save(); g.translate(S[0] + 40, S[1] - 175); g.scale(ek.sc, ek.sc); C.stampMark(g, 0, 0, 'EKSPOR', 1, -.06, 54); g.restore(); }
  const us = C.slap(t, P.us, .16); if (us.on) signpost(g, sx + 115, sy + 90, 'AMERIKA', 1, us.sc, us.h);
  const eu = C.slap(t, P.eu, .16); if (eu.on) signpost(g, sx - 195, sy + 90, 'EROPA', -1, eu.sc, eu.h);
  g.restore();
}
function krisbowExtras(g, t) {
  const B = K.kb, S = SPOT.KRISBOW; if (t < B.tag - .2) return;
  const s = C.slap(t, B.tag, .18); if (!s.on) return; const fo = 1 - prog(t, K.jc.cam + .3, K.jc.cam + .6, ease.in); if (fo <= 0) return;
  const parts = [['KRIS', t >= B.kris], ['NANDI ', 0], ['WI', 0], ['BOW', t >= B.bow], ['O', 0]];
  const hl = Math.min(clamp((t - B.kris) / .25) + (t >= B.bow ? 0 : 0), 1);
  acro(g, S[0] - 45, S[1] + 205, parts, 40, { sc: s.sc * fo, h: s.h, rot: .02, hl: 1 });
  const j = C.slap(t, B.join, .16);
  if (false && j.on && t < K.jc.cam + .6) { g.save(); g.translate(S[0] - 30, S[1] + 340); g.scale(j.sc, j.sc); g.rotate(-.04);
    C.stampMark(g, 0, 0, 'KRIS + BOW', 1, 0, 44); g.restore(); }
}
// island names in light tracked print, so a gap of sea never reads as a hole in the map
const REGION = [['SUMATERA', 101.2, .2, 44], ['KALIMANTAN', 113.6, -.6, 44], ['SULAWESI', 120.2, -2.4, 44],];
function regionLabels(g) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [n, lo, la, sz] of REGION) { const [x, y] = MAP1.proj(lo, la); g.font = `400 ${sz}px ${C.F.print}`; g.letterSpacing = Math.round(sz * .35) + 'px';
    g.fillStyle = 'rgba(251,246,232,.82)'; g.fillText(n, x, y); }
  g.restore();
}
function cityLabels(g, t) {
  const rec = K.end.cam + .3;
  const L = (k, t0, t1, o, t2 = 99) => { if (t < t0) return; const on = t < t1 || t >= rec || t >= t2;
    C.place(g, MAP1, ...CITY[k], on ? k : '', on ? { size: 34, ls: 5, bg: true, align: 'center', dx: 0, ...o } : { bg: false }); };
  L('garut', K.sq.land - .05, K.hb.pop + .2, { dy: 44 });
  L('jakarta', K.hb.land - .05, K.bm.whip0 + .5, { dy: 48, dx: 85 }, K.jc.yank1 - .05);
  L('bitung', K.bm.acro[0], K.pg.whip0 + .5, { dy: 46, dx: 40 });
  L('manado', K.bm.acro[1], K.pg.whip0 + .5, { dy: -44, dx: -95 });
  L('sidoarjo', K.pg.land - .05, K.pg.us - .1, { dy: 44, dx: 10 });
  L('singkawang', K.jc.land - .05, K.jc.yank0 + .4, { dy: 46, dx: 50 });
  L('tangerang', K.jc.yank1 - .05, 99, { dy: 48, dx: -12, align: 'right' });
  // 'Dua kota di Sulawesi Utara': region name printed in ink
  const su = C.slap(t, K.bm.sul, .16);
  if (su.on) { const [x, y] = MAP1.proj(123.4, .35); g.save(); g.translate(x, y); g.scale(su.sc, su.sc); g.rotate(-.12); g.font = `700 40px ${C.F.print}`; g.letterSpacing = '8px'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(244,236,214,.9)'; const w = g.measureText('SULAWESI UTARA').width; g.fillRect(-w / 2 - 14, -30, w + 22, 60); g.fillStyle = PAL.ink; g.fillText('SULAWESI UTARA', 0, 2); g.restore(); }
}
function threads(g, t) {
  const pinT = (n) => PLAN[n].land;
  const S = SPOT;
  threadTo(g, t, pinT('SILVERQUEEN'), XY.garut[0], XY.garut[1], S.SILVERQUEEN[0], S.SILVERQUEEN[1] - 50);
  threadTo(g, t, pinT('BIMOLI'), XY.bitung[0], XY.bitung[1], S.BIMOLI[0], S.BIMOLI[1] + 50);
  threadTo(g, t, pinT('BIMOLI') + .1, XY.manado[0], XY.manado[1], S.BIMOLI[0], S.BIMOLI[1] + 50);
  threadTo(g, t, pinT('POLYGON'), XY.sidoarjo[0], XY.sidoarjo[1], S.POLYGON[0], S.POLYGON[1] + 50);
  if (t >= K.jc.land && t < K.jc.yank0) threadTo(g, t, K.jc.land, XY.singkawang[0], XY.singkawang[1], S.JCO1[0], S.JCO1[1] + 50);
  if (t >= K.jc.yank1) threadTo(g, t, K.jc.yank1, XY.tangerang[0], XY.tangerang[1], S.JCO2[0], S.JCO2[1] + 50);
}
function yearHB(g, t) {
  const H0 = K.hb; if (t > K.bm.whip0 + .8) return; const s = C.slap(t, H0.year); if (!s.on) return;
  C.yearTag(g, SPOT.HOKBEN[0] + 265, SPOT.HOKBEN[1] - 105, '1985', s.sc, s.h);
}
function ending(g, t) {
  const q = C.slap(t, K.end.card, .2); if (!q.on) return;
  const cx = W / 2, cy = 1030;
  g.save(); g.translate(cx, cy); g.rotate(-.04); g.scale(1.15, 1.15);
  const hit = t >= K.end.bawah ? C.eOut5((t - K.end.bawah) / .18) : 1;
  C.slip(g, 0, 0, 'DIKIRA IMPOR: ______', { size: 64, sc: q.sc * (1 + .15 * (1 - hit)), h: Math.max(q.h, .4 * (1 - hit)), logo: false });
  const u = prog(t, K.end.komen, K.end.bawah + .25, ease.lin);
  if (u > 0) { g.save(); g.strokeStyle = PAL.red; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= 52 * u; i++) { const xx = 176 + i * 4.6, yy = -6 + Math.sin(i * 1.3) * 16 * (1 - i / 66); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }
  g.restore();
}

// ---------------- frame ----------------
function drawWorld(g, t) {
  C.drawMap(g, MAP1, P1, { gap: 9 });
  C.compass(g, 2950, 2150, .8);
  g.save(); C.clipRect(g, P1);
  C.landPatch(g, IDN, [], PAL.jak, { h: 0, dilate: 22 });
  if (t < K.end.cam + .3) regionLabels(g);
  threads(g, t);
  jcoRoute(g, t);
  if (t < T('dulu') + .3) cityLabels(g, t);   // under the end wash the names would only be faint clutter
  // J.CO's first outlet in Tangerang
  const sp = C.slap(t, K.jc.shop, .2); if (sp.on) shop(g, SPOT.JCO2[0], SPOT.JCO2[1] + 262, .55 * sp.sc, sp.h, t);
  bimoliExtras(g, t);
  polygonExtras(g, t);
  hokbenPinned(g, t);
  yearHB(g, t);
  drawJakarta(g, t);
  const order = BR.map((n, i) => [n, i, cardState(n, t).stage]);
  order.filter(o => o[2] === 'deck').reverse().forEach(([n, i]) => drawBrand(g, t, n, i));
  order.filter(o => o[2] !== 'deck').forEach(([n, i]) => drawBrand(g, t, n, i));
  krisbowExtras(g, t);
  qmarks(g, t, K.sq.lift + .1, K.sq.fly0, 1070, 1070, 1.0, 1);
  mystery(g, t);
  jcoCard(g, t);
  hookStamp(g, t);
  g.restore();
}
function draw(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);
  const c = camera(t);
  g.save(); g.translate(540, CAP_Y); g.scale(SAFE_K, SAFE_K); g.translate(-540, -1650);   // fit the old frame into the IG safe area
  g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  C.table(g); C.page(g, PAGE);
  drawWorld(g, t);
  C.panelFrame(g, P1);
  C.paperGrain(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, .55);
  g.restore();
}
let CHUNKS = [];
// Instagram Reels safe area: top 220, bottom 450, right 35 (+100 px button column low right). Captions sit at CAP_Y.
const SAFE_K = .85, CAP_Y = 1385;   // world: y' = CAP_Y + (y - 1650) * SAFE_K, so the old caption line lands on the new one
function overlay(g, t) {
  t = Math.min(t, K.end.cut - 1 / 30);
  let cur = null; for (let i = 0; i < CHUNKS.length; i++) { const c = CHUNKS[i], s = c[0].s - .05, e = (CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - .05, c.at(-1).e + .9) : c.at(-1).e + .9); if (t >= s && t < e) { cur = c; break; } }
  // J.CO is never captioned: 'nyamar?' stands alone, then the logo alone carries the reveal
  if (cur && t >= T('jco') - .05 && t < T('kedengerannya') - .05) cur = null;
  // end: wash the map back so the recap, the blank card and the arrow carry the last 2.5 s
  const wa = .94 * C.eOut5(clamp((t - T('dulu') + .05) / .35)); if (wa > 0) { g.fillStyle = `rgba(244,236,214,${wa})`; g.fillRect(0, 0, W, H); }
  if (cur) C.captionBox(g, cur, t, W, CAP_Y, { size: 58 });
  if (t < K.hook.gather + .5) { const p3 = C.slap(t, 0, .2), fa = 1 - clamp((t - K.hook.gather - .2) / .3); if (p3.on) { g.save(); g.globalAlpha = fa; g.save(); g.translate(925, 272); g.rotate(.04); g.scale(p3.sc, p3.sc); g.fillStyle = 'rgba(30,18,8,.22)'; g.fillRect(-98 + 8, -34 + 9, 196, 68); g.fillStyle = PAL.cap; g.fillRect(-98, -34, 196, 68); g.restore(); C.stampMark(g, 925, 272, 'PART 3', 1, .04, 32 * p3.sc); g.restore(); } }
  // recap: all six cards under the reframe stamp, so 'semua' is proven on screen
  const RC = [...BR, MYST], pb = C.slap(t, T('dulu') + .06, .16);
  if (pb.on) { g.save(); g.translate(W / 2, 622); g.scale(pb.sc, pb.sc); g.rotate(.015); g.fillStyle = 'rgba(30,18,8,.22)'; g.fillRect(-490 + 12, -200 + 14, 980, 400);
    g.fillStyle = PAL.cap; g.fillRect(-490, -200, 980, 400); g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(-475, -185, 950, 370); g.restore(); }
  RC.forEach((n, i) => { const s = C.slap(t, T('dulu') + .12 + i * .06, .14); if (!s.on) return;
    const cx = [215, 540, 865][i % 3], cy = [515, 690][i / 3 | 0];
    card(g, cx, cy, n, 0, { size: 44, sc: s.sc, h: s.h, rot: [-.04, .03, -.02, .02, -.03, .04][i], pin: false });
    g.save(); g.globalAlpha = s.land ? 1 : 0; g.font = `700 33px ${C.F.print}`; g.letterSpacing = '1px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.ink;
    const lb = ['GARUT', 'JAKARTA', 'BITUNG · MANADO', 'SIDOARJO', 'JAKARTA', 'TANGERANG'][i], lw = g.measureText(lb).width; if (lw > 290) { g.translate(cx, 0); g.scale(290 / lw, 1); g.translate(-cx, 0); }
    g.fillText(lb, cx, cy + 80); g.restore(); });
  ending(g, t);
  const lh = C.slap(t, T('dulu'), .18);
  if (lh.on) { g.save(); g.translate(W / 2, 330); g.scale(lh.sc, lh.sc); g.rotate(-.04); g.fillStyle = 'rgba(30,18,8,.25)'; g.fillRect(-470 + 14, -66 + 16, 940, 132);
    g.fillStyle = PAL.cap; g.fillRect(-470, -66, 940, 132); g.rotate(.04 - .05); C.stampMark(g, 0, 0, 'SEMUA MULAI DI INDONESIA', 1, 0, 52); g.restore(); }
  const ar = C.slap(t, K.end.bawah, .14);
  if (ar.on) { const bob = 16 * Math.abs(Math.sin(C.step(t) * 7)); g.save(); g.translate(W / 2, 1205 + bob); g.scale(1.25 * ar.sc, 1.25 * ar.sc); g.fillStyle = PAL.red; g.strokeStyle = PAL.ink; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-22, -70); g.lineTo(22, -70); g.lineTo(22, 10); g.lineTo(55, 10); g.lineTo(0, 75); g.lineTo(-55, 10); g.lineTo(-22, 10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, 'rgba(40,20,8,.32)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

startToon({
  blurSamples: 1, shutter: .5,
  build: async () => {
    await C.loadFonts(BASE); C.initPaper();
    const D = await (await fetch(BASE + 'data/indo.json')).json();
    MAP1 = C.makeMap([...D.idn, ...D.foreign], M1); IDN = C.makeMap(D.idn, M1).land;
    for (const k in CITY) XY[k] = MAP1.proj(...CITY[k]);
    SPOT = {
      SILVERQUEEN: [XY.garut[0] + 330, XY.garut[1] + 140],
      HOKBEN: [XY.jakarta[0] + 135, XY.jakarta[1] - 490],
      BIMOLI: [XY.bitung[0] - 20, XY.bitung[1] - 330],
      POLYGON: [XY.sidoarjo[0] + 40, XY.sidoarjo[1] - 300],
      KRISBOW: [DECK[0] + 60, DECK[1] - 330],
      JCO1: [XY.singkawang[0] - 250, XY.singkawang[1] - 70],
      JCO2: [XY.tangerang[0] - 60, XY.tangerang[1] - 290],
    };
    timing(); PLAN = plans();
    await C.loadLogos(BASE, LOGO_FILES);
    MC = document.createElement('canvas').getContext('2d');
    CHUNKS = C.chunkWords(window.WORDS_DATA.words.filter(w => w.w !== 'J.CO.'), 22, []);
  },
  draw, overlay,
});
