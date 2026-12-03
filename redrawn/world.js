'use strict';
// The Redrawn Day. the street, and the things that only exist because someone is drawing them.
// same three materials as take two: chalk people, pencil world, light. nothing new except the eraser,
// and the hand that holds the pencil.

// the cast reuses take two's drawings under new names. birdie is drawVi (id 'vi').
DRAW.gus = drawLeo; HEADTOP.gus = 126; HEADTOP.tater = 116;
const WHO_COL = { vi: COL.pink, tater: COL.blue, gus: COL.gold, penny: COL.lav };

const X = { // where things are along the street
  home: -70, lamp1: 120, sky: 230, penny: 560, pennyWin: 700, tater: 1250, lamp2: 1480, redo: 1640, puddle: 2080, gusStart: 2560,
  bench: 2440, end: 2960, edge: 3010, lake: 3130
};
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
  if (o.porch != null) { const px = x + o.porch; PL([px - 4, -58, px + 62, -58], p, { w: 1.4, seed: (x | 0) + 7 }); PL([px, -58, px, 0], p, { w: 1, seed: (x | 0) + 8 }); PL([px + 58, -58, px + 58, 0], p, { w: 1, seed: (x | 0) + 9 }); PL([px - 2, -16, px + 60, -16], p, { w: 1, seed: (x | 0) + 10, al: .7 }); }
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
function bench(x, p) { PL([x - 34, -22, x + 34, -23], p, { w: 1.6, seed: 2441 }); PL([x - 34, -40, x + 34, -41], p, { w: 1.3, seed: 2442 }); PL([x - 34, -31, x + 34, -32], p, { w: 1.1, seed: 2443, al: .7 }); for (const dx of [-28, 28]) PL([x + dx, -22, x + dx - 2, 0], p, { w: 1.2, seed: 2444 + dx }); PL([x - 32, -42, x - 32, -22], p, { w: 1.1, seed: 2450 }); PL([x + 32, -43, x + 32, -23], p, { w: 1.1, seed: 2451 }); }

function buildWorld() {
  ITEMS.length = 0;
  // the ground: one line, drawn a stretch at a time. it stops at the edge of what she can remember.
  for (let x = -260; x < X.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .7);
  item(X.edge - 20, X.edge + 60, p => { for (let i = 0; i < 4; i++) PL([X.edge + i * 11, .5, X.edge + i * 11 + 6, .2], p, { w: 1.4, seed: 3100 + i, al: .7 - i * .16 }); }, .8);
  // birdie's house, and the first lamp
  item(-230, -20, p => house(-230, 190, 132, 62, p, { door: 128, win: [[28, 108, 44, 36, 1]], chim: 1 }));
  item(X.lamp1, X.lamp1 + 30, p => lamp(X.lamp1, p), .9);
  item(240, 420, p => { fence(250, 400, p, 300); tree(350, 128, 50, p, 310); });
  // mrs. pennywhistle's, with a gnome-shaped gap in the yard
  item(X.penny, X.penny + 300, p => { house(X.penny + 20, 250, 168, 52, p, { door: 30, peak: .45, chim: 1 }); fence(X.penny - 2, X.penny + 290, p, 840); PL([X.penny + 214, -2, X.penny + 220, -13, X.penny + 226, -2], p, { w: .9, seed: 860, al: .5 }); }, 1.5, 'penny');
  item(960, 1080, p => tree(1020, 150, 58, p, 1190));
  // tater's: a camcorder lives here
  item(X.tater - 40, X.tater + 230, p => { house(X.tater + 40, 180, 124, 56, p, { door: 24, win: [[90, 102, 52, 40, 1]] }); PL([X.tater + 14, 0, X.tater + 14, -44], p, { w: 1.4, seed: 1331 }); Pen.shape([X.tater + 1, -44, X.tater + 1, -60, X.tater + 8, -67, X.tater + 22, -67, X.tater + 28, -60, X.tater + 28, -44], { kind: 'pencil', w: 1.4, seed: 1332, p, fill: COL.shade }); PL([X.tater + 28, -60, X.tater + 34, -66, X.tater + 34, -56], p, { w: 1.1, col: COL.red, seed: 1333 }); }, 1.3);
  item(X.lamp2, X.lamp2 + 30, p => lamp(X.lamp2, p), .9);
  item(X.redo - 20, X.redo + 240, p => { }, 1, 'redo'); // the house that gets drawn twice. see drawRedo
  item(X.puddle - 50, X.puddle + 50, p => { }, 1, 'puddle');
  item(1930, 1990, p => tree(1960, 112, 44, p, 1850));
  item(X.bench - 60, X.bench + 120, p => { bench(X.bench, p); tree(X.bench + 80, 160, 62, p, 2950); }, 1.2);
  item(2660, 2820, p => house(2670, 150, 104, 50, p, { win: [[28, 82, 34, 30, 0], [88, 82, 34, 30, 0]] }));
}

