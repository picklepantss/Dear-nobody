'use strict';
// maple street, in pencil. it draws itself around vi as she walks.

const X = { viHouse: -270, viDoor: -150, hedge1: -10, sign: 58, mail: 160, tree1: 250, okaHouse: 520, oka: 470, hedge2: 545, lamp: 650, tHouse: 760, tDoor: 790, tWin: 896, tree2: 1060, pole: 1240, edge: 1380 };
const WIN = { x0: 896, x1: 950, y0: -194, y1: -134 };
const REACH = 210, ITEMS = [], FRONT = [];
function item(x0, x1, draw, dur, front) { const it = { x0, x1, draw, r: 0, dur: dur || 1 }; (front ? FRONT : ITEMS).push(it); return it; }
function stepWorld(dt, x) { for (const L of [ITEMS, FRONT]) for (const it of L) if (it.r < 1 && it.x0 < x + REACH && it.x1 > x - REACH * 1.6) it.r = Math.min(1, it.r + dt / it.dur); }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
function win(x, y, w, h, p, lit) {
  const c = Pen.c; if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.4, h * 1.4, .12 * p, '246,236,212'); c.globalAlpha = .42 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.2, seed: x | 0 }); PL([x + w / 2, y, x + w / 2, y + h], p, { w: .9, seed: (x | 0) + 1 }); PL([x, y + h / 2, x + w, y + h / 2], p, { w: .8, seed: (x | 0) + 2, al: .6 });
}
function house(x, w, h, roof, p, o) {
  o = o || {}; const peak = x + w * (o.peak || .5);
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - 10, -h, peak, -h - roof, x + w + 10, -h], COL.shade, p);
  PL([x - 10, -h + 1, peak, -h - roof, x + w + 10, -h + 1], p, { w: 1.6, seed: x | 0, j: .7 });
  PL([x, -h, x, 0], p, { w: 1, seed: (x | 0) + 3, al: .65 }); PL([x + w, -h, x + w, 0], p, { w: 1, seed: (x | 0) + 4, al: .65 });
  if (o.chim) PL([peak + w * .22, -h - roof * .5, peak + w * .22, -h - roof - 6, peak + w * .22 + 13, -h - roof - 6, peak + w * .22 + 13, -h - roof * .28], p, { w: 1.1, seed: (x | 0) + 5 });
  if (o.floor) PL([x, -o.floor, x + w, -o.floor], p, { w: .8, seed: (x | 0) + 6, al: .4 });
  for (const wd of o.win || []) win(x + wd[0], -wd[1], wd[2], wd[3], p, wd[4]);
}
// a door that can be thrown open. k: 0 shut .. 1 wide open
function door(x, w, h, p, k) {
  const c = Pen.c;
  if (k > 0) { c.globalAlpha = p; c.fillStyle = '#0e0e11'; c.fillRect(x, -h, w, h); c.globalAlpha = 1; const dw = w * (1 - k * .8); PL([x, 0, x, -h, x - dw * .9 * k, -h - 4 * k, x - dw * .9 * k, 4 * k], p, { close: true, w: 1.4, seed: (x | 0) + 9 }); }
  else { PL([x, 0, x, -h, x + w, -h, x + w, 0], p, { w: 1.3, seed: (x | 0) + 9 }); Pen.dot(x + w - 5, -h * .48, 1.4 * p, COL.pencil); }
}
function tree(x, h, r, p, seed) {
  PL([x - 3, 0, x - 2, -h + r * .6], p, { w: 1.2, seed }); PL([x + 4, 0, x + 2, -h + r * .6], p, { w: 1.2, seed: seed + 1 });
  const cp = Pen.oval(x, -h, r, r * .86, 22, seed + 2, .1); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.3, seed: seed + 3, j: 1.3 });
  for (let i = 0; i < 4; i++) { const g = i * 1.7 + seed, cx = x + Math.cos(g) * r * .42, cy = -h + Math.sin(g) * r * .36; PL(Pen.arc(cx, cy, r * .26, r * .2, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1, seed: seed + 10 + i, al: .5 }); }
}
function fence(x0, x1, p, seed) { for (let x = x0, i = 0; x <= x1; x += 13, i++) PL([x, 0, x, -26, x + 3, -30, x + 6, -26, x + 6, 0], p, { w: 1, seed: seed + i, al: .75 }); PL([x0 - 4, -17, x1 + 10, -17], p, { w: 1, seed: seed + 99, al: .75 }); }
function hedge(x0, x1, h, p, seed, shake) {
  const pts = [], n = Math.round((x1 - x0) / 7); pts.push(x0, 0);
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(x0, x1, t), bump = Math.abs(Math.sin(i * 1.9 + seed)) * 6; pts.push(x + (shake ? Math.sin(RT * 40 + i) * shake : 0), -h * Math.sin(Math.PI * (.15 + t * .7)) - bump + (shake ? Math.cos(RT * 37 + i) * shake : 0)); }
  pts.push(x1, 0);
  Pen.fill(pts, '#1c1c20', p); PL(pts, p, { w: 1.5, seed, j: 1.1 });
  for (let i = 0; i < 6; i++) { const x = lerp(x0 + 6, x1 - 6, i / 5), y = -h * .5 + Math.sin(i * 2.3 + seed) * h * .2; PL(Pen.arc(x, y, 4, 3, Math.PI, TAU, 5), p, { w: .9, seed: seed + 20 + i, al: .5 }); }
}
function lamp(x, p) { PL([x, 0, x, -150, x + 6, -162, x + 22, -165], p, { w: 1.7, seed: x | 0 }); Pen.shape([x + 15, -167, x + 31, -167, x + 29, -160, x + 17, -160], { kind: 'pencil', w: 1.4, seed: (x | 0) + 2, p, fill: COL.shade }); }
function mailbox(x, p) { PL([x, 0, x, -36], p, { w: 1.6, seed: x | 0 }); Pen.shape([x - 12, -36, x - 12, -48, x - 6, -54, x + 8, -54, x + 13, -48, x + 13, -36], { kind: 'pencil', w: 1.4, seed: (x | 0) + 1, p, fill: COL.shade }); PL([x + 13, -48, x + 18, -54, x + 18, -42], p, { w: 1.2, seed: (x | 0) + 2 }); }

