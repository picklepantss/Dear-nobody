'use strict';
// the opening's cast. same chalk as take two (src/chalk.js, src/cast.js), new people, bigger poses.
// one colour each. units: vi is about 100 tall, feet at 0, up is negative.

const C = { vi: COL.pink, tater: '#f5a25d', pig: '#9fd67a', oka: '#6fd0c0', gus: '#e2646e', water: '#cfe6f2' };
const TOP = { vi: 104, tater: 128, pig: 74, oka: 162, gus: 122 };

// ---------- VI: hair over her face, a heart clip, a heart tee. tiny voice outside, huge voice inside ----------
function drawVi2(a) {
  const F = FACES[a.face] || FACES.flat, mv = a.moving, bob = mv ? Math.abs(Math.sin(a.ph)) * 1.8 : Math.sin(RT * 1.7) * .5, sd = a.seed, p = 1, c = Pen.c;
  begin(a);
  const st = a.pose === 'statue';
  const L = legs(a, st ? 7 : 6, -32, 32, { stride: 10, still: st });
  for (const l of L) { Pen.line([l.fx - 2.6, l.fy - 9, l.fx + 2.6, l.fy - 9.4], { w: 1.8, col: C.vi, seed: sd + 1, j: .2, p }); Pen.line([l.fx - 2.6, l.fy - 12.5, l.fx + 2.6, l.fy - 12.9], { w: 1.8, col: C.vi, seed: sd + 2, j: .2, p }); }
  shoe(a, L[0], 14, 6.5, { toe: 1 }); shoe(a, L[1], 14, 6.5, { toe: 1 });
  c.translate(0, -bob);
  const sway = mv ? Math.sin(a.ph) * 2 : 0, w = 3.1, P = a.pose;
  // back arm
  if (P === 'statue') Pen.line([-10, -59, -15, -46, -16, -34], { w, seed: sd + 3, p });
  else if (P === 'shrug') Pen.line([-10, -59, -21, -55, -26, -66], { w, seed: sd + 3, p });
  else if (P === 'note') Pen.line([-10, -59, -6, -46, 14, -52], { w, seed: sd + 3, p });
  else Pen.line([-10, -59, -15 - sway, -47, -11 - sway * 1.4, -37], { w, seed: sd + 3, p });
  Pen.shape([-11.5, -63, 11, -63, 14, -29, -14.5, -29], { w, seed: sd + 4, p });
  const ht = Pen.heart(2.5, -49, 5.4); Pen.hatch(ht, { gap: 1.9, w: 1.4, col: C.vi, seed: sd + 5, p }); Pen.line(ht, { close: true, w: 1.9, col: C.vi, seed: sd + 6, j: .3, p });
  // front arm
  if (P === 'statue') Pen.line([10, -59, 15, -46, 16, -34], { w, seed: sd + 7, p });
  else if (P === 'up') Pen.line([10, -59, 18, -67, 21, -80], { w, seed: sd + 7, p });
  else if (P === 'wave') { const k = Math.sin(RT * 12) * 4; Pen.line([10, -59, 19, -68, 22 + k, -82], { w, seed: sd + 7, p }); }
  else if (P === 'shrug') Pen.line([10, -59, 21, -55, 26, -66], { w, seed: sd + 7, p });
  else if (P === 'give') { Pen.line([10, -59, 19, -52, 29, -55], { w, seed: sd + 7, p }); if (a.bill) bill(31, -58, 1); }
  else if (P === 'note') { Pen.line([10, -59, 18, -50, 22, -54], { w, seed: sd + 7, p }); Pen.shape([12, -66, 30, -68, 31, -48, 13, -46], { w: 1.8, seed: sd + 50, fill: '#d9d5c8', fal: .9, j: .3 }); }
  else Pen.line([10, -59, 15.5 + sway, -47, 10 + sway * 1.4, -37.5], { w, seed: sd + 7, p });
  // head
  const hx = 1.5 + a.lookX, hy = -80, tiltH = (mv ? Math.sin(a.ph) * .03 : 0) + a.lookY * .05 + (a.headTilt || 0);
  c.save(); c.translate(hx, hy); c.rotate(tiltH);
  const lag = mv ? -2.4 : Math.sin(RT * 1.3) * .4, lift = a.hop > 2 ? -3 : 0;
  Pen.shape(Pen.oval(0, 0, 18.5, 17.5, 16, sd + 9, .05), { w, seed: sd + 10, p });
  drawEye(a, 9.2, 3.6, 4.9 * (a.face === 'wide' ? 1.25 : 1), F[0], F[1], { browY: -8, pupil: a.face === 'wide' ? .4 : .64, shine: 1 });
  drawMouth(a, 9, 12.4, 4.2, F[2]);
  if (a.blush) { Pen.line([12.5, 8, 15, 6.6], { w: 1.4, col: C.vi, seed: sd + 12, j: .2 }); Pen.line([14.5, 9, 16.6, 7.6], { w: 1.4, col: C.vi, seed: sd + 13, j: .2 }); }
  const hair = [-19.5 + lag, 21 + lift, -22.5 + lag * .6, 6, -22, -6, -16.5, -17, -6, -22.5, 6, -22, 15.5, -16.5, 20.5, -7, 21.5, -2, 15.5, -5.5, 8.5, -6.5, 2, -3.5, -2.5, 4, -5, 13, -5.5 + lag * .5, 22.5 + lift, -12 + lag, 25 + lift];
  Pen.fill(hair, COL.dark, 1); Pen.hatch(hair, { gap: 2.5, w: 1.75, seed: sd + 14, p, slant: .75 }); Pen.line(hair, { close: true, w: 3, seed: sd + 15, p });
  const cl = Pen.heart(-9.5, -13.5, 4.2); Pen.fill(cl, COL.dark, 1); Pen.hatch(cl, { gap: 1.5, w: 1.4, col: C.vi, seed: sd + 16, p }); Pen.line(cl, { close: true, w: 1.8, col: C.vi, seed: sd + 17, j: .25, p });
  c.restore();
  c.restore();
}
function bill(x, y, s) { Pen.shape([x - 7 * s, y - 4 * s, x + 7 * s, y - 4.5 * s, x + 7.5 * s, y + 4 * s, x - 6.5 * s, y + 4.5 * s], { w: 1.5, col: C.pig, seed: 61, fill: COL.dark, j: .3 }); Hand.write(Pen.c, '$', x - 2.2 * s, y + 3 * s, 8 * s, null, { col: C.pig }); }