// far away: a low line of hills and roofs, no outlines. it stops where the street stops.
function drawFar(al) {
  const c = Pen.c, par = .32, x0 = G.cam * par - 20, E = G.ch === 2 ? 1e9 : X.edge * par + 260, x1 = Math.min(x0 + G.viewW + 40, E); if (x1 <= x0) return;
  c.globalAlpha = al; c.fillStyle = '#242428'; c.beginPath(); c.moveTo(x0 - G.cam * par, 4);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -46 - 16 * Math.sin(x * .0052) - 9 * Math.sin(x * .013 + 2); const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -58 - (36 - Math.abs(m - 96)) * .72);
    if (m > 168 && m < 204) y = Math.min(y, -60 - 14 * Math.sin((m - 168) / 36 * Math.PI));
    const fade = clamp((E - x) / 90, 0, 1); c.lineTo(x - G.cam * par, lerp(2, y, fade));
  }
  c.lineTo(x1 - G.cam * par, 4); c.closePath(); c.fill(); c.globalAlpha = 1;
}

// mrs. pennywhistle. a face in a window, and a voice that carries. `a` is how drawn-in she is (the page can take her back)
function drawPenny(p) {
  const S = G.S, x = X.pennyWin, y = -150, w = 62, h = 56, c = Pen.c, a = p * S.pennyP;
  Pen.glow(x + w / 2, y + h / 2, 95, 80, .16 * p, '244,236,214');
  c.globalAlpha = .55 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1;
  if (a > .02) {
    const hx = x + w / 2 + clamp((G.vi.x - x - 30) * .03, -9, 9), hy = y + h - 17 - S.pennyBob, look = clamp((G.vi.x - hx) / 90, -1, 1), happy = S.pennyHappy;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    Pen.fill([hx - 22, y + h + 2, hx - 17, hy + 13, hx + 17, hy + 13, hx + 22, y + h + 2], COL.dark, Math.min(1, a * 1.5));
    Pen.shape(Pen.oval(hx, hy, 13.5, 14.5, 12, 71, .05), { w: 2.4, seed: 72, p: a });
    for (let i = 0; i < 5; i++) Pen.line(Pen.arc(hx - 12 + i * 6, hy - 15 - (i % 2) * 1.5, 3.3, 3, 0, TAU, 7), { w: 1.8, col: COL.lav, seed: 80 + i, j: .25, p: clamp(a * 2 - i * .2, 0, 1) });
    if (a > .7) for (const s of [-1, 1]) { const ex = hx + s * 5.6 + look * 1.5; Pen.line(Pen.arc(ex, hy, 4.4, 4.2, 0, TAU, 9), { w: 1.6, seed: 90 + s, j: .2, al: (a - .7) / .3 }); Pen.dot(ex + look * 1.8, hy + .5, 1.6, COL.chalk, (a - .7) / .3); }
    if (a > .85) { if (happy) Pen.line(Pen.arc(hx + look, hy + 6, 5, 4, .3, Math.PI - .3, 6), { w: 1.8, seed: 96, j: .2 }); else Pen.line([hx - 3 + look, hy + 8.5, hx + 3 + look, hy + 8], { w: 1.7, seed: 95, j: .2 }); }
    c.restore();
  }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.5, seed: 60 }); PL([x - 5, y + h + 3, x + w + 5, y + h + 3], p, { w: 1.6, seed: 61 });
}

// the house that changes its mind. first the porch is on the left, then the page decides it was on the right
function drawRedo(p) {
  const S = G.S, a = p * (1 - S.redoOut), b = S.redoIn;
  if (a > 0) house(X.redo, 200, 112, 70, a, { peak: .3, porch: 6, win: [[120, 86, 36, 30, 0]] });
  if (b > 0) house(X.redo + 10, 190, 124, 44, b, { peak: .66, porch: 120, chim: 1, win: [[22, 92, 36, 30, 1]] });
}

