'use strict';
// the people of hollow lake. same chalk as take two: a dark solid shape, a thick dry edge, one colour each.
// strangers get no colour at all. vi only sees the colour of people she knows.
// units: vi is about 100 tall, feet at (0,0), up is negative. everyone faces +x and is flipped by a.f.

const C = { vi: '#a78bfa', tater: '#f5a25d', june: '#6fd6c0', mooney: '#ecd27c', mum: '#f08fb0', haddock: '#8fc4dc', ollie: '#9fd67a', mayor: '#e0707a', town: '#c9c6d4', none: '#a3a1b0' };
const GRAYV = '#8f8d9c';
function hexMix(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); }
// vi's violet fades a little with every breath she holds. quantised so the chalk textures stay cached
function viCol(v) { const k = Math.round(clamp(v == null ? (G ? G.violet : 1) : v, 0, 1) * 20) / 20; return k >= 1 ? C.vi : hexMix(GRAYV, C.vi, k); }

FACES.puff = [.02, -.32, 'puff']; FACES.gasp = [.35, -.3, 'o']; FACES.hurt = [.3, -.45, 'flat']; FACES.laugh = [1, -.2, 'grin']; FACES.shy = [.55, -.25, 'smile'];
function mouth(a, x, y, w, kind, col) {
  if (kind === 'puff') { Pen.line([x - w * .5, y, x + w * .4, y - .3], { w: 2, seed: a.seed + 44, j: .2 }); Pen.line(Pen.arc(x + w * 1.1, y - 2, 3.4, 3.8, -1.3, 1.4, 6), { w: 1.8, seed: a.seed + 45, j: .2 }); return; }
  drawMouth(a, x, y, w, kind);
}
function face(a, F) { return FACES[a.face] || F || FACES.flat; }
function bodyBob(a, k) { return a.moving ? Math.abs(Math.sin(a.ph)) * k : Math.sin(RT * 1.6 + a.seed) * .5; }
function lineArms(a, A, B, w, sd) { Pen.line(A, { w, seed: sd }); if (B) Pen.line(B, { w, seed: sd + 1 }); }
function fist(x, y) { Pen.dot(x, y, 2.3); }
// sitting legs: hips at (0,hy), knees forward, feet down
function sitLegs(a, hy, len, w, dangle) { const sd = a.seed; for (let i = 0; i < 2; i++) { const o = i * 4 - 2, sw = dangle ? Math.sin(RT * 1.8 + i * 2.2) * 3 : 0; Pen.line([o, hy, 15 + o, hy - 1, 17 + o + sw, hy + len * .55], { w, seed: sd + 60 + i }); } return [{ fx: 15 + 2 + (dangle ? Math.sin(RT * 1.8) * 3 : 0), fy: hy + len * .55 }, { fx: 21, fy: hy + len * .55 }]; }

// ---------- VI ----------
function drawVi(a) {
  const col = a.col || viCol(), F = face(a), P = a.pose, mv = a.moving, sd = a.seed, c = Pen.c, w = 3.1;
  begin(a);
  const shake = a.shake ? (Math.random() - .5) * a.shake : 0; c.translate(shake, 0);
  const sit = P === 'sit';
  if (sit) { const L = sitLegs(a, -32, 32, w); for (const l of L) shoe(a, { fx: l.fx - 2, fy: l.fy + 5, hx: 0 }, 13, 6, { toe: 1 }); }
  else {
    const L = legs(a, P === 'hold' ? 7 : 6, -32, 32, { stride: a.run ? 13 : 9 });
    for (const l of L) { Pen.line([l.fx - 2.6, l.fy - 9, l.fx + 2.6, l.fy - 9.4], { w: 1.8, col, seed: sd + 1, j: .2 }); Pen.line([l.fx - 2.6, l.fy - 12.5, l.fx + 2.6, l.fy - 12.9], { w: 1.8, col, seed: sd + 2, j: .2 }); }
    shoe(a, L[0], 14, 6.5, { toe: 1 }); shoe(a, L[1], 14, 6.5, { toe: 1 });
  }
  const bob = bodyBob(a, 1.6) + (P === 'hold' ? 2 : 0); c.translate(0, -bob);
  const lean = a.lean != null ? a.lean : P === 'gasp' ? .42 : P === 'window' ? .18 : 0;
  if (lean) { c.translate(0, -32); c.rotate(lean); c.translate(0, 32); }
  const sway = mv ? Math.sin(a.ph) * 1.4 : 0, sl = a.face === 'sad' ? 2 : 0;
  // back arm
  const back = {
    hold: [-10, -59, -14.5, -47, -13, -37], gasp: [-10, -59, -2, -46, 6, -34], hug: [-10, -59, 6, -57, 26, -60], sketch: [-10, -59, 2, -50, 14, -52], window: [-10, -59, 8, -56, 24, -58],
    climb: [-10, -59, -14, -74, -10, -92], cross: [-10, -59, -14, -46, 0, -41], sit: [-10, -59, -6, -46, 6, -38], wave: [-10, -59, -15, -47, -11, -37]
  }[P] || [-10, -59 + sl, -15 - sway, -47, -11 - sway, -37];
  Pen.line(back, { w, seed: sd + 3 });
  Pen.shape([-11.5, -63 + sl, 11, -63 + sl, 14, -29, -14.5, -29], { w, seed: sd + 4 });
  const ht = Pen.heart(2.5, -49, 5.4); Pen.hatch(ht, { gap: 1.9, w: 1.4, col, seed: sd + 5 }); Pen.line(ht, { close: true, w: 1.9, col, seed: sd + 6, j: .3 });
  // front arm
  if (P === 'cross') Pen.line([10, -59, 15, -48, 2, -44], { w, seed: sd + 7 });
  else if (P === 'up') Pen.line([10, -59, 18, -66, 21, -78], { w, seed: sd + 7 });
  else if (P === 'hold') { Pen.line([10, -59, 14.5, -47, 13, -37], { w, seed: sd + 7 }); fist(13, -36); fist(-13, -36); }
  else if (P === 'gasp') Pen.line([10, -59, 12, -46, 14, -32], { w, seed: sd + 7 });
  else if (P === 'throw') { const k = clamp(a.k || 0, 0, 1); Pen.line([10, -59, lerp(2, 22, k), lerp(-74, -70, k), lerp(-6, 32, k), lerp(-84, -84, k)], { w, seed: sd + 7 }); }
  else if (P === 'reach' || P === 'window') Pen.line([10, -59, 22, -60, 32, -64], { w, seed: sd + 7 });
  else if (P === 'hug') Pen.line([10, -59, 22, -60, 30, -62], { w, seed: sd + 7 });
  else if (P === 'wave') { const k = Math.sin(RT * 9) * 4; Pen.line([10, -59, 19, -68, 22 + k, -82], { w, seed: sd + 7 }); }
  else if (P === 'climb') Pen.line([10, -59, 16, -76, 20, -94], { w, seed: sd + 7 });
  else if (P === 'sketch' || P === 'sit' && a.book) {
    Pen.shape([10, -64, 28, -66, 30, -46, 12, -44], { w: 2, seed: sd + 50, fill: '#d6d1c4', fal: .92, j: .3 });
    for (let i = 0; i < 3; i++) Pen.line([14, -60 + i * 4.5, 24 + (i % 2) * 2, -61 + i * 4.5], { w: 1, kind: 'pencil', col: '#555', seed: sd + 51 + i, j: .4 });
    const k = Math.sin(RT * 7) * 3; Pen.line([10, -59, 16, -50, 20 + k, -54], { w, seed: sd + 7 }); Pen.line([20 + k, -54, 24 + k, -60], { w: 1.6, col: COL.gold, seed: sd + 52, j: .2 });
  }
  else if (sit) Pen.line([10, -59, 14, -46, 18, -36], { w, seed: sd + 7 });
  else Pen.line([10, -59 + sl, 15.5 + sway, -47, 10 + sway, -37.5], { w, seed: sd + 7 });
  if (a.carry === 'cone' && !['sketch', 'hold', 'gasp', 'throw', 'reach', 'hug', 'wave', 'climb', 'window', 'up', 'cross'].includes(P)) { Pen.shape([9, -38, 17, -38, 13, -26], { w: 1.8, col: COL.gold, seed: sd + 72, j: .2 }); Pen.shape(Pen.oval(13, -41, 4.6, 4, 8, sd + 73), { w: 1.8, col: '#9fd6b0', seed: sd + 74, fill: '#cfe9d8', fal: .8 }); }
  if (a.carry === 'apple') Pen.shape(Pen.oval(12, -35, 4, 4, 8, sd + 70), { w: 1.8, col: C.mum, seed: sd + 71, j: .2 });
  // head: face first, then the hair falls over it
  const hx = 1.5 + a.lookX, hy = -80 + (a.face === 'sad' ? 2 : 0) - (P === 'hold' ? 1.5 : 0), tiltH = (a.face === 'sad' ? .1 : 0) + (mv ? Math.sin(a.ph) * .025 : 0) + a.lookY * .05 + (a.headTilt || 0);
  c.save(); c.translate(hx, hy); c.rotate(tiltH);
  const lag = mv ? -1.6 - (a.run ? 1.5 : 0) : Math.sin(RT * 1.3) * .4;
  Pen.shape(Pen.oval(0, 0, 18.5, 17.5, 16, sd + 9, .05), { w, seed: sd + 10 });
  drawEye(a, 9.2, 3.6, 4.9 * (a.face === 'wide' || a.face === 'puff' ? 1.2 : 1), F[0], F[1], { browY: -8, pupil: a.face === 'wide' ? .42 : .64, shine: 1 });
  mouth(a, 9, 12.4, 4.2, F[2]);
  if (a.blush) { Pen.line([12.5, 8, 15, 6.6], { w: 1.4, col, seed: sd + 12, j: .2 }); Pen.line([14.5, 9, 16.6, 7.6], { w: 1.4, col, seed: sd + 13, j: .2 }); }
  const hair = [-19.5 + lag, 21, -22.5 + lag * .6, 6, -22, -6, -16.5, -17, -6, -22.5, 6, -22, 15.5, -16.5, 20.5, -7, 21.5, -2, 15.5, -5.5, 8.5, -6.5, 2, -3.5, -2.5, 4, -5, 13, -5.5 + lag * .5, 22.5, -12 + lag, 25];
  Pen.fill(hair, COL.dark, 1); Pen.hatch(hair, { gap: 2.5, w: 1.75, seed: sd + 14, slant: .75 }); Pen.line(hair, { close: true, w: 3, seed: sd + 15 });
  const cl = Pen.heart(-9.5, -13.5, 4.2); Pen.fill(cl, COL.dark, 1); Pen.hatch(cl, { gap: 1.5, w: 1.4, col: a.clipCol || col, seed: sd + 16 }); Pen.line(cl, { close: true, w: 1.8, col: a.clipCol || col, seed: sd + 17, j: .25 });
  c.restore();
  c.restore();
}

