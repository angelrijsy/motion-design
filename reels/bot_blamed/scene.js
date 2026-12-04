// bot_blamed v2: "The Record". One continuous take across a dark evidence table.
// Light is the storyteller: every object is dark until a light finds it. Cyan = the machine's own light, paper = the record,
// coral = three moments only (refused, $812.02, the question mark). No cuts: the camera glides between pieces of evidence.
// Every quote on screen is verbatim from Moffatt v. Air Canada, 2024 BCCRT 149 (decision_2024bccrt149.txt), with its paragraph.
import { W, H, clamp, lerp, ease, prog, hash, T, E, startToon } from '../../vendor/toon.js';

const COL = { bg: '#04060E', surf: '#0A0D19', paper: '#E7EAF0', paperD: '#C9CED9', ink: '#141A2A', inkL: '#5A6275', cyan: '#3AF0FD', cyanT: '#BFF9FF',
  navy: '#050819', panel: '#0A1026', bubble: '#111C3F', coral: '#FE6C79', title: '#E6EAF2' };
const FN = { sr: 'NR', si: 'NRI', mo: 'PM', sg: 'SG', mr: 'MR' };
const K = {};
const sine = t => .5 - .5 * Math.cos(Math.PI * clamp(t));           // gentle in-out for lingers and glides
const glide = t => ease.inOut(clamp(t));
const YS = i => i * 2200;                                              // station origins down the table

// ---------------------------------------------------------------- textures ----------------------------------------------------------------
let FIBRE = null, GRAIN = [], LOGO = null, BUB = [], STAMP = null, AC = null;
// the airline's logo on its chat window; blur in px (the hook keeps it unreadable)
function brand(g, x, y, w, blur, a) {
  if (!AC) return; const h = w * AC.height / AC.width; g.save(); g.globalAlpha = a; if (blur > .3) g.filter = `blur(${blur.toFixed(1)}px)`; g.drawImage(AC, x, y, w, h); g.restore();
}
function buildStamp() {
  const c = document.createElement('canvas'); c.width = 620; c.height = 260; const g = c.getContext('2d'); g.translate(310, 130);
  g.strokeStyle = COL.coral; g.fillStyle = COL.coral; g.lineWidth = 9; g.strokeRect(-290, -110, 580, 220); g.lineWidth = 3; g.strokeRect(-272, -92, 544, 184);
  setFont(g, FN.sg, 112, 700); g.textAlign = 'center'; g.letterSpacing = '10px'; g.fillText('REFUSED', 6, 30); g.letterSpacing = '4px';
  setFont(g, FN.mo, 22, 500); g.fillText('NO RETROACTIVE APPLICATIONS', 2, 72); g.letterSpacing = '0px';
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out';           // ink breakup, inside the stamp only
  for (let i = 0; i < 900; i++) { g.globalAlpha = .25 + hash(i * 3.3) * .6; g.beginPath(); g.arc(hash(i * 1.7) * 620, hash(i * 2.9) * 260, .6 + hash(i * 5.1) * 2.2, 0, 7); g.fill(); }
  g.globalAlpha = .18; g.drawImage(FIBRE, 0, 0); return c;
}
const BW = i => 300 + hash(i * 3) * 380;
function buildBubbles() {
  for (let i = 0; i < 16; i++) { BUB[i] = []; const left = i % 2 === 0, w = BW(i);
    for (const bl of [0, 2.5, 5.5, 9]) { const c = document.createElement('canvas'); c.width = w + 120; c.height = 230; const g = c.getContext('2d'); g.filter = bl ? `blur(${bl}px)` : 'none';
      g.translate(60, 60); bubble(g, 0, 0, w, 110, { fill: left ? COL.bubble : '#1A2340', glow: 18 }); g.fillStyle = 'rgba(230,234,242,.22)'; g.fillRect(34, 40, w - 120, 14); g.fillRect(34, 66, (w - 120) * .6, 14); BUB[i].push(c); } }
}
function noiseCanvas(w, h, sd, seed) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
  let s = seed * 9301 + 49297; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < w * h; i++) { const v = clamp(128 + (rnd() + rnd() + rnd() - 1.5) * sd, 0, 255); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); return c;
}
function fibreCanvas() {
  const c = noiseCanvas(512, 512, 26, 3), x = c.getContext('2d');
  x.globalAlpha = .08; x.strokeStyle = '#000';
  for (let i = 0; i < 260; i++) { const px = hash(i) * 512, py = hash(i + 99) * 512, a = hash(i + 7) * 6.3, l = 10 + hash(i + 3) * 40; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  return c;
}

// ---------------------------------------------------------------- type ----------------------------------------------------------------
function setFont(g, fam, size, w = 400) { g.font = `${w} ${size}px ${fam}`; }
// lay words into lines (explicit '\n' breaks allowed); returns [{w, x, y, wd, line}]
function lay(g, str, size, fam, w, maxW, lh = 1.2) {
  setFont(g, fam, size, w); const sp = g.measureText(' ').width, out = []; let x = 0, y = 0, line = 0;
  for (const para of str.split('\n')) {
    for (const word of para.split(' ').filter(Boolean)) { const wd = g.measureText(word).width; if (x > 0 && x + wd > maxW) { x = 0; y += size * lh; line++; } out.push({ w: word, x, y, wd, line }); x += wd + sp; }
    x = 0; y += size * lh; line++;
  }
  return out;
}
// draw laid text; o.alpha(i) per word, o.col(i) per word colour
function drawLaid(g, L, X, Y, size, fam, w, o = {}) {
  setFont(g, fam, size, w); g.textBaseline = 'alphabetic';
  L.forEach((p, i) => { const a = o.alpha ? o.alpha(i) : 1; if (a <= .001) return; g.globalAlpha = a * (o.a ?? 1); g.fillStyle = o.col ? o.col(i) : (o.c || COL.title); g.fillText(p.w, X + p.x, Y + p.y); });
  g.globalAlpha = 1;
}
// highlight wipe behind words i0..i1 (inclusive), progress k (left to right through the words)
function wipe(g, L, X, Y, size, i0, i1, k, col, pad = .18) {
  if (k <= 0 || i0 < 0 || i1 < 0) return; const segs = L.slice(i0, i1 + 1), lines = [];
  for (const sg of segs) { const l = lines.at(-1); if (l && l.line === sg.line) l.x1 = sg.x + sg.wd; else lines.push({ line: sg.line, x0: sg.x, x1: sg.x + sg.wd, y: sg.y }); }
  const tot = lines.reduce((a, l) => a + l.x1 - l.x0, 0); let left = k * tot; g.fillStyle = col;
  for (const l of lines) { if (left <= 0) break; const w = Math.min(l.x1 - l.x0, left); g.fillRect(X + l.x0 - 6, Y + l.y - size * (.78 + pad / 2), w + 12, size * (1 + pad)); left -= l.x1 - l.x0; }
}
function tag(g, str, x, y, a = 1, o = {}) {
  setFont(g, FN.mo, o.size || 30, 500); g.letterSpacing = (o.ls ?? 3) + 'px'; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  g.globalAlpha = a * (o.op ?? .92); g.fillStyle = o.c || COL.title; g.fillText(str.toUpperCase(), x, y);
  g.letterSpacing = '0px'; g.textAlign = 'left'; g.globalAlpha = 1;
}
const fadeIn = (t, t0, d = .12) => sine(prog(t, t0, t0 + d, x => x));   // type cuts in within ~3 frames, no bounce

// ---------------------------------------------------------------- objects ----------------------------------------------------------------
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
// a sheet of paper lying on the table: soft contact shadow, raking light from the upper left, fibre
function sheet(g, x, y, w, h, rot = 0, fn) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot); g.translate(-w / 2, -h / 2);
  g.save(); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 50; g.shadowOffsetY = 24; g.fillStyle = COL.paper; g.fillRect(0, 0, w, h); g.restore();
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = .22; g.fillStyle = g.createPattern(FIBRE, 'repeat'); g.fillRect(0, 0, w, h);
  g.globalAlpha = 1; const lg = g.createLinearGradient(0, 0, w * .6, h); lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(150,156,172,1)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  g.restore();
  if (fn) fn(g);
  g.restore();
}
// the machine: a dark glass panel lit from inside
function panel(g, x, y, w, h, a = 1) {
  g.save(); g.globalAlpha = a; rr(g, x, y, w, h, 44);
  g.shadowColor = 'rgba(58,240,253,.16)'; g.shadowBlur = 70; g.fillStyle = COL.panel; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 2; g.strokeStyle = 'rgba(58,240,253,.22)'; g.stroke(); g.restore();
}
function bubble(g, x, y, w, h, o = {}) {
  g.save(); g.globalAlpha = o.a ?? 1; rr(g, x, y, w, h, 30);
  g.shadowColor = 'rgba(58,240,253,.28)'; g.shadowBlur = o.glow ?? 36; g.fillStyle = o.fill || COL.bubble; g.fill(); g.shadowBlur = 0;
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(58,240,253,.35)'; g.stroke(); g.restore();
}
function dots(g, x, y, t, a = 1) { for (let i = 0; i < 3; i++) { const k = .35 + .65 * Math.max(0, Math.sin(t * 7 - i * .9)); g.globalAlpha = a * k; g.fillStyle = COL.cyanT; g.beginPath(); g.arc(x + i * 34, y, 9, 0, 7); g.fill(); } g.globalAlpha = 1; }