// the sun. a doodle of one: round, rays, a smile.
function drawSun(kind, p, x, y) {
  const pen = kind === 'pencil', o = { kind, col: pen ? null : COL.gold };
  if (!pen) Pen.glow(x, y, 130, 130, .2 * p, '246,238,214');
  Pen.line(Pen.arc(x, y, 21, 21, -.4, TAU - .2, 20), Object.assign({ w: pen ? 1.3 : 3, seed: 300, p: clamp(p * 2.2, 0, 1) }, o));
  for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + (pen ? 0 : Math.sin(RT * .7) * .08), r0 = 28, r1 = 39 + (i % 2) * 6; Pen.line([x + Math.cos(g) * r0, y + Math.sin(g) * r0, x + Math.cos(g) * r1, y + Math.sin(g) * r1], Object.assign({ w: pen ? 1.1 : 2.6, seed: 310 + i, j: .4, p: clamp(p * 3.2 - 1 - i * .12, 0, 1) }, o)); }
  if (!pen) { const q = clamp(p * 4 - 3, 0, 1); Pen.dot(x - 7, y - 4, 2.1 * q, COL.gold); Pen.dot(x + 7, y - 4, 2.1 * q, COL.gold); Pen.line(Pen.arc(x, y + 1, 10, 9, .35, Math.PI - .35, 7), { w: 2.2, col: COL.gold, seed: 330, j: .25, p: q }); }
}

// the puddle, and the bridge
function drawPuddle(p) {
  const x = X.puddle, pts = Pen.oval(x, 3, 46, 6, 16, 400, .1);
  Pen.fill(pts, '#1b1e26', p); Pen.line(pts, { close: true, w: 2, seed: 401, j: .5, p });
  Pen.line([x - 24, 3, x - 6, 2.4], { w: 1.4, col: COL.blue, seed: 402, j: .3, p, al: .8 }); Pen.line([x + 6, 5, x + 26, 4.5], { w: 1.4, col: COL.blue, seed: 403, j: .3, p, al: .8 });
}
function drawBridge(kind, p) {
  const x = X.puddle, pen = kind === 'pencil', a = Pen.arc(x, 6, 58, 20, Math.PI * 1.04, Math.PI * 1.96, 12), b = Pen.arc(x, 0, 58, 20, Math.PI * 1.04, Math.PI * 1.96, 12).map((v, i) => i % 2 ? v + 5 : v);
  if (!pen) { const poly = a.concat(); for (let i = b.length - 2; i >= 0; i -= 2) poly.push(b[i], b[i + 1]); Pen.fill(poly, COL.dark, Math.min(1, p * 1.5)); }
  Pen.line(a, { kind, w: pen ? 1.3 : 3, seed: 410, p }); Pen.line(b, { kind, w: pen ? 1.1 : 2.4, seed: 411, p });
  for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, k = Math.floor(t * 12) * 2; Pen.line([a[k], a[k + 1], b[k], b[k + 1]], { kind, w: pen ? 1 : 2, seed: 420 + i, j: .2, p: clamp(p * 8 - i, 0, 1) }); }
}

