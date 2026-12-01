'use strict';
// THE WRONG BAG. the street at night, the things you can hide behind, the marshmallow in the orange coat.
// same rules as the morning: the world is pencil and draws itself as vi gets near. people are chalk.

COL.leo = '#9ccf86';   // bean is green. (bean is drawn with leo's drawing: beanie, legs, a skateboard he can't stop)
COL.coat = '#f2a25c';  // the orange coat. whoever's in it.
COL.bean = COL.leo;

const X = { stop: 0, cans: 300, sprink: 470, hedge: 700, car: 965, bins: 1135, fence: 1270, laund: 1440, edge: 1560 };
const REACH = 230;
// where you can hide: let go while you're behind one of these
const COVERS = [
  { x: X.cans, w: 46, h: 50, kind: 'cans' },
  { x: X.hedge, w: 92, h: 70, kind: 'hedge' },
  { x: X.car, w: 112, h: 58, kind: 'car' },
  { x: X.bins, w: 44, h: 52, kind: 'cans' }
];
const coverAt = x => COVERS.find(c => Math.abs(x - c.x) < c.w / 2 + 4);

const ITEMS = [];
function item(x0, x1, draw, dur, front) { const it = { x0, x1, draw, r: 0, dur: dur || 1.1, front }; ITEMS.push(it); return it; }
function stepWorld(dt) { const vx = G.vi.x; for (const it of ITEMS) if (it.r < 1 && it.x0 < vx + REACH && it.x1 > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur); }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
function litWindow(x, y, w, h, p, lit) {
  const c = Pen.c; if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.5, h * 1.5, .13 * p, '244,236,214'); c.globalAlpha = .45 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.2, seed: x | 0 }); PL([x + w / 2, y, x + w / 2, y + h], p, { w: .9, seed: (x | 0) + 1 });
}
function house(x, w, h, roof, p, o) {
  o = o || {}; const peak = x + w * (o.peak || .5);
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - 9, -h, peak, -h - roof, x + w + 9, -h], COL.shade, p);
  PL([x - 9, -h + 1, peak, -h - roof, x + w + 9, -h + 1], p, { w: 1.5, seed: x | 0, j: .7 });
  PL([x, -h, x, 0], p * .9, { w: 1, seed: (x | 0) + 3, al: .6 }); PL([x + w, -h, x + w, 0], p * .9, { w: 1, seed: (x | 0) + 4, al: .6 });
  if (o.door != null) PL([x + o.door, 0, x + o.door, -52, x + o.door + 26, -52, x + o.door + 26, 0], p, { w: 1.1, seed: (x | 0) + 6 });
  for (const wd of o.win || []) litWindow(x + wd[0], -wd[1], wd[2], wd[3], p, wd[4]);
}
function tree(x, h, r, p, seed) {
  PL([x - 3, 0, x - 2, -h + r * .6], p, { w: 1.2, seed }); PL([x + 4, 0, x + 2, -h + r * .6], p, { w: 1.2, seed: seed + 1 });
  const cp = Pen.oval(x, -h, r, r * .86, 22, seed + 2, .1); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.3, seed: seed + 3, j: 1.3 });
}
function lamp(x, p, on) {
  const c = Pen.c; PL([x, 0, x, -150, x + 6, -162, x + 22, -165], p, { w: 1.7, seed: x | 0 });
  if (p > .8 && on !== false) { const a = (p - .8) * 5; c.save(); const g = c.createLinearGradient(0, -160, 0, 6); g.addColorStop(0, `rgba(236,233,246,${.13 * a})`); g.addColorStop(1, 'rgba(236,233,246,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 17, -162); c.lineTo(x + 29, -162); c.lineTo(x + 78, 4); c.lineTo(x - 32, 4); c.closePath(); c.fill(); c.restore(); Pen.glow(x + 23, -160, 26, 26, .3 * a); Pen.glow(x + 23, 2, 60, 9, .12 * a); }
  Pen.shape([x + 15, -167, x + 31, -167, x + 29, -160, x + 17, -160], { kind: 'pencil', w: 1.4, seed: (x | 0) + 2, p, fill: '#e9e5da', fal: p > .8 && on !== false ? .8 : 0 });
}
function busStop(x, p) {
  PL([x - 58, 0, x - 58, -118], p, { w: 1.5, seed: 11 }); PL([x + 58, 0, x + 58, -118], p, { w: 1.5, seed: 12 });
  Pen.fill([x - 66, -118, x + 66, -118, x + 60, -128, x - 60, -128], COL.shade, p); PL([x - 66, -118, x + 66, -118, x + 60, -128, x - 60, -128], p, { close: true, w: 1.4, seed: 13 });
  PL([x - 40, -34, x + 40, -34], p, { w: 2, seed: 14 }); PL([x - 34, -34, x - 34, 0], p, { w: 1, seed: 15 }); PL([x + 34, -34, x + 34, 0], p, { w: 1, seed: 16 });
  PL([x + 74, 0, x + 74, -150], p, { w: 1.4, seed: 17 }); Pen.shape(Pen.oval(x + 74, -160, 13, 13, 12, 18), { kind: 'pencil', w: 1.3, seed: 18, p, fill: COL.shade });
  if (p > .6) Hand.write(Pen.c, 'BUS', x + 74, -155, 11, null, { kind: 'pencil', align: 'center', al: (p - .6) * 2.5 });
  if (p > .9) { Hand.write(Pen.c, 'last bus 11:15', x - 50, -78, 9, null, { kind: 'pencil', al: .7 }); }
}
// ---- covers: drawn AFTER people, so she can disappear behind them ----
function drawCans(x, p, seed) {
  for (let i = 0; i < 2; i++) {
    const cx = x - 11 + i * 22, h = i ? 46 : 50, w = 10;
    const body = [cx - w, 0, cx - w - 1, -h, cx + w + 1, -h, cx + w, 0]; Pen.fill(body, COL.shade, p);
    PL(body, p, { close: true, w: 1.6, seed: seed + i * 5 });
    PL([cx - w - 3, -h - 1, cx + w + 3, -h - 2], p, { w: 2, seed: seed + i * 5 + 1 });
    PL([cx - w + 3, -h * .35, cx + w - 3, -h * .35], p, { w: .9, seed: seed + i * 5 + 2, al: .6 }); PL([cx - w + 3, -h * .7, cx + w - 3, -h * .7], p, { w: .9, seed: seed + i * 5 + 3, al: .6 });
  }
}
function drawHedge(x, w, h, p, bean) {
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, bx = x - w / 2 + t * w, lump = Math.sin(t * Math.PI) * h + Math.sin(i * 2.7) * 5; pts.push(bx, -lump); }
  pts.push(x + w / 2, 0, x - w / 2, 0); Pen.fill(pts, COL.shade, p);
  PL(pts, p, { close: true, w: 1.6, seed: 701, j: 1.4 });
  for (let i = 0; i < 6; i++) { const g = i * 1.9, cx = x + Math.cos(g) * w * .3, cy = -h * .45 + Math.sin(g) * h * .2; PL(Pen.arc(cx, cy, 9, 6, Math.PI * 1.1, Math.PI * 1.9, 6), p, { w: 1, seed: 710 + i, al: .55 }); }
}
function drawCar(x, p, alarm) {
  const b = [x - 56, -10, x - 54, -30, x - 30, -34, x - 18, -56, x + 22, -56, x + 36, -34, x + 56, -30, x + 57, -10];
  Pen.fill(b.concat([x + 57, -10, x - 56, -10]), COL.shade, p); PL(b, p, { w: 1.7, seed: 961, close: true });
  PL([x - 14, -51, x - 4, -36, x + 16, -36, x + 18, -51], p, { w: 1, seed: 962, close: true, al: .7 });
  for (const wx of [x - 34, x + 34]) { const o = Pen.oval(wx, -9, 10, 10, 12, 963 + wx); Pen.fill(o, COL.dark, p); PL(o, p, { close: true, w: 1.6, seed: 964 + wx }); }
  if (alarm) { const on = Math.floor(RT * 6) % 2; Pen.glow(x + 54, -28, 30, 22, on ? .5 : .15, '242,162,92'); Pen.glow(x - 54, -28, 30, 22, on ? .15 : .5, '242,162,92'); }
}
function drawSprinkler(x, p, on) {
  PL([x - 70, -2, x + 70, -2], p, { w: 1, seed: 471, al: .5 });
  for (let i = 0; i < 9; i++) PL([x - 60 + i * 15, 0, x - 62 + i * 15, -6], p, { w: .8, seed: 480 + i, al: .5 });
  PL([x, 0, x, -9, x + 4, -12], p, { w: 1.6, seed: 472 });
  if (on > 0) for (let i = 0; i < 14; i++) {
    const k = (RT * 1.4 + i / 14) % 1, side = i % 2 ? 1 : -1, dist = 40 + (i % 5) * 26, ang = .9;
    const px = x + side * dist * k, py = -12 - Math.sin(k * Math.PI) * dist * ang;
    Pen.line([px, py, px + side * 2, py + 3], { w: 1.8, col: COL.blue, seed: 490 + i, j: .2, al: on * (1 - k * .4) });
  }
}
function drawFence(x, p, open) {
  for (let i = -3; i <= 3; i++) { const px = x + i * 22; if (i === 0 || i === 1) continue; PL([px, 0, px, -112], p, { w: 1.5, seed: 1270 + i }); }
  // chain link: crossed hatching in two panels, and the gate between them
  const link = (x0, x1, s) => { for (let k = 0; k < 6; k++) { PL([x0 + k * 11, 0, x0 + k * 11 + 22, -110], p, { w: .7, seed: s + k, al: .45 }); PL([x0 + k * 11 + 22, 0, x0 + k * 11, -110], p, { w: .7, seed: s + 20 + k, al: .45 }); } };
  link(x - 66, x - 22, 1300); link(x + 22, x + 66, 1340);
  PL([x - 70, -112, x - 22, -112], p, { w: 1.4, seed: 1380 }); PL([x + 22, -112, x + 70, -112], p, { w: 1.4, seed: 1381 });
  // the gate
  const g = open || 0, gw = 44 * Math.cos(g * 1.25), gx = x - 22;
  PL([gx, 0, gx, -104, gx + gw, -104 - g * 6, gx + gw, 2 - g * 4], p, { w: 1.8, seed: 1390, close: true });
  PL([gx, -52, gx + gw, -54 - g * 3], p, { w: 1, seed: 1391, al: .6 });
  if (p > .7 && Math.abs(gw) > 10) { const c = Pen.c; c.save(); c.translate(gx + gw * .5, -66); c.scale(gw / 44, 1); Pen.shape([-13, -8, 13, -8, 13, 6, -13, 6], { kind: 'pencil', w: 1.2, seed: 1392, p, fill: '#e9e5da', fal: .85 }); Hand.write(c, 'PUSH', 0, 4, 11, null, { align: 'center', col: COL.dark }); c.restore(); }
  Pen.shape([gx + gw - 5, -60, gx + gw + 3, -60, gx + gw + 3, -50, gx + gw - 5, -50], { kind: 'pencil', w: 1.2, seed: 1393, p }); // the padlock that isn't locking anything
}
function drawLaundromat(x, p) {
  const w = 230, h = 170; Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); PL([x - 4, -h, x + w + 4, -h], p, { w: 1.6, seed: 1441 });
  PL([x, -h, x, 0], p, { w: 1.1, seed: 1442, al: .7 }); PL([x + w, -h, x + w, 0], p, { w: 1.1, seed: 1443, al: .7 });
  // the big window, warm inside, a row of dryers
  const wx = x + 20, wy = -112, ww = 150, wh = 84, c = Pen.c;
  if (p > .5) { const a = (p - .5) * 2; Pen.glow(wx + ww / 2, wy + wh / 2, ww * .9, wh * 1.2, .18 * a, '244,236,214'); c.globalAlpha = .3 * a; c.fillStyle = '#cfc7b4'; c.fillRect(wx, wy, ww, wh); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) PL(Pen.oval(wx + 22 + i * 36, wy + 52, 11, 11, 12, 1450 + i), p, { close: true, w: 1, seed: 1450 + i, al: .8 }); }
  PL([wx, wy, wx + ww, wy, wx + ww, wy + wh, wx, wy + wh], p, { close: true, w: 1.4, seed: 1444 });
  PL([x + 186, 0, x + 186, -64, x + 214, -64, x + 214, 0], p, { w: 1.2, seed: 1445 });
  // the sign: the only neon in town
  if (p > .7) { const a = (p - .7) * 3.3, fl = Math.sin(RT * 23) > .93 ? .4 : 1; Pen.glow(x + w / 2, -142, 110, 26, .22 * a * fl, '170,210,236'); Hand.write(c, 'OPEN 24 HRS', x + w / 2, -134, 22, null, { align: 'center', col: COL.blue, al: a * fl }); }
}

