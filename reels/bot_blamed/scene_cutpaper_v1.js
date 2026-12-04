// bot_blamed: "This airline blamed its own chatbot". 60s spy-title cut paper in the 8nabler palette.
// One take: the camera descends one tall page. Cyan = the demo world, a torn edge, navy = production.
import { W, H, clamp, lerp, ease, prog, hash, wobble, T, E, startToon } from '../../vendor/toon.js';
import { twos, arrive, leave, kick, impactOn, easeX } from '../../vendor/toon2.js';
import { P, piece, rc, rough, rectP, circP, ellP, rrP, smooth, cutText, textW, paperFinish, bot, man, hand, plane, stamp, scissors, hook } from './cut_v1.js';

const SP = 2400;                 // vertical distance between stations (world px)
const Y = i => i * SP;           // station i occupies world y [Y(i), Y(i)+H]
const NAVY_FROM = 4;             // stations >= 4 sit in the navy production world
const K = {};                    // word times, filled in build()

// ---------------------------------------------------------------- camera ----------------------------------------------------------------
function whipKeys(keys, t0, from, to, lean = 70, dur = .46) {   // lean the other way, inOutExpo whip, settle
  keys.push({ t: t0 - .16, y: Y(from), z: 1.02 }, { t: t0, y: Y(from) - lean, z: 1.0, e: ease.out },
    { t: t0 + dur, y: Y(to) + 14, z: 1.0, e: ease.inOutExpo }, { t: t0 + dur + .3, y: Y(to), z: 1.0, e: ease.out });
}
let CAM = null;
function camKeys() {
  const k = [{ t: -1, y: 0, z: 1.03 }, { t: K.grieving - .2, y: 0, z: 1.0, e: ease.inOut }];
  whipKeys(k, K.jake - .45, 0, 1); k.push({ t: K.fares, y: Y(1), z: 1.05, e: ease.inOut });
  whipKeys(k, K.bot1 - .5, 1, 2); k.push({ t: K.later1 + .2, y: Y(2), z: 1.04, e: ease.inOut });
  whipKeys(k, K.so1 - .4, 2, 3); k.push({ t: K.refused - .5, y: Y(3) + 40, z: 1.02, e: ease.inOut });
  whipKeys(k, K.refused - .44, 3, 4, 50, .42); k.push({ t: K.airlines - .5, y: Y(4), z: 1.04, e: ease.inOut });
  whipKeys(k, K.airlines - .42, 4, 5); k.push({ t: K.pay2 + .4, y: Y(5), z: 1.04, e: ease.inOut });
  whipKeys(k, K.worst - .5, 5, 6); k.push({ t: K.wrong + .1, y: Y(6), z: 1.05, e: ease.inOut });
  whipKeys(k, K.demo - .55, 6, 7); k.push({ t: K.isnt + .2, y: Y(7), z: 1.04, e: ease.inOut });
  whipKeys(k, K.so2 - .45, 7, 8); k.push({ t: K.says + 1, y: Y(8) - 10, z: 1.07, e: ease.inOut });
  return k;
}
function track(keys, t) {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], u = (b.e || ease.inOut)(clamp((t - a.t) / Math.max(1e-6, b.t - a.t)));
  return { y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) };
}
function shakeAt(t) { return kick(t, [[K.refused, 26], [K.didnt, 16], [K.pay2, 12], [K.wrong, 14], [K.blamed, 8]]); }

// ---------------------------------------------------------------- helpers ----------------------------------------------------------------
const on = (t, t0) => t >= t0;
const land = (t, t0, d = .26, from = 2.4) => arrive(t, t0, d, from);
// headline word: arrives from oversize, letters land together (on twos), optional exit
function slam(g, t, t0, str, x, y, size, col, o = {}) {
  const tt = twos(t), A = land(tt, t0, o.d ?? .24, o.from ?? 2.2); if (!A.on) return 0;
  const out = o.t1 != null ? leave(t, o.t1, .22) : 0; if (out >= .999) return 0;
  g.save(); g.translate(x, y - out * 120); g.scale(A.s * (1 - out * .3), A.s * (1 - out * .3)); g.rotate((1 - A.k) * (o.spin ?? -.06) + (o.rot ?? 0));
  const w = cutText(g, str, 0, 0, size, col, { align: o.align ?? 'center', ground: o.ground, seed: o.seed ?? str.length, alpha: A.a * (1 - out), colAt: o.colAt });
  g.restore(); return w;
}
function torn(seed, y0, w, amp) { const pts = []; for (let x = -80; x <= w + 80; x += 18) pts.push([x, y0 + (hash(seed + x * .13) - .5) * amp + Math.sin(x * .011 + seed) * amp * .6]); return pts; }