// ---------------------------------------------------------------- the record (verbatim) ----------------------------------------------------------------
const Q = {
  bot1: 'Air Canada offers reduced bereavement fares if you need to travel because of an imminent death or a death in your immediate family.',
  bot1s: 'Air Canada offers reduced bereavement fares…',
  bot2s: '…have already travelled and would like to submit your ticket for a reduced bereavement rate, kindly do so within 90 days of the date your ticket was issued…',
  bot2: 'If you need to travel immediately or have already travelled and would like to submit your ticket for a reduced bereavement rate, kindly do so within 90 days of the date your ticket was issued by completing our Ticket Refund Application form.',
  p27: '27. Air Canada argues it cannot be held liable for information provided by one of its agents, servants, or representatives – including a chatbot. It does not explain why it believes that is the case. In effect, Air Canada suggests the chatbot is a separate legal entity that is responsible for its own actions. This is a remarkable submission. While a chatbot has an interactive component, it is still just a part of Air Canada’s website. It should be obvious to Air Canada that it is responsible for all the information on its website.',
  p44: '44. Within 14 days of the date of this order, I order Air Canada to pay Mr. Moffatt a total of $812.02, broken down as follows:',
  p17: 'the bereavement policy does not apply to requests for bereavement consideration after travel has been completed.',
};
const idx = (L, word, n = 1) => { let k = 0; for (let i = 0; i < L.length; i++) if (L[i].w.replace(/[^\w$.]/g, '').replace(/\.$/, '') === word && ++k === n) return i; return -1; };