// ---------- the coat ----------
// a big puffy orange coat with the hood up, a flashlight, and no face you can see. not scary: a marshmallow with a grudge.
function drawCoat(a) {
  const sd = a.seed, p = a.p, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.6 : Math.sin(RT * 1.3) * .6;
  begin(a); const c = Pen.c;
  const L = legs(a, 7, -26, 26, { stride: 8, w: 3.6 }); shoe(a, L[0], 15, 6.5, {}); shoe(a, L[1], 15, 6.5, {});
  c.translate(0, -bob);
  // the puff: three fat rings stacked
  const rings = [[-25, 26, 12], [-47, 27, 12], [-69, 24, 11]];
  Pen.line([-20, -74, -30, -52, -26, -36], { w: 6, seed: sd + 3, p }); // back arm, puffy
  for (let i = 0; i < 3; i++) { const [y, rx, ry] = rings[i], o = Pen.oval(0, y, rx, ry, 16, sd + 10 + i, .06); Pen.shape(o, { w: 3, seed: sd + 20 + i, p }); Pen.hatch(Pen.oval(-2, y - 1, rx * .7, ry * .55, 12, sd + 30 + i), { gap: 2.6, w: 1.5, col: COL.coat, seed: sd + 40 + i, p }); }
  // the hood: a dark hole where a face should be. two little eyes, that's all you get
  const hood = Pen.oval(2, -94, 19, 18, 16, sd + 50, .05); Pen.shape(hood, { w: 3, seed: sd + 51, p }); Pen.hatch(hood, { gap: 2.4, w: 1.4, col: COL.coat, seed: sd + 52, p, al: .7 });
  const hole = Pen.oval(7, -92, 11, 12, 12, sd + 53, .05); Pen.fill(hole, '#0b0b0d', p); Pen.line(hole, { close: true, w: 1.8, seed: sd + 54, p, j: .3 });
  if (a.blinkT > 0) { Pen.dot(4 + a.lookX, -94, 1.6, COL.chalk, p); Pen.dot(11 + a.lookX, -94, 1.6, COL.chalk, p); }
  // front arm and the flashlight
  const aim = a.aim || 0; c.save(); c.translate(14, -68); c.rotate(aim);
  Pen.line([0, 0, 12, 4, 22, 0], { w: 6, seed: sd + 60, p });
  Pen.shape([20, -4, 34, -6, 34, 5, 20, 3], { w: 2.2, seed: sd + 61, p, fill: '#3a3a40' });
  c.restore();
  if (a.wet > 0) wetDrips(a, -22, 22, -20);
  c.restore();
}
const flashAt = a => { const g = a.aim || 0, cs = Math.cos(g), sn = Math.sin(g); return [a.x + (14 + 34 * cs) * a.f, a.y - 68 + 34 * sn - 0]; };

