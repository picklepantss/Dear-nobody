'use strict';
// the street, one evening, seen from the pavement. in front: the pavement she walks on, the kerb, lamps. then the front yards: lawn, a path,
// a fence, something silly. at the back, the houses, each on its own porch. further back is smaller, higher and fainter (DEPTH in cast.js).
// drawn in pencil, with as few lines as it can get away with: the light does the rest. nothing exists until cleo gets near it.

const X = {
  // where things are along the street. for things at the back, x is on their own plane
  cleo: -2150, // cleo's house, number 4 (on its own plane). her front door is at cleo + 80
  start: -2040, // where her path meets the pavement
  dog: -1640, // number 5: a dog behind its fence (DOG)
  cat: -1080, // number 6: a cat on its low wall (CAT)
  seven: -470, // number 7: nobody in, a tree
  lamp1: 300, // outside the tv house: it comes on as she gets there
  lamp2: 744,
  klamp: 1280, // the street lamp by jess's kerb
  garage: 790,
  gW: 250,
  house: 1070,
  hW: 440,
  door: 1150,
  mail: 1226,
  bush: 2572, // the big bush on the lawn by the pavement, two houses after next door
  tidy: 2640, // the tidy house with the bush (on its own plane)
  older: 3000, // an older house (on its own plane). its raised side yard and old tree are to its right
  quiet: 3760, // the quiet house, at the end of the street (on its own plane). nobody looks after it
  gate: 3866, // its low iron gate, in the railings along the pavement: the latch side (the hinge is at X.gate + QG.w)
  qLamp: 3984, // the street lamp outside it. it's out
  edge: 4300
};
// the older house's side yard: raised a few steps above the street. the path runs up from the pavement (x on its own plane), three steps, then on top
const KL = {
  path: [3320, 3360], // the side path, straight back from the pavement
  steps: 62, // the first step's front, in depth. three steps of 8 deep and 8 high
  wall: 86, // the yard's front wall (z): the top of the steps
  yy: -24, // the yard's ground
  yard: [3300, 3570], // the raised yard, from her house along
  trunk: 3440, // the old tree
  tz: 210
};
// next door to jess's: a narrow two-storey house, dark, over a low porch roof. top: the porch roof's front edge (lower than the others)
const NEXT = {
  x: 1580,
  w: 194,
  h: 300,
  roof: 100,
  porch: [1602, 1712],
  steps: [1640, 1676],
  top: -150,
  hedge: [1560, 1648]
};
const PLAIN = 2424; // a plain narrow house further along, nobody at the window
const GROOF = { y: -190, z: 238 }; // the garage roof: its front edge (y, on the house's plane), and how far back jess lies on it
const Z = { bush: 30, house: 230, deep: 130, porch: 206, steps: 188, dad: 206, mail: 20, fence: 28, edge: 12, lamp: -14, kerb: -36 }; // how far back things stand
// jess's house, on its own plane: windows [x, y, w, h], her two floors, the front door
const HOUSE = {
  bed: [1408, -292, 88, 84],
  land: [1352, -300, 40, 160],
  down: [1224, -152, 104, 92],
  up: -170,
  dn: -24,
  door: [X.door, -174, 64, 150],
  h: 300,
  roof: 140,
  path: [1146, 1200]
};
const REACH = 200;
const ITEMS = [];
const NAMED = {};
// a thing on the street, drawn on its own plane at depth z. flat: lies on the ground across many depths (lawns, paths), drawn first
function item(x0, x1, draw, dur, name, z, flat) {
  const it = { x0, x1, draw, r: 0, dur: dur || 1.1, z: z || 0, flat: !!flat };
  ITEMS.push(it);
  if (name) NAMED[name] = it;
  return it;
}
// where a ground thing reaches on screen: from the pavement back to the houses, whichever is wider
function flatSpan(it) {
  const a = proj(it.x0 - 20, 0, 0).x,
    b = proj(it.x1 + 80, 0, 0).x,
    c = proj(it.x0 - 20, 0, Z.house).x,
    d = proj(it.x1 + 80, 0, Z.house).x;
  return [Math.min(a, c), Math.max(b, d)];
}
function itemSpan(it) {
  const z = it.flat ? 60 : it.z;
  return [proj(it.x0, 0, z).x, proj(it.x1, 0, z).x];
}
function stepWorld(dt) {
  const vx = G.cleo.x,
    right = Math.max(vx + REACH, G.cam + G.viewW - 10); // things draw themselves as they come into the picture
  for (const it of ITEMS)
    if (it.r < 1) {
      const s = itemSpan(it);
      if (s[0] < right && s[1] > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur);
    }
  // the first lamp has been waiting for her. it comes on as she gets there, after a think about it
  const L = G.lamp;
  if (!L.t && vx > X.lamp1 - 60) {
    L.t = RT;
    Snd.sfx('hum');
  }
  const W = G.bike;
  W.rot += W.w * dt;
  W.w *= Math.pow(0.55, dt); // the wheel, spun, slowing
  const ls = G.lsw || (G.lsw = { a: 0, v: 0 }),
    wn = windX();
  ls.v += (wn * 0.05 - ls.a * 70 - ls.v * (Math.abs(wn) > 0.1 ? 3 : 10)) * dt;
  ls.a += ls.v * dt; // the lamps lean in the wind, and spring back
}

// how lit the first lamp is: flick, flick, nothing, on
function lampOn() {
  const L = G.lamp;
  if (!L.t) return 0;
  const t = RT - L.t;
  return t < 0.12 ? 1 : t < 0.25 ? 0 : t < 0.33 ? 0.7 : t < 0.7 ? 0.05 : clamp((t - 0.7) / 0.25, 0, 1) * (0.92 + 0.08 * Math.sin(RT * 31));
}

// the world is drawn in chalk lines on the dark board, a little quieter than the people: a touch greyer, a touch fainter
const WL = '#d4d0c8',
  COOL = '#b4c4dc'; // cool: where the moon catches an edge
const PL = (pts, p, o) => Pen.line(pts, Object.assign({ col: WL, p, al: 0.85 }, o || {}));
// a few strokes of shading, sketched in: never a fill. lots of board left bare
const shade = (pts, p, o) => {
  o = Object.assign({ gap: 8, w: 1.2, col: WL, al: 0.32 * p, still: true, seed: 3 }, o || {});
  o.gap = Math.max(o.gap, 7);
  Pen.hatch(pts, o);
};
// in 3d: points [x,y,z, ...] put on the pavement's plane. for the bits that run back into the page (side walls, porches, paths)
function P3(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i += 3) {
    const q = proj(pts[i], pts[i + 1], pts[i + 2]);
    out.push(q.x, q.y);
  }
  return out;
}
function inWorld(fn) {
  const c = Pen.c,
    k = Pen.k;
  c.save();
  c.setTransform(Pen.world);
  Pen.k = Pen.k0;
  fn();
  Pen.k = k;
  c.restore();
}
const L3 = (pts, p, o) => PL(P3(pts), p, Object.assign({}, o, { w: ((o && o.w) || 1.1) * dS(pts[2]) }));
const F3 = (pts, col, al) => Pen.fill(P3(pts), col, al);