// ---------- TATER: take two's careful curls, plus a camcorder that is always recording ----------
function drawTater(a) {
  const F = FACES[a.face] || FACES.soft, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.5 : Math.sin(RT * 1.5 + 2) * .5, sd = a.seed, p = a.p;
  begin(a);
  const L = legs(a, 4.5, -36, 36, { stride: 10, w: 3 });
  shoe(a, L[0], 12, 5, { lace: COL.blue }); shoe(a, L[1], 12, 5, { lace: COL.blue });
  const c = Pen.c; c.translate(0, -bob); const sway = mv ? Math.sin(a.ph) * 2 : 0, cam = a.pose === 'cam';
  if (a.armB) armTo(a, -9, -64 - (a.shrug || 0), a.armB, 5, 3, sd + 3); else Pen.line([-9, -64, -13 - sway, -52, -11 - sway, -42], { w: 3, seed: sd + 3, p });
  const skirt = [-11, -46, 11, -46, 15, -32, -15, -32];
  Pen.shape(skirt, { w: 2.8, seed: sd + 4, p });
  const body = [-10, -68, 10, -68, 12, -44, -12, -44];
  Pen.shape(body, { w: 2.8, seed: sd + 5, p });
  Pen.hatch([-10, -68, -3, -68, -4, -44, -12, -44], { gap: 2.6, w: 1.5, col: COL.blue, seed: sd + 6, p }); Pen.hatch([4, -68, 10, -68, 12, -44, 5, -44], { gap: 2.6, w: 1.5, col: COL.blue, seed: sd + 7, p });
  if (!cam && a.armF) { armTo(a, 9, -64 - (a.shrug || 0), a.armF, -5, 3, sd + 8); camcorder(a, a.armF[0], a.armF[1] + 4, .7, sd, p, false); }
  else if (!cam) { Pen.line([9, -64, 14 + sway, -52, 12 + sway, -42], { w: 3, seed: sd + 8, p }); camcorder(a, 12 + sway, -38, .7, sd, p, false); }
  const hy = -84 + (a.face === 'sad' ? 2 : 0) + (a.headDy || 0);
  c.save(); c.translate(1 + a.lookX, hy); c.rotate((a.face === 'sad' ? .12 : 0) + a.lookY * .05 + (a.nod || 0));
  const cloud = []; for (let i = 0; i < 30; i++) { const g = Math.PI * (.6 + i / 30 * 1.82), lump = 1 + .16 * Math.abs(Math.sin(i * 1.05 + sd)), rr = 23.5 * lump; cloud.push(Math.cos(g) * rr * 1.04 - 2.5, Math.sin(g) * rr * .98 - 2 + Math.sin(RT * 2 + i) * (mv ? .5 : .15)); }
  cloud.push(9, 15, -9, 17);
  Pen.shape(cloud, { w: 2.9, seed: sd + 60, p, j: .9 });
  for (let i = 0; i < 9; i++) { const g = Math.PI * (.7 + i * .2), cx = Math.cos(g) * 19 - 2.5, cy = Math.sin(g) * 18.5 - 2; Pen.line(Pen.arc(cx, cy, 3.6, 3.4, i * 1.3, i * 1.3 + 4.6, 7), { w: 1.6, seed: sd + 70 + i, p, j: .4, al: .85 }); }
  Pen.shape(Pen.oval(0, 0, 16, 15.5, 14, sd + 9, .04), { w: 2.8, seed: sd + 10, p });
  drawEye(a, 2.5, 1, 3.9, F[0], F[1], { sd: 1 }); if (!cam) drawEye(a, 11.5, 1.2, 3.6, F[0], F[1] == null ? null : -F[1], { sd: 5 });
  drawMouth(a, 7.5, 9.5, 3.8, F[2]);
  // a big headband, tied in a bow, because subtle is for other people
  Pen.line([-15, -9, -6, -13, 4, -14.5, 13, -12], { w: 3, col: COL.blue, seed: sd + 12, j: .3, p }); Pen.line([-15, -9, -21, -15, -20, -5, -15, -9, -24, -9], { w: 2, col: COL.blue, seed: sd + 13, j: .3, p });
  if (cam) camcorder(a, 15, 0, 1, sd, p, true);
  c.restore();
  if (cam) Pen.line([9, -64, 17, -70, 15, -80], { w: 3, seed: sd + 8, p });
  c.restore();
}
// a camcorder: a dark box, a lens, and a red light that never stops
function camcorder(a, x, y, s, sd, p, up) {
  const c = Pen.c; c.save(); c.translate(x, y); c.scale(s, s);
  const box = [-4, -6, 14, -6, 14, 6, -4, 6]; Pen.shape(box, { w: 2.2, seed: sd + 80, j: .3, p, fill: '#0c0c0e' });
  Pen.shape(Pen.oval(16.5, 0, 3.4, 4.6, 9, sd + 81, .05), { w: 1.8, seed: sd + 82, j: .2, p, fill: '#0c0c0e' });
  Pen.line([0, -6, 1, -10, 7, -10, 8, -6], { w: 1.5, seed: sd + 83, j: .2, p });
  if (up && Math.sin(RT * 4.2) > -.2) Pen.dot(10, -2, 1.5, COL.red, p);
  c.restore();
}
DRAW.tater = drawTater;