// ---------- TATER: a human firework. a bun with a pencil through it, freckles, never still ----------
function drawTater(a) {
  const F = FACES[a.face] || FACES.grin, mv = a.moving, sd = a.seed, p = 1, c = Pen.c, col = C.tater, P = a.pose, w = 3.1;
  begin(a);
  if (P === 'hop') { const k = Math.sin(RT * 10); c.translate(0, -Math.abs(k) * 7); c.rotate(k * .07); }
  const bob = mv ? Math.abs(Math.sin(a.ph)) * 2.4 : Math.sin(RT * 2.4) * .8;
  if (P === 'hop') {
    Pen.line([-4, -42, -3, -21, -2, -5], { w, seed: sd + 1, p });
    Pen.line([5, -42, 17, -33, 9, -24], { w, seed: sd + 2, p });
    shoe(a, { fx: -1, fy: 0, hx: -5 }, 14, 6, { toe: 1, lace: col });
    sock(9, -24, sd);
  } else {
    const L = legs(a, 5, -42, 42, { stride: 16, w });
    shoe(a, L[0], 14, 6, { toe: 1, lace: col });
    if (a.oneShoe) sock(L[1].fx + 2, L[1].fy - 3, sd); else shoe(a, L[1], 15, 8, {}); // the other one is a boot. they are a pair now
  }
  c.translate(0, -bob);
  const sw = mv ? Math.sin(a.ph) * 4 : 0, s = Math.sin(RT * 14);
  const arms = {
    idle: [[-10, -76, -16 - sw, -62, -13 - sw, -50], [10, -76, 16 + sw, -62, 13 + sw, -50]],
    flail: [[-10, -76, -23, -86 + s * 6, -27, -102 + s * 9], [10, -76, 23, -88 - s * 6, 27, -104 - s * 9]],
    jazz: [[-10, -76, -23, -72, -33, -82 + s * 2], [10, -76, 23, -72, 33, -82 - s * 2]],
    point: [[-10, -76, -16, -62, -13, -50], [10, -76, 25, -82, 40, -88]],
    carry: [[-10, -76, -16 - sw, -62, -13 - sw, -50], [10, -76, 22, -66, 30, -68]],
    hop: [[-10, -76, -1, -56, 7, -36], [10, -76, 19, -58, 13, -34]],
    brush: [[-10, -76, -18, -64, -15, -52], [10, -76, 21, -74, 17, -91]],
    lean: [[-10, -76, -24, -78, -30, -70], [10, -76, 24, -78, 30, -70]]
  }[P] || [[-10, -76, -16 - sw, -62, -13 - sw, -50], [10, -76, 16 + sw, -62, 13 + sw, -50]];
  Pen.line(arms[0], { w, seed: sd + 3, p });
  // a striped tee and baggy shorts
  Pen.shape([-11, -80, 11, -80, 13, -44, -13, -44], { w: 3, seed: sd + 4, p });
  for (let i = 0; i < 3; i++) Pen.line([-11.5, -70 + i * 9, 12, -71 + i * 9], { w: 2.6, col: col, seed: sd + 20 + i, j: .5, p });
  Pen.shape([-14, -46, 14, -46, 15, -34, 2, -34, 0, -38, -2, -34, -15, -34], { w: 2.6, seed: sd + 5, p });
  Pen.line(arms[1], { w, seed: sd + 6, p });
  const hand = arms[1].slice(-2);
  if (P === 'carry') heldShoe(hand[0] + 3, hand[1] + 1, sd);
  if (P === 'hop') heldShoe(hand[0] + 2, hand[1] + 4, sd);
  // head
  c.save(); c.translate(2 + a.lookX, -97); c.rotate(a.lookY * .05 + (a.headTilt || 0) + (P === 'flail' ? s * .05 : 0));
  // the bun, with a pencil stuck through it
  const bun = Pen.oval(-3, -22, 12, 10, 12, sd + 30, .18); Pen.fill(bun, COL.dark, 1); Pen.hatch(bun, { gap: 2.6, w: 1.5, seed: sd + 31, slant: -.6 }); Pen.line(bun, { close: true, w: 2.8, seed: sd + 32, j: .9 });
  Pen.line([-17, -31, 9, -15], { w: 2.4, col: col, seed: sd + 33, j: .2 }); Pen.line([9, -15, 12, -13], { w: 1.6, seed: sd + 34, j: .1 });
  for (let i = 0; i < 3; i++) Pen.line([-14 + i * 9, -28, -18 + i * 11 + Math.sin(RT * 3 + i) * 2, -38 - i], { w: 1.6, seed: sd + 35 + i, j: .6 }); // flyaways
  Pen.shape(Pen.oval(0, 0, 17, 16, 15, sd + 9, .05), { w: 3, seed: sd + 10, p });
  const hair = [-17, 4, -18, -6, -12, -14, -2, -17, 9, -16, 16, -9, 18, -2, 10, -6, 4, -3, 1, -8, -6, -4, -12, -2];
  Pen.fill(hair, COL.dark, 1); Pen.hatch(hair, { gap: 2.4, w: 1.5, seed: sd + 36, slant: .6 }); Pen.line(hair, { close: true, w: 2.6, seed: sd + 37 });
  drawEye(a, 4, 3, 4.6, F[0], F[1], { sd: 1, pupil: .5, shine: 1 }); drawEye(a, 13.5, 3.2, 4.3, F[0], F[1] == null ? null : -F[1], { sd: 5, pupil: .5, shine: 1 });
  for (let i = 0; i < 3; i++) Pen.dot(1 + i * 2.6, 9.5 + (i % 2), .9, col); for (let i = 0; i < 3; i++) Pen.dot(12 + i * 2.6, 9.6 + (i % 2), .9, col);
  drawMouth(a, 9, 12, 4.4, F[2]);
  if (a.toast) { Pen.shape([10, 10, 21, 8, 22, 18, 11, 19], { w: 2, seed: sd + 40, fill: '#3a3026', j: .4 }); Pen.line([12, 11, 20, 10], { w: 1.4, col: col, seed: sd + 41, j: .3 }); }
  if (a.brush) { Pen.line([12, 12, 26, 6], { w: 2.4, col: col, seed: sd + 42, j: .2 }); for (let i = 0; i < 5; i++) Pen.dot(9 + i * 2.2 + Math.sin(RT * 20 + i), 14 + Math.cos(i * 2) * 1.5, 1.3); }
  c.restore();
  c.restore();
}
function sock(x, y, sd) { const o = Pen.oval(x + 3, y - 1, 7, 3.6, 10, sd + 70, .1); Pen.fill(o, COL.dark, 1); Pen.hatch(o, { gap: 1.8, w: 1.2, col: C.tater, seed: sd + 71 }); Pen.line(o, { close: true, w: 1.8, seed: sd + 72, j: .3 }); }
function heldShoe(x, y, sd) { Pen.shape([x - 6, y + 4, x - 6, y - 3, x + 1, y - 4, x + 6, y - 1, x + 8, y + 4], { w: 2.2, seed: sd + 80, j: .3 }); Pen.line([x - 5, y - 5, x - 9, y - 11, x - 3, y - 9], { w: 1.4, col: C.tater, seed: sd + 81, j: .5 }); }

