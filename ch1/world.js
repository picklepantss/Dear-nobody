'use strict';
// hollow lake. the world is thin pencil and draws itself as vi walks; people and the things they touch are chalk.
// one long strip: vi's house, maple row, tater's, main street, the boardwalk, the boathouse. her room is its own little page.

const X = {
  viHouse: -150, lamp1: 70, gossip: 470, sprinkler: 690, pole1: 860, pole2: 1110, cat: 1180, taterHouse: 1300, taterDoor: 1340, taterWin: 1425, tramp: 1560,
  lamp2: 1700, mainSign: 1770, bakery: 1830, post: 2030, shop: 2190, rack: 2450, car: 2640, run: 2390,
  board: 2820, hotdog: 2960, bench: 3170, gulls: 3330, fisher: 3460, tower: 3640, tape: 3860, ruins: 3960, dock: 4140, edge: 4300
};
const REACH = 200;
let ITEMS = [], NAMED = {};
function item(x0, x1, draw, dur, name, front) { const it = { x0, x1, draw, r: 0, dur: dur || 1.1, front }; ITEMS.push(it); if (name) NAMED[name] = it; return it; }
function stepWorld(dt) { const vx = G.vi.x; for (const it of ITEMS) if (it.r < 1 && it.x0 < vx + REACH && it.x1 > vx - REACH * 1.6) it.r = Math.min(1, it.r + dt / it.dur); }
function revealAll(x0, x1) { for (const it of ITEMS) if (it.x1 > x0 && it.x0 < x1) it.r = 1; }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
const night = () => G.tod === 'night';
function litWindow(x, y, w, h, p, lit) {
  const c = Pen.c; lit = lit && (night() || G.tod === 'dusk' || G.tod === 'morning' || lit === 2);
  if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.5, h * 1.5, .13 * p, '244,236,214'); c.globalAlpha = .5 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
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
  const sway = Math.sin(RT * .8 + seed) * 1.5;
  const cp = Pen.oval(x + sway, -h, r, r * .86, 22, seed + 2, .1); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.3, seed: seed + 3, j: 1.3 });
  for (let i = 0; i < 4; i++) { const g = i * 1.7 + seed, cx = x + sway + Math.cos(g) * r * .42, cy = -h + Math.sin(g) * r * .36; PL(Pen.arc(cx, cy, r * .26, r * .2, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1, seed: seed + 10 + i, al: .5 }); }
}
function fence(x0, x1, p, seed) { for (let x = x0, i = 0; x <= x1; x += 13, i++) PL([x, 0, x, -26, x + 3, -30, x + 6, -26, x + 6, 0], p, { w: 1, seed: seed + i, al: .75 }); PL([x0 - 4, -17, x1 + 10, -17], p, { w: 1, seed: seed + 99, al: .75 }); }
function lamp(x, p) {
  const c = Pen.c; PL([x, 0, x, -150, x + 6, -162, x + 22, -165], p, { w: 1.7, seed: x | 0 });
  const on = night() || G.tod === 'dusk';
  if (on && p > .8) { const a = (p - .8) * 5; c.save(); const g = c.createLinearGradient(0, -160, 0, 6); g.addColorStop(0, `rgba(236,233,246,${.15 * a})`); g.addColorStop(1, 'rgba(236,233,246,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 17, -162); c.lineTo(x + 29, -162); c.lineTo(x + 78, 4); c.lineTo(x - 32, 4); c.closePath(); c.fill(); c.restore(); Pen.glow(x + 23, -160, 26, 26, .34 * a); Pen.glow(x + 23, 2, 60, 9, .13 * a); }
  Pen.shape([x + 15, -167, x + 31, -167, x + 29, -160, x + 17, -160], { kind: 'pencil', w: 1.4, seed: (x | 0) + 2, p, fill: '#e9e5da', fal: on && p > .8 ? .85 : 0 });
}
const wireY = x => { const t = (x - X.pole1) / (X.pole2 - X.pole1); return -196 + 30 * Math.sin(Math.PI * clamp(t, 0, 1)); };
function pole(x, p) { PL([x, 0, x, -214], p, { w: 1.8, seed: x | 0 }); PL([x - 16, -197, x + 16, -199], p, { w: 1.5, seed: (x | 0) + 1 }); }
// a word painted on a sign, in pencil capitals
function signText(str, x, y, sz, p, col) { if (p < .5) return; Hand.write(Pen.c, str, x, y, sz, Math.floor((p - .5) * 2 * str.length * 1.2), { kind: col ? 'chalk' : 'pencil', col, align: 'center', al: .9 }); }

function buildWorld() {
  ITEMS = []; NAMED = {};
  for (let x = -330; x < X.board; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.board, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .7);
  // the boardwalk: planks, on posts, over the shallows
  for (let x = X.board; x < X.edge; x += 110) item(x, x + 110, p => { Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .6, p, al: .92 }); PL([x, 6, x + 110, 6], p, { w: 1, seed: (x | 0) + 1, al: .5 }); for (let k = 0; k < 110; k += 18) PL([x + k, 0, x + k, 6], p, { w: .8, seed: (x | 0) + k, al: .45 }); PL([x + 30, 6, x + 30, 40], p, { w: 1.3, seed: (x | 0) + 7, al: .5 }); PL([x + 85, 6, x + 85, 40], p, { w: 1.3, seed: (x | 0) + 8, al: .5 }); }, .7);
  // vi's house
  item(-330, -40, p => { house(-300, 220, 140, 66, p, { door: 150, win: [[30, 116, 48, 38, 1], [96, 116, 40, 38, 0]], chim: 1 }); PL([-300 + 150 - 14, 0, -300 + 150 - 14, -8, -300 + 150 + 40, -8, -300 + 150 + 40, 0], p, { w: 1.2, seed: 33 }); }, 1.3, 'viHouse');
  item(-40, 30, p => { PL([0, 0, 0, -40], p, { w: 1.4, seed: 41 }); Pen.shape([-12, -40, -12, -54, -6, -60, 8, -60, 12, -54, 12, -40], { kind: 'pencil', w: 1.4, seed: 42, p, fill: COL.shade }); Hand.write(Pen.c, '12', 0, -45, 11, null, { kind: 'pencil', align: 'center', al: p * .8 }); }, 1);
  item(X.lamp1, X.lamp1 + 30, p => lamp(X.lamp1, p), .9);
  item(170, 360, p => { fence(176, 352, p, 300); tree(300, 128, 50, p, 310); });
  item(X.gossip - 40, X.gossip + 60, p => { PL([X.gossip + 40, 0, X.gossip + 40, -42], p, { w: 1.4, seed: 471 }); Pen.shape([X.gossip + 28, -42, X.gossip + 28, -56, X.gossip + 52, -56, X.gossip + 52, -42], { kind: 'pencil', w: 1.4, seed: 472, p, fill: COL.shade }); }, 1);
  item(540, 820, p => { house(560, 190, 108, 54, p, { door: 120, win: [[24, 86, 36, 30, 0], [70, 86, 36, 30, 1]] }); fence(540, 552, p, 545); }, 1.3);
  item(X.pole1, X.pole1 + 10, p => pole(X.pole1, p), .8);
  item(X.pole1, X.pole2, p => { const a = []; for (let x = X.pole1; x <= X.pole2; x += 14) a.push(x, wireY(x)); PL(a, p, { w: 1, seed: 480, j: .3 }); }, 1.4, 'wire');
  item(X.pole2, X.pole2 + 10, p => pole(X.pole2, p), .8);
  item(920, 1120, p => { tree(990, 150, 60, p, 990); fence(1080, 1250, p, 1080); }, 1.2);
  // tater's house: loud, like her. a trampoline, a flamingo with one leg, wind chimes made of forks
  item(X.taterHouse - 40, X.taterHouse + 240, p => {
    house(X.taterHouse, 200, 150, 64, p, { door: 40, peak: .55, chim: 1, win: [[30, 120, 40, 34, 1]] });
    drawTaterWindow(p);
    // fork chimes on the porch
    for (let i = 0; i < 5; i++) { const x = X.taterHouse + 74 + i * 6, sw = Math.sin(RT * 2.2 + i) * 2.5 * (1 + G.chime); PL([x, -60, x + sw, -40], p, { w: .9, seed: 1300 + i }); PL([x + sw - 1.5, -40, x + sw, -33, x + sw + 1.5, -40], p, { w: .9, seed: 1310 + i }); }
    PL([X.taterHouse + 70, -60, X.taterHouse + 104, -60], p, { w: 1.1, seed: 1320 });
  }, 1.5, 'tater');
  item(X.tramp - 60, X.tramp + 120, p => {
    const x = X.tramp; PL([x - 40, -22, x + 40, -22], p, { w: 1.6, seed: 1500 }); PL(Pen.arc(x, -22, 40, 6, 0, Math.PI, 10), p, { w: 1, seed: 1501, al: .7 }); for (const k of [-34, -10, 14, 36]) PL([x + k, -22, x + k + (k % 3), 0], p, { w: 1.2, seed: 1502 + k });
    // the flamingo
    const fx = x + 86; PL([fx, 0, fx + 1, -26], p, { w: 1, seed: 1510 }); Pen.shape(Pen.oval(fx + 2, -32, 9, 6, 10, 1511), { kind: 'pencil', w: 1.3, seed: 1512, p, fill: COL.shade }); PL([fx + 9, -34, fx + 12, -48, fx + 16, -46, fx + 18, -42], p, { w: 1.2, seed: 1513 }); Pen.line([fx + 16, -46, fx + 21, -43], { w: 1.6, col: C.mum, seed: 1514, p, j: .2 });
  }, 1.2);
  // laundry
  item(1520, 1680, p => { PL([1540, -70, 1660, -64], p, { w: .9, seed: 1530 }); for (let i = 0; i < 4; i++) { const x = 1552 + i * 28, f = Math.sin(RT * 2.6 + i) * 3; PL([x, -69 + i * 1.2, x + 16 + f, -68 + i * 1.2, x + 14 + f * 1.6, -46 + i * 1.2, x + 1 + f * .4, -48 + i * 1.2], p, { close: true, w: 1, seed: 1531 + i, al: .8 }); } PL([1540, -70, 1540, 0], p, { w: 1.2, seed: 1540 }); PL([1660, -64, 1660, 0], p, { w: 1.2, seed: 1541 }); }, 1.1);
  item(X.lamp2, X.lamp2 + 30, p => lamp(X.lamp2, p), .9);
  item(X.mainSign - 20, X.mainSign + 40, p => { PL([X.mainSign, 0, X.mainSign, -120], p, { w: 1.4, seed: 1771 }); Pen.shape([X.mainSign - 4, -124, X.mainSign + 62, -122, X.mainSign + 66, -112, X.mainSign + 62, -102, X.mainSign - 4, -104], { kind: 'pencil', w: 1.3, seed: 1772, p, fill: COL.shade }); signText('main st', X.mainSign + 30, -108, 14, p); }, 1);
  // main street. shops with names somebody thought were very clever
  item(X.bakery - 20, X.bakery + 190, p => { house(X.bakery, 170, 150, 0, p, { win: [[16, 90, 60, 50, 2], [100, 90, 50, 50, 0]] }); Pen.shape([X.bakery - 6, -150, X.bakery + 176, -150, X.bakery + 176, -170, X.bakery - 6, -170], { kind: 'pencil', w: 1.2, seed: 1841, p, fill: COL.shade }); signText('loafers', X.bakery + 85, -154, 17, p); drawBakerySign(p); }, 1.3, 'bakery');
  item(X.post - 10, X.post + 150, p => { house(X.post, 130, 130, 26, p, { door: 50, win: [[10, 100, 30, 30, 0], [92, 100, 30, 30, 0]] }); signText('post office', X.post + 65, -104, 12, p); }, 1.2);
  item(X.shop - 20, X.shop + 250, p => drawShop(p), 1.5, 'shop');
  item(X.rack - 30, X.rack + 110, p => drawRack(p), 1.1, 'rack');
  item(X.car - 120, X.car + 120, p => { tree(X.car + 70, 160, 62, p, 2710); }, 1.2);
  // the lake behind the boardwalk, and its railing
  item(X.board - 40, X.board + 40, p => { PL([X.board - 30, 0, X.board - 30, -34, X.board + 20, -34], p, { w: 1.3, seed: 2801 }); signText('boardwalk', X.board, -40, 12, p); }, 1);
  item(X.hotdog - 50, X.hotdog + 90, p => drawHotdog(p), 1.2, 'hotdog');
  item(X.bench - 50, X.bench + 70, p => drawBench(p), 1, 'bench');
  item(X.fisher - 20, X.fisher + 60, p => { }, 1, 'fisher');
  item(X.tower - 60, X.tower + 60, p => drawTower(p), 1.3, 'tower');
  item(X.tape - 20, X.tape + 30, p => drawTape(p), .8, 'tape');
  item(X.ruins - 60, X.dock + 160, p => drawRuins(p), 1.8, 'ruins');
}

