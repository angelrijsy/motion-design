// Jakarta Ngaku-ngaku: comic-history paper reel. Every beat is anchored to a spoken word with T()/E().
import { W, H, clamp, lerp, ease, prog, hash, spring, wobble, T, E, track, duration, startToon } from '../../vendor/toon.js';
import * as C from './comic.js';
const { PAL } = C;
const BASE = new URL('./', import.meta.url).href;

// ---------------- world layout (page units) ----------------
const PAGE = { x: 0, y: 0, w: 2000, h: 3600 };
const P1 = { x: 80, y: 80, w: 1840, h: 1420 };     // Java: the turf war
const P2 = { x: 80, y: 1570, w: 1840, h: 540 };    // score
const P3 = { x: 80, y: 2180, w: 1840, h: 1340 };   // Pati: the peanut fight
const M1 = { lon0: 105, lat0: -7.3, x0: 130, y0: 900, s: 168, latc: 0, lonA: 104, lonB: 117, latA: -10, latB: -4, grat: 1 };
const M3 = { lon0: 111.04, lat0: -6.75, x0: 1000, y0: 3150, s: 1150, latc: 0, lonA: 110, lonB: 112, latA: -7.4, latB: -6, grat: .25 };
let MAP1, MAP3, JAVA;

const CITY = {
  jakarta: [106.85, -6.2], bandung: [107.61, -6.91], slawi: [109.14, -6.98], klaten: [110.6, -7.71],
  pati: [111.04, -6.75], surabaya: [112.75, -7.26], malang: [112.63, -7.98], bali: [115.2, -8.4],
};
const XY = {};

// ---------------- cast ----------------
const CH = {
  jak: { kind: 'human', coat: PAL.jak, coatD: PAL.jakD, pants: '#2E3B57', hat: 'quiff', glasses: true, tie: PAL.brass, lapel: true },
  slawi: { kind: 'human', coat: PAL.sage, coatD: PAL.sageD, pants: PAL.ink, hat: 'caping', cheek: true },
  malang: { kind: 'human', coat: PAL.brick, coatD: PAL.brickD, pants: '#3B2F28', hat: 'headband', hatCol: PAL.ochre, cheek: true },
  klaten: { kind: 'human', coat: PAL.ochre, coatD: PAL.ochreD, pants: '#3B2F28', hat: 'cap', hatCol: PAL.teal },
  bandung: { kind: 'human', coat: PAL.plum, coatD: '#6B455B', pants: PAL.ink, hat: 'bun', cheek: true },
  surabaya: { kind: 'human', coat: PAL.teal, coatD: PAL.tealD, pants: PAL.ink, hat: 'peci' },
  garuda: { kind: 'peanut', scarf: PAL.red, crest: true },
  kelinci: { kind: 'peanut', ears: true },
};

// ---------------- timing (built once words are loaded) ----------------
let K = {};
function timing() {
  const t = (w, n = 1) => T(w, n), e = (w, n = 1) => E(w, n);
  K = {
    // hook: the patch slams on 'Gacoan', Jakarta shouts on 'rame', the voice contradicts him on 'Bukan dari Jakarta'
    slap: t('gacoan') - .05, punya: t('rame') - .06, pull: t('jakarta', 1),
    malang: { cam: t('lahirnya') - .3, pop: t('lahirnya'), tear: t('malang') - .05, slip: t('malang') + .14, year: t('2016') },
    slawi: { cam: t('teh', 1) - .3, dash: t('botol'), cut0: t('keluarga'), cut1: t('slawi') - .12, pop: t('jualan'), tear: t('slawi'), slip: e('slawi') + .06, year: t('1940') },
    klaten: { cam: t('aerostreet') - .3, pop: t('aerostreet') + .05, tear: t('klaten') - .05, slip: t('klaten') + .14 },
    bandung: { cam: t('eiger') - .25, pop: t('eiger') + .05, tear: t('bandung') - .05, slip: t('bandung') + .14 },
    surabaya: { cam: t('kapal') - .25, pop: t('api'), tear: t('surabaya') - .05, slip: t('surabaya') + .16 },
    jak: { cam: t('jakarta', 2) - .3, slip: t('kopi'), puff: t('kenangan') },
    score: { cam: t('skor') - .35, d0: t('daerah', 1), j0: t('jakarta', 3) },
    drop: { t0: t('bukan', 2), t1: t('kacang', 1) },
    nut: { garuda: t('garuda'), kelinci: t('kelinci', 1), big: t('raksasa'), pin: t('pati'), slip: t('rebutan'), tug: t('katom'), stamp0: t('mahkamah'), stampHit: t('agung') + .05,
      tearK: t('pemenangnya'), win: t('kelinci', 2), proud: t('daftarin'), year: t('2008'), peace: t('damai') },
    etal: { cam: t('jadi') - .35, shop: t('etalase'), pull: t('dapurnya') },
    end: { cam: t('kota') - .3, q: t('nyumbang'), sc: t('brand', 1), cut: e('apa') + .4 },
  };
  K.sciss = K.slawi.cam + .45;
  K.tears = [['malang', K.malang.tear], ['slawi', K.slawi.tear], ['klaten', K.klaten.tear], ['bandung', K.bandung.tear], ['surabaya', K.surabaya.tear]];
}