// ---------- PIGEON: nine. a bucket hat, sunglasses, a businessman's smirk ----------
function drawPig(a) {
  const F = FACES[a.face] || FACES.smug, sd = a.seed, c = Pen.c, col = C.pig, P = a.pose;
  begin(a);
  const L = legs(a, 3.5, -19, 19, { stride: 7, w: 2.8, shoeH: 4 }); shoe(a, L[0], 10, 4.5, {}); shoe(a, L[1], 10, 4.5, {});
  const bob = a.moving ? Math.abs(Math.sin(a.ph)) * 1.5 : Math.sin(RT * 2) * .4; c.translate(0, -bob);
  Pen.line([-8, -40, -12, -30, -7, -22], { w: 2.8, seed: sd + 3 });
  const vest = [-9, -44, 9, -44, 11, -17, -11, -17]; Pen.shape(vest, { w: 2.8, seed: sd + 4 });
  Pen.hatch([-9, -44, -3, -44, -4, -17, -11, -17], { gap: 2.2, w: 1.4, col, seed: sd + 5 }); Pen.hatch([3, -44, 9, -44, 11, -17, 4, -17], { gap: 2.2, w: 1.4, col, seed: sd + 6 });
  if (P === 'rock') { Pen.line([8, -40, 17, -48, 21, -58], { w: 2.8, seed: sd + 7 }); Pen.shape(Pen.oval(23, -62, 6, 4.6, 9, sd + 8, .25), { w: 2.2, seed: sd + 9, fill: '#3b3b42' }); Pen.dot(25, -63, .9); Pen.dot(21, -63, .9); }
  else if (P === 'cash') { Pen.line([8, -40, 16, -46, 22, -56], { w: 2.8, seed: sd + 7 }); bill(24, -60, 1); }
  else if (P === 'palm') Pen.line([8, -40, 17, -44, 24, -48, 25, -51], { w: 2.8, seed: sd + 7 });
  else Pen.line([8, -40, 12, -30, 7, -22], { w: 2.8, seed: sd + 7 });
  c.save(); c.translate(1 + a.lookX * .6, -59); c.rotate(a.lookY * .04 + (a.headTilt || 0));
  Pen.shape(Pen.oval(0, 0, 15, 14, 14, sd + 9, .05), { w: 2.9, seed: sd + 10 });
  // sunglasses, always
  for (const gx of [3, 12]) { const g = [gx - 4.4, -2, gx + 4.4, -2, gx + 4, 3.5, gx - 4, 3.5]; Pen.fill(g, '#0d0d10', 1); Pen.line(g, { close: true, w: 1.8, seed: sd + gx, j: .2 }); Pen.line([gx - 2.5, -.5, gx, -1], { w: 1.2, col, seed: sd + 20 + gx, j: .1 }); }
  Pen.line([7.4, -1, 7.6, -1], { w: 1.8, seed: sd + 22 }); const bt = F[1] || 0; Pen.line([-.5, -6 - bt * 3, 7, -5], { w: 2, seed: sd + 23, j: .2 }); Pen.line([8.5, -5, 16, -6 + bt * 3], { w: 2, seed: sd + 24, j: .2 });
  drawMouth(a, 9, 9, 3.6, F[2]);
  const hat = [-14, -6, -11, -18, 0, -21, 11, -18, 14, -6]; Pen.fill(hat, COL.dark, 1); Pen.line(hat, { w: 2.6, seed: sd + 25 });
  Pen.line([-14, -9, 14, -9], { w: 2.2, col, seed: sd + 26, j: .3 }); Pen.line([-21, -4, -10, -7, 10, -7, 22, -4], { w: 2.8, seed: sd + 27, j: .3 });
  c.restore();
  c.restore();
}

