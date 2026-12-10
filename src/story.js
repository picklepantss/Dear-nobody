'use strict';
// the night with natalie, part one. cleo walks to jess's, jess comes out, they sit on the kerb with nothing to do, and the girl next door
// climbs out of her window. they follow her along the street, into the woods, up to the old observatory, and through her machine.
// out loud, everybody talks over their own heads (say). only the last page is written (T).
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  // written on the last page
  tbc: '(the end. for now.)',
  part1: '(part one.)'
};
const TC = {
  // out loud: [who, words]
  hiMr: ['cleo', 'hi mr. pickett.'],
  hiCleo: ['dad', 'hi, cleopatra.'],
  upstairs: ['dad', 'she said two minutes. an hour ago.'],
  jess: ['cleo', 'JESS!'],
  coming: ['jess', "i'm coming, i'm coming!"],
  // a poke: they notice
  vHm: ['cleo', 'hm?'],
  vWhat: ['cleo', 'what.'],
  jWhat: ['jess', 'what?'],
  jHey: ['jess', 'hey!'],
  dHm: ['dad', 'hm?'],
  dWho: ['dad', 'who goes there.'],
  // from here on not recorded: written lines
  // the kerb, natalie at the window, and following her
  whatDoing: ['jess', 'what are we doing.'],
  youWant: ['cleo', "i don't know. what do you want to do."],
  jDunno: ['jess', "i don't know."],
  whoThat: ['jess', "who's that."],
  inClass: ['cleo', "natalie. she's in our class."],
  sinceWhen: ['jess', 'since when.'],
  twoYears: ['cleo', 'two years.'],
  comeOn: ['jess', 'come on.'],
  notFollowing: ['cleo', 'we are not following her.'],
  jessC: ['cleo', 'jess.'],
  getAway: ['jess', "she's getting away."],
  whereGoing: ['jess', "where's she going."],
  dunno: ['cleo', "i don't know."],
  theWoods: ['cleo', "that's the woods."],
  soWhat: ['jess', 'so?'],
  soWoods: ['cleo', "so it's the woods."],
  // the observatory: the window, caught, inside, the ring, the other side
  natNo: ['nat', "no. no. don't do that."],
  sawThat: ['jess', 'did you see that.'],
  obYes: ['cleo', 'yes.'],
  sawThat2: ['jess', 'DID you SEE that.'],
  natSeven: ['nat', 'i said SEVEN.'],
  natThanks: ['nat', 'thank you.'],
  spying: ['nat', 'are you two seriously spying on me?'],
  obNo: ['jess', 'no.'],
  tellNo: ['nat', "you can't tell anyone."],
  whatIs: ['cleo', 'tell them what. what IS it.'],
  niceObs: ['jess', 'nice... observatory.'],
  wantSee: ['nat', 'do you want to see?'],
  dontTouch: ['nat', "don't touch anything."],
  thatsAny: ['nat', "that's anything."],
  promiseN: ['nat', 'promise.'],
  promiseC: ['cleo', 'promise.'],
  promiseJ: ['jess', '...promise.'],
  thatsOut: ['cleo', "that's outside."],
  notNow: ['nat', "that's outside. it's just not now."],
  notSupp: ['nat', "it's not supposed to do that."],
  goIn: ['jess', 'can we go in?'],
  noN: ['nat', 'no.'],
  twoMinN: ['nat', '...two minutes.'],
  whoa: ['jess', 'whoa.']
};
const FX = {
  thud: 'thud.',
  thump: 'thump',
  crash: 'bang!',
  fzzt: 'fzzt.',
  bzz: 'bzz.',
  pt: 'pt.',
  click: 'click.',
  tchoo: 'TCHOO.',
  tok: 'tok.',
  snap: 'snap.',
  crunch: 'crnch.',
  bip: 'bip.',
  bip2: 'bip. bip.',
  bonk: 'bonk.',
  dots: '...',
  skrrk: 'skrrk.'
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
const storyBusy = () => !!cur || Q.length > 0;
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
  for (const a of [G.cleo, G.jess, G.dad, G.nat]) {
    if (!a) continue;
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
function puff(x, n, z, y) {
  for (let i = 0; i < n; i++)
    G.dust.push({
      z: z || 0,
      y: y || 0,
      x: x + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 60,
      r: 2 + Math.random() * 2,
      t: RT,
      s: 300 + i
    });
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
function* opening() {
  const v = G.cleo;
  G.lock = true;
  G.worldOn = true;
  yield secs(0.5);
  v.born = true;
  v.p = 0;
  G.drawCleo = RT;
  Snd.sfx('draw');
  yield secs(2);
  v.gaze = { x: v.x + 40, y: -60, until: RT + 2 };
  pose(v, 'wave', { k: 110, z: 0.45 });
  v.face = 'smile';
  kick(v, 0.1);
  yield secs(1.3); // hello. that's all: the walk is quiet
  pose(v, 'pocket', { k: 90 });
  v.face = 'flat';
  G.lock = false;
  G.hint = { text: 'touch the street. she walks there.', after: RT + 0.6, done: () => v.x > CLEO0 + 50 };
  side(strollLooks);
}
// she doesn't just walk: she looks at things. a star, a window, the lamp
function* strollLooks() {
  const v = G.cleo;
  for (;;) {
    yield secs(2.6 + Math.random() * 2.4);
    if (!G || G.S.house || state !== 'play') return;
    if (!v.moving || v.gaze || storyBusy()) continue;
    const k = Math.random();
    v.gaze =
      k < 0.4
        ? { x: v.x + 90, y: -440, until: RT + 1.4 }
        : k < 0.7
          ? { x: v.x + 160, y: -200, z: Z.house, until: RT + 1.2 }
          : { x: v.x - 80, y: -70, until: RT + 0.9 };
  }
}
function* houseBeat() {
  const v = G.cleo;
  v.gaze = { x: X.house + 240, y: -250, z: Z.house, until: RT + 2 };
  v.face = 'smile';
  yield secs(1.6);
  v.face = 'flat';
} // jess's house, up ahead. a look is enough

// the garage: she says hello first. he answers without looking up from the bike
function* garageBeat() {
  const v = G.cleo,
    d = G.dad,
    S = G.S;
  S.house = true;
  G.view = VIEW.garage;
  yield until(() => !v.moving || v.x > X.gStop - 3);
  G.lock = true;
  G.target = null;
  v.f = 1; // round to the garage
  v.gaze = { who: d };
  pose(v, 'small', { k: 110 });
  yield secs(0.45); // a look up the drive first
  v.face = 'smile';
  pose(v, 'hi', { k: 150, z: 0.45 }); // a small wave, the hand by her face
  v.blush = true;
  yield say(v, 'hiMr');
  v.blush = false;
  v.face = 'flat';
  pose(v, 'small', { k: 90, z: 0.6 }); // the hand comes down. she waits for him
  yield held(0.3, 0.3);
  say(d, 'hiCleo'); // to the bike
  yield secs(0.5);
  nudge(v, { ht: 0.12 }, { k: 70, z: 0.6 }); // a little nod
  yield secs(0.3);
  nudge(v, { ht: 0.04 }, { k: 70, z: 0.6 });
  yield held(0.1, 0.7);
  pose(v, 'pocket', { k: 100 });
  say(d, 'upstairs');
  yield secs(1.6);
  nudge(v, { ht: -0.06, lean: -0.03 }, { k: 60, z: 0.7 }); // an hour. of course
  yield held(0.3, 0.3);
  v.face = 'grin';
  v.gaze = { x: HOUSE.bed[0] + HOUSE.bed[2] / 2, y: HOUSE.bed[1] + 30, z: Z.house, until: RT + 0.9 }; // a glance up at her window
  yield secs(0.6);
  // to the front of the house
  v.gaze = null;
  G.stopX = null;
  G.view = VIEW.house;
  G.target = X.yard;
  const t0 = RT;
  yield until(() => Math.abs(v.x - X.yard) < 3 || RT - t0 > 20);
  v.x = X.yard;
}
// she yells up. jess pops up at the window, and is gone
function* yellBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S,
    r = HOUSE.bed,
    wx = r[0] + r[2] / 2;
  G.target = null;
  v.f = 1;
  v.gaze = { x: wx, y: r[1] + 30, z: Z.house };
  pose(v, 'look', { k: 90 });
  yield secs(0.7);
  pose(v, 'inhale', { k: 140, z: 0.6 });
  yield secs(0.45); // the breath
  pose(v, 'cup', { k: 300, z: 0.4 });
  v.face = 'yell';
  kick(v, 0.14);
  Snd.sfx('swish');
  yield say(v, 'jess');
  pose(v, 'look', { k: 90 });
  v.face = 'flat';
  yield secs(0.8);
  // a moment. then her light, her window, her
  S.bedLit = 1.2;
  Snd.sfx('flick');
  yield secs(0.35);
  Object.assign(j, { inside: true, x: wx + 4, y: HOUSE.up + 80, z: Z.house, f: -1, p: 1, gaze: { who: v } });
  j.shoes = { B: { st: 'off' }, F: { st: 'off' } };
  pose(j, 'yell', { snap: true });
  j.face = 'wide';
  tween(S, 'sash', 1, 0.22, 'back');
  Snd.sfx('swish');
  yield secs(0.1);
  glide(j, wx + 2, 0.3, 'back', HOUSE.up + 16); // standing a little lower than the floor: she's tall now, and the window shows her from the waist
  yield secs(0.3);
  j.face = 'yell';
  nudge(j, { lean: 0.3, ht: 0.1 }, { k: 200, z: 0.4 });
  kick(j, 0.12);
  v.face = 'smile';
  yield say(j, 'coming', { at: [wx, r[1] - 6, Z.house] });
  // gone: up a little, and down out of sight
  j.face = 'wide';
  glide(j, wx + 2, 0.1, 'out', HOUSE.up + 11);
  yield secs(0.12);
  glide(j, wx + 14, 0.2, 'in', HOUSE.up + 100);
  v.face = 'flat';
  pose(v, 'toes', { k: 120, z: 0.5 }); // she waits: up on her toes...
  yield secs(0.22);
  pose(v, 'heels', { k: 120, z: 0.5 }); // ...and down
  Snd.sfx('thud');
  S.shake = RT;
  noise(FX.thud, wx + 40, r[1] - 16, { z: Z.house });
  kick(v, 0.15);
  v.face = 'wide';
  yield secs(0.3);
  v.face = 'flat'; // something, upstairs, fell over. probably her
}
// she runs through the house: past her window, down the stairs past the landing, past the front room. thump thump thump. then nothing
function* runBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } }; // both on, more or less
  pose(j, 'stand', { snap: true });
  j.face = 'grin';
  Object.assign(j, { inside: true, p: 1, x: 1540, y: HOUSE.up, z: Z.house, f: -1, moving: true, vx: -200, hop: 0, hv: 0, gl: null });
  const path = [
      [1540, HOUSE.up, 0],
      [1404, HOUSE.up, 0.4],
      [1336, HOUSE.dn, 1.15],
      [1182, HOUSE.dn, 1.4]
    ],
    t0 = RT;
  let steps = 0;
  yield until(() => {
    const t = RT - t0;
    let i = 0;
    while (i < path.length - 2 && t > path[i + 1][2]) i++;
    const A = path[i],
      B = path[i + 1],
      k = clamp((t - A[2]) / (B[2] - A[2]), 0, 1);
    j.x = lerp(A[0], B[0], k);
    j.y = lerp(A[1], B[1], k);
    j.vx = (B[0] - A[0]) / (B[2] - A[2]);
    v.gaze = spot(j, 0, -70);
    const jx = proj(j.x, 0, Z.house).x;
    if (Math.abs(jx - v.x) > 20) v.f = jx < v.x ? -1 : 1;
    nudge(v, { ht: clamp((j.y - 20) / 500, -0.3, 0) }, { k: 60 }); // she follows the noise with her whole head
    if (i === 1) {
      S.landLit = Math.min(1, (S.landLit || 0.3) + 0.1);
      const st = Math.floor(k * 6);
      if (st > steps - 1 && st < 6 && st >= steps) {
        steps = st + 1;
        Snd.sfx('thump');
        kick(v, 0.05);
        S.shake = RT;
        S.frameR = (S.frameR || 0) + 0.07 * (st % 2 ? -1 : 1.4);
        if (st % 2 === 0) noise(FX.thump, j.x + 40 - st * 4, j.y - 110, { sz: 0.7 + st * 0.06, z: Z.house });
      }
    } // the stairs. the picture on the landing doesn't like it
    if (i === 2 && !S.lampWob) {
      S.lampWob = RT;
      Snd.sfx('thump');
    }
    return t >= path[path.length - 1][2];
  });
  j.moving = false;
  j.vx = 0;
  j.inside = false;
  // nothing. a beat. she's right behind the door
  v.gaze = { x: X.door + 32, y: -100, z: Z.house };
  pose(v, 'toes', { k: 110, z: 0.5 });
  nudge(v, { lean: 0.07, ht: 0.02 }, { k: 110, z: 0.5 }); // up on her toes, leaning in to the door
  yield secs(0.3);
}
// one hop on her good foot: a crouch first (feet planted, nothing moves), then up, across and down. she only travels while she's in the air,
// so the foot she lands on stays where it lands. x, y, z: where the foot comes down (x on that plane). hv: how hard (in the air 2·hv/980 s)
function* hop1(a, x, y, z, hv, o) {
  o = o || {};
  pose(a, o.crouch || 'hopC', { k: 260, z: 0.5 });
  if (o.cr) nudge(a, o.cr, { k: 260, z: 0.5 });
  yield secs(o.wait == null ? 0.11 : o.wait);
  pose(a, o.air || 'hopAir', { k: 220, z: 0.45 });
  jump(a, hv);
  glide(a, x, (2 * hv) / 980, 'lin', y, z);
  yield until(() => a.hop <= 0 && a.hv <= 0 && !a.gl);
  pose(a, o.land || 'hopLand', { k: 300, z: 0.4 });
  if (o.down) nudge(a, o.down, { k: 300, z: 0.4 });
  Snd.sfx('step');
  puff(a.x, 2, a.z, a.y);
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
// the walk you do along a route (G.route): while you hold the walk (a finger, a key), she goes on along it; let go and she stops.
// a tap gives her a few steps. called from update instead of the walk along the street
function routeInput(dt, kd) {
  const R = G.route,
    v = G.cleo;
  if (G.lock || R.done) return false;
  if (G.target != null && !G.ptr && !kd) {
    G.rTap = RT + 0.7;
    G.target = null;
  }
  if (!G.ptr && !kd && !(RT < (G.rTap || 0))) return false;
  return routeStep(v, R, R.sp * dt);
}

// ---------- natalie: the girl at the window (scene 4), following her (5) ----------
// the porch roof under her window slopes from the wall (z 226, NAT.top - 16 high) down to its front edge (z 200, NAT.top)
const roofY = z => lerp(NAT.top, NAT.top - 16, clamp((z - 200) / 26, 0, 1));
const NWIN = () => ({ x: NAT.win[0] + NAT.win[2] / 2, y: NAT.win[1] + NAT.win[3] / 2, z: Z.house }); // her window, to look at
// natalie, and everything of hers, as it is at the start of the evening (newGame, skipTo)
function natReset() {
  const n = G.nat;
  if (!n) return;
  Object.assign(n, {
    born: false,
    act: null,
    clipR: null,
    pack: true,
    coil: 0,
    chalk: false,
    torch: null,
    gl: null,
    moving: false,
    gaze: null,
    hop: 0,
    hv: 0,
    f: 1,
    y: 0
  });
  Object.assign(G, {
    natPack: null,
    fol: false,
    duckPtr: null,
    duckKey: false,
    duckKz: false,
    lookBack: null,
    folTalk: false,
    folFrom: null,
    natStage: null
  });
  Object.assign(G, { endText: null, hid: false, sill: null, oball: null, xMax: null, upKz: false });
  Object.assign(G, { hide: null, caught: false, diveReq: false, lastCover: null, lbEnd: 0, pressT: 0, pressX: null }); // the following (sneakBeat)
  Object.assign(n, { qmS: 1, tellT: null });
  Object.assign(n, { coat: false, hairPencil: false, bisc: false, book: 0, bite: false, ballN: null, specs: false, specY: 0, glint: null, qm: null });
  Object.assign(n, { gog: null, sheet: false, coatHeld: false, sleeve: 1 });
  for (const a of [G.cleo, G.jess]) if (a) Object.assign(a, { sneak: false, hush: false });
  Object.assign(G.S, { natIn: false, obsDoor: 0, cut: 0, knife: 0, hoop: 0, past: 0, obsPow: 1 });
  Object.assign(G.S, { slotFlare: null, hoopOwn: 0, open: 0, hoopFlare: null, kids: [] });
  Object.assign(G.S, {
    then: 0,
    hum: 0,
    hole: 0,
    ringFlash: null,
    btn: null,
    compT: null,
    compOk: null,
    camA: null,
    camOn: false,
    tv: 0,
    tvT: 0,
    portal: 0,
    portalFl: false
  });
  G.S.natSash = 0;
}
// how she walks: head down, or the torch out in front of her once she has it out
const natGo = () => (G.nat.torch && G.nat.torch.held ? 'lamp' : 'go');
// natalie walks somewhere along a route at her quick pace, head down. she stops dead
function* natTo(pts, sp, ps) {
  const n = G.nat,
    pz = () => {
      n.sheet = false;
      pose(n, ps || natGo(), { k: 140 });
    };
  pz();
  if (!G.fol) {
    yield* walkRoute(n, pts, sp || 66);
    return;
  }
  // following: on a narrow screen she never gets further ahead of cleo than the camera can hold. she slows, and then waits for her
  // (never frozen: natIdle), and goes on when cleo comes (G.natHeldT: since when she has been waiting like this)
  const R = mkRoute(n, pts, sp || 66);
  let held = false;
  yield frames(dt => {
    const atStop = G.stopX != null && G.cleo.x >= G.stopX - 6, // she's as near as she's let go: then natalie never waits on her
      k = atStop ? 1 : clamp((folLead() - (n.x - G.cleo.x)) / 50, 0, 1);
    if (!held && k <= 0) {
      held = true;
      n.moving = false;
      n.vx = 0;
      G.natHeldT = RT;
      act(n, natIdle);
    } else if (held && k > 0.5) {
      held = false;
      G.natHeldT = null;
      act(n, null);
      pz();
    }
    if (held && (G.lock || G.said.length || G.folTalk)) G.natHeldT = RT; // while the story holds cleo, the waiting doesn't count
    if (held) return false;
    return !routeStep(n, R, (sp || 66) * Math.max(k, 0.4) * dt);
  });
  G.natHeldT = null;
  n.moving = false;
  n.vx = 0;
}
// following on a phone: the furthest the camera pulls back (FOL_Z), and so how far ahead of cleo natalie may get
const FOL_Z = 0.58,
  folLead = () => W / KB / FOL_Z - 146; // it frames jess too, half a step behind cleo
// natalie: never frozen while she waits. she hitches the pack, glances along the way ahead (not the big look), looks down at her boots.
// with the torch out it stays out in front of her
function* natIdle() {
  const n = G.nat;
  for (let i = 0; ; i++) {
    const lit = n.torch && n.torch.held;
    if (!lit && G.fol && i % 4 === 3) {
      // she checks a sheet of paper from her pocket: a look along it, a squint up the street, away again
      pose(n, 'sheet', { k: 150, z: 0.5 });
      n.sheet = true;
      n.gaze = spot(n, 14, -40);
      yield secs(1.3);
      n.gaze = { x: n.x + 200, y: -60, z: 40, until: RT + 0.6 };
      yield secs(0.6);
      n.sheet = false;
      pose(n, 'stand', { k: 110 });
      yield secs(0.4);
      continue;
    }
    if (i % 3 === 1) {
      if (lit) nudge(n, { pk: -4, ht: 0.1 }, { k: 170, z: 0.45 });
      else pose(n, 'hitch', { k: 170, z: 0.45 });
      kick(n, 0.06);
      yield secs(0.3);
      pose(n, lit ? 'lampS' : 'stand', { k: 110 });
    } else if (i % 3 === 2) {
      n.gaze = { x: n.x + n.f * 160, y: -50, z: n.z + 20, until: RT + 1.1 };
      nudge(n, { ht: -0.04 }, { k: 90 });
    } else nudge(n, { ht: 0.12, lean: 0.06 }, { k: 70 });
    yield secs(0.9 + (i % 4) * 0.35);
  }
}
// natalie out of her window, down the porch roof, onto the lawn, a look round the end of the hedge, and off along the pavement
function* natOut() {
  const n = G.nat,
    [wx, wy, ww, wh] = NAT.win,
    wc = wx + ww / 2;
  // at the window: she leans out over the sill, the pack in both hands, and lowers it onto the roof
  Object.assign(n, {
    born: true,
    p: 1,
    x: wc - 4,
    y: wy + wh + 46,
    z: Z.house - 0.4,
    f: 1,
    pack: false,
    gl: null,
    act: null,
    torch: null
  });
  n.clipR = [wx + 1, wy + 1, wx + ww - 1, wy + wh];
  n.face = 'flat';
  pose(n, 'stand', { snap: true });
  G.natPack = { x: wc + 6, y: wy + wh - 4, z: Z.house - 0.3, rot: 0 };
  yield secs(0.3);
  pose(n, 'lower', { k: 70, z: 0.7 });
  // the pack goes out and down, onto the roof, a little to one side
  {
    const P = G.natPack;
    tween(P, 'x', wc + 26, 1.0, 'io');
    tween(P, 'y', roofY(218), 1.0, 'io');
    tween(P, 'z', 218, 1.0, 'io');
    tween(P, 'rot', 0.12, 1.0, 'io');
  }
  yield secs(1.0);
  Snd.sfx('thud');
  pose(n, 'stand', { k: 90 });
  yield secs(0.35);
  // a leg over the sill, and out
  pose(n, 'out', { k: 120, z: 0.55 });
  yield secs(0.45);
  n.clipR = null;
  Object.assign(n, { x: wc + 4, z: 222, y: roofY(222) });
  pose(n, 'wind', { snap: false, k: 160 });
  kick(n, 0.08);
  G.natStage = 'out';
  yield secs(0.4);
  // the pack, on
  n.gaze = { x: G.natPack.x, y: G.natPack.y - 20, z: G.natPack.z };
  yield* walkRoute(n, [[wc + 16, roofY(219), 219]], 30);
  pose(n, 'crouch', { k: 150 });
  yield secs(0.35);
  G.natPack = null;
  n.pack = true;
  pose(n, 'hitch', { k: 180, z: 0.45 });
  kick(n, 0.1);
  yield secs(0.45);
  // sat down, and she edges down the roof on her hands to the front
  pose(n, 'slide', { k: 120, z: 0.6 });
  n.gaze = null;
  yield secs(0.4);
  for (let i = 0; i < 4; i++) {
    const z1 = lerp(219, 202, (i + 1) / 4);
    glide(n, n.x + 1.5, 0.28, 'io', roofY(z1) + 1, z1);
    nudge(n, { hFy: -2, lean: -0.18 }, { k: 200 });
    yield secs(0.3);
    nudge(n, { hFy: -6, lean: -0.1 }, { k: 160 });
    yield secs(0.12);
  }
  // round onto her front, and down over the edge, hanging by her hands
  pose(n, 'wind', { k: 120 });
  yield secs(0.3);
  n.f = -1;
  glide(n, n.x + 6, 0.55, 'io', NAT.top + 80, 199); // her hands on the edge: as far up as she reaches
  pose(n, 'hang', { k: 90, z: 0.6 });
  yield secs(0.6);
  // hanging there. a swing. the wind-up: she pulls up a little, and lets go
  for (let i = 0; i < 2; i++) {
    nudge(n, { lean: i ? -0.06 : 0.08 }, { k: 60, z: 0.5 });
    yield secs(0.35);
  }
  glide(n, n.x, 0.2, 'out', n.y - 5, 199);
  nudge(n, { lf: 8, lb: 6 }, { k: 160 });
  yield secs(0.25);
  // drop
  const h = -n.y;
  n.y = 0;
  n.hop = h;
  n.hv = 0;
  pose(n, 'stand', { k: 180 });
  yield until(() => n.hop <= 0);
  pose(n, 'land', { k: 260, z: 0.45 });
  Snd.sfx('thud');
  puff(proj(n.x, 0, n.z).x, 4, 0);
  G.natStage = 'down'; // on the lawn
  yield secs(0.5);
  pose(n, 'stand', { k: 110 });
  yield secs(0.25);
  // a look up the street, then across the lawn to the end of the hedge
  n.f = 1;
  pose(n, 'tell', { k: 120 });
  n.gaze = { x: n.x + 260, y: -60, z: 0, until: RT + 0.6 };
  yield secs(0.6);
  yield* natTo([[NAT.wag.x + 26, 0, 72]], 60, 'go');
  // down at the end of the hedge, she looks along the street both ways before she goes out onto it
  pose(n, 'crouch', { k: 150 });
  n.gaze = { x: n.x + 300, y: -40, z: 0 };
  G.natStage = 'tug'; // (the name is old: she's at the hedge)
  yield secs(0.7);
  n.f = -1;
  n.gaze = { x: n.x - 300, y: -40, z: 0 };
  nudge(n, { ht: 0.1 }, { k: 120 });
  yield secs(0.8);
  n.f = 1;
  n.gaze = null;
  // the glasses have slid down her nose: one finger, up they go
  n.specY = 1.8;
  pose(n, 'push', { k: 300, z: 0.42 });
  n.specs = true;
  yield secs(0.18);
  tween(n, 'specY', 0, 0.08, 'out');
  n.glint = RT;
  Snd.sfx('tick');
  yield secs(0.3);
  n.specs = false;
  pose(n, 'hitch', { k: 180, z: 0.45 });
  kick(n, 0.07);
  yield secs(0.35);
  pose(n, 'go', { k: 120 });
  G.natStage = 'street';
  const nz = NZ;
  yield* natTo(
    [
      [NAT.steps[0] + 14, 0, 62],
      [NAT.steps[0] + 16, 0, nz + 6],
      [NAT.steps[0] + 40, 0, nz],
      [NAT_GO, 0, nz]
    ],
    62,
    'go'
  );
  G.natStage = 'gone';
  act(n, natIdle);
}

// following her (sneakBeat): the walk is yours, and a press while she turns round sends them for cover. she stops and looks back four times
// G.fol: the following, while it lasts. G.hide: while they are behind something. G.lookBack: while natalie looks back (phase 'tell', then 'look')
const FOL = { near: 190, wait: 380, far: 480, look: 262 }; // look: she turns round only once you are this near, so you see her do it
function duckDown(id) {
  if (!G || !(G.fol || G.sill) || state !== 'play') return false; // following: a duck. at her window (G.sill): a look over the sill
  if (G.fol && !G.sill) {
    // following: a press while she's turning round sends them for cover (sneakBeat). any other press walks
    if (!G.lookBack || G.caught) return false;
    G.diveReq = true;
    return true;
  }
  G.duckPtr = id;
  return true;
}
function duckUp(id) {
  if (!G || G.duckPtr == null || G.duckPtr !== id) return false;
  G.duckPtr = null;
  return true;
}
// natalie looks back, a cartoon beat: she stops dead mid-step and her eyes slide round first (the tell: your moment to hide), then she whips
// round with a hop, squints, pushes her glasses up, peers one way and the other. a shrug of the pack, and on. if they're not behind something
// by the time she's round, she sees them (caughtOpen). k 2: a fake-out. she turns away, takes two steps, and spins straight back for one more look.
// G.lookBack holds all the way through, the fake-out too
function* natLook(k) {
  const n = G.nat,
    v = G.cleo,
    j = G.jess,
    pl = natGo;
  yield until(() => !G.folTalk && !G.caught);
  n.sheet = false;
  if (!G.hid && !G.hint) G.hint = { text: '(get behind something)', after: RT, done: () => G.hid };
  G.lookBack = { phase: 'tell', t0: RT };
  // the tell: stopped dead, a boot still up, and her eyes go round to the corner. the head hasn't moved yet
  // (long enough, with three quivering strokes off the back of her head, for a phone to see it coming)
  const tell = 0.9;
  pose(n, 'tell', { k: 300, z: 0.42 });
  nudge(n, { ht: -0.16, pk: 5 }, { k: 300, z: 0.42 }); // her shoulders come up
  kick(n, 0.06);
  n.face = 'sly';
  n.gaze = { x: n.x - 600, y: -60, z: 0 };
  n.tellT = RT;
  n.tellD = tell;
  yield secs(tell);
  // round she goes, with a hop
  G.lookBack.phase = 'look';
  Snd.sfx('swish');
  jump(n, 100);
  pose(n, 'whip', { k: 360, z: 0.32 });
  yield secs(0.07);
  n.f = -1;
  n.face = 'wide';
  n.gaze = { x: v.x, y: -50, z: 0 };
  side(function* () {
    yield until(() => n.hop <= 0);
    pose(n, 'look', { k: 260, z: 0.34 });
  });
  const hidden = () => !!(G.hide && G.hide.st === 'down');
  // round, and if they're not behind something by now, she sees them (caughtOpen)
  yield secs(0.3);
  if (!hidden()) {
    yield* caughtOpen();
    n.f = 1;
    n.gaze = null;
    pose(n, pl(), { k: 140 });
    G.lookBack = null;
    G.lbEnd = RT;
    yield secs(0.25);
    return;
  }
  // squint. the glasses have slid down her nose: one finger, push them back up. a glint
  n.face = 'squint';
  pose(n, 'peer', { k: 160, z: 0.5 });
  n.specY = 1.8;
  yield secs(0.28);
  pose(n, 'push', { k: 300, z: 0.42 });
  n.specs = true;
  yield secs(0.16);
  tween(n, 'specY', 0, 0.08, 'out');
  n.glint = RT;
  Snd.sfx('tick');
  yield secs(0.22);
  n.specs = false;
  // and peer: down toward the road, then over the lawns. a "?" over her head. her look goes right over them: they hold their breath
  n.qm = RT;
  n.qmEnd = null;
  pose(n, 'peer', { k: 120, z: 0.5 });
  nudge(n, { lean: 0.32, ht: 0.16 }, { k: 120, z: 0.5 }); // right in, low, along the pavement
  n.gaze = { x: v.x - 30, y: -30, z: -10 };
  if (hidden()) {
    v.face = 'puff';
    j.face = 'puff';
  }
  const pk = k === 2 ? 0.42 : 0.55; // the fake-out has a look of its own to come: keep the whole thing under five seconds
  yield secs(pk);
  nudge(n, { ht: -0.22, lean: 0.02, hFy: -50 }, { k: 130, z: 0.45 }); // and up, over the lawns
  n.gaze = { x: v.x + 40, y: -80, z: 40 };
  yield secs(pk);
  n.qmEnd = RT + 0.25;
  // nothing. a shrug of the pack, and back round
  pose(n, 'hitch', { k: 200, z: 0.42 });
  kick(n, 0.07);
  n.face = 'flat';
  n.gaze = null;
  yield secs(0.3);
  n.f = 1;
  pose(n, pl(), { k: 140 });
  if (k === 2) {
    // ...two steps on, as if that was that
    if (v.face === 'puff') v.face = 'wide';
    if (j.face === 'puff') j.face = 'tight';
    yield* walkRoute(n, [[n.x + 26, 0, 0]], 70);
    // and straight back round
    Snd.sfx('swish');
    jump(n, 110);
    pose(n, 'whip', { k: 400, z: 0.3 });
    yield secs(0.06);
    n.f = -1;
    n.face = 'wide';
    n.gaze = { x: v.x, y: -50, z: 0 };
    n.qm = RT;
    n.qmEnd = null;
    yield until(() => n.hop <= 0);
    pose(n, 'look', { k: 300, z: 0.3 });
    kick(n, -0.12);
    if (hidden()) v.face = 'puff';
    yield secs(0.35);
    n.face = 'squint';
    pose(n, 'peer', { k: 160, z: 0.5 });
    yield secs(0.45);
    n.qmEnd = RT + 0.2;
    n.face = 'flat';
    n.gaze = null;
    pose(n, 'hitch', { k: 200, z: 0.42 });
    yield secs(0.2);
    n.f = 1;
    pose(n, pl(), { k: 140 });
  }
  if (v.face === 'puff') v.face = 'wide';
  if (j.face === 'puff') j.face = 'flat';
  G.lookBack = null;
  G.lbEnd = RT;
  yield secs(0.25);
}
// she waits at a stop (never frozen) until they're near enough, and until nobody's talking
function* natWait(near) {
  const n = G.nat;
  act(n, natIdle);
  yield until(() => n.x - G.cleo.x < (near || FOL.wait) && !G.folTalk && !G.caught && !(G.hide && G.hide.st !== 'down'));
  act(n, null);
  n.sheet = false;
  pose(n, natGo(), { k: 120 });
  n.gaze = null;
}
// two whispered lines between the girls, in a plain stretch of the following (never during a look back: she waits for them, G.folTalk)
function* folWhisper(keys) {
  const v = G.cleo,
    j = G.jess;
  yield until(() => !G.lookBack && !G.caught);
  G.folTalk = true;
  for (let i = 0; i < keys.length; i++) {
    const [a, k, gap] = keys[i],
      b = a === v ? j : v;
    a.gaze = { who: b, until: RT + 1.2 };
    say(a, k, { small: true });
    yield cleared(gap);
  }
  G.folTalk = false;
}
// the torch: at the end of the pavement, where the street lights stop, she feels round in the pack's side pocket, brings out an ordinary
// hand torch, and clicks it on. it points ahead of her and a little down: what the girls follow from here on
function* natTorch() {
  const n = G.nat;
  n.moving = false;
  n.vx = 0;
  pose(n, 'tell', { k: 200, z: 0.45 });
  n.gaze = { x: n.x + 220, y: -40, z: 160, until: RT + 0.5 }; // the dark, ahead
  yield secs(0.45);
  pose(n, 'dig', { k: 150, z: 0.55 });
  n.gaze = null;
  yield secs(0.3);
  nudge(n, { hBx: -27, hBy: -33 }, { k: 220 });
  Snd.sfx('rustle');
  yield secs(0.22);
  nudge(n, { hBx: -23, hBy: -37 }, { k: 220 });
  yield secs(0.2);
  pose(n, 'swap', { k: 170, z: 0.5 });
  yield secs(0.18);
  n.torch = { on: 0, held: true, len: 190, sp: 0.24, ang: 0.32 };
  yield secs(0.2);
  pose(n, 'lampS', { k: 200, z: 0.45 });
  yield secs(0.22);
  n.torch.on = 1;
  Snd.sfx('flick');
  kick(n, 0.05);
  {
    const hq = n.hP && n.hP.F ? n.hP.F : headAt(n);
    noise(FX.click, hq.x + 10, hq.y - 10, { sz: 0.55 });
  }
  yield secs(0.35);
}
// natalie's way along the street: three looks back, spaced out along it, and between them she keeps going. past the last house (the quiet
// house is just a dark house), her torch out where the pavement stops, and into the trees
function* natAlong() {
  const n = G.nat,
    v = G.cleo,
    j = G.jess;
  if (G.folFrom !== 'end') yield* natStreet2(); // (skipTo('quiet') starts at the end of the street: G.folFrom)
  G.folFrom = null;
  // on, off the end of the pavement. the torch. into the trees
  G.natStage = 'past';
  yield* natTo([[X.edge - 24, 0, NZ]], 64);
  yield* natTorch();
  side(function* () {
    yield until(() => n.x > X.edge + 40);
    yield secs(0.3);
    yield* folWhisper([
      [v, 'theWoods', 0.3],
      [j, 'soWhat', 0.4],
      [v, 'soWoods', 0.5],
      [j, 'comeOn', 0.1]
    ]);
  });
  yield* natTo(
    [
      [X.edge + 30, 0, 50],
      [4440, 0, 190],
      [4520, 0, 300]
    ],
    60
  );
  yield* natWoods(); // and on, through the trees, up the hill
}
// ---------- jess's door, the kerb, natalie's window next door, and following her from cover to cover ----------
// where natalie stops after she's come out of her house, to wait for them (natIdle) till the following starts
const NAT_GO = 1980;
// out of the door: the same burst and skid as ever, both shoes on (more or less), down the two steps a hop each and down the path at a walk
function* doorOut() {
  const v = G.cleo,
    j = G.jess,
    d = G.dad,
    S = G.S;
  S.door = { a: 0 };
  tween(S.door, 'a', 1.45, 0.12, 'out');
  side(function* () {
    yield secs(0.12);
    tween(S.door, 'a', 1.05, 0.22, 'out');
    yield secs(0.22);
    tween(S.door, 'a', 1.25, 0.4, 'io');
  }); // it hits the wall and bounces
  const zh = Z.house,
    dc = X.door + HOUSE.door[2] / 2,
    yP = HOUSE.dn;
  Snd.sfx('door');
  S.shake = RT;
  noise(FX.crash, dc - 56, HOUSE.door[1] + 20, { sz: 1.1, z: zh });
  d.gaze = { x: dc, y: -100, z: zh, until: RT + 0.7 };
  Object.assign(j, { born: true, inside: false, x: dc, y: yP, z: zh - 3, f: 1, gaze: { who: v }, gl: null, hop: 0, hv: 0, moving: false, vx: 0 });
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  pose(j, 'burst', { snap: true });
  j.face = 'yell';
  jump(j, 200);
  glide(j, dc - 3, 0.41, 'lin', yP, Z.porch + 11);
  v.f = -1;
  pose(v, 'back', { k: 240, z: 0.4 });
  v.face = 'wide';
  jump(v, 160);
  kick(v, 0.2);
  glide(v, v.x + 9, 0.34, 'out');
  v.gaze = { who: j };
  yield until(() => j.hop <= 0 && j.hv <= 0 && !j.gl);
  pose(j, 'skid', { k: 300, z: 0.38 });
  glide(j, dc - 5, 0.24, 'out', yP, Z.porch + 7);
  j.face = 'wide';
  Snd.sfx('stamp');
  puff(j.x, 3, j.z, j.y);
  yield secs(0.4);
  pose(v, 'pocket', { k: 100 });
  v.face = 'flat';
  j.face = 'grin';
  // down the steps, one hop each, and down the path
  j.gaze = spot(j, 14, 16);
  yield* hop1(j, 1175, -12, 201, 118, { wait: 0.1 });
  yield* hop1(j, 1172, 0, 192, 112, { wait: 0.06 });
  G.view = VIEW.bye;
  pose(j, 'slouch', { k: 110 });
  j.gaze = { who: v };
  yield* walkRoute(
    j,
    [
      [1173, 0, 120],
      [1176, 0, 24],
      [1200, 0, 0]
    ],
    80
  );
  j.f = 1;
  pose(j, 'slouch', { k: 110 });
}
// the kerb: nothing to do. "what are we doing." they sit down on the kerb, a little along, by the next house
const KERB = { j: 1392, c: 1470, z: -24 }; // where each of them sits, on the front edge of the pavement
const KVIEW = { x0: 1352, x1: 1672, top: 300 }; // the two of them on the kerb, and natalie's house next door, her window and all
function* kerbBeat() {
  const v = G.cleo,
    j = G.jess;
  G.lock = true;
  G.target = null;
  v.f = -1;
  v.gaze = { who: j };
  j.gaze = { x: j.x + 200, y: -60, until: RT + 1.2 }; // up the street. nothing there
  yield secs(0.5);
  j.face = 'flat';
  nudge(j, { ht: 0.1 }, { k: 90 });
  say(j, 'whatDoing');
  yield cleared(0.5);
  v.face = 'flat';
  pose(v, 'small', { k: 110, z: 0.6 }); // a shrug
  nudge(v, { ht: 0.08 }, { k: 120, z: 0.5 });
  say(v, 'youWant');
  yield cleared(0.7);
  pose(v, 'pocket', { k: 90 });
  j.gaze = { x: j.x + 120, y: -300, until: RT + 1.4 };
  nudge(j, { ht: -0.12, lean: -0.04 }, { k: 70 });
  say(j, 'jDunno');
  yield cleared(0.6);
  // she wanders off along the kerb and flops down on it. cleo, after a moment, the same
  G.view = KVIEW;
  side(function* () {
    yield* walkRoute(j, [[KERB.j, 0, KERB.z]], 62);
    j.f = 1;
    j.gaze = { x: j.x + 200, y: -40 };
    pose(j, 'sitG', { k: 60, z: 0.7 });
    yield secs(0.5);
    Snd.sfx('thump');
    kick(j, -0.12);
  });
  yield secs(0.5);
  v.gaze = null;
  yield* walkRoute(v, [[KERB.c, 0, KERB.z]], 62);
  v.f = 1;
  pose(v, 'sitG', { k: 50, z: 0.75 });
  yield secs(0.5);
  kick(v, -0.1);
  // nothing. jess pulls at her shoelace. cleo looks up at the sky, and along the street
  v.gaze = { x: v.x + 30, y: -480, until: RT + 1.3 };
  j.gaze = spot(j, 22, 6);
  nudge(j, { lean: 0.3, ht: 0.25, hFx: 26, hFy: -14 }, { k: 90, z: 0.6 });
  yield secs(0.6);
  nudge(j, { hFx: 24, hFy: -10 }, { k: 200, z: 0.5 });
  yield secs(0.3);
  nudge(j, { hFx: 27, hFy: -14 }, { k: 200, z: 0.5 });
  yield secs(0.4);
  v.gaze = { x: v.x - 160, y: -50, until: RT + 0.8 };
  nudge(v, { ht: 0.06 }, { k: 70 });
  yield secs(0.7);
  pose(j, 'sitG', { k: 70, z: 0.7 });
  j.gaze = { x: j.x + 260, y: -60 };
  yield secs(0.3);
  run(winBeat, true);
}
// the window next door. skrrk. a girl from their class climbs out, and the two of them get down behind the bins
function* winBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  G.lock = true;
  G.view = KVIEW;
  G.natStage = 'window';
  const W0 = NWIN();
  // the sash goes up
  tween(S, 'natSash', 1, 0.8, 'io');
  Snd.sfx('creak');
  noise(FX.skrrk, W0.x + 34, W0.y - 34, { z: Z.house, sz: 0.8 });
  yield secs(0.35);
  j.gaze = Object.assign(NWIN(), { keep: true });
  j.face = 'wide';
  nudge(j, { lean: -0.1, ht: -0.2 }, { k: 160, z: 0.5 });
  yield secs(0.3);
  v.gaze = Object.assign(NWIN(), { keep: true });
  v.face = 'wide';
  nudge(v, { ht: -0.22 }, { k: 140, z: 0.5 });
  side(natOut);
  yield until(() => G.natStage === 'out');
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  yield secs(0.6);
  j.face = 'flat';
  say(j, 'whoThat');
  // she's down on the lawn: behind the bins, quick. jess first, a hand on cleo's sleeve
  yield until(() => G.natStage === 'down' || G.natStage === 'tug');
  yield cleared(0.1);
  const c = HIDES[0];
  pose(j, 'yank', { k: 260, z: 0.45 });
  j.face = 'tight';
  yield secs(0.15);
  side(() => getUp(j, 'creep', 50));
  yield* getUp(v, 'creep', 60);
  v.sneak = j.sneak = true;
  yield* tuckIn(c, true);
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  // she looks both ways from the end of her hedge, pushes her glasses up, and goes. they talk under their breath
  yield secs(0.3);
  v.hush = false;
  pose(v, 'peekUp', { k: 140, z: 0.5 });
  pose(j, 'peekJ', { k: 140, z: 0.5 });
  yield secs(0.3);
  say(v, 'inClass', { small: true });
  yield cleared(0.5);
  j.face = 'skept';
  say(j, 'sinceWhen', { small: true });
  yield cleared(0.6);
  v.gaze = { who: j, until: RT + 1 };
  say(v, 'twoYears', { small: true });
  yield cleared(0.2);
  j.face = 'flat';
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  yield until(() => G.natStage === 'gone' || n.x > NAT_GO - 200);
  yield secs(0.2);
  // up. jess: come on. and she's going, round in front of cleo along the kerb
  v.face = 'phew';
  pose(v, 'creep', { k: 120, z: 0.5 });
  pose(j, 'creep', { k: 120, z: 0.5 });
  G.hide = null;
  yield secs(0.4);
  j.face = 'smug';
  j.gaze = { who: v, until: RT + 0.8 };
  say(j, 'comeOn');
  yield held(0.3, 0.3);
  side(function* () {
    yield* walkRoute(
      j,
      [
        [v.x - 14, 0, -26],
        [v.x + 70, 0, -24]
      ],
      60
    );
    j.f = 1;
    j.gaze = { who: n, keep: true };
  });
  yield secs(0.3);
  v.gaze = { who: j };
  v.face = 'annoyed';
  say(v, 'notFollowing');
  yield cleared(0.3);
  v.face = 'flat';
  v.gaze = { who: j, until: RT + 1 };
  say(v, 'jessC');
  yield cleared(0.1);
  v.gaze = null;
  run(sneakBeat, true);
}
// cover: where cleo crouches against the left end of a thing (on the pavement's plane: the thing stands a little nearer than her), and jess
// (along a long thing, a car or the van, anywhere along it: she crouches where she is, behind it)
function tuckX(c, x) {
  const a = proj(c.x0, 0, c.z).x - 8,
    b = proj(c.x1, 0, c.z).x - 26;
  return x != null && x > a && x < b ? x : a;
}
const coverSpan = c => [proj(c.x0, 0, c.z).x, proj(c.x1, 0, c.z).x];
const JTUCK = 62; // jess, to her left: air between their heads
// the nearest cover whose spot is from back behind her to ahead in front, and never right up against natalie
function coverFor(x, back, ahead) {
  const n = G.nat;
  let best = null,
    bd = 1e9;
  for (const c of HIDES) {
    const tx = tuckX(c, x);
    if (tx < x - back || tx > x + ahead) continue;
    if (n.born && tx > n.x - 150) continue;
    const d = Math.abs(tx - x) + (tx > x ? 10 : 0); // behind her wins a tie: you don't sneak toward her to hide
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}
// somebody walks there, unless the girls are caught in the open (G.caught) part way: then they stop dead where they are
function* walkAb(a, pts, sp, keep) {
  const R = mkRoute(a, pts, sp);
  yield frames(dt => (G.caught && !keep ? true : !routeStep(a, R, sp * dt)));
  a.moving = false;
  a.vx = 0;
  return !G.caught || keep;
}
// in behind it: small quick steps to the spot (fast: she's turning round; scramble: caught, so a dive), then down. jess squeezes in to her left
function* tuckIn(c, fast, scramble) {
  const v = G.cleo,
    j = G.jess,
    h = (G.hide = { c, st: 'go', t0: RT, fast });
  G.lock = true;
  G.target = null;
  G.hid = true;
  const tx = c ? tuckX(c, v.x) : v.x,
    jx = tx - JTUCK,
    sp = scramble ? 240 : fast ? 175 : 85;
  if (scramble) v.sneak = j.sneak = false; // no tiptoeing now: run
  side(function* () {
    if (Math.abs(j.x - jx) > 3 || Math.abs(j.z - 4) > 2) {
      pose(j, scramble ? 'creep' : 'creep', { k: 220 });
      if (!(yield* walkAb(j, [[jx, 0, 4]], sp * 0.95, scramble))) return;
    }
    if (h !== G.hide) return;
    j.f = 1;
    if (scramble) jump(j, 70);
    pose(j, 'duckJ', { k: 240, z: 0.38 });
    kick(j, -0.12);
    j.face = 'tight';
  });
  if (Math.abs(tx - v.x) > 2) {
    pose(v, scramble ? 'dash' : 'creep', { k: 240 });
    if (!(yield* walkAb(v, [[tx, 0, 0]], sp, scramble))) return; // frozen part way: the gag has her
  }
  if (h !== G.hide) return;
  v.f = 1;
  if (scramble) jump(v, 80); // a dive
  pose(v, 'duck', { k: 300, z: 0.38 });
  kick(v, -0.16);
  puff(v.x + 8, 2, 0);
  v.face = 'wide';
  yield secs(scramble ? 0.2 : 0.1);
  if (scramble) v.sneak = j.sneak = true;
  h.st = 'down';
  h.t1 = RT;
  v.gaze = { who: G.nat, keep: true };
  j.gaze = { who: G.nat, keep: true };
}
// up again: eyes over the top first, then up onto their toes. the walk is yours
function* riseUp() {
  const v = G.cleo,
    j = G.jess,
    h = G.hide;
  h.st = 'up';
  v.hush = false;
  v.face = 'phew';
  pose(v, 'peekUp', { k: 160, z: 0.5 });
  yield secs(0.1);
  pose(j, 'peekJ', { k: 150, z: 0.5 });
  yield secs(0.2);
  pose(v, 'creep', { k: 140, z: 0.45 });
  pose(j, 'creep', { k: 130, z: 0.45 });
  v.gaze = j.gaze = null;
  v.face = 'flat';
  j.face = 'flat';
  G.lastCover = h.c;
  G.hide = null;
  G.lock = false;
  if (!G.ptr && !G.kd && G.pressX != null && (G.pressT || 0) > h.t1) G.target = G.pressX; // a tap: on to where you tapped
}
// caught in the open: she's round and they're not behind anything. nobody fails. they freeze mid-tiptoe, she stares, the "?" grows, she
// takes two steps back toward them, they bolt for the nearest cover behind them and drop. she squints a long while, and goes on
function* caughtOpen() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  G.caught = true;
  G.lock = true;
  G.target = null;
  yield secs(0.02); // whatever was walking them stops (walkAb)
  for (const a of [v, j]) {
    a.moving = false;
    a.vx = 0;
    a.face = 'wide';
    a.gaze = { who: n, keep: true };
  }
  pose(v, 'creep', { k: 420, z: 0.5 });
  nudge(v, { lf: 14, lean: 0.14, hFy: -70 }, { k: 420, z: 0.5 }); // a foot up, stuck there
  pose(j, 'creep', { k: 420, z: 0.5 });
  nudge(j, { fFy: -12, fFx: 16, lean: 0.2 }, { k: 420, z: 0.5 });
  kick(v, 0.08);
  kick(j, 0.08);
  // she stares. the "?" comes up, and grows
  n.face = 'squint';
  pose(n, 'peer', { k: 160, z: 0.5 });
  n.gaze = { x: v.x, y: -60, z: 0 };
  n.qm = RT;
  n.qmEnd = null;
  n.qmS = 1;
  tween(n, 'qmS', 1.8, 1.1, 'out');
  yield secs(1.1);
  // two steps toward them, leaning in
  pose(n, 'peer', { k: 120 });
  yield* walkRoute(n, [[n.x - 34, 0, n.z]], 30);
  n.f = -1;
  nudge(n, { lean: 0.34, ht: 0.12 }, { k: 140, z: 0.5 });
  n.gaze = { x: v.x, y: -50, z: 0 };
  yield secs(0.35);
  // and they bolt: back to the nearest thing behind them, and down
  v.face = 'panic';
  j.face = 'panic';
  const c = coverFor(v.x, 700, 0);
  Snd.sfx('swish');
  yield* tuckIn(c, true, true);
  v.face = 'puff';
  j.face = 'puff';
  // she squints. a long while. glasses
  n.face = 'squint';
  yield secs(0.7);
  n.specY = 1.8;
  pose(n, 'push', { k: 300, z: 0.42 });
  n.specs = true;
  yield secs(0.18);
  tween(n, 'specY', 0, 0.08, 'out');
  n.glint = RT;
  Snd.sfx('tick');
  yield secs(0.3);
  n.specs = false;
  pose(n, 'peer', { k: 140, z: 0.5 });
  nudge(n, { lean: 0.3, ht: -0.14, hFy: -50 }, { k: 120 });
  n.gaze = { x: v.x + 20, y: -90, z: 30 };
  yield secs(0.9);
  // nothing. a shrug of the pack
  n.qmEnd = RT + 0.25;
  tween(n, 'qmS', 1, 0.3, 'in');
  n.face = 'flat';
  pose(n, 'hitch', { k: 200, z: 0.42 });
  kick(n, 0.07);
  yield secs(0.3);
  G.caught = false;
}
// the following, from cover to cover. the walk is yours: any press or hold walks. she looks back now and then (natLook): get behind
// something. stopped beside a bit of cover, or when she stiffens for a look (the tell) with cover near, they tuck in behind it by
// themselves; a press (or Space, or down on the stick) while she stiffens sends them for cover further off. caught in the open: caughtOpen
function* sneakBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  Object.assign(G, { fol: true, view: null, lock: false, target: null, hide: null, caught: false, hid: false, diveReq: false, lastCover: null });
  G.lastCover = coverFor(v.x, 20, 40); // (just up from behind the bins: not straight back down behind them)
  j.follow = false;
  pose(v, 'creep', { k: 100 });
  pose(j, 'creep', { k: 100 });
  v.sneak = j.sneak = true;
  act(n, null);
  side(natAlong);
  let away = false,
    stillT = RT,
    kz0 = false,
    key0 = false;
  G.walkK = (a, dx) => (dx > 0 ? lerp(0.32, 0.8, clamp(((G.folNx || n.x) - FOL.near - a.x) / 110, 0, 1)) : 0.8) * sneakPace(a);
  yield frames(dt => {
    const nx = n.x;
    G.folNx = nx;
    if (n.born) G.stopX = Math.max(v.x, nx - FOL.near);
    if (n.x > X.edge) G.xMax = X.edge + 120;
    // the camera: jess at her left, natalie ahead, as far as both fit (natTo never lets natalie get further ahead than that)
    if (n.born) {
      const x0 = v.x - 82,
        span = clamp(n.x + 64 - x0, 260, W / KB / FOL_Z);
      G.folSpan = G.folSpan == null ? span : approach(G.folSpan, span, dt * 90);
      G.view = { x0: Math.round(x0), x1: Math.round(x0 + G.folSpan), top: 300 };
    }
    // asking to hide: a press while she turns round (duckDown), or Space / down on the stick (each time they go down)
    const kz = !!G.duckKz && !kz0,
      key = !!G.duckKey && !key0;
    kz0 = !!G.duckKz;
    key0 = !!G.duckKey;
    const ask = G.diveReq || kz || key,
      lb = G.lookBack,
      h = G.hide;
    G.diveReq = false;
    if (v.moving) stillT = RT;
    if (G.lastCover) {
      const [a, b] = coverSpan(G.lastCover);
      if (v.x < a - 70 || v.x > b + 40) G.lastCover = null;
    }
    if (!h && !G.caught && n.born && G.natStage !== 'woods') {
      let c = null,
        fast = false;
      if (lb) {
        if (lb.phase === 'tell' || ask) {
          c = coverFor(v.x, ask ? 260 : 90, ask ? 60 : 90);
          fast = true;
        }
      } else if (ask) c = coverFor(v.x, 140, 60);
      else if (!v.moving && RT - stillT > 0.3 && !G.ptr && !G.kd) {
        c = coverFor(v.x, 4, 40); // stopped just short of something: in behind it
        if (c && c === G.lastCover) c = null;
      }
      if (c) side(() => tuckIn(c, fast));
    }
    if (h && h.st === 'down' && !G.caught) {
      if (lb) {
        // she's looking: right down, hands over her mouth
        if (h.peek !== false) {
          h.peek = false;
          pose(v, 'duck', { k: 260, z: 0.4 });
          nudge(v, { cr: 27, lean: 0.36 }, { k: 260, z: 0.4 }); // right down: her head under the top of it
          pose(j, 'duckJ', { k: 240, z: 0.4 });
          nudge(j, { cr: 27, lean: 0.46 }, { k: 240, z: 0.4 });
        }
        v.hush = true;
      } else {
        if (!h.peek && RT - (G.lbEnd || 0) > 0.45 && RT - h.t1 > 0.35) {
          // she's turned away: a peek over the top. jess lower down, so their heads keep apart
          h.peek = true;
          v.hush = false;
          if (v.face === 'puff') v.face = 'wide';
          if (j.face === 'puff') j.face = 'tight';
          pose(v, 'peekUp', { k: 140, z: 0.5 });
          pose(j, 'peekJ', { k: 130, z: 0.5 });
        }
        if (G.kd || (G.ptr && G.ptr.mode === 'walk') || (G.pressT || 0) > h.t1 + 0.05) side(riseUp);
      }
    }
    // jess, when nobody's hiding: half a step behind cleo on her left (the house side), never across her. ahead of her (just after
    // "come on."), she waits for cleo to come past
    if (!G.hide && !G.lock && !G.caught) {
      const want = v.x - 64,
        dx = want - j.x,
        ahead = dx < -30,
        dz = (ahead ? -24 : 4) - j.z;
      if (!ahead && (Math.abs(dx) > (j.moving ? 3 : 16) || Math.abs(dz) > 2)) {
        const sp = Math.abs(dx) > 60 ? 120 : clamp(Math.abs(v.vx) + Math.abs(dx) * 0.8, 24, 90) * sneakPace(j);
        j.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
        j.z += Math.sign(dz) * Math.min(Math.abs(dz), 30 * dt);
        j.vx = Math.sign(dx) * sp;
        if (Math.abs(dx) > 2) j.f = Math.sign(dx);
        j.moving = true;
      } else {
        j.moving = false;
        j.vx = 0;
        j.f = 1;
      }
    }
    if (!G.hide && !G.caught && v.pose !== 'creep' && !G.lock) pose(v, 'creep', { k: 100 });
    if (!G.hide && !G.caught && j.pose !== 'creep' && !G.lock) pose(j, 'creep', { k: 100 });
    // hanging back: once, jess
    if (!away && n.born && (n.x - v.x > FOL.far || (G.natHeldT && RT - G.natHeldT > 2.5)) && !G.lock && !G.said.length) {
      away = true;
      say(j, 'getAway', { small: true });
    }
    return G.natStage === 'woods' && v.x > X.edge + 52 && !G.hide && !G.caught;
  });
  G.fol = false;
  v.sneak = j.sneak = false;
  v.hush = false;
  G.walkK = null;
  G.folNx = null;
  G.duckPtr = null;
  G.hint = null;
  run(woodsBeat, true);
}
// the street: from her house to the end of the pavement, four looks back, spaced so you get past two or three bits of
// cover between them. the second is the fake-out. she walks at NZ, behind the cover
function* natStreet2() {
  const v = G.cleo,
    j = G.jess;
  yield* natWait(FOL.look);
  yield* natTo([[2380, 0, NZ]], 64);
  yield* natWait(FOL.look);
  yield* natLook(1);
  side(function* () {
    yield secs(1.2);
    yield* folWhisper([
      [j, 'whereGoing', 0.35],
      [v, 'dunno', 0.2]
    ]);
  });
  yield* natTo([[3124, 0, NZ]], 64);
  yield* natWait(FOL.look);
  yield* natLook(2);
  yield* natTo([[3560, 0, NZ]], 64);
  yield* natWait(FOL.look);
  yield* natLook(3);
  yield* natTo([[4086, 0, NZ]], 64);
  yield* natWait(FOL.look);
  yield* natLook(4);
}