// ---------------- Jakarta's big patch over Java ----------------
let BIG = null, HOLES = {};
function buildPatch() {
  const R = C.rnd(42), pts = [];
  const x0 = 150, x1 = 1830, y0 = 610, y1 = 1200;
  const side = (ax, ay, bx, by, n) => { for (let i = 0; i < n; i++) { const u = i / n; pts.push([lerp(ax, bx, u) + (R() - .5) * 18, lerp(ay, by, u) + (R() - .5) * 18]); } };
  side(x0, y0, x1, y0, 40); side(x1, y0, x1, y1, 14); side(x1, y1, x0, y1, 40); side(x0, y1, x0, y0, 14);
  const inner = pts.map(([x, y]) => [x + Math.sign(990 - x) * 20, y + Math.sign(905 - y) * 20]);
  BIG = { pts, inner: C.pathOf(inner) };
  for (const [k, sd] of [['slawi', 11], ['malang', 12], ['klaten', 13], ['bandung', 14], ['surabaya', 15]]) {
    const [x, y] = XY[k]; HOLES[k] = C.tornPoly(x, y, 118, 104, sd);
  }
}

// ---------------- camera ----------------
const view = (cx, cy, z, r = 0) => ({ x: cx, y: cy, z, r });
const onCity = (k, z = 1.5, dx = 110) => { const [x, y] = XY[k]; return view(x + dx, y - 190 / z - 40, z); };
function camera(t) {
  const k = K, J = XY.jakarta;
  const wide = view(1000, 880, .6);
  const keys = [
    { t: 0, ...view(J[0] + 120, J[1] - 140, 1.12) },
    { t: k.slap - .05, ...view(J[0] + 110, J[1] - 150, 1.2), e: ease.out },
    { t: k.punya + .45, ...view(J[0] + 150, J[1] - 220, 1.28), e: ease.out },
    { t: k.pull + .45, ...wide, e: ease.inOutExpo },
    { t: k.malang.cam, ...view(1000, 890, .63), e: ease.out },
    { t: k.malang.cam + .45, ...onCity('malang', 1.5), e: ease.inOutExpo },
    { t: k.malang.year + .5, ...onCity('malang', 1.56, 90), e: ease.inOut },
    { t: k.slawi.cam, ...onCity('malang', 1.56, 80), e: ease.inOut },
    { t: k.slawi.cam + .45, ...onCity('slawi', 1.5), e: ease.inOutExpo },
    { t: k.slawi.year + .6, ...onCity('slawi', 1.56, 90), e: ease.inOut },
    { t: k.klaten.cam, ...onCity('slawi', 1.56, 80), e: ease.inOut },
    { t: k.klaten.cam + .4, ...onCity('klaten', 1.5), e: ease.inOutExpo },
    { t: k.bandung.cam, ...onCity('klaten', 1.52, 130), e: ease.inOut },
    { t: k.bandung.cam + .38, ...onCity('bandung', 1.5), e: ease.inOutExpo },
    { t: k.surabaya.cam, ...onCity('bandung', 1.52, 130), e: ease.inOut },
    { t: k.surabaya.cam + .42, ...onCity('surabaya', 1.5, 120), e: ease.inOutExpo },
    { t: k.jak.cam, ...onCity('surabaya', 1.5, 110), e: ease.inOut },
    { t: k.jak.cam + .5, ...onCity('jakarta', 1.38, 60), e: ease.inOutExpo },
    { t: k.jak.puff + .5, ...onCity('jakarta', 1.46, 60), e: ease.out },
    { t: k.score.cam, ...onCity('jakarta', 1.46, 60), e: ease.inOut },
    { t: k.score.cam + .45, ...view(1000, 1850, .62), e: ease.inOutExpo },
    { t: k.drop.t0, ...view(1000, 1860, .64), e: ease.out },
    { t: k.drop.t1, ...view(1000, 2990, 1.12), e: ease.inOutExpo },
    { t: k.nut.big, ...view(1000, 2970, 1.2), e: ease.out },
    { t: k.nut.stamp0, ...view(980, 2950, 1.22), e: ease.inOut },
    { t: k.nut.peace + .8, ...view(1000, 2970, 1.16), e: ease.inOut },
    { t: k.etal.cam, ...view(1000, 2970, 1.16), e: ease.inOut },
    { t: k.etal.cam + .5, ...onCity('jakarta', 1.3, 60), e: ease.inOutExpo },
    { t: k.etal.pull, ...onCity('jakarta', 1.32, 60), e: ease.out },
    { t: k.etal.pull + .6, ...view(1000, 1800, .5), e: ease.inOutExpo },
    { t: k.end.cam, ...view(1000, 1790, .51), e: ease.out },
    { t: k.end.cam + .5, ...view(1500, 760, 1.12), e: ease.inOutExpo },
    { t: k.end.cut + 1, ...view(1540, 770, 1.18), e: ease.out },
  ];
  // whip lean: a small counter-move before each expo whip is inherent in inOutExpo; add roll during whips
  const c = track(keys, t);
  const hits = [[k.slap, 26], [k.slawi.slip, 8], [k.malang.slip, 8], [k.klaten.slip, 7], [k.bandung.slip, 7], [k.surabaya.slip, 7], [k.jak.slip, 9],
    [k.nut.pin, 6], [k.malang.year, 5], [k.nut.stampHit, 30], [k.nut.win, 10], [k.nut.year, 6], [k.etal.shop, 10], [k.end.q, 9], [K.slawi.year, 5]];
  const sh = C.shake(t, hits);
  return { x: c.x + sh.x / c.z, y: c.y + sh.y / c.z, z: c.z, r: (c.r || 0) + sh.r };
}