// ---------- MR. OKAFOR: tall, calm, a three-piece suit, a garden hose ----------
function okaNozzle(a) { return a.hoseBack ? [-8, -100] : [34, -96]; }
function drawOka(a) {
  const F = FACES[a.face] || FACES.soft, sd = a.seed, c = Pen.c, col = C.oka;
  begin(a);
  const L = legs(a, 5, -64, 64, { stride: 16, w: 3 }); shoe(a, L[0], 15, 5, {}); shoe(a, L[1], 15, 5, {});
  c.translate(0, -(Math.sin(RT * 1.1) * .5));
  Pen.line([-13, -124, -17, -100, -15, -78], { w: 3.1, seed: sd + 3 });
  const jk = [-14, -130, 14, -130, 16, -60, -16, -60]; Pen.shape(jk, { w: 3.2, seed: sd + 4 });
  Pen.line([-7, -130, 0, -104, 7, -130], { w: 2, seed: sd + 5, j: .2 });
  const tie = [-2.5, -127, 2.5, -127, 3.4, -100, 0, -95, -3.4, -100]; Pen.fill(tie, COL.dark, 1); Pen.hatch(tie, { gap: 1.6, w: 1.3, col, seed: sd + 6 }); Pen.line(tie, { close: true, w: 1.6, col, seed: sd + 7, j: .2 });
  Pen.line([7, -112, 12, -112, 10, -108], { w: 1.8, col, seed: sd + 8, j: .2 }); // pocket square
  for (let i = 0; i < 2; i++) Pen.dot(0, -90 + i * 9, 1.2);
  const n = okaNozzle(a);
  if (a.hoseBack) Pen.line([13, -124, 2, -110, n[0], n[1]], { w: 3.1, seed: sd + 9 });
  else Pen.line([13, -124, 24, -104, n[0] - 3, n[1] + 1], { w: 3.1, seed: sd + 9 });
  Pen.line([n[0] - 4, n[1] + 1, n[0] + 3 * (a.hoseBack ? -1 : 1), n[1] - 1], { w: 3.6, col, seed: sd + 10, j: .2 });
  c.save(); c.translate(1 + a.lookX * .7, -145); c.rotate(a.lookY * .03 + (a.headTilt || 0));
  Pen.shape(Pen.oval(0, 0, 12.5, 14.5, 14, sd + 11, .04), { w: 3, seed: sd + 12 });
  const fl = [-12.5, -5, -12, -16, 12, -16, 12.5, -5, 9, -9, -9, -9]; Pen.fill(fl, COL.dark, 1); Pen.hatch(fl, { gap: 2, w: 1.3, seed: sd + 13 }); Pen.line(fl, { close: true, w: 2.4, seed: sd + 14 });
  if (a.wink) { Pen.line([2, 1, 7, 1.5], { w: 2, seed: sd + 15 }); drawEye(a, 10.5, 1, 3, .35, null, { sd: 5 }); }
  else { drawEye(a, 3, 1, 3, F[0], null, { sd: 1 }); drawEye(a, 10.5, 1, 3, F[0], null, { sd: 5 }); }
  Pen.line([2, 7, 7, 8.5, 13, 7], { w: 3.4, seed: sd + 16, j: .2 }); // the moustache
  drawMouth(a, 7.5, 11.5, 3, F[2] === 'smile' ? 'smile' : 'flat');
  c.restore();
  c.restore();
}

