'use strict';
// one night. it starts with cleo walking from her house, number 4, along the street to jess's, number 10. that walk is yours.
// three written lines to begin (T, G.narr), then out of her front door, then the street: a dog, the tv house, a cat, one car, a sprinkler.
// out loud, everybody talks over their own heads (say). the beats run one at a time, in order. each actor can also have one thing they keep
// doing on their own (act): the dad's work, jess on the roof. nothing waits on a sound: lines are written out at reading speed, and every wait ends.

// ---------- every line ----------
const T = {
  y1999: '1999.',
  num4: 'cleo lived at number 4.',
  num10: 'jess lived at number 10.',
  more: '(more soon.)' // the card at the end
};
const TC = {
  // out loud: [who, words]
  keys: ['mum', 'keys?'], // from inside, never seen
  roof: ['dad', "she's on the roof."]
};
const FX = { woof: 'woof.' }; // noises, written where they happen
for (const k in T) VOICE.want.add(voKey(T[k]));
for (const k in TC) VOICE.want.add(voKey(TC[k][0] + ':' + TC[k][1]));
const MUM = { id: 'mum', sqv: 0, talkT: -9 }; // cleo's mum: somewhere in the house. only her voice comes out of the front door

// ---------- the conductor: one thing at a time, in order ----------
const Q = [];
let cur = null;
function run(gen, first) {
  if (first) Q.unshift(gen);
  else Q.push(gen);
}
function stepStory() {
  for (let n = 0; n < 50; n++) {
    if (!cur) {
      if (!Q.length) break;
      cur = { g: Q.shift()(), wait: null };
    }
    if (cur.wait) {
      if (!cur.wait()) break;
      cur.wait = null;
    }
    const r = cur.g.next();
    if (r.done) {
      cur = null;
      continue;
    }
    cur.wait = r.value;
  }
  stepSide();
  stepActs();
}
// a second lane for small things that can't wait for the beat in front of them
const SIDE = [];
function side(gen) {
  SIDE.push({ g: gen(), wait: null });
}
function stepSide() {
  for (let i = SIDE.length - 1; i >= 0; i--) {
    const s = SIDE[i];
    if (s.wait && !s.wait()) continue;
    const r = s.g.next();
    if (r.done) SIDE.splice(i, 1);
    else s.wait = r.value;
  }
}
// what each person keeps doing by themselves, until a beat gives them something else
function act(a, gen) {
  a.act = gen ? { g: gen(), wait: null } : null;
}
function stepActs() {
  for (const a of [G.cleo, G.jess, G.dad]) {
    const s = a.act;
    if (!s || (s.wait && !s.wait())) continue;
    const r = s.g.next();
    if (a.act !== s) continue;
    if (r.done) a.act = null;
    else s.wait = r.value;
  }
}
const secs = t => {
  const t1 = RT + t;
  return () => RT >= t1;
};
const until = fn => fn;
// a number on the page going somewhere over a while (a window, a door)
function tween(o, k, to, dur, e) {
  G.tw = G.tw.filter(t => !(t.o === o && t.k === k));
  G.tw.push({ o, k, a: o[k] || 0, b: to, t0: RT, dur, e: EASE[e || 'io'] });
}
function stepTweens() {
  G.tw = G.tw.filter(t => {
    const k = clamp((RT - t.t0) / t.dur, 0, 1);
    t.o[t.k] = lerp(t.a, t.b, t.e(k));
    return k < 1;
  });
}

// someone says something out loud: it floats over their head in their colour. o.at: from somewhere else (a window)
function say(a, key, o) {
  const text = TC[key][1],
    k = voKey(a.id + ':' + text),
    d = voDur(k) || 0.8 + Hand.len(text) * 0.06; // no clip yet: as long as it takes to read
  a.talkT = RT;
  a.talkDur = Math.min(d, 0.5 + Hand.len(text) / 14);
  kick(a, 0.06);
  G.said = G.said.filter(s => s.a !== a);
  G.said.push(Object.assign({ a, text, t0: RT, dur: d + 0.1 }, o || {}));
  voPlay(k, a.id);
  const t1 = RT + d + 0.2;
  SAID = !o && ((VOICE.buf[k] && Snd.on) || !voDur(k)) ? RT + d : null; // a written-only line is waited for too
  return () => RT >= t1;
}
// a pause in the acting that also lets the last thing said finish, with a breath after it. nobody steps on a line (only when there are voices: written lines can overlap)
let SAID = null;
function held(s, air) {
  const t = Math.max(RT + s, SAID ? SAID + (air || 0.22) : 0);
  return () => RT >= t;
} // air: how long the line hangs there before anyone answers
// till everything said has faded off the screen (its time, then 0.4 s of fading out: see the speech drawing in main.js), and gap more
function cleared(gap) {
  const t = G.said.reduce((m, s) => Math.max(m, s.t0 + s.dur + 0.4), RT) + (gap || 0);
  return () => RT >= t;
}
// a noise, written where it happened
function noise(text, x, y, o) {
  G.fx.push(Object.assign({ text, x, y, t0: RT, rot: (Math.random() - 0.5) * 0.3 }, o || {}));
}