// the lake: a horizon, the far shore, light on the water. only from main street on
function drawLake(al) {
  if (al <= 0) return; const c = Pen.c, par = .5, x0 = G.cam - 40, x1 = G.cam + G.viewW + 40, start = X.board - 300, s = clamp((x1 - start) / 300, 0, 1); if (s <= 0) return;
  const hy = -70, a = al * s;
  // far shore: low pines, in parallax
  c.globalAlpha = a; c.fillStyle = '#26262b'; c.beginPath(); c.moveTo(x0, hy);
  for (let x = Math.floor(x0 / 9) * 9; x <= x1 + 9; x += 9) { const wx = x * par + 3000, pine = (Math.floor(wx / 9) % 5 === 0) ? 10 : 0; c.lineTo(x, hy - 8 - 7 * Math.sin(wx * .012) - 5 * Math.sin(wx * .031 + 1) - pine); }
  c.lineTo(x1, hy); c.closePath(); c.fill(); c.globalAlpha = 1;
  PL([x0, hy, x1, hy], 1, { w: 1, seed: 7000, al: a * .7, still: 1 });
  // the water: short glints that drift
  for (let i = 0; i < 26; i++) { const r = mulberry(i * 31 + 7), gx = x0 + ((r() * (x1 - x0) + RT * (4 + r() * 6)) % (x1 - x0)), gy = hy + 8 + r() * 56, L = 6 + r() * 16; if (gx < start) continue; Pen.line([gx, gy, gx + L, gy], { kind: 'pencil', w: .9, seed: 7010 + i, al: a * (.25 + .25 * Math.sin(RT * 1.3 + i)), col: G.tod === 'golden' ? '#d9b48a' : COL.pencil }); }
  // the sun going down on the water
  if (G.tod === 'golden' || G.tod === 'dusk') { const sxw = G.cam + G.viewW * .72, k = G.tod === 'dusk' ? .5 : 1; Pen.glow(sxw, hy - 4, 120, 50, .16 * k * a, '250,200,150'); for (let i = 0; i < 6; i++) Pen.line([sxw - 30 + i * 3, hy + 10 + i * 7, sxw + 30 - i * 4, hy + 10 + i * 7], { w: 1.6, col: '#f0b98a', seed: 7100 + i, al: a * .5 * k }); }
  // fish
  for (const f of G.fish) { const t = RT - f.t; if (t > 2.2) continue; for (let k = 0; k < 2; k++) { const rr = (t + k * .4) * 10; PL(Pen.arc(f.x, f.y, rr, rr * .25, 0, TAU, 14), 1, { w: .9, seed: 7200 + k, al: a * clamp(1 - t / 2.2, 0, 1) * .8 }); } if (t < .5) Pen.line(Pen.arc(f.x, f.y, 6, 9, Math.PI * 1.1, Math.PI * 1.9 * (t / .5) + Math.PI * 1.1 * (1 - t / .5), 6), { w: 1.8, seed: 7210, al: a }); }
}
// far away over maple row: hills, roofs, and this morning, smoke
function drawFar(al) {
  const c = Pen.c, par = .32, x0 = G.cam * par - 20, x1 = x0 + G.viewW + 40; c.globalAlpha = al * clamp((X.board - 200 - G.cam) / 400, 0, 1); c.fillStyle = '#242428'; c.beginPath(); c.moveTo(x0 - G.cam * par, 4);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -46 - 16 * Math.sin(x * .0052) - 9 * Math.sin(x * .013 + 2); const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -58 - (36 - Math.abs(m - 96)) * .72);
    if (m > 168 && m < 204) y = Math.min(y, -60 - 14 * Math.sin((m - 168) / 36 * Math.PI));
    c.lineTo(x - G.cam * par, y);
  }
  c.lineTo(x1 - G.cam * par, 4); c.closePath(); c.fill(); c.globalAlpha = 1;
}
function drawSmoke(al) { // a thin column far off, where the boathouse was
  if (al <= 0) return; const bx = G.cam + G.viewW * .86 - (G.cam - 600) * .08;
  for (let i = 0; i < 7; i++) { const t = (RT * .05 + i / 7) % 1, x = bx + Math.sin(t * 5 + i) * 10 + t * 50, y = -70 - t * 190, r = 8 + t * 30; PL(Pen.oval(x, y, r, r * .7, 12, 8000 + i, .2), 1, { close: true, w: 1, seed: 8000 + i, al: al * .5 * (1 - t) * clamp(t * 6, 0, 1) }); }
}