// ---------------------------------------------------------------- grounds ----------------------------------------------------------------
let TEAR = null;
function grounds(g, camY) {
  g.fillStyle = P.cyan; g.fillRect(-200, camY - 400, W + 400, H + 800);
  const yCut = Y(NAVY_FROM) - (SP - H) / 2;     // the torn boundary between the demo world and production
  if (camY + H + 300 > yCut) {
    const top = TEAR || (TEAR = rough(torn(3, 0, W, 34), 1, 2, 12, false));
    g.save(); g.translate(0, yCut);
    g.beginPath(); g.moveTo(-200, 40000); for (const p of top) g.lineTo(p[0], p[1]); g.lineTo(W + 200, 40000); g.closePath();
    g.save(); g.shadowColor = 'rgba(3,6,20,.45)'; g.shadowBlur = 18; g.shadowOffsetY = -6; g.fillStyle = P.navy; g.fill(); g.restore();
    // the white paper core showing at the tear
    g.beginPath(); for (const [i, p] of top.entries()) i ? g.lineTo(p[0], p[1] + 4) : g.moveTo(p[0], p[1] + 4); g.lineWidth = 7; g.strokeStyle = P.paper2; g.stroke();
    g.restore();
  }
}

// ---------------------------------------------------------------- stations ----------------------------------------------------------------
// S0 hook: the airline's hand points at its own bot
function s0(g, t) {
  const tt = twos(t), G = P.cyan;
  // giant pointing hand, already moving on frame 1
  const hk = easeX.land(prog(tt, -.35, .55, ease.lin)), jab = wobble(tt, K.blamed, 26, 1.6, 4);
  hand(g, lerp(-520, 300, hk) + jab, 1060 + (1 - hk) * 90, 1.15, { rot: -.05 + (1 - hk) * .12, ground: G });
  // the bot, cornered, right
  const cower = prog(tt, K.blamed - .05, K.blamed + .2, ease.out);
  const mood = t < K.blamed ? 'calm' : t < K.lying ? 'scared' : t < K.grieving ? 'shifty' : 'shifty';
  bot(g, 830 + cower * 30, 1000 + cower * 20, 1.0, { ground: G, mood, look: t > K.grieving ? -1 : -.4, rot: cower * .12, sq: wobble(tt, K.blamed, .07, 2, 6) });
  // headline built in the set
  slam(g, t, K.airline - .04, 'THIS AIRLINE', 540, 360, 118, P.ink, { ground: G, seed: 3 });
  slam(g, t, K.blamed - .04, 'BLAMED', 540, 590, 250, P.paper, { ground: G, seed: 5, colAt: () => P.paper });
  slam(g, t, K.chatbot1 - .04, 'ITS OWN BOT', 540, 760, 118, P.ink, { ground: G, seed: 7 });
  // grieving man, small, bottom left: the one it lied to
  const rise = easeX.land(prog(tt, K.grieving - .1, K.grieving + .35, ease.lin));
  if (rise > .002) man(g, 200, 1560 + (1 - rise) * 420, .78, { bow: .75, ground: G, arm: .05 });
  if (on(t, K.lying)) slam(g, t, K.lying - .03, 'LIED', 840, 1270, 120, P.coral, { ground: G, seed: 9, rot: -.08, d: .18 });
}

