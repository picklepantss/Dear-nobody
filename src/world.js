'use strict';
// the street, one evening. drawn in pencil, with as few lines as it can get away with: houses and trees are quiet dark shapes,
// and the light does the rest: a low sun, a few lamps, lit windows. nothing exists until cleo gets near it: the page draws itself as she walks.

const X = { // where things are along the street
  home: -250, lamp1: 300, crack: 520, peb: 690, lamp2: 870,
  garage: 1000, gW: 136, house: 1140, hW: 280, door: 1152, mail: 1262, yard: 1312, end: 1640, edge: 1900
};
// jess's house, room by room: the windows (x, y, w, h, on the street) and where her floors are
const HOUSE = {
  bed: [1338, -214, 54, 60], land: [1272, -182, 24, 86], down: [1198, -100, 52, 56], up: -112, // upstairs floor
  door: [X.door, -62, 28, 62]
};
const REACH = 190;
const ITEMS = [];
const NAMED = {};
function item(x0, x1, draw, dur, name) { const it = { x0, x1, draw, r: 0, dur: dur || 1.1 }; ITEMS.push(it); if (name) NAMED[name] = it; return it; }
function stepWorld(dt) {
  const vx = G.vi.x; for (const it of ITEMS) if (it.r < 1 && it.x0 < vx + REACH && it.x1 > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur);
  // the first lamp has been waiting for her. it comes on as she gets there, after a think about it
  const L = G.lamp; if (!L.t && vx > X.lamp1 - 60) { L.t = RT; Snd.sfx('hum'); }
  const W = G.bike; W.rot += W.w * dt; W.w *= Math.pow(.55, dt); // the wheel, spun, slowing
}
// how lit the first lamp is: flick, flick, nothing, on
function lampOn() { const L = G.lamp; if (!L.t) return 0; const t = RT - L.t; return t < .12 ? 1 : t < .25 ? 0 : t < .33 ? .7 : t < .7 ? .05 : clamp((t - .7) / .25, 0, 1) * (.92 + .08 * Math.sin(RT * 31)); }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
// a window. lit: warm, someone's home
function litWindow(x, y, w, h, p, lit) {
  const c = Pen.c; if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.6, h * 1.6, .16 * p * lit, COL.warm); c.globalAlpha = .42 * p * lit; c.fillStyle = '#e6c590'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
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
// a street lamp. on: 0 (off) .. 1
function lamp(x, p, on) {
  const c = Pen.c; PL([x, 0, x, -150, x + 6, -162, x + 22, -165], p, { w: 1.7, seed: x | 0 });
  const a = on * clamp((p - .8) * 5, 0, 1);
  if (a > 0) { c.save(); const g = c.createLinearGradient(0, -160, 0, 6); g.addColorStop(0, `rgba(${COL.warm},${.2 * a})`); g.addColorStop(1, `rgba(${COL.warm},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x + 17, -162); c.lineTo(x + 29, -162); c.lineTo(x + 80, 4); c.lineTo(x - 34, 4); c.closePath(); c.fill(); c.restore(); Pen.glow(x + 23, -160, 30, 30, .45 * a, COL.warm); Pen.glow(x + 23, 3, 66, 10, .2 * a, COL.warm); }
  Pen.shape([x + 15, -167, x + 31, -167, x + 29, -160, x + 17, -160], { kind: 'pencil', w: 1.4, seed: (x | 0) + 2, p, fill: '#f3d9a8', fal: a * .9 });
}

function buildWorld() {
  ITEMS.length = 0;
  // the ground: one line, drawn a stretch at a time
  for (let x = -300; x < X.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .7);
  // cleo's house, behind her. somebody left the kitchen light on
  item(-300, -60, p => { house(-290, 190, 128, 60, p, { door: 128, win: [[28, 104, 44, 36, 1]], chim: 1 }); fence(-92, -20, p, 70); });
  item(X.lamp1, X.lamp1 + 30, p => lamp(X.lamp1, p, lampOn()), .9, 'lamp1');
  item(130, 250, p => tree(190, 120, 46, p, 190));
  item(400, 640, p => { house(410, 170, 104, 54, p, { win: [[22, 82, 34, 28, 1], [108, 82, 34, 28, 0]], chim: 1 }); fence(590, 650, p, 590); });
  // a crack in the pavement. she has history with it
  item(X.crack - 20, X.crack + 20, p => PL([X.crack - 12, 1, X.crack - 4, 5, X.crack - 7, 8, X.crack + 3, 12, X.crack + 1, 16, X.crack + 9, 19], p, { w: 1.3, seed: 521, j: .4 }), .6);
  item(700, 830, p => { tree(760, 104, 40, p, 760); });
  item(X.lamp2, X.lamp2 + 30, p => lamp(X.lamp2, p, .95 + .05 * Math.sin(RT * 23)), .9);
  // jess's: the garage first, then the house
  item(X.garage - 10, X.garage + X.gW, p => drawGarage(p), 1.4, 'garage');
  item(X.house - 10, X.house + X.hW + 10, p => drawJessHouse(p), 1.8, 'house');
  item(X.mail - 12, X.mail + 12, p => drawMailbox(p), .8, 'mail');
  item(1460, 1560, p => tree(1510, 136, 50, p, 1510));
  item(1580, 1800, p => house(1590, 200, 112, 58, p, { door: 30, win: [[80, 90, 40, 32, 1], [140, 90, 40, 32, 1]], chim: 1 }));
  item(1760, 1790, p => lamp(1760, p, 1), .9);
}

// ---------- the sky: a low sun going down behind the far roofs, and the first stars ----------
// dusk: 0 when she sets out, 1 by jess's. both are drawn on the far layer, so they hardly move
function drawSky(al) {
  const d = G.dusk, par = .32, span = G.viewW + 120;
  // the stars, one at a time as it gets later
  const r = mulberry(77); for (let i = 0; i < 26; i++) {
    const x = r() * 1700, y = -150 - r() * 260, s = 1.4 + r() * 1.6, tr = r(), sx0 = ((x - G.cam * par * .5) % span + span) % span - 60, on = clamp((d * 30 - i) / 3, 0, 1), tw = .55 + .45 * Math.sin(RT * (1.3 + tr) + i * 2);
    if (on <= 0) continue; const a = al * on * tw; Pen.line([sx0 - s, y, sx0 + s, y + .2], { w: 1, seed: 300 + i, j: .1, al: a, col: '#f4ecd8' }); Pen.line([sx0, y - s, sx0 + .2, y + s], { w: 1, seed: 330 + i, j: .1, al: a, col: '#f4ecd8' });
  }
  // the sun, already low, going down while she walks
  const x = 120 - G.cam * par, y = -38 + d * 62, sr = 26;
  Pen.glow(x, y, 300, 90, .13 * al * (1 - d * .6), '240,170,120'); Pen.glow(x, y, 70, 60, .22 * al * (1 - d * .5), '246,196,140');
  const disc = Pen.oval(x, y, sr, sr, 18, 41, .03); Pen.fill(disc, '#e8a873', al * .5); Pen.hatch(disc, { gap: 3, w: 1.3, col: '#f2c08c', seed: 42, al: al * .7 }); Pen.line(disc, { close: true, w: 2, col: '#f2c08c', seed: 43, al: al * .9, j: .4 });
}
// far away: a low line of hills and roofs, no outlines at all. it sits in front of the sun
function drawFar(al) {
  const c = Pen.c, par = .32, x0 = G.cam * par - 20, x1 = x0 + G.viewW + 40; c.globalAlpha = al; c.fillStyle = '#242428'; c.beginPath(); c.moveTo(x0 - G.cam * par, 40);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -46 - 16 * Math.sin(x * .0052) - 9 * Math.sin(x * .013 + 2); const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -58 - (36 - Math.abs(m - 96)) * .72); // a far roof
    if (m > 168 && m < 204) y = Math.min(y, -60 - 14 * Math.sin((m - 168) / 36 * Math.PI)); // a far tree
    c.lineTo(x - G.cam * par, y);
  }
  c.lineTo(x1 - G.cam * par, 40); c.closePath(); c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const x = i * 180 + 96 - G.cam * par + (i % 3) * 20, y = -66 + (i % 2) * 6; Pen.glow(x, y, 8, 6, .35 * al * clamp(G.dusk * 3 - i * .2, 0, 1), COL.warm); } // far windows, coming on
}

// ---------- the garage. the door rolled up, a bare bulb, a pegboard of tools he has never used, and jess's old bike, upside down ----------
function drawGarage(p) {
  const c = Pen.c, x = X.garage, w = X.gW, h = 104, sw = Math.sin(RT * 1.3) * .07 + (G.S.bulb ? Math.sin((RT - G.S.bulb) * 7) * Math.exp(-(RT - G.S.bulb) * 1.5) * .35 : 0);
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], '#1a1a1d', p); Pen.fill([x - 6, -h, x + w * .5, -h - 34, x + w + 4, -h], COL.shade, p);
  PL([x - 6, -h + 1, x + w * .5, -h - 34, x + w + 4, -h + 1], p, { w: 1.5, seed: 1001, j: .7 });
  // inside: warm, and a bit of a mess
  const on = clamp((p - .5) * 2, 0, 1);
  Pen.glow(x + w * .5, -60, 110, 70, .26 * on, COL.warm); c.globalAlpha = .12 * on; c.fillStyle = '#e6c590'; c.fillRect(x + 3, -h + 14, w - 6, h - 14); c.globalAlpha = 1;
  PL([x + 12, -88, x + 62, -88, x + 62, -54, x + 12, -54], p, { close: true, w: 1, seed: 1002, al: .7 }); // the pegboard
  PL([x + 18, -82, x + 18, -66, x + 15, -64, x + 21, -64], p, { w: 1.1, seed: 1003 }); PL(Pen.arc(x + 36, -74, 6, 6, 0, TAU, 9), p, { w: 1, seed: 1004, close: true }); PL([x + 48, -84, x + 56, -60], p, { w: 1.1, seed: 1005 }); // hammer, tape, saw
  PL([x + 74, -72, x + 128, -72], p, { w: 1.1, seed: 1006 }); for (let i = 0; i < 3; i++) PL([x + 80 + i * 15, -72, x + 80 + i * 15, -84, x + 90 + i * 15, -84, x + 90 + i * 15, -72], p, { w: 1, seed: 1007 + i, al: .8 }); // a shelf of paint tins
  // the bulb, on its cord. it swings a little, more when something gets dropped
  const bx = x + 70 + Math.sin(sw) * 26, by = -h + 12 + Math.cos(sw) * 26; PL([x + 70, -h + 12, bx, by], p, { w: 1, seed: 1010 });
  Pen.glow(bx, by + 4, 34, 30, .5 * on, COL.warm); Pen.shape(Pen.oval(bx, by + 4, 3.6, 4.4, 8, 1011, .1), { kind: 'pencil', w: 1.2, seed: 1012, p, fill: '#f6e2b6', fal: on });
  drawBike(p);
  // the door, rolled up, and the frame
  PL([x, 0, x, -h, x + w, -h, x + w, 0], p, { w: 1.6, seed: 1013 }); for (let i = 0; i < 3; i++) PL([x + 2, -h + 4 + i * 4, x + w - 2, -h + 4 + i * 4], p, { w: .9, seed: 1014 + i, al: .7 });
  Pen.glow(x + w * .5, 4, w * .8, 14, .24 * on, COL.warm); // light out onto the driveway
  const wr = G.S.wrench; if (wr) { c.save(); c.translate(wr.x, -2.5 - wr.h); c.rotate(wr.r); Pen.line([-10, 0, 10, 0], { w: 3, col: COL.pencil, seed: 1020, j: .25 }); Pen.line(Pen.arc(13, 0, 3.6, 3.6, .7, TAU - .7, 7), { w: 2.4, col: COL.pencil, seed: 1021, j: .2 }); c.restore(); } // the wrench, on the floor
}
// a kid's bike, upside down on its seat and handlebars. streamers. a bell. the back wheel has a wobble nobody can fix
function drawBike(p) {
  const B = G.bike, x0 = X.garage + 84, x1 = X.garage + 122, y = -52, r = 15;
  PL([x0, y, x0 + 9, -14, x1 - 6, -16, x1, y], p, { w: 1.4, seed: 1030 }); PL([x0 + 9, -14, x0 + 10, -3], p, { w: 1.4, seed: 1031 }); PL([x0 + 4, -3, x0 + 16, -2], p, { w: 2.2, seed: 1032 }); // frame, seat
  PL([x1 - 6, -16, x1 - 4, -4, x1 - 10, -2, x1 + 4, -3], p, { w: 1.4, seed: 1033 }); // the bars
  for (let i = 0; i < 2; i++) { const t = RT * 2.1 + i * 1.7, ex = x1 + (i ? 4 : -10), sx1 = ex + Math.sin(t) * 2 + B.w * .25 * (i ? 1 : -1), sy1 = 7 + Math.cos(t * 1.3) * 1.2; PL([ex, -2, sx1, sy1 - 2, sx1 + (i ? 3 : -3), sy1 + 3], p, { w: 1.3, col: COL.blue, seed: 1034 + i, j: .5 }); } // streamers
  Pen.dot(x1 - 3, -9, 1.8, '#d9d2c0', p * .8); // the bell
  for (const [wx, k] of [[x0, 1], [x1, 0]]) { // wheels. the back one is the one he's fixing
    const wob = k * Math.sin(B.rot) * 3.5 * clamp(Math.abs(B.w) / 3, .15, 1), pts = Pen.oval(wx, y, r + wob * .3, r - Math.abs(wob) * .2, 16, (wx | 0), .03);
    PL(pts, p, { close: true, w: 1.6, seed: (wx | 0) + 1 });
    for (let s = 0; s < 3; s++) { const a = B.rot * (k ? 1 : .15) + s * Math.PI / 3; PL([wx - Math.cos(a) * r, y - Math.sin(a) * r, wx + Math.cos(a) * r, y + Math.sin(a) * r], p, { w: .8, seed: (wx | 0) + 3 + s, al: .7 }); }
    Pen.dot(wx, y, 1.8, COL.pencil, p);
  }
}

// ---------- jess's house. two floors, windows lit. through them you see a bit of inside, and sometimes jess ----------
function drawJessHouse(p) {
  const c = Pen.c, x = X.house, w = X.hW, h = 224, S = G.S, sh = S.shake ? clamp(1 - (RT - S.shake) / .3, 0, 1) : 0;
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - 12, -h, x + w * .55, -h - 78, x + w + 12, -h], COL.shade, p);
  PL([x - 12, -h + 1, x + w * .55, -h - 78, x + w + 12, -h + 1], p, { w: 1.6, seed: 1141, j: .7 });
  PL([x + w * .8, -h - 34, x + w * .8, -h - 66, x + w * .8 + 16, -h - 66, x + w * .8 + 16, -h - 20], p, { w: 1.2, seed: 1142 }); // the chimney
  PL([x, -h, x, 0], p, { w: 1.1, seed: 1143, al: .7 }); PL([x + w, -h, x + w, 0], p, { w: 1.1, seed: 1144, al: .7 });
  const on = clamp((p - .6) * 2.5, 0, 1); if (on <= 0) return;
  // the rooms, lit. the landing light comes on when somebody thunders down the stairs
  const W = [[HOUSE.bed, S.bedLit == null ? .8 : S.bedLit], [HOUSE.land, S.landLit || .3], [HOUSE.down, .9]];
  for (const [r, lit] of W) { Pen.glow(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] * 1.5, r[3] * 1.2, .16 * on * lit, COL.warm); c.globalAlpha = .4 * on * lit; c.fillStyle = '#e6c590'; c.fillRect(r[0], r[1], r[2], r[3]); c.globalAlpha = 1; }
  const dr = HOUSE.door, da = S.door ? S.door.a : 0; // the door open: a warm slab of hallway
  if (da > .02) { c.globalAlpha = .45 * on * clamp(da * 3, 0, 1); c.fillStyle = '#e6c590'; c.fillRect(dr[0], dr[1], dr[2], dr[3]); c.globalAlpha = 1; Pen.glow(dr[0] + 14, -20, 60, 40, .25 * on * clamp(da * 2, 0, 1), COL.warm); }
  // what's inside: a poster in her room, a picture on the landing that does not like being thumped past, a lamp downstairs
  c.save(); c.beginPath(); for (const [r] of W) c.rect(r[0], r[1], r[2], r[3]); if (da > .02) c.rect(dr[0], dr[1], dr[2], dr[3]); c.clip();
  PL([1376, -205, 1390, -203, 1389, -184, 1375, -186], p, { close: true, w: 1, seed: 1150 }); PL([1378, -199, 1386, -192], p, { w: .9, seed: 1151, al: .7 }); // a poster: a band nobody else likes
  { const pr = (S.frameR || 0) + sh * Math.sin(RT * 60) * .18; c.save(); c.translate(1284, -158); c.rotate(pr); PL([-7, 0, 7, 0, 7, 11, -7, 11], p, { close: true, w: 1.1, seed: 1152 }); PL([-4, 7, -1, 3, 2, 6, 5, 2], p, { w: .8, seed: 1153, al: .7 }); c.restore(); } // the picture, on its nail
  { const wb = S.lampWob ? clamp(1 - (RT - S.lampWob) / 1.2, 0, 1) : 0, lx = 1236 + wb * Math.sin(RT * 24) * 1.6, lt = 1 + wb * Math.sin(RT * 31) * .45; Pen.glow(lx, -78, 24, 20, .4 * on * lt, COL.warm); PL([lx - 6, -84, lx + 6, -84, lx + 4, -74, lx - 4, -74], p, { close: true, w: 1.1, seed: 1155 }); PL([lx, -74, 1236, -44], p, { w: 1, seed: 1156 }); } // a lamp
  const j = G.jess; if (j.inside) DRAW.jess(j); // jess, running through
  c.restore();
  for (const [r] of W) PL([r[0], r[1], r[0] + r[2], r[1], r[0] + r[2], r[1] + r[3], r[0], r[1] + r[3]], p, { close: true, w: 1.4, seed: (r[0] | 0) + 7 });
  PL([HOUSE.down[0] + 26, HOUSE.down[1], HOUSE.down[0] + 26, HOUSE.down[1] + 56], p, { w: 1, seed: 1160 });
  // her window slides up when she opens it
  { const r = HOUSE.bed, o = S.sash || 0, sy = r[1] + r[3] / 2 - o * r[3] * .45; PL([r[0], sy, r[0] + r[2], sy], p, { w: 1.3, seed: 1161 }); PL([r[0] - 4, r[1] + r[3] + 2, r[0] + r[2] + 4, r[1] + r[3] + 2], p, { w: 1.6, seed: 1162 }); }
  // the front door. it swings open on its left hinge (from the front, it gets thinner), and it bounces
  { const hw = dr[2] * Math.cos(Math.min(1.45, da)), dx = dr[0]; Pen.shape([dx, 0, dx, -62, dx + hw, -62 - da * 3, dx + hw, da * 2], { kind: 'pencil', w: 1.4, seed: 1163, p, fill: '#222226' }); if (hw > 6) Pen.dot(dx + hw - 4, -30, 1.3, COL.pencil, p); }
  PL([dr[0] - 4, -62, dr[0] + dr[2] + 4, -62], p, { w: 1.2, seed: 1164 }); PL([dr[0] - 6, 2, dr[0] + dr[2] + 6, 2], p, { w: 1.6, seed: 1165 }); // the frame, the step
  Pen.glow(dr[0] + 14, -72, 16, 12, .4 * on, COL.warm); Pen.dot(dr[0] + 14, -72, 2, '#f3d9a8', on); // the porch light
}
// the mailbox. chalk, because people lean on it
function drawMailbox(p) {
  const S = G.S, k = S.mailWob ? Math.sin((RT - S.mailWob) * 26) * Math.exp(-(RT - S.mailWob) * 5) * .07 : 0, c = Pen.c;
  c.save(); c.translate(X.mail, 0); c.rotate(k);
  Pen.line([0, 0, .5, -40], { w: 3, seed: 1262, p }); Pen.shape([-10, -40, -10, -50, -6, -55, 6, -55, 10, -50, 10, -40], { w: 2.4, seed: 1263, p });
  Pen.line([10, -46, 13, -46, 13, -56, 18, -54, 13, -52], { w: 1.8, col: COL.dad, seed: 1264, j: .2, p }); // the flag
  c.restore();
}
// the pebble she kicks
function drawPebble() { const b = G.peb; if (!b || NAMED.lamp1.r <= 0) return; const c = Pen.c; c.save(); c.translate(b.x, -2.2 - b.h); c.rotate(b.r); Pen.shape(Pen.oval(0, 0, 3, 2.3, 7, 691, .2), { w: 1.6, seed: 692, j: .2 }); c.restore(); }