// the bakery's sign. it says OPEN until tater walks past
function drawBakerySign(p) { const x = X.bakery + 125, y = -80, k = G.S.closed || 0, w = 36 * Math.abs(Math.cos(k * Math.PI)); PL([x - 10, y - 20, x, y - 30, x + 10, y - 20], p, { w: .9, seed: 1851 }); Pen.shape([x - w / 2, y - 20, x + w / 2, y - 20, x + w / 2, y - 4, x - w / 2, y - 4], { w: 1.6, seed: 1852, p, fill: COL.dark }); if (w > 20) Hand.write(Pen.c, k > .5 ? 'closed' : 'open', x, y - 8, 11, null, { align: 'center', col: k > .5 ? COL.red : COL.chalk, al: p }); }
// hook, line & sprinkles: bait and ice cream. a giant cone on the roof with a fish on top
function drawShop(p) {
  const x = X.shop, w = 230, h = 130, c = Pen.c; house(x, w, h, 0, p, { win: [[20, 96, 70, 56, 2], [150, 96, 60, 56, 2]] }); PL([x + 104, 0, x + 104, -64, x + 134, -64, x + 134, 0], p, { w: 1.1, seed: 2201 });
  // the awning
  const aw = []; for (let i = 0; i <= 8; i++) aw.push(x - 10 + i * 31.25, -108 + (i % 2) * 6);
  const awR = []; for (let i = aw.length - 2; i >= 0; i -= 2) awR.push(aw[i], aw[i + 1]);
  Pen.shape([x - 10, -126, x + w + 10, -126].concat(awR), { kind: 'pencil', w: 1.4, seed: 2202, p, fill: '#2a2e38' });
  for (let i = 0; i < 8; i += 2) Pen.hatch([x - 10 + i * 31.25, -126, x - 10 + (i + 1) * 31.25, -126, x - 10 + (i + 1) * 31.25, -108, x - 10 + i * 31.25, -108], { gap: 3, w: 1.2, col: C.haddock, seed: 2210 + i, p, al: .8 });
  signText('hook, line & sprinkles', x + w / 2, -134, 15, p);
  // the cone, and the fish
  const cx = x + w * .5, cy = -150; Pen.shape([cx - 16, cy, cx + 16, cy, cx, cy + 34], { kind: 'pencil', w: 1.4, seed: 2220, p, fill: COL.shade }); for (let i = 0; i < 3; i++) PL([cx - 12 + i * 8, cy + 2, cx - 4 + i * 6, cy + 20], p, { w: .8, seed: 2221 + i, al: .6 });
  Pen.shape(Pen.oval(cx, cy - 10, 20, 14, 14, 2225, .12), { kind: 'pencil', w: 1.4, seed: 2226, p, fill: COL.shade });
  const fy = cy - 30 + Math.sin(RT * 1.2) * 1.5; Pen.shape([cx - 16, fy, cx - 4, fy - 9, cx + 12, fy - 2, cx - 4, fy + 6], { kind: 'pencil', w: 1.4, seed: 2227, p, fill: COL.shade }); PL([cx - 16, fy, cx - 24, fy - 7, cx - 24, fy + 6, cx - 16, fy], p, { w: 1.2, seed: 2228 }); Pen.dot(cx + 5, fy - 3, 1.2, COL.pencil, p);
  // tubs of worms and a chalkboard
  Pen.shape([x + 150, 0, x + 152, -34, x + 182, -34, x + 184, 0], { kind: 'pencil', w: 1.3, seed: 2230, p, fill: COL.shade }); if (p > .6) { Hand.write(c, 'worms', x + 167, -22, 10, null, { kind: 'pencil', align: 'center', al: p * .8 }); Hand.write(c, 'mint chip', x + 167, -10, 9, null, { kind: 'pencil', align: 'center', al: p * .8 }); }
}
function drawRack(p) {
  const x = X.rack; for (let i = 0; i < 4; i++) PL(Pen.arc(x + 10 + i * 22, 0, 9, 22, Math.PI, TAU, 8), p, { w: 1.4, seed: 2450 + i });
  // june's bike: very clean
  if (G.S.juneBike) drawBike(x + 52, p * .9, 'pencil'); drawBike(x - 6, p, 'pencil', 1);
}
function drawBike(x, p, kind, broken) {
  const o = { kind, p, w: 1.3 }; PL(Pen.arc(x, -12, 12, 12, 0, TAU, 14), p, { w: 1.3, seed: (x | 0) + 1, close: true }); PL(Pen.arc(x + 40, -12, 12, 12, 0, TAU, 14), p, { w: 1.3, seed: (x | 0) + 2, close: true });
  PL([x, -12, x + 14, -32, x + 34, -32, x + 40, -12, x + 20, -12, x + 14, -32], p, { w: 1.3, seed: (x | 0) + 3 }); PL([x + 34, -32, x + 32, -40, x + 38, -42], p, { w: 1.2, seed: (x | 0) + 4 }); PL([x + 12, -34, x + 18, -36], p, { w: 1.8, seed: (x | 0) + 5 });
  if (broken) PL([x + 20, -12, x + 26, -4, x + 30, -8], p, { w: .9, seed: (x | 0) + 6, al: .7 });
}
function drawHotdog(p) {
  const x = X.hotdog; Pen.shape([x - 30, 0, x - 30, -60, x + 60, -60, x + 60, 0], { kind: 'pencil', w: 1.4, seed: 2960, p, fill: COL.shade });
  Pen.shape([x - 40, -60, x + 70, -60, x + 66, -78, x - 36, -78], { kind: 'pencil', w: 1.3, seed: 2961, p, fill: '#2a2a30' }); for (let i = 0; i < 5; i++) Pen.hatch([x - 38 + i * 22, -78, x - 28 + i * 22, -78, x - 28 + i * 22, -60, x - 38 + i * 22, -60], { gap: 3, w: 1, col: COL.red, seed: 2962 + i, p, al: .55 });
  PL([x - 34, -78, x - 34, -120], p, { w: 1, seed: 2970 }); PL([x + 64, -78, x + 64, -120], p, { w: 1, seed: 2971 });
  signText("frank's franks", x + 15, -84, 12, p);
  // a hot dog on the sign, smiling, which is upsetting
  const hx = x + 15, hy = -104; Pen.shape([hx - 18, hy, hx + 18, hy - 1, hx + 16, hy + 8, hx - 16, hy + 8], { kind: 'pencil', w: 1.3, seed: 2980, p, fill: COL.shade }); PL([hx - 14, hy + 2, hx + 14, hy + 1], p, { w: 1.4, seed: 2981, col: '#b96a5e' }); Pen.dot(hx - 4, hy + 3, .9, COL.pencil, p); Pen.dot(hx + 4, hy + 3, .9, COL.pencil, p);
}
function drawBench(p) {
  const x = X.bench; PL([x - 30, -32, x + 50, -32], p, { w: 2, seed: 3170 }); PL([x - 30, -36, x + 50, -36], p, { w: 1.2, seed: 3171 }); PL([x - 28, -60, x + 48, -60], p, { w: 1.8, seed: 3172 }); PL([x - 28, -52, x + 48, -52], p, { w: 1.2, seed: 3173 });
  for (const k of [-26, 46]) { PL([x + k, -60, x + k, 0], p, { w: 1.5, seed: 3174 + k }); }
  if (p > .7) Hand.write(Pen.c, 'for gran, who liked it here', x + 10, -42, 7, null, { kind: 'pencil', align: 'center', al: (p - .7) * 2 });
}
function drawTower(p) { // the lifeguard tower
  const x = X.tower; PL([x - 34, 0, x - 20, -90], p, { w: 1.6, seed: 3640 }); PL([x + 34, 0, x + 20, -90], p, { w: 1.6, seed: 3641 }); PL([x - 28, -40, x + 28, -40], p, { w: 1.2, seed: 3642 }); PL([x - 32, -10, x + 30, -60], p, { w: .9, seed: 3643, al: .6 });
  Pen.shape([x - 28, -90, x + 28, -90, x + 28, -96, x - 28, -96], { kind: 'pencil', w: 1.5, seed: 3644, p, fill: COL.shade });
  PL([x - 24, -96, x - 24, -150], p, { w: 1.2, seed: 3645 }); PL([x + 24, -96, x + 24, -150], p, { w: 1.2, seed: 3646 }); Pen.shape([x - 36, -150, x, -166, x + 36, -150], { kind: 'pencil', w: 1.4, seed: 3647, p, fill: COL.shade });
  for (let i = 0; i < 3; i++) Pen.hatch([x - 36 + i * 24, -150, x - 24 + i * 24, -150, x - 24 + i * 24, -154, x - 36 + i * 24, -154], { gap: 2, w: .9, col: COL.red, seed: 3650 + i, p, al: .6 });
  PL([x - 30, -102, x + 30, -102], p, { w: 1, seed: 3655 }); // the rail round the platform
}
function drawTape(p) { // police tape, gold, sagging, flapping a little
  const x = X.tape; PL([x, 0, x, -64], p, { w: 1.5, seed: 3860 }); PL([x + 300, 0, x + 300, -64], p * .0, {});
  const f = Math.sin(RT * 2.4) * 2; Pen.line([x, -56, x + 8, -50 + f, x + 18, -46 - f * .6, x + 34, -40 + f], { w: 2.6, col: COL.gold, seed: 3861, p, j: .4 }); Pen.line([x, -36, x + 10, -30 - f * .5, x + 22, -27 + f, x + 36, -21], { w: 2.6, col: COL.gold, seed: 3862, p, j: .4 });
  if (G.S.tapeDown) return; Pen.line([x + 34, -40 + f, x + 36, -21], { w: 2, col: COL.gold, seed: 3863, p, al: .6 });
}
// the boathouse, or what's left of it. burnt beams, a roof that gave up, the dock still standing
function drawRuins(p) {
  const x = X.ruins, c = Pen.c;
  // the dock first, it's behind
  PL([X.dock - 20, -10, X.dock + 150, -10], p, { w: 1.8, seed: 4140 }); for (let k = 0; k < 170; k += 16) PL([X.dock - 20 + k, -10, X.dock - 20 + k, 30], p, { w: 1.1, seed: 4141 + k, al: .55 });
  for (let k = 0; k < 170; k += 12) PL([X.dock - 20 + k, -10, X.dock - 16 + k, -7], p, { w: .7, seed: 4180 + k, al: .5 });
  // the shell: what's left of the walls, black, and the beams that didn't fall
  Pen.fill([x - 46, 0, x - 46, -140, x - 10, -150, x + 20, -110, x + 50, -128, x + 70, -70, x + 100, -96, x + 120, -60, x + 156, -112, x + 156, 0], '#121214', p * .85);
  const beams = [[x - 42, 0, x - 44, -150], [x + 152, 0, x + 154, -118], [x - 44, -150, x + 40, -196], [x + 40, -196, x + 96, -164], [x + 100, 0, x + 98, -90], [x + 30, 0, x + 36, -60, x + 30, -76], [x - 20, -120, x + 60, -60], [x + 110, -40, x + 150, -100]];
  for (let i = 0; i < beams.length; i++) { const q = clamp(p * 1.4 - i * .07, 0, 1); Pen.line(beams[i], { w: 5, col: '#5d5a62', seed: 4200 + i, p: q, j: 1.6 }); PL(beams[i], q, { w: 1.4, seed: 4220 + i, j: 1.1, al: .9 }); }
  for (let i = 0; i < 14; i++) { const bx = x - 40 + i * 14, h = 30 + ((i * 37) % 70); PL([bx, 0, bx + 3, -h * .6, bx + 1, -h], p, { w: .9, seed: 4280 + i, al: .45 }); }
  // ash on the ground, char on the boards
  Pen.fill([x - 60, 2, x - 30, -6, x + 40, -10, x + 120, -6, x + 170, 2], '#141416', p * .9);
  for (let i = 0; i < 9; i++) PL([x - 30 + i * 20, -4 - (i % 3) * 3, x - 14 + i * 20, -9 + (i % 2) * 4], p, { w: 1, seed: 4240 + i, al: .6 });
  // embers, still, somehow
  if (G.tod !== 'night') for (let i = 0; i < 5; i++) { const t = (RT * .3 + i / 5) % 1; Pen.glow(x + 10 + i * 28, -4 - t * 30, 5, 5, .35 * (1 - t) * p, '250,170,110'); }
  // the old sign, hanging by one corner
  const sy = -168; c.save(); c.translate(x + 150, sy); c.rotate(.6 + Math.sin(RT * 1.1) * .04); Pen.shape([0, 0, 64, 0, 64, 16, 0, 16], { kind: 'pencil', w: 1.4, seed: 4260, p, fill: COL.shade }); if (p > .6) Hand.write(c, 'boat house', 32, 12, 11, null, { kind: 'pencil', align: 'center', al: .7 }); c.restore();
  if (G.S.burning) drawFire(x + 50, G.S.burning);
}
function drawFire(x, k) { // chalk flames for the traces
  for (let i = 0; i < 9; i++) { const t = RT * 3 + i * 1.7, h = (60 + 50 * Math.sin(i * 2.1)) * k, fx = x - 80 + i * 22, sw = Math.sin(t) * 8; Pen.line([fx - 8, 0, fx + sw * .3, -h * .5, fx + sw, -h, fx + 8 + sw * .2, -h * .45, fx + 8, 0], { w: 2.6, col: i % 2 ? '#f5a25d' : COL.gold, seed: 4300 + i + Pen.boil, j: 1.2, al: .9 }); }
  Pen.glow(x, -60, 200, 140, .3 * k, '250,170,110');
}