// ---------- GUS: helmet, elbow pads, a board. has basically landed it ----------
function drawGus(a) {
  const F = FACES[a.face] || FACES.grin, sd = a.seed, c = Pen.c, col = C.gus;
  if (a.mode === 'stuck') { // just his legs, sticking out of the hedge, kicking
    const k = Math.sin(RT * (a.kick ? 16 : 3)) * (a.kick ? 6 : 2);
    c.save(); c.translate(a.x, -30);
    Pen.line([-4, 0, -7 + k, -22, -5 + k, -40], { w: 3.1, seed: sd + 1 }); Pen.line([5, 0, 9 - k, -20, 8 - k, -38], { w: 3.1, seed: sd + 2 });
    c.save(); c.translate(-5 + k, -40); c.rotate(Math.PI); shoe(a, { fx: 0, fy: 0, hx: -1 }, 14, 5.5, { toe: 1 }); c.restore();
    c.save(); c.translate(8 - k, -38); c.rotate(Math.PI); shoe(a, { fx: 0, fy: 0, hx: 1 }, 14, 5.5, { toe: 1 }); c.restore();
    c.restore(); return;
  }
  begin(a);
  const air = a.mode === 'air';
  if (a.board) { Pen.line([-17, -5, 17, -5, 21, -8], { w: 3, seed: sd + 1, j: .3 }); Pen.shape(Pen.oval(-11, -2, 2.6, 2.6, 7, sd + 2), { w: 1.8, seed: sd + 2, j: .2 }); Pen.shape(Pen.oval(11, -2, 2.6, 2.6, 7, sd + 3), { w: 1.8, seed: sd + 3, j: .2 }); c.translate(0, -7); }
  if (air) c.rotate(a.spin || 0);
  const L = legs(a, 6, -44, 44, { stride: 12, still: true, w: 3.1 }); if (air) { L[0].fx = -12; L[1].fx = 14; }
  shoe(a, L[0], 14, 5.5, { toe: 1 }); shoe(a, L[1], 14, 5.5, { toe: 1 });
  const fl = Math.sin(RT * 16) * 8;
  Pen.line([-10, -78, -24, -82 + fl, -32, -94 - fl], { w: 3.1, seed: sd + 4 });
  Pen.shape([-11, -82, 11, -82, 12.5, -44, -12.5, -44], { w: 3, seed: sd + 5 });
  Pen.hatch([-12, -66, 12, -66, 12.3, -58, -12.3, -58], { gap: 2.4, w: 1.6, col, seed: sd + 6 });
  Pen.line([10, -78, 24, -84 - fl, 32, -96 + fl], { w: 3.1, seed: sd + 8 });
  Pen.shape(Pen.oval(19, -82 - fl * .5, 4, 3.4, 8, sd + 7), { w: 2, seed: sd + 7, fill: COL.dark }); // elbow pad
  c.save(); c.translate(1 + a.lookX, -97);
  Pen.shape(Pen.oval(0, 0, 14.5, 15, 14, sd + 9, .05), { w: 2.9, seed: sd + 10 });
  drawEye(a, 1, 1, 3.8, F[0], F[1], { sd: 1 }); drawEye(a, 10.5, 1.3, 3.8, F[0], F[1], { sd: 5 });
  drawMouth(a, 6, 9.5, 5, F[2]);
  const hel = [-17, 0, -16, -12, -8, -20, 3, -22, 12, -18, 17, -9, 17, -2]; Pen.fill(hel, COL.dark, 1); Pen.line(hel, { close: true, w: 3, seed: sd + 11 });
  Pen.line([-3, -21, 0, -12, 1, -1], { w: 3, col, seed: sd + 12, j: .3 }); Pen.line([-15, 0, -10, 12], { w: 1.4, seed: sd + 13, j: .3 });
  c.restore();
  c.restore();
}

