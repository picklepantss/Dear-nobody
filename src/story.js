'use strict';
// the night with natalie, part one. cleo and jess on the kerb outside jess's with nothing to do, and the girl next door
// climbs out of her window. they follow her along the street, into the woods, up to the old observatory, and through her machine.
// out loud, everybody talks over their own heads (say). only the last page is written (T).
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  // written on the last page
  tbc: '(the end. for now.)',
  part1: '(part one.)',
  away: '(she got away.)' // following her: seen, or lost
};
const TC = {
  // out loud: [who, words]
  // a poke: they notice
  vHm: ['cleo', 'hm?'],
  vWhat: ['cleo', 'what.'],
  jWhat: ['jess', 'what?'],
  jHey: ['jess', 'hey!'],
  dHm: ['dad', 'hm?'],
  dWho: ['dad', 'who goes there.'],
  // from here on written lines (only "i don't know." is recorded)
  // the kerb, natalie at the window, and following her
  whatDoing: ['jess', 'what are we doing.'],
  whoThat: ['jess', "who's that."],
  inClass: ['cleo', "natalie. she's in our class."],
  sinceWhen: ['jess', 'since when.'],
  twoYears: ['cleo', 'two years.'],
  comeOn: ['jess', 'come on.'],
  notFollowing: ['cleo', 'we are not following her.'],
  jessC: ['cleo', 'jess.'],
  losing: ['jess', "we're losing her."],
  whoThere: ['nat', "WHO'S THERE."],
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
// the opening: the two of them already sat on the kerb outside jess's, nothing to do. her dad at his bike in the garage behind them
const KERB = { j: 1392, c: 1470, z: -24 }; // where each of them sits, on the front edge of the pavement
const KVIEW = { x0: 1352, x1: 1672, top: 300 }; // the two of them on the kerb, and natalie's house next door, her window and all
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
  run(winBeat, true);
}
// the window next door. skrrk. a girl from their class climbs out of it; jess hauls cleo down behind the bins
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
  yield secs(0.3);
  j.gaze = Object.assign(NWIN(), { keep: true });
  j.face = 'wide';
  nudge(j, { lean: -0.1, ht: -0.2 }, { k: 160, z: 0.5 });
  yield secs(0.25);
  v.gaze = Object.assign(NWIN(), { keep: true });
  v.face = 'wide';
  nudge(v, { ht: -0.22 }, { k: 140, z: 0.5 });
  side(natOut);
  yield until(() => G.natStage === 'out');
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  yield secs(0.4);
  j.face = 'flat';
  say(j, 'whoThat');
  yield secs(1.2);
  // somebody's coming out of a window: down behind the bins, quick. jess first, a hand on cleo's sleeve
  pose(j, 'yank', { k: 260, z: 0.45 });
  j.face = 'tight';
  yield secs(0.15);
  side(() => getUp(j, 'creep', 50));
  yield* getUp(v, 'creep', 60);
  v.sneak = j.sneak = true;
  yield* tuckIn(HIDES[0], true);
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  yield secs(0.2);
  v.hush = false;
  pose(v, 'peekUp', { k: 140, z: 0.5 });
  pose(j, 'peekJ', { k: 140, z: 0.5 });
  G.hide.peek = true;
  yield secs(0.2);
  say(v, 'inClass', { small: true });
  yield cleared(0.25);
  j.face = 'skept';
  say(j, 'sinceWhen', { small: true });
  yield cleared(0.3);
  v.gaze = { who: j, until: RT + 1 };
  say(v, 'twoYears', { small: true });
  yield cleared(0.1);
  j.face = 'flat';
  for (const a of [v, j]) a.gaze = { who: n, keep: true };
  yield until(() => G.natStage === 'street');
  // jess: come on. cleo: no. and the following is yours (sneakBeat): natalie sets off along the street
  j.face = 'smug';
  j.gaze = { who: v, until: RT + 0.8 };
  say(j, 'comeOn', { small: true });
  yield held(0.3, 0.3);
  v.gaze = { who: j };
  v.face = 'annoyed';
  say(v, 'notFollowing', { small: true });
  yield cleared(0.1);
  v.face = 'flat';
  v.gaze = null;
  run(sneakBeat, true);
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