// a window. lit: warm, someone's home, and some of it spills out. tv: a blue flicker. curtain: one that moves a little
const LIT = '#f2c98c';
function litWindow(x, y, w, h, p, lit, o) {
  const c = Pen.c;
  o = o || {};
  if (lit) {
    Pen.glow(x + w / 2, y + h / 2, w * 1.7, h * 1.6, 0.26 * p * lit, COL.warm);
    c.globalAlpha = 0.7 * p * lit * Pen.fade;
    c.fillStyle = LIT;
    c.fillRect(x, y, w, h);
    c.globalAlpha = 1;
  } else {
    c.globalAlpha = 0.9 * p * Pen.fade;
    c.fillStyle = '#1e1e22';
    c.fillRect(x, y, w, h);
    c.globalAlpha = 1;
    PL([x + w * 0.2, y + h * 0.5, x + w * 0.45, y + h * 0.2], p, { w: 1, col: COOL, al: 0.4, seed: (x | 0) + 9 });
  } // dark glass, the moon in it
  if (lit && y + h > -170) {
    Pen.glow(x + w / 2, 10, w * 1.3, 30, 0.22 * p * lit, COL.warm);
    POOLS.push([x + w / 2, w * 0.9]);
  } // a pool of it on the ground below
  if (o.tv) {
    const f = 0.5 + 0.3 * Math.sin(RT * 7.3) + 0.2 * Math.sin(RT * 17.1 + 1) + (Math.sin(RT * 1.7) > 0.9 ? 0.4 : 0);
    c.globalAlpha = 0.34 * p * f * Pen.fade;
    c.fillStyle = '#8fb0e8';
    c.fillRect(x, y, w, h);
    c.globalAlpha = 1;
    Pen.glow(x + w / 2, y + h / 2, w * 1.2, h * 1.2, 0.14 * f * p, '150,180,240');
  }
  if (o.curtain) {
    const sw = Math.sin(RT * 0.8 + x) * 3 + Math.sin(RT * 2.1) * 1.2;
    for (const [a, b, sd] of [
      [x + 3, x + 14, 9],
      [x + w - 3, x + w - 14, 10]
    ]) {
      const cp = [a, y + 1, b + sw * 0.4, y + 1, b + sw, y + h - 1, a, y + h - 1];
      Pen.fill(cp, '#c98a6a', (lit ? 0.5 : 0.16) * p); // in a dark window you can hardly see it
      PL([b + sw * 0.4, y + 1, b + sw * 0.7, y + h * 0.5, b + sw, y + h - 1], p, { w: 1.6, seed: (x | 0) + sd });
    }
  }
  PL([x, y, x + w, y, x + w, y + h, x, y + h], p, { close: true, w: 2.2, seed: x | 0 });
  PL([x + w / 2, y, x + w / 2, y + h], p, { w: 1.5, seed: (x | 0) + 1 });
  PL([x, y + h * 0.5, x + w, y + h * 0.5], p, { w: 1.2, seed: (x | 0) + 2, al: 0.8 });
  PL([x - 6, y + h + 3, x + w + 6, y + h + 3], p, { w: 2.6, seed: (x | 0) + 3 }); // the sill
}
// flowers under a window: a low bush, a few dots of colour
function bed(x0, x1, p, seed) {
  const r = mulberry(seed),
    pts = [x0, 0];
  for (let x = x0; x <= x1; x += 9) pts.push(x, -12 - r() * 10);
  pts.push(x1, 0);
  PL(pts.slice(2, -2), p, { w: 1.6, seed, j: 1.2, col: '#a8c49a', al: 0.75 });
  for (let i = 0; i < (x1 - x0) / 22; i++)
    PL(Pen.arc(lerp(x0 + 8, x1 - 8, r()), -8, 5, 4, Math.PI * 1.1, Math.PI * 1.9, 5), p, { w: 1, col: '#a8c49a', seed: seed + 20 + i, al: 0.45 });
  for (let i = 0; i < (x1 - x0) / 7; i++) Pen.dot(lerp(x0 + 4, x1 - 4, r()), -6 - r() * 14, 1.8, ['#e8949e', '#ecd27c', '#f0e6d8'][i % 3], p * 0.9);
}
// a house: a box set back from the street. its front is drawn on its own plane, and the side you can see (if any) runs back into the page.
// o: z, d (how deep), peak, chim, door [x, w, h], win [[x, y, w, h, lit, {tv, curtain}]], light (porch light), beds [[x0, x1]], doorCol (its line)
function house(x, w, h, roof, p, o) {
  o = o || {};
  const z = o.z || Z.house,
    d = o.d || Z.deep,
    peak = x + w * (o.peak || 0.5),
    e = 14,
    cc = camC();
  // the side, if it shows: the left one when the house is right of the middle of the screen, and the other way round. in shade
  const sx = x > cc ? x : x + w < cc ? x + w : null;
  if (sx != null)
    inWorld(() => {
      const ex = sx === x ? x - e : x + w + e,
        side = P3([sx, 0, z, sx, 0, z + d, sx, -h, z + d, sx, -h, z]);
      Pen.fill(side, COL.paper, p);
      shade(side, p, { gap: 9, seed: (x | 0) + 23 });
      F3([ex, -h, z, peak, -h - roof, z, peak, -h - roof, z + d, ex, -h, z + d], COL.paper, p);
      L3([sx, 0, z + d, sx, -h, z + d, ex, -h, z + d], p, { w: 2, seed: (x | 0) + 20, al: 0.75 });
      L3([peak, -h - roof, z, peak, -h - roof, z + d], p, { w: 2.2, seed: (x | 0) + 21, al: 0.85 });
      L3([sx, -h, z, sx, -h, z + d], p, { w: 1.6, seed: (x | 0) + 22, al: 0.7 });
    });
  const wall = [x, 0, x, -h, x + w, -h, x + w, 0],
    gable = [x - e, -h, peak, -h - roof, x + w + e, -h];
  Pen.fill(wall, COL.paper, p);
  Pen.fill(gable, COL.paper, p);
  eaves(x, w, h, e, peak, roof, p, x | 0);
  PL([x, -h, x, 0], p, { w: 2.2, seed: (x | 0) + 3, al: 0.9 });
  PL([x + w, -h, x + w, 0], p, { w: 2.2, seed: (x | 0) + 4, al: 0.9 });
  PL([x - 4, 0, x + w + 4, 0], p, { w: 2, seed: (x | 0) + 7, al: 0.8 });
  if (o.chim) {
    const cx = peak + w * 0.22,
      ch = [cx, -h - roof * 0.5, cx, -h - roof - 22, cx + 24, -h - roof - 22, cx + 24, -h - roof * 0.28];
    Pen.fill(ch, COL.paper, p);
    PL(ch, p, { w: 2, seed: (x | 0) + 5 });
  }
  for (const b of o.beds || []) bed(x + b[0], x + b[1], p, (x | 0) + b[0]);
  for (const wd of o.win || []) litWindow(x + wd[0], wd[1], wd[2], wd[3], p, wd[4], wd[5]);
  if (o.door) {
    const dx = x + o.door[0],
      dw = o.door[1],
      dh = o.door[2],
      dp = [dx, -24, dx, -24 - dh, dx + dw, -24 - dh, dx + dw, -24];
    const op = o.open || 0;
    if (op > 0) {
      // open: the hall light behind it, spilling out, and the door swung in on its hinges
      Pen.glow(dx + dw / 2, -24 - dh * 0.5, dw * 1.6, dh * 0.8, 0.3 * p * Math.min(1, op * 3), COL.warm);
      Pen.fill(dp, LIT, 0.75 * p * Math.min(1, op * 3));
      Pen.glow(dx + dw / 2, -20, dw * 1.4, 16, 0.3 * p * Math.min(1, op * 3), COL.warm);
      const pw = dw * (1 - 0.82 * op),
        pn = [dx, -24, dx, -24 - dh, dx + pw, -24 - dh - 3 * op, dx + pw, -24 + 3 * op];
      Pen.fill(pn, '#202024', p);
      PL(pn, p, { close: true, w: 1.8, col: o.doorCol || WL, seed: (x | 0) + 16 });
      PL(dp, p, { close: true, w: 2.2, col: o.doorCol || WL, seed: (x | 0) + 6 });
    } else {
      Pen.fill(dp, '#202024', p);
      PL(dp, p, { close: true, w: 2.2, col: o.doorCol || WL, seed: (x | 0) + 6 });
      Pen.dot(dx + dw - 9, -24 - dh * 0.45, 2.4, '#e8d2a0', p);
    }
    if (o.bell) {
      Pen.glow(dx + dw + 13, -24 - dh * 0.55, 10, 10, 0.4 * p, COL.warm);
      PL(
        [dx + dw + 10, -24 - dh * 0.55 - 5, dx + dw + 16, -24 - dh * 0.55 - 5, dx + dw + 16, -24 - dh * 0.55 + 5, dx + dw + 10, -24 - dh * 0.55 + 5],
        p,
        {
          close: true,
          w: 1.3,
          seed: (x | 0) + 8
        }
      );
      Pen.dot(dx + dw + 13, -24 - dh * 0.55, 1.6, '#fbe4b4', p);
    } // the doorbell: a little lit button
  }
  if (o.light) porchLight(x + o.light, -24 - 160, p, x | 0);
}
// the roofline, and the shading under the eaves and down the ridge's shadow side: a few strokes, sketched. the moon catches the right-hand slope
function eaves(x, w, h, e, peak, roof, p, seed) {
  shade([x, -h, x + w * 0.35, -h, x + w * 0.3, -h + 12, x, -h + 12], p, { gap: 7, seed: seed + 30, al: 0.3 * p }); // the shadow side, away from the moon
  shade([peak, -h - roof + 8, peak + (x + w + e - peak) * 0.45, -h - roof * 0.55, peak, -h - roof * 0.55], p, {
    gap: 6,
    seed: seed + 31,
    slant: -0.5
  });
  PL([x - e, -h + 1, peak, -h - roof, x + w + e, -h + 1], p, { w: 2.8, seed, j: 0.8, al: 0.95 });
  PL([peak + 4, -h - roof + 5, lerp(peak, x + w + e, 0.7), lerp(-h - roof, -h, 0.7) + 3], p, { w: 1.3, col: COOL, seed: seed + 32, al: 0.45 });
}
// the warm pools on the ground this frame (x, radius on the pavement's plane, roughly): the grass in them shows up warmer
const POOLS = [];
function poolAt(x) {
  let w = 0;
  for (const q of POOLS) w = Math.max(w, 1 - Math.abs(x - q[0]) / q[1]);
  return w;
}
// a porch light, its pool of light, and the moths that live in it
function porchLight(x, y, p, seed) {
  Pen.glow(x, y, 70, 60, 0.5 * p, COL.warm);
  Pen.glow(x - 20, -14, 90, 26, 0.24 * p, COL.warm);
  POOLS.push([x - 20, 90]);
  Pen.shape(Pen.oval(x, y, 5.5, 7.5, 8, seed + 40, 0.1), {
    kind: 'pencil',
    w: 1.6,
    seed: seed + 41,
    p,
    fill: '#fbe4b4',
    fal: p
  });
  for (let i = 0; i < 3; i++) {
    const t = RT * (2.2 + i * 0.7) + i * 2.1 + seed,
      r = 12 + i * 5;
    Pen.dot(x + Math.cos(t) * r + Math.sin(t * 2.7) * 3, y + Math.sin(t * 1.3) * r * 0.6, 1.4, '#f0eadc', p * 0.9);
  }
}
// the porch, in front of the wall: a floor slab, two solid steps, posts, a little roof. x0..x1 on the house's plane
function porch(x0, x1, p, seed, o) {
  o = o || {};
  const z = Z.house,
    zf = Z.porch,
    ph = -24,
    top = o.top || -196,
    s0 = o.steps[0],
    s1 = o.steps[1];
  inWorld(() => {
    const under = P3([x0 - 6, top, z, x1 + 6, top, z, x1 + 6, top, zf - 6, x0 - 6, top, zf - 6]);
    Pen.fill(under, COL.paper, p);
    if (!o.dark) Pen.glow(...P3([(x0 + x1) / 2, top + 8, zf + 10]), 60, 14, 0.2 * p, COL.warm); // under its roof, lit
    const floor = P3([x0, ph, z, x1, ph, z, x1, ph, zf, x0, ph, zf]),
      face = P3([x0, 0, zf, x1, 0, zf, x1, ph, zf, x0, ph, zf]);
    Pen.fill(floor, COL.paper, p);
    Pen.fill(face, COL.paper, p);
    shade(face, p, { gap: 7, seed: seed + 40, slant: 0.6 });
    L3([x0, ph, zf, x1, ph, zf], p, { w: 2.6, seed });
    L3([x0, 0, zf, x0, ph, zf, x0, ph, z], p, { w: 1.8, seed: seed + 1, al: 0.85 });
    L3([x1, 0, zf, x1, ph, zf, x1, ph, z], p, { w: 1.8, seed: seed + 2, al: 0.85 });
    // two steps down to the path
    const t1 = P3([s0, -12, zf, s1, -12, zf, s1, -12, zf - 9, s0, -12, zf - 9]),
      r1 = P3([s0, 0, zf - 9, s1, 0, zf - 9, s1, -12, zf - 9, s0, -12, zf - 9]),
      t2 = P3([s0, 0, zf - 9, s1, 0, zf - 9, s1, 0, zf - 18, s0, 0, zf - 18]);
    Pen.fill(t1, COL.paper, p);
    Pen.fill(r1, COL.paper, p);
    Pen.fill(t2, COL.paper, p);
    shade(r1, p, { gap: 5, seed: seed + 41 });
    L3([s0, -12, zf - 9, s1, -12, zf - 9], p, { w: 2.4, seed: seed + 3 });
    L3([s0, 0, zf - 18, s1, 0, zf - 18], p, { w: 2, seed: seed + 4 });
    L3([s0, ph, zf, s0, -12, zf, s0, -12, zf - 9, s0, 0, zf - 9, s0, 0, zf - 18], p, { w: 1.6, seed: seed + 5 });
    L3([s1, ph, zf, s1, -12, zf, s1, -12, zf - 9, s1, 0, zf - 9, s1, 0, zf - 18], p, { w: 1.6, seed: seed + 6 });
    // the railing, both sides of the steps
    if (o.rail !== false)
      for (const [a, b] of [
        [x0 + 4, s0 - 4],
        [s1 + 4, x1 - 4]
      ])
        if (b - a > 10) {
          L3([a, ph - 40, zf + 2, b, ph - 40, zf + 2], p, { w: 2.2, seed: seed + 7 + (a % 5) });
          for (let x = a + 12; x < b - 4; x += 14) L3([x, ph, zf + 2, x, ph - 40, zf + 2], p, { w: 1.3, seed: seed + (x % 13), al: 0.85 });
        }
    // posts and the roof
    for (const x of [x0 + 4, x1 - 4]) {
      const q = P3([x - 3, ph, zf, x + 3, ph, zf, x + 3, top, zf, x - 3, top, zf]);
      Pen.fill(q, COL.paper, p);
      L3([x - 3, ph, zf, x - 3, top, zf], p, { w: 1.8, seed: seed + 9 + (x % 7) });
      L3([x + 3, ph, zf, x + 3, top, zf], p, { w: 1.4, seed: seed + 10 + (x % 7), al: 0.8 });
    }
    const rf = P3([x0 - 8, top, zf - 6, x1 + 8, top, zf - 6, x1 + 2, top - 16, z - 4, x0 - 2, top - 16, z - 4]);
    Pen.fill(rf, COL.paper, p);
    shade(rf, p, { gap: 6, seed: seed + 42, slant: -0.4 });
    L3([x0 - 8, top, zf - 6, x1 + 8, top, zf - 6, x1 + 2, top - 16, z - 4, x0 - 2, top - 16, z - 4, x0 - 8, top, zf - 6], p, {
      w: 2.2,
      seed: seed + 11
    });
    if (o.mat) F3([s0 + 6, ph, z - 2, s1 - 6, ph, z - 2, s1 - 6, ph, z - 12, s0 + 6, ph, z - 12], '#6a5038', p * 0.9); // a doormat
  });
}
// a lawn: from the house to the pavement, x0..x1. no colour on it: the board, its edges, and grass drawn in clumps (tufts), more of it near you
function lawn(x0, x1, p, seed) {
  PL(P3([x0, 0, Z.house, x0, 0, Z.edge]), p, { w: 1.4, seed, al: 0.55 });
  PL(P3([x1, 0, Z.house, x1, 0, Z.edge]), p, { w: 1.4, seed: seed + 1, al: 0.55 });
  PL(P3([x0, 0, Z.edge + 2, x1, 0, Z.edge + 2]), p, { w: 1.8, seed: seed + 2, col: '#9ab88a', al: 0.6 });
  tufts(x0 + 6, x1 - 6, Z.edge + 4, Z.house - 20, Math.round((x1 - x0) / 4.5), seed + 50, p);
}
// grass: a few tufts, never a carpet. they stir. flat: drawn on the ground at their own depth
function tufts(x0, x1, z0, z1, n, seed, p, y, hm) {
  const r = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()),
      z = lerp(z0, z1, Math.pow(r(), 1.8)),
      q = proj(x, y || 0, z),
      s = q.s,
      wn = windX(),
      sw = (Math.sin(RT * 1.3 + x * 0.05 + z * 0.02) * 1.6 + wn * (7 + Math.sin(RT * 21 + x) * 2)) * s,
      h = (5 + r() * 5) * (hm || 1) * s * (1 - Math.abs(wn) * 0.5),
      m = 2 + ((r() * 3) | 0); // the wind lays it flat
    const warm = poolAt(x) * clamp(1.3 - z / 200, 0, 1),
      B = TUFT[(warm > 0.25 ? 2 : 0) + (z < 90 ? 1 : 0)];
    for (let k = 0; k < m; k++) {
      const o = k - (m - 1) / 2;
      B.push(q.x + o * 2.4 * s, q.y, q.x + o * 3.6 * s + sw * 0.8, q.y - h * (1 - Math.abs(o) * 0.2), 1.7 * s);
    }
  }
  // all the blades at once, a sliver each, in chalk: four batches (far/near, in the light or not). hundreds of them, so no Pen.line here
  const c = Pen.c;
  for (let i = 0; i < 4; i++) {
    const B = TUFT[i];
    if (!B.length) continue;
    c.globalAlpha = (i & 1 ? 0.85 : 0.55) * (i & 2 ? 1 : 0.9) * p * Pen.fade;
    c.fillStyle = Pen.pat(i & 2 ? '#e8d6a0' : '#a8c49a', 'chalk');
    c.beginPath();
    for (let j = 0; j < B.length; j += 5) {
      const w = B[j + 4] / 2;
      c.moveTo(B[j] - w, B[j + 1]);
      c.lineTo(B[j + 2], B[j + 3]);
      c.lineTo(B[j] + w, B[j + 1]);
    }
    c.fill();
    B.length = 0;
  }
  c.globalAlpha = 1;
}
const TUFT = [[], [], [], []];
// a path or a driveway: from (a0..a1 at za) to (b0..b1 at zb), lying on the ground. slabs: lines across it
function groundStrip(a0, a1, za, b0, b1, zb, p, seed, slabs) {
  const pts = P3([a0, 0, za, a1, 0, za, b1, 0, zb, b0, 0, zb]);
  Pen.fill(pts, COL.paper, p);
  PL(P3([a0, 0, za, b0, 0, zb]), p, { w: 1.8, seed, al: 0.85 });
  PL(P3([a1, 0, za, b1, 0, zb]), p, { w: 1.8, seed: seed + 1, al: 0.85 });
  for (let i = 1; i < (slabs || 0); i++) {
    const t = i / slabs,
      z = lerp(za, zb, t);
    PL(P3([lerp(a0, b0, t), 0, z, lerp(a1, b1, t), 0, z]), p, { w: 1.3 * dS(z), seed: seed + 2 + i, al: 0.6 });
  }
}
function tree(x, h, r, p, seed) {
  PL([x - 4, 0, x - 3, -h + r * 0.6], p, { w: 1.6, seed });
  PL([x + 5, 0, x + 3, -h + r * 0.6], p, { w: 1.6, seed: seed + 1 });
  const sw = Math.sin(RT * 0.7 + seed) * 1.5,
    cp = Pen.oval(x + sw, -h, r, r * 0.86, 22, seed + 2, 0.1);
  Pen.fill(cp, COL.paper, p);
  PL(cp, p, { close: true, w: 2, seed: seed + 3, j: 1.3 });
  PL(Pen.arc(x + sw, -h, r * 0.94, r * 0.8, -1.2, 0.1, 6), p, { w: 1.3, col: COOL, seed: seed + 4, al: 0.45 });
  for (let i = 0; i < 7; i++) {
    const g = i * 1.7 + seed,
      cx = x + sw + Math.cos(g) * r * 0.42,
      cy = -h + Math.sin(g) * r * 0.36;
    PL(Pen.arc(cx, cy, r * 0.26, r * 0.2, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1.2, seed: seed + 10 + i, al: 0.5 });
  }
}
function fence(x0, x1, p, seed) {
  for (let x = x0, i = 0; x <= x1; x += 15, i++) PL([x, 0, x, -30, x + 3.5, -35, x + 7, -30, x + 7, 0], p, { w: 1.3, seed: seed + i, al: 0.8 });
  PL([x0 - 4, -12, x1 + 11, -12], p, { w: 1.2, seed: seed + 98, al: 0.8 });
  PL([x0 - 4, -24, x1 + 11, -24], p, { w: 1.2, seed: seed + 99, al: 0.8 });
}
function hedge(x0, x1, p, seed) {
  const pts = [x0, 0];
  const r = mulberry(seed);
  for (let x = x0; x <= x1; x += 12) pts.push(x, -30 - r() * 8);
  pts.push(x1, 0);
  PL(pts.slice(2, -2), p, { w: 1.8, seed, j: 1.4, col: '#a8c49a', al: 0.7 });
  PL([x0, 0, x1, 0], p, { w: 1.2, seed: seed + 9, col: '#a8c49a', al: 0.4 });
  for (let i = 0; i < (x1 - x0) / 14; i++)
    PL(Pen.arc(lerp(x0 + 6, x1 - 6, (i + 0.5) / ((x1 - x0) / 14)), -14 - (i % 2) * 8, 6, 4, Math.PI * 1.1, Math.PI * 1.9, 5), p, {
      w: 1,
      col: '#a8c49a',
      seed: seed + i,
      al: 0.45
    });
}
// how much a street lamp is lighting someone at x (0..1)
const LAMPS = () => [
  [-1890, 1],
  [-1176, 1],
  [-566, 1],
  [X.lamp1, lampOn()],
  [X.lamp2, 1],
  [X.klamp, 1],
  [2250, 1],
  [2490, 1],
  [2980, 1],
  [3620, 1]
];
function lampNear(x) {
  let w = 0;
  for (const [lx, on] of LAMPS()) w = Math.max(w, on * clamp(1 - Math.abs(x - lx - 24) / 110, 0, 1));
  return w;
}
// a street lamp, on the kerb. on: 0 (off) .. 1
function lamp(x, p, on) {
  const c = Pen.c;
  c.save();
  c.translate(x, 0);
  c.rotate(G.lsw ? G.lsw.a : 0);
  c.translate(-x, 0);
  PL([x, 0, x, -160, x + 6, -172, x + 24, -175], p, { w: 2.2, seed: x | 0 });
  const a = on * clamp((p - 0.8) * 5, 0, 1);
  if (a > 0) {
    c.save();
    const g = c.createLinearGradient(0, -170, 0, 6);
    g.addColorStop(0, `rgba(${COL.warm},${0.2 * a})`);
    g.addColorStop(1, `rgba(${COL.warm},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x + 18, -172);
    c.lineTo(x + 30, -172);
    c.lineTo(x + 86, 4);
    c.lineTo(x - 36, 4);
    c.closePath();
    c.fill();
    c.restore();
    Pen.glow(x + 24, -170, 32, 32, 0.45 * a, COL.warm);
    Pen.glow(x + 24, 3, 90, 16, 0.34 * a, COL.warm);
  }
  Pen.shape([x + 16, -177, x + 33, -177, x + 31, -170, x + 18, -170], {
    kind: 'pencil',
    w: 1.5,
    seed: (x | 0) + 2,
    p,
    fill: '#f3d9a8',
    fal: a * 0.9
  });
  c.restore();
}
// silly things in yards
function flamingo(x, p) {
  const b = Math.sin(RT * 0.9) * 0.04;
  PL([x, 0, x + 1, -24], p, { w: 1.2, seed: 41 });
  PL([x + 1, -24, x - 2, -30], p, { w: 1.2, seed: 42 });
  const bd = Pen.oval(x + 2, -34, 9, 5, 9, 43, 0.1);
  Pen.shape(bd, { kind: 'pencil', w: 1.3, seed: 44, p, fill: '#d98a9a', fal: 0.5 * p });
  PL([x + 9, -36, x + 12 + b * 40, -48, x + 10, -56, x + 15, -57], p, { w: 1.4, col: '#d98a9a', seed: 45 });
}
function gnome(x, p) {
  const nod = Math.sin(RT * 0.5) > 0.97 ? 0.15 : 0;
  const c = Pen.c;
  c.save();
  c.translate(x, 0);
  Pen.shape([-6, 0, -7, -12, 7, -12, 6, 0], { kind: 'pencil', w: 1.2, seed: 51, p, fill: '#3a4a6a', fal: 0.6 * p });
  c.rotate(nod);
  Pen.shape(Pen.oval(0, -16, 5, 4.5, 8, 52, 0.1), { kind: 'pencil', w: 1.1, seed: 53, p, fill: '#d8c0a8', fal: 0.5 * p });
  PL([-4, -14, 0, -10, 4, -14], p, { w: 1.6, seed: 54, al: 0.8 });
  Pen.shape([-6, -19, 0, -34, 6, -19], { kind: 'pencil', w: 1.2, seed: 55, p, fill: COL.dad, fal: 0.7 * p });
  c.restore();
} // he nods off, now and then
// the sprinkler at number 9: it ticks across the lawn and out over the pavement, then whips back (G.spr: th, the way it points; SPR).
// the water lands R from it. sprAt: where it lands now, on the ground [x, z]
const SPR = { x: 664, z: 110, R: 128, th0: -0.95, th1: 0.95 };
const sprAt = th => [SPR.x + SPR.R * Math.sin(th), SPR.z - SPR.R * Math.cos(th)];
function sprinkler(p) {
  const S = G.spr,
    x = SPR.x;
  PL([x - 5, 0, x, -7, x + 5, 0], p, { w: 1.4, seed: 61 });
  PL([x, -7, x, -11], p, { w: 1.6, seed: 62 });
  const fl = S.flick > 0 ? S.flick : 0; // the arm that knocks it round, flicking back each tick
  PL([x, -11, x + Math.sin(S.th) * 7, -13 - fl * 4], p, { w: 1.2, seed: 63, al: 0.8 });
}
// the water: a stream of drops up and over, out to where it lands, and the splash there. across depths, so on the pavement's plane
function spray(p) {
  const S = G.spr;
  inWorld(() => {
    const [lx, lz] = sprAt(S.th),
      a = [SPR.x, -11, SPR.z],
      pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12,
        q = proj(lerp(a[0], lx, t), lerp(a[1], 0, t) - 46 * 4 * t * (1 - t), lerp(a[2], lz, t));
      pts.push(q.x, q.y);
    }
    Pen.line(pts, { w: 1.2 * dS(lz), col: COOL, seed: 64, j: 0.6, al: 0.35 * p });
    for (let i = 0; i < 14; i++) {
      const t = (i / 14 + RT * 1.7) % 1,
        q = proj(lerp(a[0], lx, t), lerp(a[1], 0, t) - 46 * 4 * t * (1 - t), lerp(a[2], lz, t));
      Pen.dot(q.x, q.y, 1.2 * q.s, '#cfd8e8', p * 0.85);
    }
    for (let i = 0; i < 6; i++) {
      const t = (RT * 2.3 + i / 6) % 1,
        q = proj(lx + Math.cos(i * 2.1) * 9 * t, -8 * Math.sin(t * Math.PI), lz + Math.sin(i * 2.1) * 6 * t);
      Pen.dot(q.x, q.y, 1.1 * q.s, '#cfd8e8', p * (1 - t) * 0.8);
    }
  });
}
// the ball on jess's lawn. it's been there since june
function lawnBall(p) {
  const x = 1490,
    r = 7,
    c = Pen.c;
  PL([x - r - 1, 0.5, x + r + 2, 0.8], p, { w: 1, seed: 70, al: 0.35 });
  c.save();
  c.translate(x, -r);
  c.rotate(0.4);
  Pen.shape(Pen.oval(0, 0, r, r, 12, 71, 0.05), { kind: 'pencil', w: 1.3, seed: 72, p, fill: '#2a3a55', fal: 0.7 * p });
  PL([-4, -3, 3, 4], p, { w: 1, col: COL.blue, seed: 73 });
  PL([2, -6, -1, 1], p, { w: 1, col: COL.blue, seed: 74 });
  c.restore();
}
// ---------- the walk's animals: a dog behind its fence (number 5), a cat on a wall (number 6) ----------
// the dog (G.dog): x along its fence, f, run (0 still .. 1 trotting), ph (its trot), wag, sit (0..1), sniff (0..1), lie (0..1), bark (when it last woofed)
const DOG = { x0: -1680, x1: -1272, z: 44, s: 1.4 }; // s: how big it is against how it's drawn
function drawDog(p) {
  const D = G.dog,
    c = Pen.c,
    sd = 1700;
  c.save();
  c.translate(D.x, 0);
  c.scale(D.f * DOG.s, DOG.s);
  const run = D.run,
    sit = D.sit,
    lie = D.lie,
    bob = -run * Math.abs(Math.sin(D.ph)) * 2.4,
    down = lie * 9,
    rx = lerp(-13, -9, sit),
    ry = lerp(-19, -8, sit) + down,
    fx = 12,
    fy = lerp(-21, -27, sit) + bob + down,
    L = (pts, w, s, o) => Pen.line(pts, Object.assign({ w, seed: sd + s, j: 0.45, p }, o || {}));
  // the legs: trotting in diagonal pairs. sat: the back ones folded under. lying: tucked
  const leg = (hx, hy, ph, s, back) => {
    const sw = Math.sin(D.ph + ph) * 6 * run,
      up = Math.max(0, Math.cos(D.ph + ph)) * 4 * run;
    if (back && sit > 0.3) return L([hx, hy, hx - 4, -4, hx + 7, 0], 2.6, s);
    if (lie > 0.3) return L([hx, hy, hx + 8, -1], 2.6, s);
    L([hx, hy, hx + sw * 0.5 + 1, (hy - up) / 2, hx + sw, -up], 2.6, s);
  };
  leg(fx - 3, fy + 4, Math.PI, 1);
  leg(rx + 3, ry + 4, 0, 2, true);
  // the tail: up, and going
  const wg = Math.sin(RT * 15) * D.wag;
  L([rx - 1, ry - 3, rx - 6 + wg * 3, ry - 9, rx - 9 + wg * 7, ry - 15 + Math.abs(wg) * 2], 2.4, 3);
  const body = Pen.oval((rx + fx) / 2, (ry + fy) / 2, (fx - rx) / 2 + 6, 7.5, 12, sd + 4, 0.12);
  {
    // tilted along the back, from the rump to the shoulders
    const cx = (rx + fx) / 2,
      cy = (ry + fy) / 2,
      an = Math.atan2(fy - ry, fx - rx),
      cs = Math.cos(an),
      sn = Math.sin(an);
    for (let k = 0; k < body.length; k += 2) {
      const dx = body[k] - cx,
        dy = body[k + 1] - cy;
      body[k] = cx + dx * cs - dy * sn;
      body[k + 1] = cy + dx * sn + dy * cs;
    }
  }
  Pen.shape(body, { w: 2.2, seed: sd + 4, p, j: 0.5 });
  for (let i = 0; i < 4; i++) L([rx + 2 + i * 5, (ry + fy) / 2 - 5, rx + 4 + i * 5, (ry + fy) / 2 - 8], 1, 10 + i, { al: 0.6 }); // scruffy
  leg(fx + 1, fy + 4, 0, 5);
  leg(rx + 6, ry + 4, Math.PI, 6, true);
  // the neck, and the head: up and forward, and down to sniff. ears up
  const hx = fx + 7 + D.sniff * 6,
    hy = fy - 13 + D.sniff * 11 + lie * 4,
    ear = Math.sin(D.ph) * run * 1.5;
  Pen.shape(tube([fx - 2, fy - 2, hx - 2, hy + 2], [10, 8]), { w: 2, seed: sd + 6, p, j: 0.4 });
  Pen.shape([hx - 5, hy - 4, hx - 6 + ear, hy - 14, hx - 1, hy - 6], { w: 1.8, seed: sd + 11, p }); // the ears: up
  Pen.shape([hx - 1, hy - 5, hx + 1 + ear, hy - 13, hx + 3, hy - 5], { w: 1.6, seed: sd + 12, p });
  Pen.shape(Pen.oval(hx, hy, 7, 6, 10, sd + 7, 0.1), { w: 2.2, seed: sd + 8, p });
  Pen.shape([hx + 4, hy - 2, hx + 14, hy + 0.5, hx + 13.5, hy + 5, hx + 4, hy + 5], { w: 2, seed: sd + 9, p }); // the snout
  Pen.dot(hx + 13.5, hy + 0.5, 1.8, COL.chalk, p);
  Pen.dot(hx + 2.5, hy - 2, 1.2, COL.chalk, p);
  if (RT - D.bark < 0.35) L([hx + 5, hy + 5, hx + 12, hy + 9], 1.4, 13); // mouth open
  c.restore();
}
// the cat (G.cat): x along the top of the wall, f, walk (0..1), ph, sit (0..1), look (1: at cleo, -1: away), tail
const WALL = { x0: -946, x1: -648, z: 26, h: 30 };
function drawCat(p) {
  const C = G.cat,
    c = Pen.c,
    sd = 1800,
    L = (pts, w, s, o) => Pen.line(pts, Object.assign({ w, seed: sd + s, j: 0.35, p }, o || {}));
  c.save();
  c.translate(C.x, -WALL.h);
  c.scale(C.f, 1);
  const lk = C.look,
    wt = Math.sin(RT * 1.3) * 0.5;
  if (C.sit > 0.5) {
    // sat: a pear with a head on it, the tail round its feet
    L([-6, -1, -11, -2 + wt, -12, -8 + wt * 2, -9, -12], 2, 1);
    Pen.shape(Pen.oval(0, -8, 6.5, 8.5, 10, sd + 2, 0.12), { w: 2, seed: sd + 3, p });
  } else {
    const sw = Math.sin(C.ph) * 4 * C.walk,
      bb = -Math.abs(Math.cos(C.ph)) * 0.8 * C.walk;
    L([-8, -9 + bb, -13, -16, -11 + wt * 2, -24, -7 + wt * 2, -26], 2, 4); // the tail, up
    for (const [hx, o, s] of [
      [6, 0, 5],
      [-6, Math.PI, 6]
    ])
      L([hx, -7 + bb, hx + Math.sin(C.ph + o) * 3 * C.walk, -0.5 - Math.max(0, Math.cos(C.ph + o)) * 2 * C.walk], 1.8, s);
    Pen.shape(tube([-9, -9 + bb, 0, -10 + bb, 8, -10 + bb], [8, 9, 8]), { w: 2, seed: sd + 7, p });
    for (const [hx, o, s] of [
      [7, Math.PI, 8],
      [-5, 0, 9]
    ])
      L([hx, -7 + bb, hx + Math.sin(C.ph + o) * 3 * C.walk + sw * 0, -0.5 - Math.max(0, Math.cos(C.ph + o)) * 2 * C.walk], 1.8, s);
  }
  // the head: turned to her, or away. ears always
  const hx = C.sit > 0.5 ? 1 : 10,
    hy = C.sit > 0.5 ? -19 : -14,
    tx = lk * 1.5;
  Pen.shape(Pen.oval(hx + tx, hy, 4.8, 4.2, 9, sd + 10, 0.1), { w: 1.9, seed: sd + 11, p });
  Pen.shape([hx - 3.5 + tx, hy - 2.5, hx - 3 + tx, hy - 8, hx - 0.5 + tx, hy - 4], { w: 1.5, seed: sd + 12, p });
  Pen.shape([hx + 1 + tx, hy - 4, hx + 3 + tx, hy - 8.5, hx + 4 + tx, hy - 2.5], { w: 1.5, seed: sd + 13, p });
  if (lk > -0.3) {
    // eyes: two gold glints, the way a cat's catch the light
    const ex = hx + tx + lk * 1.2,
      bl = Math.sin(RT * 0.7 + 1) > 0.985 ? 0.2 : 1;
    Pen.glow(ex, hy, 6, 4, 0.25 * p * bl, COL.warm);
    Pen.dot(ex - 1.8, hy - 0.3, 0.9 * bl + 0.2, COL.gold, p);
    Pen.dot(ex + 1.8, hy - 0.3, 0.9 * bl + 0.2, COL.gold, p);
  }
  c.restore();
}
// a low brick wall along the pavement: a coping on top, a few bricks sketched in
function brickWall(x0, x1, p, seed) {
  const h = WALL.h,
    face = [x0, 0, x0, -h, x1, -h, x1, 0];
  Pen.fill(face, COL.paper, p);
  PL([x0 - 3, -h, x1 + 3, -h], p, { w: 2.4, seed });
  PL([x0 - 3, -h + 4, x1 + 3, -h + 4], p, { w: 1.2, seed: seed + 1, al: 0.6 });
  PL([x0, -h + 4, x0, 0], p, { w: 1.6, seed: seed + 2 });
  PL([x1, -h + 4, x1, 0], p, { w: 1.6, seed: seed + 3 });
  const r = mulberry(seed);
  for (let i = 0; i < (x1 - x0) / 34; i++) {
    const x = lerp(x0 + 8, x1 - 20, r()),
      y = -6 - ((r() * 3) | 0) * 7;
    PL([x, y, x + 13, y, x + 13, y - 6], p, { w: 1, seed: seed + 10 + i, al: 0.4 });
  }
}
// a kennel at the back of number 5's yard
function kennel(x, p) {
  const sh = [x - 16, 0, x - 16, -22, x, -34, x + 16, -22, x + 16, 0];
  Pen.fill(sh, COL.paper, p);
  PL(sh, p, { w: 1.8, seed: 1750 });
  Pen.fill(Pen.arc(x, -2, 7, 12, Math.PI, TAU, 8), '#151517', p);
  PL(Pen.arc(x, 0, 7, 12, Math.PI, TAU, 8), p, { w: 1.4, seed: 1751 });
}
// a for sale board on a post, at number 7. nobody in
function saleBoard(x, p) {
  PL([x, 0, x + 1, -62], p, { w: 2.2, seed: 1770 });
  const b = [x - 22, -62, x + 24, -62, x + 24, -36, x - 22, -36];
  Pen.fill(b, COL.paper, p);
  PL(b, p, { close: true, w: 1.8, seed: 1771 });
  Hand.write(Pen.c, 'for sale', x + 1, -45, 11, null, { align: 'center', kind: 'pencil', al: 0.75 * p * Pen.fade });
}
// ---------- the one car, once: a big old saloon rolling by on the road, headlights on, a radio going (G.car) ----------
const CAR = { z: -62 };
function drawCar(p) {
  const A = G.car;
  if (!A || A.gone) return;
  const x = A.x,
    c = Pen.c,
    sd = 1900,
    rk = Math.sin(RT * 9) * 0.4; // it rocks on its springs
  // the headlights, out ahead along the road, and the wash of them on whatever's in front
  c.save();
  const g = c.createLinearGradient(x - 96, 0, x - 460, 0);
  g.addColorStop(0, `rgba(${COL.warm},0.16)`);
  g.addColorStop(1, `rgba(${COL.warm},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - 94, -30);
  c.lineTo(x - 460, -64);
  c.lineTo(x - 460, 12);
  c.lineTo(x - 94, -18);
  c.closePath();
  c.fill();
  c.restore();
  Pen.glow(x - 230, -90, 240, 170, 0.1, COL.warm);
  const body = [x - 96, -12, x - 98, -30, x - 92, -36, x - 60, -38, x - 42, -60, x + 30, -61, x + 52, -40, x + 92, -38, x + 97, -30, x + 96, -12];
  Pen.fill(
    body.map((v, i) => (i % 2 ? v + rk : v)),
    COL.paper,
    p
  );
  PL(
    body.map((v, i) => (i % 2 ? v + rk : v)),
    p,
    { close: true, w: 2.6, seed: sd, j: 0.6 }
  );
  PL([x - 38, -56 + rk, x - 8, -57 + rk, x - 8, -41 + rk, x - 52, -40 + rk], p, { close: true, w: 1.5, seed: sd + 1, al: 0.8 }); // the windows
  PL([x - 2, -57 + rk, x + 26, -57 + rk, x + 44, -41 + rk, x - 2, -41 + rk], p, { close: true, w: 1.5, seed: sd + 2, al: 0.8 });
  Pen.fill(Pen.oval(x - 22, -47 + rk, 5, 6, 8, sd + 3, 0.1), '#151517', p); // somebody driving
  PL([x - 92, -24 + rk, x + 94, -24 + rk], p, { w: 1.2, seed: sd + 4, al: 0.6 }); // the trim along the side
  PL([x - 4, -38 + rk, x - 4, -14 + rk], p, { w: 1.2, seed: sd + 5, al: 0.6 }); // the doors
  PL([x - 86, -14 + rk, x + 86, -14 + rk], p, { w: 1, seed: sd + 6, al: 0.4 });
  Pen.glow(x - 94, -27, 16, 10, 0.6, COL.warm);
  Pen.shape([x - 98, -31 + rk, x - 90, -31 + rk, x - 90, -23 + rk, x - 98, -23 + rk], {
    kind: 'pencil',
    w: 1.4,
    seed: sd + 7,
    p,
    fill: '#fbe4b4',
    fal: p
  });
  PL([x + 92, -32 + rk, x + 96, -32 + rk, x + 96, -24 + rk], p, { w: 1.4, seed: sd + 8, al: 0.7 });
  for (const wx of [x - 62, x + 60]) {
    chalkWheel(wx, -12, 12, p, sd + 10 + (wx > x ? 5 : 0));
    PL([wx + Math.cos(A.x * 0.08) * 8, -12 + Math.sin(A.x * 0.08) * 8, wx - Math.cos(A.x * 0.08) * 8, -12 - Math.sin(A.x * 0.08) * 8], p, {
      w: 1,
      seed: sd + 20,
      al: 0.5
    }); // the wheels turning
  }
}

function buildWorld() {
  ITEMS.length = 0;
  item(-1e5, 1e5, p => drawCar(p), 0.01, 'car', CAR.z).r = 1;
  // the pavement: a back edge, slabs, and the kerb in front
  item(-2700, X.edge, p => drawPavement(p), 0.9, null, 0, true);
  // number 3, before cleo's. somebody's up late upstairs
  item(
    -2600,
    -2190,
    p => {
      lawn(-2600, -2186, p, 3030);
      groundStrip(-2414, -2376, Z.steps, -2414, -2376, Z.edge, p, 3031, 6);
      tufts(-2590, -2196, Z.edge, 210, 16, 3033, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -2600,
    -2190,
    p =>
      house(-2570, 300, 220, 110, p, {
        door: [150, 52, 140],
        win: [
          [30, -150, 90, 70, 0],
          [30, -210, 70, 56, 1, { curtain: 1 }],
          [200, -210, 70, 56, 0]
        ],
        chim: 1,
        peak: 0.42
      }),
    1.1,
    null,
    Z.house
  );
  item(-2600, -2190, p => porch(-2440, -2340, p, 3035, { steps: [-2418, -2372], rail: false }), 1, null, Z.porch);
  item(-2600, -2400, p => hedge(-2596, -2424, p, 3036), 0.9, null, Z.fence);
  // number 4: cleo's. somebody left the kitchen light on. her mum's in there somewhere (G.door4: how open the front door is)
  item(
    -2180,
    -1860,
    p => {
      lawn(-2172, -1864, p, 30);
      groundStrip(-2056, -2016, Z.steps, -2056, -2016, Z.edge, p, 31, 6);
      tufts(-2160, -1870, Z.edge, 200, 14, 33, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -2180,
    -1860,
    p =>
      house(X.cleo, 270, 230, 120, p, {
        door: [80, 52, 140],
        open: G.door4,
        win: [
          [160, -150, 70, 66, 1, {}],
          [40, -220, 66, 56, 0.6, { curtain: 1 }],
          [160, -220, 66, 56, 0]
        ],
        chim: 1,
        light: 146,
        beds: [[150, 240]]
      }),
    1.1,
    null,
    Z.house
  );
  item(-2180, -1860, p => porch(-2090, -1980, p, 35, { steps: [-2066, -2016] }), 1, null, Z.porch);
  item(-2170, -2070, p => fence(-2160, -2076, p, 70), 1, null, Z.fence);
  item(-2010, -1980, p => mailbox(-1996, p, 3040, '4'), 0.8, null, Z.mail);
  item(-1980, -1860, p => hedge(-1970, -1870, p, 3041), 0.9, null, Z.fence);
  item(-1830, -1730, p => tree(-1784, 210, 64, p, 3042), 1.1, null, 150);
  item(-1910, -1840, p => lamp(-1890, p, 0.96 + 0.04 * Math.sin(RT * 19)), 0.9, null, Z.lamp);
  // number 5: a dog lives here. it has a kennel and doesn't use it
  item(
    -1700,
    -1250,
    p => {
      lawn(-1700, -1250, p, 3050);
      groundStrip(-1516, -1478, Z.steps, -1516, -1478, Z.edge, p, 3051, 6);
      tufts(-1690, -1260, Z.edge, 210, 18, 3053, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -1700,
    -1250,
    p =>
      house(-1670, 260, 210, 110, p, {
        door: [150, 50, 136],
        win: [
          [26, -140, 82, 64, 1, {}],
          [30, -196, 70, 52, 0],
          [160, -196, 66, 52, 0.7, { curtain: 1 }]
        ],
        peak: 0.55,
        light: 210,
        doorCol: '#8a7a5a'
      }),
    1.1,
    null,
    Z.house
  );
  item(-1700, -1250, p => porch(-1540, -1440, p, 3055, { steps: [-1520, -1476], rail: false }), 1, null, Z.porch);
  item(-1660, -1620, p => kennel(-1640, p), 0.9, null, 150);
  item(DOG.x0 - 30, DOG.x1 + 30, p => drawDog(p), 0.6, 'dog', DOG.z);
  item(-1700, -1250, p => fence(-1694, -1262, p, 3056), 0.9, null, Z.fence);
  // between 5 and 6: a side gate, and a lamp
  item(-1240, -1110, p => sideGate(-1214, p), 1, null, 200);
  item(-1200, -1130, p => lamp(-1176, p, 0.95 + 0.05 * Math.sin(RT * 27)), 0.9, null, Z.lamp);
  // number 6: the cat's. a low brick wall along the front, for sitting on
  item(
    -1100,
    -640,
    p => {
      lawn(-1100, -640, p, 3060);
      groundStrip(-1002, -966, Z.steps, -1002, -966, Z.edge, p, 3061, 6);
      tufts(-1090, -650, Z.edge, 210, 16, 3063, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -1100,
    -640,
    p =>
      house(-1070, 290, 230, 125, p, {
        door: [60, 52, 140],
        win: [
          [150, -150, 100, 70, 1, { curtain: 1 }],
          [30, -220, 66, 56, 0],
          [170, -220, 76, 56, 0]
        ],
        chim: 1,
        peak: 0.45,
        light: 126,
        beds: [[140, 270]],
        doorCol: '#6a8a6a'
      }),
    1.1,
    null,
    Z.house
  );
  item(-1100, -640, p => porch(-1030, -930, p, 3065, { steps: [-1006, -962], mat: 1 }), 1, null, Z.porch);
  item(-1100, -1010, p => brickWall(-1096, -1012, p, 3066), 0.9, null, WALL.z);
  item(WALL.x0, WALL.x1, p => brickWall(WALL.x0, WALL.x1, p, 3067), 0.9, null, WALL.z);
  item(WALL.x0 - 20, WALL.x1 + 20, p => drawCat(p), 0.6, 'cat', WALL.z - 0.5);
  // between 6 and 7: a tree, a lamp
  item(-620, -500, p => tree(-560, 200, 60, p, 3070), 1.1, null, 140);
  item(-590, -520, p => lamp(-566, p, 0.97 + 0.03 * Math.sin(RT * 23)), 0.9, null, Z.lamp);
  // number 7: nobody in. for sale since the spring
  item(
    -480,
    10,
    p => {
      lawn(-480, 10, p, 3080);
      groundStrip(-346, -310, Z.steps, -346, -310, Z.edge, p, 3081, 6);
      tufts(-470, 0, Z.edge, 210, 26, 3083, p, 0, 1.6); // nobody's mown it
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -480,
    10,
    p =>
      house(-450, 240, 200, 120, p, {
        door: [100, 50, 136],
        win: [
          [20, -140, 66, 60, 0],
          [20, -196, 60, 50, 0],
          [160, -196, 60, 50, 0],
          [160, -140, 60, 60, 0]
        ],
        peak: 0.5
      }),
    1.1,
    null,
    Z.house
  );
  item(-480, 10, p => porch(-370, -280, p, 3085, { steps: [-350, -306], rail: false, dark: true }), 1, null, Z.porch);
  item(-200, -100, p => tree(-150, 180, 56, p, 3086), 1.1, null, 110);
  item(-260, -230, p => saleBoard(-246, p), 0.8, null, 40);
  item(-480, -380, p => hedge(-476, -380, p, 3087), 0.9, null, Z.fence);
  // next door: the tv is on. it's always on. a flamingo nobody admits to
  item(
    60,
    360,
    p => {
      lawn(40, 384, p, 80);
      groundStrip(150, 196, Z.steps, 150, 196, Z.edge, p, 81, 6);
      tufts(60, 360, Z.edge, 220, 16, 83, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    60,
    360,
    p =>
      house(70, 290, 220, 110, p, {
        door: [86, 52, 140],
        win: [
          [170, -150, 86, 70, 1, { tv: 1 }],
          [30, -210, 70, 56, 0],
          [170, -210, 86, 56, 0.5]
        ],
        chim: 1,
        peak: 0.4,
        light: 152,
        doorCol: '#5a7aa0'
      }),
    1.1,
    null,
    Z.house
  );
  item(60, 360, p => porch(130, 214, p, 85, { steps: [150, 196], mat: 1 }), 1, null, Z.porch);
  item(250, 290, p => flamingo(270, p), 0.8, null, 90);
  item(300, 420, p => tree(350, 190, 58, p, 190), 1.1, null, 110);
  item(40, 140, p => hedge(40, 136, p, 140), 0.9, null, Z.fence);
  item(210, 380, p => hedge(214, 370, p, 141), 0.9, null, Z.fence);
  // the quiet house: one window, a curtain, a gnome, a sprinkler going tick, tick, tick
  item(
    420,
    720,
    p => {
      lawn(410, 736, p, 90);
      groundStrip(498, 540, Z.steps, 498, 540, Z.edge, p, 91, 6);
      tufts(420, 720, Z.edge, 220, 18, 93, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    420,
    720,
    p =>
      house(430, 280, 200, 130, p, {
        door: [76, 50, 136],
        win: [
          [164, -140, 74, 64, 0],
          [36, -196, 62, 52, 0],
          [170, -196, 66, 52, 1, { curtain: 1 }]
        ],
        peak: 0.55,
        doorCol: '#7a6a9a',
        beds: [
          [150, 250],
          [20, 70]
        ]
      }),
    1.1,
    null,
    Z.house
  );
  item(420, 720, p => porch(480, 560, p, 95, { steps: [498, 540], rail: false }), 1, null, Z.porch);
  item(590, 640, p => gnome(612, p), 0.8, null, 60);
  item(640, 700, p => sprinkler(p), 0.8, 'spr', SPR.z);
  item(520, 800, p => spray(p), 0.8, 'spray', -16);
  item(420, 500, p => fence(424, 490, p, 420), 0.9, null, Z.fence);
  item(540, 720, p => fence(552, 712, p, 540), 0.9, null, Z.fence);
  item(X.lamp2 - 30, X.lamp2 + 40, p => lamp(X.lamp2, p, 0.95 + 0.05 * Math.sin(RT * 23)), 0.9, null, Z.lamp);
  // jess's: the driveway up to the garage, the path up to the door, a lawn, a ball nobody put away
  item(
    X.garage - 20,
    X.house + X.hW,
    p => {
      lawn(X.garage - 20, X.house + X.hW + 60, p, 800);
      groundStrip(X.garage + 6, X.garage + X.gW - 6, Z.house, X.garage - 14, X.garage + X.gW + 12, Z.edge, p, 801, 0);
      groundStrip(HOUSE.path[0], HOUSE.path[1], Z.steps, HOUSE.path[0], HOUSE.path[1], Z.edge, p, 811, 9);
      tufts(X.garage + X.gW + 12, HOUSE.path[0] - 6, Z.edge + 6, 220, 8, 813, p);
      tufts(HOUSE.path[1] + 8, X.house + X.hW + 40, Z.edge + 6, 220, 22, 815, p);
    },
    1.3,
    null,
    0,
    true
  );
  item(X.garage - 10, X.garage + X.gW, p => drawGarage(p), 1.4, 'garage', Z.house);
  item(X.house - 10, X.house + X.hW + 10, p => drawJessHouse(p), 1.8, 'house', Z.house);
  item(
    X.house,
    X.house + 200,
    p => {
      porch(1110, 1250, p, 1170, { steps: [HOUSE.path[0], HOUSE.path[1]], mat: 1 });
    },
    1.4,
    'porch',
    Z.porch
  );
  item(1470, 1510, p => lawnBall(p), 0.8, null, 96);
  item(X.klamp - 30, X.klamp + 50, p => lamp(X.klamp, p, 0.97 + 0.03 * Math.sin(RT * 21)), 0.9, 'klamp', Z.lamp);
  item(X.mail - 14, X.mail + 14, p => drawMailbox(p), 0.8, 'mail', Z.mail);
  item(1420, 1520, p => hedge(1424, 1516, p, 1424), 0.9, null, Z.fence);
  // the house after: a porch swing, going on its own
  item(
    2080,
    2380,
    p => {
      lawn(2070, 2400, p, 2080);
      groundStrip(2160, 2202, Z.steps, 2160, 2202, Z.edge, p, 2081, 6);
      tufts(2080, 2380, Z.edge, 220, 16, 2083, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    2080,
    2380,
    p =>
      house(2090, 300, 230, 120, p, {
        door: [76, 52, 140],
        win: [
          [170, -150, 90, 70, 1, {}],
          [40, -220, 70, 56, 1],
          [180, -220, 70, 56, 0]
        ],
        chim: 1,
        light: 142,
        beds: [[160, 270]]
      }),
    1.1,
    null,
    Z.house
  );
  item(
    2080,
    2380,
    p => {
      porch(2120, 2240, p, 2120, { steps: [2160, 2202] });
    },
    1,
    null,
    Z.porch
  );
  item(2080, 2380, p => porchSwing(2215, p), 1, null, Z.porch + 10);
  item(2240, 2280, p => lamp(2250, p, 1), 0.9, null, Z.lamp);
  // next door: narrow, two floors, all dark. a hedge along the front
  item(
    NEXT.x - 20,
    NEXT.x + NEXT.w,
    p => {
      lawn(NEXT.x - 20, NEXT.x + 88, p, 2410);
      groundStrip(NEXT.steps[0], NEXT.steps[1], Z.steps, NEXT.steps[0], NEXT.steps[1], Z.edge, p, 2411, 6);
      tufts(NEXT.x + 100, NEXT.x + NEXT.w + 80, Z.edge, 220, 16, 2412, p); // and the lawn on past it
    },
    1.1,
    null,
    0,
    true
  );
  item(
    NEXT.x - 20,
    NEXT.x + NEXT.w + 20,
    p =>
      house(NEXT.x, NEXT.w, NEXT.h, NEXT.roof, p, {
        open: G.S.nextDoor || 0,
        door: [70, 44, 120],
        win: [
          [140, -150, 46, 62, G.S.caught ? 1 : 0],
          [12, -150, 40, 62, 0],
          [140, -236, 44, 50, 0],
          [12, -236, 44, 50, 0]
        ],
        peak: 0.5,
        doorCol: '#9a7f8c',
        beds: [[130, 190]]
      }),
    1.1,
    null,
    Z.house
  );
  item(
    NEXT.x - 20,
    NEXT.x + NEXT.w + 20,
    p => porch(NEXT.porch[0], NEXT.porch[1], p, 2430, { steps: NEXT.steps, top: NEXT.top }),
    1,
    null,
    Z.house - 0.5
  ); // drawn just in front of the wall
  item(NEXT.hedge[0] - 10, NEXT.hedge[1] + 10, p => thickHedge(NEXT.hedge[0], NEXT.hedge[1], p, 2440, 40), 0.9, null, Z.fence);
  item(2470, 2520, p => lamp(2490, p, 0.97 + 0.03 * Math.sin(RT * 19)), 0.9, null, Z.lamp);
  // a plain narrow house, nobody at the window
  item(
    PLAIN - 20,
    PLAIN + 194,
    p => {
      lawn(PLAIN - 20, PLAIN + 100, p, 2416);
      groundStrip(PLAIN + 60, PLAIN + 96, Z.steps, PLAIN + 60, PLAIN + 96, Z.edge, p, 2417, 6);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    PLAIN - 20,
    PLAIN + 214,
    p =>
      house(PLAIN, 194, 300, 100, p, {
        door: [70, 44, 120],
        win: [
          [140, -150, 46, 62, 0.7, { curtain: 1 }],
          [12, -150, 40, 62, 0],
          [140, -236, 44, 50, 0]
        ],
        peak: 0.5,
        doorCol: '#8c8a7f',
        beds: [[130, 190]]
      }),
    1.1,
    null,
    Z.house
  );
  item(PLAIN - 20, PLAIN + 214, p => porch(PLAIN + 22, PLAIN + 132, p, 2418, { steps: [PLAIN + 60, PLAIN + 96] }), 1, null, Z.porch);
  // a tidy house, a doorbell that works, and a big bush by the pavement
  item(
    2520,
    2960,
    p => {
      lawn(2516, 2970, p, 2520);
      groundStrip(2746, 2790, Z.steps, 2746, 2790, Z.edge, p, 2521, 7);
      tufts(2530, 2950, Z.edge, 220, 30, 2523, p);
      tufts(2620, 2740, Z.edge + 2, 60, 14, 2527, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    2520,
    2960,
    p =>
      house(X.tidy, 320, 220, 120, p, {
        door: [110, 52, 140],
        win: [
          [196, -150, 86, 70, 1, { curtain: 1 }],
          [24, -150, 60, 60, 0],
          [30, -212, 66, 52, 0],
          [190, -212, 70, 52, 0.55]
        ],
        peak: 0.46,
        chim: 1,
        light: 98,
        doorCol: '#d9a070',
        beds: [[180, 300]],
        bell: 1
      }),
    1.1,
    null,
    Z.house
  );
  item(2520, 2960, p => porch(2724, 2816, p, 2525, { steps: [2746, 2790], mat: 1 }), 1, null, Z.porch);
  item(X.bush - 60, X.bush + 60, p => drawBush(X.bush, p), 0.9, 'bush', Z.bush);
  // an older house, one lit window. to its right, a side path with three steps up to its yard, and an old tree
  item(
    X.older - 10,
    KL.yard[1] + 10,
    p => {
      lawn(X.older - 10, KL.yard[1], p, 3001);
      groundStrip(3074, 3112, Z.steps, 3074, 3112, Z.edge, p, 3002, 7);
      olderYard(p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    X.older - 10,
    KL.yard[0],
    p =>
      house(X.older, 300, 210, 116, p, {
        door: [70, 46, 136],
        win: [
          [150, -150, 80, 66, 1, {}],
          [246, -150, 44, 66, 0.5, {}],
          [14, -150, 44, 60, 0.6, { curtain: 1 }],
          [170, -198, 66, 40, 0],
          [24, -198, 56, 40, 0]
        ],
        peak: 0.48,
        chim: 1,
        light: 60,
        doorCol: '#8a9a7a',
        beds: [
          [140, 236],
          [4, 60]
        ]
      }),
    1.1,
    null,
    Z.house
  );
  item(X.older - 10, KL.yard[0], p => porch(3056, 3132, p, 3005, { steps: [3074, 3112], mat: 1 }), 1, null, Z.porch);
  item(3026, 3066, p => mailbox(3046, p, 3040), 0.8, null, Z.mail); // the older house's mailbox, by the kerb end of its lawn
  item(KL.yard[0] - 40, KL.yard[0] + 40, p => olderLamp(p), 1, null, Z.house - 2);
  item(3610, 3650, p => lamp(3620, p, 0.96 + 0.04 * Math.sin(RT * 17)), 0.9, null, Z.lamp);
  item(KL.yard[0], KL.yard[1], p => olderTree(p), 1.2, 'kTree', KL.tz);
  // the quiet house, at the end of the street: blinds down, no porch light, the grass long, a low iron gate that hangs open. the lamp outside it is out.
  // one window upstairs, dimly lit
  item(
    3690,
    4120,
    p => {
      lawn(3690, 4110, p, 3701);
      groundStrip(3826, 3856, Z.steps, X.gate + 2, X.gate + QG.w - 2, Z.fence + 2, p, 3702, 0);
      tufts(3700, 4100, Z.edge + 4, 220, 70, 3703, p, 0, 2.3);
      tufts(3826, 3860, Z.fence + 6, Z.steps, 10, 3704, p, 0, 1.4); // up through the path, too
    },
    1.1,
    null,
    0,
    true
  );
  item(3690, 4120, p => quietHouse(p), 1.1, null, Z.house);
  item(3690, 4120, p => porch(3806, 3876, p, 3720, { steps: [3826, 3856], rail: false, dark: true }), 1, null, Z.porch);
  item(3690, 4120, p => quietRails(p), 0.9, 'qGate', Z.fence);
  item(X.qLamp - 30, X.qLamp + 40, p => lamp(X.qLamp, p, 0), 0.9, null, Z.lamp);
  item(4120, 4300, p => hedge(4124, 4290, p, 4120), 0.9, null, Z.fence);
  item(4150, 4280, p => tree(4210, 230, 72, p, 4210), 1.1, null, 170);
}
// a hedge you could hide behind: a lumpy top, filled with the board so what's behind it is hidden, a few leaf strokes. h: how tall
// a tall wooden side gate between two houses, set back: a few planks, a crossbar, a latch
function sideGate(x, p) {
  const w = 50,
    h = 90,
    g = [x, 0, x, -h, x + w, -h - 4, x + w, 0];
  Pen.fill(g, COL.paper, p);
  for (let i = 0; i <= 5; i++) PL([x + i * 10, 0, x + i * 10, -h - i * 0.8], p, { w: i % 5 ? 1.1 : 1.8, seed: 3090 + i, al: 0.75 });
  PL([x, -h, x + w, -h - 4], p, { w: 1.8, seed: 3097 });
  PL([x + 2, -h * 0.3, x + w - 2, -h * 0.75], p, { w: 1.4, seed: 3098, al: 0.7 });
  Pen.dot(x + w - 6, -h * 0.5, 1.6, COL.pencil, p);
}
function thickHedge(x0, x1, p, seed, h) {
  const r = mulberry(seed),
    top = [];
  for (let x = x0; x <= x1 + 0.1; x += 10) top.push(x, -h + r() * 9 - (x === x0 || x + 10 > x1 ? -8 : 0));
  const sh = [x0 + 2, 0].concat(top, [x1 - 2, 0]);
  Pen.fill(sh, COL.paper, p);
  PL(top, p, { w: 1.8, seed, j: 1.4, col: '#a8c49a', al: 0.75 });
  PL([x0, -6, x0 + 2, 0, x1 - 2, 0, x1, -6], p, { w: 1.2, seed: seed + 9, col: '#a8c49a', al: 0.45 });
  for (let i = 0; i < (x1 - x0) / 12; i++)
    PL(Pen.arc(x0 + 8 + i * 12 + (i % 3) * 2, -h * 0.4 - (i % 2) * h * 0.25, 6, 4, Math.PI * 1.1, Math.PI * 1.9, 5), p, {
      w: 1,
      col: '#a8c49a',
      seed: seed + i,
      al: 0.45
    });
}
// a wheel: a wobbly ring filled with the board, a hub, a flat bit of shadow under it
function chalkWheel(x, y, r, p, sd) {
  const o = Pen.oval(x, y, r, r, 12, sd, 0.12);
  Pen.fill(o, COL.paper, p);
  PL(o, p, { close: true, w: 2, seed: sd + 1, j: 0.5 });
  PL(Pen.oval(x, y, r * 0.42, r * 0.42, 8, sd + 2, 0.15), p, { close: true, w: 1.2, seed: sd + 3, al: 0.6 });
}
// a mailbox on a post, by the kerb end of a lawn
function mailbox(x, p, seed, num) {
  PL([x, 0, x + 0.5, -40], p, { w: 3, seed });
  Pen.fill([x - 10, -40, x - 10, -50, x - 6, -55, x + 6, -55, x + 10, -50, x + 10, -40], COL.paper, p);
  PL([x - 10, -40, x - 10, -50, x - 6, -55, x + 6, -55, x + 10, -50, x + 10, -40, x - 10, -40], p, { w: 2.2, seed: seed + 1 });
  if (num) Hand.write(Pen.c, num, x, -42.5, 10, null, { align: 'center', al: 0.85 * p * Pen.fade }); // the house number, painted on
  PL([x + 10, -46, x + 13, -46, x + 13, -54, x + 17, -52.5, x + 13, -51], p, { w: 1.6, col: '#a8c49a', seed: seed + 2, al: 0.8 });
}
// the side yard: the lawn in front of it, the side path, three steps, the yard's front wall, the top of the yard and its grass, a lit path when her lamp is on
function olderYard(p) {
  const [a, b] = KL.path,
    y = KL.yy,
    zw = KL.wall,
    s0 = KL.steps,
    [x0, x1] = KL.yard;
  // the path from the pavement to the first step
  groundStrip(a, b, s0, a, b, Z.edge, p, 3010, 4);
  // the wall's face, either side of the steps (filled with the board so the lawn behind it doesn't show through)
  for (const [u, v] of [
    [x0, a],
    [b, x1]
  ]) {
    const f = P3([u, 0, zw, v, 0, zw, v, y, zw, u, y, zw]);
    Pen.fill(f, COL.paper, p);
    shade(f, p, { gap: 8, seed: 3011 + (u % 7), slant: 0.5 });
  }
  // the top of the yard: the board, and its edges
  F3([x0, y, zw, x1, y, zw, x1, y, Z.house + 30, x0, y, Z.house + 30], COL.paper, p);
  L3([x0, 0, zw, a, 0, zw], p, { w: 1.3, seed: 3013, al: 0.6 });
  L3([b, 0, zw, x1, 0, zw], p, { w: 1.3, seed: 3014, al: 0.6 });
  L3([x0, y, zw, a, y, zw], p, { w: 1.8, seed: 3015 });
  L3([b, y, zw, x1, y, zw], p, { w: 1.8, seed: 3016 });
  L3([x1, 0, zw, x1, y, zw, x1, y, Z.house + 20], p, { w: 1.4, seed: 3017, al: 0.7 });
  // the steps: three of them, each a riser and a tread
  for (let k = 0; k < 3; k++) {
    const zf = s0 + k * 8,
      y0 = -k * 8,
      y1 = -(k + 1) * 8,
      r = P3([a, y0, zf, b, y0, zf, b, y1, zf, a, y1, zf]),
      t = P3([a, y1, zf, b, y1, zf, b, y1, zf + 8, a, y1, zf + 8]);
    Pen.fill(r, COL.paper, p);
    Pen.fill(t, COL.paper, p);
    shade(r, p, { gap: 7, seed: 3020 + k });
    L3([a, y1, zf, b, y1, zf], p, { w: 1.9, seed: 3024 + k });
    L3([a, y0, zf, a, y1, zf, a, y1, zf + 8], p, { w: 1.3, seed: 3028 + k, al: 0.8 });
    L3([b, y0, zf, b, y1, zf, b, y1, zf + 8], p, { w: 1.3, seed: 3032 + k, al: 0.8 });
  }
  // on top: the path on to the tree, stepping stones
  for (let i = 0; i < 6; i++) {
    const t = i / 5,
      cx = lerp((a + b) / 2, KL.trunk - 46, t),
      cz = lerp(zw + 8, KL.tz - 18, t),
      q = proj(cx, y, cz);
    PL(Pen.oval(q.x, q.y, 11 * q.s, 3.6 * q.s, 9, 3040 + i, 0.15), p, { close: true, w: 1.2 * q.s, seed: 3050 + i, al: 0.6 });
  }
  tufts(b + 4, x1 - 6, Z.edge + 4, zw - 4, 10, 3060, p);
  tufts(x0 + 6, x1 - 6, zw + 4, Z.house + 10, 34, 3061, p, y);
}
// her lamp, by her back door, on the corner of the house by the yard. off
function olderLamp(p) {
  const x = KL.yard[0] + 6,
    y = -150;
  PL([x - 6, y - 4, x, y - 4, x, y + 2], p, { w: 1.4, seed: 3070 });
  Pen.shape(Pen.oval(x + 2, y + 6, 3.4, 5, 7, 3071, 0.1), { kind: 'pencil', w: 1.4, seed: 3072, p, fill: '#2a2a2e', fal: p });
}
// the old tree in the side yard: a thick trunk out of the yard's ground, a big lumpy crown
function olderTree(p) {
  const x = KL.trunk,
    y = KL.yy,
    top = -340,
    sw = Math.sin(RT * 0.6) * 1.2 + windX() * 3;
  // the crown
  const cp = Pen.oval(x + sw, top, 104, 74, 26, 3101, 0.12);
  Pen.fill(cp, COL.paper, p);
  PL(cp, p, { close: true, w: 2.2, seed: 3102, j: 1.4 });
  PL(Pen.arc(x + sw, top, 98, 66, -1.3, 0.15, 8), p, { w: 1.4, col: COOL, seed: 3103, al: 0.45 });
  for (let i = 0; i < 11; i++) {
    const g = i * 1.9 + 3,
      cx = x + sw + Math.cos(g) * 60,
      cy = top + Math.sin(g) * 42;
    PL(Pen.arc(cx, cy, 22, 15, Math.PI * 1.05, Math.PI * 1.9, 7), p, { w: 1.2, seed: 3110 + i, al: 0.5 });
  }
  // the trunk: thick, a little crooked, roots into the grass, a branch out each side under the crown
  const tr = [x - 16, y + 1, x - 12, y - 30, x - 13, -170, x - 10, top + 40, x + 12, top + 40, x + 11, -170, x + 14, y - 30, x + 20, y + 1];
  Pen.fill(tr, COL.paper, p);
  PL([x - 22, y + 1, x - 16, y - 2, x - 12, y - 30, x - 13, -170, x - 10, top + 40], p, { w: 2.4, seed: 3120 });
  PL([x + 26, y + 1, x + 20, y - 2, x + 14, y - 30, x + 11, -170, x + 12, top + 40], p, { w: 2.4, seed: 3121 });
  PL([x - 11, -250, x - 50, -286, x - 70, -290], p, { w: 2, seed: 3122 });
  PL([x + 11, -244, x + 48, -284], p, { w: 2, seed: 3123 });
  shade([x + 2, y, x + 14, y - 30, x + 11, top + 40, x + 2, top + 40], p, { gap: 6, seed: 3124, slant: 0.3 });
  for (let i = 0; i < 4; i++) PL(Pen.arc(x - 4 + (i % 2) * 6, -60 - i * 50, 4, 2, 0.4, 2.8, 5), p, { w: 1, seed: 3130 + i, al: 0.5 }); // bark
}
// ---------- the quiet house ----------
// an ordinary house nobody looks after: the blinds down in every window, a gutter hanging, no porch light.
// one window upstairs is lit, dimly, with a curtain behind it
const QWIN = { x: X.quiet + 34, y: -204, w: 58, h: 48 }; // the lit one, upstairs: on the house's plane (Z.house)
function blinds(x, y, w, h, p, sd, n) {
  n = n || 6;
  for (let i = 1; i < n; i++) PL([x + 2, y + (h * i) / n, x + w - 2, y + (h * i) / n + ((i * 7) % 3) * 0.4], p, { w: 0.9, seed: sd + i, al: 0.45 });
  PL([x + w * 0.5, y + 2, x + w * 0.5 + 0.5, y + h * 0.9], p, { w: 0.7, seed: sd + 20, al: 0.35 }); // the cord
}
function quietHouse(p) {
  const x = X.quiet;
  house(x, 300, 214, 118, p, {
    door: [66, 48, 132],
    win: [
      [140, -150, 84, 66, 0],
      [20, -150, 50, 60, 0],
      [196, -204, 58, 48, 0]
    ],
    peak: 0.45,
    chim: 1,
    doorCol: '#8a8478'
  });
  // the blinds, down
  blinds(x + 140, -150, 84, 66, p, 3730, 7);
  blinds(x + 20, -150, 50, 60, p, 3740, 6);
  blinds(x + 196, -204, 58, 48, p, 3750, 5);
  // the gutter, come away at one end and hanging; a slate gone; the paint going, a few strokes
  PL([x - 8, -214, x + 180, -213, x + 236, -206, x + 262, -188], p, { w: 1.6, seed: 3760, j: 0.6, al: 0.8 });
  PL([x + 262, -188, x + 265, -176], p, { w: 1.2, seed: 3761, al: 0.6 });
  shade([x + 236, -150, x + 290, -150, x + 290, -40, x + 236, -40], p, { gap: 9, seed: 3762, slant: 0.9, al: 0.18 * p });
  PL([x + 118, -262, x + 128, -258, x + 124, -250], p, { w: 1.2, seed: 3763, al: 0.6 });
  // the one lit window: dim, the blind half up, a curtain behind it
  const W = QWIN,
    lit = 0.6;
  litWindow(W.x, W.y, W.w, W.h, p, lit, {});
  const cm = 0,
    c = Pen.c;
  if (lit > 0.01) {
    c.save();
    c.beginPath();
    c.rect(W.x, W.y, W.w, W.h);
    c.clip();
    const ex = W.x + W.w * (0.62 - cm * 0.24);
    Pen.fill([ex, W.y, W.x + W.w, W.y, W.x + W.w, W.y + W.h, ex + 3, W.y + W.h], '#3a2b21', 0.75 * p);
    Pen.line([ex, W.y + 1, ex + 1 + cm * 3, W.y + W.h * 0.5, ex + 3, W.y + W.h - 1], { col: '#3a2b21', w: 2, seed: 3770, j: 0.6, al: 0.9 * p });
    c.restore();
  }
  blinds(W.x, W.y, W.w, W.h * 0.42, p, 3780, 3); // the blind, half up
  PL([W.x, W.y + W.h * 0.42, W.x + W.w, W.y + W.h * 0.44], p, { w: 1.4, seed: 3786, al: 0.8 });
}
// the gate: how wide, how high, how far it hangs open (radians, swung back into the yard about its hinge)
const QG = { w: 34, h: 30, a: 0.3 };
// railings along the pavement: thin iron bars with points, two rails, a bar bent, a bar gone. and the gate in them, hanging open
function quietRails(p) {
  const z = Z.fence,
    g0 = X.gate,
    g1 = X.gate + QG.w,
    bar = (x, h, sd, l) => PL([x, 1, x + l, -h, x + l - 1.6, -h + 4, x + l + 1.6, -h + 4, x + l, -h], p, { w: 1.2, seed: sd, al: 0.85 });
  for (const [a, b] of [
    [3700, g0 - 5],
    [g1 + 5, 4106]
  ]) {
    PL([a - 2, -6, b + 2, -6], p, { w: 1.3, seed: 3790 + (a % 9), al: 0.8 });
    PL([a - 2, -27, b + 2, -27.5], p, { w: 1.3, seed: 3791 + (a % 9), al: 0.8 });
    for (let x = a, i = 0; x <= b; x += 8, i++) {
      if (hashN(x * 3) % 17 === 0) continue; // one gone
      bar(x, 32, 3800 + i + (a % 11), hashN(x * 7) % 13 === 0 ? 4 : 0); // one bent
    }
  }
  // the posts either side
  for (const x of [g0 - 3, g1 + 3]) {
    PL([x - 1.5, 1, x - 1.5, -38, x + 1.5, -38, x + 1.5, 1], p, { w: 1.8, seed: 3820 + (x % 5) });
    PL(Pen.oval(x, -41, 2.6, 2.6, 6, 3822 + (x % 5), 0.1), p, { close: true, w: 1.4, seed: 3823 });
  }
  // the gate: a frame of bars swung back about its hinge (the right-hand post), so its free end is a little way into the yard
  inWorld(() => {
    const A = QG.a,
      fx = g1 - QG.w * Math.cos(A),
      fz = z + QG.w * Math.sin(A) * 1.6,
      at = (k, y) => [lerp(g1, fx, k), y, lerp(z, fz, k)],
      Lg = (pts, o) => L3(pts.flat(), p, o);
    Lg([at(0, -2), at(1, -2)], { w: 1.6, seed: 3830 });
    Lg([at(0, -QG.h + 2), at(1, -QG.h + 4)], { w: 1.6, seed: 3831 });
    Lg([at(0, -QG.h * 0.5), at(1, -QG.h * 0.5 + 1)], { w: 1.1, seed: 3832, al: 0.7 });
    for (let i = 0; i <= 5; i++)
      Lg([at(i / 5, 0), at(i / 5, -QG.h - (i % 5 === 0 ? 0 : 5))], { w: i % 5 === 0 ? 1.8 : 1.1, seed: 3833 + i, al: 0.85 });
    const l = at(1, -QG.h * 0.62); // the latch: a loop of wire that holds nothing
    Lg([l, [l[0] - 3, l[1] + 2, l[2]], [l[0] - 2, l[1] + 5, l[2]]], { w: 1, seed: 3840, al: 0.7 });
  });
}
// the big bush. round, lumpy, darker than the board inside, a few leaf strokes
function drawBush(x, p) {
  const sh = 0,
    lift = 0,
    r = mulberry(2092),
    pts = [];
  const N = 15;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI + (i / N) * Math.PI,
      rr = 1 + (r() - 0.5) * 0.16 + (i % 2 ? 0.06 : -0.03),
      top = Math.sin(a) < -0.5 ? 1 : 0.6; // the top moves more than the sides
    pts.push(x + Math.cos(a) * 54 * rr + sh * top * (1 + Math.sin(i * 1.7)), -4 + Math.sin(a) * 64 * rr - lift * top);
  }
  pts.push(x + 50, 0, x - 50, 0);
  Pen.fill(pts, COL.paper, p);
  Pen.fill(pts, '#1c2420', 0.5 * p);
  PL(pts.slice(0, -4), p, { w: 2.2, seed: 2093, j: 1.3, col: '#b8cca8', al: 0.85 });
  PL([x - 50, 0, x + 50, 0], p, { w: 1.4, seed: 2094, col: '#a8c49a', al: 0.5 });
  for (let i = 0; i < 13; i++) {
    const a = r() * Math.PI,
      d = 0.25 + r() * 0.6,
      cx = x - Math.cos(a) * 44 * d + sh * (1 - d * 0.3),
      cy = -6 - Math.sin(a) * 48 * d - lift;
    PL(Pen.arc(cx, cy, 7, 5, Math.PI * 1.1, Math.PI * 1.9, 5), p, { w: 1.2, col: '#a8c49a', seed: 2100 + i, al: 0.55 });
  } // leaves, sketched
  PL(Pen.arc(x + 4 + sh, -30 - lift, 46, 50, -1.3, -0.25, 7), p, { w: 1.3, col: COOL, seed: 2120, al: 0.4 }); // the moon on its shoulder
}
function porchSwing(x, p) {
  const a = Math.sin(RT * 1.1) * 0.12,
    c = Pen.c;
  c.save();
  c.translate(x, -190);
  c.rotate(a);
  PL([-14, 0, -14, 140], p, { w: 1, seed: 1701 });
  PL([14, 0, 14, 140], p, { w: 1, seed: 1702 });
  Pen.shape([-20, 140, 20, 140, 20, 146, -20, 146], { kind: 'pencil', w: 1.3, seed: 1703, p });
  PL([-20, 140, -20, 118, 20, 118, 20, 140], p, { w: 1.2, seed: 1704 });
  c.restore();
}
// the pavement: its back edge (lawns start there), slabs, the kerb, and a faint road beyond
function drawPavement(p) {
  const x0 = G.cam - 40,
    x1 = Math.min(G.cam + G.viewW + 40, X.edge), // the street stops: past it, grass
    be = proj(0, 0, Z.edge).y,
    kb = proj(0, 0, Z.kerb).y;
  if (x1 < x0) return;
  if (x1 === X.edge) PL([x1, be, x1 + 6, (be + kb) / 2, x1 - 2, kb], p, { w: 1.4, seed: 11, j: 1.2, al: 0.6 }); // its broken end
  Pen.fill([x0, be, x1, be, x1, kb, x0, kb], '#29292e', p * 0.8);
  PL([x0, be, x1, be], p, { w: 1.4, seed: 7, j: 0.9, al: 0.6 });
  Pen.line([x0, kb, x1, kb], { w: 2.6, seed: 8, j: 0.9, p, al: 0.85 });
  PL([x0, kb + 6, x1, kb + 6], p, { w: 1.2, seed: 9, al: 0.5 });
  for (let x = Math.floor(x0 / 130) * 130; x < x1 + 130; x += 130) PL(P3([x, 0, Z.edge, x, 0, Z.kerb]), p, { w: 1, seed: x | 0, al: 0.4 }); // slab joints
}

// ---------- the sky: just after dark. the board itself, lots of stars, a chalk moon, a thin cloud or two ----------
// the moon: a little lopsided, nearly full. it sits above the roofs and drifts a little as she walks, so it seems to come with her
function drawMoon(al, vw, top) {
  const x = vw * 0.84 - G.cam * 0.03,
    y = top + 44,
    r = 16;
  Pen.glow(x, y, 120, 110, 0.1 * al, '200,214,240');
  Pen.glow(x, y, 46, 44, 0.16 * al, '220,228,248');
  const disc = Pen.oval(x, y, r, r * 0.97, 18, 41, 0.05);
  Pen.fill(disc, '#d8dce6', al * 0.2);
  Pen.hatch([x - r * 0.3, y - r * 0.95, x - r * 0.95, y - r * 0.3, x - r * 0.95, y + r * 0.3, x - r * 0.3, y + r * 0.95, x - r * 0.55, y], {
    gap: 3,
    w: 1.1,
    col: '#dfe4ee',
    seed: 42,
    al: al * 0.4,
    still: true,
    slant: 0.4
  }); // the shadow side, a few strokes
  Pen.line(disc, { close: true, w: 2.2, col: '#eef0f6', seed: 43, al: al * 0.95, j: 0.4, still: true });
  for (const [dx, dy, cr] of [
    [-6, -5, 4],
    [5, 6, 3],
    [7, -8, 2.2]
  ])
    Pen.line(Pen.oval(x + dx, y + dy, cr, cr * 0.9, 7, (50 + cr) | 0, 0.2), {
      close: true,
      w: 1,
      col: '#c4cad8',
      seed: 60 + dx,
      al: al * 0.5,
      still: true
    }); // its seas
  return x;
}
function drawSky(al0) {
  POOLS.length = 0; // a new frame: the warm pools get counted again as they're drawn
  const al = al0;
  const vw = W / K,
    top = -GY / K,
    r = mulberry(77);
  // stars, all over: most small, a few bigger, some twinkling slowly. they hardly move
  for (let i = 0; i < 46; i++) {
    const sx0 = ((((r() * (vw + 200) - G.cam * 0.02) % (vw + 200)) + vw + 200) % (vw + 200)) - 100,
      y = top + 10 + Math.pow(r(), 1.4) * (-200 - top - 10),
      big = r() < 0.15,
      s = big ? 2 + r() : 0.9 + r() * 0.8,
      tw = r() < 0.3 ? 0.55 + 0.45 * Math.sin(RT * (0.6 + r() * 0.8) + i * 2) : 1;
    const a = Math.min(1, al * tw * (big ? 0.9 : 0.55 + r() * 0.3));
    if (big) {
      Pen.line([sx0 - s, y, sx0 + s, y + 0.2], { w: 1.1, seed: 300 + i, j: 0.1, al: a, col: '#f4ecd8', still: true });
      Pen.line([sx0, y - s, sx0 + 0.2, y + s], { w: 1.1, seed: 360 + i, j: 0.1, al: a, col: '#f4ecd8', still: true });
    } else Pen.dot(sx0, y, s * 0.7, '#ece6d6', a);
  }
  // two little constellations, dot to dot, very faint. somebody joined them up
  for (const [ox, oy, pts] of [
    [0.16, 40, [0, 0, 14, -8, 30, -4, 40, 8, 26, 16]],
    [0.5, 64, [0, 0, 12, 10, 26, 6, 34, -6]]
  ]) {
    const bx = vw * ox - G.cam * 0.02,
      q = [];
    for (let i = 0; i < pts.length; i += 2) {
      q.push(bx + pts[i], top + oy + pts[i + 1]);
      Pen.dot(bx + pts[i], top + oy + pts[i + 1], 1.3, '#f0eadc', al * 0.8);
    }
    Pen.line(q, { w: 0.8, col: COL.pencil, seed: (390 + ox * 10) | 0, j: 0.3, al: al * 0.22, still: true });
  }
  const mx = drawMoon(al0, vw, top);
  // a thin cloud or two, line only, drifting. the edge nearest the moon catches it
  for (let i = 0; i < 2; i++) {
    const ca = al0;
    if (ca < 0.02) continue;
    const span = vw + 320,
      cx = ((((i * 520 + 60 + RT * (2 + (i % 3) * 0.8) - G.cam * (0.06 + (i % 2) * 0.03)) % span) + span) % span) - 160,
      cy = top + 120 + i * 46,
      cw = 90 + i * 30,
      ch = 16 + i * 5;
    const tp = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      tp.push(cx - cw / 2 + cw * t, cy - ch * (0.35 + 0.65 * Math.sin(t * Math.PI)) * (1 + 0.25 * Math.sin(k * 2.3 + i)));
    }
    const pts = tp.concat([cx + cw / 2, cy, cx - cw / 2, cy]);
    Pen.fill(pts, COL.paper, ca * 0.9);
    Pen.line(tp, { w: 1.4, col: WL, seed: 970 + i, al: ca * 0.55, still: true });
    Pen.line([cx - cw / 2 + 6, cy, cx + cw / 2 - 6, cy + 0.5], { w: 1.1, col: WL, seed: 980 + i, j: 0.6, al: ca * 0.35, still: true });
    Pen.hatch([cx - cw * 0.3, cy - ch * 0.5, cx + cw * 0.1, cy - ch * 0.7, cx + cw * 0.15, cy - 2, cx - cw * 0.3, cy - 2], {
      gap: 5,
      w: 1,
      col: WL,
      seed: 985 + i,
      al: ca * 0.22,
      still: true,
      slant: 0.7
    });
    const sd = cx < mx ? 1 : -1;
    Pen.line(tp.slice(sd > 0 ? 8 : 0, sd > 0 ? 18 : 10), { w: 1.3, col: COOL, seed: 990 + i, al: ca * 0.5, still: true }); // the moon side
  }
}
// far away: a low line of hills, roofs and trees, no outlines, just a little darker than the board. far windows lit
function drawFar(al) {
  const c = Pen.c,
    par = 0.2,
    x0 = G.cam * par - 20,
    x1 = x0 + G.viewW + 40;
  c.save();
  c.globalAlpha = al;
  c.fillStyle = '#242428';
  c.beginPath();
  c.moveTo(x0 - G.cam * par, -150);
  for (let x = Math.floor(x0 / 12) * 12; x <= x1 + 12; x += 12) {
    let y = -196 - 12 * Math.sin(x * 0.0052) - 7 * Math.sin(x * 0.013 + 2);
    const m = ((x % 240) + 240) % 240;
    if (m > 60 && m < 132) y = Math.min(y, -204 - (36 - Math.abs(m - 96)) * 0.55); // a far roof
    if (m > 168 && m < 204) y = Math.min(y, -206 - 12 * Math.sin(((m - 168) / 36) * Math.PI)); // a far tree
    c.lineTo(x - G.cam * par, y);
  }
  c.lineTo(x1 - G.cam * par, -150);
  c.closePath();
  c.fill();
  c.globalAlpha = 1; // a band of them, fading into the board below
  {
    const g = c.createLinearGradient(0, -150, 0, -90);
    g.addColorStop(0, 'rgba(36,36,40,' + al + ')');
    g.addColorStop(1, 'rgba(36,36,40,0)');
    c.fillStyle = g;
    c.fillRect(x0 - G.cam * par, -150.5, x1 - x0, 60);
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 180 + 96 - G.cam * par + (i % 3) * 20,
      y = -206 + (i % 2) * 4;
    Pen.glow(x, y, 6, 4, 0.4 * al, COL.warm);
  } // far windows, lit
  c.restore();
}

// ---------- the garage, next to the house, the door rolled up. a bare bulb, a pegboard of tools he has never used, and jess's old bike, upside down ----------
function drawGarage(p) {
  const c = Pen.c,
    x = X.garage,
    w = X.gW,
    h = 170,
    sw = Math.sin(RT * 1.3) * 0.07,
    cc = camC();
  // a flat roof, a lip of felt along the front, and the top of it showing a little: jess's spot (GROOF)
  const t = GROOF.y;
  inWorld(() => {
    if (x > cc) {
      F3([x - 10, 0, Z.house, x - 10, 0, Z.house + 120, x - 10, t, Z.house + 120, x - 10, t, Z.house], COL.paper, p);
      L3([x - 10, 0, Z.house + 120, x - 10, t, Z.house + 120, x - 10, t, Z.house], p, { w: 1.3, seed: 1000, al: 0.6 });
    }
    const top = [x - 14, t, Z.house, x + w + 12, t, Z.house, x + w + 12, t, Z.house + 120, x - 14, t, Z.house + 120];
    F3(top, COL.paper, p);
    shade(P3(top), p, { gap: 7, seed: 1005, slant: 0.2, al: 0.2 * p });
    L3([x - 14, t, Z.house + 120, x + w + 12, t, Z.house + 120], p, { w: 1.3, seed: 1006, al: 0.55 });
  });
  {
    const gw = [x - 10, 0, x - 10, t, x + w + 8, t, x + w + 8, 0];
    Pen.fill(gw, COL.paper, p);
    shade([x - 10, -h - 8, x + w + 8, -h - 8, x + w + 8, -h + 2, x - 10, -h + 2], p, { gap: 7, seed: 1003 });
  }
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], '#221f20', p);
  POOLS.push([x + w * 0.5, w * 0.7]);
  PL([x - 14, t, x + w + 12, t], p, { w: 2.8, seed: 1001, j: 0.8, al: 0.95 });
  PL([x - 14, t + 6, x + w + 12, t + 6], p, { w: 1.4, seed: 1008, al: 0.6 }); // the felt lip
  PL([x + w * 0.3, t - 0.5, x + w * 0.8, t - 0.5], p, { w: 1.3, col: COOL, seed: 1009, al: 0.4 });
  PL([x - 10, 0, x - 10, t], p, { w: 2, seed: 999 });
  PL([x + w + 8, 0, x + w + 8, t], p, { w: 2, seed: 998 });
  // inside: warm, and a bit of a mess
  const on = clamp((p - 0.5) * 2, 0, 1),
    m = 12;
  Pen.glow(x + w * 0.5, -90, 190, 120, 0.44 * on, COL.warm);
  c.globalAlpha = 0.34 * on * Pen.fade;
  c.fillStyle = '#e6c590';
  c.fillRect(x + m, -h + 22, w - m * 2, h - 22);
  c.globalAlpha = 1;
  PL([x + 20, -140, x + 104, -140, x + 104, -84, x + 20, -84], p, { close: true, w: 1.4, seed: 1002, al: 0.7 }); // the pegboard
  PL([x + 30, -132, x + 30, -106, x + 25, -103, x + 35, -103], p, { w: 1.6, seed: 1003 });
  PL(Pen.arc(x + 60, -118, 9, 9, 0, TAU, 9), p, { w: 1.4, seed: 1004, close: true });
  PL([x + 80, -134, x + 94, -96], p, { w: 1.6, seed: 1005 }); // hammer, tape, saw
  PL([x + 126, -118, x + 222, -118], p, { w: 1.6, seed: 1006 });
  for (let i = 0; i < 3; i++)
    PL([x + 136 + i * 26, -118, x + 136 + i * 26, -138, x + 154 + i * 26, -138, x + 154 + i * 26, -118], p, { w: 1.3, seed: 1007 + i, al: 0.8 }); // a shelf of paint tins
  // the bulb, on its cord. it swings a little
  const bx = x + 118 + Math.sin(sw) * 40,
    by = -h + 22 + Math.cos(sw) * 40;
  PL([x + 118, -h + 22, bx, by], p, { w: 1.3, seed: 1010 });
  Pen.glow(bx, by + 6, 54, 48, 0.5 * on, COL.warm);
  Pen.shape(Pen.oval(bx, by + 6, 5.5, 7, 8, 1011, 0.1), { kind: 'pencil', w: 1.6, seed: 1012, p, fill: on > 0.3 ? '#f6e2b6' : '#2a2a2e', fal: p });
  drawBike(p);
  // the door, rolled up, and the frame
  PL([x, 0, x, -h, x + w, -h, x + w, 0], p, { w: 2.2, seed: 1013 });
  for (let i = 0; i < 3; i++) PL([x + 3, -h + 6 + i * 6, x + w - 3, -h + 6 + i * 6], p, { w: 1.2, seed: 1014 + i, al: 0.7 });
  Pen.glow(x + w * 0.5, 14, w * 1.1, 40, 0.32 * on, COL.warm); // light out onto the driveway
  // a ladder up the side of it. that's how
  inWorld(() => {
    const a = [x - 30, 0, Z.house - 34],
      b = [x - 16, t - 12, Z.house - 2];
    for (const dx of [-7, 7]) L3([a[0] + dx, a[1], a[2], b[0] + dx, b[1], b[2]], p, { w: 1.7, seed: 1020 + dx });
    for (let i = 1; i < 10; i++) {
      const k = i / 10.5;
      L3([lerp(a[0], b[0], k) - 7, lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[0], b[0], k) + 7, lerp(a[1], b[1], k), lerp(a[2], b[2], k)], p, {
        w: 1.2,
        seed: 1030 + i,
        al: 0.8
      });
    }
  });
}
// a kid's bike, upside down on its seat and handlebars. streamers. a bell. the back wheel has a wobble nobody can fix
function drawBike(p) {
  const B = G.bike,
    x0 = X.garage + 150,
    x1 = X.garage + 204,
    y = -66,
    r = 20;
  PL([x0, y, x0 + 12, -19, x1 - 8, -21, x1, y], p, { w: 1.8, seed: 1030 });
  PL([x0 + 12, -19, x0 + 13, -4], p, { w: 1.8, seed: 1031 });
  PL([x0 + 6, -4, x0 + 22, -3], p, { w: 2.8, seed: 1032 }); // frame, seat
  PL([x1 - 8, -21, x1 - 5, -5, x1 - 13, -3, x1 + 5, -4], p, { w: 1.8, seed: 1033 }); // the bars
  for (let i = 0; i < 2; i++) {
    const t = RT * 2.1 + i * 1.7,
      ex = x1 + (i ? 5 : -13),
      sx1 = ex + Math.sin(t) * 2.5 + B.w * 0.3 * (i ? 1 : -1),
      sy1 = 9 + Math.cos(t * 1.3) * 1.5;
    PL([ex, -3, sx1, sy1 - 3, sx1 + (i ? 4 : -4), sy1 + 4], p, { w: 1.6, col: COL.blue, seed: 1034 + i, j: 0.5 });
  } // streamers
  Pen.dot(x1 - 4, -12, 2.3, '#d9d2c0', p * 0.8); // the bell
  for (const [wx, k] of [
    [x0, 1],
    [x1, 0]
  ]) {
    // wheels. the back one is the one he's fixing
    const wob = k * Math.sin(B.rot) * 4.5 * clamp(Math.abs(B.w) / 3, 0.15, 1),
      pts = Pen.oval(wx, y, r + wob * 0.3, r - Math.abs(wob) * 0.2, 16, wx | 0, 0.03);
    PL(pts, p, { close: true, w: 2, seed: (wx | 0) + 1 });
    for (let s = 0; s < 3; s++) {
      const a = B.rot * (k ? 1 : 0.15) + (s * Math.PI) / 3;
      PL([wx - Math.cos(a) * r, y - Math.sin(a) * r, wx + Math.cos(a) * r, y + Math.sin(a) * r], p, { w: 1, seed: (wx | 0) + 3 + s, al: 0.7 });
    }
    Pen.dot(wx, y, 2.3, COL.pencil, p);
  }
  // a headlamp on the bars, a lump of chalk. lit (B.lamp) when it runs: a pool of light on the garage floor
  const lx = x1 + 9,
    ly = -11,
    la = clamp(B.lamp || 0, 0, 1);
  if (la > 0.01) {
    Pen.glow(lx, ly, 46, 30, 0.55 * la * p, COL.warm);
    Pen.glow(lx + 40, 2, 70, 12, 0.35 * la * p, COL.warm);
  }
  Pen.shape(Pen.oval(lx, ly, 3.4, 4.2, 7, 1040, 0.1), { kind: 'pencil', w: 1.5, seed: 1041, p, fill: la > 0.3 ? '#f6e2b6' : '#2a2a2e', fal: p });
  PL([x1 + 2, -6, lx - 2, ly + 1], p, { w: 1.2, seed: 1042 });
}

// ---------- jess's house. two floors, set back behind the lawn, windows lit. through them you see a bit of inside, and sometimes jess ----------
function drawJessHouse(p) {
  const c = Pen.c,
    x = X.house,
    w = X.hW,
    h = HOUSE.h,
    S = G.S,
    sh = S.shake ? clamp(1 - (RT - S.shake) / 0.3, 0, 1) : 0,
    cc = camC(),
    peak = x + w * 0.55;
  if (x + w < cc)
    inWorld(() => {
      F3([x + w, 0, Z.house, x + w, 0, Z.house + 150, x + w, -h, Z.house + 150, x + w, -h, Z.house], COL.paper, p);
      L3([x + w, 0, Z.house + 150, x + w, -h, Z.house + 150, x + w + 14, -h, Z.house + 150], p, { w: 1.3, seed: 1140, al: 0.6 });
      L3([peak, -h - HOUSE.roof, Z.house, peak, -h - HOUSE.roof, Z.house + 150], p, { w: 1.4, seed: 1139, al: 0.7 });
    });
  const wall = [x, 0, x, -h, x + w, -h, x + w, 0],
    gable = [x - 16, -h, peak, -h - HOUSE.roof, x + w + 16, -h],
    chim = [x + w * 0.8, -h - 50, x + w * 0.8, -h - 110, x + w * 0.8 + 28, -h - 110, x + w * 0.8 + 28, -h - 28];
  Pen.fill(chim, COL.paper, p);
  Pen.fill(wall, COL.paper, p);
  Pen.fill(gable, COL.paper, p);
  eaves(x, w, h, 16, peak, HOUSE.roof, p, 1141);
  PL(chim, p, { w: 2.2, seed: 1142 });
  shade([x + w * 0.8, -h - 108, x + w * 0.8 + 10, -h - 108, x + w * 0.8 + 10, -h - 40, x + w * 0.8, -h - 48], p, { gap: 5, seed: 1149 }); // the roof, the chimney
  PL([x, -h, x, 0], p, { w: 2.2, seed: 1143 });
  PL([x + w, -h, x + w, 0], p, { w: 2.2, seed: 1144 });
  PL([x - 4, -h * 0.5 - 6, x + w + 4, -h * 0.5 - 6], p, { w: 1.3, seed: 1145, al: 0.4 });
  PL([x - 4, 0, x + w + 4, 0], p, { w: 2, seed: 1146, al: 0.8 }); // where the floors meet, the ground
  bed(x + 140, x + 270, p, 1147);
  bed(x + 300, x + 420, p, 1148); // her mum's flowers
  const on = clamp((p - 0.6) * 2.5, 0, 1);
  if (on <= 0) return;
  // the rooms, lit. the landing light comes on when somebody thunders down the stairs
  const W = [
    [HOUSE.bed, S.bedLit == null ? 0.8 : S.bedLit],
    [HOUSE.land, S.landLit || 0.3],
    [HOUSE.down, 0.9]
  ];
  for (const [r, lit] of W) {
    Pen.glow(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] * 1.7, r[3] * 1.4, 0.26 * on * lit, COL.warm);
    c.globalAlpha = Math.min(0.85, 0.66 * on * lit) * Pen.fade;
    c.fillStyle = LIT;
    c.fillRect(r[0], r[1], r[2], r[3]);
    c.globalAlpha = 1;
  }
  Pen.glow(HOUSE.down[0] + 52, 12, 130, 32, 0.24 * on, COL.warm);
  POOLS.push([HOUSE.down[0] + 52, 120]); // the front room's light, out on the lawn
  const dr = HOUSE.door,
    da = S.door ? S.door.a : 0; // the door open: a warm slab of hallway
  if (da > 0.02) {
    c.globalAlpha = 0.45 * on * clamp(da * 3, 0, 1) * Pen.fade;
    c.fillStyle = '#e6c590';
    c.fillRect(dr[0], dr[1], dr[2], dr[3]);
    c.globalAlpha = 1;
    Pen.glow(dr[0] + 32, -80, 90, 80, 0.25 * on * clamp(da * 2, 0, 1), COL.warm);
  }
  // what's inside: a poster in her room, a picture on the landing that does not like being thumped past, a lamp downstairs
  c.save();
  c.beginPath();
  for (const [r] of W) c.rect(r[0], r[1], r[2], r[3]);
  if (da > 0.02) c.rect(dr[0], dr[1], dr[2], dr[3]);
  c.clip();
  PL([1462, -282, 1484, -279, 1483, -250, 1461, -253], p, { close: true, w: 1.4, seed: 1150 });
  PL([1465, -273, 1478, -262], p, { w: 1.2, seed: 1151, al: 0.7 }); // a poster: a band nobody else likes
  {
    const pr = (S.frameR || 0) + sh * Math.sin(RT * 60) * 0.18;
    c.save();
    c.translate(1372, -262);
    c.rotate(pr);
    PL([-11, 0, 11, 0, 11, 17, -11, 17], p, { close: true, w: 1.4, seed: 1152 });
    PL([-6, 11, -2, 5, 3, 9, 7, 3], p, { w: 1.1, seed: 1153, al: 0.7 });
    c.restore();
  } // the picture, on its nail
  {
    const wb = S.lampWob ? clamp(1 - (RT - S.lampWob) / 1.2, 0, 1) : 0,
      lx = 1300 + wb * Math.sin(RT * 24) * 2.4,
      lt = 1 + wb * Math.sin(RT * 31) * 0.45;
    Pen.glow(lx, -122, 36, 30, 0.4 * on * lt, COL.warm);
    PL([lx - 9, -130, lx + 9, -130, lx + 6, -114, lx - 6, -114], p, { close: true, w: 1.4, seed: 1155 });
    PL([lx, -114, 1300, -66], p, { w: 1.3, seed: 1156 });
  } // a lamp
  const j = G.jess;
  if (j.inside) DRAW.jess(j); // jess, running through
  c.restore();
  for (const [r] of W) {
    PL([r[0], r[1], r[0] + r[2], r[1], r[0] + r[2], r[1] + r[3], r[0], r[1] + r[3]], p, { close: true, w: 1.8, seed: (r[0] | 0) + 7 });
    PL([r[0] - 6, r[1] + r[3] + 3, r[0] + r[2] + 6, r[1] + r[3] + 3], p, { w: 2, seed: (r[0] | 0) + 8 });
  }
  PL([HOUSE.down[0] + 52, HOUSE.down[1], HOUSE.down[0] + 52, HOUSE.down[1] + HOUSE.down[3]], p, { w: 1.3, seed: 1160 });
  // her window slides up when she opens it
  {
    const r = HOUSE.bed,
      o = S.sash || 0,
      sy = r[1] + r[3] / 2 - o * r[3] * 0.45;
    PL([r[0], sy, r[0] + r[2], sy], p, { w: 1.7, seed: 1161 });
  }
  // the front door. it swings open on its left hinge (from the front, it gets thinner), and it bounces
  {
    const hw = dr[2] * Math.cos(Math.min(1.45, da)),
      dx = dr[0],
      b = -24;
    Pen.shape([dx, b, dx, b - dr[3], dx + hw, b - dr[3] - da * 5, dx + hw, b + da * 3], { col: WL, w: 2, seed: 1163, p, fill: '#202024' });
    if (hw > 8) Pen.dot(dx + hw - 7, b - 66, 2, COL.pencil, p);
  }
  PL([dr[0] - 6, dr[1], dr[0] + dr[2] + 6, dr[1]], p, { w: 1.6, seed: 1164 }); // the frame
  porchLight(dr[0] + dr[2] + 22, dr[1] + 10, on, 1170);
}
// the mailbox, by the pavement. chalk, because people lean on it
function drawMailbox(p) {
  const S = G.S,
    k = S.mailWob ? Math.sin((RT - S.mailWob) * 26) * Math.exp(-(RT - S.mailWob) * 5) * 0.07 : 0,
    c = Pen.c;
  c.save();
  c.translate(X.mail, 0);
  c.rotate(k);
  Pen.line([0, 0, 0.5, -40], { w: 3, seed: 1262, p });
  Pen.shape([-10, -40, -10, -50, -6, -55, 6, -55, 10, -50, 10, -40], { w: 2.4, seed: 1263, p });
  Pen.line([10, -46, 13, -46, 13, -56, 18, -54, 13, -52], { w: 1.8, col: COL.dad, seed: 1264, j: 0.2, p }); // the flag
  Hand.write(c, '10', 0, -42.5, 10, null, { align: 'center', al: 0.85 * p * Pen.fade });
  c.restore();
}