// ---------- the cat, who was asleep on tater's windowsill until just now ----------
function drawCat(k) {
  const c = Pen.c; c.save(); c.translate(k.x, k.y); c.scale(k.f, 1); c.rotate(k.rot || 0);
  const body = Pen.oval(0, -9, 12, 7, 12, 501, .08); Pen.shape(body, { w: 2.4, seed: 502 });
  Pen.shape(Pen.oval(11, -18, 6.5, 6, 10, 503, .05), { w: 2.4, seed: 504 });
  Pen.line([6, -22, 7, -29, 11, -24], { w: 2, seed: 505, j: .2 }); Pen.line([12, -24, 16, -29, 16, -21], { w: 2, seed: 506, j: .2 });
  const sw = Math.sin(RT * 4) * 3; Pen.line([-11, -10, -19, -16, -18 + sw, -27], { w: 2.4, seed: 507 });
  if (k.puff) for (let i = 0; i < 7; i++) { const g = i / 7 * Math.PI - Math.PI; Pen.line([Math.cos(g) * 12, -9 + Math.sin(g) * 7, Math.cos(g) * 16, -9 + Math.sin(g) * 10], { w: 1.4, seed: 510 + i, j: .4 }); }
  Pen.line([9, -18.5, 10.5, -18.5], { w: 1.8, seed: 508 }); Pen.line([13, -18.5, 14.5, -18.5], { w: 1.8, seed: 509 });
  if (!k.air) { Pen.line([-7, -4, -7, 0], { w: 2, seed: 511 }); Pen.line([7, -4, 7, 0], { w: 2, seed: 512 }); }
  c.restore();
}

const DRAW2 = { vi: drawVi2, tater: drawTater, pig: drawPig, oka: drawOka, gus: drawGus };