// ---------- natalie: the girl at the window, and following her ----------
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
  Object.assign(G, { natPack: null, fol: false, duckPtr: null, duckKey: false, natStage: null });
  Object.assign(G, { endText: null, sill: null, oball: null, xMax: null, upKz: false });
  // the following (sneakBeat)
  Object.assign(G, { hide: null, hid: false, lookBack: null, lbEnd: 0, pressT: 0, pressX: null, pressZ: null, hideReq: null, stealth: false });
  Object.assign(G, { sus: 0, cp: 0, fails: 0, failing: null, wipe: null, car: null, hurry: false, tz: null, trail: [], jessBusy: false, taught: {} });
  streetReset(true);
  n.tellT = null;
  Object.assign(n, { coat: false, bisc: false, book: 0, bite: false, ballN: null, specs: false, specY: 0, glint: null });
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
  // following (off the end of the street): she never gets further ahead of cleo than the camera can hold. she slows, and then waits for
  // her (never frozen: natIdle), and goes on when cleo comes
  const R = mkRoute(n, pts, sp || 66);
  let held = false;
  yield frames(dt => {
    const atStop = G.stopX != null && G.cleo.x >= G.stopX - 6, // she's as near as she's let go: then natalie never waits on her
      k = atStop ? 1 : clamp((folLead() - (n.x - G.cleo.x)) / 50, 0, 1);
    if (!held && k <= 0) {
      held = true;
      n.moving = false;
      n.vx = 0;
      act(n, natIdle);
    } else if (held && k > 0.5) {
      held = false;
      act(n, null);
      pz();
    }
    if (held) return false;
    return !routeStep(n, R, (sp || 66) * Math.max(k, 0.4) * dt);
  });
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
// natalie out of her window, down the porch roof, onto the lawn, a look round the end of the hedge, and out onto the pavement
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
    tween(P, 'x', wc + 26, 0.75, 'io');
    tween(P, 'y', roofY(218), 0.75, 'io');
    tween(P, 'z', 218, 0.75, 'io');
    tween(P, 'rot', 0.12, 0.75, 'io');
  }
  yield secs(0.75);
  Snd.sfx('thud');
  pose(n, 'stand', { k: 90 });
  yield secs(0.25);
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
  for (let i = 0; i < 3; i++) {
    const z1 = lerp(219, 202, (i + 1) / 3);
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
  nudge(n, { lean: 0.08 }, { k: 60, z: 0.5 });
  yield secs(0.35);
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
  yield* walkRoute(n, [[NAT.gap.x + 26, 0, 72]], 60);
  // down at the end of the hedge, she looks along the street both ways before she goes out onto it
  pose(n, 'crouch', { k: 150 });
  n.gaze = { x: n.x + 300, y: -40, z: 0 };
  G.natStage = 'hedge';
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
  yield* walkRoute(
    n,
    [
      [NAT.steps[0] + 14, 0, 62],
      [NAT.steps[0] + 16, 0, NZ + 6],
      [NAT.steps[0] + 40, 0, NZ]
    ],
    62
  );
  // out on the pavement, and off along it (natStreet: the following, once it is yours)
  G.natStage = 'street';
  act(n, natStreet);
}