// S1 who: Jake Moffatt, his grandmother, the phone, the bot
function s1(g, t) {
  const tt = twos(t), G = P.cyan;
  // the hero circle
  const c = easeX.land(prog(t, K.jake - .5, K.jake + .2, ease.lin));
  piece(g, rc('sun', () => circP(0, 0, 400, 90), 2, 2.2, 14).map(([x, y]) => [540 + x * c, 760 + y * c]), P.paper, { ground: G, shA: .2 });
  // grandmother's portrait inside the circle (oval frame, bust with a bun), black ribbon on "died"
  const pr = land(tt, K.grandma - .05, .3, 1.8);
  if (pr.on) {
    g.save(); g.translate(560, 640); g.scale(pr.s, pr.s); g.globalAlpha = pr.a;
    piece(g, [rc('fr_o', () => ellP(0, 0, 150, 190, 48), 3, 1.4), rc('fr_i', () => ellP(0, 0, 122, 162, 44), 4, 1.2)], P.ink, { ground: P.paper });
    piece(g, rc('gm', () => smooth([[-96, 160], [-80, 70], [-40, 40], [-46, -20], [-30, -86], [0, -104], [30, -96], [48, -50], [40, 30], [80, 60], [100, 160]], 1), 5, 1.3), P.cyanDD, { gap: 0, shadow: false });
    piece(g, rc('bun', () => ellP(-34, -98, 30, 28, 20), 6, 1), P.cyanDD, { gap: 0, shadow: false });
    if (on(t, K.died)) { const rb = easeX.land(prog(tt, K.died, K.died + .22, ease.lin)); g.save(); g.translate(96, -136); g.rotate(.72); g.scale(rb, 1); piece(g, rc('rib', () => rectP(-140, -22, 280, 44), 7, 1.2), P.ink, { ground: P.paper }); g.restore(); }
    g.restore();
  }
  // the name as the ground he stands on (type is the set)
  slam(g, t, K.jake - .03, 'JAKE MOFFATT', 540, 1585, 140, P.ink, { ground: G, seed: 11, d: .3 });
  // the man, bowed, then lifting a phone on "asked"
  const ask = easeX.land(prog(tt, K.asked - .15, K.asked + .3, ease.lin));
  man(g, 330, 1310, 1.0, { bow: lerp(.7, .25, ask), arm: lerp(.12, -1.25, ask), phone: ask > .3, ground: G, screen: P.cyan });
  // the bot pops out of the phone
  const b = land(tt, K.chatbot2 - .08, .3, .2);
  if (b.on) bot(g, lerp(430, 760, b.k), lerp(1000, 1060, b.k), .62 * b.k + .05, { ground: G, mood: 'calm', look: -.6, sq: wobble(tt, K.chatbot2 + .2, .06, 2, 5) });
  // the ticket he asked about
  const tk = land(tt, K.bereavement - .05, .26, 2);
  if (tk.on) { g.save(); g.translate(760, 1220); g.rotate(-.06); g.scale(tk.s * .95, tk.s * .95); g.globalAlpha = tk.a;
    piece(g, rc('tkt', () => { const p = rectP(-250, -62, 500, 124); p.splice(1, 0, [-40, -62], [-28, -50], [-16, -62]); return p; }, 8, 1.4), P.paper, { ground: G });
    cutText(g, 'BEREAVEMENT FARE', 0, 18, 52, P.cobalt, { align: 'center', seed: 12, w: 700 }); g.restore(); }
}

// S2 what the bot said (paraphrased)
function s2(g, t) {
  const tt = twos(t), G = P.cyan;
  const bob = Math.sin(tt * 2.6) * 10, nod = wobble(tt, K.pay1, .09, 1.4, 3) + wobble(tt, K.claim, .08, 1.4, 3);
  bot(g, 540, 640 + bob, 1.55, { ground: G, mood: t > K.pay1 - .1 ? 'smug' : 'calm', rot: nod, sq: wobble(tt, K.bot1, .05, 2, 5) });
  slam(g, t, K.pay1 - .03, 'PAY FULL PRICE', 540, 1080, 112, P.ink, { ground: G, seed: 21 });
  slam(g, t, K.claim - .03, 'CLAIM IT', 540, 1250, 150, P.paper, { ground: G, seed: 22 });
  slam(g, t, K.later1 - .03, 'LATER.', 540, 1420, 190, P.cobalt, { ground: G, seed: 23, rot: -.03 });
  if (on(t, K.pay1)) { g.save(); g.globalAlpha = clamp((t - K.pay1) / .3) * .85; g.font = `800 30px ${P.mr}`; g.fillStyle = P.ink; g.textAlign = 'center'; g.letterSpacing = '6px'; g.fillText('THE BOT’S ANSWER, PARAPHRASED', 540, 960); g.restore(); }
}

