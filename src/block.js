'use strict';
// Along the next block. Buildings are on their own planes, toys live on the pavement.
const STREET_LIGHTS = [2010, 2410, 2840, 3210, 3550, 3950, 4610, 4780, 5090, 5520];
function buildBlock() {
  for (const x of STREET_LIGHTS) item(x - 28, x + 44, p => lamp(x, p, 1), 0.7, null, Z.lamp);
  for (const x of [1950, 2220, 4720, 5040, 5350, 5620]) {
    item(
      x - 80,
      x + 200,
      p => {
        lawn(x - 80, x + 200, p, x);
        tufts(x - 80, x + 194, Z.edge, 180, 14, x, p);
      },
      1,
      null,
      0,
      true
    );
    if (x !== 4720)
      item(
        x - 75,
        x + 210,
        p =>
          house(x - 74, 273, 187 + (x % 4) * 14, 94, p, {
            door: [100, 52, 132],
            win: [
              [20, -134, 55, 72, x === 2220 ? 0 : 1],
              [182, -133, 67, 70, 1]
            ],
            light: 162,
            chim: 1
          }),
        1.3,
        null,
        Z.house
      );
    item(x - 70, x + 60, p => tree(x - 4, 193 + (x % 51), 56, p, x), 1, null, 129);
    item(x + 80, x + 190, p => hedge(x + 85, x + 180, p, x), 1, null, Z.fence);
  }
  for (let x = 2370; x < 3980; x += 280) {
    item(
      x - 60,
      x + 250,
      p => {
        F3([x - 60, 0, 220, x + 240, 0, 220, x + 240, 0, Z.edge, x - 60, 0, Z.edge], '#212126', 0.78 * p);
        for (let i = 0; i < 4; i++) L3([x + i * 70, 0, 160, x + i * 70 - 30, 0, 25], p, { al: 0.4, w: 2, seed: x + i });
      },
      1,
      null,
      0,
      true
    );
  }
  for (const [x, name] of [
    [2520, 'mart'],
    [2880, 'video'],
    [3240, 'arcade'],
    [3690, 'pizza']
  ]) {
    item(x - 164, x + 168, p => shop(x, name, p), 1, null, 146);
  }
  item(3250, 3400, drawBoothFront, 0.95, null, 32);
  item(3890, 4520, drawSwimClub, 1, null, 128);
  item(4790, 5070, drawShelter, 1, null, 30);
  for (const x of PUDDLES) item(x - 42, x + 42, p => drawPool(x, p), 0.66, null, 0.12);
}
function boxPath(x, y, w, h) {
  return [x, y, x + w, y, x + w, y + h, x, y + h];
}
function shop(x, name, p) {
  const c = Pen.c;
  c.save();
  c.translate(x, 0);
  const pizza = name === 'pizza';
  Pen.shape(boxPath(-160, -206, 320, 206), { w: 2, seed: x, p, fill: COL.paper, col: WL });
  PL([-166, -205, -166, -214, 166, -214, 166, -206, -166, -205], p, { w: 2, seed: x + 2 });
  shade(boxPath(-158, -205, 316, 9), p);
  for (let i = 0; i < 3; i++) {
    const left = i === 0 ? -142 : i === 1 ? -47 : 70;
    litWindow(left, -112, i === 2 ? 69 : 88, i === 2 ? 112 : 77, p, pizza ? 0.77 : name === 'mart' ? 0.1 : 0.33, { tv: name === 'video' });
  }
  // A silhouette behind the counter. His hand goes up when she recognises him.
  if (pizza) {
    const wave = G.cleo.x > 3610 && !G.night.order;
    c.save();
    c.translate(6, -62);
    Pen.shape(Pen.oval(0, -19, 12, 14, 12, 54, 0.07), { p, w: 1.45, seed: 69 });
    PL([-14, -29, -8, -36, 9, -34, 19, -28, -15, -28], p, { w: 3, seed: 61, col: COL.dark });
    Pen.shape([-17, 23, -15, -1, -7, -8, 6, -7, 14, -2, 18, 23], { p, seed: 60 });
    Pen.line([-13, -27, -10, -33, 7, -34, 13, -29, -15, -27], { w: 2, col: LIT, p, seed: 76 });
    Pen.line([-14, -27, -20, -27], { w: 2.4, p, col: LIT });
    for (const dx of [-6, 3]) {
      Pen.dot(dx, -19, 2.7, WL, p);
      Pen.dot(dx - 0.7, -18, 1.4, COL.dark, p);
    }
    PL([-6, -14, -2, -11, 3, -14], p, { w: 1.5, seed: 71 });
    PL([-12, 1, 8, 4, -12, 8, 11, 11, -12, 15], p, { col: COL.green, w: 1.6, seed: 61 });
    const hand = wave ? -29 + 4 * Math.sin(RT * 9) : -21;
    PL([-10, -2, -22, 6, hand, wave ? -22 : 16], p, { w: 6, col: COL.dark, seed: 63 });
    c.restore();
    Pen.shape(boxPath(-53, -47, 103, 14), { w: 2, seed: 90, p });
  }
  Pen.shape([-158, -146, 158, -146, 171, -112, -171, -112], { p, fill: '#26262b', w: 2, seed: x });
  for (let i = -8; i <= 8; i++) {
    const a = i * 20;
    if (i % 2 === 0)
      Pen.hatch([a * 0.92 - 9, -145, a * 0.92 + 9, -145, a + 10, -113, a - 10, -113], { gap: 4, col: pizza ? '#e68e77' : WL, w: 2.4, al: 0.69 * p });
    PL([a - 10, -112, a - 9, -106, a, -102, a + 9, -106, a + 10, -112], p, { w: 1.5, seed: i + 10 });
  }
  const sign = { pizza: "LOU'S  PIZZA", arcade: 'STAR   ARCADE', mart: 'MINI  MART', video: 'VIDEO  99' }[name];
  Pen.glow(0, -174, 136, 38, 0.28 * p, COL.warm);
  Hand.write(c, sign, 0, -158, 49, null, { align: 'center', col: pizza ? LIT : WL, al: p });
  for (const dx of [-135, 135]) for (let y = -187; y < -153; y += 12) Pen.dot(dx, y, 2.1, LIT, p);
  if (pizza) {
    Pen.shape(boxPath(-127, -101, 49, 52), { p, w: 1.4, seed: 448 });
    Hand.write(c, '2 for 1', -102, -79, 22, null, { align: 'center', al: p });
    Hand.write(c, '$4', -102, -56, 27, null, { align: 'center', col: LIT, al: p });
  }
  c.restore();
}
function drawBoothFront(p) {
  const c = Pen.c;
  c.save();
  c.translate(3336, 0);
  Pen.shape(boxPath(-59, -165, 118, 165), { p, seed: 3250, w: 2.6, fill: '#282831' });
  Pen.shape(boxPath(-49, -126, 68, 123), { p, seed: 3253 });
  Pen.glow(0, -146, 88, 30, 0.33 * p, COL.warm);
  Hand.write(c, 'PHOTOS', 0, -136, 31, null, { align: 'center', col: LIT, al: p });
  for (let a = -44; a < 10; a += 10) {
    const q = [a, -125, a + 10, -125, a + 6, -24, a - 4, -20];
    Pen.hatch(q, { w: 2, gap: 3, al: 0.47 * p, col: COL.blue });
    PL(q, p, { w: 1.35, seed: a, al: 0.66 });
  }
  for (let i = 0; i < 3; i++) {
    Pen.shape(boxPath(30, -119 + i * 23, 17, 19), { p, w: 1.4, seed: 94 + i });
    PL(Pen.oval(38, -110 + i * 23, 4.5, 5, 8, 8, 0.12), p, { w: 1.15, seed: 90 + i });
  }
  PL([27, -36, 50, -36], p, { w: 3, seed: 54 });
  c.restore();
}
function drawShelter(p) {
  const c = Pen.c;
  c.save();
  c.translate(4910, 0);
  Pen.shape(boxPath(-97, -150, 187, 150), { p, fill: '#252832', fal: p * 0.69, w: 2 });
  for (const x of [-95, -32, 30, 89]) PL([x, 0, x, -150], p, { w: 3, seed: x });
  for (const x of [-88, -24, 36]) {
    PL([x, -89, x + 36, -140], p, { w: 1.6, col: COOL, al: 0.34 });
    PL([x, -73, x + 44, -133], p, { w: 1, col: COOL, al: 0.37 });
  }
  Pen.shape([-108, -147, -101, -161, 92, -161, 103, -147], { p, w: 2.5, seed: 75 });
  Pen.glow(-4, -145, 130, 60, 0.3 * p, COL.warm);
  PL([-77, -145, 62, -145], p, { col: LIT, w: 3 });
  Pen.shape(boxPath(-83, -35, 142, 7), { p, seed: 87 });
  for (const x of [-76, 50, 123]) PL([x, 0, x, x === 123 ? -161 : -27], p, { w: 3, seed: x });
  Pen.shape(boxPath(103, -171, 40, 47), { p, w: 2.2, seed: 236 });
  Hand.write(c, 'BUS', 123, -151, 22, null, { align: 'center', al: p, col: LIT });
  Hand.write(c, '17', 123, -131, 22, null, { align: 'center', al: p });
  c.restore();
}
function drawPool(x, p) {
  const pts = Pen.oval(x, 6, 36, 6, 19, x, 0.16);
  Pen.fill(pts, '#749fc3', 0.19 * p);
  PL(pts, p, { seed: x, w: 1.5, col: COL.blue, al: 0.85, close: true });
  for (let i = 0; i < 3; i++) {
    const t = (RT + i * 0.31) % 1;
    PL(Pen.oval(x - 18 + i * 17, 6, 10 * t, 3 * t, 12, i, 0.15), p, { seed: x + i, al: 1 - t, w: 1.25, col: COL.chalk });
  }
  PL([x - 14, 4, x + 3, 4, x - 3, 8, x + 14, 7], p, { w: 1.5, seed: x, col: COOL });
}
function drawCart(x, n) {
  const c = Pen.c,
    r = n.ride;
  c.save();
  c.translate(x, r ? -r.height : 0);
  for (const dx of [-18, 19]) {
    Pen.shape(Pen.oval(dx, -6, 5, 5, 10, 12, 0.07), { w: 2, seed: 88 });
    const t = x / 5;
    PL([dx, -6, dx + 4 * Math.cos(t), -6 + 4 * Math.sin(t)], 1, { w: 1, seed: 7 });
  }
  PL([-22, -10, 21, -10, -13, -20, -23, -55, -38, -55], 1, { w: 2.6, seed: 70 });
  PL([-53, -10, -17, -10], 1, { w: 3, seed: 82 });
  PL([-38, -55, -26, -55], 1, { w: 4, col: COL.dad });
  Pen.shape([-20, -46, 31, -46, 23, -21, -13, -21], { w: 2.3, seed: 73, fill: '#27282e' });
  for (let i = 0; i < 7; i++) PL([-17 + i * 7, -46, -11 + i * 5.4, -21], 1, { w: 1, seed: 20 + i });
  PL([-15, -33, 26, -33], 1, { w: 1.3, seed: 15 });
  c.restore();
}
function drawPlaythings() {
  const n = G.night;
  const visible = x => x >= G.cam - 48 && x < G.cam + G.viewW + 48 && x < G.cleo.x + 200;
  for (const d of n.drops) {
    const t = RT - d.t;
    for (let i = 0; i < 22; i++) {
      const x = d.x + Math.sin(i * 12) * t * 105,
        y = 4 - t * (d.big ? 182 : 135) * (0.55 + hf(i) * 0.52) + 260 * t * t;
      if (y < 5) PL([x, y, x - 2 * Math.sin(i * 12), y + 4 - 11 * t], 1, { w: 2.3, col: i % 2 ? COL.blue : COL.chalk, seed: 41 + i });
    }
  }
  drawCat();
  if (!n.active) return;
  if (n.listening) drawEarphones();
  if (n.race) {
    for (let i = 0; i < 5; i++) PL([5498, i * 6 - 8, 5505, i * 6 - 5], 1, { w: 3, seed: i + 10, col: LIT });
    for (const x of [5040, 5180, 5320, 5460])
      if (visible(x)) {
        PL([x - 10, 7, x, 1, x - 10, -5, x, 1, x + 9, 1], 1, { col: COL.green, w: 2.3 });
      }
  }
  if (visible(n.cartX)) drawCart(n.cartX, n);
  for (const x of BUMPS)
    if (visible(x)) {
      const next = n.ride && x === BUMPS[n.ride.next];
      if (next && x - n.cartX < 75) {
        const pulse = 3 * Math.sin(RT * 6);
        PL([x - 7, -22 + pulse, x, -15 + pulse, x + 7, -22 + pulse], 1, { col: LIT, w: 2.4, seed: 80 });
      }
      Pen.shape([x - 12, 3, x - 8, -5, x + 5, -4, x + 11, 3], { w: 2, seed: x, col: LIT });
      PL([x - 6, 3, x - 2, -4, x + 2, 3], 1, { w: 1.4, col: LIT });
    }
  for (const x of QUARTERS)
    if (!n.order && !n.change.includes(x) && visible(x)) {
      Pen.glow(x, 21, 29, 19, 0.29, COL.warm);
      Pen.shape(Pen.oval(x, 21, 7.5, 5.5, 10, x, 0.09), { col: LIT, w: 2.2, seed: x });
      Pen.dot(x, 21, 2, LIT, 0.8);
      spark(x + 8, 13, 4 + 2 * Math.sin(RT * 5), COL.chalk, 0.9);
    }
}