// ---------- TATER: the loud half of vi. a bun with a pencil through it, freckles, never still ----------
function drawTater(a) {
  const col = C.tater, F = face(a, FACES.grin), P = a.pose, mv = a.moving, sd = a.seed, c = Pen.c, w = 3.1;
  begin(a);
  const idleBounce = !mv && !['sit', 'sitdock', 'hug', 'lean', 'tie', 'blow'].includes(P) ? Math.abs(Math.sin(RT * 3.1 + sd)) * 1.6 : 0;
  if (P === 'hop' || P === 'shoe') { const k = Math.sin(RT * 9); c.translate(0, -Math.max(0, k) * 6); }
  if (P === 'sit' || P === 'sitdock') { const L = sitLegs(a, -40, 38, w, P === 'sitdock'); shoe(a, { fx: L[0].fx - 2, fy: L[0].fy + 5, hx: 0 }, 14, 6, { toe: 1, lace: col }); shoe(a, { fx: L[1].fx - 2, fy: L[1].fy + 5, hx: 1 }, 15, 8, {}); }
  else if (P === 'hop' || P === 'shoe') {
    Pen.line([-3, -42, -3, -21, -2, -6], { w, seed: sd + 1 });
    Pen.line([5, -42, 17, -32, 10, -22], { w, seed: sd + 2 });
    shoe(a, { fx: -1, fy: 0, hx: -5 }, 14, 6, { toe: 1, lace: col });
    if (a.oneShoe) Pen.shape(Pen.oval(12, -22, 4.5, 3, 8, sd + 80), { w: 2, seed: sd + 81, fill: '#d8d3c6', j: .3 }); else shoe(a, { fx: 9, fy: -16, hx: 5 }, 15, 8, {});
  } else {
    const L = legs(a, 5, -42, 42, { stride: a.run ? 18 : 14, w });
    shoe(a, L[0], 14, 6, { toe: 1, lace: col });
    if (a.oneShoe) Pen.shape(Pen.oval(L[1].fx + 3, L[1].fy - 3, 5.5, 3.2, 8, sd + 80), { w: 2, seed: sd + 81, fill: '#d8d3c6', j: .3 }); else shoe(a, L[1], 15, 8, {}); // the other one is a boot. they are a pair now
  }
  c.translate(0, -bodyBob(a, 2.4) - idleBounce);
  const lean = a.lean != null ? a.lean : P === 'shoe' ? .5 : P === 'blow' ? .25 : P === 'lean' ? -.12 : 0;
  if (lean) { c.translate(0, -42); c.rotate(lean); c.translate(0, 42); }
  const sw = mv ? Math.sin(a.ph) * (a.run ? 7 : 4) : 0, s = Math.sin(RT * 12);
  const arms = {
    flail: [[-10, -76, -23, -86 + s * 5, -27, -102 + s * 7], [10, -76, 23, -88 - s * 5, 27, -104 - s * 7]],
    point: [[-10, -76, -16, -62, -13, -50], [10, -76, 25, -82, 40, -88]],
    hop: [[-10, -76, -22, -70, -30, -78 + s * 3], [10, -76, 22, -66, 26, -60]],
    shoe: [[-10, -76, -18, -66, -22, -58], [10, -76, 16, -54, 14, -30]],
    hug: [[-10, -76, 6, -66, 22, -70], [10, -76, 24, -68, 30, -70]],
    sit: [[-10, -76, -6, -60, 6, -48], [10, -76, 16, -60, 22, -48]],
    sitdock: [[-10, -76, -16, -60, -20, -42], [10, -76, 14, -60, 22, -50]],
    lean: [[-10, -76, -16, -62, -13, -50], [10, -76, 16, -62, 13, -50]],
    tie: [[-10, -76, 2, -62, 18, -60], [10, -76, 20, -64, 24, -60]],
    blow: [[-10, -76, -16, -62, -13, -50], [10, -76, 20, -66, 26, -62]],
    shrug: [[-10, -76, -22, -70, -24, -80], [10, -76, 22, -70, 24, -80]],
    hands: [[-10, -76, -20, -88, -6, -104], [10, -76, 18, -90, 4, -104]],
    cone: [[-10, -76, -16, -62, -13, -50], [10, -76, 20, -66, 22, -76]],
    carwin: [[-10, -76, -16, -62, -13, -50], [10, -76, 20, -80, 24, -96]]
  }[P] || [[-10, -76, -16 - sw, -62, -13 - sw, -50], [10, -76, 16 + sw, -62, 13 + sw, -50]];
  Pen.line(arms[0], { w, seed: sd + 3 });
  // baggy shorts, a striped tee
  Pen.shape([-12, -48, 12, -48, 14, -36, -14, -36], { w: 2.6, seed: sd + 30 });
  Pen.shape([-11, -80, 11, -80, 13, -44, -13, -44], { w: 3, seed: sd + 4 });
  for (let i = 0; i < 3; i++) Pen.line([-11.5, -71 + i * 9, 12, -72 + i * 9], { w: 2.6, col, seed: sd + 20 + i, j: .5 });
  Pen.line(arms[1], { w, seed: sd + 5 });
  const hx = arms[1][4], hy = arms[1][5];
  for (let i = 0; i < 3; i++) Pen.line([hx - 4 + (arms[1][2] - hx) * .3, hy - 5 + i * 2.2 + (arms[1][3] - hy) * .3, hx + 2 + (arms[1][2] - hx) * .3, hy - 6 + i * 2.2 + (arms[1][3] - hy) * .3], { w: 1.5, col: [col, C.june, COL.chalk][i], seed: sd + 90 + i, j: .2 }); // friendship bracelets
  if (P === 'hop' || a.holdShoe) shoe(a, { fx: hx + 2, fy: hy + 4, hx: 5 }, 14, 6, { toe: 1, lace: col });
  if (P === 'cone') { Pen.shape([hx - 4, hy - 4, hx + 4, hy - 4, hx, hy + 8], { w: 2, seed: sd + 95, col: COL.gold }); Pen.shape(Pen.oval(hx, hy - 7, 5, 4.5, 8, sd + 96), { w: 2, seed: sd + 97, fill: '#e9e2d4' }); }
  // head
  c.save(); c.translate(1 + a.lookX, -96); c.rotate((mv ? Math.sin(a.ph) * .05 : Math.sin(RT * 2.2) * .03) + a.lookY * .05 + (a.headTilt || 0));
  // the bun, and the pencil through it
  const bx = -3, by = -21;
  Pen.shape(Pen.oval(bx, by, 8.5, 7.5, 12, sd + 40, .15), { w: 2.8, seed: sd + 41 }); Pen.hatch(Pen.oval(bx, by, 8.5, 7.5, 12, sd + 40, .15), { gap: 3, w: 1.3, seed: sd + 42, al: .8 });
  Pen.line([bx - 13, by + 5, bx + 12, by - 9], { w: 2.6, col: COL.gold, seed: sd + 43, j: .2 }); Pen.line([bx + 12, by - 9, bx + 15, by - 11], { w: 2, col: col, seed: sd + 44, j: .2 });
  for (let i = 0; i < 4; i++) { const g = i * 1.6 + sd; Pen.line([bx + Math.cos(g) * 7, by + Math.sin(g) * 6, bx + Math.cos(g) * 13 + Math.sin(RT * 3 + i) * 1.5, by + Math.sin(g) * 11], { w: 1.4, seed: sd + 45 + i, j: .5, al: .8 }); }
  Pen.shape(Pen.oval(0, 0, 16, 15.5, 14, sd + 9, .05), { w: 2.9, seed: sd + 10 });
  // a fringe that won't behave
  Pen.line([-15, -5, -10, -13, -4, -8, 2, -15, 8, -9, 13, -12, 16, -4], { w: 2.6, seed: sd + 11, j: .5 });
  if (P === 'blow') { drawEye(a, 3, 1.5, 3.6, .6, -.1, { sd: 1 }); drawEye(a, 12, 1.7, 3.4, .6, .1, { sd: 5 }); Pen.shape(Pen.oval(11, 10, 2.2, 2.2, 7, sd + 98), { w: 1.6, seed: sd + 99 }); }
  else { drawEye(a, 3, 1.5, 4, F[0], F[1], { sd: 1, shine: 1 }); drawEye(a, 12, 1.7, 3.7, F[0], F[1] == null ? null : -F[1], { sd: 5, shine: 1 }); mouth(a, 8, 9.5, 4.6, F[2]); }
  for (let i = 0; i < 3; i++) Pen.dot(-4 + i * 2.6, 6 + (i % 2) * 1.5, .9, col); for (let i = 0; i < 2; i++) Pen.dot(14 + i * 2.2, 7 + (i % 2) * 1.2, .8, col);
  if (a.toast) { Pen.shape([10, 9, 22, 7, 23, 16, 11, 17], { w: 2, seed: sd + 100, fill: '#c9a36b', fal: .8, j: .3, col: COL.gold }); }
  c.restore();
  c.restore();
}
// tater from the waist up, in her bedroom window
function drawTaterBust(x, y, k, col0) {
  const a = G.tater, c = Pen.c; c.save(); c.translate(x, y);
  const sd = a.seed;
  Pen.shape([-14, 40, -12, 22, 12, 22, 14, 40], { w: 3, seed: sd + 4 });
  for (let i = 0; i < 2; i++) Pen.line([-12.5, 28 + i * 8, 13, 27 + i * 8], { w: 2.4, col: C.tater, seed: sd + 20 + i, j: .5 });
  Pen.line([12, 26, 22, 18, 26, 4], { w: 3, seed: sd + 5 }); // a wave
  c.translate(0, 4); c.rotate(Math.sin(RT * 3) * .06);
  Pen.shape(Pen.oval(-3, -21, 8.5, 7.5, 12, sd + 40, .15), { w: 2.8, seed: sd + 41 }); Pen.line([-16, -16, 9, -30], { w: 2.6, col: COL.gold, seed: sd + 43, j: .2 });
  Pen.shape(Pen.oval(0, 0, 16, 15.5, 14, sd + 9, .05), { w: 2.9, seed: sd + 10 });
  Pen.line([-15, -5, -10, -13, -4, -8, 2, -15, 8, -9, 13, -12, 16, -4], { w: 2.6, seed: sd + 11, j: .5 });
  drawEye(a, 3, 1.5, 4.4, 0, -.25, { sd: 1, shine: 1 }); drawEye(a, 12, 1.7, 4.1, 0, .25, { sd: 5, shine: 1 }); drawMouth(a, 8, 9.5, 4.6, 'o');
  Pen.line([8, 13, 20, 16], { w: 2, col: COL.chalk, seed: sd + 120 }); Pen.line([20, 16, 23, 15], { w: 2.4, col: C.june, seed: sd + 121 }); // toothbrush
  c.restore();
}