// ---------- the dad's evening: tighten, tighten, look at it, wipe his brow. sometimes give the wheel a spin ----------
function* dadWork() {
  const d = G.dad;
  let n = 0;
  d.f = 1;
  d.tool = true;
  for (;;) {
    pose(d, 'bend', { k: 90, z: 0.6 });
    d.face = 'tight';
    d.gaze = { x: X.garage + 177, y: -60, z: Z.house };
    yield secs(0.6);
    for (let i = 0; i < 2; i++) {
      // tighten. tighten
      d.face = 'strain';
      pose(d, 'turn', { k: 260, z: 0.45 });
      yield secs(0.17);
      Snd.sfx('ratchet');
      kick(d, -0.05);
      yield secs(0.28);
      d.face = 'tight';
      pose(d, 'bend', { k: 130, z: 0.6 });
      yield secs(0.42);
    }
    d.face = 'flat';
    pose(d, 'look', { k: 70, z: 0.7 });
    yield secs(1.1); // a pause. a squint
    if (n++ % 2) {
      // a spin, to see. it wobbles. of course it wobbles
      pose(d, 'spin', { k: 240, z: 0.45 });
      yield secs(0.16);
      G.bike.w = 11;
      Snd.sfx('tick');
      pose(d, 'look', { k: 90, z: 0.6 });
      yield secs(0.9);
      d.face = 'annoyed';
      yield secs(0.9);
    } else {
      // the brow, wiped. the wrist does it, the hand's got a wrench in it
      d.face = 'phew';
      pose(d, 'wipe', { k: 80, z: 0.55 });
      d.gaze = spot(d, 60, -160);
      yield secs(0.55);
      nudge(d, { hBx: 2, hBy: -110 }, { k: 50, z: 0.7 });
      yield secs(0.55);
      d.face = 'flat';
      yield secs(0.3);
    }
  }
}
// ---------- the walk: where she can go, how fast ----------
const WALK = 45; // cleo's pace: unhurried
const DOOR4 = X.cleo + 106; // the middle of her front door, on the house's plane
const WX = [X.cleo + 14, X.garage + 6]; // as far as she goes: the end of her own house, and jess's drive
const WZ = [Z.kerb + 10, Z.edge - 2]; // the pavement, front to back
const ARRIVE = X.garage - 26; // the end of jess's drive: there, it's taken out of your hands
const TVW = { x: 240, y: -150, w: 86, h: 70 }; // the tv's window, on the house's plane
const SPR_EDGE = SPR.x - 104; // where she stops to watch the sprinkler: just short of where it lands
const CAR_AT = -640; // she gets this far and the car comes

// the street as it is at the start (newGame, skipTo)
function walkReset() {
  G.walk = {
    on: false,
    done: {},
    way: null,
    goal: null,
    req: null,
    idle: RT,
    moved: false,
    busy: null,
    sprHit: -9,
    car: false,
    tvNext: 0,
    crk: 0,
    bouncy: 0,
    still: 0
  };
  G.dog = {
    x: DOG.x0 + 34,
    f: 1,
    run: 0,
    ph: 0,
    wag: 0.15,
    sit: 0,
    sniff: 0,
    lie: 1,
    bark: -9,
    awake: false,
    woofed: false,
    bitX: null,
    sitting: false
  };
  G.cat = { x: WALL.x0 + 12, f: 1, walk: 0, ph: 0, sit: 1, look: 0, lookT: 0, st: 'wait', hold: false, still: 0 };
  G.spr = { th: 0.2, back: false, tick: 0, flick: 0 };
  G.car = null;
  G.door4 = 0;
  G.narr = null;
  G.up = 0;
}