// ---------- the lake, past the end of the street: drawn, and crossed out, and drawn again ----------
function drawLake(p, scrib) {
  if (p <= 0) return; const x0 = X.edge + 20, x1 = X.edge + 230;
  PL([x0, -26, x1, -28], p, { w: 1.3, seed: 3200 });
  for (let i = 0; i < 6; i++) { const y = -14 + i * 4.5, a = x0 + 20 + i * 9, b = x1 - 30 - i * 14; PL([a, y, b, y + .6], clamp(p * 2 - i * .15, 0, 1), { w: .9, seed: 3210 + i, al: .55 }); }
  for (let i = 0; i < 5; i++) PL([x0 + 4 + i * 5, -24, x0 + 2 + i * 6, -44 - (i % 2) * 8], clamp(p * 2 - .4, 0, 1), { w: .9, seed: 3220 + i }); // reeds
  PL([x0 + 90, -28, x0 + 110, -54, x0 + 140, -62, x0 + 175, -52, x0 + 200, -28], p, { w: 1.1, seed: 3230, al: .7 }); // the far hill
  for (let i = 0; i < 6; i++) { const lx = x0 + 40 + i * 28 + (i % 2) * 9, ly = -110 - (i % 3) * 32 - Math.sin(RT * .8 + i) * 3, q = clamp(p * 3 - 1 - i * .2, 0, 1); if (q <= 0) continue; PL(Pen.oval(lx, ly, 6, 7, 9, 3240 + i, .1), q, { close: true, w: 1.1, seed: 3240 + i }); PL([lx, ly + 7, lx, ly + 12], q, { w: .8, seed: 3250 + i }); } // lanterns
  // crossed out. many times.
  if (scrib > 0) for (let k = 0; k < 3; k++) {
    const pts = [], n = 11; for (let i = 0; i <= n; i++) pts.push(lerp(x0 + 6, x1 - 14, i / n) + (k * 6), (i % 2 ? -112 + k * 16 : -14 - k * 5));
    PL(pts, clamp(scrib * 3 - k, 0, 1), { w: 1.3, seed: 3300 + k * 7, j: 1.2, al: .6 });
  }
}

// ---------- the hand. pencil, huge, gentle. tip at (x,y), the arm goes up off the page ----------
// drawn in a frame where the pencil stands straight up from its tip, then leaned.
const HS = .62;
function pencilBody(p) {
  const H = (pts, o) => PL(pts, 1, Object.assign({ w: 1.5, j: .7, al: p }, o));
  Pen.fill([-5, -22, 0, 0, 5, -22, 5, -200, -5, -200], '#3a3a42', p);
  H([-5, -200, -5, -24, 0, 0, 5, -24, 5, -200], { w: 1.3, seed: 7001 }); H([-5, -22, 5, -22], { w: 1, seed: 7002 }); Pen.line([-1.5, -5, 0, 0, 1.5, -5], { w: 2.2, col: '#77768a', seed: 7003, j: .2, al: p });
  H([-5, -200, -5, -212, 5, -212, 5, -200], { w: 1.2, seed: 7004 }); Pen.hatch([-5, -212, 5, -212, 5, -218, -5, -218], { kind: 'pencil', gap: 2, w: 1, seed: 7005, al: p }); H([-5, -212, -5, -224, 5, -224, 5, -212], { close: false, w: 1.2, seed: 7006, col: COL.lav, al: .8 }); // the eraser end. it's worn down
}
// the pencil on its own, once birdie has it. tip at (x,y)
function drawBigPencil(x, y, lean, p) { const c = Pen.c; c.save(); c.translate(x, y); c.rotate(lean); c.scale(HS, HS); pencilBody(p == null ? 1 : p); c.restore(); }
function drawHand(x, y, p, lean, noPencil) {
  if (p <= 0) return; const c = Pen.c; c.save(); c.translate(x, y); c.rotate(lean); c.scale(HS, HS);
  const H = (pts, o) => PL(pts, 1, Object.assign({ w: 1.5, j: .7 }, o, { al: (o && o.al != null ? o.al : 1) * Math.min(1, p) }));
  const arm = [-46, -560, -42, -230, -40, -170, -48, -118, -36, -84, -16, -62, -8, -54, 6, -40, 22, -36, 44, -52, 60, -86, 74, -150, 80, -230, 92, -560];
  Pen.fill(arm, '#2e2e34', .92 * p);
  if (!noPencil) pencilBody(p);
  // thumb
  H([-44, -118, -32, -92, -18, -72, -8, -58, -4, -54], { seed: 7010 }); H([-4, -54, -10, -50, -24, -60, -36, -80, -48, -104], { seed: 7011 }); H([-12, -60, -9, -56], { w: 1, seed: 7012, al: .7 });
  // index finger, along the top of the pencil
  H([42, -120, 34, -96, 22, -72, 12, -54, 6, -44], { seed: 7020 }); H([6, -44, 14, -40, 26, -52, 40, -76, 56, -96], { seed: 7021 }); H([10, -50, 13, -45], { w: 1, seed: 7022, al: .7 });
  // the other fingers, curled underneath
  H([56, -96, 62, -76, 52, -58, 38, -44, 24, -36], { seed: 7030 }); H([62, -76, 70, -66, 66, -52, 54, -42], { seed: 7031, al: .8 });
  // knuckles and the back of the hand
  H([-48, -104, -46, -140, -42, -175, -42, -230], { seed: 7040 }); H([56, -96, 66, -130, 76, -175, 80, -230], { seed: 7041 });
  H([2, -128, 14, -132, 26, -128], { w: .9, seed: 7042, al: .45 }); H([30, -146, 44, -150], { w: .9, seed: 7043, al: .4 });
  // the arm, up and off the page, in a sleeve
  H([-42, -240, -44, -560], { seed: 7050 }); H([80, -240, 92, -560], { seed: 7051 }); H([-46, -300, 6, -292, 50, -296, 86, -306], { seed: 7052, al: .8 }); H([-46, -312, 86, -318], { w: 1, seed: 7053, al: .5 });
  c.restore();
  // a hair tie on her wrist, with a little heart clip on it. the only chalk on her.
  c.save(); c.translate(x, y); c.rotate(lean); c.scale(HS, HS);
  Pen.line([-43, -228, 18, -222, 80, -226], { w: 2.4, col: COL.pink, seed: 7060, j: .4, al: p });
  const ht = Pen.heart(16, -222, 7); Pen.fill(ht, COL.dark, p); Pen.hatch(ht, { gap: 1.7, w: 1.3, col: COL.pink, seed: 7061, al: p }); Pen.line(ht, { close: true, w: 2, col: COL.pink, seed: 7062, j: .25, al: p });
  c.restore();
}
function wristPos(x, y, lean) { const s = HS, lx = 16 * s, ly = -222 * s; return [x + lx * Math.cos(lean) - ly * Math.sin(lean), y + lx * Math.sin(lean) + ly * Math.cos(lean)]; }