// S3 he booked; the plane goes; the tear waits below
function s3(g, t) {
  const tt = twos(t), G = P.cyan;
  const fl = prog(t, K.booked - .3, K.refused - .3, t => easeX.land(t) * .6 + t * .4);
  plane(g, lerp(-420, 1500, fl), 700 - fl * 140, .95, { rot: -.08, ground: G, win: P.paper });
  // contrail of cut paper strips
  for (let i = 0; i < 6; i++) { const x = lerp(-420, 1500, fl) - 380 - i * 120; if (x < -200) continue; g.save(); g.globalAlpha = .7 - i * .1; piece(g, rc('ct' + i, () => rectP(-50, -5, 100, 10), 80 + i, .6), P.paper, { gap: 0, shadow: false }); g.restore(); }
  slam(g, t, K.booked - .04, 'BOOKED', 540, 1180, 250, P.ink, { ground: G, seed: 31 });
  if (on(t, K.later2)) slam(g, t, K.later2 - .03, 'LATER…', 540, 1380, 120, P.paper, { ground: G, seed: 32 });
}

// S4 production: REFUSED
function s4(g, t) {
  const tt = twos(t), G = P.navy;
  // the bereavement ticket, torn in two, halves drifting apart
  const tr = easeX.land(prog(t, K.refused, K.refused + .7, ease.lin));
  for (const sgn of [-1, 1]) {
    g.save(); g.translate(540 + sgn * (8 + tr * 120), 1060 + tr * 60 * (sgn > 0 ? 1 : .4)); g.rotate(-.06 + sgn * tr * .22);
    const half = rc('half' + sgn, () => sgn < 0 ? [[-250, -62], [0, -62], [14, -30], [-8, -4], [12, 22], [-4, 62], [-250, 62]] : [[0, -62], [250, -62], [250, 62], [-4, 62], [12, 22], [-8, -4], [14, -30]], 95 + sgn, 1.4);
    piece(g, half, P.paper, { ground: G });
    g.save(); g.beginPath(); for (const [i, p] of half.entries()) i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); g.closePath(); g.clip();
    cutText(g, 'BEREAVEMENT FARE', 0, 18, 52, P.cobalt, { align: 'center', seed: 12 }); g.restore();
    g.restore();
  }
  // the stamp slams from 3.2x in 4 frames
  const k = prog(t, K.refused - 4 / 30, K.refused, ease.in);
  if (t >= K.refused - 4 / 30) stamp(g, 540, 760, lerp(3.2, 1, k), 'REFUSED', P.coral, { rot: -.14, a: clamp(k * 3) });
  slam(g, t, K.discount2 - .03, 'THE DISCOUNT', 540, 1420, 96, P.paper, { ground: G, seed: 41 });
}