// tater's bedroom window: lit, music, and sometimes tater
function drawTaterWindow(p) {
  const x = X.taterWin, y = -134, w = 54, h = 46, c = Pen.c, S = G.S;
  const lit = S.taterWin != null ? S.taterWin : 1;
  if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.4, h * 1.4, .14 * p, '250,214,170'); c.globalAlpha = .45 * p; c.fillStyle = '#d9c8b0'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
  if (S.taterBust > 0) { c.save(); c.beginPath(); c.rect(x - 30, y - 40, w + 60, h + 40); c.clip(); drawTaterBust(x + w / 2, y + h - 30 + (1 - S.taterBust) * 50, 1); c.restore(); }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.5, seed: 1425 }); PL([x - 5, y + h + 3, x + w + 5, y + h + 3], p, { w: 1.6, seed: 1426 });
  if (S.music && p > .8) for (let i = 0; i < 2; i++) { const t = (RT * .6 + i * .5) % 1; Hand.write(c, i ? '♫' : '♪', x + w + 8 + t * 16, y + 10 - t * 26, 12, null, { col: C.tater, al: (1 - t) * .9 }); }
}
// tater's front door, which takes a beating
function drawTaterDoor(p) { const x = X.taterHouse + 40, k = G.S.door || 0, w = 26 * Math.cos(k * 1.3); Pen.shape([x, 0, x, -52, x + w, -52 - k * 3, x + w, k * 2], { w: 2, seed: 1345, p, fill: '#1a1a1d', kind: 'pencil' }); if (k > 0) Pen.glow(x + 13, -26, 30, 40, .12 * k, '250,214,170'); }