// offscreen decision pages (static), with word layouts kept for highlights and focus
const PG = {};
function buildPages() {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const m = document.createElement('canvas').getContext('2d');
  // page A: paragraph 27
  PG.A = { w: 960, h: 1650, x: 60, y: YS(4) + 1480, size: 44, lh: 1.5, mx: 80, my: 210 };
  PG.A.L = lay(m, Q.p27, PG.A.size, FN.sr, 400, PG.A.w - PG.A.mx * 2, PG.A.lh);
  // page B: the order
  PG.B = { w: 960, h: 900, x: 60, y: YS(5) + 1000, size: 56, lh: 1.45, mx: 80, my: 230 };
  PG.B.L = lay(m, Q.p44, PG.B.size, FN.sr, 400, PG.B.w - PG.B.mx * 2, PG.B.lh);
  for (const k of ['A', 'B']) {
    const p = PG[k], c = mk(p.w + 200, p.h + 200), g = c.getContext('2d'); g.translate(100, 100);
    sheet(g, 0, 0, p.w, p.h, 0, g2 => {
      tag(g2, 'Moffatt v. Air Canada, 2024 BCCRT 149', p.mx, 110, 1, { c: COL.ink, op: .7, size: 22, ls: 2 });
      tag(g2, k === 'A' ? 'Reasons for decision · page 6' : 'Orders · page 9', p.w - p.mx, 110, 1, { c: COL.ink, op: .45, size: 22, ls: 2, align: 'right' });
      g2.fillStyle = 'rgba(20,26,42,.25)'; g2.fillRect(p.mx, 140, p.w - p.mx * 2, 2);
      drawLaid(g2, p.L, p.mx, p.my, p.size, FN.sr, 400, { c: COL.ink });
    });
    p.c = c;
  }
}
function drawPage(g, p, focusY, blurPx, extra) {
  // the whole sheet slightly out of focus, then a sharp band where the lens is focused (world y)
  g.save(); g.filter = `blur(${blurPx}px)`; g.drawImage(p.c, p.x - 100, p.y - 100); g.filter = 'none'; g.restore();
  const m = g.getTransform(); TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalCompositeOperation = 'source-over'; TG.clearRect(0, 0, W, H);
  TG.setTransform(m); TG.drawImage(p.c, p.x - 100, p.y - 100); if (extra) extra(TG);
  TG.setTransform(1, 0, 0, 1, 0, 0); TG.globalCompositeOperation = 'destination-in';
  const sy = m.d * focusY + m.f, hb = 230 * m.d, fg = TG.createLinearGradient(0, sy - hb * 1.6, 0, sy + hb * 1.6);
  fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.3, 'rgba(0,0,0,1)'); fg.addColorStop(.7, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)');
  TG.fillStyle = fg; TG.fillRect(0, 0, W, H); TG.globalCompositeOperation = 'source-over';
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(TMPC, 0, 0); g.restore();
}

// ---------------------------------------------------------------- stations ----------------------------------------------------------------
// each station: diffuse(g,t) drawn under the light mask, emit(g,t) drawn above it (screens, type), lights(t) -> [{x,y,r,a}]
const ST = [];