// ---------- JUNE: everything ironed. a ponytail like a metronome, sunglasses on her head, a whistle ----------
function drawJune(a) {
  const col = C.june, F = face(a, FACES.smile), P = a.pose, mv = a.moving, sd = a.seed, c = Pen.c, w = 3;
  begin(a);
  if (P === 'sit') { // knees up, arms round them
    Pen.line([-2, -10, 12, -36, 16, -6], { w, seed: sd + 1 }); Pen.line([2, -10, 16, -34, 20, -6], { w, seed: sd + 2 });
    shoe(a, { fx: 15, fy: 0, hx: 0 }, 13, 5.5, {}); shoe(a, { fx: 20, fy: 0, hx: 1 }, 13, 5.5, {});
    c.translate(0, 30);
  } else if (P === 'sitdock') { const L = sitLegs(a, -40, 40, w, true); shoe(a, { fx: L[0].fx - 2, fy: L[0].fy + 5, hx: 0 }, 13, 5.5, {}); shoe(a, { fx: L[1].fx - 2, fy: L[1].fy + 5, hx: 1 }, 13, 5.5, {}); }
  else { const L = legs(a, 4.5, -42, 42, { stride: a.run ? 17 : 12, w }); shoe(a, L[0], 13, 5.5, {}); shoe(a, L[1], 13, 5.5, {}); }
  c.translate(0, -bodyBob(a, 1.6));
  const lean = a.lean != null ? a.lean : P === 'lean' ? .1 : P === 'sit' ? -.05 : 0;
  if (lean) { c.translate(0, -42); c.rotate(lean); c.translate(0, 42); }
  const sw = mv ? Math.sin(a.ph) * (a.run ? 6 : 2.5) : 0;
  const arms = {
    cross: [[-9, -78, -12, -64, 4, -60], [9, -78, 14, -64, 0, -58]],
    hip: [[-9, -78, -14 - sw, -64, -12 - sw, -52], [9, -78, 19, -66, 11, -56]],
    sit: [[-9, -78, 4, -70, 16, -66], [9, -78, 18, -70, 21, -64]],
    hide: [[-9, -78, -14, -64, -12, -52], [9, -78, 18, -84, 14, -96]],
    cone: [[-9, -78, -14, -64, -12, -52], [9, -78, 18, -68, 20, -78]],
    wave: [[-9, -78, -14, -64, -12, -52], [9, -78, 20, -86, 24 + Math.sin(RT * 9) * 4, -100]],
    sitdock: [[-9, -78, -16, -62, -20, -44], [9, -78, 14, -62, 20, -50]],
    lean: [[-9, -78, -14, -64, -12, -52], [9, -78, 14, -64, 14, -52]],
    phone: [[-9, -78, -14, -64, -12, -52], [9, -78, 16, -64, 14, -76]]
  }[P] || [[-9, -78, -14 - sw, -64, -12 - sw, -52], [9, -78, 14 + sw, -64, 12 + sw, -52]];
  Pen.line(arms[0], { w, seed: sd + 3 });
  Pen.shape([-11, -50, 11, -50, 12, -40, -12, -40], { w: 2.6, seed: sd + 30 });
  const body = [-10, -82, 10, -82, 12, -46, -12, -46];
  Pen.shape(body, { w: 2.9, seed: sd + 4 });
  Pen.hatch([-10, -82, -2, -82, -3, -46, -12, -46], { gap: 2.4, w: 1.5, col, seed: sd + 5 }); Pen.hatch([4, -82, 10, -82, 12, -46, 5, -46], { gap: 2.4, w: 1.5, col, seed: sd + 6 });
  Pen.line([1, -82, 1, -46], { w: 1.4, seed: sd + 7, j: .2 }); // the zip
  Pen.line([-4, -82, 2, -66, 7, -82], { w: 1.4, col, seed: sd + 8, j: .2 }); Pen.shape([0, -66, 5, -66, 5, -62, 0, -62], { w: 1.4, seed: sd + 9, col: COL.chalk }); // whistle
  Pen.line(arms[1], { w, seed: sd + 10 });
  const hx = arms[1][4], hy = arms[1][5];
  if (a.bracelet) { Pen.line([hx - 3 + (arms[1][2] - hx) * .3, hy - 4 + (arms[1][3] - hy) * .3, hx + 3 + (arms[1][2] - hx) * .3, hy - 5 + (arms[1][3] - hy) * .3], { w: 2, col: C.tater, seed: sd + 11, j: .2 }); }
  if (P === 'cone') { Pen.shape([hx - 4, hy - 4, hx + 4, hy - 4, hx, hy + 8], { w: 2, seed: sd + 95, col: COL.gold }); Pen.shape(Pen.oval(hx, hy - 7, 5, 4.5, 8, sd + 96), { w: 2, seed: sd + 97, fill: '#e9e2d4' }); }
  if (P === 'phone') Pen.shape([hx - 2.5, hy - 5, hx + 2.5, hy - 5, hx + 2.5, hy + 3, hx - 2.5, hy + 3], { w: 1.6, seed: sd + 12, j: .2 });
  // head and the ponytail
  const tilt = (P === 'lean' ? .3 : 0) + (a.face === 'sad' || a.face === 'hurt' ? .12 : 0) + a.lookY * .05 + (a.headTilt || 0);
  c.save(); c.translate(1 + a.lookX, -98); c.rotate(tilt);
  const pl = mv ? Math.sin(a.ph * 1) * 6 : Math.sin(RT * 1.4) * 2;
  Pen.shape([-10, -14, -18 + pl * .4, -10, -26 + pl, 4, -24 + pl, 16, -20 + pl * .6, 6, -14, -4], { w: 2.6, seed: sd + 13 });
  Pen.hatch([-10, -14, -18 + pl * .4, -10, -26 + pl, 4, -24 + pl, 16, -20 + pl * .6, 6, -14, -4], { gap: 2.6, w: 1.3, seed: sd + 14, al: .8 });
  Pen.line([-13, -13, -11, -7], { w: 3, col, seed: sd + 15, j: .2 }); // the ribbon
  Pen.shape(Pen.oval(0, 0, 15.5, 15.5, 14, sd + 16, .04), { w: 2.8, seed: sd + 17 });
  // hair: smooth, parted, nothing out of place
  const hr = [-15.5, 2, -15, -9, -8, -15.5, 2, -16.5, 11, -14, 16, -6, 16, -2, 8, -9, 0, -9, -8, -6, -13, 4];
  Pen.fill(hr, COL.dark, 1); Pen.hatch(hr, { gap: 2.6, w: 1.4, seed: sd + 18, slant: .4, al: .9 }); Pen.line(hr, { close: true, w: 2.6, seed: sd + 19 });
  // sunglasses pushed up
  Pen.shape([-2, -14, 6, -15, 6, -10, -1, -10], { w: 1.8, seed: sd + 20, j: .2 }); Pen.shape([8, -15, 15, -14, 14, -10, 8, -10], { w: 1.8, seed: sd + 21, j: .2 });
  if (P === 'hide') { c.restore(); c.restore(); return; }
  drawEye(a, 3, 2, 3.7, F[0], F[1], { sd: 1, shine: 1 }); drawEye(a, 11.5, 2.2, 3.5, F[0], F[1] == null ? null : -F[1], { sd: 5, shine: 1 });
  Pen.line([5.5, -2, 7, -4], { w: 1.2, seed: sd + 22, j: .1 }); Pen.line([14, -2, 15.5, -4], { w: 1.2, seed: sd + 23, j: .1 }); // lashes
  mouth(a, 8, 9.5, 4, F[2]);
  if (a.tears) for (let i = 0; i < 2; i++) { const k = (RT * .7 + i * .5) % 1; Pen.line([3 + i * 8, 6 + k * 10, 3 + i * 8, 8 + k * 10], { w: 1.6, col: COL.blue, seed: sd + 24 + i, j: .1, al: 1 - k }); }
  c.restore();
  c.restore();
}

