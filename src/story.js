'use strict';
// one night, two friends, the kerb outside jess's. nothing to do, so they do seven small things in whatever order, and then wander off.
// out loud, everybody talks over their own heads (say). the card at the end is written (T).
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  more: '(more soon.)' // the card at the end of the kerb
};
const TC = {
  // out loud: [who, words]
  whatDoing: ['jess', 'what are we doing.'],
  // the kerb: the seven things, "so.", off the edge, and off up the street
  notMine: ['jess', "that's not mine."],
  yourLawn: ['cleo', "it's on your lawn."],
  sinceJune: ['jess', "it's been there since june."],
  bird: ['dad', 'that better be a bird.'],
  left: ['jess', 'little to the left.'],
  perfect: ['jess', 'perfect.'],
  wrongWith: ['cleo', "what's wrong with it."],
  resting: ['dad', "nothing. it's resting."],
  sinceNine: ['jess', "it's been resting since i was nine."],
  longRest: ['dad', "it's a long rest."],
  passMe: ['dad', 'pass me the... no. the other one. no.'],
  notHolding: ['cleo', "i'm not holding anything."],
  bothStuck: ['dad', "then we're both stuck."],
  binNight: ['cleo', "it's bin night."],
  youKnow: ['jess', 'you know when bin night is.'],
  everyone: ['cleo', 'everyone knows when bin night is.'],
  nameOne: ['jess', 'name one other person.'],
  yourDad: ['cleo', 'your dad.'],
  me: ['cleo', 'me.'],
  sunday: ['jess', 'he put them out on a sunday once.'],
  samePerson: ['jess', "that's the same person."],
  allWeek: ['jess', "that one's been there all week."],
  notMoth: ['cleo', "it's not the same moth."],
  gary: ['jess', "it's gary."],
  hungry: ['jess', "i'm hungry."],
  whoLives: ['cleo', 'who lives there.'],
  people: ['jess', 'people.'],
  whichPeople: ['cleo', 'which people.'],
  withCar: ['jess', 'people with a car.'],
  timeMe: ['jess', 'time me.'],
  eleven: ['cleo', 'eleven seconds.'],
  isGood: ['jess', 'is that good.'],
  compare: ['cleo', "there's nothing to compare it to."],
  so: ['jess', 'so.'],
  whereGo: ['jess', 'where are you going.'],
  where: ['cleo', 'where.'],
  somewhere: ['jess', 'somewhere.'],
  comeOn: ['jess', 'come on.'],
  dunno: ['cleo', "i don't know."]
};
const FX = {
  thump: 'thump',
  thunk: 'thunk.'
}; // noises, written where they happen
for (const k in T) VOICE.want.add(voKey(T[k]));
for (const k in TC) VOICE.want.add(voKey(TC[k][0] + ':' + TC[k][1]));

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
// ---------- the beats ----------
// the kerb: the two of them already sat on the kerb outside jess's, nothing to do. her dad at his bike in the garage behind them.
// two lines, and then it's yours: seven things round about that answer when you poke them (KT), in any order. all seven done: off up the street
const KERB = { j: 1392, c: 1470, z: -24 }; // where each of them sits, on the front edge of the pavement
const KVIEW = { x0: 1352, x1: 1672, top: 300 }; // the two of them on the kerb, and the house next door
const KX = [830, 1700]; // as far as cleo goes either way: jess's drive to the end of next door's
function* opening() {
  const v = G.cleo,
    j = G.jess;
  G.lock = true;
  G.worldOn = true;
  G.view = KVIEW;
  yield secs(1.4);
  // nothing. jess pulls at her shoelace. cleo looks up at the sky
  v.gaze = { x: v.x + 30, y: -480, until: RT + 1.6 };
  j.gaze = spot(j, 22, 6);
  nudge(j, { lean: 0.3, ht: 0.25, hFx: 26, hFy: -14 }, { k: 90, z: 0.6 });
  yield secs(0.5);
  nudge(j, { hFx: 24, hFy: -10 }, { k: 200, z: 0.5 });
  yield secs(0.25);
  nudge(j, { hFx: 27, hFy: -14 }, { k: 200, z: 0.5 });
  yield secs(0.35);
  pose(j, 'sitG', { k: 70, z: 0.7 });
  j.gaze = { x: j.x + 200, y: -60, until: RT + 1.4 }; // up the street. nothing there
  nudge(j, { ht: 0.1 }, { k: 90 });
  say(j, 'whatDoing');
  yield cleared(0.1);
  v.gaze = { who: j, until: RT + 1.2 };
  nudge(v, { ht: 0.08 }, { k: 120, z: 0.5 }); // a shrug
  say(v, 'dunno');
  yield held(0.4, 0.5);
  run(kerbBeat, true);
}
// the kerb as it is at the start (newGame, skipTo): nothing done, the ball where it has been since june, one bin squint
function kerbReset() {
  G.kerb = {
    on: false,
    done: {},
    cnt: {},
    n: 0,
    way: null,
    goal: null,
    req: null,
    idle: RT,
    t0: RT,
    so: false,
    far: false,
    busy: null,
    moved: false
  };
  G.ball = { x: 1490, y: 0, z: 96, x0: 1490, z0: 96, rot: 0.4, held: null, fly: null, roll: null };
  G.binSk = 1;
  G.choice = null;
  G.pick = {};
  G.sat2 = null;
  G.lie = 0;
}
// the seven things. mark: where its chalk mark sits [x, y, z]; hit: what a tap finds [x0, x1, y0, y1, z] (made at least a thumb across);
// spot: where cleo walks to [x, z] and which way she faces; fresh: it still has something new to say (its mark shows)
const KT = [
  {
    id: 'ball',
    mark: () => [G.ball.x, -24, G.ball.z],
    hit: () => [G.ball.x - 12, G.ball.x + 12, -18, 3, G.ball.z],
    spot: () => [G.ball.x - 30, G.ball.z, 1],
    gen: ballBit
  },
  {
    id: 'dad',
    mark: () => [X.garage + 122, -150, Z.dad],
    hit: () => [X.garage + 70, X.garage + 230, -120, 4, Z.dad],
    spot: () => [1052, 104, -1],
    gen: dadBit,
    fresh: () => (G.kerb.cnt.dad || 0) < 2
  },
  { id: 'bins', mark: () => [1575, -96, -12], hit: () => [1532, 1618, -82, 4, -12], spot: () => [1528, 2, 1], gen: binsBit },
  {
    id: 'lamp',
    mark: () => [X.klamp + 44, -196, Z.lamp],
    hit: () => [X.klamp - 16, X.klamp + 50, -200, -70, Z.lamp],
    spot: () => [X.klamp - 36, 4, 1],
    gen: lampBit
  },
  {
    id: 'house',
    mark: () => [NEXT.x + 96, -196, Z.house],
    hit: () => [NEXT.x, NEXT.x + NEXT.w, -380, -40, Z.house],
    spot: () => [1662, 4, -1],
    gen: houseBit
  },
  { id: 'kerb', mark: () => [1186, 0, -32], hit: () => [1120, 1250, -12, 10, -32], spot: () => [1320, 4, -1], gen: kerbBit },
  { id: 'sky', mark: null, hit: null, spot: () => [1400, 62, 1], gen: skyBit }
];
const kFresh = t => (t.fresh ? t.fresh() : !G.kerb.done[t.id]);
const kLive = t => t.id === 'dad' || !G.kerb.done[t.id]; // each thing once. the dad, as often as you like (after two, he just hums)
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
// the houses round the kerb, on their own plane [x, w, h with the roof]: a tap on one is not the sky
const KHOUSES = [
  [X.garage - 18, X.gW + 34, 240],
  [X.house - 10, X.hW + 20, 440],
  [NEXT.x - 10, NEXT.w + 20, 400],
  [430, 280, 330],
  [70, 290, 330],
  [PLAIN - 10, 214, 400]
];
function onHouse(px, py) {
  for (const [x, w, h] of KHOUSES) {
    const b = sBox([x, x + w, -h, 0, Z.house], 0);
    if (px > b[0] && px < b[2] && py > b[1] && py < b[3]) return true;
  }
  return false;
}
// what a tap at (px, py) on the screen finds: a thing, the sky, or null (the ground)
function thingAt(px, py) {
  const m = G.moonS;
  if (m && kLive(KT[6]) && Math.hypot(px - m[0], py - m[1]) < 44) return KT[6]; // the moon first: it can sit over a roof
  for (const t of KT) {
    if (!t.hit || !kLive(t)) continue;
    const b = sBox(t.hit(), 60);
    if (px > b[0] && px < b[2] && py > b[1] && py < b[3]) return t;
  }
  if (!kLive(KT[6])) return null;
  const [, wy] = toWorld(px, py);
  if (wy < -150 && !onHouse(px, py)) return KT[6]; // the sky, over the roofs and between them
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
// the way from one spot to another on foot, round the hedges: straight if nothing's in the way, else out along the pavement and back up
function crosses(x0, z0, x1, z1) {
  for (let i = 1; i <= 24; i++) {
    const k = i / 24;
    if (barAt(lerp(x0, x1, k), lerp(z0, z1, k))) return true;
  }
  return false;
}
function clearX(x, za, zb) {
  for (const [b0, b1, bz] of BARS)
    if (Math.min(za, zb) < bz + 8 && Math.max(za, zb) > bz - 8 && x > b0 - 12 && x < b1 + 12) return x - b0 < b1 - x ? b0 - 14 : b1 + 14;
  return x;
}
function plan(x0, z0, x1, z1) {
  if (!crosses(x0, z0, x1, z1)) return [[x1, z1]];
  const L = 6,
    xa = clearX(x0, z0, L),
    xb = clearX(x1, L, z1),
    pts = [];
  if (xa !== x0) pts.push([xa, z0]);
  pts.push([xa, L], [xb, L]);
  if (xb !== x1) pts.push([xb, z1]);
  pts.push([x1, z1]);
  return pts;
}
// somebody walks somewhere by the way plan finds. jess ambles, hands in her pockets; cleo walks
function* walkTo(a, x, z, sp) {
  const pts = plan(a.x, a.z, x, z);
  pose(a, a.id === 'jess' ? 'amble' : 'pocket', { k: 100 });
  yield* walkRoute(
    a,
    pts.map(p => [p[0], 0, p[1]]),
    sp || 58
  );
  pose(a, a.id === 'jess' ? 'slouch' : 'pocket', { k: 90 });
}
// up off the ground (sat on the kerb or the grass), and down onto it: a dip first, then down with a bump
function* standUp(a) {
  if (!a.sat) return;
  a.sat = false;
  yield* getUp(a, a.id === 'jess' ? 'slouch' : 'pocket', 40);
}
function* sitDown(a, z) {
  nudge(a, { lean: 0.22, ht: 0.12, cr: 12 }, { k: 170, z: 0.5 });
  yield secs(0.26);
  pose(a, 'sitG', { k: 150, z: 0.55 });
  if (z != null) glide(a, a.x, 0.3, 'io', 0, z);
  yield secs(0.18);
  kick(a, -0.12);
  a.sat = true;
  yield secs(0.3);
}
// jess, when nothing needs her: back to her bit of kerb, and down
function* jessHome() {
  const j = G.jess;
  if (j.sat && Math.abs(j.x - KERB.j) < 30 && Math.abs(j.z - KERB.z) < 4) return;
  yield secs(0.5 + Math.random() * 0.8);
  yield* standUp(j);
  yield* walkTo(j, KERB.j, KERB.z + 8, 52);
  j.f = 1;
  yield* sitDown(j, KERB.z);
  j.gaze = null;
}
// jess, wanted: whatever she was up to stops, up if she's sat, over to (x, z)
function* jessTo(x, z, sp) {
  const j = G.jess;
  act(j, null);
  j.moving = false;
  j.vx = 0;
  yield* standUp(j);
  if (Math.abs(j.x - x) > 3 || Math.abs(j.z - z) > 3) yield* walkTo(j, x, z, sp || 58);
}
// a choice of two things for cleo to say or do (G.choice, drawn and tapped in main.js). the world waits; nobody stops breathing
function* choose(opts, keys) {
  G.choice = { opts, keys, sel: 0, t0: RT, pick: null, rects: [] };
  yield until(() => G.choice.pick != null);
  const i = G.choice.pick;
  G.choice.picked = RT;
  Snd.sfx('rub');
  yield secs(0.4);
  G.choice = null;
  return keys[i];
}
// the player's walk on the kerb (main.js calls it from update): along G.kerb.way, a step at a time, or by the keys. true: she moved
function kerbMove(dt, kd, kz) {
  const K = G.kerb,
    v = G.cleo;
  if (G.lock || !K.on) return false;
  if (kd || kz) {
    K.way = null;
    K.goal = null;
    K.idle = RT;
    K.moved = true;
  }
  if (v.sat) {
    if ((kd || kz || K.way) && !K.rising) {
      K.rising = true;
      side(function* () {
        yield* standUp(v);
        K.rising = false;
      });
    }
    return false;
  }
  if (K.rising) return false;
  if (kd || kz) {
    const d = kd && kz ? DIAG : 1,
      nx = clamp(v.x + kd * 66 * d * dt, KX[0], KX[1]),
      nz = clamp(v.z + kz * 58 * d * dt, Z.kerb + 8, zMax(nx));
    if ((nx === KX[0] || nx === KX[1]) && kd) farOut();
    let moved = false;
    if (!barAt(nx, nz)) {
      moved = nx !== v.x || nz !== v.z;
      v.x = nx;
      v.z = nz;
    } else if (!barAt(nx, v.z)) {
      moved = nx !== v.x;
      v.x = nx;
    } else if (!barAt(v.x, nz)) {
      moved = nz !== v.z;
      v.z = nz;
    }
    if (kd) v.f = kd;
    v.vx = moved ? (v.f || 1) * 66 : 0;
    return moved;
  }
  if (!K.way) return false;
  const w = K.way[0],
    dx = w[0] - v.x,
    dz = (w[1] - v.z) * 1.14,
    d = Math.hypot(dx, dz);
  if (d < 1.2) {
    v.x = w[0];
    v.z = w[1];
    K.way.shift();
    if (!K.way.length) {
      K.way = null;
      if (K.goal) {
        const s = K.goal.spot();
        v.f = s[2];
        K.req = K.goal;
        K.goal = null;
      }
      return false;
    }
    return true;
  }
  const sp = K.wayLen > 260 ? 80 : 66,
    st = Math.min(d, sp * dt);
  v.x += (dx / d) * st;
  v.z += (dz / d / 1.14) * st;
  if (Math.abs(dx / d) > 0.2) v.f = Math.sign(dx);
  v.vx = (dx / d) * sp;
  return true;
}
// walk her to (x, z), or to a thing and do its bit
function kerbGo(x, z, t) {
  const K = G.kerb,
    v = G.cleo;
  K.moved = true;
  K.idle = RT;
  if (x < KX[0] - 20 || x > KX[1] + 20) farOut();
  x = clamp(x, KX[0], KX[1]);
  z = clamp(z, Z.kerb + 8, zMax(x));
  for (const [b0, b1, bz] of BARS) if (x > b0 - 8 && x < b1 + 8 && Math.abs(z - bz) < 8) z = z > bz ? bz + 9 : bz - 9;
  K.way = plan(v.x, v.z, x, z);
  K.wayLen = Math.abs(x - v.x) + Math.abs(z - v.z);
  K.goal = t || null;
}
// a thing tapped (or Enter beside it): over to its spot
function kerbThing(t) {
  const s = t.spot();
  kerbGo(s[0], s[1], t);
}
// tapped way off the end: she stops at the edge, and jess wants to know (once)
function farOut() {
  const K = G.kerb;
  if (K.far) return;
  K.far = true;
  G.jess.gaze = { who: G.cleo, until: RT + 1.5 };
  say(G.jess, 'whereGo');
}
// Enter or Space on the kerb: the nearest thing, if she's close to it
function kerbAct() {
  const v = G.cleo;
  let best = null,
    bd = 120;
  for (const t of KT) {
    if (!kLive(t)) continue;
    const s = t.spot(),
      d = Math.abs(s[0] - v.x) + Math.abs(s[1] - v.z) * 0.25; // along the street counts most: from the pavement, what she is level with
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  if (best) kerbThing(best);
  return best;
}
// the camera on the kerb: cleo, jess if she's near (or in it), and whatever a bit wants in the picture (K.inc)
function kerbCam(dt) {
  const K = G.kerb,
    v = G.cleo,
    j = G.jess;
  const xs = [ax(v)];
  if (K.withJ || Math.abs(ax(j) - ax(v)) < 300) xs.push(ax(j));
  if (K.inc) for (const x of K.inc) xs.push(x);
  let x0 = Math.min(...xs) - 110,
    x1 = Math.max(...xs) + 110;
  if (x1 - x0 < 320) {
    const m = (x0 + x1) / 2;
    x0 = m - 160;
    x1 = m + 160;
  }
  const C = (K.cv = K.cv || { x0, x1 });
  C.x0 = approach(C.x0, x0, dt * 120);
  C.x1 = approach(C.x1, x1, dt * 120);
  G.view = { x0: Math.round(C.x0), x1: Math.round(C.x1), top: K.top || 300 };
}
// the ball in flight, rolling, or in somebody's hand (G.ball). each frame
function stepBall(dt) {
  const B = G.ball;
  if (B.held) {
    const a = B.held,
      h = a.hW && a.hW.F;
    if (h) {
      const s = dS(a.z),
        c = camC();
      B.x = c + (h.x - c) / s;
      B.y = (h.y - DEPTH.HZ * (1 - s)) / s - 5;
      B.z = a.z - 0.5;
    }
  } else if (B.fly) {
    const F = B.fly,
      k = clamp((RT - F.t0) / F.dur, 0, 1);
    B.x = lerp(F.a[0], F.b[0], k);
    B.z = lerp(F.a[2], F.b[2], k);
    B.y = lerp(F.a[1], F.b[1], k) - F.h * 4 * k * (1 - k);
    B.rot += dt * 9;
    if (k >= 1) B.fly = null;
  } else if (B.roll) {
    const R = B.roll;
    B.x += R.vx * dt;
    B.z += R.vz * dt;
    B.rot += (R.vx * dt) / 7;
    const f = Math.pow(0.12, dt);
    R.vx *= f;
    R.vz *= f;
    B.y = 0;
    if (Math.abs(R.vx) + Math.abs(R.vz) < 2) B.roll = null;
  }
}
// throw the ball from where it is to b [x, y, z], over dur, h high. a wait: till it gets there
function lob(b, dur, h) {
  const B = G.ball;
  B.held = null;
  B.fly = { a: [B.x, B.y, B.z], b, t0: RT, dur, h };
  return () => !B.fly;
}

// ---------- the seven things ----------
// 1. the ball on jess's lawn. cleo picks it up. not jess's. then: throw it to her, or put it back
function* ballBit() {
  const v = G.cleo,
    j = G.jess,
    B = G.ball;
  v.gaze = { x: B.x, y: -6, z: B.z, keep: true };
  yield secs(0.35);
  pose(v, 'crouch', { k: 160, z: 0.55 });
  yield secs(0.22);
  pose(v, 'pick', { k: 120, z: 0.6 });
  yield secs(0.55);
  B.held = v;
  B.roll = null;
  Snd.sfx('rub');
  kick(v, 0.05);
  yield secs(0.15);
  pose(v, 'hold', { k: 100, z: 0.55 });
  v.gaze = { x: v.x + 16 * v.f, y: -64, z: v.z, keep: true };
  yield secs(0.8);
  say(j, 'notMine');
  yield held(0.1, 0.7);
  v.gaze = { who: j, keep: true };
  say(v, 'yourLawn');
  yield held(0.1, 0.3);
  say(j, 'sinceJune');
  yield held(0.1, 0.5);
  const k = (G.pick.ball = yield* choose(['throw it to her', 'put it back'], ['throw', 'back']));
  if (k === 'throw') yield* ballThrow();
  else yield* ballBack();
}
function* ballThrow() {
  const v = G.cleo,
    j = G.jess,
    d = G.dad,
    B = G.ball;
  G.kerb.withJ = true;
  // jess up, if she's sat: she can see it coming
  yield* jessTo(j.x, Math.max(j.z, -14));
  j.f = v.x < j.x ? -1 : 1;
  v.f = j.x > v.x ? 1 : -1;
  j.gaze = { who: v, keep: true };
  yield secs(0.3);
  pose(v, 'lobBack', { k: 120, z: 0.55 });
  yield secs(0.45);
  pose(v, 'lobGo', { k: 260, z: 0.42 });
  yield secs(0.1);
  // up and over, and she has it: one hand, the other one stays in her pocket
  const tgt = [j.x + 22 * j.f * 1.15, -78, j.z - 0.5];
  const w = lob(tgt, 0.8, 56);
  side(function* () {
    yield secs(0.35);
    pose(j, 'catch', { k: 180, z: 0.5 });
    j.gaze = { x: tgt[0], y: tgt[1], z: tgt[2], keep: true };
  });
  yield w;
  B.held = j;
  Snd.sfx('tick');
  kick(j, 0.08);
  pose(v, 'pocket', { k: 90 });
  yield secs(0.25);
  pose(j, 'eye', { k: 110, z: 0.55 });
  j.gaze = { x: j.x + 15 * j.f, y: -66, z: j.z, keep: true };
  yield secs(0.9);
  // and at the garage door
  j.f = -1;
  const door = [X.garage + X.gW - 30, -156, Z.house - 2];
  j.gaze = { x: door[0], y: door[1], z: door[2], keep: true };
  G.kerb.inc = [proj(door[0], 0, door[2]).x];
  yield secs(0.4);
  pose(j, 'pitch', { k: 150, z: 0.55 });
  yield secs(0.42);
  pose(j, 'pitchGo', { k: 320, z: 0.4 });
  yield secs(0.08);
  yield lob(door, 0.6, 30);
  Snd.sfx('thump');
  noise(FX.thunk, door[0] + 10, door[1] - 10, { z: door[2], sz: 0.8 });
  pose(j, 'slouch', { k: 90 });
  // off it, and back onto the lawn somewhere new. it stays there
  yield lob([1092, 0, 118], 0.75, 60);
  Snd.sfx('tick');
  B.roll = { vx: 26, vz: 8 };
  yield secs(0.35);
  d.gaze = null;
  say(d, 'bird'); // not looking up
  yield held(0.1, 0.5);
  j.gaze = null;
  v.gaze = null;
  act(j, jessHome);
}
function* ballBack() {
  const v = G.cleo,
    j = G.jess,
    B = G.ball;
  v.gaze = { x: B.x0, y: -4, z: B.z0, keep: true };
  yield secs(0.3);
  pose(v, 'crouch', { k: 160, z: 0.55 });
  yield secs(0.2);
  pose(v, 'pick', { k: 110, z: 0.6 });
  yield secs(0.45);
  B.held = null;
  B.x = B.x0;
  B.y = 0;
  B.z = B.z0;
  kick(v, -0.04);
  yield secs(0.4);
  pose(v, 'pocket', { k: 90 });
  yield secs(0.5);
  say(j, 'left');
  yield held(0.1, 0.5);
  // a hair
  pose(v, 'pick', { k: 140, z: 0.6 });
  yield secs(0.45);
  tween(B, 'x', B.x0 - 3, 0.3, 'io');
  yield secs(0.45);
  pose(v, 'pocket', { k: 90 });
  yield secs(0.4);
  say(j, 'perfect');
  yield held(0.1, 0.4);
  v.gaze = null;
}
// 2. mr. pickett at the bike. cleo stops well short of him; he never leaves it
function* dadBit(n) {
  const v = G.cleo,
    j = G.jess,
    d = G.dad;
  G.kerb.inc = [proj(d.x, 0, d.z).x - 30];
  v.gaze = { who: d, keep: true };
  yield secs(0.7);
  if (n === 1) {
    say(v, 'wrongWith');
    yield held(0.1, 0.6);
    act(d, null);
    pose(d, 'look', { k: 70, z: 0.7 });
    d.gaze = { x: X.garage + 177, y: -60, z: Z.house };
    say(d, 'resting');
    yield held(0.1, 0.5);
    j.gaze = { x: j.x + 300, y: -60, keep: true }; // from the kerb, not turning round
    say(j, 'sinceNine');
    yield held(0.1, 0.3);
    say(d, 'longRest');
    yield held(0.1, 0.6);
    j.gaze = null;
  } else if (n === 2) {
    act(d, null);
    pose(d, 'bend', { k: 90, z: 0.6 });
    yield secs(0.4);
    pose(d, 'reach', { k: 120, z: 0.55 }); // a hand out behind him, not looking
    d.gaze = { x: X.garage + 177, y: -60, z: Z.house };
    yield secs(0.4);
    say(d, 'passMe');
    yield held(0.1, 0.8);
    v.face = 'skept';
    say(v, 'notHolding');
    yield held(0.1, 0.3);
    say(d, 'bothStuck');
    yield held(0.1, 0.5);
    pose(d, 'bend', { k: 90, z: 0.6 });
    v.face = 'flat';
  } else {
    // he hums, and works. a sway to it
    act(d, null);
    for (let i = 0; i < 4; i++) {
      nudge(d, { ht: -0.32 + (i % 2) * 0.14, lean: 0.48 + (i % 2) * 0.06 }, { k: 60, z: 0.6 });
      yield secs(0.45);
    }
  }
  yield secs(0.3);
  act(d, dadWork);
}
// 3. the bins at the kerb. one squint: she straightens it
function* binsBit() {
  const v = G.cleo,
    j = G.jess;
  v.gaze = { x: 1556, y: -50, z: -12, keep: true };
  yield secs(0.5);
  pose(v, 'bin', { k: 140, z: 0.55 });
  yield secs(0.35);
  nudge(v, { lean: 0.3, hFx: 27 }, { k: 220, z: 0.45 });
  tween(G, 'binSk', 0, 0.35, 'out');
  Snd.sfx('rub');
  yield secs(0.12);
  Snd.sfx('rub');
  yield secs(0.35);
  pose(v, 'pocket', { k: 90 });
  yield secs(0.5);
  say(v, 'binNight');
  yield held(0.1, 0.7);
  say(j, 'youKnow');
  yield held(0.1, 0.4);
  v.gaze = { who: j, keep: true };
  say(v, 'everyone');
  yield held(0.1, 0.3);
  say(j, 'nameOne');
  yield held(0.1, 0.3);
  const k = (G.pick.bins = yield* choose(['your dad.', 'me.'], ['dad', 'me']));
  say(v, k === 'dad' ? 'yourDad' : 'me');
  yield held(0.1, k === 'dad' ? 0.5 : 0.9);
  say(j, k === 'dad' ? 'sunday' : 'samePerson');
  yield held(0.1, 0.4);
  v.gaze = null;
}
// 4. the street lamp by the kerb, moths round it. both look up
function* lampBit() {
  const v = G.cleo,
    j = G.jess,
    up = { x: X.klamp + 24, y: -176, z: Z.lamp, keep: true };
  pose(v, 'look', { k: 90, z: 0.6 });
  v.gaze = up;
  act(j, null);
  j.moving = false;
  j.vx = 0;
  yield secs(0.5);
  j.gaze = up;
  if (!j.sat) pose(j, 'slouch', { k: 80 });
  nudge(j, { ht: -0.2 }, { k: 80, z: 0.6 });
  yield secs(0.9);
  say(j, 'allWeek');
  yield held(0.1, 0.8);
  say(v, 'notMoth');
  yield held(0.1, 0.3);
  say(j, 'gary');
  yield held(0.1, 1.2);
  v.gaze = j.gaze = null;
  pose(v, 'pocket', { k: 90 });
  if (!j.sat) act(j, jessHome);
  else pose(j, 'sitG', { k: 80 });
}
// 5. the next house. dark. who lives there
function* houseBit() {
  const v = G.cleo,
    j = G.jess;
  pose(v, 'look', { k: 80, z: 0.6 });
  v.gaze = { x: NEXT.x + 96, y: -170, z: Z.house, keep: true };
  yield secs(0.9);
  say(v, 'whoLives');
  yield held(0.1, 0.3);
  say(j, 'people');
  yield held(0.1, 0.6);
  v.gaze = { who: j, keep: true };
  say(v, 'whichPeople');
  yield held(0.1, 1.1);
  say(j, 'withCar');
  yield held(0.1, 0.5);
  v.gaze = null;
  pose(v, 'pocket', { k: 90 });
}
// 6. the kerb, a bit along: jess walks it like a beam, and cleo times her
function* kerbBit() {
  const v = G.cleo,
    j = G.jess,
    K = G.kerb,
    X0 = 1236,
    X1 = 1136,
    ZB = -31;
  K.withJ = true;
  v.gaze = { who: j, keep: true };
  yield* jessTo(X0 + 14, -14);
  // up onto it
  j.f = -1;
  pose(j, 'beam', { k: 120, z: 0.55 });
  yield secs(0.2);
  jump(j, 70);
  glide(j, X0, 0.3, 'out', -2, ZB);
  yield secs(0.45);
  j.gaze = { who: v, until: RT + 1 };
  say(j, 'timeMe');
  yield held(0.1, 0.2);
  v.watch = true;
  pose(v, 'watch', { k: 120, z: 0.55 });
  v.gaze = { x: v.x + 10, y: -60, z: v.z, until: RT + 0.5 };
  Snd.sfx('tick');
  // along it: slow, arms out, a wobble each step, a big one half way
  j.sneak = true;
  j.gaze = { x: X1 - 40, y: 0, z: ZB };
  const t0 = RT;
  let big = false;
  yield frames(dt => {
    const k = clamp((j.x - X1) / (X0 - X1), 0, 1);
    if (!big && k < 0.52) {
      big = true;
      j.hold = RT + 1.1;
    }
    const still = j.hold && RT < j.hold;
    if (!still) {
      j.x -= 21 * dt;
      j.moving = true;
      j.vx = -21;
    } else {
      j.moving = false;
      j.vx = 0;
    }
    const w = still ? Math.sin((RT - t0) * 13) * 0.22 : Math.sin((RT - t0) * 3.1) * 0.09;
    nudge(j, { lean: w, hFy: -66 + w * 60, hBy: -68 - w * 60 }, { k: 160, z: 0.5 });
    if (RT - t0 > 0.6) v.gaze = { who: j, keep: true };
    return j.x <= X1;
  });
  j.moving = false;
  j.vx = 0;
  j.hold = null;
  j.sneak = false;
  // off the end, with a flourish
  pose(j, 'pitch', { k: 160, z: 0.5 });
  yield secs(0.18);
  jump(j, 150);
  glide(j, X1 - 26, 0.42, 'out', 0, -12);
  pose(j, 'tada', { k: 200, z: 0.4 });
  yield secs(0.55);
  kick(j, -0.14);
  yield secs(0.5);
  v.gaze = { x: v.x + 10, y: -60, z: v.z, keep: true };
  yield secs(0.7);
  say(v, 'eleven');
  yield held(0.1, 0.3);
  v.watch = false;
  pose(v, 'pocket', { k: 90 });
  v.gaze = { who: j, keep: true };
  pose(j, 'slouch', { k: 90 });
  say(j, 'isGood');
  yield held(0.1, 0.8);
  say(v, 'compare');
  yield held(0.1, 0.5);
  v.gaze = j.gaze = null;
  act(j, jessHome);
}
// 7. the sky. she lies back on the grass; jess comes and lies down too. nothing said for a while. stars, and one slow satellite
function* skyBit() {
  const v = G.cleo,
    j = G.jess,
    K = G.kerb;
  K.withJ = true;
  v.gaze = { x: v.x - 40, y: -460, keep: true };
  yield secs(0.6);
  yield* sitDown(v);
  side(function* () {
    yield* jessTo(1386, 140, 54);
    j.f = 1;
    yield* sitDown(j);
    yield secs(0.3);
    yield* lieDown(j, 'lie');
    j.gaze = { x: j.x - 30, y: -480, keep: true };
  });
  yield secs(0.4);
  yield* lieDown(v, 'lie');
  K.top = 420; // the camera, up a little: more sky
  yield until(() => j.tilt < -1.4);
  yield secs(1);
  G.sat2 = { t0: RT, dur: 22 };
  yield secs(5);
  say(j, 'hungry');
  yield held(0.1, 0.8);
  K.top = null;
  yield* sitUp(v);
  yield secs(0.25);
  yield* sitUp(j);
  v.gaze = j.gaze = null;
  yield secs(0.5);
  act(j, jessHome);
}
// on her back: from sat, she leans back and goes over (a.tilt), and lifts off the ground a little so her back is on it
function* lieDown(a, name) {
  nudge(a, { lean: -0.3 }, { k: 90, z: 0.6 });
  yield secs(0.3);
  pose(a, name, { k: 70, z: 0.7 });
  tween(a, 'tilt', -Math.PI / 2, 0.75, 'io');
  tween(a, 'y', -9, 0.75, 'io');
  yield secs(0.8);
  kick(a, -0.06);
}
function* sitUp(a) {
  tween(a, 'tilt', 0, 0.55, 'io');
  tween(a, 'y', 0, 0.55, 'io');
  pose(a, 'sitG', { k: 90, z: 0.6 });
  yield secs(0.6);
  kick(a, 0.05);
}
// one of the seven: cleo's there. the bit plays; the walk is yours again after
function* doBit(t) {
  const K = G.kerb,
    v = G.cleo;
  G.lock = true;
  K.busy = t.id;
  const n = (K.cnt[t.id] = (K.cnt[t.id] || 0) + 1);
  yield* t.gen(n);
  if (!K.done[t.id]) {
    K.done[t.id] = true;
    K.n++;
  }
  K.busy = null;
  K.inc = null;
  K.top = null;
  K.withJ = false;
  if (!v.sat) pose(v, 'pocket', { k: 90 });
  v.gaze = null;
  v.face = 'flat';
  G.lock = false;
  K.idle = RT;
}
// the kerb, played: the walk is yours, the seven things, and "so." if you stand there too long. all seven: off up the street
function* kerbBeat() {
  const K = G.kerb,
    v = G.cleo,
    j = G.jess;
  Object.assign(K, { on: true, t0: RT, idle: RT });
  G.lock = false;
  G.view = null;
  G.hint = { text: TOUCH ? '(tap something)' : '(click something)', after: RT + 0.5, done: () => K.moved };
  for (;;) {
    yield until(() => K.req || (!K.so && RT - K.idle > 20 && !K.way) || (K.n >= KT.length && !K.way));
    if (K.req) {
      const t = K.req;
      K.req = null;
      yield* doBit(t);
      continue;
    }
    if (K.n >= KT.length) break;
    K.so = true;
    K.idle = RT;
    j.gaze = { who: v, until: RT + 1.6 };
    say(j, 'so');
  }
  yield* kerbEnd();
}
// all seven done: a moment, and jess is off up the street. cleo looks back at it once, and goes after her. the board wipes to a card
function* kerbEnd() {
  const K = G.kerb,
    v = G.cleo,
    j = G.jess;
  G.lock = true;
  K.way = K.goal = null;
  G.hint = null;
  yield secs(2);
  act(j, null);
  j.moving = false;
  yield* standUp(j);
  // onto the pavement first, a little along from cleo: never on top of her
  const jx = clamp(Math.max(j.x, v.x + 90), KX[0] + 40, KX[1] - 40);
  if (Math.abs(j.z - 6) > 4 || Math.abs(j.x - jx) > 30) yield* walkTo(j, jx, 6, 56);
  j.f = v.x < j.x ? -1 : 1;
  j.gaze = { who: v, keep: true };
  say(j, 'comeOn');
  yield held(0.1, 0.6);
  v.gaze = { who: j, keep: true };
  say(v, 'where');
  yield held(0.1, 0.3);
  say(j, 'somewhere');
  yield held(0.1, 0.4);
  K.withJ = true;
  side(function* () {
    j.gaze = null;
    yield* walkTo(j, j.x + 40, 6, 52);
    pose(j, 'amble', { k: 90 });
    yield* walkRoute(j, [[2400, 0, 6]], 52);
  });
  yield secs(0.6);
  yield* standUp(v);
  if (Math.abs(v.z - 4) > 3) yield* walkTo(v, v.x + 10, 4, 62);
  // the street, once more, while jess gets a head start
  v.f = -1;
  v.gaze = { x: v.x - 420, y: -90, keep: true };
  yield secs(1.4);
  yield until(() => j.x - v.x > 140);
  v.gaze = null;
  v.f = 1;
  side(() => walkRoute(v, [[2400, 0, 4]], 48));
  yield secs(2.6);
  G.wipe = { t0: RT, text: T.more, dur: 1.6, stay: true };
  Snd.sfx('rub');
}
// for test scripts: the kerb, as numbers
function kerbInfo() {
  const K = G.kerb,
    v = G.cleo,
    j = G.jess;
  return {
    t: RT,
    on: !!K.on,
    lock: !!G.lock,
    done: Object.keys(K.done),
    n: K.n,
    cnt: K.cnt,
    busy: K.busy,
    choice: G.choice ? { opts: G.choice.opts, rects: G.choice.rects } : null,
    pick: G.pick,
    way: !!K.way,
    goal: K.goal ? K.goal.id : null,
    cleo: { x: v.x, z: v.z, sat: !!v.sat, pose: v.pose, tilt: v.tilt },
    jess: { x: j.x, z: j.z, sat: !!j.sat, pose: j.pose, tilt: j.tilt, moving: !!j.moving },
    said: (G.said.at(-1) || {}).text || '',
    hint: G.hint && G.hint.text,
    card: !!(G.wipe && G.wipe.stay),
    things: KT.map(t => ({ id: t.id, fresh: kFresh(t), at: thingScreen(t) }))
  };
}
// where a thing is on the screen, for a tap: the middle of what a tap finds (the sky: up by the moon)
function thingScreen(t) {
  if (!t.hit) return G.moonS ? [G.moonS[0], G.moonS[1]] : [W * 0.5, 60];
  const b = sBox(t.hit(), 60);
  return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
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

// from sitting: weight forward over the feet, a hand pushing on the grass, then up onto her feet (and a little bounce)
const PUSH = {
  cleo: { lean: 0.32, ht: 0.18, cr: 24, sit: 1, ff: 9, fb: -5, hFx: 16, hFy: -2, hBx: -6, hBy: -30 },
  jess: { lean: 0.3, ht: 0.14, cr: 27, sit: 1, fBx: 4, fFx: 10, fBy: 0, fFy: 0, hFx: 18, hFy: -40, hBx: 12, hBy: -2 }
};
function* getUp(a, name, hop) {
  nudge(a, PUSH[a.id], { k: 130, z: 0.6 });
  yield secs(0.32);
  kick(a, -0.06);
  yield secs(0.08);
  pose(a, name, { k: 150, z: 0.45 });
  jump(a, hop);
  yield secs(0.45);
}
