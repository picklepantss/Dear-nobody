'use strict';
// the street. it is drawn in pencil, with as few lines as it can get away with: houses and trees are quiet dark shapes,
// and the light does the rest. nothing exists until vi gets near it: the page draws itself as she walks.

const X = { // where things are along the street
  home: -70, lamp1: 120, sky: 210, pole1: 470, pole2: 760, birds: 600, kow: 830, kowWin: 965, corner: 1330, buzz: 1560, lamp2: 1700,
  puddle: 2010, leoStart: 2520, stop: 2700, brad: 2790, end: 3120, edge: 3260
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
const wireY = x => { const t = (x - X.pole1) / (X.pole2 - X.pole1); return -196 + 30 * Math.sin(Math.PI * clamp(t, 0, 1)); };
function pole(x, p) { PL([x, 0, x, -214], p, { w: 1.8, seed: x | 0 }); PL([x - 16, -197, x + 16, -199], p, { w: 1.5, seed: (x | 0) + 1 }); }

function buildWorld() {
  ITEMS.length = 0;
  // the ground: one line, drawn a stretch at a time
  for (let x = -260; x < X.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .7);
  // vi's house, and the first lamp
  item(-230, -20, p => house(-230, 190, 132, 62, p, { door: 128, win: [[28, 108, 44, 36, 1]], chim: 1 }));
  item(X.lamp1, X.lamp1 + 30, p => lamp(X.lamp1, p), .9);
  item(230, 380, p => { fence(236, 372, p, 300); tree(320, 118, 46, p, 310); });
  // poles and the wire
  item(X.pole1, X.pole1 + 10, p => pole(X.pole1, p), .8);
  item(X.pole1, X.pole2, p => { const a = []; for (let x = X.pole1; x <= X.pole2; x += 14) a.push(x, wireY(x)); PL(a, p, { w: 1, seed: 480, j: .3 }); const b = []; for (let x = X.pole1; x <= X.pole2; x += 14) b.push(x, wireY(x) + 13 + 5 * Math.sin((x - X.pole1) / 290 * Math.PI)); PL(b, p, { w: .8, seed: 481, j: .3, al: .6 }); }, 1.4, 'wire');
  item(X.pole2, X.pole2 + 10, p => pole(X.pole2, p), .8);
  item(520, 700, p => house(530, 150, 96, 48, p, { win: [[26, 76, 30, 26, 0], [92, 76, 30, 26, 1]] }));
  // mrs. kowalski's
  item(X.kow, X.kow + 290, p => { house(X.kow + 20, 250, 162, 50, p, { door: 26, peak: .45, chim: 1 }); fence(X.kow - 2, X.kow + 284, p, 840); }, 1.5, 'kow');
  item(1130, 1250, p => tree(1190, 150, 58, p, 1190));
  // jess's corner
  item(X.corner - 60, X.corner + 200, p => { house(X.corner + 40, 170, 120, 56, p, { door: 20, win: [[84, 100, 52, 40, 1]] }); PL([X.corner - 42, 0, X.corner - 42, -44], p, { w: 1.4, seed: 1331 }); Pen.shape([X.corner - 55, -44, X.corner - 55, -60, X.corner - 48, -67, X.corner - 34, -67, X.corner - 28, -60, X.corner - 28, -44], { kind: 'pencil', w: 1.4, seed: 1332, p, fill: COL.shade }); PL([X.corner - 28, -60, X.corner - 22, -66, X.corner - 22, -56], p, { w: 1.1, col: COL.red, seed: 1333 }); }, 1.3);
  item(X.lamp2, X.lamp2 + 30, p => lamp(X.lamp2, p), .9);
  item(X.puddle - 50, X.puddle + 50, p => { }, 1, 'puddle');
  item(1790, 1930, p => { tree(1850, 108, 44, p, 1850); });
  item(2150, 2400, p => { house(2170, 210, 110, 60, p, { door: 150, win: [[30, 88, 40, 34, 0], [88, 88, 40, 34, 0]], chim: 1 }); fence(2390, 2480, p, 2390); });
  // the bus stop
  item(X.stop - 40, X.stop + 80, p => {
    PL([X.stop - 30, 0, X.stop - 30, -124], p, { w: 1.8, seed: 2700 });
    Pen.shape(Pen.oval(X.stop - 30, -138, 17, 15, 12, 2701, .06), { kind: 'pencil', w: 1.6, seed: 2702, p, fill: COL.shade });
    PL([X.stop - 39, -141, X.stop - 21, -142], p, { w: 1.3, seed: 2707 }); PL([X.stop - 38, -134, X.stop - 24, -135], p, { w: 1.3, seed: 2708 });
    PL([X.stop - 6, -24, X.stop + 62, -25], p, { w: 1.8, seed: 2703 }); PL([X.stop - 6, -44, X.stop + 62, -45], p, { w: 1.5, seed: 2704 }); PL([X.stop, -46, X.stop, 0], p, { w: 1.4, seed: 2705 }); PL([X.stop + 56, -46, X.stop + 56, 0], p, { w: 1.4, seed: 2706 });
  }, 1.2);
  item(2900, 3010, p => tree(2950, 132, 52, p, 2950));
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

// mrs. kowalski. you only ever see her from the neck up. unless somebody waves: then a hand, startled, waving back
function drawKow(p) {
  const S = G.S, x = X.kowWin, y = -148, w = 62, h = 54, c = Pen.c, wv = S.kowWave ? RT - S.kowWave : -1, waving = wv >= 0 && wv < 4.2;
  Pen.glow(x + w / 2, y + h / 2, 95, 80, .16 * p, '244,236,214');
  c.globalAlpha = .55 * p; c.fillStyle = '#d9d2c0'; c.fillRect(x, y, w, h); c.globalAlpha = 1;
  if (p > .6) { // her
    const a = (p - .6) * 2.5, hx = x + w / 2 + clamp((G.vi.x - x - 30) * .03, -9, 9), hy = y + h - 17, look = clamp((G.vi.x - hx) / 90, -1, 1);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    Pen.fill([hx - 22, y + h + 2, hx - 17, hy + 13, hx + 17, hy + 13, hx + 22, y + h + 2], COL.dark, a);
    Pen.shape(Pen.oval(hx, hy, 13.5, 14.5, 12, 71, .05), { w: 2.4, seed: 72, al: a });
    for (let i = 0; i < 5; i++) Pen.line(Pen.arc(hx - 12 + i * 6, hy - 15 - (i % 2) * 1.5, 3.3, 3, 0, TAU, 7), { w: 1.8, col: COL.lav, seed: 80 + i, j: .25, al: a });
    const st = waving && wv < 1.2 ? 1.3 : 1; // startled: eyes go round for a second
    for (const s of [-1, 1]) { const ex = hx + s * 5.6 + look * 1.5; Pen.line(Pen.arc(ex, hy, 4.4 * st, 4.2 * st, 0, TAU, 9), { w: 1.6, seed: 90 + s, j: .2, al: a }); Pen.dot(ex + look * 1.8, hy + .5, 1.6, COL.chalk, a); }
    if (waving && wv > .5) { Pen.line(Pen.arc(hx + look, hy + 7.5, 3.4, 2.4, .2, Math.PI - .2, 6), { w: 1.7, seed: 96, j: .2, al: a }); // a small smile, and a hand. it wags
      const g = Math.sin(wv * 9) * .35, k = clamp((wv - .5) / .25, 0, 1) * clamp((4.2 - wv) / .4, 0, 1), hdx = hx + 22 + Math.sin(g) * 9, hdy = hy - 6 + (1 - k) * 20;
      Pen.line([hx + 15, y + h + 2, hx + 21, hy + 10, hdx, hdy + 4], { w: 2.4, col: COL.lav, seed: 97, j: .3, al: a }); Pen.shape(Pen.oval(hdx, hdy, 3.4, 4, 8, 98, .12), { w: 1.8, seed: 99, al: a });
      for (let f = 0; f < 3; f++) Pen.line([hdx - 2 + f * 2, hdy - 3, hdx - 2.5 + f * 2.6 + Math.sin(g) * 1.5, hdy - 7], { w: 1.2, seed: 100 + f, j: .2, al: a }); }
    else Pen.line([hx - 3 + look, hy + 8.5, hx + 3 + look, hy + 8], { w: 1.7, seed: 95, j: .2, al: a });
    c.restore();
  }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.5, seed: 60 }); PL([x - 5, y + h + 3, x + w + 5, y + h + 3], p, { w: 1.6, seed: 61 });
}
// three birds on the wire
function drawBirds(p) {
  const S = G.S;
  for (let i = 0; i < 3; i++) {
    const B = S.bird && S.bird.i === i ? S.bird : null, x = B ? B.x : X.birds + i * 27, y = B ? B.y : wireY(x), turn = G.vi.x > x ? 1 : -1;
    const c = Pen.c; c.save(); c.translate(x, y); c.scale(turn, 1);
    Pen.shape(Pen.oval(0, -8, 8.5, 8, 10, 200 + i, .08), { w: 2.2, seed: 210 + i, p });
    Pen.line([7, -9, 12.5, -7.5, 7, -6], { w: 1.8, seed: 220 + i, j: .2, p }); Pen.line([-7, -5, -14, -2], { w: 2, seed: 230 + i, j: .3, p });
    if (B) { const fl = Math.sin(RT * 22) * 7; Pen.line([-3, -11, -8, -18 - fl, -12, -14 - fl * .6], { w: 1.8, seed: 260 + i, j: .2 }); Pen.line([2, -11, -2, -19 - fl, -5, -15 - fl * .6], { w: 1.6, seed: 263 + i, j: .2, al: .8 }); } // flapping: you're the bird
    Pen.dot(3.2, -10, 1.5, COL.chalk, p);
    c.restore();
  }
}
// the puddle
function drawPuddle(p) {
  const x = X.puddle, pts = Pen.oval(x, 3, 46, 6, 16, 400, .1);
  Pen.fill(pts, '#1b1e26', p); Pen.line(pts, { close: true, w: 2, seed: 401, j: .5, p });
  Pen.line([x - 24, 3, x - 6, 2.4], { w: 1.4, col: COL.blue, seed: 402, j: .3, p, al: .8 }); Pen.line([x + 6, 5, x + 26, 4.5], { w: 1.4, col: COL.blue, seed: 403, j: .3, p, al: .8 });
}
// the bus. big, and in front of everything.
function drawBus(x) {
  const c = Pen.c, w = 250, h = 104, y = 8;
  const body = [x, y - 12, x, y - h + 10, x + 10, y - h, x + w - 22, y - h, x + w, y - h + 26, x + w, y - 12];
  Pen.shape(body, { w: 3.4, seed: 600, j: .9, fill: '#121214' });
  for (let i = 0; i < 5; i++) { const wx = x + 16 + i * 42; c.globalAlpha = .26; c.fillStyle = '#d9d2c0'; c.fillRect(wx, y - h + 16, 32, 28); c.globalAlpha = 1; Pen.line([wx, y - h + 16, wx + 32, y - h + 16, wx + 32, y - h + 44, wx, y - h + 44], { close: true, w: 1.8, seed: 610 + i, j: .4 }); }
  Pen.line([x + 4, y - 44, x + w - 4, y - 46], { w: 2.4, col: COL.gold, seed: 620, j: .5 });
  Pen.line([x + w - 30, y - h + 18, x + w - 30, y - 14], { w: 1.8, seed: 621 });
  for (const wx of [x + 48, x + w - 52]) { const wh = Pen.oval(wx, y - 8, 15, 15, 12, 630 + (wx | 0) % 7, .05); Pen.shape(wh, { w: 3, seed: 631, fill: '#0c0c0e' }); Pen.line(Pen.arc(wx, y - 8, 5, 5, RT * 9, RT * 9 + 4.5, 6), { w: 1.6, seed: 640, j: .2 }); }
}

// the can. a soda can, dented. chalk, because it's real and you can be it
function drawCan(c) {
  const k = Pen.c; k.save(); k.translate(c.x, -6 - c.h); k.rotate(c.rot);
  Pen.shape([-4.5, -7, 4.5, -7, 4.8, 7, -4.8, 7], { w: 2, seed: 760, j: .3 }); Pen.line(Pen.arc(0, -7, 4.5, 1.6, 0, TAU, 8), { w: 1.4, seed: 761, j: .2 });
  Pen.line([-4.5, -1.5, 1, -2.4, 4.5, -1], { w: 1.2, seed: 762, j: .3, al: .7 }); Pen.line([-3, 3, -1, 2], { w: 1.1, seed: 763, j: .3, al: .6 }); // a stripe, a dent
  k.restore();
}
