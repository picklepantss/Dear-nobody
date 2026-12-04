'use strict';
// the street, one evening, seen from the pavement. in front: the pavement she walks on, the kerb, lamps. then the front yards: lawn, a path,
// a fence, something silly. at the back, the houses, each on its own porch. further back is smaller, higher and fainter (DEPTH in cast.js).
// drawn in pencil, with as few lines as it can get away with: the light does the rest. nothing exists until cleo gets near it.

const X = { // where things are along the street. for things at the back, x is on their own plane
  home: -250, lamp1: 300, crack: 520, peb: 640, lamp2: 744, gStop: 870,
  garage: 790, gW: 250, house: 1070, hW: 440, door: 1150, mail: 1226, yard: 1272, end: 1640, edge: 1950
};
const Z = { house: 230, deep: 130, porch: 206, steps: 188, dad: 220, mail: 20, fence: 28, edge: 12, lamp: -14, kerb: -36 }; // how far back things stand
// jess's house, on its own plane: windows [x, y, w, h], her two floors, the front door
const HOUSE = {
  bed: [1408, -292, 88, 84], land: [1352, -300, 40, 160], down: [1224, -152, 104, 92], up: -170, dn: -24,
  door: [X.door, -174, 64, 150], h: 300, roof: 140, path: [1146, 1200]
};
const REACH = 200;
const ITEMS = [];
const NAMED = {};
// a thing on the street, drawn on its own plane at depth z. flat: lies on the ground across many depths (lawns, paths), drawn first
function item(x0, x1, draw, dur, name, z, flat) { const it = { x0, x1, draw, r: 0, dur: dur || 1.1, z: z || 0, flat: !!flat }; ITEMS.push(it); if (name) NAMED[name] = it; return it; }
function itemSpan(it) { const z = it.flat ? 60 : it.z; return [proj(it.x0, 0, z).x, proj(it.x1, 0, z).x]; }
function stepWorld(dt) {
  const vx = G.vi.x; for (const it of ITEMS) if (it.r < 1) { const s = itemSpan(it); if (s[0] < vx + REACH && s[1] > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur); }
  // the first lamp has been waiting for her. it comes on as she gets there, after a think about it
  const L = G.lamp; if (!L.t && vx > X.lamp1 - 60) { L.t = RT; Snd.sfx('hum'); }
  const W = G.bike; W.rot += W.w * dt; W.w *= Math.pow(.55, dt); // the wheel, spun, slowing
}
// how lit the first lamp is: flick, flick, nothing, on
function lampOn() { const L = G.lamp; if (!L.t) return 0; const t = RT - L.t; return t < .12 ? 1 : t < .25 ? 0 : t < .33 ? .7 : t < .7 ? .05 : clamp((t - .7) / .25, 0, 1) * (.92 + .08 * Math.sin(RT * 31)); }

const PL = (pts, p, o) => Pen.line(pts, Object.assign({ kind: 'pencil', p }, o || {}));
// in 3d: points [x,y,z, ...] put on the pavement's plane. for the bits that run back into the page (side walls, porches, paths)
function P3(pts) { const out = []; for (let i = 0; i < pts.length; i += 3) { const q = proj(pts[i], pts[i + 1], pts[i + 2]); out.push(q.x, q.y); } return out; }
function inWorld(fn) { const c = Pen.c, k = Pen.k; c.save(); c.setTransform(Pen.world); Pen.k = Pen.k0; fn(); Pen.k = k; c.restore(); }
const L3 = (pts, p, o) => PL(P3(pts), p, Object.assign({}, o, { w: (o && o.w || 1.1) * dS(pts[2]) }));
const F3 = (pts, col, al) => Pen.fill(P3(pts), col, al);

