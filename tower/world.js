'use strict';
// the walk from the library to the water tower. same rules as the first page: the world is pencil, with as few lines as it
// can get away with, and nothing exists until she gets near it.
DRAW.dot = drawJess; DRAW.bo = drawLeo; HEADTOP.dot = 116; HEADTOP.bo = 133;

const X = { office: 70, dot: 168, boStop: 236, kev: 800, soft: 1130, gate: 1510, end: 1840, big: 2030, edge: 2090 };
const REACH = 190;
const ITEMS = [];
const NAMED = {};
function item(x0, x1, draw, dur, name) { const it = { x0, x1, draw, r: 0, dur: dur || 1.1 }; ITEMS.push(it); if (name) NAMED[name] = it; return it; }
function stepWorld(dt) { const vx = G.vi.x; for (const it of ITEMS) if (it.r < 1 && it.x0 < vx + REACH && it.x1 > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur); }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
function litWindow(x, y, w, h, p, lit) {
  const c = Pen.c; if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.5, h * 1.5, .13 * p, '244,236,214'); c.globalAlpha = .5 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.2, seed: x | 0 }); PL([x + w / 2, y, x + w / 2, y + h], p, { w: .9, seed: (x | 0) + 1 });
}
function house(x, w, h, roof, p, o) {
  o = o || {}; const peak = x + w * (o.peak || .5);
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - 9, -h, peak, -h - roof, x + w + 9, -h], COL.shade, p);
  PL([x - 9, -h + 1, peak, -h - roof, x + w + 9, -h + 1], p, { w: 1.5, seed: x | 0, j: .7 });
  PL([x, -h, x, 0], p * .9, { w: 1, seed: (x | 0) + 3, al: .6 }); PL([x + w, -h, x + w, 0], p * .9, { w: 1, seed: (x | 0) + 4, al: .6 });
  if (o.chim) PL([peak + w * .2, -h - roof * .55, peak + w * .2, -h - roof - 8, peak + w * .2 + 12, -h - roof - 8, peak + w * .2 + 12, -h - roof * .3], p, { w: 1.1, seed: (x | 0) + 5 });
  if (o.door != null) PL([x + o.door, 0, x + o.door, -52, x + o.door + 26, -52, x + o.door + 26, 0], p, { w: 1.1, seed: (x | 0) + 6 });
  for (const wd of o.win || []) litWindow(x + wd[0], -wd[1], wd[2], wd[3], p, wd[4]);
}
function tree(x, h, r, p, seed) {
  PL([x - 3, 0, x - 2, -h + r * .6], p, { w: 1.2, seed }); PL([x + 4, 0, x + 2, -h + r * .6], p, { w: 1.2, seed: seed + 1 });
  const cp = Pen.oval(x, -h, r, r * .86, 22, seed + 2, .1); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.3, seed: seed + 3, j: 1.3 });
  for (let i = 0; i < 4; i++) { const g = i * 1.7 + seed, cx = x + Math.cos(g) * r * .42, cy = -h + Math.sin(g) * r * .36; PL(Pen.arc(cx, cy, r * .26, r * .2, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1, seed: seed + 10 + i, al: .5 }); }
}
function fence(x0, x1, p, seed) { for (let x = x0, i = 0; x <= x1; x += 13, i++) PL([x, 0, x, -26, x + 3, -30, x + 6, -26, x + 6, 0], p, { w: 1, seed: seed + i, al: .75 }); PL([x0 - 4, -17, x1 + 10, -17], p, { w: 1, seed: seed + 99, al: .75 }); }
function lamp(x, p) {
  const c = Pen.c; PL([x, 0, x, -150, x + 6, -162, x + 22, -165], p, { w: 1.7, seed: x | 0 });
  if (p > .8) { const a = (p - .8) * 5; c.save(); const g = c.createLinearGradient(0, -160, 0, 6); g.addColorStop(0, `rgba(236,233,246,${.15 * a})`); g.addColorStop(1, 'rgba(236,233,246,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 17, -162); c.lineTo(x + 29, -162); c.lineTo(x + 78, 4); c.lineTo(x - 32, 4); c.closePath(); c.fill(); c.restore(); Pen.glow(x + 23, -160, 26, 26, .34 * a); Pen.glow(x + 23, 2, 60, 9, .13 * a); }
  Pen.shape([x + 15, -167, x + 31, -167, x + 29, -160, x + 17, -160], { kind: 'pencil', w: 1.4, seed: (x | 0) + 2, p, fill: '#e9e5da', fal: p > .8 ? .85 : 0 });
}

function buildWorld() {
  ITEMS.length = 0;
  for (let x = -420; x < X.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .7);
  // the library, from behind: a big flat box with too many windows
  item(-390, -40, p => {
    Pen.fill([-390, 0, -390, -176, -44, -176, -44, 0], COL.shade, p); PL([-398, -176, -36, -177], p, { w: 1.6, seed: 11, j: .7 }); PL([-390, -176, -390, 0], p * .9, { w: 1, seed: 12, al: .6 }); PL([-44, -176, -44, 0], p * .9, { w: 1, seed: 13, al: .6 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) litWindow(-366 + i * 62, -154 + r * 60, 34, 38, p, (i + r * 3) % 5 === 1);
    PL([-112, 0, -112, -58, -76, -58, -76, 0], p, { w: 1.2, seed: 14 }); PL([-94, -58, -94, 0], p, { w: .9, seed: 15 });
    Hand.write(Pen.c, 'staff only', -124, -64, 13, p * 10, { kind: 'pencil', al: .7 * p });
  }, 1.4);
  // the book drop, and the office
  item(-30, 10, p => { Pen.shape([-28, 0, -28, -50, 4, -50, 4, 0], { kind: 'pencil', w: 1.3, seed: 21, p, fill: COL.shade }); PL([-21, -36, -3, -36], p, { w: 2, seed: 22 }); Hand.write(Pen.c, 'books', -25, -18, 11, p * 5, { kind: 'pencil', al: .7 * p }); }, .9);
  item(X.office - 40, X.office + 40, p => { const x = X.office - 34; PL([x - 6, -24, x + 62, -25], p, { w: 1.8, seed: 31 }); PL([x - 6, -44, x + 62, -45], p, { w: 1.5, seed: 32 }); PL([x, -46, x, 0], p, { w: 1.4, seed: 33 }); PL([x + 56, -46, x + 56, 0], p, { w: 1.4, seed: 34 }); }, 1);
  item(270, 370, p => tree(320, 140, 54, p, 320));
  item(430, 460, p => lamp(430, p), .9);
  item(500, 660, p => house(510, 150, 100, 50, p, { door: 20, win: [[84, 80, 36, 30, 1]] }));
  // the gribbles'
  item(X.kev - 120, X.kev + 150, p => { house(X.kev - 40, 180, 118, 56, p, { win: [[24, 96, 40, 34, 0], [112, 96, 40, 34, 1]], chim: 1 }); PL([X.kev - 100, 0, X.kev - 100, -40], p, { w: 1.4, seed: 801 }); Pen.shape([X.kev - 114, -40, X.kev - 114, -56, X.kev - 86, -56, X.kev - 86, -40], { kind: 'pencil', w: 1.3, seed: 802, p, fill: COL.shade }); Hand.write(Pen.c, 'gribble', X.kev - 112, -44, 9, p * 7, { kind: 'pencil', al: .75 * p }); }, 1.3, 'kev');
  item(940, 1040, p => tree(990, 120, 48, p, 990));
  item(1070, 1250, p => house(1080, 160, 104, 52, p, { door: 110, win: [[24, 84, 38, 32, 0]] }));
  item(1300, 1330, p => lamp(1300, p), .9);
  // the rail gate
  item(X.gate - 130, X.gate + 200, p => { fence(X.gate - 124, X.gate - 20, p, 1500); fence(X.gate + 84, X.gate + 190, p, 1520); }, 1.1, 'gate');
  // past the gate: long grass, old sleepers, and nobody
  item(1700, 1960, p => { for (let i = 0; i < 16; i++) { const x = 1705 + i * 16 + (i % 3) * 4, h = 8 + (i * 7 % 11); PL([x, 0, x + (i % 2 ? 3 : -3), -h], p, { w: 1, seed: 1700 + i, al: .7 }); } for (let i = 0; i < 9; i++) PL([1716 + i * 27, 3, 1730 + i * 27, 3.5], p, { w: 2.2, seed: 1760 + i, al: .5 }); tree(1770, 96, 38, p, 1770); }, 1.2);
  item(X.big - 90, X.big + 90, p => { }, 2.2, 'big');
}
// far away: a low line of hills and roofs, no outlines at all. it only exists to make the sky sit behind something.
function drawFar(al) {
  const c = Pen.c, par = .32, x0 = G.cam * par - 20, x1 = x0 + G.viewW + 40; c.globalAlpha = al; c.fillStyle = '#242428'; c.beginPath(); c.moveTo(x0 - G.cam * par, 4);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -46 - 16 * Math.sin(x * .0052) - 9 * Math.sin(x * .013 + 2); const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -58 - (36 - Math.abs(m - 96)) * .72); // a far roof
    if (m > 168 && m < 204) y = Math.min(y, -60 - 14 * Math.sin((m - 168) / 36 * Math.PI)); // a far tree
    c.lineTo(x - G.cam * par, y);
  }
  c.lineTo(x1 - G.cam * par, 4); c.closePath(); c.fill(); c.globalAlpha = 1;
}


// ---------- the water tower ----------
// far away it is a toy on the hills. everybody can see it from everywhere, so nobody looks.
function towerPos() { const S = G.S; return [G.cam + Math.max(G.viewW * .34, G.viewW * .76 - (G.cam - (S.towerCam || 0)) * .05), -54]; }
const blinkAt = () => { const t = RT - (G.S.blinkT || -9); return (t > 0 && t < .28) || (t > .55 && t < .83) ? 1 : 0; };
const TS = .7;
function drawFarTower(kind, p, x0, y0, al) {
  const c = Pen.c; c.save(); c.translate(x0, y0); c.scale(TS, TS); const x = 0, y = 0;
  const pen = kind === 'pencil', o = { kind, p, al: al == null ? 1 : al }, w = pen ? 1.5 : 3, tank = [x - 16, y - 50, x - 17, y - 76, x + 17, y - 76, x + 16, y - 50, x, y - 46];
  if (!pen) Pen.fill([x - 16, y - 50, x - 17, y - 76, x, y - 90, x + 17, y - 76, x + 16, y - 50, x, y - 46], COL.dark, Math.min(1, p * 1.5) * o.al);
  Pen.line([x - 13, y, x - 9, y - 50], Object.assign({ w, seed: 900 }, o)); Pen.line([x + 13, y, x + 9, y - 50], Object.assign({ w, seed: 901 }, o)); Pen.line([x, y, x, y - 47], Object.assign({ w: w * .8, seed: 902 }, o));
  Pen.line([x - 12, y - 12, x + 10, y - 36], Object.assign({ w: w * .6, seed: 903 }, o)); Pen.line([x + 12, y - 12, x - 10, y - 36], Object.assign({ w: w * .6, seed: 904 }, o));
  Pen.line(tank, Object.assign({ close: true, w, seed: 905, j: .5 }, o)); Pen.line([x - 19, y - 76, x, y - 90, x + 19, y - 76], Object.assign({ w, seed: 906, j: .4 }, o)); Pen.line([x, y - 90, x, y - 97], Object.assign({ w: w * .8, seed: 907 }, o));
  if (!pen) Pen.hatch(tank, { gap: 4, w: 1.2, seed: 910, al: .4 * o.al, p });
  c.restore();
}
function drawTowerLight(p, x, y, al) { const q = clamp(p * 3 - 2, 0, 1), on = blinkAt() ? 1 : G.S.blinkT && RT - G.S.blinkT < 1 ? .15 : .65 + .35 * Math.sin(RT * 2.2), ly = y - 99 * TS; Pen.glow(x, ly, 40, 40, .5 * q * on * al, '250,244,224'); Pen.dot(x, ly, 2.4 * q, COL.chalk, on * al); }
// up close it is enormous
function drawBigTower(p) {
  const x = X.big, S = G.S;
  Pen.fill([x - 62, -236, x - 66, -520, x + 66, -520, x + 62, -236, x, -222], COL.shade, p);
  PL([x - 78, 0, x - 44, -232], p, { w: 2.2, seed: 950 }); PL([x + 78, 0, x + 44, -232], p, { w: 2.2, seed: 951 }); PL([x, 0, x, -224], p, { w: 1.6, seed: 952 });
  PL([x - 72, -40, x + 58, -130], p, { w: 1.1, seed: 953 }); PL([x + 72, -40, x - 58, -130], p, { w: 1.1, seed: 954 }); PL([x - 58, -132, x + 46, -226], p, { w: 1.1, seed: 955 }); PL([x + 58, -132, x - 46, -226], p, { w: 1.1, seed: 956 });
  PL([x - 62, -236, x, -222, x + 62, -236], p, { w: 1.9, seed: 957 }); PL([x - 62, -236, x - 66, -520], p, { w: 1.6, seed: 958 }); PL([x + 62, -236, x + 66, -520], p, { w: 1.6, seed: 959 });
  for (let i = 0; i < 14; i++) PL([x + 50 - i * 1.2, -18 - i * 16, x + 61 - i * 1.2, -19 - i * 16], p, { w: 1, seed: 960 + i, al: .8 }); // the ladder
  const lit = S.tower > 0 || S.blinkT; if (lit && p > .5) Pen.glow(x, -330, 240, 260, (blinkAt() ? .3 : S.blinkT && RT - S.blinkT < 1 ? .03 : .1 + .03 * Math.sin(RT * 2.2)) * p, '250,244,224');
}

// ---------- kevin ----------
function drawKevin(p) {
  const S = G.S, c = Pen.c, x = X.kev, bark = S.bark && Math.sin(RT * 9) > .1, wag = S.hasBall ? Math.sin(RT * 16) * 7 : S.bark ? Math.sin(RT * 5) * 2 : 0, face = G.vi.x > x + 30 ? 1 : -1;
  c.save(); c.translate(x, bark ? -2 : 0); c.scale(face, 1);
  for (const lx of [-11, -6, 8, 13]) Pen.line([lx, -12, lx + .5, 0], { w: 2.6, seed: 700 + lx, j: .3, p });
  Pen.shape(Pen.oval(0, -19, 17, 9.5, 12, 710, .06), { w: 2.6, seed: 711, p });
  Pen.line([-15, -23, -23, -31 + wag, -24, -36 + wag], { w: 2.4, seed: 712, j: .3, p });
  c.save(); c.translate(15, -30); c.rotate(bark ? -.35 : S.hasBall ? .1 : 0);
  Pen.shape(Pen.oval(0, 0, 9.5, 8.5, 10, 720, .06), { w: 2.5, seed: 721, p }); Pen.shape([6, -2, 16, -1, 16, 4, 6, 5], { w: 2.2, seed: 722, p });
  if (bark) Pen.line([8, 5, 15, 9], { w: 2, seed: 723, j: .2, p });
  Pen.shape([-6, -6, -11, 3, -5, 7, -2, -3], { w: 2.1, seed: 724, p, fill: COL.dark }); Pen.dot(2.5, -2, 1.5, COL.chalk, p); Pen.dot(16, -.5, 1.6, COL.chalk, p);
  if (S.hasBall) drawBall(18, 3, 1, 'chalk');
  c.restore();
  Pen.line([7, -27, 11, -21], { w: 2.4, col: COL.red, seed: 725, j: .2, p });
  c.restore();
  if (S.ballT && !S.hasBall) { const t = clamp((RT - S.ballT) / 1.1, 0, 1), bx = lerp(x - 90, x + face * 18, t), by = -150 * (1 - t) * (1 - t) - 26 - Math.abs(Math.sin(t * Math.PI * 2.5)) * 30 * (1 - t); drawBall(bx, by, 1, 'chalk'); }
  fence(x - 76, x + 70, p, 840);
}
function drawBall(x, y, p, kind) { const pen = kind === 'pencil', o = Pen.oval(x, y, 6, 6, 10, 730, .05); if (!pen) Pen.fill(o, COL.dark, p); Pen.line(o, { kind, close: true, w: pen ? 1.2 : 2.2, seed: 731, j: .2, p }); Pen.line(Pen.arc(x, y, 6, 2.6, 0, Math.PI, 6), { kind, w: pen ? 1 : 1.8, col: pen ? null : COL.blue, seed: 732, j: .2, p }); }

// ---------- the gate ----------
function drawGate(p) {
  const S = G.S, x = X.gate, open = S.gate, w = 60 * (1 - open * .82);
  PL([x, 0, x, -86], p, { w: 2, seed: 600 }); PL([x + 64, 0, x + 64, -86], p, { w: 2, seed: 601 });
  const o = open > 0 ? { w: 2.2, seed: 602, j: .4, p } : { kind: 'pencil', w: 1.4, seed: 602, p };
  Pen.line([x + 2, -8, x + 2, -76, x + 2 + w, -76 - open * 7, x + 2 + w, -8 + open * 5], Object.assign({ close: true }, o));
  const n = 5; for (let i = 1; i < n; i++) { const k = i / n; Pen.line([x + 2 + w * k, -76 - open * 7 * k, x + 2 + w * k, -8 + open * 5 * k], Object.assign({}, o, { w: o.w * .7, seed: 610 + i })); }
  Pen.line([x + 2, -74, x + 2 + w, -10 + open * 5], Object.assign({}, o, { w: o.w * .7, seed: 620 }));
  if (open < .2) { PL(Pen.arc(x + 62, -44, 5, 6, 0, TAU, 8), p, { w: 1.5, seed: 621 }); Hand.write(Pen.c, 'rail path. closed.', x + 4, -90, 10, p * 20, { kind: 'pencil', al: .75 * p }); }
}
function drawGateWish(kind, p) { const x = X.gate, w = 11; Pen.line([x + 2, -8, x + 2, -76, x + 2 + w, -83, x + 2 + w, -3], { kind, close: true, w: 1.3, seed: 630, p }); for (let i = 1; i < 4; i++) Pen.line([x + 2 + w * i / 4, -76 - 7 * i / 4, x + 2 + w * i / 4, -8 + 5 * i / 4], { kind, w: 1, seed: 631 + i, p }); Pen.line(Pen.arc(x + 2, -8, 60, 14, 0, Math.PI * .5, 8), { kind, w: 1, seed: 640, p, al: .7 }); }

// the things that are not just scenery
function drawExtras() {
  if (NAMED.kev.r > 0) drawKevin(NAMED.kev.r);
  if (NAMED.gate.r > 0) drawGate(NAMED.gate.r);
  if (NAMED.big.r > 0) drawBigTower(NAMED.big.r);
}