// ---------- the opening: three lines on the board, then out of her front door ----------
const NARR_RATE = 11; // letters a second
function* opening() {
  const v = G.cleo;
  G.lock = true;
  G.narr = { lines: [T.y1999, T.num4, T.num10], at: [], out: null };
  for (let i = 0; i < 3; i++) {
    yield secs(i ? 1.2 : 0.9);
    G.narr.at[i] = RT;
    let last = 0;
    const n = Hand.len(G.narr.lines[i]);
    yield frames(() => {
      const k = Math.floor((RT - G.narr.at[i]) * NARR_RATE);
      if (k > last) {
        last = k;
        if (k % 2) Snd.sfx('rub');
      } // the chalk on the board
      return k >= n;
    });
  }
  yield secs(1.5);
  G.narr.out = RT;
  yield secs(1.1);
  G.narr = null;
  // the street draws itself in, round her front door
  G.worldOn = true;
  yield secs(2.6);
  yield* outTheDoor();
  run(walkBeat, true);
}
// her front door opens, the hall light spills out, and there she is. onto the porch, the door shut behind her, down the steps, down the path
function* outTheDoor() {
  const v = G.cleo;
  Snd.sfx('rub');
  tween(G, 'door4', 1, 0.7, 'out');
  yield secs(0.5);
  // inside, coming to the door: seen only through the doorway (a.clip), till she's out
  Object.assign(v, { born: true, x: DOOR4, y: -24, z: Z.house + 26, f: 1, zs: Z.porch - 2 });
  v.clip = [DOOR4 - 26, -24 - 140, 52, 150, Z.house];
  pose(v, 'pocket', { snap: true });
  v.gaze = { x: v.x + 60, y: -60, z: Z.porch, keep: true };
  yield* walkRoute(v, [[DOOR4, -24, Z.house - 2]], 26);
  v.clip = null;
  yield* walkRoute(v, [[DOOR4 + 1, -24, Z.porch + 6]], 26);
  // the door, pulled to behind her. clunk
  v.gaze = { x: DOOR4, y: -90, z: Z.house, until: RT + 0.6 };
  yield secs(0.3);
  tween(G, 'door4', 0, 0.22, 'in');
  yield secs(0.22);
  Snd.sfx('door');
  kick(v, 0.05);
  yield secs(0.5);
  v.gaze = null;
  // down the two steps and onto the path
  yield* walkRoute(
    v,
    [
      [DOOR4 + 2, -24, Z.porch - 1],
      [DOOR4 + 2, -12, Z.porch - 4],
      [DOOR4 + 3, -12, Z.porch - 10],
      [DOOR4 + 3, 0, Z.porch - 13],
      [DOOR4 + 4, 0, Z.steps - 22]
    ],
    30
  );
  v.zs = null;
  yield* walkRoute(v, [[DOOR4 + 5, 0, 104]], 40);
  // from inside: keys?
  say(MUM, 'keys', { at: [DOOR4 + 4, -176, Z.house] });
  yield secs(0.35);
  v.moving = false;
  v.gaze = { x: DOOR4, y: -110, z: Z.house, keep: true };
  yield secs(0.6);
  // she pats her pocket. there
  pose(v, 'pat', { k: 140, z: 0.5 });
  v.gaze = { x: v.x + 10, y: -40, z: v.z, keep: true };
  yield secs(0.25);
  for (let i = 0; i < 2; i++) {
    nudge(v, { hFy: -44 }, { k: 260, z: 0.4 });
    Snd.sfx('keys');
    yield secs(0.16);
    nudge(v, { hFy: -51 }, { k: 260, z: 0.4 });
    yield secs(0.16);
  }
  yield secs(0.25);
  pose(v, 'pocket', { k: 90 });
  v.gaze = { x: v.x + 160, y: -70, keep: true }; // a small nod, to nobody
  yield secs(0.3);
  nudge(v, { ht: 0.22 }, { k: 120, z: 0.5 });
  yield secs(0.25);
  nudge(v, { ht: 0 }, { k: 110, z: 0.6 });
  yield secs(0.45);
  v.gaze = null;
  yield* walkRoute(v, [[DOOR4 + 6, 0, 6]], 42);
  // and right, along the street
  v.f = 1;
  v.vx = 0;
  yield secs(0.25);
  G.view = null;
}

