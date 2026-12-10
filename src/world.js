'use strict';
// the street, one evening, seen from the pavement. in front: the pavement she walks on, the kerb, lamps. then the front yards: lawn, a path,
// a fence, something silly. at the back, the houses, each on its own porch. further back is smaller, higher and fainter (DEPTH in cast.js).
// drawn in pencil, with as few lines as it can get away with: the light does the rest. nothing exists until cleo gets near it.

const X = {
  // where things are along the street. for things at the back, x is on their own plane
  home: -250,
  lamp1: 300,
  crack: 520,
  peb: 640,
  lamp2: 744,
  gStop: 870,
  garage: 790,
  gW: 250,
  house: 1070,
  hW: 440,
  door: 1150,
  mail: 1226,
  yard: 1272,
  dog: 1700, // the dog's house (on its own plane), its yard in front behind a low fence along the pavement
  dogF: [1655, 1975], // the fence, along the pavement: the dog can go as far as its corner
  dogStop: 1790, // where they stop at the fence
  soda: 2040, // jess finds a can of soda in her back pocket
  bush: 2572, // the big bush on toby's lawn, by the pavement. something lives in it
  toby: 2640, // toby's house (on its own plane)
  tStop: 2680, // where they stop, on the pavement, and look at it
  klein: 3000, // mrs. klein's house (on its own plane). her side yard, the tree and the tree house are to its right
  kStop: 3300, // where they stop, at the foot of her side path
  quiet: 3760, // the quiet house, at the end of the street (on its own plane). nobody looks after it
  gate: 3866, // its low iron gate, in the railings along the pavement: the latch side (the hinge is at X.gate + QG.w)
  qLamp: 3984, // the street lamp outside it. it's out
  edge: 4300
};
// mrs. klein's side yard: raised a few steps above the street. the path runs up from the pavement (x on its own plane), three steps, then on top
const KL = {
  path: [3320, 3360], // the side path, straight back from the pavement
  steps: 62, // the first step's front, in depth. three steps of 8 deep and 8 high
  wall: 86, // the yard's front wall (z): the top of the steps
  yy: -24, // the yard's ground
  yard: [3300, 3570], // the raised yard, from her house along
  trunk: 3440, // the tree, and its ladder on the near side
  tz: 210,
  ladder: 3416, // where a climber stands, facing the trunk
  lz: 202,
  plat: -184, // the tree house floor, on the tree's plane
  rung: 16
};
// natalie's: a narrow two-storey house squeezed in before toby's, her window upstairs over a low porch roof. she climbs out of it.
// win: her window on the house's plane [x, y, w, h]; top: the porch roof's front edge (lower than the others); wag: where the wagon waits, under the hedge
const NAT = {
  x: 2424,
  w: 194,
  h: 300,
  roof: 100,
  porch: [2446, 2556],
  steps: [2484, 2520],
  top: -150,
  win: [2472, -234, 56, 48],
  hedge: [2404, 2492],
  wag: { x: 2452, z: 40 }
};
// ?full: the old evening (the dog, the soda, toby, the missing things). without it the game is the new one: jess's house, natalie's window
// next door, and following her along the street from cover to cover. her house then stands right after jess's, where the dog's was
const FULL = new URLSearchParams(location.search).has('full');
const CLEO0 = FULL ? 0 : 620; // where cleo starts: the new game starts her a short walk from jess's
const NAT_OLD = NAT.x; // where her house stood: in the new game a plain narrow house stands there instead
if (!FULL) {
  const d = 1580 - NAT.x;
  NAT.x += d;
  NAT.porch = NAT.porch.map(x => x + d);
  NAT.steps = NAT.steps.map(x => x + d);
  NAT.hedge = NAT.hedge.map(x => x + d);
  NAT.win[0] += d;
  NAT.wag.x += d;
}
// cover on natalie's way, the new game only: street things at the kerb you can crouch behind. x0..x1 on their own plane z (in front of the
// pavement, so they're drawn over a girl tucked in at their left end; natalie walks at NZ, behind them). kind: what it is (hideThing)
const NZ = 8;
const HIDES = FULL
  ? []
  : [
      { kind: 'bins', x0: 1536, x1: 1614, z: -12 },
      { kind: 'trunk', x0: 1800, x1: 1844, z: -16 },
      { kind: 'car', x0: 2050, x1: 2272, z: -26 },
      { kind: 'post', x0: 2448, x1: 2486, z: -12 },
      { kind: 'boxes', x0: 2700, x1: 2778, z: -10 },
      { kind: 'skip', x0: 2950, x1: 3064, z: -14 },
      { kind: 'van', x0: 3210, x1: 3436, z: -30 },
      { kind: 'bins', x0: 3660, x1: 3738, z: -12 },
      { kind: 'trunk', x0: 3920, x1: 3964, z: -16 },
      { kind: 'boxes', x0: 4130, x1: 4206, z: -10 }
    ];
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
  const vx = G.cleo.x;
  for (const it of ITEMS)
    if (it.r < 1) {
      const s = itemSpan(it);
      if (s[0] < vx + REACH && s[1] > vx - REACH * 2) it.r = Math.min(1, it.r + dt / it.dur);
    }
  // the first lamp has been waiting for her. it comes on as she gets there, after a think about it
  const L = G.lamp;
  if (!L.t && vx > X.lamp1 - 60) {
    L.t = RT;
    Snd.sfx('hum');
  }
  const W = G.bike;
  if (W.run) W.w = 17; // running: the battery's back in, the wheel going round by itself
  W.rot += W.w * dt;
  W.w *= Math.pow(0.55, dt); // the wheel, spun, slowing
  const ls = G.lsw || (G.lsw = { a: 0, v: 0 }),
    wn = windX();
  ls.v += (wn * 0.05 - ls.a * 70 - ls.v * (Math.abs(wn) > 0.1 ? 3 : 10)) * dt;
  ls.a += ls.v * dt; // the lamps lean in the wind, and spring back
  stepLeaves(dt);
}