// 0 hook: the glowing chat window in the dark, the charge, Air Canada's own words
ST[0] = {
  diffuse() {},
  emit(g, t) {
    panel(g, 120, 900, 840, 1150, .9);
    bubble(g, 170, 980, 520, 150, { a: .9 }); for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(191,249,255,.35)'; g.fillRect(205, 1022 + i * 34, [420, 380, 250][i], 12); }
    bubble(g, 170, 1170, 240, 96, { a: .9 }); dots(g, 230, 1218, t, .9);
    tag(g, 'A real case · 2024 ruling', 96, 250, fadeIn(t, 0, .2));
    brand(g, 742, 930, 215, 9, .85);
    const L = ST[0].L || (ST[0].L = lay(g, 'This airline\nblamed its own\nchatbot', 130, FN.sr, 400, 900, 1.08)), ws = ['this', 'airline', 'blamed', 'its', 'own', 'chatbot'];
    drawLaid(g, L, 96, 430, 130, FN.sr, 400, { alpha: i => i < 2 ? 1 : fadeIn(t, K[ws[i]] - .05) });
    // the admission is on the table from frame 1, out of focus; it sharpens as he says "misleading"
    const sk = prog(t, .45, 1.15, sine), sa = .55 + .45 * sk, sb = 11 * (1 - sk);
    { g.save(); g.globalAlpha = sa; if (sb > .3) g.filter = `blur(${sb.toFixed(1)}px)`; sheet(g, 170, 1390, 790, 230, -.045, g2 => { setFont(g2, FN.si, 84, 400); g2.fillStyle = COL.ink; g2.fillText('“misleading words.”', 46, 140); }); g.restore(); }
    tag(g, 'the airline’s own words · 8 Feb 2023', 200, 1690, fadeIn(t, K.misleading + .15, .2));
  },
  lights: () => [],
};
// 1 grief: a phone face up on the table, its screen the only light
ST[1] = {
  diffuse(g, t) {},
  emit(g, t) {
    const Y = YS(1);
    g.save(); g.translate(560, Y + 1020); g.rotate(.07);
    rr(g, -230, -440, 460, 880, 64); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 40; g.fillStyle = '#06070C'; g.fill(); g.shadowBlur = 0;
    rr(g, -212, -422, 424, 844, 50); const sg = g.createLinearGradient(0, -422, 0, 422); sg.addColorStop(0, '#1E2946'); sg.addColorStop(1, '#0B1022'); g.fillStyle = sg; g.fill();
    g.textAlign = 'center'; setFont(g, FN.mr, 38, 500); g.fillStyle = 'rgba(230,234,242,.8)'; g.fillText('Friday', 0, -250);
    setFont(g, FN.mr, 74, 300); g.fillStyle = 'rgba(230,234,242,.95)'; g.fillText('November 11', 0, -160);
    setFont(g, FN.mr, 64, 300); g.fillStyle = 'rgba(230,234,242,.85)'; g.fillText('2022', 0, -80); g.textAlign = 'left';
    g.restore();
    const L = ST[1].L || (ST[1].L = lay(g, 'Jake Moffatt', 112, FN.sr, 400, 900));
    drawLaid(g, L, 96, Y + 330, 112, FN.sr, 400, { alpha: i => fadeIn(t, i ? K.moffatts - .05 : K.jake - .05) });
  },
  lights: t => [{ x: 560, y: YS(1) + 1020, r: 760, a: .55 }],
};
// 2 the chat, verbatim: his question is not in the record, the bot's reply is
ST[2] = {
  diffuse() {},
  emit(g, t) {
    const Y = YS(2);
    panel(g, 70, Y + 290, 940, 1300);
    brand(g, 740, Y + 318, 230, 14 * (1 - prog(t, K.air1 - .1, K.air1 + .35, sine)), 1);
    g.fillStyle = 'rgba(58,240,253,.12)'; g.fillRect(110, Y + 410, 860, 2);
    // his message: we only know he asked about bereavement fares, so it stays blank
    const ua = fadeIn(t, K.asked - .05, .15);
    bubble(g, 470, Y + 450, 480, 110, { a: ua, fill: '#1A2340', glow: 10 });
    g.globalAlpha = ua; g.fillStyle = 'rgba(230,234,242,.22)'; g.fillRect(500, Y + 482, 300, 18); g.fillRect(500, Y + 514, 200, 18); g.globalAlpha = 1;
    // reply 1 (verbatim excerpt, para 15)
    const L1 = ST[2].L1 || (ST[2].L1 = lay(g, Q.bot1s, 40, FN.sg, 400, 760, 1.38)), c1 = Math.max(0, (t - (K.chatbot2 - .05)) * 62);
    if (c1 > 0) {
      bubble(g, 100, Y + 610, 840, 160);
      const li = idx(L1, 'bereavement'), lf = idx(L1, 'fares');
      typed(g, L1, 140, Y + 678, 40, FN.sg, c1, i => (i === li || i === lf) ? COL.cyan : '#E3E9F6');
      if (c1 > charsTo(L1, lf + 1) - 2) { g.fillStyle = COL.cyan; g.shadowColor = COL.cyan; g.shadowBlur = 12; g.fillRect(140 + L1[li].x, Y + 678 + L1[li].y + 8, L1[lf].x + L1[lf].wd - 20 - L1[li].x, 3); g.shadowBlur = 0; }
    }
    // reply 2 (verbatim excerpt, para 15): the instruction
    const L2 = ST[2].L2 || (ST[2].L2 = lay(g, Q.bot2s, 40, FN.sg, 400, 760, 1.38)), c2 = Math.max(0, (t - (K.bot1 - .1)) * 70);
    if (c2 > 0) {
      bubble(g, 100, Y + 810, 840, 340);
      const h1 = [idx(L2, 'already'), idx(L2, 'travelled')], h2 = [idx(L2, 'within'), idx(L2, 'days')];
      g.save(); g.globalCompositeOperation = 'screen';
      wipe(g, L2, 140, Y + 878, 40, h1[0], h1[1], prog(t, K.full, K.full + .45, sine), 'rgba(58,240,253,.28)');
      wipe(g, L2, 140, Y + 878, 40, h2[0], h2[1], prog(t, K.claim, K.claim + .45, sine), 'rgba(58,240,253,.28)');
      g.restore();
      typed(g, L2, 140, Y + 878, 40, FN.sg, c2, () => '#E3E9F6');
    }
  },
  lights: () => [],
};
function charsTo(L, n) { let c = 0; for (let i = 0; i < n && i < L.length; i++) c += L[i].w.length + 1; return c; }
function chars(L, c) { return Math.max(0, c); }
function typed(g, L, X, Y, size, fam, c, colAt) {
  setFont(g, fam, size, 400); let left = c;
  for (let i = 0; i < L.length && left > 0; i++) { const p = L[i], s = left >= p.w.length ? p.w : p.w.slice(0, Math.floor(left)); g.fillStyle = colAt(i); g.fillText(s, X + p.x, Y + p.y); left -= p.w.length + 1; }
}
// 3 the booking and the refusal: a ticket and the refund form under one lamp
ST[3] = {
  diffuse(g, t) {
    const Y = YS(3);
    sheet(g, 120, Y + 520, 700, 300, -.06, g2 => {
      g2.fillStyle = COL.bg; for (let i = 0; i < 9; i++) { g2.beginPath(); g2.arc(520, 22 + i * 32, 7, 0, 7); g2.fill(); }
      setFont(g2, FN.mo, 26, 500); g2.fillStyle = COL.inkL; g2.fillText('ONE WAY · DEP 12 NOV 2022', 44, 70);
      setFont(g2, FN.mo, 40, 500); g2.fillStyle = COL.ink; g2.fillText('VANCOUVER → TORONTO', 44, 150);
      setFont(g2, FN.mo, 24, 500); g2.fillStyle = COL.inkL; g2.fillText('TOTAL PAID', 44, 230); setFont(g2, FN.mo, 44, 500); g2.fillStyle = COL.ink; g2.fillText('$794.98', 220, 236);
      setFont(g2, FN.mo, 22, 500); g2.fillStyle = COL.inkL; g2.fillText('BOOKED', 560, 70); g2.fillText('11 NOV', 560, 104);
    });
    sheet(g, 170, Y + 1040, 780, 560, .035, g2 => {
      setFont(g2, FN.sr, 56, 400); g2.fillStyle = COL.ink; g2.fillText('Ticket Refund Application', 54, 110);
      setFont(g2, FN.mo, 24, 500); g2.fillStyle = COL.inkL; g2.fillText('REASON  ·  REDUCED BEREAVEMENT RATE', 54, 176);
      for (let i = 0; i < 6; i++) { g2.fillStyle = 'rgba(20,26,42,.16)'; g2.fillRect(54, 240 + i * 50, [640, 520, 600, 460, 580, 300][i], 14); }
      setFont(g2, FN.mo, 24, 500); g2.fillStyle = COL.inkL; g2.fillText('SUBMITTED 17 NOV 2022', 54, 530);
      const k = prog(t, K.refused - .1, K.refused, ease.in);      // the refusal: a stamp pressed in three frames, no bounce
      if (t >= K.refused - .1 && STAMP) { g2.save(); g2.translate(420, 330); g2.rotate(-.13); const sc = t < K.refused ? lerp(1.35, .965, k) : lerp(.965, 1, prog(t, K.refused, K.refused + .1, sine)); g2.scale(sc, sc);
        g2.globalAlpha = clamp(k * 1.6) * .92; g2.globalCompositeOperation = 'multiply'; g2.drawImage(STAMP, -STAMP.width / 2, -STAMP.height / 2); g2.restore(); }
    });
  },
  emit(g, t) {
    const Y = YS(3);
    tag(g, 'Air Canada’s position: no retroactive applications · para 2', 150, Y + 1665, fadeIn(t, K.refused + .2, .25), { size: 21, ls: 1.5 });
  },
  lights: t => {
    const Y = YS(3), dip = 1 - .75 * prog(t, K.air2 - .1, K.air2 + .2, sine) * (1 - prog(t, K.refused - .03, K.refused + .02, x => x));
    return [{ x: 470, y: Y + 680, r: 620, a: fadeIn(t, K.booked - .15, .25) * (t < K.later2 ? 1 : .35) }, { x: 560, y: Y + 1320, r: 720, a: fadeIn(t, K.later2 - .1, .3) * dip }];
  },
};
// 4 the defence: the bot, alone, drifting free of its window; then the decision, paragraph 27
ST[4] = {
  diffuse(g, t, cam) {
    const p = PG.A, fy = cam.y + 40;
    drawPage(g, p, fy, 5, g2 => {
      const X = p.x + p.mx, Y = p.y + p.my, L = p.L;
      g2.save(); g2.globalCompositeOperation = 'multiply';
      wipe(g2, L, X, Y, p.size, idx(L, 'separate'), idx(L, 'actions'), prog(t, K.tribunal - .55, K.tribunal + .1, sine), 'rgba(58,240,253,.45)');
      wipe(g2, L, X, Y, p.size, idx(L, 'This', 1), idx(L, 'submission'), prog(t, K.didnt + .02, K.didnt + .4, sine), 'rgba(58,240,253,.45)');
      g2.restore();
    });
  },
  emit(g, t) {
    const Y = YS(4), d = prog(t, K.airlines, K.tribunal, sine);
    g.save(); g.globalAlpha = .5 * (1 - .6 * d); rr(g, 240, Y + 470, 600, 420, 34); g.setLineDash([10, 12]); g.lineWidth = 2; g.strokeStyle = 'rgba(58,240,253,.5)'; g.stroke(); g.restore();
    bubble(g, 330 + d * 60, Y + 590 - d * 210, 420, 150); dots(g, 470 + d * 60, Y + 665 - d * 210, t);
    tag(g, 'the airline’s defence', 96, Y + 300, fadeIn(t, K.airlines - .05, .2));
    const L = ST[4].L || (ST[4].L = lay(g, '“…cannot be held liable for information provided by … a chatbot.”', 62, FN.sr, 400, 880, 1.22));
    drawLaid(g, L, 96, Y + 1040, 62, FN.sr, 400, { alpha: () => fadeIn(t, K.wasnt - .08, .15) });
    tag(g, 'Air Canada’s argument, as summarised · para 27', 96, Y + 1270, fadeIn(t, K.wasnt + .1, .2));
  },
  lights: t => [{ x: 470, y: YS(4) + 2300, r: 820, a: .82 * fadeIn(t, K.tribunal - .9, .4) }],
};
// 5 the order: same document, page 9
ST[5] = {
  diffuse(g, t, cam) {
    const p = PG.B;
    drawPage(g, p, cam.y + 30, 5, g2 => {
      const L = p.L, i = idx(L, '$812.02'), s = prog(t, K.pay2 - .03, K.pay2 + .12, sine);
      if (s > 0) { g2.fillStyle = COL.coral; g2.fillRect(p.x + p.mx + L[i].x, p.y + p.my + L[i].y + 12, L[i].wd * s, 5); }
    });
  },
  emit(g, t) { const p = PG.B, L = p.L, i = idx(L, '$812.02'); tag(g, 'ordered · 14 Feb 2024', p.x + p.mx + L[i].x, p.y + p.my + L[i].y + 150, fadeIn(t, K.pay2 + .05, .2), { size: 22, ls: 2, c: COL.title, op: .85 }); },
  lights: t => [{ x: 470, y: YS(5) + 1300, r: 700, a: .85 * fadeIn(t, K.pay2 - .5, .3) }],
};
// 6 the link: the underline in the bot's answer becomes a thread down to the real policy page
ST[6] = {
  diffuse(g, t) {
    const Y = YS(6);
    sheet(g, 110, Y + 1180, 860, 560, -.02, g2 => {
      g2.fillStyle = 'rgba(20,26,42,.9)'; g2.fillRect(0, 0, 860, 64); g2.fillStyle = 'rgba(230,234,242,.5)'; for (let i = 0; i < 3; i++) { g2.beginPath(); g2.arc(36 + i * 30, 32, 8, 0, 7); g2.fill(); }
      setFont(g2, FN.mr, 66, 700); g2.fillStyle = COL.ink; g2.fillText('Bereavement travel', 56, 190);
      for (let i = 0; i < 6; i++) { g2.fillStyle = 'rgba(20,26,42,.15)'; g2.fillRect(56, 250 + i * 46, [700, 640, 720, 560, 690, 420][i], 14); }
    });
  },
  emit(g, t) {
    const Y = YS(6);
    bubble(g, 100, Y + 300, 880, 230);
    setFont(g, FN.sg, 40, 400); g.fillStyle = '#E3E9F6'; g.fillText('Air Canada offers reduced', 140, Y + 380);
    g.fillStyle = COL.cyan; g.fillText('bereavement fares', 140, Y + 436); const uw = g.measureText('bereavement fares').width;
    g.fillStyle = '#E3E9F6'; g.fillText(' if you need to travel…', 140 + uw, Y + 436);
    // the thread: from the link down to the page, drawn as the camera follows it; it fails on "wrong"
    const k = prog(t, K.linked - .05, K.policy, sine), dead = t > K.wrong - .02 ? (Math.floor((t - K.wrong) * 30) % 3 === 0 ? .2 : .06) : 1;
    g.save(); g.shadowColor = COL.cyan; g.shadowBlur = 16; g.fillStyle = COL.cyan; g.globalAlpha = dead;
    g.fillRect(140, Y + 444, uw, 3);
    if (k > 0) { g.beginPath(); g.moveTo(140 + uw / 2, Y + 446); g.bezierCurveTo(140 + uw / 2, Y + 700, 520, Y + 900, 470, Y + 1180 * k + 446 * (1 - k)); g.lineWidth = 3; g.strokeStyle = COL.cyan; g.stroke(); }
    g.restore();
    const L = ST[6].L || (ST[6].L = lay(g, Q.p17, 48, FN.sr, 400, 860, 1.28));
    drawLaid(g, L, 110, Y + 1860, 48, FN.sr, 400, { alpha: () => fadeIn(t, K.policy + .05, .2) });
    tag(g, 'the policy page, as described in 2024 BCCRT 149', 110, Y + 2050, fadeIn(t, K.policy + .3, .25), { size: 26, ls: 2, op: .95 });
  },
  lights: t => [{ x: 540, y: YS(6) + 1460, r: 760, a: fadeIn(t, K.linked + .1, .4) }],
};
// 7 the demo: one bubble under a stage light
ST[7] = {
  diffuse() {},
  emit(g, t) {
    const Y = YS(7), on = fadeIn(t, K.a - .1, .3);
    g.save(); g.globalAlpha = on * .9; const cg = g.createLinearGradient(0, Y + 120, 0, Y + 1300);
    cg.addColorStop(0, 'rgba(58,240,253,.16)'); cg.addColorStop(1, 'rgba(58,240,253,0)'); g.fillStyle = cg;
    g.beginPath(); g.moveTo(470, Y + 120); g.lineTo(610, Y + 120); g.lineTo(900, Y + 1300); g.lineTo(180, Y + 1300); g.closePath(); g.fill(); g.restore();
    bubble(g, 330, Y + 700, 420, 150, { a: on, glow: 60 }); dots(g, 470, Y + 775, t, on);
    tag(g, 'in the demo', 96, Y + 300, fadeIn(t, K.demo - .05, .2));
    setFont(g, FN.sg, 118, 400); g.globalAlpha = fadeIn(t, K.sound - .05, .12); g.fillStyle = COL.cyanT; g.shadowColor = 'rgba(58,240,253,.5)'; g.shadowBlur = 30;
    g.fillText('sound right.', 96, Y + 1100); g.shadowBlur = 0; g.globalAlpha = 1;
  },
  lights: () => [],
};
// 8 production: endless real conversations scrolling past, one in focus
ST[8] = {
  diffuse() {},
  emit(g, t) {
    const Y = YS(8), sc = (t - K.real2 + .8) * 70;
    for (let i = 0; i < 16; i++) {
      const left = i % 2 === 0, w = BW(i), y = Y + 140 + i * 150 - sc, x = left ? 100 : 980 - w, dz = Math.abs(y - (Y + 760)) / 420;
      const lv = Math.min(3, Math.round(dz * 2.2)), spr = BUB[i][lv];                     // pre-blurred sprite, 4 focus levels
      g.globalAlpha = .85 - Math.min(.55, dz * .3); g.drawImage(spr, x - 60, y - 60); g.globalAlpha = 1;
    }
    tag(g, 'in production · real customers', 96, Y + 990, fadeIn(t, K.real2 - .05, .2));
    const L = ST[8].L || (ST[8].L = lay(g, 'need it to', 64, FN.sr, 400, 900));
    drawLaid(g, L, 96, Y + 1090, 64, FN.sr, 400, { alpha: i => fadeIn(t, [K.need, K.it3, K.to3][i] - .05) });
    setFont(g, FN.sr, 170, 400); g.globalAlpha = fadeIn(t, K.be1 - .05, .12); g.fillStyle = COL.title; g.fillText('be right.', 90, Y + 1280); g.globalAlpha = 1;
  },
  lights: () => [],
};
// 9 the question
ST[9] = {
  diffuse() {},
  emit(g, t) {
    const Y = YS(9), words = ['should', 'a', 'company', 'be', 'on', 'the', 'hook', 'for', 'every', 'word', 'its', 'AI', 'says?'];
    const times = [K.should, K.a2, K.company, K.be2, K.on, K.the9, K.hook, K.for9, K.every, K.word, K.its9, K.ai9, K.says];
    const L = ST[9].L || (ST[9].L = lay(g, 'Should a company\nbe on the hook\nfor every word\nits AI says?', 104, FN.sr, 400, 940, 1.16));
    drawLaid(g, L, 96, Y + 640, 104, FN.sr, 400, { alpha: i => fadeIn(t, times[i] - .05) });
    // the question mark is the third and last coral
    const last = L[L.length - 1]; setFont(g, FN.sr, 104, 400);
    if (t > times[12] - .05) { const qw = g.measureText('says').width; g.fillStyle = COL.coral; g.fillText('?', 96 + last.x + qw, Y + 640 + last.y); }
    // a cursor after the last word spoken
    let n = 0; for (let i = 0; i < times.length; i++) if (t >= times[i] - .05) n = i;
    const p = L[n], blink = (Math.floor(t * 2.2) % 2 === 0) ? 1 : .15;
    if (t > K.soQ - .2) { g.globalAlpha = blink; g.fillStyle = COL.cyan; g.shadowColor = COL.cyan; g.shadowBlur = 18;
      const cx = t >= times[0] - .05 ? 96 + p.x + p.wd + 18 : 96, cy = Y + 640 + (t >= times[0] - .05 ? p.y : 0); g.fillRect(cx, cy - 80, 8, 92); g.shadowBlur = 0; g.globalAlpha = 1; }
    tag(g, 'Moffatt v. Air Canada · 2024 BCCRT 149', 96, Y + 470, fadeIn(t, K.soQ - .1, .3), { op: .75 });
    const la = fadeIn(t, K.says + .46, .3);
    if (la > 0 && LOGO) { g.globalAlpha = la * .92; const lw = 300, lh = lw * LOGO.height / LOGO.width; g.drawImage(LOGO, 540 - lw / 2, Y + 1380, lw, lh); g.globalAlpha = 1; }
  },
  lights: () => [],
};