// ---------- the walk is yours ----------
// the things along the way: mark (where its chalk mark sits [x, y, z]), hit (what a tap finds [x0, x1, y0, y1, z]), spot (where she
// walks to [x, z]), gen (what she does there). each once. walking past, the dog, the cat, the tv and the sprinkler do their own thing anyway
const WT = [
  {
    id: 'dog',
    mark: () => [G.dog.x + 4, -62, DOG.z],
    hit: () => [G.dog.x - 24, G.dog.x + 30, -50, 2, DOG.z],
    spot: () => [clamp(G.dog.x - 20, DOG.x0 + 10, DOG.x1 - 30), 8],
    gen: dogBit
  },
  {
    id: 'cat',
    mark: () => [G.cat.x, -WALL.h - 34, WALL.z],
    hit: () => [G.cat.x - 20, G.cat.x + 20, -WALL.h - 30, -WALL.h + 4, WALL.z],
    spot: () => [G.cat.x - 26, 6],
    gen: catBit
  },
  {
    id: 'tv',
    mark: () => [TVW.x + TVW.w + 14, TVW.y - 8, Z.house],
    hit: () => [TVW.x - 10, TVW.x + TVW.w + 10, TVW.y - 10, TVW.y + TVW.h + 10, Z.house],
    spot: () => [TVW.x + 14, 6],
    gen: tvBit
  },
  {
    id: 'spr',
    mark: () => [SPR.x + 14, -34, SPR.z],
    hit: () => [SPR.x - 40, SPR.x + 40, -40, 4, SPR.z],
    spot: () => [SPR_EDGE, 6],
    gen: sprBit
  }
];
const wLive = t => !G.walk.done[t.id];
// where a box on plane z lands on the screen: [x0, y0, x1, y1], made at least m pixels each way about its middle
function sBox(b, m) {
  const p = proj(b[0], b[2], b[4]),
    q = proj(b[1], b[3], b[4]);
  let x0 = sx(p.x),
    y0 = sy(p.y),
    x1 = sx(q.x),
    y1 = sy(q.y);
  const cx = (x0 + x1) / 2,
    cy = (y0 + y1) / 2;
  if (x1 - x0 < m) [x0, x1] = [cx - m / 2, cx + m / 2];
  if (y1 - y0 < m) [y0, y1] = [cy - m / 2, cy + m / 2];
  return [x0, y0, x1, y1];
}
// what a tap at (px, py) on the screen finds: a thing, or null (the street)
function thingAt(px, py) {
  for (const t of WT) {
    if (!wLive(t)) continue;
    const b = sBox(t.hit(), 60);
    if (px > b[0] && px < b[2] && py > b[1] && py < b[3]) return t;
  }
  return null;
}
// the ground under a tap: [x on its own plane, z]
function groundAt(wx, wy) {
  let z;
  if (wy > 28) z = Z.kerb + 8;
  else if (wy < -103) z = 200;
  else z = DEPTH.F / (1 - wy / DEPTH.HZ) - DEPTH.F;
  const c = camC();
  return [c + (wx - c) / dS(z), z];
}
// the player's walk (main.js calls it from update): along G.walk.way, or by the keys. true: she moved
function walkMove(dt, kd, kz) {
  const K = G.walk,
    v = G.cleo;
  if (G.lock || !K.on) return false;
  if (kd || kz) {
    K.way = null;
    K.goal = null;
    K.idle = RT;
    K.moved = true;
    const d = kd && kz ? DIAG : 1,
      nx = clamp(v.x + kd * WALK * d * dt, WX[0], WX[1]),
      nz = clamp(v.z + kz * 40 * d * dt, WZ[0], WZ[1]),
      moved = nx !== v.x || nz !== v.z;
    v.x = nx;
    v.z = nz;
    if (kd) v.f = kd;
    v.vx = moved ? (v.f || 1) * WALK : 0;
    return moved;
  }
  if (!K.way) return false;
  const w = K.way,
    dx = w[0] - v.x,
    dz = (w[1] - v.z) * 1.14,
    d = Math.hypot(dx, dz);
  if (d < 1.2) {
    v.x = w[0];
    v.z = w[1];
    K.way = null;
    if (K.goal) {
      K.req = K.goal;
      K.goal = null;
    }
    return false;
  }
  const st = Math.min(d, WALK * dt);
  v.x += (dx / d) * st;
  v.z += (dz / d / 1.14) * st;
  if (Math.abs(dx / d) > 0.2) v.f = Math.sign(dx);
  v.vx = (dx / d) * WALK;
  K.idle = RT;
  return true;
}
// walk her to (x, z), or to a thing and do it there
function walkGo(x, z, t) {
  const K = G.walk;
  K.moved = true;
  K.idle = RT;
  K.way = [clamp(x, WX[0], WX[1]), clamp(z, WZ[0], WZ[1])];
  K.goal = t || null;
}
function walkThing(t) {
  const s = t.spot();
  walkGo(s[0], s[1], t);
}
// Enter or Space: the nearest thing, if she's close to it
function walkAct() {
  const v = G.cleo;
  let best = null,
    bd = 130;
  for (const t of WT) {
    if (!wLive(t)) continue;
    const d = Math.abs(t.spot()[0] - v.x);
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  if (best) walkThing(best);
  return best;
}
// one of the things: she's there. it plays; the walk is yours again after
function* doBit(t) {
  const K = G.walk,
    v = G.cleo;
  G.lock = true;
  K.busy = t.id;
  v.moving = false;
  v.vx = 0;
  yield* t.gen();
  K.done[t.id] = true;
  K.busy = null;
  pose(v, 'pocket', { k: 90 });
  v.gaze = null;
  v.face = 'flat';
  G.lock = false;
  K.idle = RT;
}
// the walk, played: things when you poke them, and when she gets to the end of jess's drive, the end
function* walkBeat() {
  const K = G.walk,
    v = G.cleo;
  Object.assign(K, { on: true, idle: RT });
  G.lock = false;
  G.view = null;
  G.hint = { text: TOUCH ? '(tap the street)' : '(click the street, or use the arrow keys)', after: RT + 0.6, done: () => K.moved };
  for (;;) {
    yield until(() => K.req || (v.x >= ARRIVE && !K.way));
    if (K.req) {
      const t = K.req;
      K.req = null;
      yield* doBit(t);
      continue;
    }
    break;
  }
  yield* arrive();
}

// ---------- things along the way, every frame (main.js calls it): the dog, the cat, the tv, the sprinkler, the car, the crickets ----------
function stepThings(dt) {
  const K = G.walk,
    v = G.cleo;
  stepDog(dt);
  stepCat(dt);
  stepSpr(dt);
  stepCar(dt);
  if (!G.worldOn) return;
  // the tv house: a studio audience through the wall, louder as she nears, gone as she passes
  const dtv = Math.abs(v.x - (TVW.x + TVW.w / 2));
  if (dtv < 300 && RT > K.tvNext) {
    Snd.sfx('laugh', 0.25 + 0.75 * (1 - dtv / 300));
    K.tvNext = RT + 2.6 + Math.random() * 3;
  }
  // crickets, somewhere in the grass
  if (RT > K.crk) {
    Snd.sfx('cricket', 0.5 + Math.random() * 0.6);
    K.crk = RT + 0.7 + Math.random() * 2.4;
  }
  if (!K.on || G.lock) return;
  // she walks into the sprinkler: wet
  const [lx, lz] = sprAt(G.spr.th);
  if (lz < 14 && Math.abs(v.x - lx) < 15 && Math.abs(v.z - lz) < 24 && RT - K.sprHit > (K.done.spr ? 14 : 4) && !K.req) {
    K.sprHit = RT;
    K.way = K.goal = null;
    K.req = { id: 'sprHit', gen: wetBit };
  }
  // she stands at the edge of where it lands for a bit: she waits for her moment
  K.still = v.moving ? 0 : K.still + dt;
  if (!K.done.spr && !K.req && !K.way && K.still > 1.4 && v.x > SPR_EDGE - 40 && v.x < SPR_EDGE + 16) K.req = WT[3];
  // the car, once, about half way
  if (!K.car && v.x > CAR_AT) {
    K.car = true;
    carGo();
  }
}
// the dog at number 5: asleep by its fence till she comes, then up and along with her, level with her, to the end of its fence. one woof
function stepDog(dt) {
  const D = G.dog,
    v = G.cleo;
  if (!D.awake && G.walk.on && v.x > DOG.x0 - 110) D.awake = true;
  let tx = D.x;
  if (D.bitX != null) tx = D.bitX;
  else if (D.awake) tx = clamp(v.x + 44, DOG.x0 + 16, DOG.x1 - 16); // a nose ahead of her, where she can see it
  if (D.sitting && Math.abs(v.x - D.x) > 70) D.sitting = false;
  if (D.sitting) tx = D.x;
  const dx = tx - D.x,
    sp = Math.abs(dx) > 2 ? clamp(Math.abs(dx) * 3, 20, 95) : 0;
  D.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
  D.run = approach(D.run, sp > 0 ? 1 : 0, dt * 5);
  D.ph += dt * sp * 0.3;
  if (sp > 0) D.f = Math.sign(dx);
  else if (D.awake && Math.abs(v.x - D.x) > 4) D.f = v.x > D.x ? 1 : -1;
  D.lie = approach(D.lie, D.awake ? 0 : 1, dt * 3);
  D.sit = approach(D.sit, D.sitting ? 1 : 0, dt * 4);
  D.wag = approach(D.wag, D.awake ? 1 : 0.12, dt * 2);
  // at the end of its fence, and she's going on without it: one woof
  if (!D.woofed && D.x > DOG.x1 - 20 && v.x > D.x + 34) {
    D.woofed = true;
    D.bark = RT;
    noise(FX.woof, D.x + 4, -74, { z: DOG.z, sz: 0.7 });
    Snd.sfx('woof', 0.8);
  }
}
// the cat at number 6: sat at the end of its wall. as she comes, it gets up and walks the wall with her, a step ahead, and at the other end sits
function stepCat(dt) {
  const C = G.cat,
    v = G.cleo;
  if (C.st === 'wait' && G.walk.on && v.x > WALL.x0 - 46) C.st = 'walk';
  let sp = 0;
  if (C.st === 'walk' && !C.hold) {
    const tx = clamp(Math.max(C.x, v.x + 40), WALL.x0 + 8, WALL.x1 - 10), // a few steps ahead of her, where she can see it
      dx = tx - C.x;
    sp = dx > 1 ? clamp(dx * 4, 14, 62) : 0;
    C.x += Math.min(dx, sp * dt);
    C.f = 1;
    if (C.x >= WALL.x1 - 12) C.st = 'end';
  }
  C.still = sp > 0 ? 0 : C.still + dt;
  C.walk = approach(C.walk, sp > 0 ? 1 : 0, dt * 5);
  C.ph += dt * sp * 0.42;
  C.sit = C.st === 'walk' && C.still < 1.2 && !C.hold ? 0 : C.st === 'wait' || C.still > 0.4 ? 1 : C.sit;
  if (C.st !== 'walk' && !C.hold && C.sit > 0.5) C.f = v.x > C.x + 4 ? 1 : v.x < C.x - 4 ? -1 : C.f; // sat, it watches her
  if (!C.hold) C.lookT = Math.abs(v.x - C.x) < 160 ? 1 : 0;
  C.look = approach(C.look, C.lookT, dt * 5);
}
// the sprinkler at number 9: tick, tick, tick across, and whip back. near it, you hear it
function stepSpr(dt) {
  const S = G.spr,
    near = clamp(1 - Math.abs(G.cleo.x - SPR.x) / 340, 0, 1);
  S.flick = Math.max(0, S.flick - dt * 6);
  if (S.back) {
    S.th -= dt * 3.2;
    if (S.th <= SPR.th0) {
      S.th = SPR.th0;
      S.back = false;
      S.tick = 0.3;
    }
    return;
  }
  S.tick -= dt;
  if (S.tick > 0) return;
  S.tick = 0.17;
  S.th += 0.065;
  S.flick = 1;
  if (near > 0 && G.worldOn) Snd.sfx('spr', near);
  if (S.th >= SPR.th1) {
    S.back = true;
    if (near > 0 && G.worldOn) Snd.sfx('whoosh', near);
  }
}
// the car: in from ahead of her, slowly, its lights on, a radio going. it goes by on the road in front, and on, and that's it
const CAR_S = () => dS(CAR.z);
const carSx = () => proj(G.car.x, 0, CAR.z).x; // where it is, on the pavement's plane
function carGo() {
  const c = camC(),
    s = CAR_S(),
    right = G.cam + G.viewW + 40;
  G.car = { x: c + (right - c) / s + 110, gone: false, next: 0, note: 0, seen: false };
}
function stepCar(dt) {
  const A = G.car;
  if (!A || A.gone) return;
  A.x -= 66 * dt;
  const px = carSx(),
    v = G.cleo,
    d = Math.abs(px - v.x),
    vol = clamp(1 - d / 520, 0, 1);
  // she looks at it as it comes by
  if (!A.seen && px - v.x < 230) {
    A.seen = true;
    v.gaze = { x: G.car.x, y: -40, z: CAR.z, until: RT + 2.2 };
  }
  if (v.gaze && v.gaze.z === CAR.z) v.gaze.x = A.x;
  // the engine, and a song on the radio with the windows down. fading as it goes
  if (Snd.a && Snd.on && RT > A.next) {
    A.next = RT + 0.26;
    Snd.noise(0.4, 0.05 * vol + 0.004, 110, 0.8, 0, 'lowpass');
    const ch = [57, 60, 64, 62, 60, 55][A.note++ % 6];
    Snd.pluck(440 * Math.pow(2, (ch - 69) / 12), Snd.a.currentTime + 0.01, 0.03 * vol * vol, 1.2);
  }
  if (px < G.cam - 160) A.gone = true;
}

// ---------- the things, when you poke them ----------
// the dog: she crouches down at its fence and offers a hand through it. a sniff. it sits
function* dogBit() {
  const v = G.cleo,
    D = G.dog;
  D.awake = true;
  D.bitX = clamp(v.x + 40, DOG.x0 + 16, DOG.x1 - 16);
  v.f = 1;
  v.gaze = { x: D.bitX, y: -34, z: DOG.z, keep: true };
  yield until(() => Math.abs(D.x - D.bitX) < 2);
  yield secs(0.3);
  yield* walkRoute(v, [[v.x + 3, 0, 15]], 24); // a step up onto the grass, to the fence
  pose(v, 'crouch', { k: 150, z: 0.55 });
  v.face = 'soft';
  yield secs(0.35);
  pose(v, 'offer', { k: 90, z: 0.65 });
  yield secs(0.5);
  tween(D, 'sniff', 1, 0.3, 'out');
  Snd.sfx('sniff');
  yield secs(0.7);
  Snd.sfx('sniff');
  yield secs(0.5);
  tween(D, 'sniff', 0, 0.3, 'io');
  D.sitting = true;
  kick(v, 0.05);
  yield secs(1.1);
  pose(v, 'pocket', { k: 100, z: 0.55 });
  yield secs(0.35);
  yield* walkRoute(v, [[v.x + 2, 0, 6]], 30);
  D.bitX = null;
}
// the cat: she stops and looks at it. it looks at her. nobody moves. it looks away first. a small win: she walks on a bit bouncier
function* catBit() {
  const v = G.cleo,
    C = G.cat;
  C.hold = true;
  C.f = v.x > C.x ? 1 : -1;
  v.f = C.x > v.x ? 1 : -1;
  v.gaze = { x: C.x, y: -WALL.h - 16, z: WALL.z, keep: true };
  C.lookT = 1;
  yield secs(0.4);
  pose(v, 'look', { k: 70, z: 0.7 });
  v.face = 'tight';
  nudge(v, { ht: 0.04, lean: 0.06 }, { k: 60, z: 0.8 });
  yield secs(2.1); // the stare
  C.lookT = -1; // it looks away
  yield secs(0.7);
  v.face = 'smile';
  kick(v, 0.07);
  nudge(v, { ht: -0.1, lean: -0.05 }, { k: 120, z: 0.5 });
  yield secs(0.7);
  G.walk.bouncy = RT + 5;
  C.hold = false;
  C.lookT = 0;
}
// the tv house: she stops and watches the flicker from the pavement. a big laugh from in there. she goes on
function* tvBit() {
  const v = G.cleo;
  v.f = 1;
  pose(v, 'look', { k: 80, z: 0.6 });
  v.gaze = { x: TVW.x + TVW.w / 2, y: TVW.y + TVW.h / 2, z: Z.house, keep: true };
  yield secs(1.6);
  Snd.sfx('laugh', 1.6);
  G.walk.tvNext = RT + 4;
  yield secs(0.35);
  v.face = 'smile';
  kick(v, 0.06);
  yield secs(1.1);
}
// the sprinkler: she stops short of it, watches it go across and whip back, and goes through in the gap, quick, on her own
function* sprBit() {
  const v = G.cleo,
    S = G.spr;
  v.f = 1;
  pose(v, 'look', { k: 80, z: 0.6 });
  v.face = 'tight';
  const watch = () => {
    const [lx, lz] = sprAt(S.th);
    v.gaze = { x: lx, y: -10, z: Math.max(lz, 1), keep: true };
  };
  yield frames(() => (watch(), S.back)); // across, tick by tick
  yield frames(() => (watch(), !S.back)); // and back it comes, right past her
  yield secs(0.12);
  nudge(v, { lean: 0.25, ht: 0.1 }, { k: 160, z: 0.5 }); // ready
  yield secs(0.2);
  pose(v, 'pocket', { k: 120 });
  v.gaze = { x: v.x + 200, y: -40, keep: true };
  yield* walkRoute(v, [[SPR.x + 104, 0, v.z]], 88);
  // made it. a look back at it
  v.f = -1;
  v.face = 'smile';
  v.gaze = { x: SPR.x, y: -10, z: SPR.z, keep: true };
  yield secs(0.9);
  v.f = 1;
  G.walk.done.spr = true;
}
// walked into it: a flinch, a hop out of it, a wet hand shaken dry
function* wetBit() {
  const v = G.cleo;
  pose(v, 'flinch', { k: 220, z: 0.45 });
  v.face = 'wide';
  jump(v, 150);
  Snd.sfx('rub');
  glide(v, clamp(v.x + 26 * (v.f || 1), WX[0], WX[1]), 0.4, 'out');
  yield secs(0.6);
  pose(v, 'shake', { k: 140, z: 0.5 });
  v.face = 'skept';
  v.gaze = { x: v.x + 18 * v.f, y: -50, z: v.z, keep: true };
  yield secs(0.2);
  for (let i = 0; i < 4; i++) {
    nudge(v, { hFy: -60, hFx: 20 }, { k: 400, z: 0.35 });
    yield secs(0.08);
    nudge(v, { hFy: -48, hFx: 16 }, { k: 400, z: 0.35 });
    yield secs(0.08);
  }
  yield secs(0.3);
  G.walk.done.spr = true;
}

// ---------- jess, on the garage roof all along. one knee up, rocking a bit; the hanging hand swings ----------
function* jessRoof() {
  const j = G.jess;
  for (;;) {
    nudge(j, { fFx: 6 + Math.random() * 5 }, { k: 30, z: 0.8 });
    yield secs(1.2 + Math.random() * 1.6);
    nudge(j, { hBy: -66 + (Math.random() - 0.5) * 8 }, { k: 25, z: 0.8 });
    yield secs(0.8 + Math.random());
  }
}
// ---------- the arrival: the end of jess's drive. her dad, at the bike, not looking up. the roof ----------
function* arrive() {
  const v = G.cleo,
    d = G.dad,
    j = G.jess,
    K = G.walk;
  G.lock = true;
  K.way = K.goal = null;
  G.hint = null;
  if (v.x < ARRIVE + 14 || v.z < 0) yield* walkRoute(v, [[Math.max(v.x, ARRIVE + 14), 0, clamp(v.z, 2, 8)]], WALK);
  v.moving = false;
  v.vx = 0;
  v.f = 1;
  pose(v, 'pocket', { k: 90 });
  v.gaze = { who: d, keep: true };
  G.view = LAY.tall ? { at: X.garage + 50 } : { x0: ARRIVE - 40, x1: X.garage + 200, top: 300, zin: 1.5 }; // on a wide screen, a little closer
  yield secs(0.9);
  say(d, 'roof'); // he doesn't look up
  yield held(0.1, 0.7);
  // she looks up. so does the camera
  pose(v, 'look', { k: 60, z: 0.7 });
  nudge(v, { ht: -0.3 }, { k: 60, z: 0.7 });
  v.gaze = { who: j, keep: true };
  G.up = LAY.tall ? 70 : 34;
  if (LAY.tall) G.view = { at: X.garage + 24, zin: 1.55 }; // on a phone, up and a little in: the two of them, and the roof
  act(j, null);
  j.gaze = { x: v.x, y: -90, keep: true };
  yield secs(1.6);
  // the hanging hand comes up. a wave, as lazy as it gets. she doesn't sit up
  pose(j, 'roofWave', { k: 40, z: 0.75 });
  yield secs(0.6);
  for (let i = 0; i < 2; i++) {
    nudge(j, { hBy: -64 }, { k: 70, z: 0.6 });
    yield secs(0.32);
    nudge(j, { hBy: -82 }, { k: 70, z: 0.6 });
    yield secs(0.32);
  }
  yield secs(0.2);
  pose(j, 'roof', { k: 30, z: 0.8 });
  v.face = 'soft';
  yield secs(1.5);
  G.wipe = { t0: RT, text: T.more, dur: 1.6, stay: true };
  Snd.sfx('rub');
}

// for test scripts: the walk, as numbers
function walkInfo() {
  const K = G.walk,
    v = G.cleo;
  const scr = (x, y, z) => {
    const q = proj(x, y, z);
    return [Math.round(sx(q.x)), Math.round(sy(q.y))];
  };
  return {
    t: RT,
    on: !!K.on,
    lock: !!G.lock,
    busy: K.busy,
    way: !!K.way,
    goal: K.goal ? K.goal.id : null,
    done: Object.keys(K.done),
    cleo: { x: v.x, z: v.z, pose: v.pose, born: !!v.born, moving: !!v.moving, at: scr(v.x, -50, v.z), hPx: Math.round(100 * KB * G.zoom) },
    jess: { x: G.jess.x, y: G.jess.y, z: G.jess.z, at: scr(G.jess.x, G.jess.y, G.jess.z) },
    dog: { x: G.dog.x, awake: G.dog.awake, woofed: G.dog.woofed, at: scr(G.dog.x, -20, DOG.z) },
    cat: { x: G.cat.x, st: G.cat.st, at: scr(G.cat.x, -WALL.h - 10, WALL.z) },
    spr: { th: G.spr.th, lands: sprAt(G.spr.th), at: scr(SPR.x, -10, SPR.z) },
    car: G.car ? { x: G.car.x, gone: G.car.gone, at: scr(G.car.x, -30, CAR.z) } : null,
    tv: scr(TVW.x + TVW.w / 2, TVW.y + TVW.h / 2, Z.house),
    things: WT.map(t => ({ id: t.id, live: wLive(t), at: thingScreen(t) })),
    said: (G.said.at(-1) || {}).text || '',
    hint: G.hint && G.hint.text,
    narr: !!G.narr,
    card: !!(G.wipe && G.wipe.stay)
  };
}
// where a thing is on the screen, for a tap: the middle of what a tap finds
function thingScreen(t) {
  const b = sBox(t.hit(), 60);
  return [Math.round((b[0] + b[2]) / 2), Math.round((b[1] + b[3]) / 2)];
}
// ---------- small helpers for walking people about ----------
// a wait that is told how much time went by each frame: fn(dt) until it says it's done
function frames(fn) {
  let last = RT;
  return () => {
    const dt = RT - last;
    last = RT;
    return fn(dt);
  };
}
// a route: a line of points [x, y, z] somebody walks along at their own pace (steps are points where y changes over a short way).
// x is on each point's own plane, as everything else. how far along is measured along the ground (x and z)
function mkRoute(a, pts, sp) {
  const P = [[a.x, a.y, a.z]].concat(pts),
    cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]));
  return { P, cum, len: cum[cum.length - 1], s: 0, sp, done: false };
}
function routeAt(R, s) {
  let i = 1;
  while (i < R.P.length - 1 && R.cum[i] < s) i++;
  const A = R.P[i - 1],
    B = R.P[i],
    k = clamp((s - R.cum[i - 1]) / (R.cum[i] - R.cum[i - 1] || 1), 0, 1);
  return { x: lerp(A[0], B[0], k), y: lerp(A[1], B[1], k), z: lerp(A[2], B[2], k) };
}
// move somebody dist further along their route. their feet go at the speed they cover the ground
function routeStep(a, R, dist) {
  R.s = Math.min(R.len, R.s + dist);
  const q = routeAt(R, R.s),
    dx = q.x - a.x;
  a.x = q.x;
  a.y = q.y;
  a.z = q.z;
  a.gl = null;
  if (Math.abs(dx) > 0.02) a.f = Math.sign(dx);
  a.moving = R.s < R.len;
  a.vx = a.moving ? R.sp * a.f : 0;
  if (!a.moving) R.done = true;
  return a.moving;
}
// a scripted walk along a route
function* walkRoute(a, pts, sp) {
  const R = mkRoute(a, pts, sp);
  a.follow = false;
  yield frames(dt => !routeStep(a, R, sp * dt));
  a.moving = false;
  a.vx = 0;
}