// ---------------- helpers ----------------
const tp = t => C.step(t);                          // puppet acting on twos
const after = (t, t0) => t >= t0;
function popScale(t, t0) { if (t < t0) return 0; const k = clamp((t - t0) / .22); return 1 + .35 * (1 - C.eOut5(k)); }

// region puppet acting
function regionPuppet(g, t, key, ch) {
  const R = K[key], [x, y] = XY[key];
  const a = tp(t); if (a < R.pop) return;
  const life = R.tear + 1.6; if (a > life + .25) return;
  const exitK = clamp((a - life) / .25), sc = popScale(a, R.pop) * (1 - .9 * exitK * exitK);
  if (sc <= .02) return;
  const reach = prog(a, R.pop + .1, R.tear - .08, ease.out), yank = prog(a, R.tear - .06, R.tear + .1, ease.out);
  const st = { x: x + 200, y: y + 40, s: .58 * sc, f: -1, expr: a < R.tear ? 'determined' : 'happy', hop: a > R.tear + .15 ? Math.abs(Math.sin((a - R.tear) * 9)) * 26 * clamp(1 - (a - R.tear - .15) / 1.2) : 0,
    lean: -.12 * yank + .04 * reach, legF: -.12, legB: .1 };
  // reach for the flap edge, then yank up/back
  const fx = 250 + 70 * yank, fy = -170 - 250 * yank; // local (facing flipped): reach to the flap edge, yank up/back
  st.tgtF = [lerp(90, fx, reach), lerp(-230, fy, reach)];
  st.armB = [-.4 - .6 * yank, -.2];
  C.puppet(g, ch, st);
}
function flap(g, t, key) {
  const R = K[key], d = t - R.tear; if (d < 0 || d > .75) return;
  const pts = HOLES[key], [cx, cy] = XY[key];
  const lift = C.eOut5(d / .12), fly = clamp((d - .1) / .65), f2 = fly * fly;
  g.save(); g.translate(cx - 900 * f2, cy - 200 * lift - 420 * fly + 600 * f2); g.rotate(-.3 * lift - 4 * f2); g.scale(1 + .15 * lift, 1 + .15 * lift); g.translate(-cx, -cy);
  C.patch(g, pts, PAL.jak, { h: .6 + .4 * lift, dash: false, fib: pts, fibSeed: 7 });
  g.restore();
}