// ---------- DEPUTY MOONEY: a bear in a uniform. sunflower seeds, a hat older than vi ----------
function drawMooney(a) {
  const col = C.mooney, F = face(a, FACES.soft), P = a.pose, sd = a.seed, c = Pen.c, w = 3.6;
  begin(a);
  const L = legs(a, 9, -44, 44, { stride: 10, w: 4 }); shoe(a, L[0], 18, 7, {}); shoe(a, L[1], 18, 7, {});
  c.translate(0, -bodyBob(a, 1.4));
  const seeds = P === 'seeds' && (RT % 3) < 1.2;
  Pen.line([-20, -100, -27, -78, -20, -56], { w, seed: sd + 3 });
  const body = [-21, -106, 19, -106, 27, -80, 26, -52, -24, -48, -24, -80];
  Pen.shape(body, { w: 3.4, seed: sd + 4 });
  Pen.line([-24, -54, 26, -56], { w: 3, seed: sd + 5 }); // belt
  Pen.shape(Pen.oval(1, -55, 3.5, 2.6, 8, sd + 6), { w: 1.8, col, seed: sd + 7, j: .2 });
  // the star
  const st = []; for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? 2.6 : 6; st.push(10 + Math.cos(g) * r, -88 + Math.sin(g) * r); } Pen.hatch(st, { gap: 1.6, w: 1.2, col, seed: sd + 8 }); Pen.line(st, { close: true, w: 1.8, col, seed: sd + 9, j: .2 });
  Pen.line([-6, -106, -8, -60], { w: 1.4, seed: sd + 10, al: .6, j: .2 });
  if (P === 'tip') Pen.line([18, -100, 30, -112, 22, -132], { w, seed: sd + 11 });
  else if (seeds) Pen.line([18, -100, 30, -96, 22, -112], { w, seed: sd + 11 });
  else if (P === 'point') Pen.line([18, -100, 32, -98, 46, -102], { w, seed: sd + 11 });
  else Pen.line([18, -100, 26, -78, 12, -60], { w, seed: sd + 11 }); // thumb in his belt
  c.save(); c.translate(3 + a.lookX, -124 + (P === 'tip' ? 2 : 0)); c.rotate(a.lookY * .04 + (a.headTilt || 0));
  Pen.shape([-15, 14, -17, -2, -14, -14, 0, -18, 14, -14, 18, -2, 16, 14, 2, 19], { w: 3.2, seed: sd + 12 });
  drawEye(a, 5, -1, 2.8, F[0], F[1], { sd: 1 }); drawEye(a, 13, -.8, 2.8, F[0], F[1] == null ? null : -F[1], { sd: 5 });
  const m = [2, 7, 9, 4.5, 17, 7, 16, 9.5, 9, 7.8, 3, 9.6]; Pen.fill(m, COL.dark, 1); Pen.hatch(m, { gap: 1.3, w: 1.2, seed: sd + 13 }); Pen.line(m, { close: true, w: 2.2, seed: sd + 14, j: .3 });
  if (talking(a)) drawMouth(a, 10, 12.5, 3.4, 'flat');
  if (seeds) Pen.dot(13, 12, 1.2);
  // the hat
  const hb = P === 'tip' ? -6 : 0;
  c.save(); c.translate(0, hb); c.rotate(P === 'tip' ? -.15 : 0);
  Pen.shape([-11, -13, -9, -28, 0, -32, 9, -28, 12, -13], { w: 2.8, seed: sd + 15 }); Pen.line([-24, -12, -8, -16, 10, -16, 26, -12], { w: 3, seed: sd + 16 }); Pen.line([-9, -18, 11, -18], { w: 2.2, col, seed: sd + 17, j: .2 });
  c.restore();
  c.restore();
  c.restore();
}