// ---------- the car, the wind, the leaves (the "our story" beat) ----------
// a car on the road in front of us, going right to left, fast: a streak of chalk with lit windows. car: { t0, x0, x1, dur, z }
const carX = k => {
  const c = G.car;
  return lerp(c.x0, c.x1, k);
};
function drawCar(car) {
  const c = Pen.c,
    k = (RT - car.t0) / car.dur;
  if (k > 1.25) return;
  const x = carX(Math.min(k, 1.25)),
    s = k > 1 ? 1 - (k - 1) * 3 : 1,
    bob = Math.sin(RT * 40) * 0.5;
  c.save();
  c.translate(x, bob);
  // its lights first, on the dark road ahead of it: two long cones
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [dy, w] of [
    [-2, 16],
    [4, 22]
  ]) {
    const g = c.createLinearGradient(0, 0, -300, 0);
    g.addColorStop(0, `rgba(${COL.warm},${0.3 * s})`);
    g.addColorStop(1, `rgba(${COL.warm},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(2, -15 + dy * 0.3);
    c.lineTo(-300, dy - w);
    c.lineTo(-300, dy + w);
    c.lineTo(2, -11 + dy * 0.3);
    c.closePath();
    c.fill();
  }
  c.restore();
  if (s < 1) {
    const r = 4 * Math.max(0.2, s);
    Pen.glow(170, -22, 20 * s + 4, 12 * s + 3, 0.6, '255,70,50');
    Pen.dot(170, -22, r, '#ff5a46', 1);
    c.restore();
    return;
  } // gone: just its tail lights, shrinking
  c.transform(1.12, 0, 0.24, 1, 0, 0); // stretched, and leaning into its own speed
  // chalk, like everything else: an outline on the board, sketched in, smeared where it's been
  const body = [0, -10, 4, -22, 44, -27, 64, -45, 114, -46, 142, -29, 170, -26, 174, -10, 168, -1, 0, -2];
  Pen.fill(body, COL.paper, 0.94);
  Pen.hatch(body, { gap: 5, w: 1.2, col: WL, seed: 1901, al: 0.3, slant: 0.45 });
  for (const o of [9, 20])
    Pen.line(
      body.map((v, i) => (i % 2 ? v : v + o)),
      { close: true, w: 1.3, col: WL, seed: 1920 + o, j: 1.2, al: 0.3 - o * 0.009 }
    );
  Pen.line(body, { close: true, w: 2.4, col: WL, seed: 1902, j: 0.9 });
  Pen.line([46, -26, 140, -28], { w: 1.2, col: WL, seed: 1904, j: 0.6, al: 0.6 });
  Pen.line([92, -26, 93, -4], { w: 1.1, col: WL, seed: 1906, j: 0.5, al: 0.5 });
  for (const wp of [
    [68, -42, 88, -42, 88, -30, 52, -30],
    [92, -42, 110, -42, 126, -30, 92, -30]
  ]) {
    Pen.fill(wp, LIT, 0.6);
    Pen.line(wp, { close: true, w: 1.5, col: WL, seed: 1903 + wp[0], j: 0.5 });
  } // lit windows: somebody in there, going somewhere
  for (const wx of [34, 140]) {
    // wheels: scribbled round and round, too fast to see
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const t = (k / 30) * TAU * 2.3,
        r = 9 + (k % 4) * 0.7;
      pts.push(wx + Math.cos(t) * r * 1.15, -4 + Math.sin(t) * r * 0.9);
    }
    Pen.fill(Pen.oval(wx, -4, 10.5, 9.5, 10, 1905 + wx, 0.1), '#141417', 0.9);
    Pen.line(pts, { w: 1.4, col: WL, seed: 1930 + wx, j: 0.8, al: 0.85 });
    Pen.line([wx - 3, -7, wx + 16, -7], { w: 1, col: WL, seed: wx, al: 0.5 });
    Pen.line([wx - 1, -1, wx + 18, -1], { w: 1, col: WL, seed: wx + 1, al: 0.45 });
  }
  Pen.glow(2, -14, 26, 14, 0.8, COL.warm);
  Pen.dot(3, -14, 3, '#fff2d6', 1);
  Pen.glow(170, -22, 16, 10, 0.55, '255,70,50');
  Pen.dot(169, -22, 2.4, '#ff5a46', 1);
  c.restore();
  // speed lines, trailing behind it
  for (let i = 0; i < 7; i++) {
    const y = -44 + i * 6.5,
      L = 70 + ((i * 53) % 110),
      x0 = x + 176 + (i % 3) * 8;
    Pen.line([x0, y, x0 + L, y + 0.5], { w: 1.4 - i * 0.06, col: WL, seed: 1910 + i, al: 0.7 - (i % 3) * 0.15, j: 0.4 });
  }
}
// where the car's lights are falling on someone at x on the pavement (0..1)
function carLight(x) {
  const car = G.car;
  if (!car) return 0;
  const k = (RT - car.t0) / car.dur;
  if (k > 1) return 0;
  const cx = proj(carX(k), 0, car.z).x,
    d = cx - x;
  return d < -30 || d > 320 ? 0 : clamp(1 - Math.abs(d - 90) / 230, 0, 1);
}
// leaves: chalk outlines, picked up off the lawn and the pavement, spun round and dropped
const LEAFC = ['#d8c48a', '#a8c49a', '#d4a27c', '#c8b878'];
function spawnLeaves(cx, n) {
  // round her: half in front, half behind, slowly carried along
  G.leaves = G.leaves || [];
  const r = Math.random;
  for (let i = 0; i < n; i++) {
    const z = i % 2 ? -12 + r() * 8 : 8 + r() * 34;
    G.leaves.push({
      x: cx - 34 + r() * 76,
      y: 0,
      z,
      cx: 0,
      cy: 0,
      ph: r() * TAU,
      w: (4.5 + r() * 4) * (r() < 0.5 ? -1 : 1),
      rad: 22 + r() * 30,
      h: 0,
      hm: 15 + r() * 105,
      vx: 6 + r() * 16,
      rot: r() * TAU,
      rs: (8 + r() * 14) * (r() < 0.5 ? -1 : 1),
      fl: r() * TAU,
      fs: 6 + r() * 10,
      sz: 5 + r() * 3,
      col: LEAFC[i % 4],
      seed: 2000 + i,
      mode: 'swirl',
      t0: RT + r() * 0.25
    });
  }
}
function stepLeaves(dt) {
  const Ls = G.leaves;
  if (!Ls) return;
  const wn = windX();
  for (const l of Ls) {
    if (RT < l.t0) continue;
    if (l.mode === 'swirl') {
      // up, round, and along with the wind
      if (!l.cx) {
        l.cx = l.x;
        l.cy = 0;
      }
      l.cx += wn * l.vx * dt;
      l.h = approach(l.h, l.hm, dt * 150);
      l.ph += l.w * dt;
      l.x = l.cx + Math.cos(l.ph) * l.rad;
      l.y = -l.h + Math.sin(l.ph) * l.rad * 0.6;
      l.rot += l.rs * dt;
      l.fl += l.fs * dt;
      if (Math.abs(G.wind.x) < 0.15) {
        l.mode = 'fall';
        l.vx0 = -Math.sin(l.ph) * l.rad * l.w * 0.3;
      }
    } else if (l.mode === 'fall' || l.mode === 'head') {
      // down, slowly, rocking. one of them has somewhere to be
      l.vx0 = (l.vx0 || 0) * Math.pow(0.05, dt);
      l.x += (l.vx0 + Math.sin(RT * 2.6 + l.seed) * 16) * dt;
      l.y += (22 + Math.sin(RT * 3.1 + l.seed) * 8) * dt;
      l.rot = l.rot * Math.pow(0.3, dt) + Math.sin(RT * 3 + l.seed) * 0.5 * dt * 2;
      l.fl = approach(l.fl % TAU, 0, dt * 2);
      if (l.mode === 'head') {
        const h = headAt(G.cleo);
        l.x = approach(l.x, h.x - 2, dt * 30);
        if (l.y >= h.y - 19) {
          l.mode = 'hat';
          l.dx = l.x - h.x;
          l.fl = 0;
          Snd.sfx('tick');
        }
      } else if (l.y >= 0) {
        l.y = 0;
        l.mode = 'rest';
        l.fl = 1.25;
      }
    } else if (l.mode === 'hat') {
      const h = headAt(G.cleo);
      l.x = h.x + l.dx;
      l.y = h.y - 19;
      l.rot = approach(l.rot, -0.75, dt * 3);
    }
  }
}
function drawLeaf(l) {
  const c = Pen.c,
    s = l.sz;
  c.save();
  c.translate(l.x, l.y);
  c.rotate(l.rot);
  c.scale(Math.cos(l.fl) * 0.8 + (Math.cos(l.fl) < 0 ? -0.2 : 0.2), l.mode === 'rest' ? 0.45 : 1);
  Pen.line([-s, 0, -s * 0.3, -s * 0.5, s * 0.55, -s * 0.36, s * 1.1, 0, s * 0.5, s * 0.4, -s * 0.35, s * 0.45], {
    close: true,
    w: 1.9,
    col: l.col,
    seed: l.seed,
    j: 0.35,
    al: l.mode === 'rest' ? 0.7 : 1
  });
  Pen.line([-s * 1.5, 0.3, s * 0.8, 0], { w: 1.3, col: l.col, seed: l.seed + 1, j: 0.2, al: 0.8 });
  c.restore();
}
// the flyer, on its way in: tumbling on what's left of the wind, to her face. fly: { t0, dur, x0, y0 }
function drawFly(f) {
  const v = G.cleo,
    k = clamp((RT - f.t0) / f.dur, 0, 1),
    h = headAt(v),
    tx = h.x + 6 * v.f,
    ty = h.y + 3,
    e = k * k * (3 - 2 * k) * 0.4 + k * 0.6;
  const x = lerp(f.x0, tx, e),
    y = lerp(f.y0, ty, e) - Math.sin(k * Math.PI) * 40 + Math.sin(k * 11) * 6 * (1 - k),
    c = Pen.c;
  c.save();
  c.translate(x, y);
  c.rotate((1 - k) * 7.5 + Math.sin(k * 9) * 0.3);
  c.scale(Math.cos((1 - k) * 9) * 0.9 + 0.1 * Math.sign(Math.cos((1 - k) * 9)), 0.7 + 0.3 * k);
  flyer(31, 35, { sd: 900 + (Math.floor(k * 8) % 2) });
  c.restore();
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
  lit *= Pen.pw; // the power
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
    POOLS.push([x + w / 2, w * 0.9, Pen.pw]);
  } // a pool of it on the ground below
  if (o.tv && Pen.pw > 0.5) {
    const f = 0.5 + 0.3 * Math.sin(RT * 7.3) + 0.2 * Math.sin(RT * 17.1 + 1) + (Math.sin(RT * 1.7) > 0.9 ? 0.4 : 0);
    c.globalAlpha = 0.34 * p * f * Pen.fade;
    c.fillStyle = '#8fb0e8';
    c.fillRect(x, y, w, h);
    c.globalAlpha = 1;
    Pen.glow(x + w / 2, y + h / 2, w * 1.2, h * 1.2, 0.14 * f * p, '150,180,240');
  }
  if (o.fig && lit && (WINDOW_PEOPLE || o.fig === 'marking' || o.fig === 'kleinWin')) windowFig(o.fig, x, y, w, h, p); // only mrs. klein, who is in the story
  if (lit) glint(x + w / 2, y + h, 0.7 * lit * p, w);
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
// ---------- people in the windows: somebody at home, doing something ordinary, slowly. nobody out here notices ----------
// each is a dark soft shape against the warm glass, drawn in the same chalk (a fill, and a rough edge in the same dark), clipped to the pane.
// a loop is a list of keys: [time, value, value, ...], the last key's time is the loop's length and its values the first's. eased pose to pose
const FIG = '#3a2b21';
function kf(t, K) {
  const T = K[K.length - 1][0];
  t = ((t % T) + T) % T;
  let i = 0;
  while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    u = ease(clamp((t - a[0]) / (b[0] - a[0] || 1), 0, 1)),
    o = [];
  for (let k = 1; k < a.length; k++) o.push(lerp(a[k], b[k], u));
  return o;
}
// a dark shape: filled, with a chalk edge in the same dark so it isn't a clean cut-out
function fBlob(pts, p, sd, al) {
  Pen.fill(pts, FIG, 0.82 * p * (al || 1) * Pen.fade);
  Pen.line(pts, { col: FIG, w: 1.6, j: 0.9, close: true, seed: sd, al: 0.9 * p * (al || 1) });
}
const fLimb = (pts, p, w, sd, al) => Pen.line(pts, { col: FIG, w, j: 0.5, seed: sd, al: 0.95 * p * (al || 1) });
// a head: a lumpy oval, a nose if it's side on (f: -1 left, 1 right, 0 facing us), a bit of hair
function fHead(x, y, r, f, p, sd, al) {
  const q = Pen.oval(x, y, r * 0.92, r, 12, sd, 0.08);
  if (f) {
    const n = f > 0 ? 0 : 6; // the point at the front
    q[n * 2] = x + f * r * 1.12;
    q[n * 2 + 1] = y + r * 0.15;
  }
  fBlob(q, p, sd, al);
}
// a body from the shoulders down: shoulder line at y, half width sw, down to y1 (below the sill, clipped). lean: the top moves sideways
function fBody(x, y, sw, y1, lean, p, sd, al) {
  const l = lean;
  fBlob(
    [
      x - sw * 0.95 + l * 0.8,
      y + 10,
      x - sw * 0.82 + l,
      y + 2.5,
      x - sw * 0.42 + l,
      y - 1,
      x + sw * 0.42 + l,
      y - 1,
      x + sw * 0.82 + l,
      y + 2.5,
      x + sw * 0.95 + l * 0.8,
      y + 10,
      x + sw * 0.86,
      y1,
      x - sw * 0.86,
      y1
    ],
    p,
    sd,
    al
  );
}
// an arm: shoulder, elbow, hand. the elbow bends out (side: -1 / 1)
function fArm(sx0, sy0, hx, hy, len, side, p, w, sd, al) {
  const dx = hx - sx0,
    dy = hy - sy0,
    d = Math.hypot(dx, dy) || 1,
    k = Math.sqrt(Math.max(0, len * len - (d * d) / 4)),
    ex = (sx0 + hx) / 2 - (dy / d) * k * side,
    ey = (sy0 + hy) / 2 + (dx / d) * k * side;
  fLimb([sx0, sy0, ex, ey, hx, hy], p, w, sd, al);
  Pen.dot(hx, hy, w * 0.55, FIG, 0.9 * p * (al || 1));
}
const WINDOW_PEOPLE = 0; // the people in lit windows along the street: the owner had them built, then took them out ("it looks better without them"). 1 brings them back
function windowFig(kind, x, y, w, h, p) {
  const c = Pen.c;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  FIGS[kind](x, y, w, h, p, RT);
  c.restore();
}
const FIGS = {
  // at the kitchen sink: scrubbing, a plate lifted out, shaken off, into the rack below the sill, back to it
  dishes(x, y, w, h, p, t) {
    // keys: body lean, head down, right hand x, right hand y, plate on (0/1), plate tilt
    const k = kf(t + 3, [
        [0, 0, 3, 6, 40, 0, 0],
        [2.6, 0, 3, 6, 40, 0, 0],
        [3.4, -1, 1.5, 3, -2, 1, 0.2],
        [4.6, -1, 1, 4, -4, 1, 0.5],
        [4.85, -1, 1, 5, -3, 1, 0.1],
        [5.1, -1, 1, 4, -4, 1, 0.5],
        [5.35, -1, 1, 5, -3, 1, 0.1],
        [5.9, -1, 1.5, 5, -3, 1, 0.3],
        [6.9, 2, 2, 22, 10, 1, 1],
        [7.4, 2, 2.5, 22, 18, 0, 1],
        [8.4, 0, 3, 6, 40, 0, 0],
        [12, 0, 3, 6, 40, 0, 0]
      ]),
      sc = k[4] < 0.5 ? Math.sin(t * 5.2) : 0, // scrubbing: the shoulders work
      cx = x + w * 0.42 + k[0] + sc * 0.8,
      sy = y + h * 0.56,
      br = Math.sin(t * 1.4) * 0.5;
    fBody(cx, sy + br, 13, y + h + 4, sc * 0.6, p, 7101);
    fHead(cx + k[0] * 0.3 + sc * 0.4, sy - 11 + k[1] + br, 7.2, 0, p, 7102);
    // the left hand stays down in the water; the right comes up with a plate
    fArm(cx - 11, sy + 2, cx - 7 + sc * 2, y + h + 6, 13, -1, p, 4, 7103);
    const hx = cx + k[2],
      hy = sy + k[3];
    fArm(cx + 11, sy + 2, hx, hy, 12, 1, p, 4, 7104);
    if (k[4] > 0.5) {
      const tl = k[5],
        rx = lerp(9, 2.5, tl),
        ry = lerp(3, 9, tl),
        px = hx + 2,
        py = hy - 2;
      Pen.fill(Pen.oval(px, py, rx, ry, 10, 7105, 0.05), FIG, 0.7 * p * Pen.fade);
      Pen.line(Pen.oval(px, py, rx, ry, 10, 7105, 0.05), { col: FIG, w: 1.3, close: true, seed: 7106, al: 0.85 * p });
      if (k[3] < 0) for (let i = 0; i < 2; i++) Pen.dot(px - 3 + i * 5, py + ry + 2 + ((t * 30 + i * 7) % 8), 0.8, FIG, 0.5 * p); // drips
    }
    // the tap, at the front of the sink
    fLimb([x + w * 0.2, y + h + 1, x + w * 0.2, y + h - 10, x + w * 0.22 + 4, y + h - 12, x + w * 0.22 + 7, y + h - 8], p, 2, 7107);
  },
  // in the armchair in front of the telly: watching, dozing off, the head going, a jerk awake, the remote
  telly(x, y, w, h, p, t) {
    // keys: head forward, head down, arm up (0..1)
    const k = kf(t, [
        [0, 0, 0, 0],
        [4, 0, 0, 0],
        [7.5, -2, 5, 0],
        [9.5, -3, 7, 0],
        [9.75, 1, -1.5, 0],
        [10.1, 0, 0.5, 0],
        [10.5, 0, 0, 0],
        [12, 0, 0, 0],
        [12.6, 0, 0, 1],
        [13.2, 0, 0, 1],
        [13.35, 0, 0, 0.85],
        [13.5, 0, 0, 1],
        [14.4, 0, 0, 0],
        [18, 0, 0, 0]
      ]),
      cx = x + w * 0.6,
      sy = y + h * 0.6,
      br = Math.sin(t * 1.1) * 0.6;
    // the chair: a high wing back behind him, an arm in front
    fBlob(
      [
        cx - 1,
        y + h + 2,
        cx,
        y + h * 0.5,
        cx + 3,
        y + h * 0.4,
        cx + 8,
        y + h * 0.35,
        cx + 15,
        y + h * 0.34,
        cx + 21,
        y + h * 0.4,
        cx + 24,
        y + h * 0.52,
        cx + 23,
        y + h * 0.66,
        cx + 25,
        y + h + 2
      ],
      p,
      7201,
      0.75
    );
    fBody(cx - 2, sy + br, 10, y + h + 4, -2, p, 7202);
    fHead(cx - 3 + k[0], sy - 11 + k[1] + br, 6.8, -1, p, 7203);
    fBlob([cx - 20, y + h + 2, cx - 19, y + h - 7, cx - 6, y + h - 8, cx - 4, y + h + 2], p, 7204, 0.9); // the chair's arm
    const a = k[2];
    fArm(cx - 8, sy + 3, lerp(cx - 14, cx - 22, a), lerp(y + h - 7, sy - 2, a), 9, -1, p, 3.4, 7205);
    if (a > 0.05) fLimb([lerp(cx - 14, cx - 22, a), lerp(y + h - 7, sy - 2, a), lerp(cx - 16, cx - 28, a), lerp(y + h - 8, sy - 4, a)], p, 2.6, 7206); // the remote
  },
  // a kid at a desk with a lamp: head on a hand, writing a bit, looking up at the ceiling for the answer, writing it, back on the hand
  desk(x, y, w, h, p, t) {
    // keys: head lift, head back, writing (0..1), propped (0..1)
    const k = kf(t + 2, [
        [0, 0, 0, 0, 1],
        [3.5, 0, 0, 0.6, 1],
        [6, 0, 0, 0.6, 1],
        [7, -4, -3, 0, 0],
        [9.5, -4, -3, 0, 0],
        [9.8, -3, 1, 0, 0],
        [10.1, -4, -1, 0, 0],
        [10.6, -1, 2, 1, 0],
        [12.6, -1, 2, 1, 0],
        [14, 0, 0, 0, 1],
        [17, 0, 0, 0, 1]
      ]),
      dy = y + h - 9, // the desk top
      cx = x + w * 0.42,
      sy = dy - 12,
      br = Math.sin(t * 1.3) * 0.4,
      lx = x + w * 0.74;
    // the lamp: a bendy arm, a shade, and its light on the desk
    Pen.glow(lx - 4, dy - 2, 14, 7, 0.5 * p, COL.warm);
    fLimb([lx + 4, dy, lx + 5, dy - 13, lx - 1, dy - 19], p, 1.6, 7301);
    fBlob([lx - 1, dy - 22, lx + 2, dy - 18, lx - 6, dy - 12, lx - 9, dy - 15], p, 7302);
    fLimb([x - 2, dy, x + w + 2, dy + 0.5], p, 2.6, 7303);
    fBody(cx + k[0] * 0.3, sy + br, 7, dy + 14, k[0] * 0.4, p, 7304);
    const hx = cx + 3 + k[0] * 0.2,
      hy = sy - 9 + k[0] + k[1] * 0.4 + br;
    fLimb([cx + k[0] * 0.3 + 1, sy + 1, hx - 1, hy + 3], p, 4.5, 7309); // the neck
    fHead(hx + k[1] * -0.3, hy, 5.6, 1, p, 7305);
    PL([hx - 4, hy - 5, hx - 1, hy - 7.5, hx + 2, hy - 6.5], p, { col: FIG, w: 1.6, seed: 7306, al: 0.8 }); // hair sticking up
    // the near arm: elbow on the desk, hand under the chin; or flat on the desk when the head is up
    const pr = k[3];
    fArm(cx + 2, sy + 1, lerp(cx + 8, hx + 2, pr), lerp(dy - 1, hy + 5, pr), 7.5, 1, p, 2.8, 7307);
    // the writing hand, scribbling a little
    const wr = k[2],
      wx = cx + 10 + Math.sin(t * 9) * 1.5 * wr + ((t * 1.3) % 3) * wr,
      wy = dy - 1.5 - Math.abs(Math.sin(t * 7)) * 1.2 * wr;
    fArm(cx - 1, sy + 1, wx, wy, 8, 1, p, 2.6, 7308, 0.85);
  },
  // two people slow dancing: holding on, a step and a sway, turning round a little at a time
  dance(x, y, w, h, p, t) {
    const step = 1.9,
      n = Math.floor(t / step),
      u = clamp((t - n * step) / 1.3, 0, 1),
      ph = (n + ease(u)) * (Math.PI / 4), // eight steps round
      cx = x + w * 0.5 + Math.sin(t * (Math.PI / step)) * 2,
      bob = Math.sin(u * Math.PI) * 1.2;
    const who = [
      { o: 0, r: 7.4, top: y + h * 0.3, sw: 12, sd: 7401 }, // the taller one
      { o: Math.PI, r: 6.8, top: y + h * 0.4, sw: 10.5, sd: 7411 }
    ];
    for (const m of who) {
      m.x = cx + Math.cos(ph + m.o) * 7.5;
      m.d = Math.sin(ph + m.o); // nearer, or further
    }
    who.sort((a, b) => a.d - b.d);
    for (const m of who) {
      const o = who[0] === m ? who[1] : who[0],
        tw = Math.sign(o.x - m.x) || 1, // towards the other one
        al = m.d < 0 ? 0.88 : 1,
        sy = m.top + 9.5 + bob;
      fBody(m.x, sy, m.sw, y + h + 4, tw * 1.5, p, m.sd, al);
      fHead(m.x + tw * 2.2, m.top + bob + (m.sw < 12 ? 1.5 : 0), m.r, 0, p, m.sd + 1, al);
      // an arm round the other: up to their shoulder for the shorter one, round the waist for the taller
      const ty = m.sw < 12 ? o.top + 14 + bob : sy + 12;
      fArm(m.x + tw * m.sw * 0.6, sy + 2, o.x - tw * 4, ty, 8, m.sw < 12 ? -tw : tw, p, 3.4, m.sd + 2, al);
    }
  },
  // on the phone, the long curly cord: two steps one way, a turn, two steps back, twirling the cord. listening. a laugh
  phone(x, y, w, h, p, t) {
    // keys: where she stands (0..1), facing (-1..1), head tilt, laugh
    const k = kf(t, [
        [0, 0, 1, 0, 0],
        [1.1, 0.5, 1, 0, 0],
        [2.2, 1, 1, 0, 0],
        [4.5, 1, 1, 1.5, 0],
        [5.1, 1, -1, 1.5, 0],
        [6.2, 0.5, -1, 1.5, 0],
        [7.3, 0, -1, 1.5, 0],
        [8, 0, -1, 1.5, 1],
        [8.6, 0, -1, 1.5, 0],
        [10.5, 0, -1, 0, 0],
        [11.1, 0, 1, 0, 0],
        [14, 0, 1, 0, 0]
      ]),
      f = k[1],
      st = (k[0] * 2) % 1,
      bob = Math.sin(st * Math.PI) * (k[0] > 0.02 && k[0] < 0.98 ? 1.4 : 0),
      cx = x + lerp(w * 0.38, w * 0.62, k[0]),
      sy = y + h * 0.52 + bob + Math.sin(t * 1.2) * 0.4,
      hx = cx + f * 1.5,
      hy = sy - 11 - k[3] * 1.5;
    fBody(cx, sy, 11, y + h + 4, f * 0.8, p, 7501);
    fHead(hx, hy, 6.8, Math.abs(f) > 0.3 ? Math.sign(f) : 0, p, 7502);
    // her hair, down to the shoulders, at the back
    fBlob([hx - f * 3, hy - 6, hx - f * 7.5, hy - 2, hx - f * 8, hy + 9, hx - f * 2, hy + 7], p, 7503);
    // the handset at her ear (the back of her head's side), the cord coiling down to the phone below the sill, her other hand twirling it
    // the handset: up at her ear, the elbow out in front; the cord hangs in a loop in front of her, through her other hand, down to the phone
    const ex = hx + f * 7,
      ey = hy + 8; // the mouthpiece, by her chin
    fLimb([hx - f * 1.5, hy - 5, hx + f * 3, hy + 2, ex, ey], p, 3.6, 7505);
    fLimb([cx + f * 7, sy + 1, cx + f * 18, sy + 4, hx + f * 2, hy + 4], p, 3.6, 7504);
    Pen.dot(hx + f * 2, hy + 3, 2.2, FIG, 0.9 * p);
    const tw = t * 2.4,
      gx = cx + f * 13 + Math.cos(tw) * 2.2,
      gy = sy + 16 + Math.sin(tw) * 1.6,
      ax = x + w * 0.5,
      ay = y + h + 6,
      cord = [];
    const seg = (x0, y0, x1, y1, sag, n) => {
      for (let i = 0; i <= n; i++) {
        const q = i / n,
          px = lerp(x0, x1, q) + Math.sin(q * Math.PI) * sag * f * 0.6,
          py = lerp(y0, y1, q) + Math.sin(q * Math.PI) * sag;
        cord.push(px + Math.sin(i * 1.9) * 1.2, py + Math.cos(i * 1.9) * 1.2);
      }
    };
    seg(ex, ey, gx, gy, 7, 9);
    seg(gx, gy, ax, ay, 4, 9);
    Pen.line(cord, { col: FIG, w: 1.3, j: 0.3, seed: 7506, al: 0.9 * p });
    fLimb([cx + f * 4, sy + 3, cx + f * 6, sy + 13, gx, gy], p, 3.4, 7507);
    Pen.dot(gx, gy, 1.9, FIG, 0.9 * p);
  }
};
// mrs. klein, at her table, marking: head down, the pen going along a line, now and then a page turned over onto the pile.
// G.S.kw: 0 she's at the table, 1 she's at the window by the yard (she gets up and goes out of this one to the left on the way there)
FIGS.marking = function (x, y, w, h, p, t) {
  const kw = (G && G.S.kw) || 0,
    up = clamp(kw * 2.2, 0, 1),
    go = clamp((kw * 2.2 - 0.45) / 0.55, 0, 1),
    ty = y + h * 0.74, // the table top
    k = kf(t, [
      // pen x along the line (0..1), head down, page lifted (0..1)
      [0, 0, 1, 0],
      [1.4, 1, 1, 0],
      [1.6, 0, 1, 0],
      [3, 1, 1, 0],
      [3.2, 0.1, 1, 0],
      [4.6, 1, 1, 0],
      [5.2, 1, 0.6, 1],
      [5.8, 1, 0.8, 0],
      [6.2, 0, 1, 0]
    ]);
  // the papers: the pile on the left, the one she's on, the one going over
  Pen.fill([x + w * 0.08, ty - 3, x + w * 0.34, ty - 3, x + w * 0.34, ty, x + w * 0.08, ty], '#f8ead0', 0.55 * p * Pen.fade);
  Pen.fill([x + w * 0.4, ty - 1.2, x + w * 0.72, ty - 1.2, x + w * 0.72, ty, x + w * 0.4, ty], '#f8ead0', 0.5 * p * Pen.fade);
  const cx = x + w * 0.78 + go * w * 0.7,
    sy = y + h * 0.5 - up * 9 + Math.sin(t * 0.9) * 0.3,
    hd = up > 0 ? lerp(k[1], 0, up) : k[1],
    hx = cx - 4 - hd * 3,
    hy = sy - 10 + hd * 2.5;
  if (go < 1) {
    fBody(cx, sy, 10, y + h + 4, -hd * 2.5, p, 7601);
    fHead(hx, hy, 6.4, -1, p, 7602);
    fBlob(Pen.oval(hx + 4.5, hy - 4.5, 3.6, 3.2, 8, 7603, 0.1), p, 7604); // her bun
    if (up < 0.2) {
      const px = x + w * (0.42 + 0.28 * k[0]);
      fArm(cx - 6, sy + 3, px, ty - 2 + Math.sin(t * 19) * 0.6, 9, -1, p, 3.4, 7605); // the pen hand, going along the line
      Pen.line([px, ty - 2, px - 2.5, ty - 7], { col: FIG, w: 1.2, seed: 7606, al: 0.9 * p });
      if (k[2] > 0.02) {
        const a = k[2] * Math.PI,
          ex = x + w * 0.4 + (Math.cos(a) * 0.5 + 0.5) * w * 0.32;
        Pen.fill([ex, ty - 1, x + w * 0.4, ty - 1, x + w * 0.4 + w * 0.16, ty - 1 - Math.sin(a) * 10], '#f8ead0', 0.6 * p * Pen.fade);
      } // a page, over onto the pile
    }
  }
  // the table, in front of her
  Pen.line([x - 2, ty, x + w + 2, ty], { col: FIG, w: 2.4, seed: 7607, al: 0.95 * p });
  fBlob([x - 2, ty, x + w + 2, ty, x + w + 2, y + h + 2, x - 2, y + h + 2], p, 7608, 0.7);
};
// the window by the yard: a hall light on, nobody there. then she comes to it and stands, side on, looking out at her tree
FIGS.kleinWin = function (x, y, w, h, p, t) {
  const kw = (G && G.S.kw) || 0,
    v = clamp((kw - 0.5) * 2, 0, 1);
  if (v <= 0) return;
  const cx = x + w * (-0.5 + 0.95 * ease(v)),
    sy = y + h * 0.42 + Math.sin(t * 1.1) * 0.3,
    hx = cx + 2,
    hy = sy - 11;
  fBody(cx, sy, 10, y + h + 4, 0, p, 7621);
  fHead(hx, hy, 6.4, 1, p, 7622);
  fBlob(Pen.oval(hx - 4.5, hy - 4.5, 3.6, 3.2, 8, 7623, 0.1), p, 7624);
  fArm(cx + 7, sy + 3, cx + 3, sy + 18, 9, 1, p, 3.2, 7625); // a hand on the sill
};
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
    Pen.fill(dp, '#202024', p);
    PL(dp, p, { close: true, w: 2.2, col: o.doorCol || WL, seed: (x | 0) + 6 });
    Pen.dot(dx + dw - 9, -24 - dh * 0.45, 2.4, '#e8d2a0', p);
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
  for (const q of POOLS) w = Math.max(w, (q[2] == null ? 1 : q[2]) * (1 - Math.abs(x - q[0]) / q[1]));
  return w;
}
// ---------- the power: one value for the whole street ----------
// G.pow = { t0, x0, v, off }: at t0 a front sets off from x0 and sweeps left down the street at v units a second. every light it has passed
// is off (off: true) or back on (off: false); everything to the right of x0 has already gone. each light flickers a few times as the front
// reaches it, a blink or two of its own, never a fade. no G.pow: everything is on. render sets Pen.pw from it for each thing it draws, and
// every warm light (Pen.glow in COL.warm, lit glass, bulbs, the pools on the ground) is multiplied by it
function powerAt(x) {
  const P = typeof G !== 'undefined' && G && G.pow;
  if (!P) return 1;
  if (P.dip) {
    // a dip: every light on the street sags to about half for a moment, all at once, a flicker in it, and comes back
    const t = RT - P.t0;
    if (t > P.dur) {
      G.pow = null;
      return 1;
    }
    const i = Math.floor(t / 0.05);
    return t < 0.05 || t > P.dur - 0.05 ? 0.78 : hashN(i * 31 + ((x / 97) | 0)) % 5 === 0 ? 0.66 : P.lvl;
  }
  if (!P.off && RT - P.t0 > (P.x0 + 600) / P.v + 1) {
    G.pow = null; // back on everywhere: done with
    return 1;
  }
  const t = RT - P.t0 - (P.x0 - x) / P.v,
    was = P.off ? 1 : 0;
  if (t < 0) return was;
  if (t > 0.4) return 1 - was;
  const i = Math.floor(t / 0.05),
    h = hashN(((x * 13) | 0) + i * 7919) % 100;
  return i === 0 ? 1 - was : h < 45 ? was : 1 - was; // a blink or two, its own
}
// a porch light, its pool of light, and the moths that live in it
function porchLight(x, y, p, seed) {
  Pen.glow(x, y, 70, 60, 0.5 * p, COL.warm);
  Pen.glow(x - 20, -14, 90, 26, 0.24 * p, COL.warm);
  POOLS.push([x - 20, 90, Pen.pw]);
  glint(x, y, 0.6 * p, 16);
  Pen.shape(Pen.oval(x, y, 5.5, 7.5, 8, seed + 40, 0.1), {
    kind: 'pencil',
    w: 1.6,
    seed: seed + 41,
    p,
    fill: Pen.pw > 0.5 ? '#fbe4b4' : '#2a2a2e',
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
  [X.lamp1, lampOn()],
  [X.lamp2, 1],
  [1630, 1],
  [2250, 1],
  [2490, 1],
  [2980, 1],
  [3620, 1]
];
function lampNear(x) {
  let w = 0;
  for (const [lx, on] of LAMPS()) w = Math.max(w, on * powerAt(lx + 24) * clamp(1 - Math.abs(x - lx - 24) / 110, 0, 1));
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
  const a = on * Pen.pw * clamp((p - 0.8) * 5, 0, 1);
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
    glint(x + 24, -172, a, 0);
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
function sprinkler(x, p) {
  const a = Math.sin(RT * 1.6) * 0.9;
  PL([x - 4, 0, x, -6, x + 4, 0], p, { w: 1.3, seed: 61 });
  for (let i = 1; i < 6; i++) {
    const t = i / 6,
      d = 34 * t;
    Pen.dot(x + Math.sin(a) * d, -6 - Math.cos(a) * d * 0.7 + t * t * 26, 1.1, '#a8c4e8', p * (1 - t * 0.6));
  }
}
function ball(x, p) {
  const r = 7,
    pts = Pen.oval(x, -r, r, r, 12, 71, 0.05);
  Pen.shape(pts, { kind: 'pencil', w: 1.3, seed: 72, p, fill: '#2a3a55', fal: 0.7 * p });
  PL([x - 4, -10, x + 3, -3], p, { w: 1, col: COL.blue, seed: 73 });
  PL([x + 2, -13, x - 1, -6], p, { w: 1, col: COL.blue, seed: 74 });
}

function buildWorld() {
  ITEMS.length = 0;
  // the pavement: a back edge, slabs, and the kerb in front
  item(-400, X.edge, p => drawPavement(p), 0.9, null, 0, true);
  // cleo's house, behind her. somebody left the kitchen light on
  item(
    -380,
    -90,
    p => {
      lawn(-392, -84, p, 30);
      groundStrip(-276, -236, Z.steps, -276, -236, Z.edge, p, 31, 6);
      tufts(-380, -90, Z.edge, 200, 14, 33, p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    -380,
    -90,
    p =>
      house(-370, 270, 230, 120, p, {
        door: [80, 52, 140],
        win: [
          [160, -150, 70, 66, 1, { fig: 'dishes' }],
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
  item(-380, -90, p => porch(-310, -200, p, 35, { steps: [-286, -236] }), 1, null, Z.porch);
  item(-390, -100, p => fence(-380, -296, p, 70), 1, null, Z.fence);
  item(X.lamp1 - 30, X.lamp1 + 40, p => lamp(X.lamp1, p, lampOn()), 0.9, 'lamp1', Z.lamp);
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
          [170, -150, 86, 70, 1, { tv: 1, fig: 'telly' }],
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
  // the crack in the pavement. she has history with it
  item(
    X.crack - 20,
    X.crack + 20,
    p => PL([X.crack - 12, 1, X.crack - 4, 5, X.crack - 7, 8, X.crack + 3, 12, X.crack + 1, 16, X.crack + 9, 19], p, { w: 1.4, seed: 521, j: 0.4 }),
    0.6,
    null,
    1
  );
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
          [170, -196, 66, 52, 1, { curtain: 1, fig: 'desk' }]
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
  item(640, 700, p => sprinkler(664, p), 0.8, null, 110);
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
  item(1370, 1410, p => ball(1390, p), 0.8, null, 130);
  item(X.mail - 14, X.mail + 14, p => drawMailbox(p), 0.8, 'mail', Z.mail);
  if (FULL) item(1520, 1640, p => tree(1580, 230, 74, p, 1510), 1.1, null, 160); // (the new game: natalie's house stands here)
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
          [170, -150, 90, 70, 1, { fig: 'dance' }],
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
  // natalie's: narrow, two floors, her window upstairs over the porch roof (lit: she's up). a hedge along the front with the wagon under it
  item(
    NAT.x - 20,
    NAT.x + NAT.w,
    p => {
      lawn(NAT.x - 20, NAT.x + 88, p, 2410);
      groundStrip(NAT.steps[0], NAT.steps[1], Z.steps, NAT.steps[0], NAT.steps[1], Z.edge, p, 2411, 6);
      if (!FULL) tufts(NAT.x + 100, NAT.x + NAT.w + 80, Z.edge, 220, 16, 2412, p); // and the lawn on past it, where the dog's yard was
    },
    1.1,
    null,
    0,
    true
  );
  item(
    NAT.x - 20,
    NAT.x + NAT.w + 20,
    p =>
      house(NAT.x, NAT.w, NAT.h, NAT.roof, p, {
        door: [70, 44, 120],
        win: [
          [140, -150, 46, 62, 0.45, { curtain: 1 }],
          [12, -150, 40, 62, 0],
          [140, -236, 44, 50, 0]
        ],
        peak: 0.5,
        doorCol: '#9a7f8c',
        beds: [[130, 190]]
      }),
    1.1,
    null,
    Z.house
  );
  item(NAT.x - 20, NAT.x + NAT.w + 20, p => natWindow(p), 1.1, 'natWin', Z.house - 0.3);
  item(NAT.x - 20, NAT.x + NAT.w + 20, p => porch(NAT.porch[0], NAT.porch[1], p, 2430, { steps: NAT.steps, top: NAT.top }), 1, null, Z.house - 0.5); // drawn just in front of the wall: she climbs over its roof
  item(NAT.hedge[0] - 10, NAT.hedge[1] + 10, p => thickHedge(NAT.hedge[0], NAT.hedge[1], p, 2440, 40), 0.9, null, Z.fence);
  item(2470, 2520, p => lamp(2490, p, 0.97 + 0.03 * Math.sin(RT * 19)), 0.9, null, Z.lamp);
  if (!FULL) {
    // where her house was, before: a plain narrow house, nobody at the window
    item(
      NAT_OLD - 20,
      NAT_OLD + 194,
      p => {
        lawn(NAT_OLD - 20, NAT_OLD + 100, p, 2416);
        groundStrip(NAT_OLD + 60, NAT_OLD + 96, Z.steps, NAT_OLD + 60, NAT_OLD + 96, Z.edge, p, 2417, 6);
      },
      1.1,
      null,
      0,
      true
    );
    item(
      NAT_OLD - 20,
      NAT_OLD + 214,
      p =>
        house(NAT_OLD, 194, 300, 100, p, {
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
    item(NAT_OLD - 20, NAT_OLD + 214, p => porch(NAT_OLD + 22, NAT_OLD + 132, p, 2418, { steps: [NAT_OLD + 60, NAT_OLD + 96] }), 1, null, Z.porch);
    for (const c of HIDES) item(c.x0 - 30, c.x1 + 30, p => hideThing(c, p), 0.9, null, c.z);
  }
  // toby's: a tidy house, a doorbell that works, and a big bush by the pavement that he has been inside since half past five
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
      house(X.toby, 320, 220, 120, p, {
        door: [110, 52, 140],
        win: [
          [196, -150, 86, 70, 1, { curtain: 1, fig: 'phone' }],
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
  item(2860, 2920, p => bikeOnLawn(2890, p), 0.8, null, 120);
  item(X.bush - 60, X.bush + 60, p => drawBush(X.bush, p), 0.9, 'bush', Z.bush);
  item(COVER.hedgeT[0] - 10, COVER.hedgeT[1] + 10, p => thickHedge(COVER.hedgeT[0], COVER.hedgeT[1], p, 2820, 54), 0.9, null, Z.fence); // a low hedge along the front of toby's lawn
  item(2740, 2812, p => tobyDoor(p), 1, null, Z.house - 1); // his front door, opened from inside (G.S.tDoor)
  item(WASH.x - 30, WASH.x + 30, p => G.S.bare || washer(p), 0.9, 'washer', WASH.z); // (the new game: no washing machine on his lawn, G.S.bare)
  if (FULL) {
    // the dog's: a low rail fence along the pavement, a lawn, a chewed-up house. the dog lives in the yard (G.dog, drawDog in cast.js)
    item(
      1640,
      2000,
      p => {
        lawn(X.dogF[0] - 10, X.dogF[1] + 20, p, 1641);
        groundStrip(1780, 1818, Z.steps, 1780, 1818, 24, p, 1642, 5);
        tufts(1650, 1990, Z.edge + 14, 210, 22, 1643, p);
      },
      1.1,
      null,
      0,
      true
    );
    item(
      1640,
      2000,
      p =>
        house(X.dog, 260, 200, 110, p, {
          door: [80, 50, 136],
          win: [
            [160, -146, 74, 62, 1, { curtain: 1 }],
            [30, -192, 60, 48, 0]
          ],
          peak: 0.5,
          light: 70,
          doorCol: '#a08a6a',
          beds: [[150, 240]]
        }),
      1.1,
      null,
      Z.house
    );
    item(
      1640,
      2000,
      p => {
        porch(1760, 1838, p, 1645, { steps: [1780, 1818], rail: false });
        porchHooks(1756, 1842, p, 1660);
      },
      1,
      null,
      Z.porch
    );
    item(1620, 1660, p => lamp(1630, p, 1), 0.9, null, Z.lamp);
    item(X.dogF[0] - 10, X.dogF[1] + 10, p => railFence(X.dogF[0], X.dogF[1], p, 1650), 0.9, 'dogFence', Z.fence - 10);
    item(1700, 1740, p => dogBowl(1718, p), 0.8, null, 150);
  }
  // mrs. klein's: an older house, very tidy, one lit window where she is marking. to its right, a side path with three steps up to her yard, an old tree, a tree house
  item(
    X.klein - 10,
    KL.yard[1] + 10,
    p => {
      lawn(X.klein - 10, KL.yard[1], p, 3001);
      groundStrip(3074, 3112, Z.steps, 3074, 3112, Z.edge, p, 3002, 7);
      kleinYard(p);
      wheelTracks(p);
    },
    1.1,
    null,
    0,
    true
  );
  item(
    X.klein - 10,
    KL.yard[0],
    p =>
      house(X.klein, 300, 210, 116, p, {
        door: [70, 46, 136],
        win: [
          [150, -150, 80, 66, 1, { fig: 'marking' }],
          [246, -150, 44, 66, 0.5, { fig: 'kleinWin' }],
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
  item(X.klein - 10, KL.yard[0], p => porch(3056, 3132, p, 3005, { steps: [3074, 3112], mat: 1 }), 1, null, Z.porch);
  item(COVER.mailK - 20, COVER.mailK + 20, p => mailbox(COVER.mailK, p, 3040), 0.8, null, Z.mail); // mrs. klein's mailbox, by the kerb end of her lawn
  item(KL.yard[0] - 40, KL.yard[0] + 40, p => kleinLamp(p), 1, null, Z.house - 2);
  item(3610, 3650, p => lamp(3620, p, 0.96 + 0.04 * Math.sin(RT * 17)), 0.9, null, Z.lamp);
  item(ARROW.x0 - 30, ARROW.nx + 30, p => chalkArrow(p), 0.7, null, 0, true);
  item(KL.yard[0] - 20, KL.yard[1], p => G.S.bare || kleinLead(p), 1.1, 'kLead', Z.house - 1);
  item(KL.yard[0], KL.yard[1], p => kleinTree(p), 1.2, 'kTree', KL.tz);
  item(KL.yard[0], KL.yard[1], p => treeHouse(p), 1.2, 'treeHouse', KL.tz - 4);
  item(KL.yard[1] + 10, KL.yard[1] + 100, p => thickHedge(COVER.hedgeK[0], COVER.hedgeK[1], p, 3580, 54), 0.9, null, Z.fence);
  // the quiet house, at the end of the street: blinds down, no porch light, the grass long, a low iron gate that hangs open. the lamp outside it is out.
  // one window upstairs, dimly lit (G.S.qLit; G.S.qCur: its curtain moving)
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
  // past the end of the street: long grass, the trees (behind the path and some big near ones in front of it), the hill, the observatory
  item(OB.grass - 10, OB.x + OB.r + 400, p => woodsGround(p), 1.2, null, 0, true);
  item(4330, 5400, p => woodRow(4360, 5310, 300, 62, p, 5001, { al: 0.42, lw: 1.6 }), 1.3, null, 300);
  item(4330, 5420, p => woodRow(4380, 5360, 190, 84, p, 5002, { al: 0.5 }), 1.3, null, 190);
  item(4330, 5360, p => woodRow(4420, 5300, 100, 150, p, 5003, { al: 0.6, roots: true, w: 24 }), 1.3, null, 100);
  for (const [x, w, sd] of [
    [4590, 44, 5011],
    [4990, 52, 5012],
    [5290, 40, 5013]
  ])
    item(x - 60, x + 60, p => trunk(x, w, 560, p, sd, { al: 0.75, roots: true, branch: true, lw: 2.4 }), 1, null, -70); // near: in front of the path
  // (then, G.S.then: where the trees are now, saplings tied to stakes)
  item(5560, 5640, p => (G.S.then ? sapling(5600, p, 5014) : trunk(5600, 26, 460, p, 5014, { al: 0.5, branch: true })), 1.2, null, 220);
  item(6260, 6340, p => (G.S.then ? sapling(6300, p, 5015) : trunk(6300, 30, 460, p, 5015, { al: 0.55, branch: true, roots: true })), 1.2, null, 140);
  item(5440, 5520, p => G.S.then && sapling(5480, p, 5016), 1.2, null, 170);
  item(5640, 5700, p => G.S.then && sapling(5668, p, 5017), 1.2, null, 260);
  item(OB.x - OB.r - 20, OB.x + OB.r + 20, p => obsIn(() => obsRoom(p)), 1.4, 'obsRoom', OB.zb);
  item(OB.x - OB.r - 20, OB.x + OB.r + 20, p => obsIn(() => inWorld(() => obsFloor(p))), 1.4, null, OB.zb - 0.5);
  item(OB.hoop.x - 80, OB.hoop.x + 80, p => obsIn(() => obsHoop(p)), 1.2, 'hoop', OB.hoop.z);
  item(OB.comp.x - 50, OB.comp.x + 50, p => obsIn(() => obsComp(p)), 1.2, 'comp', OB.comp.z);
  item(OB.box.x - 30, OB.box.x + 30, p => obsIn(() => obsBox(p)), 1.2, 'box', OB.box.z);
  item(OB.cam.x - 40, OB.cam.x + 40, p => obsIn(() => obsCam(p)), 1.2, 'vcam', OB.cam.z);
  item(OB.tv.x - 40, OB.tv.x + 40, p => obsIn(() => obsTV(p)), 1.2, 'tv', OB.tv.z);
  item(OB.x - OB.r - 20, OB.x + OB.r + 20, p => obsDome(p), 1.4, 'dome', OB.z + 0.5);
  item(OB.x - OB.r - 200, OB.x + OB.r + 20, p => obsFront(p), 1.4, 'obs', OB.z);
  // then: a car parked outside, new, and the way back, standing on the grass (THEN)
  item(THEN.car - 60, THEN.car + 60, p => G.S.then && thenCar(THEN.car, p), 1.2, null, THEN.carZ);
  item(THEN.px - 80, THEN.px + 80, p => G.S.then && thenPortal(p), 1.2, 'portal', THEN.pz);
}
// natalie's window, upstairs over the porch roof: lit (G.S.natLit, 0..1), and the bottom half slides up (G.S.natSash, 0..1)
function natWindow(p) {
  const [x, y, w, h] = NAT.win,
    S = G.S,
    lit = S.natLit == null ? 1 : S.natLit,
    o = clamp(S.natSash || 0, 0, 1),
    c = Pen.c;
  litWindow(x, y, w, h, p, lit, { curtain: 1 });
  if (o > 0.01) {
    // the bottom sash goes up over the top one: an opening under it, the room's warm light straight out of it
    const oy = y + h * 0.5 * (1 - o),
      gap = [x + 2, y + h - 1, x + 2, y + h - h * 0.5 * o, x + w - 2, y + h - h * 0.5 * o, x + w - 2, y + h - 1];
    Pen.fill(gap, '#f6d9a4', 0.55 * p * lit * Pen.pw);
    Pen.glow(x + w / 2, y + h * 0.8, w * 1.2, h * 0.9, 0.3 * p * lit * Pen.pw, COL.warm);
    c.globalAlpha = 1;
    PL([x + 1, oy + h * 0.5, x + w - 1, oy + h * 0.5], p, { w: 2.4, seed: 2471 });
    PL([x + w / 2, oy, x + w / 2, oy + h * 0.5], p, { w: 1.3, seed: 2472, al: 0.8 });
  }
}
// a hedge you could hide behind: a lumpy top, filled with the board so what's behind it is hidden, a few leaf strokes. h: how tall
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
// cover on natalie's way (HIDES): the things you crouch behind. all lines on the board, filled with the board so what's behind is hidden.
// each one stands on the ground at y 0 of its own plane, from c.x0 to c.x1
function hideThing(c, p) {
  const x0 = c.x0,
    x1 = c.x1,
    w = x1 - x0,
    sd = (x0 * 3) | 0;
  if (c.kind === 'bins') {
    // two wheelie bins, side by side: wider at the top, a lid with a lip and a handle, a wheel at the bottom. one lid not quite shut
    for (let i = 0; i < 2; i++) {
      const a = x0 + i * (w / 2 + 1),
        b = a + w / 2 - 3,
        h = 72 - i * 3,
        body = [a + 3, 0, a, -h, b, -h, b - 3, 0];
      Pen.fill(body, COL.paper, p);
      shade([a + 2, -h + 6, a + 10, -h + 6, a + 12, -4, a + 4, -4], p, { gap: 7, seed: sd + i, slant: 0.5 });
      PL(body, p, { close: true, w: 2, seed: sd + 10 + i, j: 0.6 });
      const tilt = i ? -5 : 0,
        lid = [a - 3, -h, a - 2, -h - 6 + tilt * 0.2, b + 3, -h - 7 + tilt, b + 3, -h - 1];
      Pen.fill(lid, COL.paper, p);
      PL(lid, p, { close: true, w: 2, seed: sd + 20 + i, j: 0.5 });
      PL([b - 6, -h + 3, b + 1, -h + 3, b + 1, -h + 8], p, { w: 1.4, seed: sd + 30 + i, al: 0.7 }); // the handle
      PL([a + 6, -h * 0.55, b - 6, -h * 0.55], p, { w: 1, seed: sd + 40 + i, al: 0.35 });
      chalkWheel(b - 5, -5, 5, p, sd + 50 + i * 7);
    }
    return;
  }
  if (c.kind === 'trunk') {
    // a street tree at the kerb: a fat trunk up out of the picture, and its square of earth
    trunk((x0 + x1) / 2, w * 0.8, 560, p, sd, { al: 0.85, roots: true, branch: true, lw: 2.4 });
    PL([x0 - 14, 2, x1 + 14, 2], p, { w: 1.2, seed: sd + 60, al: 0.5 });
    PL([x0 - 12, -1, x0 - 14, 3], p, { w: 1, seed: sd + 61, al: 0.4 });
    return;
  }
  if (c.kind === 'car' || c.kind === 'van') {
    // a car parked at the kerb, nose to the right (a hatchback), or a van: boxy, taller, a sliding door
    const van = c.kind === 'van',
      h = van ? 104 : 90,
      sill = van ? -16 : -14,
      belt = van ? -62 : -42,
      cab0 = van ? x1 - 64 : x0 + 46,
      cab1 = van ? x1 - 10 : x1 - 58,
      roof = -h,
      body = van
        ? [
            x0 + 4,
            sill,
            x0,
            -20,
            x0 + 2,
            roof + 4,
            x0 + 10,
            roof,
            x1 - 70,
            roof,
            x1 - 30,
            roof + 6,
            x1 - 8,
            belt + 4,
            x1,
            belt + 10,
            x1 + 2,
            -22,
            x1 - 4,
            sill
          ]
        : [
            x0 + 4,
            sill,
            x0,
            -22,
            x0 + 4,
            belt + 2,
            cab0 - 6,
            belt - 2,
            cab0 + 12,
            roof + 2,
            cab1 - 22,
            roof,
            cab1 + 6,
            belt - 6,
            x1 - 14,
            belt,
            x1,
            belt + 8,
            x1 + 2,
            -24,
            x1 - 4,
            sill
          ];
    Pen.fill(body, COL.paper, p);
    PL(body, p, { close: true, w: 2.2, seed: sd, j: 0.7 });
    // windows
    const win = van
      ? [x1 - 64, roof + 10, x1 - 34, roof + 10, x1 - 14, belt + 2, x1 - 64, belt + 2]
      : [cab0 + 2, belt - 3, cab0 + 16, roof + 8, cab1 - 22, roof + 6, cab1 - 2, belt - 5];
    PL(win, p, { close: true, w: 1.5, seed: sd + 1, al: 0.75 });
    PL([win[2] + 3, win[3] + 4, win[4] - 6, win[5] + 4], p, { w: 1.1, col: COOL, seed: sd + 2, al: 0.5 }); // the moon on the glass
    if (!van)
      PL([(cab0 + cab1) / 2 - 6, roof + 6, (cab0 + cab1) / 2 - 8, belt - 4], p, { w: 1.3, seed: sd + 3, al: 0.7 }); // the pillar
    else {
      PL([x0 + 12, roof + 12, x1 - 80, roof + 12, x1 - 80, belt - 10, x0 + 12, belt - 10], p, { close: true, w: 1.2, seed: sd + 4, al: 0.45 }); // the side window
      PL([x1 - 120, roof + 6, x1 - 120, sill - 4], p, { w: 1.3, seed: sd + 5, al: 0.6 }); // the sliding door
      PL([x1 - 132, belt - 2, x1 - 124, belt - 2], p, { w: 2, seed: sd + 6, al: 0.8 });
    }
    // the door line, a handle, a bumper, a light at each end, a wing mirror
    if (!van) {
      PL([cab0 + 30, belt - 2, cab0 + 28, sill - 3], p, { w: 1.2, seed: sd + 7, al: 0.6 });
      PL([cab0 + 34, belt + 6, cab0 + 44, belt + 6], p, { w: 2, seed: sd + 8, al: 0.8 });
      PL([cab1 - 2, belt - 6, cab1 + 6, belt - 10, cab1 + 8, belt - 4], p, { w: 1.4, seed: sd + 9, al: 0.8 });
    }
    PL([x0 - 2, -20, x0 + 16, -20], p, { w: 2.4, seed: sd + 10, al: 0.8 });
    PL([x1 - 14, -22, x1 + 4, -22], p, { w: 2.4, seed: sd + 11, al: 0.8 });
    PL([x0 + 2, belt + 6, x0 + 2, belt + 14], p, { w: 3, col: '#c9846e', seed: sd + 12, al: 0.7 });
    shade([x0 + 8, -18, x1 - 8, -18, x1 - 10, -30, x0 + 10, -30], p, { gap: 9, seed: sd + 13, slant: 0.4, al: 0.22 * p });
    PL([x0 + 10, belt + 4, x1 - 16, belt + 8], p, { w: 1, seed: sd + 14, al: 0.35 }); // a crease down its side
    for (const wx of [x0 + 40, x1 - 42]) {
      PL(Pen.arc(wx, -10, 22, 22, Math.PI, Math.PI * 2, 8), p, { w: 1.6, seed: sd + 15 + wx, al: 0.7 });
      chalkWheel(wx, -12, 15, p, sd + 20 + ((wx * 2) | 0));
    }
    return;
  }
  if (c.kind === 'post') {
    // a mail collection box on its four legs: a rounded top, the slot, a pull handle
    const h = 86,
      body = [x0, -10, x0, -h + 14, x0 + 6, -h + 3, x0 + w / 2, -h, x1 - 6, -h + 3, x1, -h + 14, x1, -10];
    Pen.fill(body, COL.paper, p);
    shade([x0 + 2, -h + 18, x0 + 10, -h + 18, x0 + 10, -14, x0 + 2, -14], p, { gap: 7, seed: sd, slant: 0.4 });
    PL(body.concat([x0, -10]), p, { w: 2.2, seed: sd + 1, j: 0.6 });
    PL([x0 + 6, -h + 20, x1 - 6, -h + 19], p, { w: 2.4, seed: sd + 2, al: 0.9 }); // the slot's lip
    PL([x0 + 8, -h + 26, x1 - 8, -h + 26], p, { w: 1, seed: sd + 3, al: 0.5 });
    PL(Pen.oval(x0 + w / 2, -h * 0.5, 7, 6, 8, sd + 4, 0.2), p, { close: true, w: 1.2, col: '#9cc0e6', seed: sd + 5, al: 0.7 }); // the badge on it
    for (const lx of [x0 + 3, x1 - 3]) PL([lx, -10, lx + (lx < x0 + 10 ? -1 : 1), 0], p, { w: 2.2, seed: sd + 6 + lx });
    return;
  }
  if (c.kind === 'boxes') {
    // cardboard boxes out by a gate for the bin men: a big one, a smaller one on it, a flap up, tape across
    const bx = [
      [x0, x1, 0, -48],
      [x0 + 8, x1 - 14, -48, -90]
    ];
    bx.forEach(([a, b, y0, y1], i) => {
      const r = [a, y0, a + 1, y1, b, y1 + 1, b - 1, y0];
      Pen.fill(r, COL.paper, p);
      shade([a + 1, y1 + 4, a + 9, y1 + 4, a + 9, y0 - 2, a + 1, y0 - 2], p, { gap: 7, seed: sd + i, slant: 0.5 });
      PL(r, p, { close: true, w: 2, seed: sd + 10 + i, j: 0.7 });
      PL([(a + b) / 2 - 1, y1 + 1, (a + b) / 2 + 1, y1 + 14], p, { w: 2.4, col: '#c8b08a', seed: sd + 20 + i, al: 0.6 }); // tape
      PL([a + 6, (y0 + y1) / 2 + 4, a + 18, (y0 + y1) / 2 + 2], p, { w: 1, seed: sd + 30 + i, al: 0.4 });
    });
    PL([x1 - 14, -90, x1 - 2, -102, x1 + 2, -98], p, { w: 1.8, seed: sd + 40, j: 0.5 }); // a flap up
    PL([x0 + 8, -90, x0 + 2, -98], p, { w: 1.6, seed: sd + 41, j: 0.5, al: 0.8 });
    return;
  }
  if (c.kind === 'skip') {
    // a builder's skip at the kerb: sloping ends, a rim, full of somebody's old kitchen (a door, a pipe sticking out)
    const h = 80,
      body = [x0 + 18, 0, x0, -h, x1, -h, x1 - 18, 0];
    PL([x0 + 30, -h - 2, x0 + 44, -h - 30, x0 + 72, -h - 22, x0 + 66, -h + 1], p, { w: 1.6, seed: sd + 1, j: 0.8, al: 0.75 }); // a door, on its side
    PL([x1 - 30, -h - 1, x1 - 10, -h - 26], p, { w: 2, seed: sd + 2, al: 0.8 }); // a pipe
    Pen.fill(body, COL.paper, p);
    shade([x0 + 4, -h + 6, x0 + 20, -h + 6, x0 + 30, -6, x0 + 20, -6], p, { gap: 7, seed: sd + 3, slant: 0.5 });
    PL(body, p, { close: true, w: 2.4, seed: sd + 4, j: 0.6 });
    PL([x0 - 2, -h + 6, x1 + 2, -h + 6], p, { w: 1.6, seed: sd + 5, al: 0.8 });
    for (let i = 1; i < 4; i++) PL([x0 + 18 + i * ((w - 36) / 4), -h + 8, x0 + 18 + i * ((w - 36) / 4), -4], p, { w: 1, seed: sd + 6 + i, al: 0.4 });
    PL([x0 + 2, -h + 2, x0 + 10, -h + 10, x0 + 6, -h + 14], p, { w: 1.4, col: '#e0b06a', seed: sd + 12, al: 0.7 }); // a reflector
  }
}
// a mailbox on a post, by the kerb end of a lawn
function mailbox(x, p, seed) {
  PL([x, 0, x + 0.5, -40], p, { w: 3, seed });
  Pen.fill([x - 10, -40, x - 10, -50, x - 6, -55, x + 6, -55, x + 10, -50, x + 10, -40], COL.paper, p);
  PL([x - 10, -40, x - 10, -50, x - 6, -55, x + 6, -55, x + 10, -50, x + 10, -40, x - 10, -40], p, { w: 2.2, seed: seed + 1 });
  PL([x + 10, -46, x + 13, -46, x + 13, -54, x + 17, -52.5, x + 13, -51], p, { w: 1.6, col: '#a8c49a', seed: seed + 2, al: 0.8 });
}
// where to hide while following natalie: toby's hedge, mrs. klein's mailbox, the lamp post (and the hedge) before the quiet house
const COVER = { hedgeT: [2822, 2906], mailK: 3046, lamp: 3620, hedgeK: [3584, 3666] };
// a low fence along the pavement: posts and two rails, with a gap under the bottom one a ball fits through. the dog can see out
function railFence(x0, x1, p, seed) {
  for (let x = x0, i = 0; x <= x1 + 1; x += 40, i++) PL([x, 1, x - 0.5, -27], p, { w: 1.8, seed: seed + i, al: 0.85 });
  PL([x0 - 3, -25, x1 + 3, -25], p, { w: 1.6, seed: seed + 97, al: 0.85 });
  PL([x0 - 3, -12, x1 + 3, -12], p, { w: 1.4, seed: seed + 98, al: 0.8 });
}
// along the front of a porch roof, the little hooks the christmas lights hung from. the lights are gone; two or three hooks still have a twist of wire
function porchHooks(x0, x1, p, seed) {
  const zf = Z.porch - 6,
    y = -196,
    r = mulberry(seed);
  inWorld(() => {
    for (let x = x0 + 3, i = 0; x < x1 - 2; x += 8 + r() * 3, i++) {
      const hx = x + (r() - 0.5) * 1.5,
        dy = (r() - 0.5) * 1.2;
      // a small hook: down from the beam, curling back up
      L3([hx, y + 0.5 + dy, zf, hx + 0.2, y + 6 + dy, zf, hx + 2, y + 8 + dy, zf, hx + 3.8, y + 6 + dy, zf], p, {
        w: 1.4,
        seed: seed + i,
        j: 0.35,
        al: 0.95
      });
      if (i === 2 || i === 6 || i === 7)
        L3([hx + 2, y + 8 + dy, zf, hx + 0.8 + (i % 2) * 2.5, y + 12 + dy, zf, hx + 2.4 - (i % 2), y + 15 + dy, zf], p, {
          w: 1.1,
          seed: seed + 40 + i,
          j: 0.6,
          al: 0.7
        }); // a twist of wire left on it
    }
  });
}
// the dog's water bowl, on its side. it has been on its side since june
function dogBowl(x, p) {
  PL(Pen.oval(x, -4, 9, 4, 10, 1719, 0.1), p, { close: true, w: 1.3, seed: 1720, al: 0.7 });
  PL([x - 8, -2, x + 8, -2], p, { w: 1, seed: 1721, al: 0.5 });
}
// the side yard: the lawn in front of it, the side path, three steps, the yard's front wall, the top of the yard and its grass, a lit path when her lamp is on
function kleinYard(p) {
  const [a, b] = KL.path,
    y = KL.yy,
    zw = KL.wall,
    s0 = KL.steps,
    [x0, x1] = KL.yard,
    S = G.S;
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
      cx = lerp((a + b) / 2, KL.ladder - 30, t),
      cz = lerp(zw + 8, KL.lz - 10, t),
      q = proj(cx, y, cz);
    PL(Pen.oval(q.x, q.y, 11 * q.s, 3.6 * q.s, 9, 3040 + i, 0.15), p, { close: true, w: 1.2 * q.s, seed: 3050 + i, al: 0.6 });
  }
  if (S.kLamp > 0) {
    const q = proj(KL.path[1] + 10, y, 140);
    Pen.glow(q.x, q.y, 70, 14, 0.3 * S.kLamp * p, COL.warm);
    POOLS.push([q.x, 60, Pen.pw]);
  } // her lamp, on the yard
  tufts(b + 4, x1 - 6, Z.edge + 4, zw - 4, 10, 3060, p);
  tufts(x0 + 6, x1 - 6, zw + 4, Z.house + 10, 34, 3061, p, y);
}
// her lamp, by her back door, on the corner of the house by the yard. off until she wants to see what's in her tree
function kleinLamp(p) {
  const x = KL.yard[0] + 6,
    y = -150,
    on = clamp(G.S.kLamp || 0, 0, 1);
  PL([x - 6, y - 4, x, y - 4, x, y + 2], p, { w: 1.4, seed: 3070 });
  Pen.shape(Pen.oval(x + 2, y + 6, 3.4, 5, 7, 3071, 0.1), { kind: 'pencil', w: 1.4, seed: 3072, p, fill: on > 0.2 ? '#fbe4b4' : '#2a2a2e', fal: p });
  if (on > 0) {
    Pen.glow(x + 2, y + 6, 46, 40, 0.5 * on * p, COL.warm);
    Pen.glow(x + 50, -24, 110, 30, 0.22 * on * p, COL.warm);
    glint(x, y, 0.5 * on * p, 10);
  }
}
// the old tree in her yard: a thick trunk out of the yard's ground, a big lumpy crown, the ladder of nailed rungs up its near side
function kleinTree(p) {
  const x = KL.trunk,
    y = KL.yy,
    top = -340,
    sw = Math.sin(RT * 0.6) * 1.2 + windX() * 3;
  // the crown, behind the tree house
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
  // the extension lead from her back door, up the trunk to the tree house, stapled on here and there
  const lp = [x - 18, y + 1, x - 16, y - 8];
  for (let ly = y - 20, i = 0; ly > KL.plat + 10; ly -= 22, i++) lp.push(x - 15.5 + Math.sin(i * 1.9) * 1.6, ly);
  lp.push(x - 14, KL.plat + 8);
  if (LEAD_TREE && !G.S.stripped) {
    PL(lp, p, { w: 1.8, seed: 3135, j: 0.4, al: 0.9 });
    for (let i = 0; i < 5; i++) PL([x - 18, y - 46 - i * 26, x - 13, y - 46 - i * 26], p, { w: 0.9, seed: 3136 + i, al: 0.6 });
  }
  // the rungs: short planks nailed across the trunk, a little crooked, a nail each end
  for (let k = 1; k * KL.rung < y - KL.plat + 8; k++) {
    const ry = y - k * KL.rung,
      tl = ((k * 37) % 5) - 2;
    PL([x - 18, ry + tl * 0.4, x + 14, ry - tl * 0.4], p, { w: 2.6, seed: 3140 + k, j: 0.4 });
    Pen.dot(x - 13, ry + 0.5, 1, WL, 0.7 * p);
    Pen.dot(x + 9, ry - 0.5, 1, WL, 0.7 * p);
  }
}
// the tree house: a plank floor round the trunk, a little box of boards, a tin roof, one window. lit from inside when they get the torch on (G.S.torch),
// and their heads in it (G.S.heads, 0..3)
function treeHouse(p) {
  const S = G.S,
    x = KL.trunk,
    y = KL.plat,
    x0 = x - 54,
    x1 = x + 38,
    h = 56,
    lit = clamp(S.torch || 0, 0, 1);
  // the floor and its two brackets
  const fl = [x0 - 10, y, x1 + 10, y, x1 + 10, y + 7, x0 - 10, y + 7];
  Pen.fill(fl, COL.paper, p);
  PL(fl, p, { close: true, w: 2, seed: 3201 });
  PL([x0, y + 7, x - 14, y + 34], p, { w: 1.6, seed: 3202 });
  PL([x1, y + 7, x + 12, y + 34], p, { w: 1.6, seed: 3203 });
  // the box, boards across it
  const bx = [x0, y, x0, y - h, x1, y - h, x1, y];
  Pen.fill(bx, COL.paper, p);
  for (let i = 1; i < 5; i++) PL([x0 + 1, y - i * 11.5 + ((i * 3) % 2), x1 - 1, y - i * 11.5], p, { w: 1, seed: 3210 + i, al: 0.4 });
  PL(bx, p, { close: true, w: 2.2, seed: 3204, j: 0.8 });
  // the roof: a slope of tin, a bit too big for it
  const rf = [x0 - 12, y - h + 2, x0 + 6, y - h - 24, x1 + 2, y - h - 30, x1 + 14, y - h + 1];
  Pen.fill(rf, COL.paper, p);
  shade(rf, p, { gap: 6, seed: 3205, slant: -0.3 });
  PL(rf, p, { close: true, w: 2.2, seed: 3206, j: 0.7 });
  PL([x0 + 8, y - h - 22, x1 + 6, y - h - 27], p, { w: 1.2, col: COOL, seed: 3207, al: 0.45 });
  // the window. dark, until the torch is on. then warm, and their heads in it
  const wx = x0 + 16,
    wy = y - h + 14,
    ww = 50,
    wh = 22;
  const pw = Pen.pw;
  Pen.pw = 1; // the torch is a torch: batteries
  if (lit > 0) {
    const fl2 = 0.85 + 0.15 * Math.sin(RT * 13) * Math.sin(RT * 5.3);
    Pen.glow(wx + ww / 2, wy + wh / 2, ww * 1.4, wh * 2, 0.32 * lit * fl2 * p, COL.warm);
    Pen.fill([wx, wy, wx + ww, wy, wx + ww, wy + wh, wx, wy + wh], LIT, 0.75 * lit * fl2 * p);
    glint(wx + ww / 2, wy + wh, 0.6 * lit * p, ww);
    const c = Pen.c;
    c.save();
    c.beginPath();
    c.rect(wx, wy, ww, wh);
    c.clip();
    for (let i = 0; i < (S.heads || 0); i++) {
      const hx = wx + 9 + i * 16,
        bob = Math.sin(RT * (1.3 + i * 0.4) + i * 2) * 1.2 + ((S.hd && S.hd[i]) || 0), // hd: a head that has gone down a little
        hf = S.hf ? S.hf[i] : i === 1 ? 1 : i === 0 ? -1 : 0; // which way it's turned
      fHead(hx + hf * 0.8, wy + wh - 4 + bob, i === 0 ? 5.6 : 6.4, hf, p * lit, 3220 + i);
      fBody(hx, wy + wh + 3 + bob, 8, wy + wh + 14, hf * 0.6, p * lit, 3230 + i);
    }
    c.restore();
  } else Pen.fill([wx, wy, wx + ww, wy, wx + ww, wy + wh, wx, wy + wh], '#1e1e22', 0.9 * p);
  Pen.pw = pw;
  PL([wx, wy, wx + ww, wy, wx + ww, wy + wh, wx, wy + wh], p, { close: true, w: 1.8, seed: 3208 });
  if (!G.S.bare) treeJunk(x, y, x0, x1, h, p); // (the new game: none of wendell's junk on it)
  PL([wx - 4, wy + wh + 2, wx + ww + 4, wy + wh + 2], p, { w: 2, seed: 3209 });
  // a sign on it, in a kid's capitals, half rubbed off
  PL([x1 - 24, y - 12, x1 - 6, y - 13], p, { w: 1, seed: 3240, al: 0.5 });
  PL([x1 - 22, y - 8, x1 - 9, y - 8.5], p, { w: 1, seed: 3241, al: 0.4 });
}
// the tree house window, on the tree's plane: [x, y, w, h, z] (speech keeps off it)
const TH_WIN = [KL.trunk - 38, KL.plat - 42, 50, 22, KL.tz - 4];
// what wendell has been building up here: an aerial made of a coat hanger and a broom handle, a wire or two down the boards,
// and a string of old christmas lights round the roof and along the floor, some bulbs dead. G.S.xmas: 0 off .. 1 on (it flickers on).
// they run off the house: they go with the power (Pen.pw), first of all
const XMAS = ['#f2c98c', '#e8836e', '#a6d08e', '#f0dc84', '#e8836e', '#f2c98c', '#9cc0e6', '#f0dc84'];
function treeJunk(x, y, x0, x1, h, p) {
  const S = G.S;
  // the aerial: a broom handle tied to the roof's high corner, a coat hanger bent into a diamond on top, a wire hanging off it
  const ax = x1 - 6,
    ay = y - h - 28,
    sw = Math.sin(RT * 0.9) * 0.6 + windX() * 1.5;
  PL([ax, ay + 2, ax + 1 + sw * 0.4, ay - 46], p, { w: 1.8, seed: 3250 });
  PL([ax - 2, ay - 6, ax + 3, ay - 2], p, { w: 1.2, seed: 3251, al: 0.7 }); // the string round it
  const tx = ax + 1 + sw,
    ty = ay - 46;
  PL([tx, ty, tx - 11, ty - 9, tx + 1, ty - 21, tx + 12, ty - 8, tx, ty], p, { w: 1.3, seed: 3252, j: 0.5 });
  PL([tx + 1, ty - 21, tx + 2, ty - 27, tx - 1, ty - 29], p, { w: 1.1, seed: 3253, al: 0.8 }); // the hook
  // a wire from the aerial down over the roof and in at the window, and one hanging from the floor in a loop
  PL([tx, ty + 2, ax + 9, ay - 14, ax + 12, ay + 4, x1 + 6, y - h + 8, x1 - 4, y - h + 16], p, { w: 1, seed: 3254, al: 0.6, j: 0.6 });
  PL([x1 - 8, y + 7, x1 - 4, y + 26, x1 + 4, y + 34, x1 + 9, y + 27, x1 + 3, y + 22, x1 + 1, y + 44], p, { w: 1, seed: 3255, al: 0.55, j: 0.6 });
  PL([x0 + 4, y + 7, x0 + 1, y + 30, x0 + 4, y + 50, x - 15, y + 60], p, { w: 1, seed: 3256, al: 0.5, j: 0.6 }); // down the trunk, to who knows
  if (S.stripped) return; // taken back: the drum, the battery and the lights are in wendell's wagon
  // toby's washing machine drum, wired to the aerial's pole like a dish: a round lid of holes, tipped up at the sky
  const dx = x1 + 22,
    dy = y - h + 8,
    tw = Math.sin(RT * 0.7) * 0.05;
  PL([ax + 1, ay + 8, dx - 4, dy - 12], p, { w: 1, seed: 3290, al: 0.6 }); // the wire it hangs on
  const rim = Pen.oval(dx, dy, 10, 15, 14, 3291, 0.06).map((v, i) => (i % 2 ? v : v + (v - dx) * tw));
  Pen.fill(rim, COL.paper, p);
  PL(rim, p, { close: true, w: 1.8, seed: 3292, j: 0.4 });
  PL(Pen.oval(dx + 2, dy, 6, 10, 10, 3293, 0.08), p, { close: true, w: 1, seed: 3294, al: 0.6 });
  for (let i = 0; i < 9; i++) Pen.dot(dx - 4 + (i % 3) * 3.5, dy - 7 + Math.floor(i / 3) * 6, 0.9, WL, 0.6 * p); // the holes
  PL([dx - 9, dy + 4, x1 + 2, y - 26], p, { w: 1, seed: 3295, al: 0.55 }); // and a wire from it in at the side
  // a car battery on the floor's edge, two wires off its terminals, one up to the window, one round the corner
  const bx0 = x0 + 4,
    by = y - 1;
  const bat = [bx0, by, bx0, by - 13, bx0 + 22, by - 13, bx0 + 22, by];
  Pen.fill(bat, COL.paper, p);
  shade(bat, p, { gap: 6, seed: 3296, slant: 0.5, al: 0.3 * p });
  PL(bat, p, { close: true, w: 1.8, seed: 3297 });
  PL([bx0 + 4, by - 13, bx0 + 4, by - 16, bx0 + 7, by - 16, bx0 + 7, by - 13], p, { w: 1.1, seed: 3298 });
  PL([bx0 + 15, by - 13, bx0 + 15, by - 16, bx0 + 18, by - 16, bx0 + 18, by - 13], p, { w: 1.1, seed: 3299 });
  PL([bx0 + 5.5, by - 16, bx0 + 2, by - 24, bx0 + 14, by - 30, bx0 + 20, by - 36], p, { w: 1, seed: 3300, al: 0.65, j: 0.5 });
  PL([bx0 + 16.5, by - 16, bx0 + 27, by - 19, bx0 + 33, by - 6, bx0 + 35, by + 12], p, { w: 1, seed: 3301, al: 0.65, j: 0.5 });
  // the christmas lights: a sagging string under the roof's edge, and another along the floor. the wire, then the bulbs
  const on = clamp(S.xmas || 0, 0, 1),
    run = (xa, ya, xb, yb, sag, n, sd) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        pts.push(lerp(xa, xb, t), lerp(ya, yb, t) + Math.sin(t * Math.PI) * sag + Math.sin(t * 19 + sd) * 0.8);
      }
      PL(pts, p, { w: 0.9, seed: sd, al: 0.55, j: 0.4 });
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5 + Math.sin(i * 3.7 + sd) * 0.18) / n,
          bx = lerp(xa, xb, t),
          by = lerp(ya, yb, t) + Math.sin(t * Math.PI) * sag + 2.2,
          k = sd + i,
          dead = hashN(k) % 7 === 0, // a couple of them have been dead for years
          lv = dead ? 0 : on * Pen.pw * (hashN(k * 3 + Math.floor(RT * 1.3)) % 23 === 0 ? 0.55 : 1), // and one or two not quite making contact
          col = XMAS[k % XMAS.length];
        PL([bx, by - 2.2, bx + 0.3, by - 0.6], p, { w: 0.8, seed: k + 40, al: 0.5 });
        if (lv > 0.05) {
          const rgb = parseInt(col.slice(1), 16);
          Pen.glow(bx, by + 1, 7, 7, 0.5 * lv * p, ((rgb >> 16) & 255) + ',' + ((rgb >> 8) & 255) + ',' + (rgb & 255));
          Pen.dot(bx, by + 1, 1.5, col, (0.5 + 0.5 * lv) * p);
        } else Pen.dot(bx, by + 1, 1.2, '#55525a', 0.8 * p);
      }
    };
  run(x0 - 12, y - h + 4, x1 + 14, y - h + 3, 5, 9, 3260);
  run(x0 - 9, y + 8, x1 + 9, y + 8, 7, 8, 3280);
  if (on > 0 && Pen.pw > 0) Pen.glow(x, y - h * 0.5, 90, 70, 0.1 * on * Pen.pw, COL.warm); // all of it, a little warmth on the leaves
}
// a kid's bike, dropped on the lawn where he got off it
function bikeOnLawn(x, p) {
  const w = (cx, sd) => PL(Pen.oval(cx, -3, 12, 4, 12, sd, 0.06), p, { close: true, w: 1.4, seed: sd, al: 0.75 });
  w(x - 14, 2411);
  w(x + 16, 2412);
  PL([x - 14, -3, x - 2, -6, x + 16, -3, x + 4, -7, x - 2, -6], p, { w: 1.5, col: COL.toby, seed: 2413, al: 0.85 });
  PL([x + 4, -7, x + 8, -12, x + 13, -11], p, { w: 1.3, seed: 2414, al: 0.75 });
}
// ---------- the quiet house ----------
// an ordinary house nobody looks after: the blinds down in every window, a gutter hanging, no porch light.
// one window upstairs is lit, dimly (G.S.qLit, 0..1, with the power); a curtain moves in it (G.S.qCur: when it started)
const QWIN = { x: X.quiet + 34, y: -204, w: 58, h: 48 }; // the lit one, upstairs: on the house's plane (Z.house)
function blinds(x, y, w, h, p, sd, n) {
  n = n || 6;
  for (let i = 1; i < n; i++) PL([x + 2, y + (h * i) / n, x + w - 2, y + (h * i) / n + ((i * 7) % 3) * 0.4], p, { w: 0.9, seed: sd + i, al: 0.45 });
  PL([x + w * 0.5, y + 2, x + w * 0.5 + 0.5, y + h * 0.9], p, { w: 0.7, seed: sd + 20, al: 0.35 }); // the cord
}
function quietHouse(p) {
  const S = G.S,
    x = X.quiet;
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
  // the one lit window: dim, the blind half up, a curtain behind it that moves once
  const W = QWIN,
    lit = clamp(S.qLit == null ? 1 : S.qLit, 0, 1) * 0.6;
  litWindow(W.x, W.y, W.w, W.h, p, lit, {});
  const ct = S.qCur != null ? RT - S.qCur : -1,
    cm = ct >= 0 ? Math.sin(clamp(ct / 1.1, 0, 1) * Math.PI) : 0, // it opens a crack, and falls back
    c = Pen.c;
  if (lit * Pen.pw > 0.01) {
    c.save();
    c.beginPath();
    c.rect(W.x, W.y, W.w, W.h);
    c.clip();
    const ex = W.x + W.w * (0.62 - cm * 0.24);
    Pen.fill([ex, W.y, W.x + W.w, W.y, W.x + W.w, W.y + W.h, ex + 3, W.y + W.h], '#3a2b21', 0.75 * p * Pen.pw);
    Pen.line([ex, W.y + 1, ex + 1 + cm * 3, W.y + W.h * 0.5, ex + 3, W.y + W.h - 1], { col: '#3a2b21', w: 2, seed: 3770, j: 0.6, al: 0.9 * p });
    c.restore();
  }
  blinds(W.x, W.y, W.w, W.h * 0.42, p, 3780, 3); // the blind, half up
  PL([W.x, W.y + W.h * 0.42, W.x + W.w, W.y + W.h * 0.44], p, { w: 1.4, seed: 3786, al: 0.8 });
}
// the gate: how wide, how high, how far it hangs open (radians, swung back into the yard about its hinge). G.S.gateT: when she touched it
const QG = { w: 34, h: 30, a: 0.3 };
function gateAng() {
  const t = G.S.gateT != null ? RT - G.S.gateT : 99;
  return QG.a + (t < 99 ? 0.1 * (1 - Math.exp(-t * 7)) + Math.sin(t * 13) * Math.exp(-t * 4) * 0.03 : 0);
}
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
    const A = gateAng(),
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
// where the gate's free end is, on the pavement's plane: where her hand goes
function gateTip() {
  const A = gateAng();
  return proj(X.gate + QG.w - QG.w * Math.cos(A), -QG.h * 0.62, Z.fence + QG.w * Math.sin(A) * 1.6);
}
// toby's washing machine, out on the lawn by his steps with the lid up: a top-loader with nothing in it. the drum's gone
const WASH = { x: 2718, z: 116 }; // its front, on plane z: out on the lawn beside the path, where it was dragged to
function washer(p) {
  const x = WASH.x,
    z = WASH.z,
    zb = z + 20,
    w = 21,
    h = 50;
  // the front: filled with the board, a few strokes of shade down one side, a kick plate, a scrape
  const fr = [x - w, 0, x - w, -h, x + w, -h, x + w, 0];
  Pen.fill(fr, COL.paper, p);
  shade([x - w, -h + 2, x - w + 12, -h + 2, x - w + 12, -2, x - w, -2], p, { gap: 7, seed: 3851, slant: 0.4, al: 0.35 * p });
  PL(fr, p, { close: true, w: 2, seed: 3852, j: 0.5 });
  PL([x - w + 3, -7, x + w - 3, -7], p, { w: 1, seed: 3853, al: 0.5 });
  PL([x + 4, -26, x + 11, -24], p, { w: 0.9, seed: 3854, al: 0.4 });
  inWorld(() => {
    // the top, and the hole in it where the drum was: dark
    F3([x - w, -h, z, x + w, -h, z, x + w, -h, zb, x - w, -h, zb], COL.paper, p);
    L3([x - w, -h, z, x - w, -h, zb, x + w, -h, zb, x + w, -h, z], p, { w: 1.6, seed: 3855 });
    const hole = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      hole.push(x + Math.cos(a) * 14, -h, z + 10 + Math.sin(a) * 8);
    }
    F3(hole, '#151517', 0.95 * p);
    L3(hole.concat(hole.slice(0, 3)), p, { w: 1.4, seed: 3856, j: 0.4 });
    // the panel at the back, two knobs
    F3([x - w, -h, zb, x + w, -h, zb, x + w, -h - 12, zb, x - w, -h - 12, zb], COL.paper, p);
    L3([x - w, -h, zb, x - w, -h - 12, zb, x + w, -h - 12, zb, x + w, -h, zb], p, { w: 1.6, seed: 3857 });
    for (const k of [-11, 9]) {
      const q = proj(x + k, -h - 6, zb);
      PL(Pen.oval(q.x, q.y, 2.6 * q.s, 2.6 * q.s, 6, 3858 + k, 0.15), p, { close: true, w: 1.1, seed: 3859 + k, al: 0.8 });
    }
    // the lid: up against the panel, leaning back a little, crooked
    const ld = P3([x - w + 1, -h - 12, zb - 1, x + w - 1, -h - 12, zb - 1, x + w - 3, -h - 42, zb + 22, x - w + 3, -h - 43, zb + 23]);
    Pen.fill(ld, COL.paper, p);
    shade(ld, p, { gap: 7, seed: 3860, slant: -0.5, al: 0.25 * p });
    PL(ld, p, { close: true, w: 1.8, seed: 3861, j: 0.4 });
  });
}
// two thin wheel tracks pressed into a lawn, close together, from the pavement up and to the right: something small on wheels went this way
const TRACKS = { x0: 2992, z0: Z.edge + 2, x1: 3092, z1: 196 };
function wheelTracks(p) {
  if (G.S.noClues || G.S.bare) return; // natalie's night: no wagon went this way
  const T = TRACKS;
  for (const off of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 9; i++) {
      const k = i / 9;
      pts.push(lerp(T.x0, T.x1, k) + Math.sin(k * 5) * 3 + off * 5, 0, lerp(T.z0, T.z1, Math.pow(k, 0.85)) - off * 6);
    }
    // pressed flat: a dark groove through the grass with a pale edge, broken here and there
    L3(pts, p, { w: 4, col: '#0e0e10', seed: 3870 + off, al: 0.8 });
    L3(pts.slice(0, 15), p, { w: 1.8, col: '#c9d6b4', seed: 3872 + off, al: 0.85 });
    L3(pts.slice(18), p, { w: 1.8, col: '#c9d6b4', seed: 3874 + off, al: 0.8 });
  }
}
// a child's chalk arrow on the pavement, pointing on along the street. a bit wonky, gone over twice
// ARROW.x0: where it was first. natalie rubs it out with her boot (ARROW.a: 1 drawn .. 0 gone, a smudge left) and draws a new one a few steps on
// (ARROW.nx, ARROW.nk: how much of it is drawn so far). ARROW.x is where the clue is: the new one, once it's there
const ARROW = { x: 3168, z: 6, x0: 3168, a: 1, nx: 3240, nk: 0 };
function arrowAt(x, z, k, al, col, s0) {
  const segs = [
    [x - 24, 0, z, x + 14, 0, z - 1, 2.6, 0.9],
    [x - 22, 0, z + 1, x + 15, 0, z, 1.3, 0.5],
    [x + 3, 0, z - 8, x + 16, 0, z - 1, 2.6, 0.9],
    [x + 16, 0, z - 1, x + 4, 0, z + 8, 2.6, 0.9]
  ];
  for (let i = 0; i < 4; i++) {
    const u = clamp(k * 4 - i, 0, 1);
    if (u <= 0) break;
    const g = segs[i];
    L3([g[0], 0, g[2], lerp(g[0], g[3], u), 0, lerp(g[2], g[5], u)], 1, { w: g[6], col, seed: s0 + i, j: 0.6, al: g[7] * al });
  }
}
function chalkArrow(p) {
  if (G.S.noClues || G.S.bare) return; // natalie's night: nobody drew it
  const A = ARROW,
    col = '#f3efe4';
  inWorld(() => {
    if (A.a > 0.01) arrowAt(A.x0, A.z, p, A.a, col, 3880);
    if (A.a < 0.99)
      L3([A.x0 - 22, 0, A.z + 2, A.x0 - 4, 0, A.z - 2, A.x0 + 12, 0, A.z + 1], p, { w: 6, col, seed: 3886, j: 1.2, al: 0.12 * (1 - A.a) }); // the smudge
    if (A.nk > 0) arrowAt(A.nx, A.z + 1, A.nk * p, 1, col, 3890);
  });
}
// the extension lead out of mrs. klein's back door (in the side of her house), across her yard to the tree. the bit up the trunk is in kleinTree
const LEAD_TREE = 0; // the lead used to run up the trunk to the tree house. now natalie takes it from the back step
const LEAD = { x0: X.klein + 300, z0: Z.house + 16, x1: KL.trunk - 18, z1: KL.tz + 2 };
function kleinLead(p) {
  const L = LEAD,
    y = KL.yy;
  if (G.S.stripped) return; // coiled up, in the wagon
  inWorld(() => {
    if (camC() > L.x0) {
      // the back door, in the side wall, and its step
      L3([L.x0, y, Z.house + 6, L.x0, y - 82, Z.house + 6, L.x0, y - 82, Z.house + 28, L.x0, y, Z.house + 28], p, { w: 1.6, seed: 3890 });
      L3([L.x0 + 6, y, Z.house + 4, L.x0 + 6, y, Z.house + 30], p, { w: 1.2, seed: 3891, al: 0.6 });
    }
    if (G.S.leadGone) return; // natalie has it: coiled up, in her wagon
    // out under the door and along the grass in kinks to a loose heap of it (not up the tree any more: natalie comes for it). as she winds it in (G.S.leadK) it gets shorter
    const k0 = clamp(G.S.leadK || 0, 0, 1),
      n = Math.max(1, Math.round(8 * (1 - k0))),
      pts = [L.x0 + 1, y - 2, L.z0, L.x0 + 9, y, L.z0 - 2];
    for (let i = 1; i <= n; i++) pts.push(L.x0 + 9 + i * 8 + Math.sin(i * 2.3) * 4, y, L.z0 - 2 - i * 3 + Math.sin(i * 1.7) * 5);
    L3(pts, p, { w: 3, seed: 3892, j: 0.4, al: 1 });
    if (n > 3) {
      const e = pts.length - 3;
      for (let i = 0; i < 2; i++) {
        const q = proj(pts[e] + 4, y, pts[e + 2] - 2);
        PL(Pen.oval(q.x + i * 2, q.y, 7 * q.s, 2.6 * q.s, 10, 3893 + i, 0.15), p, { close: true, w: 2 * q.s, seed: 3893 + i, j: 0.4 });
      }
    } // a loose heap at the end
  });
}
// the big bush. round, lumpy, darker than the board inside, a few leaf strokes. it shakes (G.S.bushT: when, G.S.bushA: how hard)
function drawBush(x, p) {
  const S = G.S,
    t = S.bushT != null ? RT - S.bushT : 9,
    amp = (S.bushA || 1) * Math.exp(-t * 3.2) * (t > 0 ? 1 : 0),
    sh = Math.sin(t * 38) * 3.2 * amp,
    lift = Math.abs(Math.sin(t * 24)) * 1.8 * amp,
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
// the can, flung: up, over, down, a bounce, and a roll. G.flung: { x, h, vx, vh, r, vr, still }
function drawFlung(f) {
  const c = Pen.c;
  c.save();
  c.translate(f.x, -f.h - 3);
  c.rotate(f.r);
  c.scale(1.35, 1.35);
  sodaCan(1, 4400, { open: true, sq: 1 });
  c.restore();
  if (f.pool) Pen.line(Pen.oval(f.px, 0.5, 6 * f.pool, 1.4 * f.pool, 9, 4410, 0.15), { close: true, w: 1.1, col: SODA, seed: 4411, j: 0.3, al: 0.6 });
}
// soda, in the air: drops, drawn as short strokes along the way they're going; on the ground, a splash
function drawDrops() {
  for (const d of G.drops) {
    const age = RT - d.t0,
      al = d.land ? clamp(1 - (RT - d.land) / 2.5, 0, 1) * 0.7 : 1;
    if (al <= 0 || age < 0) continue;
    if (d.land) Pen.line([d.x - 1.6, d.y + 0.4, d.x + 1.6, d.y + 0.2], { w: 1.3, col: d.col || SODA, seed: d.sd, j: 0.3, al });
    else {
      const sp = Math.hypot(d.vx, d.vy) || 1,
        l = clamp(sp / 90, 0.6, 3.2);
      Pen.line([d.x, d.y, d.x - (d.vx / sp) * l, d.y - (d.vy / sp) * l], { w: d.w, col: d.col || SODA, seed: d.sd, j: 0.2, al });
    }
  }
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
  if (rainK()) Pen.fill([x0, be, x1, be, x1, kb, x0, kb], '#18181c', 0.4 * rainK() * p); // wet slabs, darker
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
  const wet = (G.S && G.S.rain) || 0;
  let al = al0 * (1 - 0.9 * clamp(wet * 1.6, 0, 1)); // it clouds over as the rain comes in: the stars go first
  const c = Pen.c,
    vw = W / K,
    top = -GY / K,
    r = mulberry(77);
  // stars, all over: most small, a few bigger, some twinkling slowly. they hardly move
  for (let i = 0; i < 46; i++) {
    const sx0 = ((((r() * (vw + 200) - G.cam * 0.02) % (vw + 200)) + vw + 200) % (vw + 200)) - 100,
      y = top + 10 + Math.pow(r(), 1.4) * (-200 - top - 10),
      big = r() < 0.15,
      s = big ? 2 + r() : 0.9 + r() * 0.8,
      tw = r() < 0.3 ? 0.55 + 0.45 * Math.sin(RT * (0.6 + r() * 0.8) + i * 2) : 1;
    const a = Math.min(1, al * tw * (big ? 0.9 : 0.55 + r() * 0.3) * (1 + (G.starB || 0) + 0.8 * ((G.S && G.S.stars) || 0))); // a car goes by and for a second the stars are brighter. it's that kind of second. in the dark, they all are
    if (big) {
      Pen.line([sx0 - s, y, sx0 + s, y + 0.2], { w: 1.1, seed: 300 + i, j: 0.1, al: a, col: '#f4ecd8', still: true });
      Pen.line([sx0, y - s, sx0 + 0.2, y + s], { w: 1.1, seed: 360 + i, j: 0.1, al: a, col: '#f4ecd8', still: true });
    } else Pen.dot(sx0, y, s * 0.7, '#ece6d6', a);
  }
  // the power cut: every light out, and all the rest come out (G.S.stars, 0..1), one at a time, the faintest last, and a pale band of them across
  const more = (G.S && G.S.stars) || 0;
  if (more > 0.01) {
    const r2 = mulberry(4243),
      span = vw + 200,
      sky = -205 - top;
    for (let i = 0; i < 420; i++) {
      const band = i < 190,
        u = r2(),
        sx0 = ((((u * span - G.cam * 0.02) % span) + span) % span) - 100,
        g = (r2() + r2() + r2() - 1.5) * 0.5,
        y = band ? top + sky * (0.1 + 0.55 * u) + g * 60 : top + 8 + Math.pow(r2(), 1.15) * (sky - 14),
        th = r2(),
        lum = band ? 0.3 + r2() * 0.4 : 0.4 + r2() * 0.6,
        sz = band ? 0.45 + r2() * 0.45 : 0.55 + r2() * 0.8,
        big = !band && r2() < 0.06,
        tw = r2() < 0.35 ? 0.65 + 0.35 * Math.sin(RT * (0.8 + r2()) + i) : 1,
        a = al * lum * tw * clamp((more * 1.3 - th * (band ? 1.1 : 1)) / 0.15, 0, 1);
      if (y > -205 || a < 0.01) continue;
      if (big) {
        Pen.line([sx0 - 1.8, y, sx0 + 1.8, y + 0.2], { w: 1, seed: 4300 + i, j: 0.1, al: Math.min(1, a * 1.4), col: '#f4ecd8', still: true });
        Pen.line([sx0, y - 1.8, sx0 + 0.2, y + 1.8], { w: 1, seed: 4700 + i, j: 0.1, al: Math.min(1, a * 1.4), col: '#f4ecd8', still: true });
      } else Pen.dot(sx0, y, sz, '#ece6d6', a);
    }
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
  const mx = drawMoon(al0 * (1 - 0.55 * wet), vw, top);
  al = al0;
  // a thin cloud or two, line only, drifting. the edge nearest the moon catches it
  // when it rains there are more of them, bigger, and they come in over the moon
  for (let i = 0; i < 6; i++) {
    const big = i > 1,
      ca = big ? al0 * clamp(wet * 3 - (i - 2) * 0.45, 0, 1) : al0;
    if (ca < 0.02) continue;
    const span = vw + 320,
      cx = ((((i * 520 + 60 + RT * (2 + (i % 3) * 0.8) - G.cam * (0.06 + (i % 2) * 0.03)) % span) + span) % span) - 160,
      cy = big ? top + 52 + (i - 2) * 30 : top + 120 + i * 46,
      cw = big ? 170 + (i - 2) * 22 : 90 + i * 30,
      ch = big ? 24 + (i % 2) * 6 : 16 + i * 5;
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
    x1 = x0 + G.viewW + 40,
    sink = climbK() * 58; // up the hill: the far hills go down, and there's more sky
  c.save();
  c.translate(0, sink);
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
    Pen.pw = powerAt(G.cam + x);
    Pen.glow(x, y, 6, 4, 0.4 * al, COL.warm);
    Pen.pw = 1;
  } // far windows, lit
  c.restore();
}

// ---------- the garage, next to the house, the door rolled up. a bare bulb, a pegboard of tools he has never used, and jess's old bike, upside down ----------
function drawGarage(p) {
  const c = Pen.c,
    x = X.garage,
    w = X.gW,
    h = 170,
    S = G.S,
    sw = Math.sin(RT * 1.3) * 0.07 + (S.bulb ? Math.sin((RT - S.bulb) * 7) * Math.exp(-(RT - S.bulb) * 1.5) * 0.35 : 0),
    cc = camC();
  if (x > cc)
    inWorld(() => {
      F3([x, 0, Z.house, x, 0, Z.house + 120, x, -h, Z.house + 120, x, -h, Z.house], COL.paper, p);
      L3([x, 0, Z.house + 120, x, -h, Z.house + 120, x, -h, Z.house], p, { w: 1.3, seed: 1000, al: 0.6 });
    });
  {
    const gw = [x - 10, 0, x - 10, -h - 8, x + w + 8, -h - 8, x + w + 8, 0],
      gb = [x - 18, -h - 8, x + w * 0.5, -h - 62, x + w + 16, -h - 8];
    Pen.fill(gw, COL.paper, p);
    Pen.fill(gb, COL.paper, p);
    shade([x - 10, -h - 8, x + w + 8, -h - 8, x + w + 8, -h + 2, x - 10, -h + 2], p, { gap: 7, seed: 1003 });
    shade([x + w * 0.5, -h - 54, x + w * 0.75, -h - 31, x + w * 0.5, -h - 31], p, { gap: 6, seed: 1004, slant: -0.5 });
  }
  Pen.fill([x, 0, x, -h, x + w, -h, x + w, 0], '#221f20', p);
  POOLS.push([x + w * 0.5, w * 0.7, Pen.pw]);
  glint(x + w * 0.5, -90, 0.8 * p, w * 0.5);
  PL([x - 18, -h - 7, x + w * 0.5, -h - 62, x + w + 16, -h - 7], p, { w: 2.8, seed: 1001, j: 0.8, al: 0.95 });
  PL([x + w * 0.5 + 4, -h - 58, x + w * 0.86, -h - 26], p, { w: 1.3, col: COOL, seed: 1009, al: 0.45 });
  PL([x - 10, 0, x - 10, -h - 8], p, { w: 2, seed: 999 });
  PL([x + w + 8, 0, x + w + 8, -h - 8], p, { w: 2, seed: 998 });
  // inside: warm, and a bit of a mess
  const on = clamp((p - 0.5) * 2, 0, 1) * Pen.pw,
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
  // the bulb, on its cord. it swings a little, more when something gets dropped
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
  const wr = S.wrench;
  if (wr) {
    c.save();
    c.translate(wr.x, -2.5 - wr.h);
    c.rotate(wr.r);
    Pen.line([-10, 0, 10, 0], { w: 3, col: COL.pencil, seed: 1020, j: 0.25 });
    Pen.line(Pen.arc(13, 0, 3.6, 3.6, 0.7, TAU - 0.7, 7), { w: 2.4, col: COL.pencil, seed: 1021, j: 0.2 });
    c.restore();
  } // the wrench, on the floor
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
    la = clamp(B.lamp || 0, 0, 1) * Pen.pw;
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
  const on0 = clamp((p - 0.6) * 2.5, 0, 1),
    on = on0 * Pen.pw; // the power
  if (on0 <= 0) return;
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
    c.globalAlpha = 0.9 * on0 * (1 - Math.min(1, on * lit * 1.5)) * Pen.fade;
    c.fillStyle = '#1e1e22';
    c.fillRect(r[0], r[1], r[2], r[3]); // dark glass, when it's out
    c.globalAlpha = 1;
    glint(r[0] + r[2] / 2, r[1] + r[3], 0.7 * on * lit, r[2]);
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
  porchLight(dr[0] + dr[2] + 22, dr[1] + 10, on0, 1170);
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
  c.restore();
}
// the pebble she kicks
function drawPebble() {
  const b = G.peb;
  if (!b || NAMED.lamp1.r <= 0) return;
  const c = Pen.c;
  c.save();
  c.translate(b.x, -2.2 - b.h);
  c.rotate(b.r);
  Pen.shape(Pen.oval(0, 0, 3, 2.3, 7, 691, 0.2), { w: 1.6, seed: 692, j: 0.2 });
  c.restore();
}

// ---------- rain: a preview, only with ?rain. G.S.rain is how hard it is, 0..1, and everything here scales with it ----------
// (so the story can bring it on slowly later: drops, the lights in the wet road, the water in the gutter and the sound all follow it)
const rainK = () => (G && G.S.rain) || 0;
// the lights that show in the wet road, gathered as they're drawn this frame and used the next: x, y, z (their plane), how bright, how wide (0: a street lamp)
const GLINT = { now: [], last: [] };
function glint(x, y, a, w) {
  a *= Pen.pw;
  if (!rainK() || a <= 0.02) return;
  GLINT.now.push(x, y, Pen.z || 0, a, w);
}
const DRAINS = [380, 1290, 2770, 3330], // grates in the kerb
  ZG = -43, // the gutter, just in front of the kerb
  RAINL = [
    // the drops, at three depths: far ones fainter, shorter and slower. n: how many per RTILE of the street at full rain
    { z: 300, n: 30, len: 8, w: 0.9, al: 0.38, sp: 300 },
    { z: 70, n: 26, len: 12, w: 1.1, al: 0.48, sp: 360 },
    { z: -50, n: 16, len: 17, w: 1.4, al: 0.55, sp: 430 }
  ],
  RTILE = 500,
  RSPAN = 640,
  RSLANT = 0.17;
const DROPS = (() => {
  const r = mulberry(4401),
    a = [];
  for (let i = 0; i < 40; i++) a.push([r(), r(), 0.85 + r() * 0.3, 0.7 + r() * 0.6]);
  return a;
})();
// the gutter in stretches, each running along to a drain: [from, to]. the water parts halfway between two drains
const GUTTER = (() => {
  const g = [[-700, DRAINS[0]]];
  for (let i = 0; i < DRAINS.length - 1; i++) {
    const m = (DRAINS[i] + DRAINS[i + 1]) / 2;
    g.push([m, DRAINS[i]], [m, DRAINS[i + 1]]);
  }
  g.push([X.edge + 500, DRAINS[DRAINS.length - 1]]);
  return g;
})();
const hf = n => (hashN(n) % 10007) / 10007;
// one layer of drops, on its own plane (so it slides by at its own speed). they fall to the ground at their own depth
function rainLayer(i) {
  const R = rainK();
  if (!R) return;
  const L = RAINL[i],
    s = dS(L.z),
    cc = camC(),
    hz = DEPTH.HZ * (1 - s);
  planeT(L.z);
  const xa = cc + (G.cam - 20 - cc) / s,
    xb = cc + (G.cam + G.viewW + 20 - cc) / s,
    ya = (-GY / K - 10 - hz) / s,
    yb = ((H - GY) / K - hz) / s + 20,
    n = Math.round(L.n * R),
    sl = RSLANT + windX() * 0.12,
    lm = GLINT.last;
  for (let k = Math.floor(xa / RTILE) - 1; k <= Math.floor(xb / RTILE); k++) {
    const kv = hf(k + 9001);
    for (let j = 0; j < n; j++) {
      const d = DROPS[j],
        y = -RSPAN + ((d[1] + kv + (RT * L.sp * d[2]) / RSPAN) % 1) * RSPAN,
        len = L.len * d[3];
      if (y < ya || y - len > yb) continue;
      const x = (k + d[0]) * RTILE + sl * y;
      if (x < xa || x > xb) continue;
      // in a street lamp's light it shows up, warm
      let b = 0;
      const px = cc + (x - cc) * s,
        py = hz + y * s;
      for (let g = 0; g < lm.length; g += 5)
        if (lm[g + 4] === 0) {
          const q = proj(lm[g], lm[g + 1], lm[g + 2]),
            dy = py - q.y;
          if (dy > -8 && dy < 200) b = Math.max(b, lm[g + 3] * clamp(1 - Math.abs(px - q.x - dy * 0.12) / (12 + dy * 0.32), 0, 1));
        }
      Pen.line([x - sl * len, y - len, x, y], {
        w: L.w * (1 + b * 0.3),
        col: b > 0.15 ? '#f6ddb2' : '#c8cedb',
        j: 0.35,
        seed: j * 31 + k * 7 + i,
        al: Math.min(0.9, L.al * (0.8 + 0.4 * d[3]) * (1 + b * 2.2))
      });
    }
  }
}
const rainFar = () => rainLayer(0),
  rainMid = () => rainLayer(1),
  rainNear = () => rainLayer(2);
// the wet ground, under everybody: the road darker, the lights in it, rings where drops land, water in the gutter running to the drains
function wetGround() {
  const R = rainK();
  if (!R) return;
  const lm = GLINT.now;
  GLINT.now = GLINT.last;
  GLINT.now.length = 0;
  GLINT.last = lm;
  worldT();
  const x0 = G.cam - 20,
    x1 = G.cam + G.viewW + 20,
    kb = proj(0, 0, Z.kerb).y,
    yb = (H - GY) / K + 4,
    span = yb - kb - 8,
    cc = camC();
  Pen.fill([x0, kb + 5, x1, kb + 5, x1, yb + 10, x0, yb + 10], '#0b0b0e', 0.22 * R);
  // the lights, upside down in the road: broken streaks of their own colour, wobbling slowly
  for (let g = 0; g < lm.length; g += 5) {
    const q = proj(lm[g], 0, lm[g + 2]),
      a = lm[g + 3],
      lampy = lm[g + 4] === 0,
      sd = Math.round(lm[g] * 3),
      n = lampy ? 6 : 4,
      ln = lampy ? span : span * (0.4 + 0.25 * a),
      cols = lampy ? [0] : lm[g + 4] > 40 ? [-0.17, 0.17] : [0];
    if (q.x < x0 - 30 || q.x > x1 + 30) continue;
    Pen.glow(q.x, kb + 8 + ln * 0.4, lampy ? 16 : 10 + lm[g + 4] * q.s * 0.2, ln * 0.55, (lampy ? 0.24 : 0.12) * a * R, COL.warm); // the light, soft in the wet
    for (const cf of cols)
      for (let i = 0; i < n; i++) {
        const f = (i + 0.2 + hf(sd + i) * 0.6) / n,
          y = kb + 8 + f * ln,
          l = (ln / n) * (0.7 + 0.35 * hf(sd + i + 50)) * (0.8 + 0.25 * Math.sin(RT * 0.7 + i * 1.3)),
          xx = q.x + cf * lm[g + 4] * q.s + (hf(sd + i + 90) - 0.5) * 3 * (1 + f) + Math.sin(RT * 1.1 + i * 1.7 + sd) * 1.2 * (0.5 + f);
        Pen.line([xx, y, xx + Math.sin(RT * 0.8 + i) * 0.8, y + l], {
          w: (lampy ? 5.5 : 3) * (1 - f * 0.25),
          col: LIT,
          j: 0.9,
          seed: sd + i * 3,
          al: Math.min(0.95, (lampy ? 1.1 : 0.75) * a) * R * (1 - f * 0.45) * (0.7 + 0.3 * Math.sin(RT * 0.9 + i * 2.1))
        });
      }
  }
  // rings where drops land, a few at a time, on the road and the pavement
  {
    const zb = DEPTH.F / (1 - yb / DEPTH.HZ) - DEPTH.F;
    for (let i = 0, n = Math.round(18 * R); i < n; i++) {
      const T = 0.7 + hf(i * 7 + 1) * 0.6,
        tt = RT / T + hf(i * 13 + 5),
        cy = Math.floor(tt),
        u = (tt - cy) / 0.7;
      if (u >= 1) continue;
      const h = i * 7919 + cy * 104729,
        z = lerp(Z.edge - 2, zb, Math.pow(hf(h + 1), 0.8)),
        s = dS(z),
        px = G.cam + hf(h) * G.viewW,
        py = proj(0, 0, z).y,
        r = (1.2 + u * 5) * s;
      if (Math.abs(z - Z.kerb) < 4) continue; // not on the kerb's edge
      Pen.line(Pen.arc(px, py, r, r * 0.3, 0, TAU, 10), {
        kind: 'pencil',
        close: true,
        w: 0.9 * s,
        col: '#c8cedb',
        seed: i + 300,
        al: (1 - u) * 0.42
      });
    }
  }
  // the gutter: a thin line of water, and bits drifting along it to the drains
  {
    const gy = proj(0, 0, ZG).y,
      s = dS(ZG),
      wa = cc + (x0 - cc) / s,
      wb = cc + (x1 - cc) / s;
    for (let k = Math.floor(wa / 70); k <= Math.floor(wb / 70); k++) {
      const a = proj(k * 70 + hf(k + 600) * 12, 0, ZG).x,
        b = proj(k * 70 + 56 - hf(k + 700) * 14, 0, ZG).x;
      Pen.line([a, gy + 0.4, (a + b) / 2, gy + 0.9, b, gy + 0.3], { kind: 'pencil', w: 1.1, col: COOL, seed: k + 620, j: 0.4, al: 0.36 * R });
    }
    for (let sg = 0; sg < GUTTER.length; sg++) {
      const [ga, gb] = GUTTER[sg],
        len = Math.abs(gb - ga),
        n = Math.round((len / 18) * R),
        dir = Math.sign(gb - ga);
      if (Math.max(ga, gb) < wa - 20 || Math.min(ga, gb) > wb + 20) continue;
      for (let j = 0; j < n; j++) {
        const q = (hf(sg * 1000 + j) + (RT * 26 * (0.8 + hf(sg * 1000 + j + 500) * 0.4)) / len) % 1,
          wx = lerp(ga, gb, q);
        if (wx < wa - 10 || wx > wb + 10) continue;
        const end = clamp((q - 0.9) / 0.1, 0, 1), // at the drain it turns in towards the grate
          z = lerp(ZG, ZG - 5, end),
          p0 = proj(wx - dir * (3 + hf(j + 77) * 3), 0, lerp(ZG, ZG - 5, Math.max(0, end - 0.15))),
          p1 = proj(wx, 0, z),
          warm = lampNear(wx) > 0.35;
        Pen.line([p0.x, p0.y + 0.5, p1.x, p1.y + 0.5], {
          kind: 'pencil',
          w: 1.2,
          col: warm ? '#f6ddb2' : '#d6dbe6',
          j: 0.3,
          seed: j + sg * 50,
          al: 0.55 * clamp(q * 8, 0, 1) * (1 - end * 0.8) * Math.min(1, R * 2)
        });
      }
    }
  }
  // the drains: an iron grate in the road at the kerb, a slot in the kerb, and the water going round and in
  for (const D of DRAINS) {
    const s = dS(ZG);
    if (proj(D + 30, 0, ZG).x < x0 || proj(D - 30, 0, ZG).x > x1) continue;
    const al = Math.min(1, R * 3),
      gr = P3([
        D - 16,
        0,
        -39,
        D - 14,
        0,
        -39,
        D + 14,
        0,
        -39,
        D + 16,
        0,
        -39,
        D + 16.2,
        0,
        -41,
        D + 16.8,
        0,
        -51,
        D + 17,
        0,
        -53,
        D + 15,
        0,
        -53,
        D - 15,
        0,
        -53,
        D - 17,
        0,
        -53,
        D - 16.8,
        0,
        -51,
        D - 16.2,
        0,
        -41
      ]),
      ka = proj(D - 15, 0, Z.kerb),
      kc = proj(D + 15, 0, Z.kerb);
    Pen.fill([ka.x, kb + 1.5, kc.x, kb + 1.5, kc.x, kb + 5.5, ka.x, kb + 5.5], '#101013', 0.9 * al);
    PL([ka.x, kb + 1.2, kc.x, kb + 1.2], 1, { w: 1, seed: D + 1, al: 0.5 * al });
    Pen.fill(gr, '#111114', 0.85 * al);
    PL(gr, 1, { close: true, w: 1.3, seed: D + 2, al: 0.45 * al });
    for (let b = 1; b < 6; b++) L3([D - 16 + b * 5.3, 0, -40, D - 16.5 + b * 5.5, 0, -52], 1, { w: 1, seed: D + 3 + b, al: 0.35 * al });
    const cxy = proj(D, 0, -46);
    for (let i = 0; i < 4; i++) {
      const f = (RT * 0.55 + i / 4) % 1,
        rr = (1 - f) * 11 * s,
        a = -RT * 2.4 + i * (TAU / 4) + f * 3;
      Pen.line(Pen.arc(cxy.x, cxy.y, rr, rr * 0.32, a, a + 1, 4), {
        kind: 'pencil',
        w: 1.1,
        col: '#d6dbe6',
        seed: D + 20 + i,
        j: 0.2,
        al: 0.5 * R * Math.min(1, (1 - f) * 2.5)
      });
    }
  }
}
// how close the middle of the screen is to a drain, 0..1 (for the trickle)
function drainNear() {
  let w = 0;
  for (const D of DRAINS) w = Math.max(w, clamp(1 - Math.abs(camC() - D) / 260, 0, 1));
  return w;
}

// ---------- wendell's wagon, and what was in it ----------
// a child's pull wagon: a shallow box with red strokes on its side, four small wheels, a long handle. G.wagon: { x, y, z, hf (which way the
// handle points), rot (the wheels), load (what's in it), hand (where the handle ends, on the pavement's plane: the hand pulling it) }
const WAGC = '#c8503f';
const WPARK = { x: 3592, y: KL.yy, z: 160, hf: 1, rot: 0.4, load: [] }; // in mrs. klein's yard, by the hedge, all the first half of the evening
function drawWagon(w, p) {
  const c = Pen.c,
    hf = w.hf || -1,
    sd = 4900,
    rat = Math.sin(RT * 31) * 0.5 * clamp(Math.abs(w.vx || 0) / 40, 0, 1); // it rattles when it rolls
  c.save();
  c.translate(w.x, (w.y || 0) + rat * 0.4);
  c.scale(-hf * 1.25, 1.25); // drawn with the handle end at -x, a bit bigger than its numbers
  // the far wheels first, a little up and along, fainter
  const wheel = (wx, wy, r, al, k) => {
    PL(Pen.oval(wx, wy, r, r, 9, sd + k, 0.08), p, { close: true, w: 1.6, seed: sd + k, al });
    const a = (w.rot || 0) * -hf;
    PL([wx - Math.cos(a) * r * 0.8, wy - Math.sin(a) * r * 0.8, wx + Math.cos(a) * r * 0.8, wy + Math.sin(a) * r * 0.8], p, {
      w: 1,
      seed: sd + k + 1,
      al: al * 0.8
    });
    Pen.dot(wx, wy, 1.1, WL, al * p);
  };
  wheel(-11, -7.5, 5, 0.55, 10);
  wheel(19, -7.5, 5, 0.55, 12);
  // what's in it, sticking up over the side
  const L = w.load || [];
  if (L.includes('battery')) drawProp1('battery', 12, -21, p);
  if (L.includes('drum')) drawProp1('drum', -1, -29, p);
  if (L.includes('lights')) drawProp1('lights', 2, -38, p);
  if (L.includes('lead')) drawProp1('lead', -15, -22, p);
  // the box: its inside showing a little at the top, the near side with red strokes along it
  const rim = [-23, -21, -20, -25, 26, -25, 23, -21],
    side = [-22, -9, -23, -21, 23, -21, 22, -9];
  PL(rim, p, { close: true, w: 1.4, seed: sd + 20, al: 0.8 });
  Pen.fill(side, COL.paper, p);
  Pen.hatch(side, { gap: 3.2, w: 1.3, col: WAGC, seed: sd + 21, p, slant: 0.35, al: 0.75 });
  PL(side, p, { close: true, w: 2, seed: sd + 22, j: 0.4 });
  PL([-21, -19, 21, -19], p, { w: 1.2, col: WAGC, seed: sd + 23, al: 0.9 });
  wheel(-14, -5, 5, 1, 14);
  wheel(16, -5, 5, 1, 16);
  // the handle: from the front, out to the hand pulling it (or lying on the ground)
  let hx = -48,
    hy = -2;
  if (w.hand) {
    hx = ((w.hand.x - w.x) * -hf) / 1.25;
    hy = (w.hand.y - (w.y || 0)) / 1.25;
  }
  const L2 = Math.hypot(hx + 23, hy + 13) || 1,
    ux = (hx + 23) / L2,
    uy = (hy + 13) / L2,
    ex = -23 + ux * Math.min(L2, 46),
    ey = -13 + uy * Math.min(L2, 46);
  PL([-23, -13, (ex - 23) / 2, (ey - 13) / 2 + 0.6, ex, ey], p, { w: 1.8, seed: sd + 24, j: 0.3 });
  PL([ex - uy * 3, ey + ux * 3, ex + uy * 3, ey - ux * 3], p, { w: 1.6, seed: sd + 25 }); // the grip across its end
  c.restore();
}
// the things, by themselves: drawn round (x, y). in the wagon, in a hand, or set down
function drawProp(kind, x, y, p, sd) {
  sd = sd || 4950;
  const c = Pen.c;
  c.save();
  c.translate(x, y);
  c.scale(1.35, 1.35); // a little bigger than life: they have to read from across the street
  x = y = 0;
  drawProp1(kind, x, y, p, sd);
  c.restore();
}
function drawProp1(kind, x, y, p, sd) {
  if (kind === 'drum') {
    // the washing machine's drum: a round face of holes, a rim, the depth of it behind
    const o = Pen.oval(x, y, 10, 10, 14, sd, 0.05);
    Pen.fill([x, y - 10, x + 6, y - 10, x + 6, y + 10, x, y + 10], COL.paper, p);
    PL([x, y - 10, x + 6, y - 9.5, x + 7, y, x + 6, y + 9.5, x, y + 10], p, { w: 1.4, seed: sd + 1, al: 0.75 });
    Pen.fill(o, COL.paper, p);
    PL(o, p, { close: true, w: 1.8, seed: sd + 2, j: 0.35 });
    PL(Pen.oval(x, y, 6, 6, 10, sd + 3, 0.08), p, { close: true, w: 1, seed: sd + 3, al: 0.6 });
    for (let i = 0; i < 8; i++) Pen.dot(x + Math.cos(i * 0.785) * 8, y + Math.sin(i * 0.785) * 8, 0.8, WL, 0.65 * p);
  } else if (kind === 'battery') {
    const b = [x - 9, y + 6, x - 9, y - 6, x + 9, y - 6, x + 9, y + 6];
    Pen.fill(b, COL.paper, p);
    shade(b, p, { gap: 5, seed: sd + 10, slant: 0.5, al: 0.3 * p });
    PL(b, p, { close: true, w: 1.7, seed: sd + 11 });
    PL([x - 6, y - 6, x - 6, y - 8.5, x - 3.5, y - 8.5, x - 3.5, y - 6], p, { w: 1.1, seed: sd + 12 });
    PL([x + 3.5, y - 6, x + 3.5, y - 8.5, x + 6, y - 8.5, x + 6, y - 6], p, { w: 1.1, seed: sd + 13 });
  } else if (kind === 'lights') {
    // a loose coil of old christmas lights, the bulbs dark
    for (let i = 0; i < 3; i++)
      PL(Pen.oval(x + i * 1.5 - 1.5, y + i * 0.8, 9 - i, 4.5 - i * 0.4, 11, sd + 20 + i, 0.15), p, {
        close: true,
        w: 0.9,
        seed: sd + 20 + i,
        al: 0.6,
        j: 0.5
      });
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3;
      Pen.dot(x + Math.cos(a) * 8, y + Math.sin(a) * 4 + 1, 1.2, XMAS[i % XMAS.length], 0.7 * p);
    }
  } else if (kind === 'lead') {
    // the extension lead, coiled: fat loops of cable, the plug hanging off it
    for (let i = 0; i < 3; i++)
      PL(Pen.oval(x + i - 1, y + i * 0.7, 8 - i * 0.6, 4.6 - i * 0.3, 11, sd + 30 + i, 0.12), p, { close: true, w: 2.2, seed: sd + 30 + i, j: 0.4 });
    PL([x + 7, y + 2, x + 11, y + 6, x + 12, y + 9], p, { w: 1.8, seed: sd + 34 });
    PL([x + 10, y + 9, x + 14, y + 9, x + 14, y + 12, x + 10, y + 12], p, { close: true, w: 1.3, seed: sd + 35 });
  }
}
// toby's front door, from inside: open (G.S.tDoor 0..1), a slab of warm hallway
function tobyDoor(p) {
  const a = clamp(G.S.tDoor || 0, 0, 1);
  if (a < 0.02) return;
  const x = X.toby + 110,
    w = 52,
    h = 140,
    on = a * Pen.pw;
  Pen.fill([x, 0, x, -h, x + w * a, -h, x + w * a, 0], '#e6c590', 0.5 * on * p);
  Pen.glow(x + w * 0.5, -70, 70, 80, 0.3 * on * p, COL.warm);
  Pen.glow(x + w * 0.5, 10, 80, 18, 0.25 * on * p, COL.warm);
  PL([x + w * a, 0, x + w * a, -h], p, { w: 1.8, seed: 4990, al: 0.8 }); // the door's edge, swung in
}

// ---------- beyond the street: the trees, the hill, the old observatory ----------
// past the quiet house the pavement stops in long grass. then trees, no lamps, the path going up (the climb is sold by the layers behind:
// the far hills and the street sink and more sky opens, climbK), and at the top an old round observatory nobody uses: a dome with a slot of
// light, the dog house's christmas lights over its wide door, a telly aerial lashed to the dome, a low wide dusty window. natalie's.
// OB: where it all is. the building's front wall is on plane z, its room goes back to zb. win / door: holes in the front wall, on its plane
const OB = {
  grass: 4300, // the pavement ends
  woods: [4340, 5330],
  crest: 5330, // the top of the climb: from here on it's the flat top of the hill
  x: 5900, // the building's middle, on its own plane
  r: 205, // half its width
  z: 50,
  zb: 150,
  h: 176, // the wall's height (the dome sits on it)
  win: [5696, 5884, -164, -18], // the big dusty window, nearly to the ground: x0, x1, top, sill
  door: [5944, 6020, -116], // the wide door: x0, x1, its top
  hoop: { x: 5840, z: 112, y: -92, r: 54 }, // the machine: a ring as big as a door, on a plinth (its bottom at RING_BOT)
  box: { x: 5757, z: 90 }, // its control box on a post: one big button
  comp: { x: 5703, z: 92 }, // her computer, on a desk on the left
  tv: { x: 5990, z: 92 }, // an old telly on a crate, by the door
  cam: { x: 5904, z: 104 }, // a video camera on a tripod, by the ring
  wag: 5520 // where natalie lets go of the wagon on her way up: it stays on the grass, clear of the window and the door
};
// how dark it is out here: nothing on the street, all of it in the trees, a little less on the open hilltop
const woodsDark = () => {
  const c = camC();
  return clamp((c - OB.grass + 60) / 300, 0, 1) * (1 - 0.35 * clamp((c - OB.crest - 60) / 300, 0, 1));
};
// how far up the hill she is (0 at the foot of the trees, 1 at the top), from where the camera is
const climbK = () => clamp((camC() - OB.woods[0] - 40) / (OB.crest - OB.woods[0] - 80), 0, 1);
// the power out here: the observatory runs off the street (the lead from mrs. klein's), but through natalie's own switch (G.S.obsPow).
// a dip on the street dips it too. the street's sweep (a power cut) does not reach it
const obsPow = () => clamp(G.S.obsPow == null ? 1 : G.S.obsPow, 0, 1) * (G.pow && G.pow.dip ? powerAt(OB.x) : 1);
// ---------- the trees ----------
// a trunk: two wobbly lines up out of the picture, filled with the board, bark in a few strokes, the moon down one edge
function trunk(x, w, h, p, sd, o) {
  o = o || {};
  const r = mulberry(sd),
    lean = (r() - 0.5) * 10,
    L = [],
    R = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      y = -h * t,
      ww = w * (1 - t * 0.3) + (i === 0 ? w * 0.4 : 0),
      cx = x + lean * t + Math.sin(t * 5 + sd) * w * 0.12;
    L.push(cx - ww / 2, y);
    R.unshift(cx + ww / 2, y);
  }
  const pts = L.concat(R);
  Pen.fill(pts, COL.paper, p);
  const al = o.al == null ? 0.7 : o.al;
  PL(L, p, { w: o.lw || 2, seed: sd, j: 0.9, al });
  PL(R, p, { w: (o.lw || 2) * 0.8, seed: sd + 1, j: 0.9, al: al * 0.8 });
  PL(R.slice(0, 6), p, { w: 1.1, col: COOL, seed: sd + 2, al: al * 0.5 }); // the moon down its edge, up high
  for (let i = 0; i < Math.round(h / 60); i++) {
    const t = 0.1 + r() * 0.75,
      y = -h * t,
      cx = x + lean * t,
      bw = w * 0.3 * (1 - t * 0.3);
    PL([cx - bw + r() * 4, y, cx - bw * 0.2, y - 10 - r() * 14], p, { w: 1, seed: sd + 10 + i, al: al * 0.45 }); // bark, a stroke or two
  }
  if (o.branch) {
    const t = 0.55 + r() * 0.3,
      y = -h * t,
      cx = x + lean * t,
      s = r() < 0.5 ? -1 : 1;
    PL([cx + s * w * 0.3, y, cx + s * (w + 30), y - 34, cx + s * (w + 54), y - 40], p, { w: 1.6, seed: sd + 30, j: 1, al: al * 0.8 });
    PL([cx + s * (w + 30), y - 34, cx + s * (w + 40), y - 64], p, { w: 1.1, seed: sd + 31, j: 1, al: al * 0.6 });
  }
  if (o.roots)
    for (const s of [-1, 1]) PL([x + s * w * 0.4, -4, x + s * w * 0.9, 1, x + s * w * 1.3, 2], p, { w: 1.4, seed: sd + 40 + s, al: al * 0.7 });
}
// a stand of trees on one plane: trunks along it, seeded, some leaning, the tops out of the picture
function woodRow(x0, x1, z, gap, p, sd, o) {
  o = o || {};
  const r = mulberry(sd);
  for (let x = x0 + r() * gap; x < x1; x += gap * (0.6 + r() * 0.8)) {
    const w = o.w ? o.w * (0.7 + r() * 0.6) : 14 + r() * 12,
      br = r() < 0.4;
    if (o.skip && o.skip(x)) continue;
    trunk(x, w, o.h || 460, p, sd + ((x * 7) | 0), { al: o.al, branch: br, roots: o.roots, lw: o.lw });
  }
}
// the ground out past the pavement: long grass all the way, and the path, a worn line through it
function woodsGround(p) {
  const x0 = OB.grass - 10,
    x1 = OB.x + OB.r + 400;
  tufts(x0, x1, 14, 260, 300, 5101, p, 0, 2.4);
  tufts(x0, x1, -34, -8, 90, 5102, p, 0, 3); // near, in front of their feet: tall
  PL(P3([x0 + 20, 0, 12, x1 - 300, 0, 12]), p, { w: 1, seed: 5103, al: 0.22, j: 1.4 });
  PL(P3([x0 + 20, 0, -14, x1 - 300, 0, -14]), p, { w: 1, seed: 5104, al: 0.18, j: 1.4 });
}
// fireflies: a few, slow, in the trees. a warm dot that comes and goes
function fireflies() {
  const c = camC();
  if (c < OB.grass - 100 || c > OB.crest + 300) return;
  const r = mulberry(5151);
  for (let i = 0; i < 8; i++) {
    const bx = OB.woods[0] + r() * (OB.woods[1] - OB.woods[0]),
      by = -30 - r() * 90,
      ph = r() * 20,
      sp = 0.15 + r() * 0.15,
      bs = 0.5 + r() * 0.5,
      x = bx + Math.sin(RT * sp + ph) * 40 + Math.sin(RT * sp * 2.3 + ph) * 12,
      y = by + Math.sin(RT * sp * 1.7 + ph * 2) * 14,
      bl = Math.max(0, Math.sin(RT * bs + ph)),
      a = bl * bl;
    if (a < 0.02) continue;
    Pen.glow(x, y, 9, 9, 0.5 * a, '236,220,140');
    Pen.dot(x, y, 1.2, '#f4e8a8', a);
  }
}
// ---------- the street, far off and small, from the hill ----------
// seen back down the hill: a row of tiny roofs, warm windows, lamps. every window and lamp asks powerAt at its own place on the street,
// so a sweep of G.pow puts it out house by house (either way: v < 0 sends the front left to right). PV: where it sits when the camera
// is at PV.c, how wide it is, how much it moves with the camera (q), and its ground line on the screen (y)
const PV = { c: 5440, x0: 5250, x1: 5590, q: 0.28, y: -104 };
const FARST = [
  // [x on the street, width, height, windows [dx, dy, lit 0..1], lamp?]
  [-300, 160, 120, [[40, -60, 1]]],
  [
    100,
    220,
    130,
    [
      [60, -70, 1],
      [150, -50, 0.8]
    ]
  ],
  [300, 0, 0, [], 1],
  [430, 280, 140, [[200, -96, 0.7]]],
  [744, 0, 0, [], 1],
  [790, 250, 120, [[125, -50, 1]]],
  [
    1070,
    440,
    160,
    [
      [340, -110, 1],
      [160, -60, 1]
    ]
  ],
  [1630, 0, 0, [], 1],
  [
    1700,
    280,
    130,
    [
      [90, -60, 1],
      [200, -60, 0.7]
    ]
  ],
  [2080, 300, 140, [[120, -70, 1]]],
  [2250, 0, 0, [], 1],
  [2424, 194, 150, [[70, -110, 1]]],
  [2490, 0, 0, [], 1],
  [
    2640,
    300,
    140,
    [
      [110, -60, 1],
      [220, -64, 0.7]
    ]
  ],
  [2980, 0, 0, [], 1],
  [3000, 300, 150, [[190, -70, 1]]],
  [3620, 0, 0, [], 1],
  [3760, 300, 150, [[50, -110, 0.35]]]
];
const PVK = (PV.x1 - PV.x0) / 4700;
function farX(sx) {
  // drawn with the far hills, in screen units: centred when the camera is at PV.c, sliding slowly (PV.q) as it moves
  return G.viewW / 2 + (PV.x0 - PV.c) + (sx + 300) * PVK - (camC() - PV.c) * PV.q;
}
function drawValley(al) {
  const k = climbK();
  if (k <= 0.01 || al <= 0) return;
  const a = al * clamp(k * 2 - 0.6, 0, 1),
    sc = PVK,
    gy = PV.y + (1 - k) * 30, // it sinks into place as she climbs
    c = Pen.c,
    fd = Pen.fade;
  Pen.fade = 1;
  Pen.line([farX(-400), gy + 1, farX(4400), gy + 2], { w: 1, col: WL, seed: 5201, al: a * 0.35, still: true, j: 0.5 });
  for (const [sx, w, h, wins, lmp] of FARST) {
    const x = farX(sx),
      ww = w * sc,
      hh = h * sc * 2.3; // taller than true: on a phone the street has to read as houses, not dots
    if (lmp) {
      const on = powerAt(sx + 24);
      Pen.line([x, gy, x, gy - 11], { w: 0.7, col: WL, seed: 5210 + sx, al: a * 0.4, still: true });
      if (on > 0.01) {
        Pen.glow(x + 1, gy - 11, 8, 8, 0.6 * a * on, COL.warm);
        Pen.dot(x + 1, gy - 11, 0.8, '#f6dcae', a * on);
      }
      continue;
    }
    // the house: a roof line, its walls hardly there
    Pen.fill([x, gy, x, gy - hh * 0.62, x + ww * 0.5, gy - hh, x + ww, gy - hh * 0.62, x + ww, gy], COL.paper, a * 0.9);
    Pen.line([x - 1, gy - hh * 0.6, x + ww * 0.5, gy - hh, x + ww + 1, gy - hh * 0.6], {
      w: 0.8,
      col: WL,
      seed: 5220 + sx,
      al: a * 0.45,
      still: true,
      j: 0.3
    });
    for (const [dx, dy, lit] of wins) {
      const pw = powerAt(sx + dx) * lit,
        wx = x + dx * sc,
        wy = gy + dy * sc * 1.9;
      if (pw > 0.01) {
        Pen.glow(wx, wy, 9, 7, 0.6 * a * pw, COL.warm);
        c.globalAlpha = a * pw * 0.85;
        c.fillStyle = LIT;
      } else {
        c.globalAlpha = a * 0.6;
        c.fillStyle = '#1e1e22';
      }
      c.fillRect(wx - 2.8, wy - 2.2, 5.6, 4.4);
      c.globalAlpha = 1;
    }
  }
  Pen.fade = fd;
}
// the street's glow, behind them on the left as they go into the trees: less of it the further in
function streetGlow(al) {
  const c = camC(),
    k = clamp(1 - (c - OB.grass) / 900, 0, 1);
  if (k <= 0 || c < OB.grass - 300) return;
  Pen.pw = powerAt(3900);
  Pen.glow(OB.grass - 220, -80, 360, 160, 0.16 * k * al, COL.warm);
  Pen.pw = 1;
}
// ---------- the observatory ----------
// the front of the building, on plane OB.z: a round wall (its front face, with the curve in its top and bottom lines), the dome on top,
// paint peeling (hatched patches with curled edges, by hand), the slot of light, the aerial, the christmas lights over the door, the lead
// running in under it, and the two holes: the window and the door. G.S.cut fades the wall away (seen from outside, like a stage)
const obsCurve = x => Math.cos(((x - OB.x) / OB.r) * 1.2) * 8; // the wall is round: its bottom and top bow toward you
function obsDome(p) {
  const pw = obsPow(),
    dr = OB.r * 0.86,
    dcx = OB.x,
    dcy = -OB.h - 4,
    dome = Pen.arc(dcx, dcy, dr, dr * 0.62, Math.PI, TAU, 22);
  Pen.fill(dome.concat([dcx + dr, dcy + 6, dcx - dr, dcy + 6]), COL.paper, p);
  // the slot: a band up the dome, open, warm
  const sx = dcx + 30,
    slot = [sx - 8, dcy, sx - 9, dcy - dr * 0.58, sx + 9, dcy - dr * 0.6, sx + 8, dcy];
  Pen.fill(slot, '#e6c590', 0.42 * p * pw);
  Pen.glow(sx, dcy - dr * 0.32, 26, 70, 0.45 * p * pw, COL.warm);
  if (G.S.slotFlare != null) {
    // the lever: a flare out of the slot, white, and gone
    const t = RT - G.S.slotFlare,
      fl = t < 0.08 ? t / 0.08 : clamp(1 - (t - 0.08) / 0.7, 0, 1);
    if (fl > 0) {
      Pen.fill(slot, '#f4f0ff', 0.8 * p * fl);
      Pen.glow(sx, dcy - dr * 0.32, 50, 120, 0.9 * p * fl, '236,233,246');
    }
  }
  PL([sx - 8, dcy, sx - 9, dcy - dr * 0.58], p, { w: 1.4, seed: 5301, al: 0.8 });
  PL([sx + 8, dcy, sx + 9, dcy - dr * 0.6], p, { w: 1.4, seed: 5302, al: 0.8 });
  for (const k of [-0.62, -0.3, 0.55]) {
    const rx = dcx + dr * k;
    PL([rx, dcy, dcx + k * dr * 0.3, dcy - dr * 0.6 + Math.abs(k) * 6], p, { w: 1, seed: 5303 + ((k * 10) | 0), al: 0.4 }); // ribs
  }
  shade([dcx - dr * 0.9, dcy, dcx - dr * 0.5, dcy - dr * 0.48, dcx - dr * 0.3, dcy], p, { gap: 7, seed: 5306, slant: -0.6, al: 0.3 * p });
  PL(dome, p, { w: 2.4, seed: 5307, j: 0.8 });
  PL(Pen.arc(dcx, dcy, dr * 0.97, dr * 0.6, Math.PI * 1.55, Math.PI * 1.85, 6), p, { w: 1.3, col: COOL, seed: 5308, al: 0.5 }); // the moon on it
  if (G.S.then) {
    // then: new. a painted band round it, clean ribs, no peeling, no aerial
    PL(Pen.arc(dcx, dcy, dr, dr * 0.3, Math.PI, TAU, 18), p, { w: 1.6, seed: 5309, al: 0.8 });
    PL(Pen.arc(dcx, dcy, dr, dr * 0.22, Math.PI, TAU, 18), p, { w: 1.2, seed: 5319, al: 0.6 });
    return;
  }
  peel(dcx - 60, dcy - 70, 34, 18, p, 1);
  peel(dcx + 70, dcy - 40, 26, 14, p, 1);
  peel(dcx - 120, dcy - 24, 22, 12, p, 1);
  // the aerial, lashed to the dome with string: a pole, a fishbone of rods, a wire down
  const ax = dcx - 70,
    ay = dcy - dr * 0.5,
    sw = Math.sin(RT * 0.8) * 0.8 + windX() * 1.6;
  PL([ax, ay + 12, ax + sw * 0.3, ay - 70], p, { w: 2, seed: 5310 });
  for (let i = 0; i < 4; i++) {
    const yy = ay - 30 - i * 11,
      hw = 18 - i * 3;
    PL([ax - hw + sw * (0.4 + i * 0.1), yy + 2, ax + hw + sw * (0.4 + i * 0.1), yy - 2], p, { w: 1.3, seed: 5311 + i, al: 0.9 });
  }
  for (let i = 0; i < 3; i++) PL([ax - 4, ay + 2 + i * 4, ax + 5, ay - 1 + i * 4], p, { w: 0.9, seed: 5316 + i, al: 0.6 }); // the string round it
  PL([ax + 2, ay + 4, ax + 30, dcy - 8, ax + 40, -OB.h + 4], p, { w: 0.9, seed: 5320, al: 0.55, j: 0.8 });
}
// a patch where the paint has come away: hatched by hand, a curled edge
function peel(px, py, w, h, p, al) {
  const pt = [px, py, px + w * 0.6, py - h * 0.3, px + w, py + h * 0.2, px + w * 0.7, py + h, px + w * 0.1, py + h * 0.8];
  Pen.hatch(pt, { gap: 3, w: 1, col: WL, seed: (px | 0) + 1, al: 0.35 * p * al, still: true, slant: 0.5 });
  PL(pt, p, { close: true, w: 0.9, seed: (px | 0) + 2, al: 0.5 * al, j: 1 });
  PL([px + w, py + h * 0.2, px + w + 5, py + h * 0.1, px + w + 4, py + h * 0.5], p, { w: 0.9, seed: (px | 0) + 3, al: 0.55 * al }); // the curl
}
function obsFront(p) {
  const S = G.S,
    x0 = OB.x - OB.r,
    x1 = OB.x + OB.r,
    h = OB.h,
    [wx0, wx1, wy0, wy1] = OB.win,
    [dx0, dx1, dy] = OB.door,
    cut = clamp(S.cut || 0, 0, 1),
    wa = 1 - cut, // how much of the front wall there is
    pw = obsPow(),
    c = Pen.c,
    curve = obsCurve,
    da = clamp(S.obsDoor || 0, 0, 1);
  // the wall: filled with the board but for the window and the door, which are holes. with the cutaway it goes
  c.save();
  c.globalAlpha = p * wa;
  c.fillStyle = COL.paper;
  c.beginPath();
  c.moveTo(x0, curve(x0));
  for (let x = x0; x <= x1; x += 20) c.lineTo(x, curve(x));
  c.lineTo(x1, curve(x1));
  c.lineTo(x1, -h + curve(x1) * 0.5);
  for (let x = x1; x >= x0; x -= 20) c.lineTo(x, -h + curve(x) * 0.5);
  c.closePath();
  c.moveTo(wx0, wy1);
  c.lineTo(wx0, wy0);
  c.lineTo(wx1, wy0);
  c.lineTo(wx1, wy1);
  c.closePath();
  c.moveTo(dx0, curve(dx0));
  c.lineTo(dx0, dy);
  c.lineTo(dx1, dy);
  c.lineTo(dx1, curve(dx1));
  c.closePath();
  c.fill('evenodd');
  c.restore();
  // the door: shut, it fills its hole; open, a slab of warm light and its edge swung in
  const ex = lerp(dx1, dx0 + 6, da);
  if (da < 0.98) {
    const dp = [dx0, curve(dx0), dx0, dy, ex, dy, ex, curve(ex)];
    Pen.fill(dp, COL.paper, p * wa);
    shade(dp, p, { gap: 7, seed: 5330, slant: 0.3, al: 0.3 * p * wa });
    PL([dx0 + 8, -60, dx0 + 12, -60], p, { w: 2, seed: 5331, al: wa }); // its handle
    if (S.natIn && da < 0.02) PL([dx0 + 1, curve(dx0) - 1, dx0 + 1, dy + 1], p, { w: 1.4, col: '#f2c98c', seed: 5334, al: 0.5 * pw * wa }); // light round its edge
  }
  if (da > 0.01) {
    Pen.fill([dx0, curve(dx0), dx0, dy, ex, dy, ex, curve(ex)], '#e6c590', 0.3 * p * pw * da * wa);
    Pen.glow((ex + dx0) / 2, -50, 60, 70, 0.35 * p * pw * da, COL.warm);
    Pen.glow((ex + dx0) / 2, 8, 70, 14, 0.3 * p * pw * da, COL.warm);
    PL([ex, curve(ex), ex, dy], p, { w: 1.8, seed: 5332, al: 0.8 * wa });
  }
  PL([dx0, curve(dx0), dx0, dy, dx1, dy, dx1, curve(dx1)], p, { w: 2, seed: 5333, al: 0.15 + 0.75 * wa });
  // the outline of the wall: its bottom and top bowed, the sides
  const bot = [],
    top = [];
  for (let x = x0; x <= x1 + 1; x += 20) {
    bot.push(x, curve(x));
    top.push(x, -h + curve(x) * 0.5);
  }
  PL(top, p, { w: 2.4, seed: 5340, j: 0.6, al: 0.25 + 0.7 * wa });
  PL(bot, p, { w: 1.8, seed: 5341, j: 0.6, al: 0.15 + 0.6 * wa });
  PL([x0, curve(x0), x0, -h + curve(x0) * 0.5], p, { w: 2, seed: 5342, al: 0.2 + 0.7 * wa });
  PL([x1, curve(x1), x1, -h + curve(x1) * 0.5], p, { w: 1.6, seed: 5343, al: 0.2 + 0.6 * wa });
  if (wa > 0.05) {
    // shading round the curve, both ends, and the peeling on the wall (then: new paint, none)
    shade([x0, 0, x0, -h, x0 + 50, -h + 2, x0 + 50, 2], p, { gap: 7, seed: 5344, slant: 0.2, al: 0.32 * p * wa });
    shade([x1 - 40, 2, x1 - 40, -h + 2, x1, -h, x1, 0], p, { gap: 8, seed: 5345, slant: -0.2, al: 0.26 * p * wa });
    if (!S.then) {
      peel(x0 + 30, -150, 26, 14, p, wa);
      peel(OB.x + 40, -30, 22, 12, p, wa);
      peel(x1 - 70, -96, 26, 16, p, wa);
      peel(x0 + 22, -50, 18, 12, p, wa);
    }
  }
  // the window: a frame, glazing bars (three up, one across near the top, so a face at the glass sits in a pane), the sill, and the
  // panes dusty (a few strokes in the corners, the moon in one). then: clean, and lit
  const fa = 0.15 + 0.8 * wa,
    wm = (wy0 + wy1) / 2;
  if (S.then) Pen.fill([wx0, wy1, wx0, wy0, wx1, wy0, wx1, wy1], '#e6c590', 0.3 * p);
  PL([wx0, wy1, wx0, wy0, wx1, wy0, wx1, wy1, wx0, wy1], p, { w: 2.4, seed: 5350, al: fa });
  PL([wx0 - 8, wy1 + 2, wx1 + 8, wy1 + 1], p, { w: 3, seed: 5351, al: fa });
  PL([wx0 - 8, wy1 + 2, wx0 - 6, wy1 + 7, wx1 + 6, wy1 + 6, wx1 + 8, wy1 + 1], p, { w: 1.4, seed: 5357, al: fa * 0.8 }); // the sill's front edge
  for (let i = 1; i < 4; i++) {
    const x = lerp(wx0, wx1, i / 4);
    PL([x, wy0, x, wy1], p, { w: 1.5, seed: 5352 + i, al: fa * 0.85 });
  }
  PL([wx0, wy0 + 28, wx1, wy0 + 29], p, { w: 1.4, seed: 5356, al: fa * 0.8 });
  if (wa > 0.05 && !S.then)
    for (let i = 0; i < 4; i++) {
      const x = lerp(wx0, wx1, i / 4) + 2,
        q = (wx1 - wx0) / 4 - 4,
        pane = i % 2 ? [x + q * 0.4, wy0 + 32, x + q, wy0 + 32, x + q, wy0 + 50] : [x, wy0 + 32, x + q * 0.6, wy0 + 32, x, wy0 + 48];
      Pen.hatch(pane, { gap: 3.5, w: 0.9, col: WL, seed: 5360 + i, al: 0.2 * p * wa, still: true, slant: -0.8 }); // dust in the corners
      Pen.hatch([x, wy1 - 2, x + q * 0.5, wy1 - 2, x, wy1 - 9], {
        gap: 4,
        w: 0.8,
        col: WL,
        seed: 5364 + i,
        al: 0.14 * p * wa,
        still: true,
        slant: 0.6
      });
    }
  PL([wx1 - 30, wm + 14, wx1 - 14, wm], p, { w: 1, col: COOL, seed: 5366, al: 0.35 * wa });
  // the lead, from the trees, along the ground and in under the door
  if (!S.then) PL([x0 - 160, 4, x0 - 60, 2, dx0 - 30, 3, dx0 + 8, 0], p, { w: 1.2, seed: 5380, al: 0.55, j: 1 });
}
// the room: on its back plane, the back wall, lit. the workbench, a shelf of jars, the old telescope pointing up at the slot, a desk
// lamp, a star chart. drawn whole: the front wall hides it but for the window and the door (and the cutaway)
// what is inside is seen only through the front wall (its holes), never round its sides: deeper planes slide out past the wall's
// ends when the camera is off to one side. so until the wall is cut away, clip the inside to the wall and dome as seen from here
function obsIn(fn) {
  const cut = G.S.cut || 0;
  if (cut > 0.5) return fn();
  const c = Pen.c,
    m = c.getTransform(),
    dr = OB.r * 0.86,
    pts = [
      [OB.x - OB.r, 30],
      [OB.x - OB.r, -OB.h]
    ];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    pts.push([OB.x + Math.cos(a) * dr, -OB.h - 4 + Math.sin(a) * dr * 0.62]);
  }
  pts.push([OB.x + OB.r, -OB.h], [OB.x + OB.r, 30]);
  c.save();
  c.setTransform(Pen.world);
  c.beginPath();
  pts.forEach(([x, y], i) => {
    const q = proj(x, y, OB.z);
    i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y);
  });
  c.closePath();
  c.setTransform(m);
  c.clip();
  fn();
  c.restore();
}
function obsRoom(p) {
  const x0 = OB.x - OB.r + 10,
    x1 = OB.x + OB.r - 10,
    h = OB.h + 40,
    pw = obsPow(),
    c = Pen.c;
  c.globalAlpha = 0.26 * p * pw * Pen.fade;
  c.fillStyle = '#e6c590';
  c.fillRect(x0, -h, x1 - x0, h);
  c.globalAlpha = 1;
  Pen.glow(OB.x - 40, -90, 260, 150, 0.5 * p * pw, COL.warm);
  PL([x0, 0, x1, 0], p, { w: 1.6, seed: 5401, al: 0.7 });
  // the star chart, pinned up crooked, pencil all over it (not then)
  if (!G.S.then) {
    const sc = [x0 + 40, -150, x0 + 110, -156, x0 + 112, -100, x0 + 42, -96];
    PL(sc, p, { close: true, w: 1.3, seed: 5404, al: 0.8 });
    for (let i = 0; i < 9; i++) Pen.dot(x0 + 50 + ((i * 37) % 55), -140 + ((i * 23) % 36), 1, COL.chalk, 0.8 * p);
    PL([x0 + 52, -138, x0 + 70, -128, x0 + 92, -134, x0 + 99, -112], p, { w: 0.8, seed: 5405, al: 0.6 });
    // a shelf of jars and tins, and a coil of wire hung on a nail
    PL([x1 - 150, -120, x1 - 30, -122], p, { w: 2, seed: 5406 });
    for (let i = 0; i < 6; i++) {
      const jx = x1 - 144 + i * 19,
        jh = 10 + ((i * 5) % 9);
      PL([jx, -121, jx, -121 - jh, jx + 12, -121 - jh, jx + 12, -121], p, { w: 1.1, seed: 5407 + i, al: 0.75 });
    }
    PL(Pen.oval(x1 - 70, -76, 14, 10, 10, 5414, 0.2), p, { close: true, w: 1.1, seed: 5415, al: 0.6 });
  }
  // the old telescope, on its stand at the back, pointing up at the slot
  const tx = OB.x + 120;
  PL([tx - 16, 0, tx, -70, tx + 16, 0], p, { w: 1.6, seed: 5416, al: 0.7 });
  const tb = [tx - 40, -60, tx + 30, -132, tx + 40, -124, tx - 30, -52];
  Pen.fill(tb, COL.paper, p * 0.9);
  PL(tb, p, { close: true, w: 1.8, seed: 5418, al: 0.8 });
  if (G.S.then) return; // then: a room in use, lit, its telescope. nothing of hers
  // the big switch, on the wall on the right: a knife switch on a board, up (off) or down (on): G.S.knife 0..1
  const kx = x1 - 50,
    kb = [kx - 12, -96, kx + 12, -96, kx + 12, -60, kx - 12, -60],
    ka = lerp(-0.9, 0.9, clamp(G.S.knife || 0, 0, 1));
  Pen.fill(kb, COL.paper, p);
  PL(kb, p, { close: true, w: 1.6, seed: 5428 });
  PL([kx, -78, kx + Math.sin(ka) * 16, -78 - Math.cos(ka) * 16], p, { w: 2.2, seed: 5429 });
  Pen.dot(kx + Math.sin(ka) * 16, -78 - Math.cos(ka) * 16, 2, '#c8503f', p);
  PL([kx + 12, -70, kx + 24, -40, kx + 26, 0], p, { w: 1, seed: 5430, al: 0.6 });
}
// the floor, between the front wall and the back: boards going back, lying on the ground across depths
function obsFloor(p) {
  const x0 = OB.x - OB.r + 10,
    x1 = OB.x + OB.r - 10;
  F3([x0, 0, OB.z, x1, 0, OB.z, x1, 0, OB.zb, x0, 0, OB.zb], COL.paper, p);
  for (let i = 0; i < 7; i++) {
    const x = lerp(x0 + 30, x1 - 30, i / 6);
    L3([x, 0, OB.z + 2, x + 4, 0, OB.zb], p, { w: 0.9, al: 0.3, seed: 5431 + i });
  }
  const q = proj(OB.x - 30, 0, 100);
  Pen.glow(q.x, q.y, 200, 30, 0.25 * p * obsPow(), COL.warm);
}
// a tennis ball: new (felt, its seam) or old (grey, bald, split along the seam). r: how big. rot: how it has rolled
function tennisBall(x, y, r, old, rot, p, sd) {
  const c = Pen.c;
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  const b = Pen.oval(0, 0, r, r * 0.96, 12, sd, 0.06);
  Pen.shape(b, { w: 1.4, seed: sd + 1, p, j: 0.25, fill: old ? '#3a3a3e' : '#2b2f22', fal: p });
  if (!old) {
    Pen.hatch(b, { gap: 1.6, w: 0.9, col: '#d6e07a', seed: sd + 2, al: 0.75 * p, still: true, slant: 0.6 }); // fuzzy, and new
    Pen.line(Pen.arc(-r * 0.9, 0, r * 0.6, r * 0.85, -1.2, 1.2, 6), { w: 1, col: COL.chalk, seed: sd + 3, p, al: 0.85 });
    Pen.line(Pen.arc(r * 0.9, 0, r * 0.6, r * 0.85, Math.PI - 1.2, Math.PI + 1.2, 6), { w: 1, col: COL.chalk, seed: sd + 4, p, al: 0.85 });
  } else {
    Pen.hatch(b, { gap: 2.4, w: 0.8, col: '#8a8a90', seed: sd + 5, al: 0.5 * p, still: true, slant: -0.4 }); // grey, worn smooth
    Pen.line([-r * 0.9, -r * 0.2, -r * 0.2, r * 0.15, r * 0.3, -r * 0.15, r * 0.9, r * 0.2], { w: 1.4, col: COL.dark, seed: sd + 6, p }); // split
    Pen.line([-r * 0.7, -r * 0.05, -r * 0.1, r * 0.3, r * 0.6, r * 0.05], { w: 0.8, col: WL, seed: sd + 7, p, al: 0.6 });
    Pen.dot(r * 0.3, -r * 0.5, 0.9, WL, 0.6 * p); // a bald patch
  }
  c.restore();
}
// ---------- her machine ----------
// the ring: as big as a door, a ring of pipe on a wooden plinth, wire wound round it in six places, plain bulbs round the outside
// (G.S.hoop 0..1: how many are lit), cables off to its control box. G.S.hum 0..1: it's charging (a shimmer round inside it, the bulbs
// pulse). G.S.ringFlash: when it went off (white, for a moment). G.S.hole 0..1: how wide the opening in the middle is, and through it
// (G.S.past 0..1) the same hilltop, then; its edge crackles while it's open. the ball (G.oball: { st: 'in' | 'out', x, y, rot, old })
// sits on the plinth, on this plane. then (G.S.then): there is no machine
const RING_BOT = -36; // the top of the plinth, where the ring stands and the ball sits
function obsHoop(p) {
  if (G.S.then) return;
  const H = OB.hoop,
    x = H.x,
    y = H.y,
    r = H.r,
    S = G.S,
    pw = Math.max(obsPow(), S.hoopOwn || 0),
    on = clamp(S.hoop || 0, 0, 1),
    hum = clamp(S.hum || 0, 0, 1),
    hole = clamp(S.hole || 0, 0, 1),
    pa = clamp(S.past || 0, 0, 1),
    ri = r - 7,
    c = Pen.c;
  // the plinth: a wooden box, planks, a bit of shading
  const pl = [x - 44, 0, x - 42, RING_BOT, x + 42, RING_BOT, x + 44, 0];
  Pen.fill(pl, COL.paper, p);
  shade(pl, p, { gap: 7, seed: 5591, slant: 0.4, al: 0.28 * p });
  PL(pl, p, { close: true, w: 2, seed: 5592 });
  PL([x - 43, -14, x + 43, -14], p, { w: 1, seed: 5593, al: 0.55 });
  // cables: off the back of the plinth, one away to the box on her side, one to the wall
  PL([x - 40, -6, x - 58, -2, x - 72, 0, x - 96, 0], p, { w: 1.4, seed: 5594, al: 0.7, j: 0.6 });
  PL([x + 40, -10, x + 60, -4, x + 80, 0, x + 120, -2], p, { w: 1.2, seed: 5595, al: 0.6, j: 0.6 });
  // the ring's feet: two brackets from the plinth up to the pipe
  PL([x - 30, RING_BOT, x - 20, RING_BOT - 14, x - 16, y + r - 10], p, { w: 2.2, seed: 5596 });
  PL([x + 30, RING_BOT, x + 20, RING_BOT - 14, x + 16, y + r - 10], p, { w: 2.2, seed: 5597 });
  // through the middle: the opening, and then
  if (hole > 0.005 && pa > 0.005) {
    const rr = ri * hole;
    c.save();
    c.beginPath();
    c.ellipse(x, y, rr, rr, 0, 0, TAU);
    c.clip();
    pastView(x, y + 6, ri * 1.05, pa);
    c.restore();
    // the edge: white chalk, crackling, never still
    const fr = Math.floor(RT * 16),
      rn = mulberry(fr * 13 + 7),
      n = Math.max(8, Math.round(24 * hole)),
      pts = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        rj = rr + (rn() - 0.5) * (2 + 4 * hole);
      pts.push(x + Math.cos(a) * rj, y + Math.sin(a) * rj);
    }
    Pen.line(pts, { w: 1.6, col: '#f4f0ff', seed: 5598, p, al: 0.85, j: 0.4 });
    for (let i = 0; i < 3 + Math.round(hole * 5); i++) {
      const a = rn() * TAU,
        l = 4 + rn() * 7;
      Pen.line([x + Math.cos(a) * rr, y + Math.sin(a) * rr, x + Math.cos(a + 0.12) * (rr + l), y + Math.sin(a + 0.12) * (rr + l)], {
        w: 1.1,
        col: '#f4f0ff',
        seed: 5599 + i,
        p,
        al: 0.7 * rn()
      }); // sparks off it
    }
    Pen.glow(x, y, rr + 14, rr + 14, (0.25 + 0.2 * Math.sin(RT * 9)) * p, '236,233,246');
  } else if (hum > 0.01) {
    // charging: a shimmer, round and round inside it
    for (let i = 0; i < 3; i++) {
      const a0 = RT * (2.6 + i * 0.7) + i * 2.1,
        rr = ri - 6 - i * 9;
      Pen.line(Pen.arc(x, y, rr, rr, a0, a0 + 1.6, 9), { w: 1, col: '#f4f0ff', seed: 5610 + i, p, al: 0.5 * hum, j: 0.6 });
    }
  }
  // the ring itself: a fat pipe, filled with the board so it hides what's behind it
  const outer = Pen.oval(x, y, r, r, 30, 5601, 0.02),
    inner = Pen.oval(x, y, ri, ri, 28, 5602, 0.02);
  c.save();
  c.globalAlpha = p;
  c.fillStyle = COL.paper;
  c.beginPath();
  for (let i = 0; i < outer.length; i += 2) i ? c.lineTo(outer[i], outer[i + 1]) : c.moveTo(outer[i], outer[i + 1]);
  c.closePath();
  for (let i = 0; i < inner.length; i += 2) i ? c.lineTo(inner[i], inner[i + 1]) : c.moveTo(inner[i], inner[i + 1]);
  c.closePath();
  c.fill('evenodd');
  c.restore();
  PL(outer, p, { close: true, w: 2.6, seed: 5603, j: 0.5 });
  PL(inner, p, { close: true, w: 1.8, seed: 5604, j: 0.5 });
  PL(Pen.arc(x, y, r - 2, r - 2, Math.PI * 1.15, Math.PI * 1.6, 8), p, { w: 1.1, col: COOL, seed: 5605, al: 0.5 }); // the moon on the pipe
  // wire wound round it in six places
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.3;
    for (let i = -2; i <= 2; i++) {
      const b = a + i * 0.035;
      PL([x + Math.cos(b) * (ri - 1), y + Math.sin(b) * (ri - 1), x + Math.cos(b + 0.02) * (r + 1), y + Math.sin(b + 0.02) * (r + 1)], p, {
        w: 1.1,
        col: COL.gold,
        seed: 5620 + k * 5 + i,
        al: 0.6
      });
    }
  }
  // plain bulbs round the outside: on one by one (S.hoop); while it hums they pulse
  const nb = 10;
  for (let i = 0; i < nb; i++) {
    const a = Math.PI / 2 + ((i + 0.5) / nb) * TAU,
      bx = x + Math.cos(a) * (r + 5),
      by = y + Math.sin(a) * (r + 5),
      lv = clamp(on * (nb + 1) - i, 0, 1) * pw * (1 - 0.35 * hum * (0.5 + 0.5 * Math.sin(RT * 14 + i))),
      bulb = Pen.oval(bx, by, 3.2, 3.2, 8, 5640 + i, 0.12);
    if (lv > 0.05) {
      Pen.glow(bx, by, 11, 11, 0.6 * lv * p, COL.warm);
      Pen.shape(bulb, { w: 1.2, seed: 5650 + i, p, j: 0.2, fill: '#f2c98c', fal: (0.4 + 0.6 * lv) * p });
    } else Pen.shape(bulb, { w: 1.2, seed: 5650 + i, p, j: 0.2, fill: COL.paper });
  }
  if (on > 0.98) Pen.glow(x, y, r * 1.4, r * 1.4, 0.1 * pw * p, COL.warm);
  // it went off: a white flash, and gone
  for (const [key, w0] of [
    ['ringFlash', 1],
    ['hoopFlare', 0.8]
  ]) {
    if (S[key] == null) continue;
    const t = RT - S[key],
      fl = t < 0.06 ? t / 0.06 : clamp(1 - (t - 0.06) / 0.7, 0, 1);
    if (fl > 0) {
      Pen.glow(x, y, r * 1.6, r * 1.6, 0.9 * fl * p * w0, '236,233,246');
      Pen.line(Pen.oval(x, y, ri + 2, ri + 2, 24, 5660, 0.03), { close: true, w: 2.6, col: '#f4f0ff', seed: 5661, p, al: fl * w0 });
    }
  }
  const B = G.oball;
  if (B && (B.st === 'in' || B.st === 'out')) tennisBall(B.x, B.y, 5.4, B.old, B.rot, p, 5530);
}
// the control box, on a post on her side of the ring: a box, two dials, a pilot light, one big red button on top (G.S.btn: when it
// was pressed). a cable down to the floor and off to the ring
function obsBox(p) {
  if (G.S.then) return;
  const x = OB.box.x,
    S = G.S,
    hum = clamp(S.hum || 0, 0, 1),
    pr = S.btn != null ? clamp(1 - (RT - S.btn) / 0.35, 0, 1) : 0;
  PL([x - 2, 0, x - 1, -46], p, { w: 2.4, seed: 5701 });
  PL([x - 12, 0, x - 1, -12, x + 10, 0], p, { w: 1.6, seed: 5702, al: 0.8 });
  const bx = [x - 17, -44, x - 17, -72, x + 15, -73, x + 16, -44];
  Pen.fill(bx, COL.paper, p);
  shade(bx, p, { gap: 7, seed: 5703, slant: -0.4, al: 0.26 * p });
  PL(bx, p, { close: true, w: 2, seed: 5704 });
  // two dials, their needles twitching while it hums
  for (const [dx, sd] of [
    [-8, 5705],
    [6, 5708]
  ]) {
    PL(Pen.oval(x + dx, -60, 4.6, 4.6, 10, sd, 0.08), p, { close: true, w: 1.3, seed: sd + 1 });
    const na = -0.6 + hum * 1.4 + Math.sin(RT * (9 + dx)) * 0.15 * hum;
    PL([x + dx, -59, x + dx + Math.sin(na) * 4, -59 - Math.cos(na) * 4], p, { w: 1.2, seed: sd + 2 });
  }
  Pen.glow(x + 10, -49, 6, 6, (0.4 + 0.4 * hum) * p * obsPow(), COL.warm);
  Pen.dot(x + 10, -49, 1.4, '#f2c98c', p);
  // the button: big, red, a dome on a collar. pressed, it goes down
  const by = -73 + pr * 3;
  PL([x - 9, -73, x - 8, -76, x + 8, -76, x + 9, -73], p, { w: 1.6, seed: 5711 });
  Pen.shape(Pen.arc(x, by - 3, 7, 6 - pr * 3, Math.PI, TAU, 9).concat([x + 7, by - 3]), {
    w: 1.6,
    seed: 5712,
    p,
    j: 0.2,
    fill: '#c8503f',
    fal: 0.85 * p
  });
  // the cable, down and off to the ring
  PL([x + 15, -50, x + 22, -30, x + 26, -4, x + 40, 0], p, { w: 1.3, seed: 5713, al: 0.7, j: 0.6 });
}
// where the button is, on the pavement's plane: for her finger and everyone's eyes
const btnAt = () => proj(OB.box.x, -78, OB.box.z);
const ringAt = () => proj(OB.hoop.x, OB.hoop.y, OB.hoop.z);
const compAt = () => proj(OB.comp.x - 2, -64, OB.comp.z);
// her computer: an old beige one, on a desk. a box monitor with its screen glowing (lines of type, a cursor), a keyboard. G.S.compT: when
// it last complained (it shakes, a cross on the screen); G.S.compOk: when it last gave in (a tick)
function obsComp(p) {
  if (G.S.then) return;
  const x = OB.comp.x,
    S = G.S,
    pw = obsPow(),
    sh = S.compT != null ? Math.sin((RT - S.compT) * 46) * Math.exp(-(RT - S.compT) * 6) * 1.6 : 0,
    bad = S.compT != null && RT - S.compT < 1.1,
    ok = S.compOk != null && RT - S.compOk < 1.6;
  // the desk
  const dk = [x - 38, -44, x + 34, -44, x + 34, -40, x - 38, -40];
  Pen.fill(dk, COL.paper, p);
  PL(dk, p, { close: true, w: 1.8, seed: 5721 });
  PL([x - 34, -40, x - 33, 0], p, { w: 1.8, seed: 5722 });
  PL([x + 30, -40, x + 31, 0], p, { w: 1.8, seed: 5723 });
  // the monitor: a deep beige box
  const mx = x - 2 + sh,
    mon = [mx - 22, -46, mx - 23, -84, mx + 20, -85, mx + 21, -46];
  Pen.fill(mon, COL.paper, p);
  Pen.hatch(mon, { gap: 3.4, w: 0.9, col: '#d8c690', seed: 5724, al: 0.3 * p, still: true, slant: 0.7 }); // beige, by hand
  PL(mon, p, { close: true, w: 2, seed: 5725 });
  PL([mx + 21, -46, mx + 27, -50, mx + 26, -80, mx + 20, -85], p, { w: 1.4, seed: 5726, al: 0.7 }); // its deep back
  const sc = [mx - 17, -51, mx - 17, -79, mx + 15, -79, mx + 15, -51];
  Pen.fill(sc, '#1d2420', p);
  Pen.fill(sc, '#efe6c8', 0.22 * p * pw);
  Pen.glow(mx - 1, -65, 34, 26, 0.45 * p * pw, '240,232,200');
  PL(sc, p, { close: true, w: 1.4, seed: 5727 });
  if (bad) {
    // a big cross on the screen
    Pen.line([mx - 10, -74, mx + 8, -56], { w: 2.2, col: COL.chalk, seed: 5728, p });
    Pen.line([mx + 8, -74, mx - 10, -56], { w: 2.2, col: COL.chalk, seed: 5729, p });
  } else if (ok) {
    Pen.line([mx - 9, -64, mx - 3, -57, mx + 9, -73], { w: 2.2, col: COL.chalk, seed: 5730, p }); // a tick
  } else {
    // lines of type, and the cursor blinking
    const rows = 5,
      scr = Math.floor(RT * 0.8);
    for (let i = 0; i < rows; i++) {
      const w = 6 + (hashN((scr + i) * 31) % 20);
      Pen.line([mx - 14, -75 + i * 4.6, mx - 14 + w, -75 + i * 4.6], { w: 1.2, col: COL.chalk, seed: 5731 + i, p, al: 0.75 * pw, j: 0.2 });
    }
    if (Math.floor(RT * 2.2) % 2) Pen.fill([mx - 14, -53, mx - 14, -56, mx - 10, -56, mx - 10, -53], COL.chalk, 0.8 * p * pw);
  }
  // the keyboard, flat on the desk in front, and its curly cable
  const kb = [x - 26, -45, x - 22, -49, x + 18, -49, x + 22, -45];
  Pen.fill(kb, COL.paper, p);
  PL(kb, p, { close: true, w: 1.5, seed: 5737 });
  for (let i = 0; i < 6; i++) PL([x - 20 + i * 6.6, -46.6, x - 17 + i * 6.6, -46.6], p, { w: 1, seed: 5738 + i, al: 0.6 });
}
// the video camera on its tripod: a chunky box, a lens, a handle on top, a red light when it's on (G.S.camOn). G.S.camA: where it points
// (0: level, the lens to the left, at the ring; it starts drooped, the lens at the floor). a cable down and off to the telly
function obsCam(p) {
  if (G.S.then) return;
  const x = OB.cam.x,
    S = G.S,
    hy = -58,
    a = S.camA == null ? -0.7 : S.camA, // drooped, the lens at the floor
    c = Pen.c;
  PL([x, hy, x - 14, 0], p, { w: 1.8, seed: 5751 });
  PL([x, hy, x + 13, 0], p, { w: 1.8, seed: 5752 });
  PL([x, hy, x + 2, 0], p, { w: 1.4, seed: 5753, al: 0.7 });
  PL([x + 14, -20, x + 30, -8, x + 36, 0, x + 58, 0], p, { w: 1.2, seed: 5754, al: 0.6, j: 0.6 }); // the cable to the telly
  c.save();
  c.translate(x, hy - 6);
  c.rotate(a);
  const bd = [-10, -7, -10, 7, 14, 7, 14, -7];
  Pen.fill(bd, COL.paper, p);
  shade(bd, p, { gap: 7, seed: 5755, slant: 0.5, al: 0.28 * p });
  Pen.line(bd, { close: true, w: 2, col: WL, seed: 5756, p });
  // the lens, out of the front (left)
  const ln = [-10, -5, -19, -6.5, -19, 6.5, -10, 5];
  Pen.fill(ln, COL.paper, p);
  Pen.line(ln, { close: true, w: 1.8, col: WL, seed: 5757, p });
  Pen.line(Pen.oval(-19, 0, 2, 6, 8, 5758, 0.08), { close: true, w: 1.3, col: WL, seed: 5759, p });
  Pen.line([-6, -7, -4, -12, 10, -12, 12, -7], { w: 1.6, col: WL, seed: 5760, p }); // the handle
  if (S.camOn) {
    const bl = Math.floor(RT * 1.6) % 2 ? 1 : 0.4;
    Pen.glow(10, -3, 5, 5, 0.5 * bl * p, '232,120,100');
    Pen.dot(10, -3, 1.4, '#e8836e', bl * p);
  }
  c.restore();
}
// the old telly on a crate, by the door: a fat box, a rounded screen, two knobs, rabbit ears. G.S.tv 0..1: on. G.S.tvT: when it came on
// (snow first, then the picture: what the camera sees through the opening: the hilltop, then)
function obsTV(p) {
  if (G.S.then) return;
  const x = OB.tv.x,
    S = G.S,
    on = clamp(S.tv || 0, 0, 1),
    c = Pen.c;
  const cr = [x - 26, 0, x - 26, -24, x + 26, -24, x + 26, 0];
  Pen.fill(cr, COL.paper, p);
  shade(cr, p, { gap: 7, seed: 5771, slant: 0.4, al: 0.28 * p });
  PL(cr, p, { close: true, w: 1.8, seed: 5772 });
  PL([x - 26, -12, x + 26, -12], p, { w: 1, seed: 5773, al: 0.5 });
  const bx = [x - 25, -25, x - 26, -64, x + 26, -65, x + 26, -25];
  Pen.fill(bx, COL.paper, p);
  Pen.hatch(bx, { gap: 3.4, w: 0.9, col: '#b89a76', seed: 5774, al: 0.28 * p, still: true, slant: -0.6 }); // wood-effect, once
  PL(bx, p, { close: true, w: 2.2, seed: 5775 });
  // the screen
  const L = x - 21,
    R = x + 12,
    T = -60,
    B = -30,
    scr = [L + 3, B, L, B - 4, L, T + 4, L + 3, T, R - 3, T, R, T + 4, R, B - 4, R - 3, B];
  Pen.fill(scr, '#1d2420', p);
  if (on > 0.01) {
    const t = RT - (S.tvT || 0);
    c.save();
    c.beginPath();
    for (let i = 0; i < scr.length; i += 2) i ? c.lineTo(scr[i], scr[i + 1]) : c.moveTo(scr[i], scr[i + 1]);
    c.closePath();
    c.clip();
    if (t < 0.9) {
      // snow
      const rn = mulberry(Math.floor(RT * 20));
      for (let i = 0; i < 60; i++) Pen.dot(L + rn() * (R - L), T + rn() * (B - T), 0.5 + rn() * 0.6, COL.chalk, on * rn() * p);
    } else {
      pastView((L + R) / 2 + 2, (T + B) / 2 - 3, 21, on * p * (0.9 + 0.1 * Math.sin(RT * 23)));
      for (let i = 0; i < 4; i++) {
        const yy = T + ((RT * 9 + i * 8) % (B - T)); // lines rolling down it
        Pen.line([L, yy, R, yy], { w: 0.8, col: COL.chalk, seed: 5776 + i, p, al: 0.12 * on });
      }
    }
    c.restore();
    Pen.glow((L + R) / 2, (T + B) / 2, 36, 30, 0.35 * on * p, '240,236,220');
  }
  PL(scr, p, { close: true, w: 1.6, seed: 5780 });
  for (const [ky, sd] of [
    [-52, 5781],
    [-40, 5783]
  ])
    PL(Pen.oval(x + 19, ky, 3.4, 3.4, 8, sd, 0.08), p, { close: true, w: 1.3, seed: sd + 1 }); // knobs
  PL([x - 4, -65, x - 18, -92], p, { w: 1.3, seed: 5785 });
  PL([x + 2, -65, x + 14, -94], p, { w: 1.3, seed: 5786 }); // rabbit ears
  Pen.dot(x - 18, -92, 1.4, WL, p);
  Pen.dot(x + 14, -94, 1.4, WL, p);
}
// ---------- then ----------
// where they come out: on the grass in front of the observatory, new. the way back stands on the grass where they came out (THEN.p*)
const THEN = { car: 5560, carZ: 120, px: 5640, py: -64, pz: 24, pr: 52 };
// a sapling, tied to a stake: a thin stem, a few leaves
function sapling(x, p, sd) {
  const r = mulberry(sd),
    h = 46 + r() * 24,
    sw = Math.sin(RT * 1.3 + sd) * 1 + windX() * 1.4;
  PL([x + 6, 0, x + 6, -h * 0.7], p, { w: 1.6, seed: sd + 1, al: 0.7 }); // the stake
  PL([x, 0, x + sw * 0.3, -h * 0.5, x + sw, -h], p, { w: 1.3, seed: sd + 2 });
  PL([x + sw * 0.4, -h * 0.55, x + 6, -h * 0.55], p, { w: 1, seed: sd + 3, al: 0.7 }); // the tie
  for (let i = 0; i < 7; i++) {
    const a = r() * TAU,
      lx = x + sw + Math.cos(a) * (4 + r() * 8),
      ly = -h + Math.sin(a) * (4 + r() * 6) - 2;
    Pen.line([lx, ly, lx + Math.cos(a) * 4, ly + Math.sin(a) * 3], { w: 1.6, col: '#a8c49a', seed: sd + 10 + i, p, al: 0.8 });
  }
}
// a car parked outside, new: long and low, a rounded roof, tail fins, round lamps, white-wall tyres, a chrome strip. chalk, like everything
function thenCar(x, p) {
  const b = [x - 62, -8, x - 64, -22, x - 40, -26, x - 24, -42, x + 14, -43, x + 30, -28, x + 52, -28, x + 64, -40, x + 66, -22, x + 64, -8];
  Pen.fill(b, COL.paper, p);
  shade([x - 60, -10, x - 60, -20, x + 62, -20, x + 62, -10], p, { gap: 7, seed: 5801, slant: 0.3, al: 0.2 * p });
  PL(b, p, { close: true, w: 2.2, seed: 5802, j: 0.5 });
  PL([x - 20, -28, x - 15, -39, x + 10, -40, x + 22, -28, x - 20, -28], p, { w: 1.4, seed: 5803, al: 0.85 }); // the windows
  PL([x - 3, -28, x - 2, -40], p, { w: 1.2, seed: 5804, al: 0.7 });
  PL([x - 60, -18, x + 62, -19], p, { w: 1.2, col: COL.chalk, seed: 5805, al: 0.7 }); // the chrome strip
  PL(Pen.arc(x - 8, -24, 26, 3, 0, Math.PI, 7), p, { w: 1, col: COOL, seed: 5806, al: 0.5 }); // the moon on its new paint
  for (const wx of [x - 38, x + 40]) {
    const t = Pen.oval(wx, -8, 10, 10, 12, 5807 + wx, 0.05);
    Pen.fill(t, COL.dark, p);
    PL(t, p, { close: true, w: 2, seed: 5808 + wx });
    PL(Pen.oval(wx, -8, 5.5, 5.5, 10, 5809 + wx, 0.05), p, { close: true, w: 1.6, col: COL.chalk, seed: 5810 + wx }); // white walls
  }
  PL(Pen.oval(x - 61, -16, 3, 3.4, 8, 5811, 0.1), p, { close: true, w: 1.3, seed: 5812 });
  Pen.dot(x + 64, -30, 1.6, '#e8836e', 0.8 * p); // a tail light on the fin
}
// the way back, seen from this side: a ring of white light standing on the grass, the dark room through it. G.S.portal 0..1: how open;
// G.S.portalFl: flickering out
function thenPortal(p) {
  const S = G.S,
    k = clamp(S.portal || 0, 0, 1);
  if (k < 0.01) return;
  const x = THEN.px,
    y = THEN.py,
    fl = S.portalFl ? (Math.floor(RT * 22) % 3 ? 1 : 0.2) * (0.7 + 0.3 * Math.sin(RT * 40)) : 1,
    rr = THEN.pr * k,
    fr = Math.floor(RT * 16),
    rn = mulberry(fr * 17 + 3),
    c = Pen.c;
  // through it: her room, dim, the ring's bulbs small and warm
  c.save();
  c.beginPath();
  c.ellipse(x, y, rr, rr, 0, 0, TAU);
  c.clip();
  c.globalAlpha = 0.85 * fl * p;
  c.fillStyle = '#2a2622';
  c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  c.globalAlpha = 1;
  Pen.glow(x, y, rr, rr, 0.45 * fl * p, COL.warm);
  Pen.line([x - rr, y + 30, x + rr, y + 30], { w: 1.2, col: WL, seed: 5821, p, al: 0.5 * fl });
  Pen.line(Pen.oval(x + 6, y - 2, 18, 18, 14, 5822, 0.04), { close: true, w: 1.4, col: WL, seed: 5823, p, al: 0.6 * fl });
  c.restore();
  const n = 26,
    pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      rj = rr + (rn() - 0.5) * 5;
    pts.push(x + Math.cos(a) * rj, y + Math.sin(a) * rj);
  }
  Pen.line(pts, { w: 1.8, col: '#f4f0ff', seed: 5824, p, al: 0.9 * fl, j: 0.4 });
  for (let i = 0; i < 6; i++) {
    const a = rn() * TAU,
      l = 4 + rn() * 9;
    Pen.line([x + Math.cos(a) * rr, y + Math.sin(a) * rr, x + Math.cos(a + 0.1) * (rr + l), y + Math.sin(a + 0.1) * (rr + l)], {
      w: 1.1,
      col: '#f4f0ff',
      seed: 5825 + i,
      p,
      al: 0.7 * rn() * fl
    });
  }
  Pen.glow(x, y, rr + 20, rr + 20, 0.35 * fl * p, '236,233,246');
  Pen.glow(x, 0, rr, 10, 0.25 * fl * p, '236,233,246'); // on the grass at its foot
}
// the ones who have gone through, small, on the hilltop then: they walk away from the ring toward the car, and look back
// (G.S.kids: { id, t0, x: where they end up }). in pastView's own units: the ground line is at 26, the car at -20
const KIDC = { jess: [COL.blue, '#d8c690'], cleo: [COL.green, '#9a7658'], nat: [COL.nat, '#6e5a4e'] };
function pastKids(a) {
  for (const k of G.S.kids || []) {
    const t = RT - k.t0,
      e = EASE.out(clamp(t / 1.6, 0, 1)),
      walking = t < 1.6,
      kx = lerp(k.x0 == null ? 2 : k.x0, k.x, e),
      ky = lerp(58, 26, e),
      h = lerp(52, 17, e),
      [col, hair] = KIDC[k.id],
      sd = 5800 + k.id.length * 17,
      ph = t * 9,
      sw = walking ? Math.sin(ph) * 0.35 : 0,
      hr = h * 0.13,
      hy = ky - h + hr,
      sh = ky - h * 0.74,
      hip = ky - h * 0.42,
      w = Math.max(0.6, h * 0.045),
      look = !walking && t > 1.9; // and they turn and look back at the ring
    // legs, a stride while walking
    Pen.line([kx, hip, kx - h * 0.1 + sw * h * 0.3, ky], { w, col: COL.chalk, seed: sd, al: a });
    Pen.line([kx, hip, kx + h * 0.1 - sw * h * 0.3, ky], { w, col: COL.chalk, seed: sd + 1, al: a });
    Pen.line([kx - h * 0.05, hip + h * 0.05, kx - h * 0.08 + sw * h * 0.2, ky - h * 0.08], { w: w * 1.6, col, seed: sd + 2, al: a * 0.8 }); // her colour, a stroke or two
    // the body, the arms
    const bd = [kx - h * 0.12, sh, kx + h * 0.12, sh, kx + h * 0.1, hip, kx - h * 0.1, hip];
    Pen.fill(bd, COL.dark, a);
    Pen.line(bd, { w, col: COL.chalk, seed: sd + 3, al: a, close: true });
    Pen.line([kx - h * 0.06, sh + h * 0.06, kx + h * 0.05, hip - h * 0.04], { w: w * 1.4, col, seed: sd + 4, al: a * 0.9 });
    Pen.line([kx - h * 0.12, sh + 1, kx - h * 0.16 - sw * h * 0.2, hip + h * 0.04], { w, col: COL.chalk, seed: sd + 5, al: a });
    Pen.line([kx + h * 0.12, sh + 1, kx + h * 0.16 + sw * h * 0.2, hip + h * 0.04], { w, col: COL.chalk, seed: sd + 6, al: a });
    // the head, its hair; looking back: two dots
    const hd = Pen.oval(kx, hy, hr, hr * 1.08, 9, sd + 7, 0.08);
    Pen.fill(hd, COL.dark, a);
    Pen.line(hd, { w, col: COL.chalk, seed: sd + 8, al: a, close: true });
    Pen.line(Pen.arc(kx, hy - hr * 0.1, hr * 1.05, hr * 1.05, Math.PI * 1.05, Math.PI * 1.95, 6), { w: w * 1.5, col: hair, seed: sd + 9, al: a });
    if (look) {
      Pen.dot(kx - hr * 0.35, hy + hr * 0.1, Math.max(0.5, hr * 0.14), COL.chalk, a);
      Pen.dot(kx + hr * 0.35, hy + hr * 0.1, Math.max(0.5, hr * 0.14), COL.chalk, a);
    }
  }
}
// through the hoop: the hilltop from the same spot, but then. a deeper sky, the dome new (clean lines, a painted band, no peeling),
// saplings tied to stakes where the trees are now, and a car with tail fins parked outside. drawn to the ring, centred on it
function pastView(cx, cy, r, a) {
  const c = Pen.c,
    s = r / 60;
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  c.globalAlpha = (0.92 + 0.08 * (G.S.open || 0)) * a;
  c.fillStyle = '#1b202c';
  c.fillRect(-62, -62, 124, 124);
  c.globalAlpha = 1;
  const r2 = mulberry(5701);
  for (let i = 0; i < 30; i++) Pen.dot(-58 + r2() * 116, -58 + r2() * 70, 0.5 + r2() * 0.6, '#ece6d6', a * (0.4 + r2() * 0.6));
  Pen.fill([-62, 26, 62, 24, 62, 62, -62, 62], '#232328', a);
  Pen.line([-62, 26, 62, 24], { w: 1.2, col: WL, seed: 5702, al: a * 0.8 });
  {
    const op = G.S.open || 0; // open: there's a wind over there, and the grass at its foot moves
    for (let i = 0; i < 12; i++) {
      const sw = op * (Math.sin(RT * 2.6 + i * 0.9) * 1.6 + Math.sin(RT * 5.1 + i * 2.3) * 0.6) * (Math.abs(-56 + i * 10) < 36 ? 1.3 : 0.6);
      Pen.line([-56 + i * 10, 26, -55 + i * 10 + (i % 3) + sw, 21 - op * 1.5], {
        w: 0.7 + op * 0.2,
        col: '#a8c49a',
        seed: 5730 + i,
        al: a * (0.6 + 0.3 * op)
      }); // grass, short: mown
    }
  }
  // the dome, new: a round wall and a dome with a clean painted band, the slot lit
  const ox = 10;
  Pen.fill([ox - 26, 26, ox - 26, 4, ox + 26, 4, ox + 26, 26], '#2e2e36', a);
  Pen.line([ox - 26, 26, ox - 26, 4, ox + 26, 4, ox + 26, 26], { w: 1.3, col: COL.chalk, seed: 5703, al: a });
  const dm = Pen.arc(ox, 4, 23, 16, Math.PI, TAU, 14);
  Pen.fill(dm, '#34343c', a);
  Pen.line(dm, { w: 1.4, col: COL.chalk, seed: 5704, al: a });
  Pen.line(Pen.arc(ox, 4, 23, 9, Math.PI, TAU, 12), { w: 0.9, col: COL.chalk, seed: 5705, al: a * 0.7 }); // the painted band
  Pen.fill([ox + 3, 4, ox + 2, -11, ox + 7, -11, ox + 6, 4], '#e6c590', a * 0.6);
  Pen.glow(ox + 5, -4, 8, 12, 0.5 * a, COL.warm);
  Pen.line([ox - 9, 26, ox - 9, 15, ox - 1, 15, ox - 1, 26], { w: 0.9, col: COL.chalk, seed: 5706, al: a * 0.8 }); // its door
  for (const [sx, h] of [
    [-46, 22],
    [-36, 17],
    [48, 20]
  ]) {
    Pen.line([sx, 26, sx + 0.5, 26 - h], { w: 0.8, col: WL, seed: 5710 + sx, al: a });
    Pen.line([sx + 3, 26, sx + 3, 26 - h * 0.6], { w: 0.7, col: WL, seed: 5711 + sx, al: a * 0.6 }); // the stake
    for (let k = 0; k < 4; k++) Pen.dot(sx + Math.sin(k * 2.1) * 3, 26 - h + k * 2.5, 1, '#a8c49a', a * 0.8);
  }
  // the car, with fins: long and low, a rounded roof, fins at the back, round lights
  const kx = -20,
    ky = 26,
    car = [
      kx - 17,
      ky - 2,
      kx - 17,
      ky - 7,
      kx - 8,
      ky - 8,
      kx - 4,
      ky - 13,
      kx + 7,
      ky - 13,
      kx + 11,
      ky - 8,
      kx + 17,
      ky - 8,
      kx + 20,
      ky - 12,
      kx + 19,
      ky - 2
    ];
  Pen.fill(car, '#2e2e36', a);
  Pen.line(car, { w: 1, col: COL.chalk, seed: 5720, al: a, close: true });
  Pen.line([kx - 3, ky - 12, kx - 1, ky - 8], { w: 0.7, col: COL.chalk, seed: 5725, al: a * 0.7 });
  Pen.line(Pen.oval(kx - 10, ky - 1, 2.4, 2.4, 7, 5721, 0.1), { w: 0.8, col: COL.chalk, seed: 5722, al: a, close: true });
  Pen.line(Pen.oval(kx + 11, ky - 1, 2.4, 2.4, 7, 5723, 0.1), { w: 0.8, col: COL.chalk, seed: 5724, al: a, close: true });
  Pen.dot(kx - 16.5, ky - 5, 0.9, '#f2c98c', a);
  pastKids(a);
  c.restore();
}