// S5 the defence: a separate legal entity. Then the tribunal snaps it back, and they pay.
function s5(g, t) {
  const tt = twos(t), G = P.navy;
  const cut = prog(tt, K.separate - .1, K.separate + .35, ease.out);               // scissors pass
  const drift = easeX.land(prog(t, K.separate + .2, K.separate + 1.1, ease.lin));   // the bot floats off
  const snap = prog(t, K.didnt - 3 / 30, K.didnt, ease.in);                           // pulled back in 3 frames
  const off = drift * (1 - snap);
  // the airline: a big paper tail fin, no logo
  g.save(); g.translate(250, 860);
  piece(g, rc('fin', () => [[-250, 420], [-10, -330], [40, -390], [170, -390], [150, 420]], 91, 2.2, 14), P.paper2, { ground: G });
  piece(g, rc('fin2', () => [[-120, 20], [90, -150], [165, -150], [158, 60], [-200, 260]], 92, 1.4), P.cobalt, { gap: 0, shadow: false });
  piece(g, rc('fin3', () => [[-290, 420], [230, 420], [230, 470], [-320, 470]], 94, 1.4), P.navyLL, { ground: G });
  g.restore();
  // the dashed cut line, then the bot attached by a paper strip
  const bx = 690 + off * 230, by = 900 - off * 120;
  g.save(); g.setLineDash([22, 16]); g.lineWidth = 6; g.strokeStyle = P.paper; g.globalAlpha = 1 - cut;
  g.beginPath(); g.moveTo(420, 520); g.lineTo(420, 1260); g.stroke(); g.restore();
  if (cut < .47) piece(g, rough([[380, by - 30], [bx - 70, by - 6], [bx - 70, by + 16], [380, by - 6]], 93, 1.2, 12), P.paper2, { ground: G });
  bot(g, bx, by, .9, { ground: G, mood: t < K.separate ? 'calm' : t < K.didnt ? 'smug' : 'caught', rot: off * .18 - wobble(tt, K.didnt, .2, 2, 5), sq: wobble(tt, K.didnt, .1, 2.4, 6) });
  if (cut > .002 && cut < .999) scissors(g, 420, lerp(460, 1320, cut), .75, .5 * Math.abs(Math.sin(cut * Math.PI * 5)), { rot: Math.PI / 2, ground: G });
  // SEPARATE splits in two, then rejoins on "didn't"
  const sp = 60 * off;
  slam(g, t, K.separate - .03, 'SEPA', 540 - sp, 330, 170, P.paper, { ground: G, seed: 51, align: 'right' });
  slam(g, t, K.separate - .03, 'RATE', 540 + sp, 330, 170, P.paper, { ground: G, seed: 52, align: 'left' });
  slam(g, t, K.legal - .03, 'LEGAL ENTITY', 540, 470, 104, P.cyan, { ground: G, seed: 53, t1: K.didnt - .25 });
  slam(g, t, K.didnt - .03, 'DIDN’T BUY IT', 540, 470, 104, P.cyan, { ground: G, seed: 54, t1: K.pay2 - .3 });
  // the payout
  const pk = prog(t, K.pay2 - 4 / 30, K.pay2, ease.in);
  if (t >= K.pay2 - 4 / 30) stamp(g, 620, 1500, lerp(3, 1, pk), 'PAID C$812', P.coral, { rot: .06, size: 104, a: clamp(pk * 3), ground: G });
}

// S6 the worst part: it linked the real policy and still got it wrong
function s6(g, t) {
  const tt = twos(t), G = P.navy;
  const bA = land(tt, K.worst - .1, .3, 1.6);
  bot(g, 300, 520, .8 * (bA.on ? 1 : 0) + .0001, { ground: G, mood: t < K.wrong ? 'smug' : 'caught', look: .6, sq: wobble(tt, K.wrong, .08, 2, 6) });
  // the bot's claim (paper card)
  g.save(); g.translate(300, 790); g.rotate(-.05); const cA = land(tt, K.part - .05, .26, 2); g.scale(cA.s, cA.s); g.globalAlpha = cA.a;
  if (cA.on) { piece(g, rc('cl', () => rectP(-210, -60, 420, 120), 101, 1.4), P.cobalt, { ground: G }); cutText(g, 'CLAIM IT LATER', 0, 18, 50, P.paper, { align: 'center', seed: 102 }); }
  g.restore();
  // the real policy page
  const pA = land(tt, K.real - .05, .3, 1.8);
  if (pA.on) { g.save(); g.translate(720, 1140); g.rotate(.04); g.scale(pA.s, pA.s); g.globalAlpha = pA.a;
    piece(g, rc('pol', () => rectP(-270, -300, 540, 600), 103, 1.6, 14), P.paper, { ground: G });
    cutText(g, 'BEREAVEMENT', -230, -205, 50, P.ink, { seed: 104 }); cutText(g, 'TRAVEL POLICY', -230, -148, 50, P.ink, { seed: 105 });
    for (let i = 0; i < 4; i++) piece(g, rc('pl' + i, () => rectP(-230, -90 + i * 52, 460 - (i % 2) * 120, 16), 106 + i, .8), P.paper2, { gap: 0, shadow: false });
    cutText(g, 'NOT AFTER TRAVEL.', -230, 175, 46, P.ink, { seed: 110, w: 700 });
    const ul = prog(t, K.policy, K.policy + .35, ease.out); if (ul > .002) piece(g, rc('ul', () => rectP(0, 0, 1, 10), 111, .2).map(([x, y]) => [-230 + x * 440 * ul, 188 + y]), P.coral, { gap: 0, shadow: false });
    g.font = `800 22px ${P.mr}`; g.fillStyle = P.ink; g.globalAlpha *= .6; g.letterSpacing = '4px'; g.fillText('PARAPHRASED', -230, 268);
    g.restore(); }
  // the link: a cut-paper chain drawn from the bot's card to the page on "linked"
  const lk = prog(t, K.linked - .05, K.linked + .45, ease.out);
  if (lk > .002) { const ax = 300, ay = 860, bx2 = 410, by2 = 1020; const n = 4;
    for (let i = 0; i < n * lk; i++) { const u = (i + .5) / n, x = lerp(ax, bx2 + 40, u), y = lerp(ay, by2 + 40, u);
      g.save(); g.translate(x, y); g.rotate(.5 + (i % 2) * 1.2); piece(g, [rc('lo', () => rrP(-38, -18, 76, 36, 18, 4), 120, .8), rc('li', () => rrP(-24, -7, 48, 14, 7, 3), 121, .5)], P.cyan, { ground: G }); g.restore(); } }
  // "still got it wrong": a coral slash through the claim
  const x = prog(t, K.wrong - 3 / 30, K.wrong, ease.in);
  if (x > .002) { g.save(); g.translate(300, 790); g.rotate(-.35); piece(g, rc('slash', () => rectP(-260, -14, 520, 28), 130, 2), P.coral, { ground: G }); g.restore();
    slam(g, t, K.wrong - .02, 'WRONG.', 300, 1060, 130, P.coral, { ground: G, seed: 131 }); }
}