// from sitting: weight forward over the feet, a hand pushing on the grass, then up onto her feet (and a little bounce)
const PUSH = {
  cleo: { lean: 0.32, ht: 0.18, cr: 24, sit: 1, ff: 9, fb: -5, hFx: 16, hFy: -2, hBx: -6, hBy: -30 },
  jess: { lean: 0.3, ht: 0.14, cr: 27, sit: 1, fBx: 4, fFx: 10, fBy: 0, fFy: 0, hFx: 18, hFy: -40, hBx: 12, hBy: -2 } // the torch stays in her front hand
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
// ---------- the lights dip ----------
// every warm light on the street sags to about half for a moment and comes back (the same one value: G.pow, a dip)
const LAMPX = [X.lamp1, X.lamp2, 1630, 2250, 2490, 3620];
function dipLights(dur) {
  G.pow = { dip: true, t0: RT, dur: dur || 0.4, lvl: 0.5 };
  Snd.sfx('hum');
  const v = G.cleo,
    lx = LAMPX.reduce((b, x) => (Math.abs(x - v.x) < Math.abs(b - v.x) ? x : b), LAMPX[0]);
  noise(FX.bzz, lx + 24, -194, { z: Z.lamp, sz: 1 });
  return lx;
}

// place-bound beats: they start when cleo gets there. `stop` is where she stops on her own until the beat lets go
function mkTriggers() {
  // she starts a little way along (CLEO0): jess's house, then the two of them on the kerb with nothing to do (kerbBeat),
  // natalie's window next door (winBeat), and the following
  return [
    { x: X.lamp2 - 170, run: houseBeat },
    { x: X.gStop - 190, run: garageBeat, stop: X.gStop },
    { x: X.yard - 3, run: yellBeat },
    { x: X.yard - 3, run: runBeat },
    { x: X.yard - 3, run: doorOut },
    { x: X.yard - 3, run: kerbBeat }
  ];
}
function stepTriggers() {
  const vx = G.cleo.x;
  for (const t of G.triggers)
    if (!t.fired && vx >= t.x) {
      t.fired = true;
      if (t.stop != null) G.stopX = t.stop;
      if (t.side) side(t.run);
      else run(t.run); // side: alongside whatever beat is running, not queued after it
    }
}

// touching a person: they notice. it never takes the walk away from you
const POKE = { cleo: ['vHm', 'vWhat'], jess: ['jWhat', 'jHey'], dad: ['dHm', 'dWho'] };
function poke(a) {
  kick(a, 0.22);
  jump(a, 90);
  Snd.sfx('boing');
  if (VO_CH.some(c => VOICE[c]) || G.said.some(s => RT - s.t0 < s.dur) || storyBusy()) return;
  a.pk2 = (a.pk2 || 0) + 1;
  say(a, POKE[a.id][(a.pk2 - 1) % 2]);
}

// ---------- small things on the street: the crack she hops, the pebble she kicks ----------
function stepStreet(dt) {
  const v = G.cleo,
    b = G.peb;
  if (v.moving && v.vx > 0 && !G.S.hopped && v.x > X.crack - 20 && v.x < X.crack) {
    G.S.hopped = true;
    jump(v, 170);
    kick(v, 0.1);
  } // over the crack, never on it
  if (v.moving && v.vx > 0 && b.h <= 0 && Math.abs(b.vx) < 5 && b.x - v.x > 2 && b.x - v.x < 11) {
    b.vx = 150 + Math.random() * 30;
    b.vy = 70;
    Snd.sfx('tick');
    b.kicks = (b.kicks || 0) + 1;
    if (b.kicks === 1) {
      v.gaze = { x: b.x + 60, y: 0, until: RT + 1 };
      v.face = 'smile';
      side(function* () {
        yield secs(1.2);
        if (v.face === 'smug') v.face = 'flat';
      });
    }
  }
  b.x += b.vx * dt;
  b.vx *= Math.pow(0.25, dt);
  if (Math.abs(b.vx) < 3) b.vx = 0;
  b.r += (b.vx * dt) / 3;
  b.vy -= 500 * dt;
  b.h += b.vy * dt;
  if (b.h < 0) {
    b.h = 0;
    b.vy = b.vy < -50 ? -b.vy * 0.3 : 0;
  }
  if (b.x > X.garage - 70 && b.x < X.garage - 40) b.vx = Math.min(b.vx, 10); // it stops before the driveway
}

// ---------- beyond the trees, the observatory, the window, caught (rough: plain poses, written lines, no voices) ----------
// where they stand: under the window (cleo, jess), the door, inside (OBP)
const OBP = {
  cv: 5734, // cleo, out on the grass in front of the window (at OBP.z), its left end
  jv: 5678, // jess, beside her
  z: -36, // where they crouch: a few steps out from the wall, so the window is over their heads and they look in over its sill
  glass: [5770, 0, OB.z + 8], // natalie, her face right up at the glass, in the middle of a pane
  work: [5792, 0, 70], // natalie at her work: the middle of the window, near the glass, the ring behind her on the right
  comp: [5746, 0, 76], // at the computer: right of it, facing it
  ring: [5818, 0, 96], // up close to the ring, to put the ball in
  btn: [5780, 0, 80], // at the box, right of it (she faces left to it)
  door: [5978, 0, 64], // just inside the door
  cIn: [5920, 0, 64], // cleo, inside: near the front, left of the telly
  jIn: [5718, 0, 66], // jess, inside: just left of the box (of course)
  nIn: [5872, 0, 84] // natalie, inside: between her ring and her camera
};
const OVIEW = {
  win: { x0: 5640, x1: 5850, top: 190, zin: 1.25 }, // the window: the two of them under the sill on the left, her and her machine big in the glass
  obs: { x0: 5640, x1: 6060, top: 330 }, // arriving: the whole building, the door, the window
  room: { x0: 5700, x1: 6016, top: 214 }, // inside: the cutaway
  tv: { x0: 5850, x1: 6020, top: 120, zin: 1.9 }, // in close on the telly, cleo leaning in to it
  ring: { x0: 5730, x1: 5990, top: 220 }, // the ring open, and the three of them in front of it
  then: { x0: 5588, x1: 5884, top: 330 } // the other side: the hilltop, then. the observatory new, a car outside, the way back
};
// natalie through the trees: ahead along the path, weaving back between the trunks, her torch out in front of her. she keeps about this far
// ahead of cleo (she stops, never frozen, when she's further, and walks on when cleo comes). at the top she opens the door and goes in
function* natWoods() {
  const n = G.nat,
    v = G.cleo,
    P = [
      [4640, 0, 150],
      [4830, 0, 118],
      [5040, 0, 168],
      [5250, 0, 128],
      [5470, 0, 84],
      [5700, 0, 40],
      [5900, 0, 26],
      [OB.door[0] + 26, 0, 30]
    ];
  n.born = true;
  if (!n.torch || !n.torch.held) n.torch = { on: 1, held: true, len: 190, sp: 0.24, ang: 0.32 };
  G.natStage = 'woods';
  const R = mkRoute(n, P, 54);
  let wait = false;
  pose(n, 'lamp', { k: 120 });
  yield frames(dt => {
    const gap = n.x - v.x;
    G.stopX = Math.min(OBP.cv, Math.max(v.x, n.x - 190)); // following, not catching up: you can't walk into her (or past her) in the trees
    if (!wait && gap > 380 && R.s > 40 && R.s < R.len - 60) {
      wait = true;
      n.moving = false;
      act(n, natIdle);
    } else if (wait && gap < 320) {
      wait = false;
      act(n, null);
      pose(n, 'lamp', { k: 120 });
    }
    if (wait) return false;
    const sp = gap < 200 ? 66 : 54;
    return !routeStep(n, R, sp * dt);
  });
  n.moving = false;
  G.stopX = OBP.cv; // she's at the door: on to the window (woodsBeat's own stop)
  // the door: a crack of light, she's in, it shuts. the torch goes off as she goes in, and into her pocket
  pose(n, 'lampS', { k: 110 });
  yield secs(0.4);
  n.f = 1;
  pose(n, 'open', { k: 140 });
  Snd.sfx('creak');
  tween(G.S, 'obsDoor', 0.45, 0.5, 'out');
  yield secs(0.5);
  yield* walkRoute(n, [[OB.door[0] + 30, 0, 66]], 50);
  tween(G.S, 'obsDoor', 0, 0.4, 'in');
  yield secs(0.4);
  Snd.sfx('door');
  if (n.torch) n.torch.held = false;
  natInside();
}
// in her room: the pack off, the coat on, the pencil, the biscuits. at her machine
function natInside() {
  const n = G.nat;
  Object.assign(n, {
    born: true,
    x: OBP.work[0],
    y: 0,
    z: OBP.work[2],
    f: 1,
    pack: false,
    coat: true,
    hairPencil: true,
    bisc: true,
    book: 0,
    bite: false,
    ballN: null,
    gl: null,
    moving: false,
    gaze: null
  });
  if (n.torch) n.torch.on = 0;
  G.S.natIn = true;
  G.S.obsDoor = 0;
  G.natStage = 'in';
  pose(n, 'read', { snap: true });
  act(n, natRoom);
}
// what she does before anyone is watching: just in, her pack still on. her notebook, a look at the ring
function* natRoom() {
  const n = G.nat;
  Object.assign(n, { pack: true, coat: false, coatHeld: false, hairPencil: false, bisc: false, bite: false, gog: null, sheet: false, sleeve: 1 });
  if (n.torch) n.torch.on = 0;
  for (let i = 0; ; i++) {
    n.f = 1;
    n.book = 1;
    pose(n, 'read', { k: 110 });
    n.gaze = null;
    yield secs(1.8 + (i % 2) * 0.8);
    n.book = 0;
    pose(n, 'stand', { k: 110 });
    n.gaze = { x: OB.hoop.x, y: OB.hoop.y, z: OB.hoop.z, until: RT + 1.2 };
    yield secs(1.4);
  }
}
// after: coat on, goggles up, writing it down, a biscuit now and then. never still
function* natPotter() {
  const n = G.nat;
  for (let i = 0; ; i++) {
    n.book = 1;
    n.writing = RT;
    pose(n, 'read', { k: 110 });
    n.gaze = null;
    yield secs(1.4 + (i % 2) * 0.6);
    nudge(n, { ht: 0.42 }, { k: 160, z: 0.5 });
    yield secs(0.5);
    nudge(n, { ht: 0.3 }, { k: 120 });
    yield secs(0.8);
  }
}
// the run eases to a walk past the end of the pavement. the dark, the trees, jess close beside her. ahead, small, natalie's lamp
function* woodsBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  G.lock = false;
  G.stopL = OB.grass - 200;
  G.stopX = OBP.cv;
  G.xMax = OBP.cv + 4;
  if (G.natStage !== 'woods' && G.natStage !== 'in') side(natWoods);
  let jWait = j.x > v.x + 30,
    walked = 0;
  pose(j, jWait ? 'puff' : 'slouch', { k: 120 });
  if (jWait) j.f = -1;
  yield frames(dt => {
    // the run eases off over the grass, and stops being a run
    G.walkK = (a, dx) => (dx > 0 ? lerp(1.9, 1, clamp((a.x - 4150) / 200, 0, 1)) : 1);
    if (v.moving) {
      walked += dt;
      if (v.x < 4280) {
        if (v.pose !== 'dash') pose(v, 'dash', { k: 160, z: 0.55 });
      } else if (v.pose !== 'straps') pose(v, 'straps', { k: 70 }); // in the dark she holds on to her straps
      v.face = v.x < 4300 ? 'panic' : 'flat';
    } else if (v.pose === 'dash') pose(v, 'clutch', { k: 100, z: 0.6 });
    // jess: out of breath at the edge of the grass till she gets there, then beside her, closer than on the street
    if (jWait) {
      if (v.x > j.x - 80) {
        jWait = false;
        pose(j, 'slouch', { k: 90 });
      }
    } else {
      const want = v.x - 56, // half a step behind on her left, as all the way along the street: never across her
        dx = want - j.x,
        dz = 4 - j.z;
      if (Math.abs(dx) > (j.moving ? 3 : 14) || Math.abs(dz) > 2) {
        const sp = Math.abs(dx) > 60 ? 120 : Math.max(50, Math.abs(v.vx) + 8);
        j.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
        j.z += Math.sign(dz) * Math.min(Math.abs(dz), 40 * dt);
        j.vx = Math.sign(dx) * sp;
        if (Math.abs(dx) > 2) j.f = Math.sign(dx);
        j.moving = true;
      } else {
        j.moving = false;
        j.vx = 0;
        j.f = 1;
      }
      if (j.pose !== 'slouch' && j.pose !== 'creep') pose(j, 'slouch', { k: 90 });
    }
    // the camera: a little further out in the trees, so there's room ahead for her lamp; the whole building at the top
    if (v.x > 5420) G.view = OVIEW.obs;
    else if (v.x > 4240) G.view = { x0: Math.round(v.x - 70), x1: Math.round(v.x + 290), top: 360 };
    else G.view = null;
    return v.x >= OBP.cv - 3;
  });
  G.walkK = null;
  run(peekBeat, true);
}
// press and hold to look over the sill; let go to duck (G.sill). down: the press, Space/Enter, the stick or the keys up
const sillHeld = () => G.duckPtr != null || !!G.duckKey || !!G.upKz;
// the two of them at the sill: up when you hold, down when you let go. jess goes up and down a beat after you. when natalie glances
// at the window (G.sill.look) and you're up, jess pulls you down by your backpack and holds you there till she looks away
function* sillLoop() {
  const v = G.cleo,
    j = G.jess,
    S = G.sill;
  let ju = 0;
  yield frames(() => {
    if (G.sill !== S) return true;
    const want = S.pin ? false : S.force != null ? S.force : sillHeld();
    if (want && !S.up) {
      S.up = true;
      S.ever = true;
      S.upT = RT;
      pose(v, 'sill', { k: 70, z: 0.7 });
      v.face = 'flat';
      v.gaze = { who: G.nat, keep: true };
    } else if (!want && S.up) {
      S.up = false;
      pose(v, 'duck', { k: 170, z: 0.5 });
      v.gaze = null;
    }
    // jess: up after you, down after you. quicker to go down when she's looking
    const jw = S.jForce != null ? S.jForce : S.look ? false : S.up && RT - S.upT > 0.4;
    if (jw && !ju) {
      ju = 1;
      pose(j, 'sillJ', { k: 80, z: 0.7 });
      j.gaze = { who: G.nat, keep: true };
    } else if (!jw && ju && !S.yank) {
      ju = 0;
      pose(j, 'duckJ', { k: 180, z: 0.5 });
      j.gaze = { who: v, keep: true };
    }
    // she's looking, and you're up: jess pulls you down
    if (S.look && S.up && RT - S.lookT > 0.25 && !S.yank && S.force == null) {
      S.yank = true;
      side(function* () {
        pose(j, 'yank', { k: 260, z: 0.45 });
        j.gaze = { who: v, keep: true };
        yield secs(0.2);
        S.pin = true;
        pose(v, 'yanked', { k: 280, z: 0.4 });
        v.face = 'wide';
        kick(v, 0.1);
        yield secs(0.22);
        pose(v, 'duck', { k: 160, z: 0.5 });
        pose(j, 'duckJ', { k: 180, z: 0.5 });
        ju = 0;
        S.up = false;
        yield until(() => !S.look);
        yield secs(0.5);
        S.pin = false;
        S.yank = false;
        v.face = 'flat';
      });
    }
    return false;
  });
}
// natalie glances at the window: a tell (she stops, her head comes up), then round, a long look, then back to it
function* natGlance() {
  const n = G.nat,
    S = G.sill,
    f0 = n.f,
    was = n.pose;
  act(n, null);
  n.book = 0;
  pose(n, 'tell', { k: 90, z: 0.6 });
  n.face = 'sly';
  yield secs(0.6);
  n.f = -1;
  pose(n, 'peer', { k: 200, z: 0.5 });
  kick(n, 0.06);
  n.face = 'squint';
  n.gaze = { x: OB.win[0] + 30, y: -90, z: OB.z };
  S.look = true;
  S.lookT = RT;
  yield secs(1.1);
  n.gaze = { x: OB.win[0] + 80, y: -80, z: OB.z };
  yield secs(0.5);
  S.look = false;
  n.f = f0;
  n.face = 'flat';
  n.gaze = null;
  pose(n, was && POSES.nat[was] ? was : 'stand', { k: 110 });
  yield secs(0.4);
}
const ringG = () => ({ x: OB.hoop.x, y: OB.hoop.y, z: OB.hoop.z, keep: true }); // eyes on the ring
const compG = () => ({ x: OB.comp.x - 2, y: -66, z: OB.comp.z, keep: true }); // on the computer's screen
const tvG = () => ({ x: OB.tv.x - 4, y: -44, z: OB.tv.z, keep: true }); // on the telly
// scene 8. under the window. you look in; she works
function* peekBeat() {
  const v = G.cleo,
    j = G.jess;
  G.lock = true;
  G.target = null;
  G.view = OVIEW.win;
  G.stopX = OBP.cv;
  // down under the sill, both of them, jess beside her (round her on the kerb side if she has to pass)
  side(function* () {
    if (Math.abs(j.x - OBP.jv) > 3 || Math.abs(j.z - OBP.z) > 2) {
      pose(j, 'creep', { k: 110 });
      yield* walkRoute(
        j,
        j.x > v.x - 10
          ? [
              [v.x - 20, 0, OBP.z - 24],
              [OBP.jv, 0, OBP.z]
            ]
          : [[OBP.jv, 0, OBP.z]],
        70
      );
    }
    j.f = 1;
    pose(j, 'duckJ', { k: 150, z: 0.55 });
    j.gaze = { who: v, keep: true };
  });
  if (Math.abs(v.x - OBP.cv) > 3 || Math.abs(v.z - OBP.z) > 2) yield* walkRoute(v, [[OBP.cv, 0, OBP.z]], 50);
  v.f = 1;
  pose(v, 'duck', { k: 140, z: 0.55 });
  v.face = 'flat';
  if (G.natStage !== 'in') yield until(() => G.natStage === 'in');
  yield secs(0.8);
  G.sill = { up: false, ever: false };
  side(sillLoop);
  G.hint = { text: '(hold to look)', after: RT + 0.4, done: () => G.sill && G.sill.ever };
  const t0 = RT;
  yield until(() => (G.sill.ever && RT - G.sill.upT > 0.8) || RT - t0 > 4);
  yield* natWork();
  run(caughtBeat, true);
}
// her work, start to finish, while they watch: the pack off, the lab coat on (the sleeves over her hands, shoved up, down again, up),
// goggles on and up, a biscuit, a big sheet of sums, a row with her computer (and she wins), a glance at the window. then the ball:
// held up, put in the ring, the button: it hums, a flash, every light dips, the ball's gone. the two of them look at each other.
// nothing. then it drops out of the ring and bounces: old, grey, split. she writes it down, fast, delighted
function* natWork() {
  const n = G.nat,
    v = G.cleo,
    j = G.jess,
    S = G.S,
    L = G.sill;
  act(n, null);
  Object.assign(n, { x: OBP.work[0], z: OBP.work[2], f: 1, book: 0, gaze: null, face: 'flat' });
  pose(n, 'stand', { k: 120 });
  yield secs(0.4);
  // the pack: shrugged off, and down, thump
  pose(n, 'shrug', { k: 130, z: 0.5 });
  yield secs(0.45);
  nudge(n, { pk: 16, cr: 8 }, { k: 220, z: 0.4 });
  yield secs(0.2);
  n.pack = false;
  Snd.sfx('thump');
  noise(FX.thump, n.x - 20, -34, { z: n.z, sz: 0.7 });
  kick(n, 0.1);
  pose(n, 'stand', { k: 150, z: 0.5 });
  n.face = 'smile';
  yield secs(0.6);
  // the coat, off the back of the chair: held up, a flap, and on, with a spin
  n.f = -1;
  pose(n, 'put', { k: 140 });
  yield secs(0.4);
  n.coatHeld = true;
  Snd.sfx('rustle');
  n.f = 1;
  pose(n, 'coatUp', { k: 120, z: 0.5 });
  n.gaze = { x: n.x + 10, y: -110, z: n.z };
  yield secs(0.8);
  nudge(n, { hFy: -86, hBy: -84 }, { k: 260, z: 0.35 }); // a flap
  yield secs(0.18);
  nudge(n, { hFy: -98, hBy: -96 }, { k: 260, z: 0.35 });
  yield secs(0.4);
  pose(n, 'coatOn', { k: 200, z: 0.45 });
  Snd.sfx('swish');
  yield secs(0.14);
  n.f = -1;
  yield secs(0.12);
  n.f = 1;
  n.coatHeld = false;
  n.coat = true;
  n.sleeve = 0; // right down over her hands
  pose(n, 'stand', { k: 160, z: 0.45 });
  kick(n, 0.1);
  n.gaze = null;
  yield secs(0.5);
  // the sleeves: she looks at where her hands should be. shoves them up. they slide back down. a look. shoves them up again, hard
  n.face = 'flat';
  pose(n, 'shove', { k: 120 });
  n.gaze = { x: n.x + 8, y: -40, z: n.z };
  yield secs(0.6);
  pose(n, 'shove2', { k: 240, z: 0.45 });
  tween(n, 'sleeve', 1, 0.15, 'out');
  Snd.sfx('rustle');
  yield secs(0.3);
  pose(n, 'stand', { k: 120 });
  n.face = 'smile';
  yield secs(0.5);
  tween(n, 'sleeve', 0.05, 0.5, 'in');
  yield secs(0.6);
  n.face = 'annoyed';
  n.gaze = { x: n.x + 8, y: -40, z: n.z };
  yield secs(0.7);
  pose(n, 'shove', { k: 240, z: 0.45 });
  yield secs(0.16);
  pose(n, 'shove2', { k: 260, z: 0.4 });
  tween(n, 'sleeve', 1, 0.12, 'out');
  kick(n, 0.08);
  yield secs(0.3);
  n.face = 'smug';
  n.gaze = null;
  pose(n, 'stand', { k: 120 });
  yield secs(0.5);
  // goggles: on, over her glasses, snap. a look round through them. up on her forehead
  pose(n, 'gogDn', { k: 140, z: 0.55 });
  yield secs(0.35);
  n.gog = 'down';
  Snd.sfx('flick');
  noise(FX.snap, n.x + 14, -106, { z: n.z, sz: 0.7 });
  kick(n, 0.06);
  yield secs(0.25);
  pose(n, 'stand', { k: 120 });
  n.face = 'flat';
  n.gaze = { x: n.x + 60, y: -70, z: n.z };
  yield secs(0.5);
  n.gaze = { x: n.x - 60, y: -70, z: n.z };
  yield secs(0.5);
  pose(n, 'gogUp', { k: 150, z: 0.5 });
  yield secs(0.3);
  n.gog = 'up';
  n.gaze = null;
  pose(n, 'stand', { k: 120 });
  yield secs(0.4);
  // a biscuit, out of the coat pocket. then the sums: a big sheet, read with her mouth full
  n.bisc = true;
  pose(n, 'eat', { k: 150, z: 0.5 });
  n.bite = true;
  yield secs(0.5);
  nudge(n, { ht: 0.16 }, { k: 160 });
  noise(FX.crunch, n.x + 18, -96, { z: n.z, sz: 0.6 });
  yield secs(0.4);
  n.bite = false;
  n.bisc = false;
  n.sheet = true;
  Snd.sfx('page');
  pose(n, 'sheet', { k: 120 });
  yield secs(0.5);
  for (let i = 0; i < 2; i++) {
    nudge(n, { ht: 0.22 }, { k: 70 }); // reading along a line, chewing
    n.gaze = { x: n.x + 6, y: -58, z: n.z };
    yield secs(0.6);
    n.gaze = { x: n.x + 26, y: -54, z: n.z };
    yield secs(0.6);
  }
  n.face = 'squint';
  nudge(n, { ht: 0.36, lean: 0.12 }, { k: 90 });
  yield secs(0.7);
  n.face = 'smile';
  nudge(n, { ht: 0.1 }, { k: 200, z: 0.35 }); // a nod: yes
  yield secs(0.25);
  nudge(n, { ht: 0.3 }, { k: 200, z: 0.35 });
  yield secs(0.35);
  n.sheet = false;
  n.gaze = null;
  // the computer. she types; it argues; she argues back; she wins
  n.f = -1;
  pose(n, 'stand', { k: 120 });
  yield* walkRoute(n, [OBP.comp], 60);
  n.f = -1;
  n.face = 'flat';
  n.gaze = compG();
  pose(n, 'type', { k: 130 });
  for (let i = 0; i < 6; i++) {
    nudge(n, i % 2 ? { hFy: -48, hBy: -44 } : { hFy: -44, hBy: -48 }, { k: 300, z: 0.4 });
    Snd.sfx('tick');
    yield secs(0.13);
  }
  yield secs(0.3);
  S.compT = RT;
  Snd.sfx('squeak');
  noise(FX.bip, OB.comp.x, -98, { z: OB.comp.z, sz: 0.8 });
  kick(n, 0.06);
  n.face = 'wide';
  yield secs(0.6);
  pose(n, 'argue', { k: 200, z: 0.45 });
  n.face = 'annoyed';
  say(n, 'natNo');
  yield secs(0.3);
  for (let i = 0; i < 3; i++) {
    nudge(n, { hFy: -62 }, { k: 280, z: 0.4 });
    yield secs(0.16);
    nudge(n, { hFy: -68 }, { k: 280, z: 0.4 });
    yield secs(0.16);
  }
  yield cleared(0.1);
  pose(n, 'type', { k: 150 });
  n.face = 'flat';
  for (let i = 0; i < 4; i++) {
    nudge(n, i % 2 ? { hFy: -48, hBy: -44 } : { hFy: -44, hBy: -48 }, { k: 300, z: 0.4 });
    Snd.sfx('tick');
    yield secs(0.12);
  }
  yield secs(0.35);
  S.compT = RT;
  Snd.sfx('squeak');
  noise(FX.bip2, OB.comp.x, -98, { z: OB.comp.z, sz: 0.8 });
  yield secs(0.5);
  // she's had enough
  pose(n, 'fists', { k: 220, z: 0.4 });
  kick(n, 0.12);
  n.face = 'yell';
  say(n, 'natSeven');
  yield secs(0.7);
  pose(n, 'whack', { k: 200, z: 0.5 });
  yield secs(0.3);
  pose(n, 'whack2', { k: 380, z: 0.35 });
  yield secs(0.08);
  S.compT = RT;
  Snd.sfx('clunk');
  noise(FX.bonk, OB.comp.x - 10, -40, { z: OB.comp.z, sz: 0.8 });
  yield cleared(0.2);
  pose(n, 'stand', { k: 120 });
  n.face = 'flat';
  n.gaze = compG();
  yield secs(0.9);
  S.compOk = RT;
  Snd.sfx('tick');
  noise(FX.bip, OB.comp.x, -98, { z: OB.comp.z, sz: 0.55 }); // small, this time
  yield secs(0.6);
  nudge(n, { ht: 0.12 }, { k: 120 });
  n.face = 'smug';
  say(n, 'natThanks');
  yield cleared(0.2);
  // a little victory dance
  n.f = 1;
  n.gaze = null;
  n.face = 'happy';
  for (let i = 0; i < 4; i++) {
    pose(n, i % 2 ? 'wiggle2' : 'wiggle', { k: 260, z: 0.4 });
    yield secs(0.22);
  }
  pose(n, 'stand', { k: 120 });
  n.face = 'flat';
  yield secs(0.4);
  // a glance at the window
  yield* walkRoute(n, [OBP.work], 60);
  n.f = 1;
  yield* natGlance();
  // the two of them come up for this, whatever your hand is doing
  L.force = true;
  L.jForce = true;
  // goggles down. the ball, out of the coat pocket: held up to the light
  pose(n, 'gogDn', { k: 150, z: 0.55 });
  yield secs(0.3);
  n.gog = 'down';
  Snd.sfx('flick');
  pose(n, 'show', { k: 140, z: 0.5 });
  n.ballN = { old: false };
  Snd.sfx('rustle');
  n.gaze = { x: n.x + 14, y: -100, z: n.z };
  n.face = 'flat';
  yield secs(1.1);
  // into the ring: she sets it on the plinth, in the middle
  pose(n, 'stand', { k: 120 });
  yield* walkRoute(n, [OBP.ring], 50);
  n.f = 1;
  pose(n, 'put', { k: 140, z: 0.55 });
  n.gaze = { x: OB.hoop.x - 4, y: RING_BOT - 6, z: OB.hoop.z, keep: true };
  yield secs(0.5);
  n.ballN = null;
  G.oball = { st: 'in', x: OB.hoop.x - 4, y: RING_BOT - 5.4, rot: 0, old: false };
  Snd.sfx('tick');
  yield secs(0.4);
  pose(n, 'stand', { k: 120 });
  yield* walkRoute(n, [OBP.btn], 50);
  n.f = -1;
  // the button. a flourish: a hand right up, a moment, and down on it
  n.gaze = { x: OB.box.x, y: -78, z: OB.box.z, keep: true };
  pose(n, 'flour', { k: 120, z: 0.6 });
  yield secs(0.7);
  pose(n, 'press', { k: 360, z: 0.38 });
  yield secs(0.12);
  S.btn = RT;
  Snd.sfx('clunk');
  noise(FX.click, OB.box.x + 4, -96, { z: OB.box.z, sz: 0.6 });
  kick(n, 0.1);
  yield secs(0.3);
  // it hums, the bulbs come up round it, it shivers
  pose(n, 'stand', { k: 110 });
  n.gaze = ringG();
  Snd.sfx('hum');
  for (let i = 1; i <= 10; i++) {
    S.hoop = i / 10;
    if (i % 2) Snd.sfx('tick');
    yield secs(0.08);
  }
  tween(S, 'hum', 1, 1.2, 'in');
  v.gaze = j.gaze = Object.assign(ringG(), { keep: true });
  yield secs(1.4);
  // the flash. every light dips (the street's, far down the hill: the dips were this)
  S.ringFlash = RT;
  Snd.sfx('whoosh');
  dipLights(0.55);
  G.oball.st = 'gone';
  S.hum = 0;
  kick(n, 0.14);
  n.face = 'wide';
  pose(n, 'freeze', { k: 260, z: 0.4 });
  v.face = 'wide';
  j.face = 'wide';
  kick(v, 0.1);
  kick(j, 0.1);
  yield secs(0.9);
  // the bulbs back down. the ring empty
  for (let i = 9; i >= 0; i--) {
    S.hoop = i / 10;
    yield secs(0.05);
  }
  pose(n, 'stand', { k: 100 });
  // the two of them look at each other
  yield secs(0.5);
  v.gaze = { who: j, keep: true };
  yield secs(0.25);
  j.gaze = { who: v, keep: true };
  yield secs(1.3);
  v.gaze = j.gaze = Object.assign(ringG(), { keep: true });
  v.face = j.face = 'flat';
  // nothing. she waits too: a tap of her boot, her goggles up, a look at her watch-less wrist
  pose(n, 'peer', { k: 80 });
  n.gaze = ringG();
  yield secs(1.2);
  nudge(n, { lf: 4 }, { k: 220, z: 0.4 });
  yield secs(0.2);
  nudge(n, { lf: 0 }, { k: 220, z: 0.4 });
  yield secs(0.3);
  nudge(n, { lf: 4 }, { k: 220, z: 0.4 });
  yield secs(0.2);
  nudge(n, { lf: 0 }, { k: 220, z: 0.4 });
  yield secs(0.9);
  // and out it drops, out of nowhere in the middle of the ring, and bounces: grey, bald, split
  S.ringFlash = RT;
  Snd.sfx('clunk');
  const B = (G.oball = { st: 'out', x: OB.hoop.x - 2, y: OB.hoop.y, rot: 0, old: true, vy: -30, vx: -18 });
  kick(n, 0.14);
  n.face = 'wide';
  yield frames(dt => {
    B.vy += 520 * dt;
    B.x += B.vx * dt;
    B.y += B.vy * dt;
    B.rot += (B.vx / 5) * dt;
    const floor = RING_BOT - 5.4;
    if (B.y > floor) {
      B.y = floor;
      if (Math.abs(B.vy) > 50) {
        Snd.sfx('tick');
        noise(FX.tok, B.x, B.y - 10, { z: OB.hoop.z, sz: 0.5 });
      }
      B.vy = -Math.abs(B.vy) * 0.45;
      B.vx *= 0.75;
    }
    if (B.y >= floor - 0.5 && Math.abs(B.vy) < 20) {
      B.vx *= Math.pow(0.2, dt);
      return Math.abs(B.vx) < 2;
    }
    return false;
  });
  yield secs(0.4);
  // she has it: goggles up, it's turned over, and written down, fast
  pose(n, 'stand', { k: 120 });
  yield* walkRoute(n, [OBP.ring], 56);
  n.f = 1;
  pose(n, 'put', { k: 150, z: 0.55 });
  n.gaze = { x: B.x, y: B.y, z: OB.hoop.z };
  yield secs(0.45);
  G.oball = null;
  n.ballN = { old: true };
  n.gog = 'up';
  pose(n, 'show', { k: 120 });
  n.gaze = { x: n.x + 14, y: -100, z: n.z };
  yield secs(0.7);
  for (let i = 0; i < 2; i++) {
    nudge(n, { hFx: 10 }, { k: 220, z: 0.4 });
    yield secs(0.2);
    nudge(n, { hFx: 16 }, { k: 220, z: 0.4 });
    yield secs(0.25);
  }
  n.face = 'grin';
  kick(n, 0.08);
  yield secs(0.3);
  n.ballN = null;
  n.book = 1;
  n.writing = RT;
  pose(n, 'read', { k: 160 });
  for (let i = 0; i < 6; i++) {
    nudge(n, { hBx: 8 + (i % 2) * 5 }, { k: 320, z: 0.45 }); // scribbling
    yield secs(0.14);
  }
  // the two of them
  j.face = v.face = 'wide';
  j.gaze = { who: v, keep: true };
  say(j, 'sawThat');
  yield cleared(0.3);
  v.gaze = { who: n, keep: true };
  say(v, 'obYes');
  yield cleared(0.3);
  nudge(j, { cr: -3, lean: 0.12 }, { k: 160, z: 0.4 });
  kick(j, 0.12);
  say(j, 'sawThat2');
  yield cleared(0.4);
  j.gaze = { who: n, keep: true };
  j.face = v.face = 'flat';
}
// scene 9. jess sneezes. she freezes. down. nothing. up, slowly: her face at the glass. "are you two seriously spying on me?" then the
// door, and inside
function* caughtBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  G.lock = true;
  G.hint = null;
  if (!G.sill) {
    G.sill = { up: false, ever: true };
    side(sillLoop);
  }
  const L = G.sill;
  L.force = true;
  L.jForce = true;
  act(n, natPotter);
  yield secs(1.0);
  // the sneeze: it comes on twice, and goes
  j.face = 'strain';
  pose(j, 'ah', { k: 90, z: 0.6 });
  yield secs(0.55);
  pose(j, 'sillJ', { k: 140 });
  yield secs(0.35);
  pose(j, 'ah', { k: 70, z: 0.6 });
  nudge(j, { ht: -0.42, lean: -0.16 }, { k: 60 });
  v.gaze = { who: j, keep: true };
  v.face = 'wide';
  yield secs(0.8);
  pose(j, 'tchoo', { k: 320, z: 0.35 });
  kick(j, 0.25);
  Snd.sfx('thud');
  noise(FX.tchoo, j.x + 26, -104, { sz: 1.6 });
  yield secs(0.15);
  // in there she freezes. stiff, mid-scribble
  act(n, null);
  n.bite = false;
  pose(n, 'freeze', { k: 340, z: 0.6 });
  kick(n, 0.1);
  n.face = 'wide';
  n.gaze = null;
  yield secs(0.12);
  // down, both of them
  L.force = false;
  L.jForce = false;
  pose(v, 'duck', { k: 220, z: 0.45 });
  pose(j, 'duckJ', { k: 220, z: 0.45 });
  v.gaze = { who: j, keep: true };
  j.gaze = { who: v, keep: true };
  v.face = 'panic';
  j.face = 'wide';
  // nothing. for a long time. (she comes to the window)
  side(function* () {
    yield secs(0.9);
    n.book = 0;
    n.f = -1;
    pose(n, 'stand', { k: 120 });
    yield* walkRoute(n, [OBP.glass], 40);
    n.f = -1;
    pose(n, 'glass', { k: 110 });
    n.face = 'flat';
    n.gaze = { x: OBP.cv, y: -40, z: 0, keep: true };
  });
  yield secs(1.2);
  noise(FX.dots, (OBP.cv + OBP.jv) / 2, -96, { sz: 0.8 });
  yield secs(1.4);
  v.face = 'flat';
  j.face = 'flat';
  j.gaze = { x: OB.win[0] + 40, y: -40, z: OB.z };
  yield secs(0.8);
  noise(FX.dots, (OBP.cv + OBP.jv) / 2 + 6, -100, { sz: 0.8 });
  yield secs(1.2);
  // up, slowly
  L.force = true;
  L.jForce = true;
  pose(v, 'sill', { k: 16, z: 0.9 });
  pose(j, 'sillJ', { k: 14, z: 0.9 });
  v.gaze = { x: OB.win[0] + 60, y: -100, z: OB.z };
  j.gaze = v.gaze;
  yield secs(1.6);
  v.gaze = { who: n, keep: true };
  j.gaze = { who: n, keep: true };
  kick(v, 0.14);
  kick(j, 0.14);
  v.face = 'wide';
  j.face = 'wide';
  nudge(v, { lean: -0.06, ht: -0.08 }, { k: 200, z: 0.4 });
  yield secs(1.1);
  // the talk, through the glass
  n.face = 'squint';
  say(n, 'spying');
  yield cleared(0.3);
  // both at once
  j.face = 'smug';
  v.face = 'flat';
  say(j, 'obNo');
  say(v, 'obYes');
  yield cleared(0.3);
  j.gaze = { who: v, keep: true };
  v.gaze = { who: j, keep: true };
  yield secs(0.6);
  j.gaze = v.gaze = { who: n, keep: true };
  // furious
  pose(n, 'fists', { k: 220, z: 0.4 });
  kick(n, 0.1);
  n.face = 'annoyed';
  say(n, 'tellNo');
  yield cleared(0.4);
  // cleo can't help it
  v.face = 'wide';
  nudge(v, { lean: 0.12, ht: -0.12 }, { k: 160, z: 0.5 });
  kick(v, 0.06);
  say(v, 'whatIs');
  yield cleared(0.5);
  // jess: everything is perfectly normal
  pose(j, 'sillJ', { k: 60 });
  nudge(j, { lean: -0.1, ht: 0.12 }, { k: 60 });
  j.face = 'smug';
  j.gaze = { x: OB.x, y: -260, z: OB.z, keep: true }; // looks up at the dome, like she's admiring it
  yield secs(0.5);
  say(j, 'niceObs');
  yield cleared(0.9);
  // a look at jess. then, slowly, at her machine. then at them
  n.face = 'skept';
  n.gaze = { who: j, keep: true };
  yield secs(0.9);
  pose(n, 'glass', { k: 60 });
  n.face = 'flat';
  n.gaze = Object.assign(ringG(), { keep: true });
  nudge(n, { ht: 0.12 }, { k: 50 });
  yield secs(1.1);
  n.gaze = { who: v, keep: true };
  nudge(n, { ht: 0.0 }, { k: 50 });
  yield secs(0.6);
  say(n, 'wantSee');
  yield cleared(0.6);
  // the door. she goes to it; they get up and go round
  n.f = 1;
  pose(n, 'stand', { k: 120 });
  side(function* () {
    yield* walkRoute(
      n,
      [
        [OBP.door[0] - 30, 0, 80],
        [OBP.door[0], 0, OBP.door[2]]
      ],
      66
    );
    n.f = 1;
    pose(n, 'open', { k: 140 });
    Snd.sfx('creak');
    tween(S, 'obsDoor', 1, 0.9, 'out');
    yield secs(0.9);
    pose(n, 'stand', { k: 120 });
    yield* walkRoute(
      n,
      [
        [OBP.door[0] - 20, 0, 100],
        [OBP.nIn[0], 0, OBP.nIn[2]]
      ],
      50
    );
    n.f = -1;
    pose(n, 'stand', { k: 110 });
    n.gaze = { x: OBP.door[0], y: -60, z: OBP.door[2], keep: true };
  });
  G.sill = null;
  G.lock = true;
  pose(v, 'pocket', { k: 90 });
  pose(j, 'slouch', { k: 90 });
  v.face = j.face = 'flat';
  v.gaze = { who: n, keep: true };
  yield secs(1.4);
  // jess first, round in front of her; cleo after
  G.view = OVIEW.room;
  side(function* () {
    yield* walkRoute(j, [[OBP.cv + 10, 0, OBP.z - 10], [OBP.door[0] - 6, 0, 12], [OBP.door[0] - 6, 0, 56], [OBP.jIn[0] + 40, 0, 84], OBP.jIn], 62);
    j.f = 1;
    pose(j, 'slouch', { k: 90 });
  });
  yield secs(0.9);
  yield* walkRoute(
    v,
    [
      [OBP.door[0] - 40, 0, OBP.z + 10],
      [OBP.door[0] + 2, 0, 10],
      [OBP.door[0] + 2, 0, 56]
    ],
    58
  );
  tween(S, 'cut', 0.92, 2.2, 'io'); // the wall goes: the room seen from outside, like a stage
  yield* walkRoute(v, [OBP.cIn], 52);
  v.f = -1;
  pose(v, 'pocket', { k: 90 });
  yield until(() => !j.moving);
  run(insideBeat, true);
}
// inside. don't touch anything. jess, at once. promise. then she shows them: the ring on, a pinhole of light in its middle, her camera
// swung round to it, and on the telly: outside, the hilltop. but the trees are small, the dome's new, and there's a new car
function* insideBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  G.lock = true;
  G.view = OVIEW.room;
  v.gaze = Object.assign(ringG(), { keep: true });
  j.gaze = { x: OB.box.x, y: -76, z: OB.box.z, keep: true };
  v.face = 'wide';
  yield secs(0.9);
  n.f = -1;
  n.gaze = { who: j, keep: true };
  pose(n, 'scold2', { k: 140 });
  say(n, 'dontTouch');
  yield secs(0.4);
  // jess: at once. a finger, right out for the big red button
  j.f = 1;
  pose(j, 'poke', { k: 90, z: 0.6 });
  j.face = 'smug';
  yield cleared(0.1);
  n.face = 'annoyed';
  pose(n, 'scold', { k: 220, z: 0.4 });
  kick(n, 0.08);
  say(n, 'thatsAny');
  yield cleared(0.4);
  // promise
  pose(n, 'fists', { k: 160, z: 0.5 });
  n.gaze = { who: v, keep: true };
  say(n, 'promiseN');
  yield cleared(0.3);
  v.gaze = { who: n, keep: true };
  nudge(v, { ht: 0.1 }, { k: 200, z: 0.35 }); // a nod
  say(v, 'promiseC');
  yield cleared(0.3);
  n.gaze = { who: j, keep: true };
  yield secs(0.5);
  pose(j, 'slouch', { k: 30, z: 0.9 }); // the finger comes back. slowly
  j.gaze = { who: n, keep: true };
  yield secs(0.6);
  say(j, 'promiseJ');
  yield cleared(0.7);
  // the ring on: its bulbs round one by one, and a hum. in the middle of it, a pinhole of light, crackling
  n.face = 'flat';
  n.f = -1;
  pose(n, 'stand', { k: 120 });
  yield* walkRoute(n, [[OB.box.x + 22, 0, 96]], 56);
  n.f = -1;
  n.gaze = { x: OB.box.x, y: -78, z: OB.box.z, keep: true };
  pose(n, 'press', { k: 220, z: 0.5 });
  yield secs(0.2);
  S.btn = RT;
  Snd.sfx('clunk');
  yield secs(0.3);
  pose(n, 'stand', { k: 110 });
  n.gaze = ringG();
  v.gaze = j.gaze = Object.assign(ringG(), { keep: true });
  for (let i = 1; i <= 10; i++) {
    S.hoop = i / 10;
    if (i % 2) Snd.sfx('tick');
    yield secs(0.1);
  }
  Snd.sfx('hum');
  tween(S, 'hum', 0.5, 0.8, 'io');
  yield secs(0.6);
  S.past = 1;
  tween(S, 'hole', 0.12, 0.4, 'out');
  Snd.sfx('fzzt');
  yield secs(1.0);
  // the camera, swung round to point at it, and on
  yield* walkRoute(n, [[OB.cam.x + 22, 0, OB.cam.z - 6]], 56);
  n.f = -1;
  pose(n, 'cam', { k: 140 });
  n.gaze = { x: OB.cam.x, y: -64, z: OB.cam.z, keep: true };
  yield secs(0.4);
  tween(S, 'camA', 0, 0.6, 'io');
  Snd.sfx('squeak');
  yield secs(0.7);
  S.camOn = true;
  Snd.sfx('tick');
  noise(FX.click, OB.cam.x - 6, -82, { z: OB.cam.z, sz: 0.6 });
  yield secs(0.4);
  // and the telly: she nods them at it
  n.f = 1;
  pose(n, 'tada', { k: 160, z: 0.5 });
  n.gaze = tvG();
  S.tv = 1;
  S.tvT = RT;
  Snd.sfx('fzzt');
  v.gaze = tvG();
  yield secs(0.4);
  j.gaze = tvG();
  // natalie steps back out of the way; cleo goes up to it
  act(n, () => walkRoute(n, [[5874, 0, 84]], 46));
  yield secs(0.5);
  pose(v, 'stand', { k: 120 });
  yield* walkRoute(v, [[5934, 0, 70]], 40);
  n.f = 1;
  n.gaze = tvG();
  // cleo goes in close. slow
  G.view = OVIEW.tv;
  v.f = 1;
  pose(v, 'peer', { k: 14, z: 0.9 });
  v.face = 'wide';
  yield secs(2.8);
  say(v, 'thatsOut');
  yield cleared(0.7);
  n.gaze = { who: v, keep: true };
  pose(n, 'stand', { k: 110 });
  say(n, 'notNow');
  yield cleared(0.6);
  v.face = 'soft';
  nudge(v, { lean: 0.32 }, { k: 10, z: 0.9 }); // closer still
  yield secs(2.6);
  run(ringBeat, true);
}
// the opening grows. the hum comes up, the pinhole tears wider in jumps, and the picture is in the ring itself, life size, its edge
// crackling. natalie didn't expect that. "can we go in?" "no." ... "...two minutes." one at a time, they go through
function* ringBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  G.lock = true;
  // the hum, up. the telly breaks up into snow
  tween(S, 'hum', 1, 1.0, 'in');
  Snd.sfx('hum');
  S.tvT = RT + 99; // snow (it never gets back to the picture)
  yield secs(0.6);
  v.face = 'wide';
  v.gaze = Object.assign(ringG(), { keep: true });
  pose(v, 'pocket', { k: 120, z: 0.5 });
  kick(v, 0.1);
  G.view = OVIEW.ring;
  n.gaze = ringG();
  n.face = 'wide';
  j.gaze = Object.assign(ringG(), { keep: true });
  yield secs(0.5);
  for (const h of [0.3, 0.55, 1]) {
    tween(S, 'hole', h, 0.25, 'out');
    S.hoopFlare = RT;
    Snd.sfx('fzzt');
    noise(FX.fzzt, OB.hoop.x + 30, OB.hoop.y - 70, { z: OB.hoop.z, sz: 0.7 });
    kick(n, 0.05);
    yield secs(0.9);
  }
  tween(S, 'hum', 0.6, 1.2, 'io');
  S.open = 1; // the grass over there moves
  S.tv = 0;
  yield secs(1.0);
  // natalie: the notebook, the box, the ring
  n.book = 1;
  pose(n, 'read', { k: 200, z: 0.5 });
  n.gaze = null;
  yield secs(0.7);
  nudge(n, { ht: 0.5 }, { k: 200 });
  yield secs(0.4);
  n.book = 0;
  n.f = -1;
  n.gaze = { x: OB.box.x, y: -70, z: OB.box.z, keep: true };
  pose(n, 'stand', { k: 120 });
  yield secs(0.6);
  n.f = -1;
  n.gaze = ringG();
  say(n, 'notSupp');
  yield cleared(0.5);
  // jess
  j.face = 'grin';
  j.gaze = { who: n, keep: true };
  say(j, 'goIn');
  yield cleared(0.25);
  n.gaze = { who: j, keep: true };
  say(n, 'noN');
  yield cleared(0.3);
  // a beat. she looks at it. the grass over there moves
  n.gaze = ringG();
  n.face = 'flat';
  yield secs(1.6);
  say(n, 'twoMinN');
  yield cleared(0.4);
  // jess first. to the ring, a look back, and in
  pose(j, 'slouch', { k: 90 });
  yield* walkRoute(j, [[OB.hoop.x - 4, 0, OB.hoop.z - 18]], 48);
  j.f = 1;
  j.gaze = { who: v, keep: true };
  j.face = 'grin';
  yield secs(0.7);
  j.gaze = ringG();
  yield* crossIn(j);
  yield secs(1.0);
  // then you: walk cleo in
  v.face = 'flat';
  G.route = mkRoute(
    v,
    [
      [OB.hoop.x + 50, 0, OB.hoop.z - 30],
      [OB.hoop.x - 4, 0, OB.hoop.z - 18]
    ],
    40
  );
  G.lock = false;
  G.hint = { text: '(walk in)', after: RT + 4, done: () => G.route && (G.route.done || G.route.s > 10) };
  yield until(() => G.route.done);
  G.route = null;
  G.hint = null;
  G.lock = true;
  v.f = 1;
  v.gaze = ringG();
  yield secs(0.5);
  yield* crossIn(v);
  yield secs(0.8);
  // natalie: the notebook held to her chest, and after them
  n.book = 1;
  pose(n, 'read', { k: 110 });
  yield* walkRoute(n, [[OB.hoop.x - 4, 0, OB.hoop.z - 18]], 46);
  n.f = 1;
  yield secs(0.4);
  yield* crossIn(n);
  yield secs(0.6);
  run(thenBeat, true);
}
// into the ring: a breath at the edge of it, a step, and in. they go white in its light and are gone
function* crossIn(a) {
  const H = OB.hoop;
  a.f = 1;
  a.gaze = ringG();
  nudge(a, { lean: 0.12 }, { k: 90, z: 0.6 }); // leaning in to it first
  yield secs(0.5);
  Snd.sfx('swish');
  glide(a, H.x - 2, 0.55, 'in', a.y, H.z - 6);
  yield secs(0.25);
  G.S.hoopFlare = RT;
  Snd.sfx('whoosh');
  tween(a, 'p', 0, 0.3, 'in');
  yield secs(0.32);
  a.born = false;
  a.gl = null;
  a.moving = false;
  a.vx = 0;
  a.p = 1;
}
// the other side: the same hilltop, then. the observatory new and lit, saplings on stakes where the trees are, a car outside. they come
// out of the ring of light on the grass, and look. behind them the way back flickers and goes out. they turn. nothing there
function* thenBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  G.lock = true;
  G.curtain = { a: 0, text: null, t0: RT };
  tween(G.curtain, 'a', 1, 0.25, 'in');
  yield secs(0.5);
  // the other side
  Object.assign(S, {
    then: 1,
    cut: 0,
    obsDoor: 0,
    natIn: true,
    hoop: 0,
    hum: 0,
    hole: 0,
    past: 0,
    open: 0,
    tv: 0,
    camOn: false,
    portal: 1,
    portalFl: false
  });
  S.obsPow = 1;
  G.pow = null;
  G.view = OVIEW.then;
  camNow();
  const P = THEN;
  Object.assign(j, { born: true, p: 1, x: P.px + 70, y: 0, z: 8, f: 1, moving: false, gl: null });
  Object.assign(v, { born: false, x: P.px, y: 0, z: P.pz - 2, f: 1, p: 1 });
  Object.assign(n, { born: false, x: P.px, y: 0, z: P.pz, f: 1, p: 1, book: 1, ballN: null, gog: 'up', coat: true });
  G.cam = camX(G.zoom);
  pose(j, 'slouch', { snap: true });
  j.gaze = { x: OB.x, y: -280, z: OB.z, keep: true }; // looking up at the dome
  j.face = 'wide';
  tween(G.curtain, 'a', 0, 0.7, 'out');
  yield secs(0.8);
  // cleo, out of the light. a few steps, and she stops
  S.hoopFlare = RT;
  v.born = true;
  v.p = 0;
  tween(v, 'p', 1, 0.3, 'out');
  Snd.sfx('whoosh');
  pose(v, 'pocket', { k: 120 });
  yield* walkRoute(v, [[P.px + 130, 0, 0]], 46);
  v.f = 1;
  v.face = 'wide';
  v.gaze = { x: OB.x - 40, y: -300, z: OB.z, keep: true };
  yield secs(0.6);
  say(j, 'whoa');
  yield cleared(0.3);
  // natalie last, the notebook to her chest
  n.born = true;
  n.p = 0;
  tween(n, 'p', 1, 0.3, 'out');
  Snd.sfx('whoosh');
  pose(n, 'read', { k: 120 });
  side(function* () {
    yield* walkRoute(n, [[P.px + 190, 0, 14]], 44);
    n.f = 1;
    n.gaze = { x: THEN.car, y: -30, z: THEN.carZ, keep: true };
    n.writing = RT;
  });
  // they look about. the car. the dome, new. the saplings
  yield secs(0.8);
  v.gaze = { x: THEN.car, y: -30, z: THEN.carZ, keep: true };
  j.f = -1;
  j.gaze = { x: 5480, y: -60, z: 170, keep: true };
  yield secs(1.4);
  j.f = 1;
  j.gaze = { x: OB.x + 40, y: -200, z: OB.z, keep: true };
  v.gaze = { x: 5668, y: -60, z: 260, keep: true };
  yield secs(1.4);
  // behind them, the way back flickers
  S.portalFl = true;
  Snd.sfx('fzzt');
  noise(FX.fzzt, P.px - 20, P.py - 60, { z: P.pz, sz: 0.7 });
  yield secs(0.5);
  for (const a of [v, j, n]) {
    a.f = -1;
    a.gaze = { x: P.px, y: P.py, z: P.pz, keep: true };
    kick(a, 0.08);
  }
  v.face = j.face = n.face = 'wide';
  yield secs(0.9);
  // and goes: smaller, smaller, a spark, nothing
  tween(S, 'portal', 0.05, 0.6, 'in');
  Snd.sfx('fzzt');
  yield secs(0.6);
  S.portal = 0;
  S.portalFl = false;
  noise(FX.pt, P.px, P.py, { z: P.pz, sz: 0.6 });
  yield secs(1.0);
  // nothing there
  v.face = j.face = 'flat';
  n.face = 'flat';
  yield secs(1.4);
  j.gaze = { who: v, keep: true };
  yield secs(0.8);
  v.gaze = { who: n, keep: true };
  yield secs(1.0);
  n.gaze = { x: P.px, y: P.py, z: P.pz, keep: true };
  yield secs(1.4);
  G.endText = T.part1;
  G.endT = RT;
}