// ---------- MUM: twelve hours of night shift, one mug, still smiling ----------
function drawMum(a) {
  const col = C.mum, F = face(a, FACES.soft), P = a.pose, sd = a.seed, c = Pen.c, w = 3;
  begin(a);
  const L = legs(a, 5, -46, 46, { stride: 11, w }); shoe(a, L[0], 14, 6, {}); shoe(a, L[1], 14, 6, {});
  c.translate(0, -bodyBob(a, 1.3));
  Pen.line([-10, -84, -15, -70, -12, -58], { w, seed: sd + 3 });
  Pen.shape([-9, -54, 9, -54, 11, -40, -11, -40], { w: 2.6, seed: sd + 20 }); Pen.hatch([-9, -54, 9, -54, 11, -40, -11, -40], { gap: 2.6, w: 1.3, col, seed: sd + 21, al: .75 });
  Pen.shape([-11, -88, 11, -88, 13, -50, -13, -50], { w: 2.9, seed: sd + 4 });
  Pen.hatch([-11, -88, 11, -88, 13, -50, -13, -50], { gap: 2.4, w: 1.4, col, seed: sd + 5 });
  Pen.line([-5, -88, 1, -79, 7, -88], { w: 2.2, seed: sd + 6, j: .2 }); Pen.line([4, -70, 9, -70, 9, -64], { w: 1.4, seed: sd + 7, j: .2 }); // v-neck, a pocket with pens
  if (P === 'throw') { const k = clamp(a.k || 0, 0, 1); Pen.line([10, -84, lerp(4, 22, k), -96, lerp(-2, 30, k), lerp(-104, -98, k)], { w, seed: sd + 8 }); }
  else if (P === 'wave') Pen.line([10, -84, 20, -94, 22 + Math.sin(RT * 8) * 4, -110], { w, seed: sd + 8 });
  else if (P === 'hand') Pen.line([10, -84, 22, -84, 32, -88], { w, seed: sd + 8 });
  else { Pen.line([10, -84, 16, -72, 18, -66], { w, seed: sd + 8 }); // the mug
    Pen.shape([14, -74, 24, -74, 23, -62, 15, -62], { w: 2, seed: sd + 9, j: .2 }); Pen.line(Pen.arc(25, -68, 3, 3.5, -1.5, 1.5, 6), { w: 1.6, seed: sd + 10, j: .2 });
    for (let i = 0; i < 2; i++) { const t = (RT * .5 + i * .5) % 1; Pen.line([18 + i * 3, -78 - t * 14, 20 + i * 3 + Math.sin(RT * 2 + i) * 2, -84 - t * 14], { kind: 'pencil', w: 1.1, seed: sd + 11 + i, al: (1 - t) * .8 }); }
  }
  c.save(); c.translate(1 + a.lookX, -104); c.rotate(a.lookY * .05 + (a.headTilt || 0));
  Pen.shape(Pen.oval(0, 0, 15, 15.5, 14, sd + 12, .05), { w: 2.8, seed: sd + 13 });
  const hr = [-15, 8, -16, -6, -10, -14, 0, -16.5, 10, -14, 15.5, -6, 12, -8, 4, -9, -6, -7, -11, 2];
  Pen.fill(hr, COL.dark, 1); Pen.hatch(hr, { gap: 2.4, w: 1.4, seed: sd + 14, al: .9 }); Pen.line(hr, { close: true, w: 2.6, seed: sd + 15 });
  // the clip holding it all up, barely
  Pen.shape(Pen.oval(-9, -17, 7, 6, 10, sd + 16, .3), { w: 2.4, seed: sd + 17 }); Pen.line([-15, -20, -3, -14], { w: 2, col, seed: sd + 18, j: .2 });
  drawEye(a, 4, 2, 3.4, F[0], F[1], { sd: 1 }); drawEye(a, 12, 2.2, 3.2, F[0], F[1] == null ? null : -F[1], { sd: 5 });
  Pen.line([1, 6.5, 5, 7], { kind: 'pencil', w: 1, seed: sd + 19, al: .7 }); // tired
  drawMouth(a, 8, 10, 4, F[2]);
  c.restore();
  c.restore();
}