// the deputy's car. gold stripe, a light bar that isn't on, a dent nobody talks about
function drawCar(x, f, o) {
  o = o || {}; const c = Pen.c; c.save(); c.translate(x, 0); c.scale(f, 1);
  const body = [-80, -8, -82, -30, -56, -36, -36, -60, 30, -60, 50, -36, 82, -32, 84, -8];
  Pen.shape(body, { w: 3.2, seed: 9000, j: .8 });
  c.globalAlpha = .3; c.fillStyle = '#d9d2c0'; c.beginPath(); c.moveTo(-30, -56); c.lineTo(-2, -56); c.lineTo(-2, -38); c.lineTo(-48, -38); c.closePath(); c.fill(); c.beginPath(); c.moveTo(4, -56); c.lineTo(28, -56); c.lineTo(44, -38); c.lineTo(4, -38); c.closePath(); c.fill(); c.globalAlpha = 1;
  Pen.line([-30, -56, -2, -56, -2, -38, -48, -38], { w: 1.8, seed: 9001, close: true }); Pen.line([4, -56, 28, -56, 44, -38, 4, -38], { w: 1.8, seed: 9002, close: true });
  Pen.line([-80, -24, 82, -24], { w: 2.6, col: COL.gold, seed: 9003, j: .5 });
  Pen.shape([-12, -60, 8, -60, 8, -66, -12, -66], { w: 1.8, seed: 9004 }); if (o.lights) { Pen.glow(-6, -64, 16, 10, .4 * (Math.sin(RT * 8) > 0 ? 1 : .2), '120,160,255'); Pen.glow(4, -64, 16, 10, .4 * (Math.sin(RT * 8) > 0 ? .2 : 1), '255,110,110'); }
  for (const wx of [-50, 54]) { Pen.shape(Pen.oval(wx, -6, 13, 13, 12, 9010 + wx, .05), { w: 3, seed: 9011, fill: '#0c0c0e' }); Pen.line(Pen.arc(wx, -6, 4.5, 4.5, (o.spin || 0) * 9, (o.spin || 0) * 9 + 4.5, 6), { w: 1.6, seed: 9012, j: .2 }); }
  // who's in it
  if (o.passenger) { c.save(); c.beginPath(); c.rect(4, -56, 40, 18); c.clip(); Pen.shape(Pen.oval(22, -40, 9, 10, 10, 9020), { w: 2.2, seed: 9021 }); Pen.line([14, -46, 18, -51, 26, -51, 30, -46], { w: 2, seed: 9022 }); c.restore(); }
  if (o.back) { c.save(); c.beginPath(); c.rect(-30, -56, 28, 18); c.clip(); const tf = o.back; c.translate(-14, 28); c.scale(.62, .62); Pen.shape(Pen.oval(0, -96, 16, 15.5, 14, 9030), { w: 2.9, seed: 9031 }); Pen.shape(Pen.oval(-3, -117, 8.5, 7.5, 12, 9032), { w: 2.6, seed: 9033 }); drawEye(tf, 3, -94.5, 4, .2, -.3, { sd: 1, shine: 1 }); drawEye(tf, 12, -94.3, 3.7, .2, .3, { sd: 5, shine: 1 }); c.restore();
    if (o.heart > 0) Pen.line(Pen.heart(-18, -47, 6), { close: false, w: 1.8, col: C.tater, seed: 9040, p: o.heart, j: .4 }); }
  c.restore();
}