// ---------- following her (sneakBeat): a small stealth game along the street ----------
// natalie walks on along the pavement (natStreet). she looks back now and then: on a timer, when she suspects (G.sus), and at once when
// she hears something. a "?" over her head fills as she suspects (G.sus, 0..1: drawn by drawSus in main.js). full: she has seen them.
// you walk cleo on tiptoe (quiet) or hurry (G.hurry: quick, and she hears it near her). tap something at the kerb (or Space, or down on
// the stick) and the two of them run to it and get down behind it (tuckIn); any move brings them out (riseUp). nothing hides them for you.
// fall too far behind and she is gone. seen, or gone: a wipe back to the last checkpoint (CHECK), a third of the way suspicious
const STL = {
  tip: 58, // tiptoe, units a second (sneakPace makes it slow, slow, quick)
  hurry: 128, // hurrying
  hurryD: 210, // a finger (or a tap) this far ahead of her: hurry
  nsp: 47, // natalie's walk
  near: 150, // closer than this, out in the open: she feels it
  hearHurry: 320, // she hears hurrying feet this close
  hearPatch: 650, // and leaves, gravel, a can from this far
  lose: 460, // further behind than this: losing her
  loseT: 3, // ...for this long: jess says so
  lostT: 8.5, // ...and this long: she's gone
  ahead: 220, // at a checkpoint, she's this far ahead of cleo
  firstLook: 2060, // her first look back, as she gets here: close to the start, a bit of cover just there
  end: X.edge - 24 // where the pavement ends: the torch, the trees
};
// the checkpoints: behind cover ci (HIDES), natalie STL.ahead along. reached once cleo is at that cover
const CHECK = [{ ci: 0 }, { ci: 3 }, { ci: 6 }, { ci: 7 }];
// how fast she sees them, out in the open while she looks back, by how far off they are
const seenRate = d => clamp(lerp(1.5, 0.4, (d - 150) / 350), 0.4, 1.5);
// cover: where cleo crouches against the left end of a thing (on the pavement's plane: the thing stands a little nearer than her), and jess
// (along a long thing, a car or the van, anywhere along it: she crouches where she is, behind it)
function tuckX(c, x) {
  const a = proj(c.x0, 0, c.z).x - 8,
    b = proj(c.x1, 0, c.z).x - 26;
  if (x == null || b - a < 100 || x < a) return a;
  return Math.min(x, b); // along a long thing: where she is, or its right end if she has just passed it
}
const coverSpan = c => [proj(c.x0, 0, c.z).x, proj(c.x1, 0, c.z).x];
const JTUCK = 62; // jess, to her left: air between their heads
// the nearest cover whose spot is from back behind her to ahead in front, and never right up against natalie
function coverFor(x, back, ahead) {
  let best = null,
    bd = 1e9;
  for (const c of HIDES) {
    if (!coverOk(c)) continue;
    const tx = tuckX(c, x);
    if (tx < x - back || tx > x + ahead) continue;
    const d = Math.abs(tx - x) + (tx > x ? 10 : 0); // behind her wins a tie: you don't sneak toward her to hide
    if (d < bd) {
      bd = d;
      best = c;
    }
  }
  return best;
}
const coverOk = c => !G.nat.born || tuckX(c) < G.nat.x - 120; // not right under her nose
// a tap on a bit of cover (main.js): the thing under the finger, if any. x, y on the pavement's plane
function coverAt(x, y) {
  for (const c of HIDES) {
    const [a, b] = coverSpan(c),
      q = proj(c.x0, 0, c.z),
      h = (c.kind === 'trunk' ? 140 : c.kind === 'van' ? 110 : 96) * q.s;
    if (x > a - 14 && x < b + 14 && y < q.y + 14 && y > q.y - h) return c;
  }
  return null;
}
// somebody walks there, unless the hiding changes part way (a move, a fail)
function* walkAb(a, pts, sp, h) {
  const R = mkRoute(a, pts, sp);
  yield frames(dt => (h && h !== G.hide) || G.failing || !routeStep(a, R, sp * dt));
  a.moving = false;
  a.vx = 0;
  return !(h && h !== G.hide) && !G.failing;
}
// in behind it: tiptoe over to it, the last few steps quick, then down (fast: all of it quick). jess squeezes in to her left
function* tuckIn(c, fast) {
  const v = G.cleo,
    j = G.jess,
    h = (G.hide = { c, st: 'go', t0: RT });
  G.target = null;
  G.tz = null;
  G.hid = true;
  const tx = tuckX(c, v.x),
    jx = tx - JTUCK,
    far = Math.abs(tx - v.x);
  side(function* () {
    if (Math.abs(j.x - jx) > 3 || Math.abs(j.z - 4) > 2) {
      j.sneak = true;
      pose(j, 'creep', { k: 220 });
      if (!(yield* walkAb(j, [[jx, 0, 4]], Math.max(fast ? 175 : 90, Math.abs(j.x - jx) / Math.max(0.5, far / 150)), h))) return;
    }
    if (h !== G.hide) return;
    j.f = 1;
    pose(j, 'duckJ', { k: 240, z: 0.38 });
    kick(j, -0.12);
    j.face = 'tight';
  });
  v.sneak = true;
  if (Math.abs(v.z) > 1) {
    pose(v, 'creep', { k: 240 });
    if (!(yield* walkAb(v, [[v.x + Math.sign(tx - v.x) * Math.min(far, Math.abs(v.z)), 0, 0]], 70, h))) return;
  } // off the grass first
  if (Math.abs(tx - v.x) > 100 && !fast && !G.lookBack && !G.car) {
    pose(v, 'creep', { k: 240 });
    if (!(yield* walkAb(v, [[tx - Math.sign(tx - v.x) * 100, 0, 0]], STL.tip, h))) return;
  }
  if (Math.abs(tx - v.x) > 2) {
    pose(v, 'dash', { k: 240 });
    if (!(yield* walkAb(v, [[tx, 0, 0]], 175, h))) return;
  }
  if (h !== G.hide) return;
  v.f = 1;
  pose(v, 'duck', { k: 300, z: 0.38 });
  kick(v, -0.16);
  puff(v.x + 8, 2, 0);
  v.face = 'wide';
  yield secs(0.1);
  if (h !== G.hide) return;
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
  v.face = 'flat';
  pose(v, 'peekUp', { k: 160, z: 0.5 });
  pose(j, 'peekJ', { k: 150, z: 0.5 });
  yield secs(0.12);
  pose(v, 'creep', { k: 140, z: 0.45 });
  pose(j, 'creep', { k: 130, z: 0.45 });
  v.gaze = j.gaze = null;
  j.face = 'flat';
  if (G.hide === h) G.hide = null;
  if (!G.ptr && !G.kd && G.pressX != null && (G.pressT || 0) > (h.t1 || h.t0)) {
    G.target = G.pressX; // a tap: on to where you tapped
    G.tz = G.pressZ;
  }
}
// two whispered lines between the girls (quiet: she doesn't hear them), between her looks
function* folWhisper(keys) {
  const v = G.cleo,
    j = G.jess;
  yield until(() => !G.lookBack && !G.failing);
  for (let i = 0; i < keys.length; i++) {
    const [a, k, gap] = keys[i],
      b = a === v ? j : v;
    if (G.failing) return;
    a.gaze = { who: b, until: RT + 1.2 };
    say(a, k, { small: true });
    yield cleared(gap);
  }
}
// a noise: written where it is, and if she's near enough to hear it (by), she suspects more and turns round to look (G.heard)
function heard(add, x, by, text, o) {
  const n = G.nat;
  if (text) noise(text, x, -18, Object.assign({ sz: 0.62 }, o || {}));
  if (!G.stealth || !n.born || Math.abs(n.x - x) > by) return false;
  G.sus = clamp(G.sus + add, 0, 1);
  G.heard = { t: RT, x };
  if (!G.taught.heard) {
    G.taught.heard = true;
    G.hint = { text: '(she heard that)', after: RT + 0.2, until: RT + 2.8, done: () => false };
  }
  return true;
}
// a footstep while hurrying (main.js calls it on every step): tap. near her, she hears it
function hurryStep() {
  const v = G.cleo;
  Snd.sfx('step');
  heard(0.07, ax(v) + v.f * 8, STL.hearHurry, 'tap', { sz: 0.42, al: 0.8, z: v.z });
}
// the street does things: the noisy bits underfoot, the security light, the car
function stepEvents(dt) {
  const v = G.cleo,
    px = ax(v),
    walking = v.moving;
  // underfoot: only cleo's feet count (jess goes where she goes), and only on the pavement
  NOISY.forEach((p, i) => {
    const st = G.noisy[i],
      on = v.z < PAVE && px > p.x0 - 2 && px < p.x1 + 2 && v.moving;
    if (p.kind === 'can') {
      if (!st.vz && !st.vx && st.cz > -20 && v.z < 9 && Math.abs(px - st.cx) < 9 && v.moving) {
        st.vx = v.f * 60;
        st.vz = -70;
        Snd.sfx('clank');
        st.stir = RT;
        heard(p.add, st.cx, STL.hearPatch, p.fx, { sz: 0.9 });
      }
      return;
    }
    if (on && !st.in) {
      st.stir = RT;
      Snd.sfx('crunch');
      heard(p.add, px, STL.hearPatch, p.fx, { sz: 0.8 });
    } else if (on && G.hurry && RT - st.stir > 0.5) {
      st.stir = RT;
      Snd.sfx('crunch');
      heard(p.add * 0.5, px, STL.hearPatch, p.fx, { sz: 0.7 });
    }
    st.in = on;
  });
  // the security light: anything moving on the pavement in front of it
  const inL = x => x > MLIGHT.x0 && x < MLIGHT.x1;
  if (walking && v.z < PAVE + 4 && inL(px)) {
    if (!mlightOn()) {
      Snd.sfx('flick');
      noise(FX.click, MLIGHT.x + 16, -138, { z: MLIGHT.z, sz: 0.6 });
      if (Math.abs(G.nat.x - MLIGHT.x) < 400) G.nextLook = Math.min(G.nextLook, RT + 1.6 + Math.random()); // the light catches her eye: she glances back soon
    }
    G.mlight.t = Math.max(G.mlight.t, RT - 0.1);
  }
  // the car: once, when cleo gets to CAR.trig. it comes from up the street, along the road, and away behind them
  if (!G.car && !G.carDone && v.x > CAR.trig && G.stealth) {
    G.car = { x: v.x + CAR.from };
    G.carDone = true;
    Snd.sfx('car');
    noise('vrrrm.', v.x + 300, -60, { z: CAR.z, sz: 0.8 });
  }
  if (G.car) {
    G.car.x -= CAR.sp * dt;
    if (G.car.x < G.cam - 400) G.car = null;
  }
}
// where the car's light is on the pavement just now: [from, to] on the pavement's plane, or null
function carLit() {
  if (!G.car) return null;
  const q = proj(G.car.x, 0, CAR.z).x;
  return [q - CAR.beam, q + CAR.len * 0.7];
}
// how much she suspects, this frame: looking back at them out in the open; them too close; and it ebbs while they keep hidden or well back
function stepSus(dt) {
  const v = G.cleo,
    n = G.nat,
    px = ax(v),
    d = n.x - px,
    hidden = G.hide && (G.hide.st === 'down' || (G.hide.st === 'go' && Math.abs(px - tuckX(G.hide.c, px)) < 30)), // the last step in counts
    lb = G.lookBack,
    looking = lb && lb.phase === 'look',
    lit = mlightOn() > 0.3 && px > MLIGHT.x0 && px < MLIGHT.x1,
    cl = carLit(),
    beam = cl && px > cl[0] && px < cl[1];
  let up = 0;
  G.seen = false;
  if (!hidden) {
    if (looking) up += lit || beam ? 2.6 : seenRate(d);
    else if (beam) up += 0.9; // lit up by it: she'll turn round to it any moment
    if (d < STL.near) up += 0.3;
    G.seen = looking;
  }
  if (up > 0) G.sus = Math.min(1, G.sus + up * dt);
  else if (!lb) G.sus = Math.max(0, G.sus - (hidden ? 0.18 : d > 250 && !G.hurry ? 0.05 : 0) * dt);
}
// natalie: what makes her look back, now (or nothing). the car going past; a noise; the first look; her own suspicion; the clock
function lookWhy() {
  const n = G.nat;
  if (!G.stealth || G.failing) return null;
  if (G.car && !G.carSeen && G.car.x < n.x + 40) {
    G.carSeen = true;
    return 'car';
  }
  if (G.heard) {
    G.heard = null;
    return 'heard';
  }
  if (!G.taught.look && n.x >= STL.firstLook) return 'first';
  if (G.sus > 0.6 && RT - G.lbEnd > 4) return 'sus';
  if (RT > G.nextLook) return 'timed';
  return null;
}
// natalie's way along the street (act): she walks, stops to look at her sheet now and then, and looks back when something makes her.
// at the end of the pavement: the torch, and into the trees
function* natStreet() {
  const n = G.nat;
  n.sheet = false;
  n.tellT = null;
  for (;;) {
    if (n.x >= STL.end - 0.5) break;
    pose(n, 'go', { k: 140 });
    n.f = 1;
    n.gaze = null;
    n.face = 'flat';
    let why = null;
    yield frames(dt => {
      if (G.failing) return false;
      why = lookWhy();
      if (why) return true;
      if (G.natPause != null && RT > G.natPause && G.stealth) {
        why = 'pause';
        return true;
      }
      n.x = Math.min(STL.end, n.x + STL.nsp * dt);
      n.z = NZ;
      n.moving = true;
      n.vx = STL.nsp;
      return n.x >= STL.end;
    });
    n.moving = false;
    n.vx = 0;
    if (why === 'pause') {
      G.natPause = null;
      why = yield* natSheet();
    }
    if (why) yield* natLook(why);
  }
  // off the end of the pavement: the torch out, and into the trees. nobody can be caught out here
  G.stealth = false;
  G.natStage = 'past';
  yield* natTorch();
  side(function* () {
    yield until(() => n.x > X.edge + 40);
    yield secs(0.3);
    yield* folWhisper([
      [G.cleo, 'theWoods', 0.3],
      [G.jess, 'soWhat', 0.4],
      [G.cleo, 'soWoods', 0.5],
      [G.jess, 'comeOn', 0.1]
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
// a stop of her own: the sheet out of her pocket, a look along it, a squint up the street. something can make her look back from it
function* natSheet() {
  const n = G.nat,
    t1 = RT + 1.8 + Math.random() * 1.4;
  pose(n, 'sheet', { k: 150, z: 0.5 });
  n.sheet = true;
  n.gaze = spot(n, 14, -40);
  let why = null,
    up = false;
  yield frames(() => {
    if (G.failing) return false;
    why = lookWhy();
    if (RT > t1 - 0.7 && !up) {
      up = true;
      n.gaze = { x: n.x + 200, y: -60, z: 40, until: RT + 0.6 };
    }
    return !!why || RT > t1;
  });
  n.sheet = false;
  pose(n, 'stand', { k: 110 });
  return why;
}
// she looks back, a cartoon beat: she stops dead mid-step and her eyes slide round first (the tell: your moment to hide), then she whips
// round with a hop, squints, pushes her glasses up, peers low along the pavement and up over the lawns. the longer the more she suspects.
// now and then a fake-out: round, away, two steps, and straight back. why 'car': no tell, she turns to watch a car go by
function* natLook(why) {
  const n = G.nat,
    v = G.cleo,
    j = G.jess,
    stop = () => !!G.failing;
  G.looks = (G.looks || 0) + 1;
  n.sheet = false;
  const lb = (G.lookBack = { phase: 'tell', t0: RT, why });
  if (why !== 'car') {
    // the tell: stopped dead, a shoe still up, eyes round to the corner, three quivering strokes off the back of her head
    const tell = why === 'first' ? 1.5 : why === 'heard' ? 0.9 : 0.85;
    if (why === 'first') {
      G.taught.look = true;
      if (!G.hid)
        G.hint = {
          text: STICK ? '(tap something to hide behind it)' : '(click something to hide behind it, or space)',
          after: RT,
          done: () => G.hid
        };
    }
    pose(n, 'tell', { k: 300, z: 0.42 });
    nudge(n, { ht: -0.16, pk: 5 }, { k: 300, z: 0.42 }); // her shoulders come up
    kick(n, 0.06);
    n.face = 'sly';
    n.gaze = { x: n.x - 600, y: -60, z: 0 };
    n.tellT = RT;
    n.tellD = tell;
    yield secs(tell);
    if (stop()) return;
  }
  // round she goes, with a hop
  lb.phase = 'look';
  Snd.sfx('swish');
  jump(n, 100);
  pose(n, 'whip', { k: 360, z: 0.32 });
  yield secs(0.07);
  n.f = -1;
  n.face = 'wide';
  n.gaze = why === 'car' && G.car ? { x: G.car.x, y: -40, z: CAR.z } : { x: v.x, y: -50, z: 0 };
  side(function* () {
    yield until(() => n.hop <= 0);
    if (!G.failing && G.lookBack === lb) pose(n, 'look', { k: 260, z: 0.34 });
  });
  if (why === 'car') {
    // she watches it all the way past, and on down the street
    yield frames(() => {
      if (G.car) n.gaze = { x: G.car.x, y: -40, z: CAR.z };
      return stop() || !G.car || G.car.x < v.x - 260;
    });
    if (stop()) return;
  } else {
    const T = why === 'first' ? 1.7 : 1.05 + 1.5 * G.sus + Math.random() * 0.4;
    yield secs(0.3);
    if (stop()) return;
    // squint. the glasses have slid down her nose: one finger, push them back up. a glint
    n.face = 'squint';
    pose(n, 'peer', { k: 160, z: 0.5 });
    n.specY = 1.8;
    yield secs(0.22);
    pose(n, 'push', { k: 300, z: 0.42 });
    n.specs = true;
    yield secs(0.14);
    tween(n, 'specY', 0, 0.08, 'out');
    n.glint = RT;
    Snd.sfx('tick');
    yield secs(0.18);
    n.specs = false;
    if (stop()) return;
    // and peer: low along the pavement, then up over the lawns
    pose(n, 'peer', { k: 120, z: 0.5 });
    nudge(n, { lean: 0.32, ht: 0.16 }, { k: 120, z: 0.5 });
    n.gaze = { x: v.x - 30, y: -30, z: -10 };
    if (G.hide && G.hide.st === 'down') v.face = j.face = 'puff';
    yield secs(T * 0.5);
    if (stop()) return;
    nudge(n, { ht: -0.22, lean: 0.02, hFy: -50 }, { k: 130, z: 0.45 });
    n.gaze = { x: v.x + 40, y: -80, z: 40 };
    yield secs(T * 0.5);
    if (stop()) return;
    // a fake-out, sometimes: round, two steps on as if that was that, and straight back
    if (why !== 'first' && G.looks > 2 && Math.random() < 0.22 + 0.3 * G.sus) {
      pose(n, 'hitch', { k: 200, z: 0.42 });
      n.face = 'flat';
      yield secs(0.25);
      n.f = 1;
      lb.phase = 'away';
      pose(n, 'go', { k: 140 });
      if (v.face === 'puff') v.face = 'wide';
      if (j.face === 'puff') j.face = 'tight';
      yield* walkRoute(n, [[n.x + 24, 0, NZ]], 60);
      if (stop()) return;
      Snd.sfx('swish');
      jump(n, 110);
      pose(n, 'whip', { k: 400, z: 0.3 });
      yield secs(0.06);
      lb.phase = 'look';
      n.f = -1;
      n.face = 'wide';
      n.gaze = { x: v.x, y: -50, z: 0 };
      yield until(() => n.hop <= 0);
      pose(n, 'look', { k: 300, z: 0.3 });
      kick(n, -0.12);
      yield secs(0.35);
      n.face = 'squint';
      pose(n, 'peer', { k: 160, z: 0.5 });
      yield secs(0.5);
      if (stop()) return;
    }
  }
  // nothing. a shrug of the satchel, and back round
  pose(n, 'hitch', { k: 200, z: 0.42 });
  kick(n, 0.07);
  n.face = 'flat';
  n.gaze = null;
  yield secs(0.28);
  if (stop()) return;
  n.f = 1;
  if (v.face === 'puff') v.face = 'wide';
  if (j.face === 'puff') j.face = 'flat';
  G.lookBack = null;
  G.lbEnd = RT;
  G.nextLook = RT + lerp(11, 5, G.sus) + Math.random() * 3;
  if (Math.random() < 0.35) G.natPause = RT + 2 + Math.random() * 4; // and somewhere along, a stop of her own
  if (why === 'first')
    side(function* () {
      yield secs(1.4);
      yield* folWhisper([
        [j, 'whereGoing', 0.35],
        [v, 'dunno', 0.2]
      ]);
    });
}
// the torch: at the end of the pavement, where the street lights stop, she feels round in the satchel, brings out an ordinary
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
// the street as it is at the start of the following (and again at each checkpoint): the light off, the cans where they lie
function streetReset(carToo) {
  G.noisy = NOISY.map(p => ({ in: false, stir: null, cx: (p.x0 + p.x1) / 2, cz: 4, vx: 0, vz: 0, roll: 0 }));
  G.mlight = { t: -99 };
  if (carToo) {
    G.car = null;
    G.carDone = false;
    G.carSeen = false;
  }
}
// the following, from the bins by her house to the end of the pavement
function* sneakBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  Object.assign(G, {
    fol: true,
    stealth: true,
    lock: false,
    target: null,
    tz: null,
    sus: 0,
    cp: G.startAt ? G.cp : 0,
    lookBack: null,
    heard: null,
    lbEnd: RT
  });
  Object.assign(G, { nextLook: RT + 30, natPause: null, farT: 0, losing: false, failing: null, looks: 0, hurry: false });
  streetReset(true);
  G.walkK = null;
  if (G.startAt) {
    // (skipTo): straight to a checkpoint
    G.startAt = null;
    restoreCheck();
    G.sus = 0;
  } else yield* setOff();
  for (;;) {
    yield frames(stealthStep);
    if (G.failing) {
      yield* failSeq();
      continue;
    }
    break;
  }
  G.fol = false;
  v.sneak = j.sneak = false;
  v.hush = false;
  G.hurry = false;
  G.hint = null;
  run(woodsBeat, true);
}
// the start of it: jess is off out from behind the bins, and waits up ahead. cleo, still behind them, says her name at her back
function* setOff() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  side(function* () {
    // jess goes. cleo, behind the bins, says her name at her back
    yield secs(0.2);
    v.gaze = { who: j, until: RT + 1 };
    say(v, 'jessC', { small: true });
  });
  G.farT = -3; // a moment to find your feet before she counts as getting away
  j.out = true; // she's out from behind the bins, ahead, and waits for cleo to come past (stepJess)
  G.jessBusy = true;
  side(function* () {
    pose(j, 'creep', { k: 150 });
    j.sneak = true;
    yield* walkRoute(j, [[v.x + 66, 0, 0]], 60);
    j.f = 1;
    j.gaze = { who: n, keep: true };
    G.jessBusy = false;
  });
  yield secs(0);
}
// one frame of the following. true: done (into the trees), or failing (failSeq)
function stealthStep(dt) {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    h = G.hide;
  if (G.natStage === 'woods' && v.x > X.edge + 52 && !G.hide) return true;
  // the camera: jess at her left, natalie ahead, as far as both fit
  {
    const x0 = Math.min(v.x, j.x + 60) - 82,
      span = clamp(n.x + 64 - x0, 260, W / KB / FOL_Z);
    G.folSpan = G.folSpan == null ? span : approach(G.folSpan, span, dt * 90);
    G.view = { x0: Math.round(x0), x1: Math.round(x0 + G.folSpan), top: 300 };
  }
  G.stopX = n.x - 90; // you can't walk into her
  if (n.x > X.edge) G.xMax = X.edge + 120;
  // hiding: a tap on cover, or Space / down on the stick for the nearest. any move while hidden gets them up
  const want = G.hideReq;
  G.hideReq = null;
  if (want && !G.failing) {
    const c = want === 'near' ? coverFor(ax(v), 260, 140) : coverOk(want) ? want : null;
    if (c && !(h && h.c === c && h.st !== 'up')) side(() => tuckIn(c));
  }
  if (h && !G.failing) {
    const move = G.kd || G.kz0 > 0 || (G.ptr && G.ptr.mode === 'walk') || (G.pressT || 0) > (h.t1 || h.t0) + 0.05;
    if (h.st === 'down') {
      if (G.lookBack && G.lookBack.phase !== 'away') {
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
      }
      if (move) side(riseUp);
    } else if (h.st === 'go' && move && RT - h.t0 > 0.15 && (G.pressT || 0) > h.t0 + 0.05) {
      G.hide = null; // changed her mind on the way: the walk is yours again
      v.gaze = j.gaze = null;
    }
  }
  G.lock = !!G.hide || !!G.failing;
  // walking: tiptoe, or hurry. the poses go with it
  if (!G.hide && !G.failing) {
    v.sneak = !G.hurry;
    const pz = G.hurry ? 'dash' : 'creep';
    if (v.pose !== pz) pose(v, pz, { k: 110 });
    if (j.pose !== 'creep' && !j.gl && !j.act) pose(j, 'creep', { k: 100 });
    j.sneak = !G.hurry;
  }
  stepJess(dt);
  if (G.stealth) {
    stepEvents(dt);
    stepSus(dt);
    // checkpoints
    for (let i = G.cp + 1; i < CHECK.length; i++) if (ax(v) >= tuckX(HIDES[CHECK[i].ci]) - 4) G.cp = i;
    // falling behind: jess says so, and then she's gone
    const d = n.x - ax(v),
      far = d > STL.lose;
    G.farT = far ? G.farT + dt : Math.max(0, G.farT - dt * 2);
    if (G.farT > STL.loseT && !G.losing) {
      G.losing = true;
      j.gaze = { who: v, until: RT + 1 };
      say(j, 'losing', { small: true });
    }
    if (G.farT <= 0) G.losing = false;
    if (G.sus >= 1) G.failing = 'seen';
    else if (G.farT > STL.lostT) G.failing = 'lost';
    if (G.failing) return true;
  }
  return false;
}
// jess, when nobody's hiding: half a step behind cleo on her left (the house side), never across her, on the same bit of ground as cleo
// was there (so round the leaves, not through them). out ahead of her (just after "come on."), she waits for cleo to come past
function stepJess(dt) {
  const v = G.cleo,
    j = G.jess;
  if (G.hide || G.failing || j.gl || G.jessBusy) return;
  const tr = (G.trail = G.trail || []);
  if (v.moving) {
    tr.push([v.x, v.z]);
    if (tr.length > 240) tr.shift();
  }
  const want = v.x - 64,
    dx = want - j.x,
    ahead = dx < -30;
  if (ahead && j.out) {
    j.moving = false;
    j.vx = 0;
    return;
  }
  j.out = false;
  let zw = 4;
  for (let i = tr.length - 1; i >= 0; i--)
    if (tr[i][0] <= j.x + 4) {
      zw = tr[i][1] + 4;
      break;
    }
  const dz = zw - j.z;
  if (Math.abs(dx) > (j.moving ? 3 : 16) || Math.abs(dz) > 2) {
    const sp =
      Math.abs(dx) > 60 ? (G.hurry ? 150 : 110) : clamp(Math.abs(v.vx) + Math.abs(dx) * 0.8, 24, G.hurry ? 150 : 90) * (G.hurry ? 1 : sneakPace(j));
    j.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
    j.z += Math.sign(dz) * Math.min(Math.abs(dz), 50 * dt);
    j.vx = Math.sign(dx) * sp;
    if (Math.abs(dx) > 2) j.f = Math.sign(dx);
    j.moving = Math.abs(dx) > 2 || Math.abs(dz) > 2;
  } else {
    j.moving = false;
    j.vx = 0;
    j.f = 1;
  }
}
// she got away: seen ("WHO'S THERE." and off she runs), or lost round the bend. "(she got away.)", a chalk wipe, and back to the last checkpoint
function* failSeq() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    kind = G.failing;
  G.fails = (G.fails || 0) + 1;
  G.lock = true;
  G.target = null;
  G.tz = null;
  G.hint = null;
  SIDE.length = 0;
  act(n, null);
  for (const a of [v, j]) {
    a.moving = false;
    a.vx = 0;
    a.gl = null;
    a.hush = false;
    a.gaze = { who: n, keep: true };
  }
  if (kind === 'seen') {
    // they freeze mid-tiptoe, a foot up. she's round (or spins round now) and stares
    v.face = j.face = 'wide';
    if (!G.hide) {
      pose(v, 'creep', { k: 420, z: 0.5 });
      nudge(v, { lf: 14, lean: 0.14, hFy: -70 }, { k: 420, z: 0.5 });
      pose(j, 'creep', { k: 420, z: 0.5 });
      nudge(j, { fFy: -12, fFx: 16, lean: 0.2 }, { k: 420, z: 0.5 });
    }
    kick(v, 0.08);
    kick(j, 0.08);
    n.moving = false;
    n.tellT = null;
    if (n.f !== -1) {
      Snd.sfx('swish');
      jump(n, 100);
      pose(n, 'whip', { k: 360, z: 0.32 });
      yield secs(0.07);
      n.f = -1;
    }
    n.face = 'wide';
    n.gaze = { who: v };
    pose(n, 'look', { k: 260, z: 0.34 });
    yield secs(0.3);
    n.face = 'yell';
    pose(n, 'scold', { k: 300, z: 0.4 });
    kick(n, 0.15);
    say(n, 'whoThere', { big: true });
    yield secs(0.35);
    v.face = j.face = 'panic';
    yield secs(0.55);
    // and she's off, running
    n.f = 1;
    n.face = 'wide';
    pose(n, 'go', { k: 200 });
    nudge(n, { lean: 0.22 }, { k: 200 });
    side(function* () {
      const t1 = RT + 0.9;
      yield frames(dt => {
        n.x += 230 * dt;
        n.moving = true;
        n.vx = 230;
        return RT > t1;
      });
    });
    yield secs(0.55);
  } else {
    // round the bend and gone. jess looks at cleo; cleo looks up the street
    v.face = 'sad';
    j.face = 'annoyed';
    v.gaze = { x: v.x + 400, y: -60 };
    j.gaze = { who: v };
    pose(v, 'creep', { k: 120 });
    nudge(v, { ht: -0.1, lean: 0.05 }, { k: 90 });
    yield secs(0.8);
  }
  // the wipe: the board comes across, the words, and back to the last checkpoint
  G.wipe = { t0: RT, text: T.away };
  Snd.sfx('rub');
  yield secs(0.45);
  restoreCheck();
  yield secs(0.8);
  G.wipe.out = RT;
  yield secs(0.4);
  G.wipe = null;
  G.failing = null;
  G.lock = false;
}
// back to the last checkpoint: the two of them down behind that bit of cover, natalie a fair way ahead, a third of the way suspicious
function restoreCheck() {
  const C = CHECK[G.cp],
    c = HIDES[C.ci],
    v = G.cleo,
    j = G.jess,
    n = G.nat,
    tx = tuckX(c);
  SIDE.length = 0;
  G.said.length = 0;
  G.fx.length = 0;
  G.tw = G.tw.filter(t => t.o !== n);
  act(n, null);
  act(j, null);
  Object.assign(v, {
    x: tx,
    y: 0,
    z: 0,
    f: 1,
    gl: null,
    hop: 0,
    hv: 0,
    moving: false,
    vx: 0,
    sneak: true,
    hush: false,
    face: 'flat',
    gaze: { who: n, keep: true }
  });
  Object.assign(j, {
    x: tx - JTUCK,
    y: 0,
    z: 4,
    f: 1,
    gl: null,
    hop: 0,
    hv: 0,
    moving: false,
    vx: 0,
    sneak: true,
    face: 'flat',
    out: false,
    gaze: { who: n, keep: true }
  });
  pose(v, 'peekUp', { snap: true });
  pose(j, 'peekJ', { snap: true });
  G.hide = { c, st: 'down', t0: RT, t1: RT, peek: true };
  G.hid = true;
  G.trail = [];
  Object.assign(n, {
    x: tx + STL.ahead,
    y: 0,
    z: NZ,
    f: 1,
    gl: null,
    hop: 0,
    hv: 0,
    moving: false,
    vx: 0,
    face: 'flat',
    gaze: null,
    tellT: null,
    specs: false,
    specY: 0,
    sheet: false
  });
  pose(n, 'go', { snap: true });
  act(n, natStreet);
  Object.assign(G, {
    sus: 0.33,
    lookBack: null,
    heard: null,
    lbEnd: RT,
    nextLook: RT + 7 + Math.random() * 3,
    natPause: null,
    farT: 0,
    losing: false
  });
  Object.assign(G, { target: null, tz: null, hurry: false, hideReq: null, pressT: 0, stopX: null, folSpan: null });
  G.taught.look = true;
  G.jessBusy = false;
  streetReset(v.x < CAR.trig);
  stealthStep(0);
  camNow();
}
// for test scripts: the following, as numbers
function stealthInfo() {
  const v = G.cleo,
    n = G.nat,
    px = ax(v),
    c = coverFor(px, 260, 140);
  return {
    t: RT,
    fol: !!G.fol,
    stealth: !!G.stealth,
    x: px,
    z: v.z,
    nx: n.x,
    d: n.x - px,
    sus: G.sus,
    hide: G.hide ? G.hide.st : null,
    look: G.lookBack ? G.lookBack.phase : null,
    why: G.lookBack ? G.lookBack.why : null,
    cover: c ? { x: tuckX(c), span: coverSpan(c), kind: c.kind } : null,
    covers: HIDES.map(c => ({ x: tuckX(c), ok: coverOk(c) })),
    noisy: NOISY.map(p => ({ x0: p.x0, x1: p.x1, kind: p.kind })),
    light: { x0: MLIGHT.x0, x1: MLIGHT.x1, on: mlightOn() },
    car: G.car ? { x: G.car.x, lit: carLit() } : null,
    cp: G.cp,
    fails: G.fails || 0,
    failing: G.failing,
    wipe: !!G.wipe,
    farT: G.farT,
    stage: G.natStage,
    lock: !!G.lock
  };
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
  Object.assign(n, { pack: true, coat: false, coatHeld: false, bisc: false, bite: false, gog: null, sheet: false, sleeve: 1 });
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
// at her window (G.sill), a press anywhere (not the stick) is a look over the sill, for as long as it's held
function duckDown(id) {
  if (!G || !G.sill || state !== 'play') return false;
  G.duckPtr = id;
  return true;
}
function duckUp(id) {
  if (!G || G.duckPtr == null || G.duckPtr !== id) return false;
  G.duckPtr = null;
  return true;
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
  Object.assign(j, { born: true, follow: false, hold: false, gl: null, y: 0, z: 0, f: 1, p: 1, moving: false });
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  act(j, null);
  S.natSash = 1;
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
  Object.assign(n, { pack: false, coat: true, coatHeld: false, sleeve: 1, gog: 'up', bisc: false, bite: false, sheet: false });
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