// the eraser: an old pink school eraser, worn at one corner
function drawEraser(kind, p, x, y, rot) {
  const pen = kind === 'pencil', c = Pen.c; c.save(); c.translate(x, y); c.rotate(rot || -.18);
  const b = [-22, -9, 18, -11, 22, -6, 22, 9, -22, 10];
  if (!pen) Pen.fill(b, '#2a1d24', Math.min(1, p * 1.5));
  Pen.line(b, { kind, close: true, w: pen ? 1.3 : 3, col: pen ? null : COL.lav, seed: 7100, p });
  if (!pen) Pen.hatch(b, { gap: 3.4, w: 1.3, col: COL.lav, seed: 7101, al: .55, p });
  Pen.line([-22, -1, 22, -2], { kind, w: pen ? .9 : 1.6, col: pen ? null : COL.lav, seed: 7102, p, al: .7 });
  c.restore();
}

// eraser crumbs and the soft gray smudge it leaves. both live in street units
function rub(wx, wy, r, n) { G.smudges.push({ x: wx, y: wy, r, t: RT }); for (let i = 0; i < (n || 10); i++) G.crumbs.push({ x: wx + (Math.random() - .5) * r * 1.4, y: wy + (Math.random() - .5) * r * .6, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 40, t: RT, a: Math.random() * TAU, s: 2 + Math.random() * 3 }); Snd.sfx('erase'); }
function drawRubbings() {
  for (const m of G.smudges) { const k = (RT - m.t) / 6; if (k < 1) Pen.glow(m.x, m.y, m.r, m.r * .5, .09 * (1 - k), '210,208,225'); }
  for (const cr of G.crumbs) {
    const t = RT - cr.t, land = cr.y + cr.vy * t + 200 * t * t >= 1; let x = cr.x + cr.vx * Math.min(t, .6), y = Math.min(1, cr.y + cr.vy * t + 200 * t * t);
    const al = clamp(1 - (t - 3) / 2, 0, 1); if (al <= 0) continue;
    Pen.line([x - Math.cos(cr.a) * cr.s, y - Math.sin(cr.a) * cr.s * .5, x + Math.cos(cr.a) * cr.s, y + Math.sin(cr.a) * cr.s * .5], { kind: 'pencil', w: 1.6, seed: 7200, j: .4, still: true, al: al * (land ? .7 : 1) });
  }
}