// ---------- MRS. HADDOCK: bait and ice cream, same counter. a fish on her apron, a scoop like a weapon ----------
function drawHaddock(a) {
  const col = C.haddock, F = face(a, FACES.annoyed), P = a.pose, sd = a.seed, c = Pen.c, w = 3.4, mv = a.moving || P === 'dance';
  begin(a);
  if (P === 'dance') { c.rotate(Math.sin(RT * 3) * .08); c.translate(Math.sin(RT * 3) * 2, 0); }
  const L = legs(Object.assign({}, a, { moving: mv, ph: P === 'dance' ? RT * 6 : a.ph }), 7, -32, 32, { stride: 7, w: 3.6 }); shoe(a, L[0], 15, 6.5, {}); shoe(a, L[1], 15, 6.5, {});
  c.translate(0, -bodyBob(a, 1.2));
  const d = P === 'dance' ? Math.sin(RT * 6) * 6 : 0;
  Pen.line(P === 'dance' ? [-15, -74, -28, -82 + d, -34, -96 - d] : [-15, -74, -21, -58, -17, -42], { w, seed: sd + 3 });
  const body = [-17, -80, 15, -80, 21, -56, 20, -30, -21, -30, -21, -56];
  Pen.shape(body, { w: 3.2, seed: sd + 4 });
  const ap = [-11, -72, 11, -72, 14, -32, -14, -32]; Pen.shape(ap, { w: 2.2, seed: sd + 5, fill: '#24262e' });
  // the fish on her apron
  Pen.line([-6, -52, 0, -56, 5, -52, 0, -48, -6, -52], { w: 1.8, col, seed: sd + 6, j: .2 }); Pen.line([-6, -52, -10, -55, -10, -49, -6, -52], { w: 1.6, col, seed: sd + 7, j: .2 }); Pen.dot(2.5, -53, .8, col);
  Pen.line([-11, -72, -6, -80], { w: 1.6, seed: sd + 8, j: .2 }); Pen.line([11, -72, 6, -80], { w: 1.6, seed: sd + 9, j: .2 });
  if (P === 'dance') Pen.line([13, -74, 28, -84 - d, 32, -98 + d], { w, seed: sd + 10 });
  else if (P === 'scoop') { const k = Math.sin(RT * 5) * 3; Pen.line([13, -74, 24, -66, 30, -72 + k], { w, seed: sd + 10 }); Pen.line([30, -72 + k, 34, -80 + k], { w: 2.2, seed: sd + 11 }); Pen.shape(Pen.oval(35, -83 + k, 3.6, 3, 8, sd + 12), { w: 1.8, seed: sd + 13, fill: '#e9e2d4' }); }
  else if (P === 'give') { Pen.line([13, -74, 26, -68, 36, -70], { w, seed: sd + 10 }); Pen.shape([33, -72, 41, -72, 37, -60], { w: 2, seed: sd + 95, col: COL.gold }); Pen.shape(Pen.oval(37, -75, 5, 4.5, 8, sd + 96), { w: 2, seed: sd + 97, fill: '#e9e2d4' }); }
  else Pen.line([13, -74, 20, -60, 15, -48], { w, seed: sd + 10 });
  c.save(); c.translate(2 + a.lookX, -94); c.rotate(a.lookY * .04 + (P === 'dance' ? Math.sin(RT * 3 + 1) * .1 : 0));
  Pen.shape([-14, 10, -15, -4, -12, -12, 0, -15, 13, -12, 16, -2, 14, 10, 2, 14], { w: 3, seed: sd + 14 });
  const dl = P === 'dance' ? [1, -.1, 'smile'] : F;
  drawEye(a, 4, 0, 2.8, dl[0], dl[1] == null ? null : Math.abs(dl[1]) + .15, { sd: 1, browY: -1 }); drawEye(a, 11.5, .2, 2.8, dl[0], dl[1] == null ? null : -(Math.abs(dl[1]) + .15), { sd: 5, browY: -1 });
  drawMouth(a, 8, 8, 4, dl[2]);
  // the bucket hat
  Pen.shape([-14, -9, -11, -20, 0, -23, 12, -20, 15, -9], { w: 2.6, seed: sd + 15 }); Pen.line([-18, -8, 19, -8], { w: 2.8, seed: sd + 16 }); Pen.line([-11, -13, 12, -13], { w: 1.8, col, seed: sd + 17, j: .2 });
  c.restore();
  c.restore();
}