// ---------- critters: the town keeps living whether vi looks or not ----------
function mkCritters() {
  const birds = []; for (let i = 0; i < 5; i++) birds.push({ x: X.pole1 + 40 + i * 34, y: 0, fly: 0, vx: 0, vy: 0, ph: Math.random() * 6 });
  birds.forEach(b => b.y = wireY(b.x));
  const gulls = []; for (let i = 0; i < 3; i++) gulls.push({ x: X.gulls + i * 46, y: -34, fly: 0, vx: 0, vy: 0, ph: Math.random() * 6, hop: 0 });
  return { birds, gulls, cat: { x: X.cat, look: 0, tail: 0 }, leaves: [] };
}
function stepCritters(dt) {
  const K2 = G.crit, v = G.vi;
  for (const list of [K2.birds, K2.gulls]) for (const b of list) {
    if (!b.fly && Math.abs(v.x - b.x) < (list === K2.gulls ? 70 : 90) && v.moving && G.place === 'town') { b.fly = RT + Math.random() * .4; b.vx = (b.x > v.x ? 1 : -1) * (60 + Math.random() * 50); b.vy = -50 - Math.random() * 40; }
    if (b.fly && RT > b.fly) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 18 * dt; if (!b.flapped) { b.flapped = 1; Snd.sfx('flap'); } }
  }
  K2.cat.look = approach(K2.cat.look, clamp((v.x - K2.cat.x) / 120, -1, 1), dt * 2);
  if (Math.random() < dt * .5 && G.place === 'town') { const tx = [300, 990, X.car + 70][Math.floor(Math.random() * 3)]; if (Math.abs(tx - v.x) < 260) K2.leaves.push({ x: tx + (Math.random() - .5) * 60, y: -140, t: RT, s: Math.random() * 6 }); }
  K2.leaves = K2.leaves.filter(l => RT - l.t < 6);
  if (Math.random() < dt * .25 && v.x > X.board - 200) G.fish.push({ x: G.cam + Math.random() * G.viewW, y: -70 + 14 + Math.random() * 40, t: RT });
  G.fish = G.fish.filter(f => RT - f.t < 2.5);
}
function drawBird(b, gull) {
  const c = Pen.c, flying = b.fly && RT > b.fly; c.save(); c.translate(b.x, b.y); c.scale(b.vx < 0 ? -1 : (G.vi.x > b.x ? 1 : -1), 1);
  if (flying) { const k = Math.sin(RT * 16 + b.ph) * 7; Pen.line([-10, k - 4, -3, -2, 0, 0, 3, -2, 10, k - 4], { w: gull ? 2 : 1.8, seed: 50 + (b.x | 0) % 9, j: .3 }); }
  else { Pen.shape(Pen.oval(0, -7, gull ? 10 : 7.5, gull ? 7 : 7, 10, 60, .08), { w: 2, seed: 61 }); Pen.line([gull ? 9 : 6, -9, gull ? 15 : 11, -7.5, gull ? 9 : 6, -6], { w: 1.6, seed: 62, j: .2, col: gull ? COL.gold : null }); Pen.line([-6, -5, -13, -2], { w: 1.8, seed: 63, j: .3 }); Pen.dot(gull ? 4 : 2.5, -9.5, 1.2, COL.chalk); }
  c.restore();
}
function drawCritters() {
  const K2 = G.crit, inView = x => x > G.cam - 40 && x < G.cam + G.viewW + 40;
  if (NAMED.wire.r > .8) for (const b of K2.birds) if (inView(b.x) && b.y > -600) drawBird(b);
  if (NAMED.bench.r > .5) for (const b of K2.gulls) if (inView(b.x) && b.y > -600) { if (!b.fly) { Pen.line([b.x - 20, -34, b.x + 20, -34], { kind: 'pencil', w: 1.2, seed: 77 }); } drawBird(b, 1); }
  // the cat on the fence
  const ct = K2.cat; if (inView(ct.x)) { const c = Pen.c; c.save(); c.translate(ct.x, -30); Pen.shape(Pen.oval(0, -8, 9, 8, 10, 90, .1), { w: 2.2, seed: 91 }); const hx = ct.look * 3; Pen.shape([hx - 7, -16, hx - 7, -27, hx - 4, -23, hx + 4, -23, hx + 7, -27, hx + 7, -16, hx, -12], { w: 2, seed: 92 }); Pen.dot(hx - 3 + ct.look * 1.5, -19, 1.1); Pen.dot(hx + 3 + ct.look * 1.5, -19, 1.1); const t = Math.sin(RT * 1.7) * .4; Pen.line([-8, -4, -14, 4 + t * 4, -12, 14 + t * 6], { w: 2, seed: 93 }); c.restore(); }
  for (const l of K2.leaves) { const t = RT - l.t, x = l.x + Math.sin(t * 1.6 + l.s) * 18 + t * 8, y = l.y + t * 26; if (y < 0) PL([x - 3, y, x, y - 2, x + 3, y, x, y + 1.5], 1, { close: true, w: 1, seed: 95 + (l.s | 0), al: Math.min(1, (6 - t)) * .8 }); }
}