// ---------------------------------------------------------------- camera: one take ----------------------------------------------------------------
let CAM = [];
function camKeys() {
  const k = [], P = (t, x, y, z, e = sine) => k.push({ t, x, y, z, e });
  const G = .8;                                                         // glide time between stations
  P(-1, 540, 960, 1.0); P(K.misleading - .25, 540, 990, 1.06);         // hook: slow push on the title and the glowing window
  P(K.misleading + .25, 560, 1240, 1.12, glide); P(T('man') + .25, 560, 1290, 1.15);
  P(K.jake + .08, 540, YS(1) + 800, 1.0, glide); P(T('died') + .36, 545, YS(1) + 820, 1.05);
  P(K.soAsked + .2, 540, YS(2) + 820, .96, glide); P(K.bot1 - .35, 540, YS(2) + 860, .99);
  P(K.full - .1, 540, YS(2) + 960, 1.18); P(K.soBooked - G + .2, 540, YS(2) + 975, 1.23);
  P(K.soBooked + .15, 480, YS(3) + 740, 1.08, glide); P(K.later2 - .2, 480, YS(3) + 760, 1.12);
  P(K.later2 + .45, 550, YS(3) + 1300, 1.12, glide); P(K.airlines - G + .2, 550, YS(3) + 1310, 1.17);
  P(K.airlines + .15, 540, YS(4) + 860, 1.0, glide); P(K.tribunal - .75, 540, YS(4) + 900, 1.04);
  const LA = PG.A.L, ly = w => PG.A.y + PG.A.my + LA[idx(LA, w)].y - 20;
  P(K.tribunal, 540, ly('separate'), 1.1, glide); P(K.pay2 - .6, 540, ly('submission') + 10, 1.14);
  const L = PG.B.L, i = idx(L, '$812.02');
  P(K.pay2 - .02, 540, PG.B.y + PG.B.my + L[i].y - 40, 1.16, glide); P(K.and6 + .52, 540, PG.B.y + PG.B.my + L[i].y - 40, 1.23);
  P(K.and6 + 1.07, 530, YS(6) + 430, 1.14, glide); P(K.linked - .1, 530, YS(6) + 440, 1.19);
  P(K.policy, 540, YS(6) + 1500, 1.0, glide); P(K.a - .5, 540, YS(6) + 1560, 1.04);
  P(K.a + .3, 540, YS(7) + 860, 1.0, glide); P(K.real2 - .42, 540, YS(7) + 880, 1.05);
  P(K.real2 + .14, 540, YS(8) + 860, 1.0, glide); P(K.soQ - G + .1, 540, YS(8) + 880, 1.04);
  P(K.soQ + .1, 540, YS(9) + 900, 1.0, glide); P(K.says + .7, 540, YS(9) + 880, 1.15);
  return k;
}
function cam(t) {
  let i = 0; while (i < CAM.length - 2 && t > CAM[i + 1].t) i++;
  const a = CAM[i], b = CAM[i + 1], u = b.e(clamp((t - a.t) / Math.max(1e-6, b.t - a.t)));
  return { x: lerp(a.x, b.x, u) + Math.sin(t * 2.5) * 1.2, y: lerp(a.y, b.y, u) + Math.sin(t * 1.7 + 1) * 1.5, z: lerp(a.z, b.z, u) };
}