// year tag pasted top-left of the city shot, peeled off when the camera leaves
function yearAt(g, t, city, yr, t0, tOut) {
  if (t < t0 - .2 || t > tOut + .3) return; const [x, y] = XY[city], s = C.slap(t, t0), off = prog(t, tOut - .05, tOut + .3, ease.in);
  if (s.on) C.yearTag(g, x - 110 - 300 * off, y - 500 - 500 * off, yr, s.sc * (1 + .3 * off), Math.max(s.h, off));
}
// brand slip with slap
function brand(g, t, t0, x, y, txt, rot = -.04, size = 40) {
  const s = C.slap(t, t0); if (!s.on) return;
  C.slip(g, x, y, txt, { size, sc: s.sc, h: s.h, rot });
}

// ---------------- draw: P1 Java ----------------
function drawP1(g, t) {
  C.drawMap(g, MAP1, P1, { gap: 9 });
  C.compass(g, 1760, 300, .9); C.scaleBar(g, 1560, 1400, 0.9 * 168);
  // places visible once revealed
  const shown = k => k === 'jakarta' || (K[k] && t >= K[k].tear);
  g.save(); C.clipRect(g, P1);
  // Jakarta's big patch, holes torn as the story goes
  const hAir = t < K.slap - .2 ? 1 : 1 - C.eOut5(prog(t, K.slap - .2, K.slap, ease.lin)), sl = { h: hAir, sc: 1 + .14 * hAir, land: t >= K.slap };
  {
    const holes = K.tears.filter(([, tt]) => t >= tt).map(([k]) => HOLES[k]);
    g.save(); const c = [990, 880 - 160 * hAir]; g.translate(c[0], c[1]); g.scale(sl.sc, sl.sc); g.rotate(-.03 * hAir); g.translate(-990, -880);
    C.landPatch(g, JAVA, holes, PAL.jak, { h: sl.h, dilate: 26, label: L => { if (!sl.land) return; L.save(); L.font = `700 40px ${C.F.print}`; L.letterSpacing = '16px'; L.fillStyle = 'rgba(251,246,232,.6)'; L.textAlign = 'center'; L.translate(1000, 980); L.rotate(.06); L.fillText('MILIK JAKARTA', 0, 0); L.restore(); } });
    g.restore();
  }
  for (const k of ['jakarta', 'bandung', 'slawi', 'klaten', 'surabaya', 'malang']) if (shown(k)) {
    const [lo, la] = CITY[k]; const below = k === 'malang' || k === 'klaten';
    if (k !== 'jakarta' || !sl.land) C.place(g, MAP1, lo, la, k, { dy: below ? 34 : -30, dx: -10, size: 28, align: 'left' });
  }
  // dashed cut line + scissors around Slawi
  const S = K.slawi, [sx, sy] = XY.slawi;
  if (t >= S.dash && t < S.tear + .05) {
    const pts = HOLES.slawi, n = pts.length, cutK = prog(t, S.cut0, S.cut1, ease.inOut);
    const pr = prog(t, S.dash, S.dash + .3, ease.out);
    g.save(); g.setLineDash([16, 12]); g.lineDashOffset = -t * 40; g.lineWidth = 5; g.strokeStyle = PAL.white; g.beginPath();
    for (let i = 0; i <= Math.ceil(n * pr); i++) { const [x, y] = pts[i % n]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.setLineDash([]); g.lineWidth = 6; g.strokeStyle = PAL.ink; g.beginPath();
    for (let i = 0; i <= Math.floor(n * cutK); i++) { const [x, y] = pts[i % n]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
  }
  // brand slips (after each tear)
  brand(g, t, S.slip, sx + 10, sy - 6, 'TEH BOTOL', -.05);
  yearAt(g, t, 'slawi', '1940', S.year, K.klaten.cam);
  yearAt(g, t, 'malang', '2016', K.malang.year, K.slawi.cam);
  brand(g, t, K.malang.slip, XY.malang[0] + 20, XY.malang[1] + 34, 'MIE GACOAN', .04);
  brand(g, t, K.klaten.slip, XY.klaten[0], XY.klaten[1] + 10, 'AEROSTREET', -.03);
  brand(g, t, K.bandung.slip, XY.bandung[0] + 10, XY.bandung[1] + 4, 'EIGER', .05);
  brand(g, t, K.surabaya.slip, XY.surabaya[0] + 40, XY.surabaya[1] - 60, 'KAPAL API', -.04);
  brand(g, t, K.jak.slip, XY.jakarta[0] + 250, XY.jakarta[1] + 60, 'KOPI KENANGAN', .03, 34);
  // flaps flung toward Jakarta
  for (const [k] of K.tears) flap(g, t, k);
  // region puppets
  regionPuppet(g, t, 'slawi', CH.slawi); regionPuppet(g, t, 'malang', CH.malang); regionPuppet(g, t, 'klaten', CH.klaten);
  regionPuppet(g, t, 'bandung', CH.bandung); regionPuppet(g, t, 'surabaya', CH.surabaya);
  // scissors
  drawScissors(g, t);
  // Jakarta himself
  drawJakarta(g, t);
  // the "?" patch for the viewer's city (ending)
  const q = C.slap(t, K.end.q, .24);
  if (q.on) { const [bx, by] = XY.bali; g.save(); g.translate(bx - 80, by - 150); g.scale(q.sc, q.sc); g.rotate(-.06);
    const pts = C.tornPoly(0, 0, 150, 120, 77, 40, .1); C.patch(g, pts, PAL.cap, { h: q.h });
    g.save(); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = PAL.ink; g.beginPath(); g.ellipse(0, 0, 112, 86, 0, 0, 7); g.stroke(); g.restore();
    g.font = `140px ${C.F.shout}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAL.red; g.fillText('?', 0, 10); g.restore();
    const sd = C.slap(t, K.end.sc, .22); if (sd.on) C.scissors(g, bx - 170, by - 330, .6, .35 + .3 * Math.abs(Math.sin((t - K.end.sc) * 9)), 1.05 * sd.sc); }
  g.restore();
}
function drawScissors(g, t) {
  const S = K.slawi, [sx, sy] = XY.slawi, pts = HOLES.slawi, n = pts.length;
  if (t < K.sciss - .25 || t > S.tear + .5) return;
  let x, y, ang, open, s = 1.15;
  const drop = C.slap(t, K.sciss, .25);
  if (t < S.cut0) { x = sx + 160; y = sy - 120; ang = -.5; open = .5 + .2 * Math.sin(t * 6); s *= drop.sc || 1; }
  else { const u = prog(t, S.cut0, S.cut1, ease.inOut), i = Math.floor(u * (n - 1)), [px, py] = pts[i], [qx, qy] = pts[(i + 1) % n];
    x = px; y = py; ang = Math.atan2(qy - py, qx - px) + Math.PI; open = .25 + .35 * Math.abs(Math.sin(t * 22)); }
  const leave = prog(t, S.tear, S.tear + .5, ease.in);
  C.scissors(g, x + 300 * leave, y - 500 * leave, ang, open, s);
}

function drawJakarta(g, t) {
  const a = tp(t), [x, y] = XY.jakarta;
  // hook: arms up holding the patch, slam down on the slap, then shout PUNYA GUE
  const down = prog(a, K.slap - .16, K.slap, ease.in), shout = a >= K.punya && a < K.pull + .6;
  let st = { x: x - 10, y: y + 26, s: .62, f: 1, expr: 'smug', tag: true, legF: -.08, legB: .1 };
  st.tgtF = [lerp(80, 170, down), lerp(-640, -300, down)]; st.tgtB = [lerp(-80, -150, down), lerp(-640, -300, down)];
  st.lean = .06 * down - .04 * (1 - down);
  if (a > K.slap) { st.tgtF = [96, -232]; st.tgtB = [-96, -232]; st.lean = .02; }
  if (shout) { st.expr = 'shout'; st.mouth = .5 + .5 * Math.abs(Math.sin(a * 14)); st.tgtF = [250, -600]; st.tgtB = undefined; st.armB = [.25, .1]; st.lean = -.06; }
  // later: annoyed while his patch is torn, smug again for Kopi Kenangan, chest puff
  if (a > K.pull + .6 && a < K.jak.cam + .3) { st.expr = 'shock'; st.tgtF = [150, -560]; st.tgtB = [-150, -560]; }
  if (a >= K.jak.cam + .3) { st.expr = 'smug'; const pf = a >= K.jak.puff ? spring(a, K.jak.puff, 1.6, 6) : 0;
    st.s = .62 * (1 + .08 * pf); st.lean = -.1 * pf; st.tgtF = a < K.jak.slip ? [200, -150] : [150, -420]; st.tgtB = [-110, -300]; st.armB = undefined;
    if (a >= K.jak.slip && a < K.jak.puff) { st.expr = 'happy'; } }
  if (a >= K.etal.cam + .2) { st.expr = 'smug'; st.s = .62; st.lean = 0; st.tgtF = [96, -232]; st.tgtB = [-96, -232]; }
  const pop = a >= K.punya && a < K.punya + .08 ? 1.08 : 1; st.pop = pop;
  // pile of torn blue scraps that keep hitting his feet
  const nT = K.tears.filter(([, tt]) => a > tt + .7).length;
  for (let i = 0; i < nT; i++) { const R = C.rnd(i + 30); g.save(); g.translate(x - 120 + i * 28, y + 40 - i * 6); g.rotate((R() - .5) * 1.2);
    C.patch(g, C.tornPoly(0, 0, 46, 34, 60 + i, 22, .2), PAL.jak, { dash: false }); g.restore(); }
  // the patch held overhead before the slap (in the air: oversize + big shadow is drawn by the big patch itself)
  C.puppet(g, CH.jak, st);
  if (shout) C.bubble(g, x + 300, y - 560, 'PUNYA GUE!', [x + 70, y - 330], { shout: true, size: 70, sc: C.slap(a, K.punya, .12).sc || 1 });
  if (a >= K.jak.slip && a < K.jak.puff + 1.0) C.bubble(g, x + 270, y - 500, 'SATU!', [x + 80, y - 360], { shout: true, size: 64, seed: 9, sc: C.slap(a, K.jak.slip, .12).sc || 1 });
  // shop window ("etalase") slapped around him
  const sw = C.slap(a, K.etal.shop, .2);
  if (sw.on) { g.save(); g.translate(x + 10, y - 230); g.scale(sw.sc, sw.sc);
    const fr = new Path2D(); fr.rect(-230, -290, 460, 520); fr.rect(-200, -230, 400, 440);
    if (sw.h > .01) { g.save(); g.translate(30, 40); g.fillStyle = 'rgba(30,18,8,.2)'; g.fill(fr, 'evenodd'); g.restore(); }
    C.sheet(g, fr, '#8C6A44', { rule: 'evenodd', sh: 4, rim: 8 });
    for (let i = 0; i < 8; i++) { const p = new Path2D(); p.moveTo(-250 + i * 62.5, -290); p.lineTo(-250 + (i + 1) * 62.5, -290); p.lineTo(-250 + (i + 1) * 62.5, -220); p.arc(-250 + (i + .5) * 62.5, -220, 31.25, 0, Math.PI); p.closePath();
      C.sheet(g, p, i % 2 ? PAL.cap : PAL.jak, { sh: 2, edge: 5 }); }
    g.save(); g.globalAlpha = .18; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-200, -120); g.lineTo(-80, -230); g.lineTo(-40, -230); g.lineTo(-200, -60); g.fill(); g.restore();
    g.restore(); }
}

// ---------------- draw: P2 score ----------------
function drawP2(g, t) {
  const S = K.score; g.save(); C.clipRect(g, P2);
  g.fillStyle = PAL.page; g.fillRect(P2.x, P2.y, P2.w, P2.h);
  g.strokeStyle = 'rgba(79,114,172,.22)'; g.lineWidth = 2; for (let y = P2.y + 60; y < P2.y + P2.h; y += 56) { g.beginPath(); g.moveTo(P2.x, y); g.lineTo(P2.x + P2.w, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,70,58,.35)'; g.beginPath(); g.moveTo(1000, P2.y); g.lineTo(1000, P2.y + P2.h); g.stroke();
  // count: regions tick up on their tears, Pati adds two (in red) when the peanuts appear; Jakarta gets one
  const dN = K.tears.filter(([, tt]) => t >= tt).length + (t >= K.nut.pin ? 2 : 0), jN = t >= K.jak.slip ? 1 : 0;
  const lab = C.slap(t, S.cam + .25);
  if (lab.on || t < S.cam) {
    C.slip(g, 540, 1680, 'DAERAH', { size: 74, sc: lab.sc || 1, h: lab.h || 0, rot: -.03 });
    C.slip(g, 1460, 1680, 'JAKARTA', { size: 74, sc: lab.sc || 1, h: lab.h || 0, rot: .03, fill: PAL.jakL });
  }
  const num = (cx, n, tLast, col) => { const k = C.eOut5((t - tLast) / .12), sc = 1 + .5 * (1 - clamp(k));
    g.save(); g.translate(cx, 1900); g.scale(sc, sc); g.font = `700 230px ${C.F.print}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(String(n), 0, 0); g.restore(); };
  const lastD = [...K.tears.map(([, tt]) => tt), K.nut.pin].filter(x => t >= x).pop() ?? -9;
  if (t >= S.cam) { num(540, dN, Math.max(lastD, S.cam + .3), dN > 5 ? PAL.red : PAL.ink); num(1460, jN, Math.max(K.jak.slip, S.cam + .4), PAL.jakD); }
  g.restore();
}

// ---------------- draw: P3 Pati ----------------
function drawP3(g, t) {
  const N = K.nut, a = tp(t);
  C.drawMap(g, MAP3, P3, { gap: 16, rim: 60 });
  g.save(); C.clipRect(g, P3);
  const [px, py] = MAP3.proj(...CITY.pati);
  C.place(g, MAP3, 111.04, -6.75, '', { dot: 10 });
  C.scaleBar(g, 1560, 3440, 0.9 * 1150 / 10 * 1);
  // pin PATI drops
  const pn = C.slap(a, N.pin, .2); if (pn.on) { C.slip(g, px, py - 620, 'PATI', { size: 64, sc: pn.sc, h: pn.h, rot: .02 }); }
  // the KATOM slip between them
  const tug = a >= N.tug, torn = a >= N.tearK;
  const sx = px, sy = py - 300;
  const tremble = tug && !torn ? Math.sin(a * 40) * 6 : 0, stretch = tug && !torn ? prog(a, N.tug, N.stamp0, ease.out) : 0;
  const slipOn = C.slap(a, N.slip, .18);
  if (slipOn.on && !torn) C.slip(g, sx + tremble, sy, 'KATOM', { size: 70 + 6 * stretch, sc: (slipOn.sc || 1) * (1 + .12 * stretch), h: slipOn.h, rot: -.02, pin: false });
  if (torn) { // two halves: Kelinci keeps the big one
    const k = C.eOut5((a - N.tearK) / .2);
    g.save(); g.beginPath(); g.rect(sx - 400, sy - 200, 360 - 20 * k, 400); g.clip(); C.slip(g, sx - 60 * k, sy + 40 * k, 'KATOM', { size: 76, rot: -.02 - .5 * k, pin: false }); g.restore();
    g.save(); g.beginPath(); g.rect(sx - 40, sy - 200, 500, 400); g.clip(); C.slip(g, sx + 40 * k, sy - 10 * k, 'KATOM', { size: 76, rot: -.02 + .06 * k, pin: false }); g.restore();
    if (a >= N.win) C.stampMark(g, sx - 10, sy + 175, 'SAH: DUA KELINCI', clamp((a - N.win) / .05), -.06, 38);
  }
  // stamp crashes in (3x oversize, ~4 frames)
  if (a >= N.stamp0 - .1 && a < N.win + .6) {
    const h = a < N.stampHit ? 1 - C.eOut5(prog(a, N.stamp0 - .1, N.stampHit)) : prog(a, N.win + .15, N.win + .5, ease.in);
    const sc = a < N.stampHit ? 1 + 2 * (1 - prog(a, N.stamp0 - .1, N.stampHit)) : 1;
    C.stamp(g, sx + 90, sy + 160, h, sc * .9);
  }
  C.inkBurst(g, sx + 90, sy + 120, a, N.stampHit, 170, 16, 5);
  C.scraps(g, sx, sy, a, N.tearK, 12, [PAL.cap, PAL.capD, PAL.edge], 9);
  // 'ricuh': a fight cloud over Pati that clears to reveal the two peanuts
  C.fightCloud(g, px, py - 280, a, K.drop.t1 + .15, N.garuda - .12, 1.3);
  // peanuts
  const gr = popScale(a, N.garuda), kl = popScale(a, N.kelinci), big = a >= N.big ? 1 + .12 * C.eOut5((a - N.big) / .25) : 1;
  const tugK = tug && !torn ? 1 : 0, lose = a >= N.win ? C.eOut5((a - N.win) / .3) : 0, peace = a >= N.peace ? C.eOut5((a - N.peace) / .3) : 0;
  if (gr) { const st = { x: px - 235 - 30 * tugK - 25 * lose + 70 * peace, y: py + 20, s: .9 * gr * big, f: 1, expr: lose && !peace ? 'shock' : peace ? 'happy' : tug ? 'angry' : 'determined',
      lean: -.16 * tugK - .3 * lose * (1 - peace) + .02 * peace, crestKick: lose * (1 - peace) * -.8, legF: -.1 - .1 * tugK, legB: .12 };
    st.tgtF = tug && !torn ? [160 + 30 * stretch, -360] : peace ? [230, -330] : [110, -270]; st.armB = [-.3, -.1]; C.puppet(g, CH.garuda, st); }
  if (kl) { const st = { x: px + 235 + 30 * tugK - 70 * peace, y: py + 20, s: .9 * kl * big, f: -1, expr: lose && !peace ? 'happy' : peace ? 'happy' : tug ? 'angry' : 'determined',
      lean: -.16 * tugK + .05 * lose, earFlop: tug ? Math.sin(a * 30) * .08 : 0, legF: -.1 - .1 * tugK, legB: .12, hop: a >= N.proud && a < N.year ? Math.abs(Math.sin((a - N.proud) * 10)) * 30 : 0 };
    st.tgtF = tug && !torn ? [160 + 30 * stretch, -360] : peace ? [230, -330] : lose ? [250, -520] : [110, -270]; st.armB = [-.3, -.1]; C.puppet(g, CH.kelinci, st); }
  // year tag 2008 + handshake glint
  const y8 = C.slap(a, N.year); if (y8.on) C.yearTag(g, px - 300, py - 760, '2008', y8.sc, y8.h);
  if (a >= N.peace) { const k = C.eOut5((a - N.peace) / .3); g.save(); g.globalAlpha = 1 - k * .6; g.strokeStyle = PAL.brass; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28, r1 = 60 + 40 * k, r2 = r1 + 40; g.beginPath(); g.moveTo(px + Math.cos(an) * r1, py - 300 + Math.sin(an) * r1); g.lineTo(px + Math.cos(an) * r2, py - 300 + Math.sin(an) * r2); g.stroke(); } g.restore(); }
  g.restore();
}

// ---------------- frame ----------------
function draw(g, t) {
  if (t > K.end.cut) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  const c = camera(t);
  g.save(); g.translate(W / 2, H / 2); g.rotate(c.r); g.scale(c.z, c.z); g.translate(-c.x, -c.y);
  C.table(g); C.page(g, PAGE);
  drawP2(g, t); drawP3(g, t); drawP1(g, t);
  C.panelFrame(g, P1); C.panelFrame(g, P2); C.panelFrame(g, P3, 0);
  C.paperGrain(g, PAGE.x, PAGE.y, PAGE.w, PAGE.h, .55);
  g.restore();
}
let CHUNKS = [];
function overlay(g, t) {
  if (t > K.end.cut) return;
  // caption box: current chunk
  let cur = null; for (let i = 0; i < CHUNKS.length; i++) { const c = CHUNKS[i], s = c[0].s - .05, e = (CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - .05, c.at(-1).e + .9) : c.at(-1).e + .9); if (t >= s && t < e) { cur = c; break; } }
  if (cur) C.captionBox(g, cur, t, W, 1650, { size: 60 });
  // warm vignette
  const v = g.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75); v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, 'rgba(40,20,8,.32)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

startToon({
  blurSamples: 3, shutter: .5,
  build: async () => {
    await C.loadFonts(BASE); C.initPaper();
    const D = await (await fetch(BASE + 'data/java.json')).json();
    MAP1 = C.makeMap(D.rings, M1); MAP3 = C.makeMap(D.detail, M3); JAVA = C.makeMap(D.java, M1).land;
    for (const k in CITY) XY[k] = MAP1.proj(...CITY[k]);
    timing(); buildPatch();
    CHUNKS = C.chunkWords(window.WORDS_DATA.words, 22);
  },
  draw, overlay,
});