// for skipTo: 'trees' (just past the end of the pavement, the walk yours), 'obs' (coming up to the observatory, natalie inside),
// 'caught' (under the sill, her work done, just before the sneeze), 'inside' and 'ring' (skipIn)
function skipObs(w) {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  Object.assign(j, { born: true, inside: false, follow: false, hold: false, gl: null, y: 0, z: 0, f: 1, p: 1, moving: false });
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  act(j, null);
  Object.assign(S, { door: { a: 1.25 }, sash: 1, natSash: 1 });
  Object.assign(n, { born: true, p: 1, y: 0, z: 0, f: 1, pack: true, clipR: null, gl: null, moving: false, torch: { on: 1, len: 120, sp: 0.2 } });
  pose(n, 'go', { snap: true });
  G.view = null;
  G.target = null;
  if (w === 'trees') {
    // just off the end of the pavement, after her: jess beside, natalie ahead in the trees with her torch
    v.x = 4360;
    Object.assign(j, { x: 4404, z: -16, f: 1 });
    side(function* () {
      j.f = 1; // after woodsBeat has started (it takes a jess this far ahead for one waiting, facing back): she walks on with cleo
    });
    pose(j, 'slouch', { snap: true });
    pose(v, 'straps', { snap: true });
    Object.assign(n, { x: 4700, z: 150, torch: { on: 1, held: true, len: 190, sp: 0.24, ang: 0.32 } });
    pose(n, 'lamp', { snap: true });
    side(natWoods);
    G.natStage = 'woods';
    G.lock = false;
    run(woodsBeat);
    return;
  }
  // natalie in
  natInside();
  if (w === 'obs') {
    v.x = 5420;
    Object.assign(j, { x: 5462, z: -16 });
    pose(j, 'slouch', { snap: true });
    pose(v, 'straps', { snap: true });
    G.lock = false;
    run(woodsBeat);
    return;
  }
  // after her work: the coat on, goggles up, the pack off, writing it down
  act(n, null);
  Object.assign(n, { pack: false, coat: true, coatHeld: false, sleeve: 1, gog: 'up', hairPencil: false, bisc: false, bite: false, sheet: false });
  Object.assign(n, { x: OBP.ring[0], z: OBP.ring[2], f: 1, book: 1, ballN: null });
  pose(n, 'read', { snap: true });
  G.oball = null;
  if (w === 'inside' || w === 'ring') return skipIn(w);
  // caught: under the sill, the ball come back old and written down
  Object.assign(v, { x: OBP.cv, z: OBP.z });
  Object.assign(j, { x: OBP.jv, z: OBP.z });
  pose(v, 'duck', { snap: true });
  pose(j, 'duckJ', { snap: true });
  G.view = OVIEW.win;
  G.lock = true;
  G.stopX = OBP.cv;
  G.xMax = OBP.cv + 4;
  G.sill = { up: false, ever: true };
  side(sillLoop);
  run(caughtBeat);
}
// for skipTo: 'inside' (just let in, the wall cut away, before "don't touch anything."), 'ring' (the telly on, cleo leaning in to it,
// just before the ring opens wide)
function skipIn(w) {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  Object.assign(S, { obsDoor: 1, cut: 0.92 });
  Object.assign(v, { x: OBP.cIn[0], z: OBP.cIn[2], f: -1 });
  Object.assign(j, { x: OBP.jIn[0], z: OBP.jIn[2], f: 1 });
  Object.assign(n, { x: OBP.nIn[0], z: OBP.nIn[2], f: -1, book: 0 });
  pose(v, 'pocket', { snap: true });
  pose(j, 'slouch', { snap: true });
  pose(n, 'stand', { snap: true });
  G.lock = true;
  G.stopX = null;
  G.xMax = null;
  G.sill = null;
  if (w === 'inside') {
    G.view = OVIEW.room;
    run(insideBeat);
    return;
  }
  // ring: on, a pinhole in it, the camera on it, the telly showing then. cleo in close to it
  Object.assign(S, { hoop: 1, hum: 0.5, past: 1, hole: 0.12, camA: 0, camOn: true, tv: 1, tvT: RT - 5 });
  Object.assign(n, { x: OB.cam.x + 22, z: OB.cam.z - 6, f: 1 });
  v.f = 1;
  pose(v, 'peer', { snap: true });
  G.view = OVIEW.tv;
  run(ringBeat);
}