// a window. lit: warm, someone's home. tv: a blue flicker. curtain: one that moves a little
function litWindow(x, y, w, h, p, lit, o) {
  const c = Pen.c; o = o || {};
  if (lit) { Pen.glow(x + w / 2, y + h / 2, w * 1.4, h * 1.4, .15 * p * lit, COL.warm); c.globalAlpha = .4 * p * lit * Pen.fade; c.fillStyle = '#e6c590'; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
  if (o.tv) { const f = .5 + .3 * Math.sin(RT * 7.3) + .2 * Math.sin(RT * 17.1 + 1) + (Math.sin(RT * 1.7) > .9 ? .4 : 0); c.globalAlpha = .28 * p * f * Pen.fade; c.fillStyle = '#8fb0e8'; c.fillRect(x, y, w, h); c.globalAlpha = 1; Pen.glow(x + w / 2, y + h / 2, w, h, .12 * f * p, '150,180,240'); }
  if (o.curtain) { const sw = Math.sin(RT * .8 + x) * 3 + Math.sin(RT * 2.1) * 1.2; PL([x + 4, y + 2, x + 8 + sw * .5, y + h * .5, x + 6 + sw, y + h - 2], p, { w: 1.6, seed: (x | 0) + 9, al: .8 }); PL([x + w - 4, y + 2, x + w - 9 + sw * .4, y + h * .5, x + w - 7 + sw * .8, y + h - 2], p, { w: 1.6, seed: (x | 0) + 10, al: .8 }); }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 1.5, seed: x | 0 }); PL([x + w / 2, y, x + w / 2, y + h], p, { w: 1.1, seed: (x | 0) + 1 }); PL([x, y + h * .5, x + w, y + h * .5], p, { w: .9, seed: (x | 0) + 2, al: .7 });
  PL([x - 5, y + h + 2, x + w + 5, y + h + 2], p, { w: 1.6, seed: (x | 0) + 3 }); // the sill
}
// a house: a box set back from the street. its front is drawn on its own plane, and the side you can see (if any) runs back into the page.
// o: z, d (how deep), peak, chim, door [x, w, h], win [[x, y, w, h, lit, {tv, curtain}]], porch [x0, x1], light (porch light on)
function house(x, w, h, roof, p, o) {
  o = o || {}; const z = o.z || Z.house, d = o.d || Z.deep, peak = x + w * (o.peak || .5), e = 14, cc = camC();
  // the side, if it shows: the left one when the house is right of the middle of the screen, and the other way round
  const sx = x > cc ? x : x + w < cc ? x + w : null;
  if (sx != null) inWorld(() => {
    const ex = sx === x ? x - e : x + w + e;
    F3([sx, 0, z, sx, 0, z + d, sx, -h, z + d, sx, -h, z], '#19191c', p); F3([ex, -h, z, peak, -h - roof, z, peak, -h - roof, z + d, ex, -h, z + d], '#1c1c20', p);
    L3([sx, 0, z + d, sx, -h, z + d, ex, -h, z + d], p, { w: 1.3, seed: (x | 0) + 20, al: .6 }); L3([peak, -h - roof, z, peak, -h - roof, z + d], p, { w: 1.4, seed: (x | 0) + 21, al: .7 });
    L3([sx, -h, z, sx, -h, z + d], p, { w: 1.1, seed: (x | 0) + 22, al: .5 });
  });
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - e, -h, peak, -h - roof, x + w + e, -h], COL.shade, p);
  PL([x - e, -h + 1, peak, -h - roof, x + w + e, -h + 1], p, { w: 2.2, seed: x | 0, j: .8 });
  PL([x, -h, x, 0], p * .9, { w: 1.5, seed: (x | 0) + 3, al: .7 }); PL([x + w, -h, x + w, 0], p * .9, { w: 1.5, seed: (x | 0) + 4, al: .7 }); PL([x - 4, 0, x + w + 4, 0], p, { w: 1.4, seed: (x | 0) + 7, al: .6 });
  if (o.chim) { const cx = peak + w * .22; PL([cx, -h - roof * .5, cx, -h - roof - 22, cx + 24, -h - roof - 22, cx + 24, -h - roof * .28], p, { w: 1.6, seed: (x | 0) + 5 }); }
  for (const wd of o.win || []) litWindow(x + wd[0], wd[1], wd[2], wd[3], p, wd[4], wd[5]);
  if (o.door) { const dx = x + o.door[0], dw = o.door[1], dh = o.door[2]; Pen.shape([dx, -24, dx, -24 - dh, dx + dw, -24 - dh, dx + dw, -24], { kind: 'pencil', w: 1.6, seed: (x | 0) + 6, p, fill: '#202024' }); Pen.dot(dx + dw - 9, -24 - dh * .45, 2, COL.pencil, p); }
  if (o.light) porchLight(x + o.light, -24 - 160, p, x | 0);
}
// a porch light, and the moths that live in it
function porchLight(x, y, p, seed) {
  Pen.glow(x, y, 50, 40, .4 * p, COL.warm); Pen.shape(Pen.oval(x, y, 5, 7, 8, seed + 40, .1), { kind: 'pencil', w: 1.2, seed: seed + 41, p, fill: '#f3d9a8', fal: p });
  for (let i = 0; i < 3; i++) { const t = RT * (2.2 + i * .7) + i * 2.1 + seed, r = 12 + i * 5; Pen.dot(x + Math.cos(t) * r + Math.sin(t * 2.7) * 3, y + Math.sin(t * 1.3) * r * .6, 1.3, '#e8e2d0', p * .8); }
}
// the porch, in front of the wall: a floor, two steps, two posts, a little roof. x0..x1 on the house's plane
function porch(x0, x1, p, seed, o) {
  o = o || {}; const z = Z.house, zf = Z.porch, ph = -24, top = -196, s0 = o.steps[0], s1 = o.steps[1];
  inWorld(() => {
    F3([x0 - 6, top, z, x1 + 6, top, z, x1 + 6, top, zf - 6, x0 - 6, top, zf - 6], '#141417', p); // under its roof
    F3([x0, ph, z, x1, ph, z, x1, ph, zf, x0, ph, zf], '#232327', p); F3([x0, 0, zf, x1, 0, zf, x1, ph, zf, x0, ph, zf], '#1d1d21', p);
    L3([x0, ph, zf, x1, ph, zf], p, { w: 1.8, seed }); L3([x0, ph, zf, x0, ph, z], p, { w: 1.2, seed: seed + 1, al: .7 }); L3([x1, ph, zf, x1, ph, z], p, { w: 1.2, seed: seed + 2, al: .7 });
    // two steps down to the path
    F3([s0, -12, zf, s1, -12, zf, s1, -12, zf - 9, s0, -12, zf - 9], '#262629', p); F3([s0, 0, zf - 9, s1, 0, zf - 9, s1, -12, zf - 9, s0, -12, zf - 9], '#1d1d21', p);
    L3([s0, -12, zf - 9, s1, -12, zf - 9], p, { w: 1.6, seed: seed + 3 }); L3([s0, 0, zf - 18, s1, 0, zf - 18], p, { w: 1.4, seed: seed + 4, al: .8 });
    L3([s0, ph, zf, s0, -12, zf - 9, s0, 0, zf - 18], p, { w: 1.2, seed: seed + 5, al: .7 }); L3([s1, ph, zf, s1, -12, zf - 9, s1, 0, zf - 18], p, { w: 1.2, seed: seed + 6, al: .7 });
    // the railing, both sides of the steps
    if (o.rail !== false) for (const [a, b] of [[x0 + 4, s0 - 4], [s1 + 4, x1 - 4]]) if (b - a > 10) { L3([a, ph - 40, zf + 2, b, ph - 40, zf + 2], p, { w: 1.4, seed: seed + 7 + a % 5 }); for (let x = a + 12; x < b - 4; x += 14) L3([x, ph, zf + 2, x, ph - 40, zf + 2], p, { w: .9, seed: seed + x % 13, al: .7 }); }
    // posts and the roof's edge
    for (const x of [x0 + 4, x1 - 4]) L3([x, ph, zf, x, top, zf], p, { w: 2.2, seed: seed + 9 + x % 7 });
    L3([x0 - 8, top, zf - 6, x1 + 8, top, zf - 6, x1 + 4, top - 12, zf - 6, x0 - 4, top - 12, zf - 6, x0 - 8, top, zf - 6], p, { w: 1.6, seed: seed + 11 });
    if (o.mat) F3([s0 + 6, ph, z - 2, s1 - 6, ph, z - 2, s1 - 6, ph, z - 12, s0 + 6, ph, z - 12], '#3a3328', p * .8); // a doormat
  });
}
// grass: a few tufts, never a carpet. they stir. flat: drawn on the ground at their own depth
function tufts(x0, x1, z0, z1, n, seed, p) {
  const r = mulberry(seed); for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), z = lerp(z0, z1, r() * r() + r() * .3), q = proj(x, 0, z), s = q.s, sw = Math.sin(RT * 1.3 + x * .05 + z * .02) * 1.6 * s, h = (5 + r() * 5) * s;
    for (let k = -1; k <= 1; k++) PL([q.x + k * 2.4 * s, q.y, q.x + k * 3.4 * s + sw * (k ? .7 : 1), q.y - h * (k ? .75 : 1)], p, { w: 1.1 * s, seed: seed + i * 3 + k, j: .3, al: .55 });
  }
}
// a path or a driveway: from (a0..a1 at za) to (b0..b1 at zb), lying on the ground. slabs: lines across it
function groundStrip(a0, a1, za, b0, b1, zb, p, seed, slabs) {
  const pts = P3([a0, 0, za, a1, 0, za, b1, 0, zb, b0, 0, zb]); Pen.fill(pts, '#2c2c31', p * .9);
  PL(P3([a0, 0, za, b0, 0, zb]), p, { w: 1.2, seed, al: .7 }); PL(P3([a1, 0, za, b1, 0, zb]), p, { w: 1.2, seed: seed + 1, al: .7 });
  for (let i = 1; i < (slabs || 0); i++) { const t = i / slabs, z = lerp(za, zb, t); PL(P3([lerp(a0, b0, t), 0, z, lerp(a1, b1, t), 0, z]), p, { w: .9 * dS(z), seed: seed + 2 + i, al: .5 }); }
}
function tree(x, h, r, p, seed) {
  PL([x - 4, 0, x - 3, -h + r * .6], p, { w: 1.6, seed }); PL([x + 5, 0, x + 3, -h + r * .6], p, { w: 1.6, seed: seed + 1 });
  const sw = Math.sin(RT * .7 + seed) * 1.5, cp = Pen.oval(x + sw, -h, r, r * .86, 22, seed + 2, .1); Pen.fill(cp, COL.shade, p); PL(cp, p, { close: true, w: 1.7, seed: seed + 3, j: 1.3 });
  for (let i = 0; i < 4; i++) { const g = i * 1.7 + seed, cx = x + sw + Math.cos(g) * r * .42, cy = -h + Math.sin(g) * r * .36; PL(Pen.arc(cx, cy, r * .26, r * .2, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1.2, seed: seed + 10 + i, al: .5 }); }
}
function fence(x0, x1, p, seed) { for (let x = x0, i = 0; x <= x1; x += 15, i++) PL([x, 0, x, -30, x + 3.5, -35, x + 7, -30, x + 7, 0], p, { w: 1.3, seed: seed + i, al: .8 }); PL([x0 - 4, -12, x1 + 11, -12], p, { w: 1.2, seed: seed + 98, al: .8 }); PL([x0 - 4, -24, x1 + 11, -24], p, { w: 1.2, seed: seed + 99, al: .8 }); }
function hedge(x0, x1, p, seed) { const pts = [x0, 0]; const r = mulberry(seed); for (let x = x0; x <= x1; x += 12) pts.push(x, -30 - r() * 8); pts.push(x1, 0); Pen.fill(pts, '#1e1e22', p); PL(pts.slice(2, -2), p, { w: 1.5, seed, j: 1.4 }); for (let i = 0; i < 4; i++) PL(Pen.arc(lerp(x0, x1, (i + .5) / 4), -18, 6, 4, Math.PI * 1.1, Math.PI * 1.9, 5), p, { w: 1, seed: seed + i, al: .5 }); }
// a street lamp, on the kerb. on: 0 (off) .. 1
function lamp(x, p, on) {
  const c = Pen.c; PL([x, 0, x, -160, x + 6, -172, x + 24, -175], p, { w: 2.2, seed: x | 0 });
  const a = on * clamp((p - .8) * 5, 0, 1);
  if (a > 0) { c.save(); const g = c.createLinearGradient(0, -170, 0, 6); g.addColorStop(0, `rgba(${COL.warm},${.2 * a})`); g.addColorStop(1, `rgba(${COL.warm},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x + 18, -172); c.lineTo(x + 30, -172); c.lineTo(x + 86, 4); c.lineTo(x - 36, 4); c.closePath(); c.fill(); c.restore(); Pen.glow(x + 24, -170, 32, 32, .45 * a, COL.warm); Pen.glow(x + 24, 3, 70, 12, .2 * a, COL.warm); }
  Pen.shape([x + 16, -177, x + 33, -177, x + 31, -170, x + 18, -170], { kind: 'pencil', w: 1.5, seed: (x | 0) + 2, p, fill: '#f3d9a8', fal: a * .9 });
}
// silly things in yards
function flamingo(x, p) { const b = Math.sin(RT * .9) * .04; PL([x, 0, x + 1, -24], p, { w: 1.2, seed: 41 }); PL([x + 1, -24, x - 2, -30], p, { w: 1.2, seed: 42 }); const bd = Pen.oval(x + 2, -34, 9, 5, 9, 43, .1); Pen.shape(bd, { kind: 'pencil', w: 1.3, seed: 44, p, fill: '#d98a9a', fal: .5 * p }); PL([x + 9, -36, x + 12 + b * 40, -48, x + 10, -56, x + 15, -57], p, { w: 1.4, col: '#d98a9a', seed: 45 }); }
function gnome(x, p) { const nod = Math.sin(RT * .5) > .97 ? .15 : 0; const c = Pen.c; c.save(); c.translate(x, 0); Pen.shape([-6, 0, -7, -12, 7, -12, 6, 0], { kind: 'pencil', w: 1.2, seed: 51, p, fill: '#3a4a6a', fal: .6 * p }); c.rotate(nod); Pen.shape(Pen.oval(0, -16, 5, 4.5, 8, 52, .1), { kind: 'pencil', w: 1.1, seed: 53, p, fill: '#d8c0a8', fal: .5 * p }); PL([-4, -14, 0, -10, 4, -14], p, { w: 1.6, seed: 54, al: .8 }); Pen.shape([-6, -19, 0, -34, 6, -19], { kind: 'pencil', w: 1.2, seed: 55, p, fill: COL.dad, fal: .7 * p }); c.restore(); } // he nods off, now and then
function sprinkler(x, p) { const a = Math.sin(RT * 1.6) * .9; PL([x - 4, 0, x, -6, x + 4, 0], p, { w: 1.3, seed: 61 }); for (let i = 1; i < 6; i++) { const t = i / 6, d = 34 * t; Pen.dot(x + Math.sin(a) * d, -6 - Math.cos(a) * d * .7 + t * t * 26, 1.1, '#a8c4e8', p * (1 - t * .6)); } }
function ball(x, p) { const r = 7, pts = Pen.oval(x, -r, r, r, 12, 71, .05); Pen.shape(pts, { kind: 'pencil', w: 1.3, seed: 72, p, fill: '#2a3a55', fal: .7 * p }); PL([x - 4, -10, x + 3, -3], p, { w: 1, col: COL.blue, seed: 73 }); PL([x + 2, -13, x - 1, -6], p, { w: 1, col: COL.blue, seed: 74 }); }

function buildWorld() {
  ITEMS.length = 0;
  // the pavement: a back edge, slabs, and the kerb in front
  item(-400, X.edge, p => drawPavement(p), .9, null, 0, true);
  // cleo's house, behind her. somebody left the kitchen light on
  item(-380, -90, p => { groundStrip(-276, -236, Z.steps, -276, -236, Z.edge, p, 31, 6); tufts(-380, -90, Z.edge, 200, 14, 33, p); }, 1.1, null, 0, true);
  item(-380, -90, p => house(-370, 270, 230, 120, p, { door: [80, 52, 140], win: [[160, -150, 70, 66, 1], [40, -220, 66, 56, .6, { curtain: 1 }], [160, -220, 66, 56, 0]], chim: 1, light: 146 }), 1.1, null, Z.house);
  item(-380, -90, p => porch(-310, -200, p, 35, { steps: [-286, -236] }), 1, null, Z.porch);
  item(-390, -100, p => fence(-380, -296, p, 70), 1, null, Z.fence);
  item(X.lamp1 - 30, X.lamp1 + 40, p => lamp(X.lamp1, p, lampOn()), .9, 'lamp1', Z.lamp);
  // next door: the tv is on. it's always on. a flamingo nobody admits to
  item(60, 360, p => { groundStrip(150, 196, Z.steps, 150, 196, Z.edge, p, 81, 6); tufts(60, 360, Z.edge, 220, 16, 83, p); }, 1.1, null, 0, true);
  item(60, 360, p => house(70, 290, 220, 110, p, { door: [86, 52, 140], win: [[170, -150, 86, 70, 1, { tv: 1 }], [30, -210, 70, 56, 0], [170, -210, 86, 56, .5]], chim: 1, peak: .4, light: 152 }), 1.1, null, Z.house);
  item(60, 360, p => porch(130, 214, p, 85, { steps: [150, 196], mat: 1 }), 1, null, Z.porch);
  item(250, 290, p => flamingo(270, p), .8, null, 90);
  item(110, 250, p => tree(220, 190, 62, p, 190), 1.1, null, 150);
  item(40, 140, p => hedge(40, 136, p, 140), .9, null, Z.fence); item(210, 380, p => hedge(214, 370, p, 141), .9, null, Z.fence);
  // the crack in the pavement. she has history with it
  item(X.crack - 20, X.crack + 20, p => PL([X.crack - 12, 1, X.crack - 4, 5, X.crack - 7, 8, X.crack + 3, 12, X.crack + 1, 16, X.crack + 9, 19], p, { w: 1.4, seed: 521, j: .4 }), .6, null, 1);
  // the quiet house: one window, a curtain, a gnome, a sprinkler going tick, tick, tick
  item(420, 720, p => { groundStrip(498, 540, Z.steps, 498, 540, Z.edge, p, 91, 6); tufts(420, 720, Z.edge, 220, 18, 93, p); }, 1.1, null, 0, true);
  item(420, 720, p => house(430, 280, 200, 130, p, { door: [76, 50, 136], win: [[164, -140, 74, 64, 0], [36, -196, 62, 52, 0], [170, -196, 66, 52, 1, { curtain: 1 }]], peak: .55 }), 1.1, null, Z.house);
  item(420, 720, p => porch(480, 560, p, 95, { steps: [498, 540], rail: false }), 1, null, Z.porch);
  item(590, 640, p => gnome(612, p), .8, null, 60); item(640, 700, p => sprinkler(664, p), .8, null, 110);
  item(420, 500, p => fence(424, 490, p, 420), .9, null, Z.fence); item(540, 720, p => fence(552, 712, p, 540), .9, null, Z.fence);
  item(X.lamp2 - 30, X.lamp2 + 40, p => lamp(X.lamp2, p, .95 + .05 * Math.sin(RT * 23)), .9, null, Z.lamp);
  // jess's: the driveway up to the garage, the path up to the door, a lawn, a ball nobody put away
  item(X.garage - 20, X.house + X.hW, p => { groundStrip(X.garage + 6, X.garage + X.gW - 6, Z.house, X.garage - 14, X.garage + X.gW + 12, Z.edge, p, 801, 0); groundStrip(HOUSE.path[0], HOUSE.path[1], Z.steps, HOUSE.path[0], HOUSE.path[1], Z.edge, p, 811, 9);
    tufts(X.garage + X.gW + 12, HOUSE.path[0] - 6, Z.edge + 6, 220, 8, 813, p); tufts(HOUSE.path[1] + 8, X.house + X.hW + 40, Z.edge + 6, 220, 22, 815, p); }, 1.3, null, 0, true);
  item(X.garage - 10, X.garage + X.gW, p => drawGarage(p), 1.4, 'garage', Z.house);
  item(X.house - 10, X.house + X.hW + 10, p => drawJessHouse(p), 1.8, 'house', Z.house);
  item(X.house, X.house + 200, p => { porch(1110, 1250, p, 1170, { steps: [HOUSE.path[0], HOUSE.path[1]], mat: 1 }); }, 1.4, 'porch', Z.porch);
  item(1370, 1410, p => ball(1390, p), .8, null, 130);
  item(X.mail - 14, X.mail + 14, p => drawMailbox(p), .8, 'mail', Z.mail);
  item(1520, 1640, p => tree(1580, 230, 74, p, 1510), 1.1, null, 160);
  item(1420, 1520, p => hedge(1424, 1516, p, 1424), .9, null, Z.fence);
  // the house after: a porch swing, going on its own
  item(1600, 1900, p => { groundStrip(1680, 1722, Z.steps, 1680, 1722, Z.edge, p, 1601, 6); tufts(1600, 1900, Z.edge, 220, 16, 1603, p); }, 1.1, null, 0, true);
  item(1600, 1900, p => house(1610, 300, 230, 120, p, { door: [76, 52, 140], win: [[170, -150, 90, 70, 1], [40, -220, 70, 56, 1], [180, -220, 70, 56, 0]], chim: 1, light: 142 }), 1.1, null, Z.house);
  item(1600, 1900, p => { porch(1640, 1760, p, 1640, { steps: [1680, 1722] }); }, 1, null, Z.porch);
  item(1600, 1900, p => porchSwing(1735, p), 1, null, Z.porch + 10);
  item(1760, 1800, p => lamp(1770, p, 1), .9, null, Z.lamp);
}
function porchSwing(x, p) { const a = Math.sin(RT * 1.1) * .12, c = Pen.c; c.save(); c.translate(x, -190); c.rotate(a); PL([-14, 0, -14, 140], p, { w: 1, seed: 1701 }); PL([14, 0, 14, 140], p, { w: 1, seed: 1702 }); Pen.shape([-20, 140, 20, 140, 20, 146, -20, 146], { kind: 'pencil', w: 1.3, seed: 1703, p }); PL([-20, 140, -20, 118, 20, 118, 20, 140], p, { w: 1.2, seed: 1704 }); c.restore(); }
// the pavement: its back edge (lawns start there), slabs, the kerb, and a faint road beyond
function drawPavement(p) {
  const x0 = G.cam - 40, x1 = G.cam + G.viewW + 40, be = proj(0, 0, Z.edge).y, kb = proj(0, 0, Z.kerb).y;
  Pen.fill([x0, be, x1, be, x1, kb, x0, kb], '#29292e', p * .8);
  PL([x0, be, x1, be], p, { w: 1.4, seed: 7, j: .9, al: .6 });
  Pen.line([x0, kb, x1, kb], { w: 2.6, seed: 8, j: .9, p, al: .85 }); PL([x0, kb + 6, x1, kb + 6], p, { w: 1.2, seed: 9, al: .5 });
  for (let x = Math.floor(x0 / 130) * 130; x < x1 + 130; x += 130) PL(P3([x, 0, Z.edge, x, 0, Z.kerb]), p, { w: 1, seed: x | 0, al: .4 }); // slab joints
}

// ---------- the sky: a low sun going down behind the far roofs, and the first stars ----------
// dusk: 0 when she sets out, 1 by jess's. both are drawn on the far layer, so they hardly move
function drawSky(al) {
  const d = G.dusk, par = .2, span = G.viewW + 120;
  // dusk, low behind the roofs: rubbed in with the side of the chalk. grey-violet, and a thin ember line at the very bottom
  const sw = G.viewW + 80, dk = 1 - d * .35;
  for (let i = 0; i < 9; i++) { const y = -214 - i * 17 - i * i * 1.6, w = 22 + i * 3; Pen.line([-40, y + 3, sw * .35, y - 2, sw * .7, y + 2, sw, y - 1], { w, col: i < 4 ? '#6c6482' : '#4a465e', seed: 900 + i, j: 2.5, al: al * dk * (.2 - i * .019), still: true }); }
  for (let i = 0; i < 3; i++) Pen.line([-40, -200 - i * 5, sw * .5, -203 - i * 5, sw, -199 - i * 5], { w: 4 - i, col: '#d99a6a', seed: 950 + i, j: 1.2, al: al * dk * (.42 - i * .12), still: true });
  // a few clouds, flat underneath, drifting. the bottoms catch what's left of the sun
  for (let i = 0; i < 3; i++) {
    const span = G.viewW + 300, x = ((i * 470 + 90 + RT * (2.2 + i * .8) - G.cam * (.1 + i * .03)) % span + span) % span - 150, y = -300 - i * 52 - (i % 2) * 20, cw = 70 + i * 24, ch = 18 + i * 4;
    const top = []; for (let k = 0; k <= 8; k++) { const t = k / 8; top.push(x - cw / 2 + cw * t, y - ch * (.35 + .65 * Math.sin(t * Math.PI)) * (1 + .25 * Math.sin(k * 2.3 + i))); }
    const pts = top.concat([x + cw / 2, y, x - cw / 2, y]); Pen.fill(pts, '#2b2a33', al * .9);
    Pen.hatch(pts, { gap: 5, w: 1.2, col: '#6c6482', seed: 960 + i * 7, al: al * .35, still: true }); Pen.line(top, { kind: 'pencil', w: 1.3, seed: 970 + i, al: al * .6, still: true });
    Pen.line([x - cw / 2 + 4, y, x + cw / 2 - 4, y + .5], { w: 2, col: '#d9a070', seed: 980 + i, j: .6, al: al * dk * .45, still: true });
  }
  // the stars, one at a time as it gets later, high up
  const r = mulberry(77); for (let i = 0; i < 30; i++) {
    const x = r() * 1700, y = -400 - r() * 360, s = 1.4 + r() * 1.6, tr = r(), sx0 = ((x - G.cam * par * .5) % span + span) % span - 60, on = clamp((d * 30 - i) / 3, 0, 1), tw = .55 + .45 * Math.sin(RT * (1.3 + tr) + i * 2);
    if (on <= 0) continue; const a = al * on * tw; Pen.line([sx0 - s, y, sx0 + s, y + .2], { w: 1, seed: 300 + i, j: .1, al: a, col: '#f4ecd8' }); Pen.line([sx0, y - s, sx0 + .2, y + s], { w: 1, seed: 330 + i, j: .1, al: a, col: '#f4ecd8' });
  }
  // the sun, already low, going down while she walks
  const x = 140 - G.cam * par, y = -200 + d * 50, sr = 22;
  Pen.glow(x, y, 300, 90, .13 * al * (1 - d * .6), '240,170,120'); Pen.glow(x, y, 70, 60, .22 * al * (1 - d * .5), '246,196,140');
  const disc = Pen.oval(x, y, sr, sr, 18, 41, .03); Pen.fill(disc, '#e8a873', al * .5); Pen.hatch(disc, { gap: 3, w: 1.3, col: '#f2c08c', seed: 42, al: al * .7 }); Pen.line(disc, { close: true, w: 2, col: '#f2c08c', seed: 43, al: al * .9, j: .4 });
}
// far away: a low line of hills, roofs and trees, no outlines at all. it sits in front of the sun. the ground comes forward from it to the pavement
function drawFar(al) {
  const c = Pen.c, par = .2, x0 = G.cam * par - 20, x1 = x0 + G.viewW + 40; c.globalAlpha = al; c.fillStyle = '#232327'; c.beginPath(); c.moveTo(x0 - G.cam * par, 60);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -196 - 12 * Math.sin(x * .0052) - 7 * Math.sin(x * .013 + 2); const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -204 - (36 - Math.abs(m - 96)) * .55); // a far roof
    if (m > 168 && m < 204) y = Math.min(y, -206 - 12 * Math.sin((m - 168) / 36 * Math.PI)); // a far tree
    c.lineTo(x - G.cam * par, y);
  }
  c.lineTo(x1 - G.cam * par, 60); c.closePath(); c.fill(); c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) { const x = i * 180 + 96 - G.cam * par + (i % 3) * 20, y = -206 + (i % 2) * 4; Pen.glow(x, y, 6, 4, .35 * al * clamp(G.dusk * 3 - i * .2, 0, 1), COL.warm); } // far windows, coming on
}

// ---------- the garage, next to the house, the door rolled up. a bare bulb, a pegboard of tools he has never used, and jess's old bike, upside down ----------
function drawGarage(p) {
  const c = Pen.c, x = X.garage, w = X.gW, h = 170, S = G.S, sw = Math.sin(RT * 1.3) * .07 + (S.bulb ? Math.sin((RT - S.bulb) * 7) * Math.exp(-(RT - S.bulb) * 1.5) * .35 : 0), cc = camC();
  if (x > cc) inWorld(() => { F3([x, 0, Z.house, x, 0, Z.house + 120, x, -h, Z.house + 120, x, -h, Z.house], '#19191c', p); L3([x, 0, Z.house + 120, x, -h, Z.house + 120, x, -h, Z.house], p, { w: 1.3, seed: 1000, al: .6 }); });
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], '#1a1a1d', p); Pen.fill([x - 8, -h, x + w * .5, -h - 54, x + w + 6, -h], COL.shade, p);
  PL([x - 8, -h + 1, x + w * .5, -h - 54, x + w + 6, -h + 1], p, { w: 2.2, seed: 1001, j: .8 });
  // inside: warm, and a bit of a mess
  const on = clamp((p - .5) * 2, 0, 1), m = 12;
  Pen.glow(x + w * .5, -90, 170, 110, .26 * on, COL.warm); c.globalAlpha = .12 * on * Pen.fade; c.fillStyle = '#e6c590'; c.fillRect(x + m, -h + 22, w - m * 2, h - 22); c.globalAlpha = 1;
  PL([x + 20, -140, x + 104, -140, x + 104, -84, x + 20, -84], p, { close: true, w: 1.4, seed: 1002, al: .7 }); // the pegboard
  PL([x + 30, -132, x + 30, -106, x + 25, -103, x + 35, -103], p, { w: 1.6, seed: 1003 }); PL(Pen.arc(x + 60, -118, 9, 9, 0, TAU, 9), p, { w: 1.4, seed: 1004, close: true }); PL([x + 80, -134, x + 94, -96], p, { w: 1.6, seed: 1005 }); // hammer, tape, saw
  PL([x + 126, -118, x + 222, -118], p, { w: 1.6, seed: 1006 }); for (let i = 0; i < 3; i++) PL([x + 136 + i * 26, -118, x + 136 + i * 26, -138, x + 154 + i * 26, -138, x + 154 + i * 26, -118], p, { w: 1.3, seed: 1007 + i, al: .8 }); // a shelf of paint tins
  // the bulb, on its cord. it swings a little, more when something gets dropped
  const bx = x + 118 + Math.sin(sw) * 40, by = -h + 22 + Math.cos(sw) * 40; PL([x + 118, -h + 22, bx, by], p, { w: 1.3, seed: 1010 });
  Pen.glow(bx, by + 6, 54, 48, .5 * on, COL.warm); Pen.shape(Pen.oval(bx, by + 6, 5.5, 7, 8, 1011, .1), { kind: 'pencil', w: 1.6, seed: 1012, p, fill: '#f6e2b6', fal: on });
  drawBike(p);
  // the door, rolled up, and the frame
  PL([x, 0, x, -h, x + w, -h, x + w, 0], p, { w: 2.2, seed: 1013 }); for (let i = 0; i < 3; i++) PL([x + 3, -h + 6 + i * 6, x + w - 3, -h + 6 + i * 6], p, { w: 1.2, seed: 1014 + i, al: .7 });
  Pen.glow(x + w * .5, 6, w * .9, 22, .26 * on, COL.warm); // light out onto the driveway
  const wr = S.wrench; if (wr) { c.save(); c.translate(wr.x, -2.5 - wr.h); c.rotate(wr.r); Pen.line([-10, 0, 10, 0], { w: 3, col: COL.pencil, seed: 1020, j: .25 }); Pen.line(Pen.arc(13, 0, 3.6, 3.6, .7, TAU - .7, 7), { w: 2.4, col: COL.pencil, seed: 1021, j: .2 }); c.restore(); } // the wrench, on the floor
}
// a kid's bike, upside down on its seat and handlebars. streamers. a bell. the back wheel has a wobble nobody can fix
function drawBike(p) {
  const B = G.bike, x0 = X.garage + 150, x1 = X.garage + 204, y = -66, r = 20;
  PL([x0, y, x0 + 12, -19, x1 - 8, -21, x1, y], p, { w: 1.8, seed: 1030 }); PL([x0 + 12, -19, x0 + 13, -4], p, { w: 1.8, seed: 1031 }); PL([x0 + 6, -4, x0 + 22, -3], p, { w: 2.8, seed: 1032 }); // frame, seat
  PL([x1 - 8, -21, x1 - 5, -5, x1 - 13, -3, x1 + 5, -4], p, { w: 1.8, seed: 1033 }); // the bars
  for (let i = 0; i < 2; i++) { const t = RT * 2.1 + i * 1.7, ex = x1 + (i ? 5 : -13), sx1 = ex + Math.sin(t) * 2.5 + B.w * .3 * (i ? 1 : -1), sy1 = 9 + Math.cos(t * 1.3) * 1.5; PL([ex, -3, sx1, sy1 - 3, sx1 + (i ? 4 : -4), sy1 + 4], p, { w: 1.6, col: COL.blue, seed: 1034 + i, j: .5 }); } // streamers
  Pen.dot(x1 - 4, -12, 2.3, '#d9d2c0', p * .8); // the bell
  for (const [wx, k] of [[x0, 1], [x1, 0]]) { // wheels. the back one is the one he's fixing
    const wob = k * Math.sin(B.rot) * 4.5 * clamp(Math.abs(B.w) / 3, .15, 1), pts = Pen.oval(wx, y, r + wob * .3, r - Math.abs(wob) * .2, 16, (wx | 0), .03);
    PL(pts, p, { close: true, w: 2, seed: (wx | 0) + 1 });
    for (let s = 0; s < 3; s++) { const a = B.rot * (k ? 1 : .15) + s * Math.PI / 3; PL([wx - Math.cos(a) * r, y - Math.sin(a) * r, wx + Math.cos(a) * r, y + Math.sin(a) * r], p, { w: 1, seed: (wx | 0) + 3 + s, al: .7 }); }
    Pen.dot(wx, y, 2.3, COL.pencil, p);
  }
}

// ---------- jess's house. two floors, set back behind the lawn, windows lit. through them you see a bit of inside, and sometimes jess ----------
function drawJessHouse(p) {
  const c = Pen.c, x = X.house, w = X.hW, h = HOUSE.h, S = G.S, sh = S.shake ? clamp(1 - (RT - S.shake) / .3, 0, 1) : 0, cc = camC(), peak = x + w * .55;
  if (x + w < cc) inWorld(() => { F3([x + w, 0, Z.house, x + w, 0, Z.house + 150, x + w, -h, Z.house + 150, x + w, -h, Z.house], '#19191c', p); L3([x + w, 0, Z.house + 150, x + w, -h, Z.house + 150, x + w + 14, -h, Z.house + 150], p, { w: 1.3, seed: 1140, al: .6 }); L3([peak, -h - HOUSE.roof, Z.house, peak, -h - HOUSE.roof, Z.house + 150], p, { w: 1.4, seed: 1139, al: .7 }); });
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], COL.shade, p); Pen.fill([x - 16, -h, peak, -h - HOUSE.roof, x + w + 16, -h], COL.shade, p);
  PL([x - 16, -h + 1, peak, -h - HOUSE.roof, x + w + 16, -h + 1], p, { w: 2.4, seed: 1141, j: .8 });
  PL([x + w * .8, -h - 50, x + w * .8, -h - 110, x + w * .8 + 28, -h - 110, x + w * .8 + 28, -h - 28], p, { w: 1.7, seed: 1142 }); // the chimney
  PL([x, -h, x, 0], p, { w: 1.5, seed: 1143, al: .7 }); PL([x + w, -h, x + w, 0], p, { w: 1.5, seed: 1144, al: .7 }); PL([x - 4, -h * .5 - 6, x + w + 4, -h * .5 - 6], p, { w: 1, seed: 1145, al: .35 }); // where the floors meet
  const on = clamp((p - .6) * 2.5, 0, 1); if (on <= 0) return;
  // the rooms, lit. the landing light comes on when somebody thunders down the stairs
  const W = [[HOUSE.bed, S.bedLit == null ? .8 : S.bedLit], [HOUSE.land, S.landLit || .3], [HOUSE.down, .9]];
  for (const [r, lit] of W) { Pen.glow(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] * 1.4, r[3] * 1.2, .16 * on * lit, COL.warm); c.globalAlpha = .4 * on * lit * Pen.fade; c.fillStyle = '#e6c590'; c.fillRect(r[0], r[1], r[2], r[3]); c.globalAlpha = 1; }
  const dr = HOUSE.door, da = S.door ? S.door.a : 0; // the door open: a warm slab of hallway
  if (da > .02) { c.globalAlpha = .45 * on * clamp(da * 3, 0, 1) * Pen.fade; c.fillStyle = '#e6c590'; c.fillRect(dr[0], dr[1], dr[2], dr[3]); c.globalAlpha = 1; Pen.glow(dr[0] + 32, -80, 90, 80, .25 * on * clamp(da * 2, 0, 1), COL.warm); }
  // what's inside: a poster in her room, a picture on the landing that does not like being thumped past, a lamp downstairs
  c.save(); c.beginPath(); for (const [r] of W) c.rect(r[0], r[1], r[2], r[3]); if (da > .02) c.rect(dr[0], dr[1], dr[2], dr[3]); c.clip();
  PL([1462, -282, 1484, -279, 1483, -250, 1461, -253], p, { close: true, w: 1.4, seed: 1150 }); PL([1465, -273, 1478, -262], p, { w: 1.2, seed: 1151, al: .7 }); // a poster: a band nobody else likes
  { const pr = (S.frameR || 0) + sh * Math.sin(RT * 60) * .18; c.save(); c.translate(1372, -262); c.rotate(pr); PL([-11, 0, 11, 0, 11, 17, -11, 17], p, { close: true, w: 1.4, seed: 1152 }); PL([-6, 11, -2, 5, 3, 9, 7, 3], p, { w: 1.1, seed: 1153, al: .7 }); c.restore(); } // the picture, on its nail
  { const wb = S.lampWob ? clamp(1 - (RT - S.lampWob) / 1.2, 0, 1) : 0, lx = 1300 + wb * Math.sin(RT * 24) * 2.4, lt = 1 + wb * Math.sin(RT * 31) * .45; Pen.glow(lx, -122, 36, 30, .4 * on * lt, COL.warm); PL([lx - 9, -130, lx + 9, -130, lx + 6, -114, lx - 6, -114], p, { close: true, w: 1.4, seed: 1155 }); PL([lx, -114, 1300, -66], p, { w: 1.3, seed: 1156 }); } // a lamp
  const j = G.jess; if (j.inside) DRAW.jess(j); // jess, running through
  c.restore();
  for (const [r] of W) { PL([r[0], r[1], r[0] + r[2], r[1], r[0] + r[2], r[1] + r[3], r[0], r[1] + r[3]], p, { close: true, w: 1.8, seed: (r[0] | 0) + 7 }); PL([r[0] - 6, r[1] + r[3] + 3, r[0] + r[2] + 6, r[1] + r[3] + 3], p, { w: 2, seed: (r[0] | 0) + 8 }); }
  PL([HOUSE.down[0] + 52, HOUSE.down[1], HOUSE.down[0] + 52, HOUSE.down[1] + HOUSE.down[3]], p, { w: 1.3, seed: 1160 });
  // her window slides up when she opens it
  { const r = HOUSE.bed, o = S.sash || 0, sy = r[1] + r[3] / 2 - o * r[3] * .45; PL([r[0], sy, r[0] + r[2], sy], p, { w: 1.7, seed: 1161 }); }
  // the front door. it swings open on its left hinge (from the front, it gets thinner), and it bounces
  { const hw = dr[2] * Math.cos(Math.min(1.45, da)), dx = dr[0], b = -24; Pen.shape([dx, b, dx, b - dr[3], dx + hw, b - dr[3] - da * 5, dx + hw, b + da * 3], { kind: 'pencil', w: 1.8, seed: 1163, p, fill: '#222226' }); if (hw > 8) Pen.dot(dx + hw - 7, b - 66, 2, COL.pencil, p); }
  PL([dr[0] - 6, dr[1], dr[0] + dr[2] + 6, dr[1]], p, { w: 1.6, seed: 1164 }); // the frame
  porchLight(dr[0] + dr[2] + 22, dr[1] + 10, on, 1170);
}
// the mailbox, by the pavement. chalk, because people lean on it
function drawMailbox(p) {
  const S = G.S, k = S.mailWob ? Math.sin((RT - S.mailWob) * 26) * Math.exp(-(RT - S.mailWob) * 5) * .07 : 0, c = Pen.c;
  c.save(); c.translate(X.mail, 0); c.rotate(k);
  Pen.line([0, 0, .5, -40], { w: 3, seed: 1262, p }); Pen.shape([-10, -40, -10, -50, -6, -55, 6, -55, 10, -50, 10, -40], { w: 2.4, seed: 1263, p });
  Pen.line([10, -46, 13, -46, 13, -56, 18, -54, 13, -52], { w: 1.8, col: COL.dad, seed: 1264, j: .2, p }); // the flag
  c.restore();
}
// the pebble she kicks
function drawPebble() { const b = G.peb; if (!b || NAMED.lamp1.r <= 0) return; const c = Pen.c; c.save(); c.translate(b.x, -2.2 - b.h); c.rotate(b.r); Pen.shape(Pen.oval(0, 0, 3, 2.3, 7, 691, .2), { w: 1.6, seed: 692, j: .2 }); c.restore(); }