// ---------- OLLIE: all elbows, oil on his cheek, a wrench he doesn't need ----------
function drawOllie(a) {
  const col = C.ollie, F = face(a, FACES.smile), P = a.pose, sd = a.seed, c = Pen.c, w = 3;
  begin(a);
  const crouch = P === 'crouch';
  if (crouch) { Pen.line([-4, -36, 10, -26, 4, -6], { w, seed: sd + 1 }); Pen.line([2, -36, -10, -22, -8, -6], { w, seed: sd + 2 }); shoe(a, { fx: 4, fy: 0, hx: 0 }, 14, 5.5, { toe: 1 }); shoe(a, { fx: -8, fy: 0, hx: 1 }, 14, 5.5, { toe: 1 }); c.translate(0, 18); }
  else { const L = legs(a, 5.5, -50, 50, { stride: 13, w }); shoe(a, L[0], 15, 5.5, { toe: 1 }); shoe(a, L[1], 15, 5.5, { toe: 1 }); }
  c.translate(0, -bodyBob(a, 2));
  if (crouch) { c.translate(0, -50); c.rotate(.28); c.translate(0, 50); }
  const s = Math.sin(RT * 2.2);
  const arms = {
    crouch: [[-10, -84, 0, -70, 16, -64], [10, -84, 24, -72, 34 + Math.sin(RT * 4) * 2, -66]],
    wave: [[-10, -84, -14, -70, -12, -56], [10, -84, 20, -94, 22 + Math.sin(RT * 8) * 4, -110]],
    practice: [[-10, -84, -14, -70, -12, -56], [10, -84, 22, -84 + s * 4, 30, -90 + s * 6]],
    neck: [[-10, -84, -14, -70, -12, -56], [10, -84, 18, -96, 4, -106]]
  }[P] || [[-10, -84, -14, -70, -12, -56], [10, -84, 14, -70, 12, -56]];
  Pen.line(arms[0], { w, seed: sd + 3 });
  Pen.shape([-11, -88, 11, -88, 12.5, -48, -12.5, -48], { w: 2.9, seed: sd + 4 });
  Pen.hatch([-11, -88, 11, -88, 11.5, -76, -11.5, -76], { gap: 2.4, w: 1.4, col, seed: sd + 5 });
  Pen.line([-11.5, -66, 12, -67], { w: 2.4, col, seed: sd + 6, j: .4 });
  Pen.line([-12, -55, -16, -50, -14, -44], { w: 1.8, col, seed: sd + 7, j: .5 }); // a rag in his back pocket
  Pen.line(arms[1], { w, seed: sd + 8 });
  if (crouch || a.wrench) { const hx = arms[1][4], hy = arms[1][5]; Pen.line([hx, hy, hx + 8, hy - 6], { w: 2.4, seed: sd + 9 }); Pen.line(Pen.arc(hx + 9, hy - 7, 2.6, 2.6, -2, 2.4, 6), { w: 1.8, seed: sd + 10 }); }
  c.save(); c.translate(1 + a.lookX, -104); c.rotate(a.lookY * .05 + (a.headTilt || 0) + (P === 'practice' ? s * .05 : 0));
  Pen.shape(Pen.oval(0, 0, 14.5, 16, 14, sd + 11, .05), { w: 2.8, seed: sd + 12 });
  drawEye(a, 3, 2, 3.4, F[0], F[1], { sd: 1 }); drawEye(a, 11, 2.2, 3.2, F[0], F[1] == null ? null : -F[1], { sd: 5 });
  drawMouth(a, 7.5, 10, 4, F[2]);
  if (a.blush) { Pen.line([12, 7, 14.5, 5.5], { w: 1.4, col, seed: sd + 20, j: .2 }); Pen.line([14, 8, 16, 6.5], { w: 1.4, col, seed: sd + 21, j: .2 }); }
  Pen.line([-2, 7, 2, 8], { w: 2.2, col: '#151517', seed: sd + 13, j: .2 }); Pen.line([-3, 6, 2, 7], { kind: 'pencil', w: 1.2, seed: sd + 14, al: .8 }); // oil
  // shaggy hair, bangs to his eyebrows
  const hr = [-15, 6, -17, -6, -12, -16, -2, -19, 9, -17, 15, -10, 16, -3, 13, -5, 11, -1, 8, -5, 5, -1, 2, -6, -2, -2, -5, -6, -9, 0, -11, 8];
  Pen.fill(hr, COL.dark, 1); Pen.hatch(hr, { gap: 2.6, w: 1.4, seed: sd + 15, slant: -.5 }); Pen.line(hr, { close: true, w: 2.6, seed: sd + 16, j: .6 });
  c.restore();
  c.restore();
}

// ---------- THE MAYOR: an old basset hound. ears to the ground. tail never stops ----------
function drawMayor(a) {
  const sd = a.seed, c = Pen.c, P = a.pose, mv = a.moving, ph = a.ph;
  begin(a);
  const sit = P === 'sit', tail = Math.sin(RT * (a.wag ? 14 : 5)) * (a.wag ? .5 : .25);
  for (let i = 0; i < 4; i++) {
    const front = i >= 2, x = front ? 14 + (i - 2) * 4 : -18 + i * 4, sw = mv ? Math.sin(ph + i * Math.PI * .5 + (front ? 0 : Math.PI)) * 4 : 0;
    if (sit && !front) continue;
    Pen.line([x, -12, x + sw, -1], { w: 3.2, seed: sd + i });
    Pen.line([x + sw - 1, 0, x + sw + 4, 0], { w: 2.6, seed: sd + 10 + i });
  }
  c.save(); if (sit) { c.translate(-10, 0); c.rotate(-.42); c.translate(10, 0); }
  const body = Pen.oval(-2, -17, 24, 9.5, 16, sd + 20, .05);
  Pen.shape(body, { w: 3, seed: sd + 21 });
  Pen.hatch([-12, -26, 4, -26, 6, -8, -14, -8], { gap: 3, w: 1.2, seed: sd + 22, al: .45 });
  // the tail
  c.save(); c.translate(-25, -20); c.rotate(-.6 + tail); Pen.line([0, 0, -6, -6, -8, -14], { w: 2.6, seed: sd + 23 }); c.restore();
  c.restore();
  // head
  c.save(); c.translate(sit ? 18 : 22, sit ? -36 : -24); c.scale(1.3, 1.3); c.rotate(a.lookY * .1 + (P === 'sniff' ? .35 + Math.sin(RT * 8) * .05 : 0));
  Pen.shape([-6, -8, 6, -10, 15, -4, 17, 3, 12, 7, 0, 7, -6, 2], { w: 2.8, seed: sd + 30 });
  Pen.dot(17, 0, 2.2, COL.chalk); // nose
  drawEye(a, 6, -3, 2.4, .55, -.3, { sd: 1, browY: 1 });
  Pen.line([5, 2, 6, 5], { kind: 'pencil', w: 1, seed: sd + 31, al: .7 });
  // the ears. they reach the ground when he sniffs
  const ear = [-4, -6, -9, 4, -8, 16 + (P === 'sniff' ? 5 : 0), -2, 18 + (P === 'sniff' ? 5 : 0), 1, 4];
  Pen.fill(ear, COL.dark, 1); Pen.hatch(ear, { gap: 2.2, w: 1.2, seed: sd + 32 }); Pen.line(ear, { close: true, w: 2.4, seed: sd + 33 });
  if (P === 'eat') { Pen.shape([10, 4, 28, 2, 29, 7, 11, 9], { w: 2, seed: sd + 40, col: COL.gold, fill: '#3a2a22' }); Pen.line([12, 5, 27, 4], { w: 1.4, col: COL.red, seed: sd + 41, j: .5 }); }
  c.restore();
  // the collar, and his medal
  Pen.line([12, -26, 16, -16], { w: 2.6, col: C.mayor, seed: sd + 50, j: .2 }); Pen.dot(15, -13, 2, COL.gold);
  c.restore();
}