// ---------- things from the bag ----------
function drawChicken(x, y, s, p, rot) {
  const c = Pen.c; c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s);
  const body = [-10, 2, -12, -6, -6, -10, 4, -9, 8, -16, 12, -20, 16, -18, 15, -13, 19, -11, 14, -9, 12, -3, 6, 4, -4, 6];
  Pen.shape(body, { w: 2.2, seed: 501, p, fill: COL.dark }); Pen.hatch(body, { gap: 2.2, w: 1.2, seed: 502, p, al: .8 });
  Pen.line([14, -21, 15, -25, 17, -22], { w: 1.8, col: COL.red, seed: 503, p }); Pen.dot(13.5, -16, 1, COL.dark, p);
  Pen.line([-2, 6, -3, 13, -6, 14], { w: 1.4, seed: 504, p }); Pen.line([3, 6, 3, 13, 0, 14], { w: 1.4, seed: 505, p });
  c.restore();
}
function drawWalkie(x, y, s, p, live) {
  const c = Pen.c; c.save(); c.translate(x, y); c.scale(s, s);
  Pen.shape([-7, -12, 7, -12, 7, 12, -7, 12], { w: 2.2, seed: 511, p }); Pen.line([4, -12, 4, -26], { w: 2.2, seed: 512, p });
  for (let i = 0; i < 3; i++) Pen.line([-4, -6 + i * 3, 4, -6 + i * 3], { w: 1, seed: 513 + i, p, al: .7 });
  Pen.dot(0, 6, 2, live ? COL.coat : COL.chalk, p);
  if (live) { Pen.glow(0, 6, 10, 10, .5, '242,162,92'); }
  c.restore();
}
function drawTape(x, y, s, p) {
  const c = Pen.c; c.save(); c.translate(x, y); c.scale(s, s);
  Pen.shape([-20, -12, 20, -12, 20, 12, -20, 12], { w: 2.2, seed: 521, p });
  Pen.shape([-15, -9, 15, -9, 15, -1, -15, -1], { w: 1.2, seed: 522, p, fill: '#e9e5da', fal: .9 * p });
  if (p > .7) Hand.write(c, "DON'T PLAY THIS", 0, -3, 6.2, null, { align: 'center', col: COL.dark });
  Pen.line(Pen.oval(-8, 5, 3.2, 3.2, 8, 523), { close: true, w: 1.4, seed: 523, p }); Pen.line(Pen.oval(8, 5, 3.2, 3.2, 8, 524), { close: true, w: 1.4, seed: 524, p });
  c.restore();
}
// the bag. not hers. same black, same size. a white V scrawled on it by somebody else's hand
function drawBag(x, y, s, p, open) {
  const c = Pen.c; c.save(); c.translate(x, y); c.scale(s, s);
  const b = [-13, 0, -14, -26, -9, -32, 9, -32, 14, -26, 13, 0]; Pen.shape(b, { w: 2.4, seed: 531, p });
  Pen.line([-8, -32, -6, -38, 6, -38, 8, -32], { w: 2, seed: 532, p });
  if (open) Pen.line([-11, -27, 0, -31 - open * 4, 11, -27], { w: 1.8, seed: 533, p });
  Pen.line([-5, -20, 0, -10, 5, -20], { w: 1.8, seed: 534, p, al: .85 });
  c.restore();
}