// Lou waits in the light outside the pizza place. Pet him and he walks home with you.
function stepCat(dt) {
  const n = G.night,
    v = G.cleo;
  if (!n.active || (!n.cat && (v.x < 3400 || v.x > 4130))) return;
  const cat = n.lou || (n.lou = { x: n.cat ? v.x + 46 : 3806, f: -1, phase: 0, last: -4 });
  if (!n.cat && !G.lock && v.x > 3670 && v.x < 3820 && !n.noticed) {
    n.noticed = true;
    noise('mrrp?', cat.x, -47);
    G.jess.gaze = { x: cat.x, y: -15, until: RT + 1.7 };
  }
  const dest = n.cat ? v.x + 51 * v.f : cat.x;
  const dx = dest - cat.x;
  cat.moving = Math.abs(dx) > 2;
  if (cat.moving) {
    cat.f = Math.sign(dx);
    const speed = Math.min(196, 89 + Math.abs(dx) * 1.1);
    cat.x = approach(cat.x, dest, speed * dt);
    cat.phase += dt * speed * 0.21;
  } else cat.f = v.x > cat.x ? 1 : -1;
}
function petCat(x, y) {
  const n = G.night,
    c = n.lou;
  if (!c || Math.abs(c.x - x) > 25 || Math.abs(y + 10) > 24) return false;
  if (RT - c.last < 1.5) return true;
  G.cleo.gaze = { x: c.x, y: -16, until: RT + 2 };
  c.last = RT;
  if (!n.cat) {
    n.cat = true;
    sayText(G.jess, 'hi, lou!');
    saveWalk();
  } else noise('prrr', c.x, -33);
  if (Snd.on) Snd.tone(570, 0.28, 'sine', 0.024, 360);
  return true;
}
function drawCat() {
  const c = G.night.lou;
  if (!c || sx(c.x) < -62 || sx(c.x) > W + 62) return;
  ctx.save();
  const step = c.moving ? Math.sin(c.phase) : 0;
  ctx.translate(c.x, 3 - Math.abs(step) * 2);
  ctx.scale(c.f, 1);
  const sw = 4 * Math.sin(3 * RT);
  const tail = [-8, -10, -17, -12, -19, -24, -16 + sw, -31, -13 + sw, -27];
  Pen.line(tail, { w: 5, seed: 184 });
  Pen.line(tail, { w: 2.4, col: COL.dark, seed: 184 });
  for (const i of [-1, 1]) Pen.line([i * 7, -11, i * (6 + step * 5), 0, i * (6 + step * 5) + 3, 0], { w: 2.4, seed: 555 + i });
  Pen.shape(Pen.oval(-1, -11, 12, 8, 13, 593, 0.06), { w: 1.9, seed: 612 });
  ctx.translate(9, -18 + Math.sin(RT * 2) * 0.65);
  Pen.shape([-9, 1, -10, -11, -4, -6, 3, -6, 9, -11, 9, 2, 4, 7, -5, 7], { w: 1.9, seed: 530 });
  for (const i of [-1, 1]) {
    if (RT - c.last < 1.4 || RT % 4 < 0.14) PL([i * 4 - 2, 0, i * 4, -1, i * 4 + 2, 0], 1, { w: 1.2, seed: 180 + i });
    else Pen.dot(i * 4, -1, 1.6, LIT);
    PL([i * 6, 3, i * 13, 2], 1, { w: 0.9, seed: i + 582 });
  }
  Pen.dot(0, 2, 1.1, COL.chalk);
  if (RT - c.last < 1.4) {
    ctx.translate(0, -20 - (RT - c.last) * 8);
    Pen.shape([-5, 0, -6, -4, -3, -6, 0, -3, 3, -6, 6, -4, 5, 0, 0, 5], { w: 1.5, col: COL.dad, fill: COL.dad });
  }
  ctx.restore();
}