// S7 demo vs customers, split on a diagonal
function s7(g, t) {
  const tt = twos(t), G = P.navy;
  const open = easeX.land(prog(t, K.demo - .3, K.demo + .3, ease.lin));
  // cyan demo triangle (top-left)
  g.save(); g.beginPath(); const sp = rough([[-60, -60], [W + 60, -60], [W + 60, lerp(-60, 520, open)], [-60, lerp(-60, 1000, open)]], 140, 2.4, 14);
  sp.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.shadowColor = 'rgba(3,6,20,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.fillStyle = P.cyan; g.fill(); g.restore();
  // the demo stage: spotlight disc + the bot, beaming
  if (open > .3) { piece(g, rc('spot', () => ellP(0, 0, 230, 52, 40), 141, 1.4).map(([x, y]) => [330 + x, 700 + y]), P.paper, { ground: P.cyan, shA: .2 });
    bot(g, 330, 560 + Math.sin(tt * 3) * 8, .82, { ground: P.cyan, mood: t < K.pay3 ? 'smug' : 'caught', look: .4 }); }
  slam(g, t, K.sound - .03, 'SOUND', 760, 330, 170, P.ink, { ground: P.cyan, seed: 142, rot: -.1, t1: K.pay3 - .3 });
  slam(g, t, K.right1 - .02, 'RIGHT', 790, 470, 92, P.ink, { ground: P.cyan, seed: 143, rot: -.1, t1: K.pay3 - .26 });
  // customers: a row of paper silhouettes (bottom-right, navy)
  const cu = easeX.land(prog(tt, K.real2 - .15, K.real2 + .35, ease.lin));
  for (let i = 0; i < 6; i++) { if (cu < .002) break; const x = 150 + i * 160 + (hash(i) - .5) * 40, h = 1 + (hash(i + 7) - .5) * .25, y = 1610 + (1 - cu) * 500 * (1 + i * .1);
    g.save(); g.translate(x, y); g.scale(.95 * h, .95 * h);
    piece(g, rc('cs' + i, () => smooth([[-70, 0], [-62, -120], [-30, -150], [30, -150], [62, -120], [70, 0]], 1), 150 + i, 1.4), i === 3 ? P.cyan : P.paper2, { ground: G });
    piece(g, rc('ch' + i, () => ellP(0, -200, 40, 46, 24), 160 + i, 1), i === 3 ? P.cyan : P.paper2, { ground: G }); g.restore(); }
  slam(g, t, K.real2 - .03, 'REAL CUSTOMERS', 620, 1030, 84, P.paper, { ground: G, seed: 170, rot: -.1 });
  slam(g, t, K.need - .03, 'NEED IT TO', 640, 1135, 74, P.paper, { ground: G, seed: 171, rot: -.1 });
  slam(g, t, K.be1 - .03, 'BE', 470, 1320, 210, P.cyan, { ground: G, seed: 172, rot: -.1 });
  slam(g, t, K.right2 - .02, 'RIGHT', 830, 1300, 130, P.paper, { ground: G, seed: 173, rot: -.1 });
  // "you pay when it isn't": a coral receipt drops in, right edge
  const rc2 = easeX.land(prog(tt, K.pay3 - .12, K.pay3 + .4, ease.lin));
  if (rc2 > .002) { g.save(); g.translate(930, -200 + rc2 * 760); g.rotate(.08 + wobble(tt, K.pay3 + .4, .05, 1.2, 3));
    piece(g, rc('rcpt', () => { const p = [[-80, -700]]; for (let x = -80; x <= 80; x += 20) p.push([x, 0 + (x / 20 % 2 ? 14 : 0)]); p.push([80, -700]); return p; }, 180, 1.2), P.coral, { ground: G });
    for (let i = 0; i < 6; i++) piece(g, rc('rl' + i, () => rectP(-56, -600 + i * 80, 112 - (i % 3) * 30, 12), 181 + i, .5), P.navy, { gap: 0, shadow: false });
    g.restore(); }
}