function buildWorld() {
  ITEMS.length = 0; FRONT.length = 0;
  for (let x = -420; x < X.edge + 200; x += 100) item(x, x + 100, p => Pen.line([x, 0, x + 100, 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .5);
  // vi's house
  item(-430, -110, p => { house(-290, 200, 128, 60, p, { win: [[24, 104, 42, 34, 1], [146, 104, 36, 34, 0]], chim: 1 }); door(X.viDoor, 30, 56, p, G.door1); }, 1.2);
  item(-30, 100, p => { PL([X.sign, 0, X.sign, -38], p, { w: 1.4, seed: 58 }); PL([X.sign - 26, -38, X.sign + 26, -39, X.sign + 26, -64, X.sign - 26, -63], p, { close: true, w: 1.3, seed: 59 }); if (p > .6) { Pen.c.globalAlpha = (p - .6) * 2.5; Hand.write(Pen.c, 'ROCKS $5', X.sign, -53, 10, null, { col: C.pig, align: 'center' }); Hand.write(Pen.c, 'secrets $$$', X.sign, -42, 8, null, { kind: 'pencil', align: 'center' }); Pen.c.globalAlpha = 1; } }, 1);
  item(-40, 40, p => hedge(X.hedge1 - 34, X.hedge1 + 34, 44, p, 11, G.shake1), 1, true);
  item(X.mail - 20, X.mail + 20, p => mailbox(X.mail, p), .8);
  item(X.tree1 - 60, X.tree1 + 60, p => { tree(X.tree1, 124, 50, p, 250); fence(X.tree1 + 50, X.tree1 + 140, p, 400); }, 1.2);
  // mr. okafor's: a neat house, a perfect lawn, a hedge
  item(X.okaHouse - 140, X.okaHouse + 80, p => { house(X.okaHouse - 120, 190, 140, 48, p, { win: [[22, 112, 40, 36, 1], [130, 112, 40, 36, 0]] }); door(X.okaHouse - 30, 28, 56, p, 0); for (let i = 0; i < 12; i++) PL([X.okaHouse - 200 + i * 16, 0, X.okaHouse - 198 + i * 16, -5], p, { w: .9, seed: 700 + i, al: .6 }); }, 1.3);
  item(X.hedge2 - 40, X.hedge2 + 40, p => hedge(X.hedge2 - 32, X.hedge2 + 32, 50, p, 23, G.shake2), 1, true);
  item(X.lamp, X.lamp + 30, p => lamp(X.lamp, p), .8);
  // tater's: tall, two floors, a window that opens
  item(X.tHouse - 20, X.tHouse + 230, p => {
    house(X.tHouse, 210, 222, 66, p, { floor: 112, win: [[150, 92, 40, 40, 1], [34, 192, 40, 50, 0]] });
    door(X.tDoor, 30, 60, p, G.door2);
    const c = Pen.c, k = G.win, w = WIN.x1 - WIN.x0, h = WIN.y1 - WIN.y0;
    c.globalAlpha = p; c.fillStyle = k > 0 ? '#0e0e11' : '#26262c'; c.fillRect(WIN.x0, WIN.y0, w, h); c.globalAlpha = 1;
    if (k > 0) { PL([WIN.x0, WIN.y0, WIN.x0 - w * .45 * k, WIN.y0 - 6, WIN.x0 - w * .45 * k, WIN.y1 + 6, WIN.x0, WIN.y1], p, { close: true, w: 1.3, seed: 901 }); PL([WIN.x1, WIN.y0, WIN.x1 + w * .45 * k, WIN.y0 - 6, WIN.x1 + w * .45 * k, WIN.y1 + 6, WIN.x1, WIN.y1], p, { close: true, w: 1.3, seed: 902 }); }
    else { PL([WIN.x0 + w / 2, WIN.y0, WIN.x0 + w / 2, WIN.y1], p, { w: 1, seed: 903 }); }
    PL([WIN.x0, WIN.y0, WIN.x1, WIN.y0, WIN.x1, WIN.y1, WIN.x0, WIN.y1], p, { close: true, w: 1.5, seed: 904 });
    PL([WIN.x0 - 5, WIN.y1, WIN.x1 + 5, WIN.y1], p, { w: 2, seed: 905 });
    if (!G.catGone && p > .5) drawCat({ x: WIN.x1 - 8, y: WIN.y1, f: -1, rot: 0 });
  }, 1.4);
  item(X.tHouse + 210, X.tHouse + 330, p => fence(X.tHouse + 220, X.tHouse + 320, p, 990), .9);
  item(X.tree2 - 50, X.tree2 + 50, p => tree(X.tree2 + 40, 140, 54, p, 1060), 1.2);
  // the pole with the poster, and something folded under it
  item(X.pole - 40, X.pole + 40, p => {
    PL([X.pole, 0, X.pole, -220], p, { w: 2, seed: 1240 }); PL([X.pole - 18, -204, X.pole + 18, -206], p, { w: 1.5, seed: 1241 });
    const c = Pen.c, x0 = X.pole - 25, y0 = -168;
    Pen.shape([x0, y0, x0 + 50, y0 - 2, x0 + 51, y0 + 70, x0 + 1, y0 + 71], { kind: 'pencil', w: 1.3, seed: 1242, p, fill: '#34343a', fal: p });
    if (p > .5) { c.globalAlpha = (p - .5) * 2; Hand.write(c, "SUMMER'S END", X.pole, y0 + 10, 7.4, null, { align: 'center' }); Hand.write(c, 'FAIR', X.pole, y0 + 19, 9, null, { align: 'center' }); Hand.write(c, 'talent show · 8pm', X.pole, y0 + 28, 6, null, { kind: 'pencil', align: 'center' });
      Hand.write(c, '1. yo-yo kid', x0 + 5, y0 + 40, 6.4, null, { kind: 'pencil' }); Hand.write(c, '2. VI!!!', x0 + 5, y0 + 50, 7.6, null, { col: C.tater }); Hand.write(c, '3. a goat', x0 + 5, y0 + 61, 6.4, null, { kind: 'pencil' });
      const ht = Pen.heart(x0 + 22, y0 + 47, 9); Pen.line(ht, { close: true, w: 1.3, col: C.tater, seed: 1250, j: .6 }); c.globalAlpha = 1; }
    if (!G.noteTaken) { Pen.shape([X.pole - 9, -86, X.pole + 9, -87, X.pole + 10, -74, X.pole - 8, -73], { kind: 'pencil', w: 1.2, seed: 1260, p, fill: '#d9d5c8', fal: p * .85 }); if (p > .8) Hand.write(c, 'vi', X.pole, -77, 7, null, { kind: 'pencil', align: 'center', col: '#55525e' }); }
  }, 1.3);
}

// far away: hills, roofs, and the fair's wheel. no outlines.
function drawFar(cam, S, al) {
  const c = Pen.c, par = .3, vw = W / S, x0 = cam.x * par - vw / 2 - 20, x1 = x0 + vw + 40;
  c.globalAlpha = al; c.fillStyle = '#26262b'; c.beginPath(); c.moveTo(x0, 6);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) { let y = -44 - 14 * Math.sin(x * .0052) - 8 * Math.sin(x * .013 + 2); const m = ((x % 230) + 230) % 230; if (m > 60 && m < 128) y = Math.min(y, -56 - (34 - Math.abs(m - 94)) * .7); c.lineTo(x, y); }
  c.lineTo(x1 + 12, 6); c.closePath(); c.fill();
  // the ferris wheel at the fair, tonight's whole problem
  const fx = 330, fy = -86, R = 34, rot = RT * .08; Pen.line([fx - 18, -40, fx, fy, fx + 18, -40], { kind: 'pencil', w: 1, seed: 77, al: .4 * al });
  const ring = Pen.oval(fx, fy, R, R, 30, 78, .01); Pen.line(ring, { kind: 'pencil', close: true, w: 1, seed: 79, al: .4 * al });
  for (let i = 0; i < 8; i++) { const g = rot + i / 8 * TAU; Pen.line([fx, fy, fx + Math.cos(g) * R, fy + Math.sin(g) * R], { kind: 'pencil', w: .7, seed: 80 + i, al: .4 * al }); Pen.dot(fx + Math.cos(g) * R, fy + Math.sin(g) * R + 4, 2.4, i % 2 ? C.tater : COL.pencil, .5 * al); }
  c.globalAlpha = 1;
}
function drawSun(x, y, al) { const c = Pen.c; Pen.glow(x, y, 120, 120, .1 * al, '250,240,220'); Pen.line(Pen.oval(x, y, 22, 22, 18, 41, .03), { close: true, w: 2.2, seed: 42, al: .8 * al }); for (let i = 0; i < 10; i++) { const g = i / 10 * TAU + RT * .1; Pen.line([x + Math.cos(g) * 30, y + Math.sin(g) * 30, x + Math.cos(g) * 40, y + Math.sin(g) * 40], { w: 1.6, seed: 43 + i, al: .6 * al }); } }