// ---------------------------------------------------------------- light mask ----------------------------------------------------------------
let MASK = null, MG = null, TMPC = null, TG = null;
function applyLight(g, c, t, near) {
  MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H); MG.fillStyle = 'rgba(2,3,8,.93)'; MG.fillRect(0, 0, W, H);
  MG.globalCompositeOperation = 'destination-out';
  for (const i of near) for (const L of ST[i].lights(t)) {
    if (L.a <= 0) continue; const sx = (L.x - c.x) * c.z + W / 2, sy = (L.y - c.y) * c.z + H / 2, r = L.r * c.z;
    const rg = MG.createRadialGradient(sx - r * .15, sy - r * .2, 0, sx, sy, r); rg.addColorStop(0, `rgba(0,0,0,${L.a})`); rg.addColorStop(.55, `rgba(0,0,0,${L.a * .7})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    MG.fillStyle = rg; MG.fillRect(0, 0, W, H);
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(MASK, 0, 0); g.restore();
}
function surface(g, c) {
  // the table: near-black with a faint cool grain so the dark never reads as flat
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = COL.surf; g.fillRect(0, 0, W, H);
  g.globalAlpha = .05; g.globalCompositeOperation = 'screen'; g.fillStyle = g.createPattern(FIBRE, 'repeat');
  g.translate(-((c.x * c.z) % 512), -((c.y * c.z) % 512)); g.fillRect(0, 0, W + 1024, H + 1024); g.restore();
}

// ---------------------------------------------------------------- captions (no chip, quiet) ----------------------------------------------------------------
let CH = [];
function buildCaptions() {
  const Wd = window.WORDS_DATA.words; let cur = [];
  Wd.forEach((w, i) => { cur.push(w); const n = Wd[i + 1], len = cur.map(x => x.w).join(' ').length;
    const short = cur.length === 1 && w.w.length <= 3 && n && n.p === w.p;
    const tail = n && /[.!?]$/.test(n.w) && len + n.w.length < 24 && n.s - w.e < .35 && !/[,.!?:…]$/.test(w.w);
    if (!short && (!n || n.p !== w.p || /[,.!?:…]$/.test(w.w) || (len >= 18 && !tail) || n.s - w.e > .35)) { CH.push(cur); cur = []; } });
}
function captions(g, t) {
  if (t < K.misleading - .1 || t > K.soQ - .1) return;                      // hook title and the question carry their own words
  let c = null; for (let i = 0; i < CH.length; i++) { const s = CH[i][0].s - .06, e = CH[i + 1] ? CH[i + 1][0].s - .06 : CH[i].at(-1).e + .6; if (t >= s && t < Math.min(e, CH[i].at(-1).e + .9)) { c = CH[i]; break; } }
  if (!c) return;
  const size = 56; g.save(); setFont(g, FN.mr, size, 600); g.textBaseline = 'alphabetic';
  const sp = size * .26; let x = 96; const y = 1525;   // above Instagram's bottom overlay (profile, username, caption: about the bottom 340 px)
  g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 18;
  c.forEach(w => { const act = t >= w.s - .03; g.fillStyle = act ? '#EEF1F6' : 'rgba(238,241,246,.38)'; g.fillText(w.w, x, y); x += g.measureText(w.w).width + sp; });
  g.restore();
}

// ---------------------------------------------------------------- runtime ----------------------------------------------------------------
const HITS = () => [K.refused, K.pay2];
startToon({
  blurSamples: t => { const c0 = cam(t - 1 / 60), c1 = cam(t + 1 / 60); return Math.hypot(c1.x - c0.x, c1.y - c0.y) * c0.z + Math.abs(c1.z - c0.z) * 900 > 12 ? 16 : 6; }, shutter: .5,
  async build() {
    for (const [fam, url, style] of [[FN.sg, '/vendor/SpaceGrotesk-wght.ttf'], [FN.mr, '/vendor/Manrope-wght.ttf'], [FN.sr, '/vendor/Newsreader-var.ttf'], [FN.si, '/vendor/Newsreader-Italic-var.ttf'], [FN.mo, '/vendor/IBMPlexMono-Medium.ttf']]) {
      const f = new FontFace(fam, `url(${url})`, { weight: fam === FN.mo ? '500' : '200 800' }); await f.load(); document.fonts.add(f);
    }
    for (const fam of Object.values(FN)) for (const w of [300, 400, 500, 600, 700]) await document.fonts.load(`${w} 60px ${fam}`);
    LOGO = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = './assets/8nabler_white.png'; });
    FIBRE = fibreCanvas(); for (let i = 0; i < 4; i++) GRAIN.push(noiseCanvas(540, 960, 70, 11 + i));
    MASK = document.createElement('canvas'); MASK.width = W; MASK.height = H; MG = MASK.getContext('2d');
    TMPC = document.createElement('canvas'); TMPC.width = W; TMPC.height = H; TG = TMPC.getContext('2d');
    const w = (s, n = 1) => T(s, n);
    Object.assign(K, { this: w('this'), airline: w('airline'), blamed: w('blamed'), its: w('its'), own: w('own'), chatbot: w('chatbot'), for1: w('for'), misleading: w('misleading'),
      grieving: w('grieving'), jake: w('jake'), moffatts: w("moffatt's"), grandma: w('grandma'), died: w('died'), soAsked: w('so', 1), asked: w('asked'), chatbot2: w('chatbot', 2),
      bot1: w('bot'), air1: w('air'), pay1: w('pay'), full: w('full'), claim: w('claim'), later1: w('later'), soBooked: w('so', 2), booked: w('booked'), later2: w('later', 2), air2: w('air', 2),
      refused: w('refused'), airlines: w("airline's"), defence: w('defence'), wasnt: w("wasn't"), tribunal: w('tribunal'), didnt: w("didn't"), pay2: w('pay', 2),
      worst: w('worst'), linked: w('linked'), policy: w('policy'), still: w('still'), wrong: w('wrong'), demo: w('demo'), sound: w('sound'), real2: w('real', 2),
      need: w('need'), be1: w('be'), pay3: w('pay', 3), soQ: w('so', 3), should: w('should'), company: w('company'), be2: w('be', 2),
      hook: w('hook'), every: w('every'), word: w('word'), says: w('says') });
    // words after "should" (indexes in the final sentence, robust to repeats)
    const Wd = window.WORDS_DATA.words, qi = Wd.findIndex(x => x.s === K.should);
    [K.a2, K.company, K.be2, K.on, K.the9, K.hook, K.for9, K.every, K.word, K.its9, K.ai9] = Wd.slice(qi + 1, qi + 12).map(x => x.s);
    const ni = Wd.findIndex(x => x.s === K.need); K.it3 = Wd[ni + 1].s; K.to3 = Wd[ni + 2].s;
    const ai = Wd.findIndex(x => x.s === K.wrong); K.a = Wd[ai + 1].s;                                  // "A demo"
    const pi = Wd.findIndex(x => x.s === K.pay2); K.and6 = Wd[pi + 1].s;                               // "And the worst part"
    buildPages(); buildBubbles(); STAMP = buildStamp();
    AC = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = './assets/aircanada_white.png'; }); CAM = camKeys(); buildCaptions();
  },
  draw(g, t) {
    const c = cam(t);
    surface(g, c);
    const near = []; for (let i = 0; i < ST.length; i++) { const top = YS(i) - 200, bot = i === 4 ? PG.A.y + PG.A.h + 200 : i === 5 ? PG.B.y + PG.B.h + 1200 : YS(i) + 2300; if (c.y + H / c.z / 2 > top && c.y - H / c.z / 2 < bot) near.push(i); }
    const toWorld = () => g.setTransform(c.z, 0, 0, c.z, W / 2 - c.x * c.z, H / 2 - c.y * c.z);
    toWorld(); for (const i of near) { g.save(); ST[i].diffuse(g, t, c); g.restore(); }
    applyLight(g, c, t, near);
    toWorld(); for (const i of near) { g.save(); ST[i].emit(g, t, c); g.restore(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // travel through the dark: the faster the camera glides, the darker the frame (no strobing type mid-move)
    const c0 = cam(t - 1 / 60), c1 = cam(t + 1 / 60), v = Math.hypot(c1.x - c0.x, c1.y - c0.y) * c.z + Math.abs(c1.z - c0.z) * 900;
    const dim = .38 * sine(clamp((v - 10) / 45));
    if (dim > .005) { g.fillStyle = `rgba(1,2,6,${dim})`; g.fillRect(0, 0, W, H); }
  },
  overlay(g, t) {
    // grain: new every frame, lifts the blacks a touch
    const f = Math.floor(t * 30), gr = GRAIN[f % 4];
    g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .16; g.drawImage(gr, -(hash(f) * 40), -(hash(f + 1) * 40), W + 80, H + 80);
    g.globalCompositeOperation = 'screen'; g.globalAlpha = .035; g.drawImage(gr, -(hash(f + 2) * 40), 0, W + 80, H + 80); g.restore();
    // vignette, top and bottom sink into black
    const vg = g.createRadialGradient(W / 2, H * .46, H * .2, W / 2, H * .5, H * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, 'rgba(0,0,0,.55)'); lg.addColorStop(.12, 'rgba(0,0,0,0)'); lg.addColorStop(.8, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.6)');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    // hits: two frames of exposure lift, no shake
    for (const h of HITS()) { const d = t - h; if (d >= 0 && d < 2 / 30) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(0, 0, W, H); g.restore(); } }
    captions(g, t);
  },
});