// S8 the question: on the hook
function s8(g, t) {
  const tt = twos(t), G = P.navy;
  const dn = easeX.land(prog(tt, K.so2 - .1, K.so2 + .7, ease.lin)), sw = Math.sin(tt * 2.1) * .06 * (1 - prog(t, K.so2, K.says + 1)) + wobble(tt, K.hook, .08, 1.1, 1.6);
  g.save(); g.translate(540, -300 + dn * 880); g.rotate(sw);
  hook(g, 0, 0, 1.1, { ground: G });
  bot(g, -40, 330, .95, { ground: G, mood: 'scared', look: .3, rot: -.08 });
  g.restore();
  // every word it says: paper scraps flutter down from the bot
  if (on(t, K.every)) for (let i = 0; i < 7; i++) { const st = K.every + i * .12, d = t - st; if (d < 0) continue;
    const x = 500 + (hash(i * 5) - .5) * 600 + Math.sin(d * 3 + i) * 30, y = 700 + d * 190; if (y > 1120) continue; g.save(); g.translate(x, y); g.globalAlpha = clamp((1120 - y) / 120); g.rotate(Math.sin(d * 4 + i) * .5);
    piece(g, rc('scr' + i, () => rectP(-40, -12, 80, 24), 200 + i, .8), i % 3 ? P.paper : P.cobalt, { ground: G, gap: 1.5 }); g.restore(); }
  slam(g, t, K.should - .03, 'SHOULD A COMPANY', 540, 1240, 92, P.paper, { ground: G, seed: 190 });
  slam(g, t, K.be2 - .03, 'BE ON THE', 540, 1360, 92, P.paper, { ground: G, seed: 191 });
  slam(g, t, K.hook - .03, 'HOOK?', 540, 1560, 230, P.cyan, { ground: G, seed: 192, colAt: i => i === 4 ? P.coral : P.cyan });
}
const STATIONS = [s0, s1, s2, s3, s4, s5, s6, s7, s8];