// ---------- vi's room: its own little page ----------
const ROOM = { w: 250, win: 36, bed: 80, desk: -58 };
function drawRoom(fire) {
  const c = Pen.c, p = 1;
  // walls
  PL([-125, 0, 125, 0], p, { w: 2.2, seed: 9100 }); PL([-125, -210, -125, 0], p, { w: 1.1, seed: 9101, al: .5 }); PL([125, -210, 125, 0], p, { w: 1.1, seed: 9102, al: .5 });
  // the window, and the lake out there
  const wx = ROOM.win - 40, wy = -168, ww = 92, wh = 82;
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); c.fillStyle = '#18181c'; c.fillRect(wx, wy, ww, wh);
  PL([wx, wy + 56, wx + ww, wy + 56], 1, { w: .9, seed: 9110, al: .6 }); for (let i = 0; i < 6; i++) PL([wx + 6 + i * 14, wy + 62 + (i % 3) * 5, wx + 14 + i * 14, wy + 62 + (i % 3) * 5], 1, { w: .7, seed: 9111 + i, al: .3 + .2 * Math.sin(RT + i) });
  c.fillStyle = '#202026'; c.beginPath(); c.moveTo(wx, wy + 56); for (let x = 0; x <= ww; x += 6) c.lineTo(wx + x, wy + 50 - 4 * Math.sin(x * .2) - (x % 18 === 0 ? 5 : 0)); c.lineTo(wx + ww, wy + 56); c.fill();
  if (fire > 0) { const fx = wx + 66, fy = wy + 54; Pen.glow(fx, fy, 40, 26, .55 * fire, '250,160,100'); for (let i = 0; i < 4; i++) Pen.line([fx - 6 + i * 4, fy, fx - 5 + i * 4 + Math.sin(RT * 7 + i) * 1.5, fy - 6 - (i % 2) * 4], { w: 1.6, col: i % 2 ? C.tater : COL.gold, seed: 9120 + i + Pen.boil, j: .6, al: fire }); for (let i = 0; i < 4; i++) { const t = (RT * .2 + i / 4) % 1; PL(Pen.oval(fx + t * 14, fy - 10 - t * 40, 3 + t * 8, 2 + t * 5, 8, 9130 + i), 1, { close: true, w: .8, seed: 9130 + i, al: (1 - t) * .6 * fire }); } }
  c.restore();
  Pen.glow(wx + ww / 2, wy + wh / 2, 80, 70, .1, '200,205,240');
  PL([wx, wy, wx + ww, wy, wx + ww, wy + wh, wx, wy + wh], 1, { close: true, w: 1.8, seed: 9140 }); PL([wx + ww / 2, wy, wx + ww / 2, wy + wh], 1, { w: 1.2, seed: 9141 }); PL([wx - 8, wy + wh + 4, wx + ww + 8, wy + wh + 4], 1, { w: 2, seed: 9142 });
  if (G.S.winOpen) PL([wx + ww / 2, wy, wx + ww + 18, wy + 8, wx + ww + 18, wy + wh + 8, wx + ww / 2, wy + wh], 1, { w: 1.2, seed: 9143, al: .7 });
  // the bed
  const bx = ROOM.bed; Pen.fill([bx - 42, 0, bx - 42, -30, bx + 40, -30, bx + 40, 0], COL.shade); PL([bx - 42, -30, bx + 40, -30], 1, { w: 1.5, seed: 9150 }); PL([bx + 36, 0, bx + 36, -58, bx + 44, -58, bx + 44, 0], 1, { w: 1.3, seed: 9151 }); PL([bx - 40, -30, bx - 20, -42, bx + 10, -40, bx + 32, -36], 1, { w: 1.2, seed: 9152, al: .8 }); Pen.shape(Pen.oval(bx + 22, -38, 12, 5, 10, 9153), { kind: 'pencil', w: 1.2, seed: 9154, fill: COL.shade });
  // the desk, the lamp, the sketchbook
  const dx = ROOM.desk; PL([dx - 60, -50, dx + 30, -50], 1, { w: 1.8, seed: 9160 }); PL([dx - 56, -50, dx - 56, 0], 1, { w: 1.3, seed: 9161 }); PL([dx + 26, -50, dx + 26, 0], 1, { w: 1.3, seed: 9162 });
  PL([dx - 40, -50, dx - 40, -84, dx - 30, -96], 1, { w: 1.3, seed: 9163 }); Pen.shape([dx - 36, -98, dx - 18, -104, dx - 14, -92, dx - 30, -88], { kind: 'pencil', w: 1.3, seed: 9164, fill: '#e9e5da', fal: G.S.deskLamp ? .8 : 0 }); if (G.S.deskLamp) Pen.glow(dx - 20, -60, 70, 40, .22, '244,236,214');
  Pen.shape([dx - 10, -52, dx + 18, -54, dx + 19, -50, dx - 9, -49], { w: 1.6, seed: 9165, col: viCol() });
  // the wall: drawings pinned up, crooked
  for (let i = 0; i < 4; i++) { const px = -118 + i * 24, py = -160 + (i % 2) * 18, r = (i % 2 ? .06 : -.08); c.save(); c.translate(px, py); c.rotate(r); PL([0, 0, 20, 0, 20, 26, 0, 26], 1, { close: true, w: 1, seed: 9170 + i, al: .7 }); PL(i === 0 ? Pen.oval(10, 13, 6, 7, 8, 9180) : i === 1 ? [4, 20, 10, 6, 16, 20] : i === 2 ? Pen.heart(10, 13, 7) : [3, 18, 8, 10, 12, 16, 17, 8], 1, { close: i !== 1 && i !== 3, w: .9, seed: 9181 + i, al: .7, col: i === 2 ? C.tater : null }); Pen.dot(10, 1, 1.3, COL.red); c.restore(); }
  // a photo strip: vi and tater, age nine
  c.save(); c.translate(98, -150); c.rotate(.05); PL([0, 0, 16, 0, 16, 52, 0, 52], 1, { close: true, w: 1, seed: 9190, al: .8 }); for (let i = 0; i < 3; i++) { Pen.dot(5, 8 + i * 16, 2.6, C.vi, .7); Pen.dot(11, 8 + i * 16, 2.6, C.tater, .7); } c.restore();
  // fairy lights along the ceiling
  for (let i = 0; i < 10; i++) { const lx = -118 + i * 26, ly = -196 + 7 * Math.sin(i * 1.1); Pen.glow(lx, ly, 8, 8, .25 + .1 * Math.sin(RT * 2 + i), '250,224,190'); Pen.dot(lx, ly, 1.3, '#f4e6cc'); }
  PL(Array.from({ length: 11 }, (_, i) => [-125 + i * 26, -199 + 7 * Math.sin(i * 1.1)]).flat(), 1, { w: .8, seed: 9195, al: .6 });
  // sand on the floor. she hasn't noticed
  if (G.S.sand) for (let i = 0; i < 14; i++) { const r = mulberry(9200 + i); Pen.dot(ROOM.win - 40 + r() * 90, -1 - r() * 2, .7 + r() * .6, '#cdbb98', .8); }
}