// ---------- the town: people vi doesn't know well enough to have a colour ----------
// o: h height, wd width, hat 0 none | 1 cap | 2 curlers | 3 bun | 4 bald, prop 'paper' | 'bag' | 'rod' | 'broom' | 'sign'
function drawTown(a) {
  const o = a.look, sd = a.seed, c = Pen.c, P = a.pose, h = o.h, wd = o.wd, F = face(a, FACES.flat), w = 2.9;
  begin(a);
  const hip = -h * .42, L = legs(a, wd * .35, hip, -hip, { stride: 10, w }); shoe(a, L[0], 13, 5.5, {}); shoe(a, L[1], 13, 5.5, {});
  c.translate(0, -bodyBob(a, 1.4));
  const top = -h * .8, bw = wd;
  Pen.line([-bw + 2, top + 4, -bw - 4, top + 18, -bw, top + 32], { w, seed: sd + 3 });
  Pen.shape([-bw, top, bw, top, bw + 2 + (o.round || 0), hip + 4, -bw - 2 - (o.round || 0), hip + 4], { w: 2.8, seed: sd + 4 });
  if (o.stripe) Pen.line([-bw, top + 10, bw, top + 10], { w: 2, seed: sd + 5, al: .8 });
  if (P === 'whisper') Pen.line([bw - 2, top + 4, bw + 10, top + 6, bw + 13, top - 6], { w, seed: sd + 6 });
  else if (P === 'point') Pen.line([bw - 2, top + 4, bw + 14, top + 2, bw + 26, top - 2], { w, seed: sd + 6 });
  else if (o.prop === 'paper') { Pen.line([bw - 2, top + 4, bw + 8, top + 18, bw + 12, top + 10], { w, seed: sd + 6 }); Pen.shape([bw + 6, top - 4, bw + 22, top - 6, bw + 23, top + 16, bw + 7, top + 18], { w: 1.8, seed: sd + 7, fill: '#cfcabc', fal: .85 }); for (let i = 0; i < 3; i++) Pen.line([bw + 9, top + i * 5, bw + 20, top - 1 + i * 5], { w: .9, kind: 'pencil', col: '#555', seed: sd + 8 + i }); }
  else if (o.prop === 'bag') { Pen.line([bw - 2, top + 4, bw + 4, top + 18, bw + 2, top + 30], { w, seed: sd + 6 }); Pen.shape([bw - 6, top + 28, bw + 12, top + 28, bw + 10, top + 46, bw - 4, top + 46], { w: 2, seed: sd + 7 }); }
  else if (o.prop === 'rod') { Pen.line([bw - 2, top + 4, bw + 8, top + 16, bw + 12, top + 8], { w, seed: sd + 6 }); Pen.line([bw + 12, top + 8, bw + 60, top - 50], { w: 1.6, seed: sd + 7 }); Pen.line([bw + 60, top - 50, bw + 64 + Math.sin(RT) * 2, top + 40], { kind: 'pencil', w: .8, seed: sd + 8, al: .7 }); }
  else if (o.prop === 'broom') { Pen.line([bw - 2, top + 4, bw + 6, top + 18, bw + 10, top + 14], { w, seed: sd + 6 }); const k = Math.sin(RT * 3) * 6; Pen.line([bw + 2 + k, top - 20, bw + 14 + k * 1.4, -4], { w: 2, seed: sd + 7 }); Pen.line([bw + 8 + k * 1.4, -1, bw + 20 + k * 1.4, -1], { w: 3.5, seed: sd + 8 }); }
  else Pen.line([bw - 2, top + 4, bw + 4, top + 18, bw, top + 32], { w, seed: sd + 6 });
  c.save(); c.translate(1 + a.lookX, top - 13); c.rotate(a.lookY * .05 + (P === 'whisper' ? .12 : 0));
  Pen.shape(Pen.oval(0, 0, 12.5, 13, 12, sd + 9, .06), { w: 2.6, seed: sd + 10 });
  drawEye(a, 3, 0, 2.4, F[0], o.brow ? F[1] + .2 : null, { sd: 1 }); drawEye(a, 9.5, .2, 2.4, F[0], o.brow ? -(F[1] + .2) : null, { sd: 5 });
  drawMouth(a, 6.5, 7, 3.2, P === 'whisper' ? 'o' : F[2]);
  if (o.hat === 1) { Pen.shape([-12, -4, -10, -12, 0, -14, 10, -11, 12, -4], { w: 2.4, seed: sd + 11 }); Pen.line([4, -4, 22, -3], { w: 2.6, seed: sd + 12 }); }
  else if (o.hat === 2) for (let i = 0; i < 4; i++) Pen.line(Pen.arc(-8 + i * 5.5, -12 - (i % 2), 3, 2.7, 0, TAU, 7), { w: 1.6, seed: sd + 13 + i, j: .25 });
  else if (o.hat === 3) { Pen.shape(Pen.oval(-6, -13, 6, 5, 9, sd + 14), { w: 2.2, seed: sd + 15 }); Pen.line([-12, -4, -8, -11, 0, -13, 8, -11, 12, -4], { w: 2.2, seed: sd + 16 }); }
  else if (o.hat === 0) Pen.line([-12, -3, -9, -10, 0, -13, 9, -10, 12, -3], { w: 2.2, seed: sd + 16 });
  if (o.beard) Pen.hatch([-2, 6, 11, 6, 9, 14, 0, 14], { gap: 1.6, w: 1.2, seed: sd + 17 });
  c.restore();
  c.restore();
}

const DRAWP = { vi: drawVi, tater: drawTater, june: drawJune, mooney: drawMooney, mum: drawMum, haddock: drawHaddock, ollie: drawOllie, mayor: drawMayor };
const TOPS = { vi: 104, tater: 124, june: 126, mooney: 160, mum: 124, haddock: 120, ollie: 124, mayor: 46 };
const COLS = { vi: () => viCol(), tater: () => C.tater, june: () => C.june, mooney: () => C.mooney, mum: () => C.mum, haddock: () => C.haddock, ollie: () => C.ollie, mayor: () => C.mayor };
function topOf(a) { return a.look ? a.look.h + 18 : (TOPS[a.kind || a.id] || 110) - (a.pose === 'sit' && a.kind === 'june' ? 30 : 0); }
function colOf(a) { return a.look ? C.town : (COLS[a.kind || a.id] || (() => COL.chalk))(); }
function drawPerson(a) { if (!a.on) return; if (a.look) drawTown(a); else (DRAWP[a.kind || a.id])(a); }