// ---------------------------------------------------------------- captions (paper strip, bottom) ----------------------------------------------------------------
let CH = [];
const KEYW = new Set(['blamed', 'chatbot', 'grieving', 'died', 'later', 'refused', 'separate', 'legal', 'entity', 'pay', 'wrong', 'sound', 'need', 'be', 'hook']);
function buildCaptions() {
  const W2 = window.WORDS_DATA.words; let cur = [];
  W2.forEach((w, i) => { cur.push(w); const n = W2[i + 1], len = cur.map(x => x.w).join(' ').length;
    const short = cur.length === 1 && w.w.length <= 3 && n && n.p === w.p;                 // "So," joins the next words
    const tail = n && /[.!?]$/.test(n.w) && len + n.w.length < 24 && n.s - w.e < .35 && !/[,.!?:…]$/.test(w.w); // "wrong." joins this chunk
    if (!short && (!n || n.p !== w.p || /[,.!?:…]$/.test(w.w) || (len >= 15 && !tail) || n.s - w.e > .35)) { CH.push(cur); cur = []; } });
}
function captions(g, t) {
  let c = null, ci = -1; for (let i = 0; i < CH.length; i++) { const s = CH[i][0].s - .08, e = CH[i + 1] ? CH[i + 1][0].s - .08 : CH[i].at(-1).e + .5; if (t >= s && t < Math.min(e, CH[i].at(-1).e + .9)) { c = CH[i]; ci = i; break; } }
  if (!c) return;
  const size = 62; g.save(); g.font = `800 ${size}px ${P.mr}`; g.textBaseline = 'middle';
  const sp = size * .28, ws = c.map(w => g.measureText(w.w).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (c.length - 1);
  const sl = easeX.land(prog(t, c[0].s - .08, c[0].s + .1, ease.lin)), x0 = 70, y = 1712;
  g.translate(lerp(-tw - 200, 0, sl), 0); g.rotate(-.012);
  piece(g, rough(rectP(x0 - 34, y - size * .78, tw + 68, size * 1.56), 300 + ci, 1.6, 12), P.paper, { gap: 0, shA: .4 });
  let x = x0; c.forEach((w, i) => { const act = t >= w.s - .03, key = KEYW.has(w.w.toLowerCase().replace(/[^\w]/g, ''));
    g.fillStyle = act ? (key ? P.cobalt : P.ink) : 'rgba(17,24,39,.35)'; g.fillText(w.w, x, y + 3); x += ws[i] + sp; });
  g.restore();
}

// ---------------------------------------------------------------- runtime ----------------------------------------------------------------
startToon({
  blurSamples: 8, shutter: .5,
  async build() {
    for (const [fam, url] of [[P.sg, '/vendor/SpaceGrotesk-wght.ttf'], [P.mr, '/vendor/Manrope-wght.ttf']]) {
      const f = new FontFace(fam, `url(${url})`, { weight: '300 800' }); await f.load(); document.fonts.add(f);
      await document.fonts.load(`700 80px ${fam}`); await document.fonts.load(`800 80px ${fam}`);
    }
    const w = (s, n = 1) => T(s, n);
    Object.assign(K, { airline: w('airline'), blamed: w('blamed'), chatbot1: w('chatbot'), lying: w('lying'), grieving: w('grieving'),
      jake: w('jake'), grandma: w('grandma'), died: w('died'), asked: w('asked'), chatbot2: w('chatbot', 2), bereavement: w('bereavement'), fares: w('fares'),
      bot1: w('bot'), pay1: w('pay'), claim: w('claim'), later1: w('later'), so1: w('so'), booked: w('booked'), later2: w('later', 2),
      refused: w('refused'), discount2: w('discount', 2), airlines: w("airline's"), defence: w('defence'), separate: w('separate'), legal: w('legal'),
      tribunal: w('tribunal'), didnt: w("didn't"), pay2: w('pay', 2), worst: w('worst'), part: w('part'), linked: w('linked'), real: w('real'), policy: w('policy'),
      wrong: w('wrong'), demo: w('demo'), sound: w('sound'), right1: w('right'), real2: w('real', 2), need: w('need'), be1: w('be'), right2: w('right', 2),
      pay3: w('pay', 3), isnt: w("isn't"), so2: w('so', 2), should: w('should'), be2: w('be', 2), hook: w('hook'), every: w('every'), says: w('says') });
    CAM = camKeys(); buildCaptions();
  },
  draw(g, t) {
    const c = track(CAM, t), sh = shakeAt(t);
    g.save();
    g.translate(W / 2 + sh.x, H / 2 + sh.y); g.scale(c.z, c.z); g.translate(-W / 2, -H / 2 - c.y);
    grounds(g, c.y);
    STATIONS.forEach((fn, i) => { if (Math.abs(c.y - Y(i)) < SP * .95) { g.save(); g.translate(0, Y(i)); fn(g, t); g.restore(); } });
    g.restore();
  },
  overlay(g, t) {
    paperFinish(g, t);
    captions(g, t);
    if (impactOn(t, K.refused, 2)) { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }   // 2-frame inversion
    for (const [h, a] of [[K.didnt, .5], [K.pay2, .35], [K.wrong, .35]]) { const d = t - h; if (d >= 0 && d < .1) { g.save(); g.globalAlpha = a * (1 - d / .1); g.fillStyle = P.paper; g.fillRect(0, 0, W, H); g.restore(); } }
  },
});
