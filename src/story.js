'use strict';
// one evening. cleo walks to jess's, tells you who she is on the way, and jess comes out. that's the whole first part of their evening.
// cleo talks to you in her handwriting along the page (narr). out loud, everybody talks over their own heads (say).
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work, jess's heel.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  // cleo, to you. handwriting
  hi: "i'm cleo. hi.",
  house: "that's jess's house. her dad lives in the garage. mostly.",
  thisIs: 'anyway. this is cleo.',
  myStory: 'and this is my story.',
  my: 'my.',
  story: 'story.',
  fine: '...fine. our story.',
  tbc: '(to be continued.)'
};
const TC = {
  // out loud: [who, words]
  cleopatra: ['dad', 'CLEOPATRA!'],
  hiMr: ['cleo', 'hi mr. pickett.'],
  upstairs: ['dad', 'she said two minutes. an hour ago.'],
  jess: ['cleo', 'JESS!'],
  coming: ['jess', "i'm coming!"],
  here: ['jess', "okay, i'm here, i'm here."],
  twoMin: ['cleo', 'you said two minutes.'],
  wasTwo: ['jess', 'it was two minutes.'],
  whatDo: ['jess', 'what are we doing?'],
  dunno: ['cleo', "i don't know. what do you want to do?"],
  come: ['jess', 'come ON.'],
  dunno2: ['jess', "i don't know."],
  weird: ['cleo', "you'll walk weird."],
  anyway: ['jess', "i walk weird anyway. let's go."],
  byeMr: ['cleo', 'bye mr. pickett!'],
  byeDad: ['jess', 'bye dad!'],
  dBye: ['dad', 'bye girls. home by nine.'],
  fine: ['dad', "...that's fine."],
  andJess: ['jess', 'and jess.'],
  ourStory: ['jess', 'OUR story. jerk.'],
  pizza: ['jess', 'two for one pizza.'],
  mmf: ['cleo', 'mmf.'],
  keep: ['jess', "we're keeping this."],
  vHm: ['cleo', 'hm?'],
  vWhat: ['cleo', 'what.'],
  jWhat: ['jess', 'what?'],
  jHey: ['jess', 'hey!'],
  dHm: ['dad', 'hm?'],
  dWho: ['dad', 'who goes there.']
};
const FX = { thud: 'thud.', thump: 'thump', crash: 'bang!', splat: 'splat.' }; // noises, written where they happen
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

// ---------- the diary line: her handwriting along the page ----------
const D = { rows: [], y: 0 };
function fresh(blow) {
  for (const r of D.rows)
    if (r.fade == null) {
      r.fade = RT;
      r.blow = blow;
      D.wipe = RT;
    }
  D.y = 0;
} // blow: the wind takes it
function addRow(text, o) {
  const L = LAY,
    lines = Hand.wrap(ctx, text, L.sz * ((o && o.big) || 1), L.textW);
  if (D.y + lines.length > L.maxRows) fresh();
  const r = Object.assign(
    { text, lines, t0: Math.max(RT, (D.wipe || -9) + 0.3), dur: 1, len: Hand.len(text), y: D.y, fade: null, kind: 'chalk' },
    o || {}
  );
  D.y += r.lines.length * (r.big || 1) + (r.kind === 'pencil' ? 0.15 : 0);
  D.rows.push(r);
  return r;
}
// cleo tells you something: it writes itself along the page, and her mouth goes while it does
function narr(text, o) {
  const k = voKey(text),
    d = voDur(k),
    len = Hand.len(text),
    wd = d ? d * 0.93 : Math.max(0.5, len / 20),
    v = G.cleo;
  addRow(text, Object.assign({ dur: wd, voiced: !!d }, o || {}));
  voPlay(k, 'cur');
  v.talkT = RT;
  v.talkDur = wd * 0.9;
  const t1 = RT + Math.max(d, wd) + (o && o.gap != null ? o.gap : 0.35);
  return () => RT >= t1;
}
// an aside: pencil, quiet. it doesn't hold anything up
function pencil(text, o) {
  return addRow(text, Object.assign({ kind: 'pencil', dur: Hand.len(text) / 22 }, o || {}));
}
// someone says something out loud: it floats over their head in their colour. o.at: from somewhere else (a window)
function say(a, key, o) {
  return sayText(a, TC[key][1], o);
}
function sayText(a, text, o) {
  const k = voKey(a.id + ':' + text),
    d = voDur(k) || 0.7 + Hand.len(text) / 15;
  a.talkT = RT;
  a.talkDur = Math.min(d, 0.5 + Hand.len(text) / 14);
  kick(a, 0.06);
  G.said = G.said.filter(s => s.a !== a);
  G.said.push(Object.assign({ a, text, t0: RT, dur: d + 0.1 }, o || {}));
  voPlay(k, a.id);
  const t1 = RT + d + 0.2;
  SAID = RT + d;
  return () => RT >= t1;
}
// a pause in the acting that also lets the last thing said finish, with a breath after it. nobody steps on a line (only when there are voices: written lines can overlap)
let SAID = null;
function held(s, air) {
  const t = Math.max(RT + s, SAID ? SAID + (air || 0.22) : 0);
  return () => RT >= t;
} // air: how long the line hangs there before anyone answers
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
// walk somebody to x, and to depth z (down a driveway, toward us), in dur seconds
function* walkTo(a, x, z, dur) {
  a.moving = true;
  a.vx = 55 * (x >= a.x ? 1 : -1);
  glide(a, x, dur, 'io', a.y, z);
  yield secs(dur);
  a.moving = false;
  a.vx = 0;
}
// he stops, straightens up (his back has opinions), turns round, and waves the wrench. then a couple of steps down the drive
function* dadHello() {
  const d = G.dad,
    v = G.cleo;
  d.face = 'flat';
  pose(d, 'look', { k: 90, z: 0.6 });
  yield secs(0.35);
  d.gaze = { x: v.x, y: -80 };
  nudge(d, { cr: 10, lean: 0.62 }, { k: 220, z: 0.5 });
  yield secs(0.2); // the dip before
  d.f = -1;
  kick(d, 0.12);
  pose(d, 'back', { k: 120, z: 0.45 });
  d.face = 'phew';
  Snd.sfx('creak');
  yield secs(0.5);
  pose(d, 'wave', { k: 200, z: 0.35 });
  d.face = 'grin';
  kick(d, 0.15);
  yield say(d, 'cleopatra');
  yield until(() => !talking(d));
  pose(d, 'stand', { k: 100 });
  d.face = 'soft';
  yield until(() => talking(d)); // he stays at the bike. the drive is for yelling down
  pose(d, 'point', { k: 120, z: 0.5 });
  yield until(() => !talking(d));
  pose(d, 'stand', { k: 90 });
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
  v.gaze = { x: v.x + 40, y: -60, until: RT + 2.5 };
  pose(v, 'wave', { k: 110, z: 0.45 });
  v.face = 'smile';
  kick(v, 0.1);
  yield narr(T.hi);
  pose(v, 'pocket', { k: 90 });
  v.face = 'flat';
  turnTo('angels');
  fresh();
  G.lock = false;
  G.hint = {
    text: lastFigure() ? 'try drawing on cleo' : 'draw in the sky. jess gets the blue pen.',
    after: RT + 0.6,
    done: () => v.x > 470 || !!G.sketch
  };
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
function* jobBeat() {
  fresh();
}
function* lampBeat() {
  const v = G.cleo;
  yield until(() => lampOn() > 0.5 || RT - G.lamp.t > 2);
  v.gaze = { x: X.lamp1 + 24, y: -172, z: Z.lamp, until: RT + 2 };
  v.face = 'wide';
  yield secs(0.5);
  v.face = 'grin';
  yield secs(1.2);
  v.face = 'flat';
}
function* crackBeat() {
  const v = G.cleo;
  v.face = 'tight';
  yield secs(1);
  v.face = 'flat';
}
function* houseBeat() {
  const v = G.cleo;
  v.gaze = { x: X.house + 240, y: -250, z: Z.house, until: RT + 2 };
  fresh();
  yield narr(T.house);
}

// the garage: her name, shouted
function* garageBeat() {
  const v = G.cleo,
    d = G.dad,
    S = G.S;
  S.house = true;
  G.view = VIEW.garage;
  // Finish the approach even if a short tap ends outside the camera's new frame.
  G.lock = true;
  G.ptr = null;
  G.target = X.gStop;
  yield until(() => v.x > X.gStop - 3);
  G.target = null;
  v.gaze = { who: d };
  act(d, dadHello);
  {
    const t0 = RT;
    yield until(() => talking(d) || RT - t0 > 3);
  } // he gets his shout in first
  yield until(() => !talking(d) && !VOICE.dad && !G.said.some(s => s.a === d && RT - s.t0 < s.dur));
  yield secs(0.5);
  v.face = 'smile';
  pose(v, 'small', { k: 110 });
  v.blush = true;
  yield say(v, 'hiMr');
  v.blush = false;
  v.face = 'flat';
  yield secs(0.2);
  // Dad keeps calling after her as she starts down the block.
  G.stopX = null;
  G.target = X.yard;
  yield say(d, 'upstairs');
  v.face = 'grin';
  pose(v, 'pocket', { k: 100 });
  yield secs(0.4);
  act(d, function* () {
    yield secs(0.5);
    d.gaze = null;
    d.f = 1;
    d.face = 'flat';
    yield* dadWork();
  }); // and straight back to it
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
  fresh();
  G.target = null;
  v.f = 1;
  v.gaze = { x: wx, y: r[1] + 30, z: Z.house };
  pose(v, 'look', { k: 90 });
  yield* invite('draw a yell to her window', () => proj(wx, r[1] + 30, Z.house), 3.4);
  pose(v, 'inhale', { k: 140, z: 0.6 });
  yield secs(0.45); // the breath
  pose(v, 'cup', { k: 300, z: 0.4 });
  v.face = 'yell';
  kick(v, 0.14);
  Snd.sfx('swish');
  yield say(v, 'jess');
  turnTo('late');
  pose(v, 'look', { k: 90 });
  v.face = 'flat';
  yield secs(0.48);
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
  glide(j, wx + 2, 0.3, 'back', HOUSE.up);
  yield secs(0.3);
  j.face = 'yell';
  nudge(j, { lean: 0.3, ht: 0.1 }, { k: 200, z: 0.4 });
  kick(j, 0.12);
  v.face = 'smile';
  yield say(j, 'coming', { at: [wx, r[1] - 6, Z.house] });
  // gone: up a little, and down out of sight
  j.face = 'wide';
  glide(j, wx + 2, 0.1, 'out', HOUSE.up - 5);
  yield secs(0.12);
  glide(j, wx + 14, 0.2, 'in', HOUSE.up + 100);
  yield secs(0.25);
  v.face = 'flat';
  yield secs(0.45);
  Snd.sfx('thud');
  S.shake = RT;
  noise(FX.thud, wx + 40, r[1] - 16, { z: Z.house });
  kick(v, 0.15);
  v.face = 'wide';
  yield secs(0.6);
  v.face = 'flat'; // something, upstairs, fell over. probably her
}
// she runs through the house: past her window, down the stairs past the landing, past the front room. thump thump thump. then nothing
function* runBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'hand' } }; // one on already. that's most of the way
  pose(j, 'stand', { snap: true });
  j.face = 'grin';
  Object.assign(j, { inside: true, p: 1, x: 1540, y: HOUSE.up, z: Z.house, f: -1, moving: true, vx: -200, hop: 0, hv: 0, gl: null });
  const path = [
      [1540, HOUSE.up, 0],
      [1404, HOUSE.up, 0.55],
      [1336, HOUSE.dn, 1.5],
      [1182, HOUSE.dn, 1.85]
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
  yield secs(0.5);
  nudge(v, { lean: 0.06, ht: 0.06 }, { k: 60 });
  yield secs(0.5);
}
// the door flies open, she comes out in her socks, and she puts her sneakers on, very badly, while talking
function* doorBeat() {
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
    px = (HOUSE.path[0] + HOUSE.path[1]) / 2,
    dc = X.door + HOUSE.door[2] / 2;
  Snd.sfx('door');
  S.shake = RT;
  noise(FX.crash, dc - 56, HOUSE.door[1] + 20, { sz: 1.1, z: zh });
  d.gaze = { x: dc, y: -100, z: zh, until: RT + 0.7 };
  // out of the door, onto the porch
  Object.assign(j, { born: true, inside: false, x: dc, y: HOUSE.dn, z: zh - 3, f: 1, gaze: { who: v } });
  pose(j, 'burst', { snap: true });
  j.face = 'yell';
  jump(j, 250);
  glide(j, px + 6, 0.48, 'out', HOUSE.dn, Z.porch + 8);
  say(j, 'here');
  v.f = -1;
  pose(v, 'back', { k: 240, z: 0.4 });
  v.face = 'wide';
  jump(v, 160);
  kick(v, 0.2);
  glide(v, v.x + 9, 0.34, 'out');
  v.gaze = { who: j };
  yield until(() => j.hop <= 0 && j.hv <= 0);
  pose(j, 'skid', { k: 300, z: 0.38 });
  j.face = 'wide';
  Snd.sfx('stamp');
  puff(j.x, 3, j.z, j.y);
  yield secs(0.4); // brakes
  pose(j, 'talk', { k: 120, z: 0.5 });
  j.face = 'grin';
  pose(v, 'pocket', { k: 100 });
  v.face = 'flat';
  yield held(0.5, 0.45);
  say(v, 'twoMin');
  yield held(0.9, 0.35);
  j.gaze = { x: v.x, y: -80 };
  j.face = 'smug';
  nudge(j, { lean: -0.14, ht: -0.12 }, { k: 160, z: 0.45 });
  say(j, 'wasTwo');
  side(function* () {
    yield* aside('late', 6);
  });
  yield held(0.9, 0.6);
  // the other shoe. she looks at it, crouches for it, brings her foot up and the shoe down
  j.gaze = spot(j, 20, -10);
  j.face = 'effort';
  pose(j, 'reach', { k: 150, z: 0.55 });
  yield secs(0.4);
  j.shoes.F = { st: 'foot', on: 0.1, crush: 0 };
  Snd.sfx('squeak');
  tween(j.shoes.F, 'on', 0.45, 0.4);
  yield secs(0.45);
  // she's on one foot, so she may as well travel: off the porch, down the steps and down the path, one hop at a time, toward us
  pose(j, 'wobF', { k: 200, z: 0.35 });
  j.face = 'panic';
  jump(j, 170);
  glide(j, px - 2, 0.36, 'out', 0, Z.steps - 6);
  yield secs(0.38);
  Snd.sfx('step');
  puff(j.x, 2, j.z);
  pose(j, 'wobB', { k: 190, z: 0.35 });
  jump(j, 140);
  glide(j, px + 5, 0.33, 'out', 0, 128);
  v.face = 'smile';
  v.gaze = { who: j };
  yield secs(0.34);
  Snd.sfx('step');
  pose(j, 'wobF', { k: 200, z: 0.35 });
  nudge(j, { lean: 0.4, ht: 0.18 });
  j.face = 'effort';
  jump(j, 130);
  glide(j, px - 4, 0.32, 'out', 0, 74);
  yield secs(0.33);
  Snd.sfx('step');
  pose(j, 'wobB', { k: 190, z: 0.35 });
  nudge(j, { lean: -0.2 });
  jump(j, 110);
  glide(j, X.mail - 26, 0.3, 'out', 0, Z.mail + 8);
  yield secs(0.31);
  // the mailbox saves her. she's on the pavement now, so the camera drifts back in to where it lives
  G.view = VIEW.bye;
  const mx = X.mail - 3 - j.x;
  pose(j, 'lean', { k: 240, z: 0.4 });
  nudge(j, { hFx: mx, hFy: -56 }, { k: 260, z: 0.4 });
  S.mailWob = RT;
  Snd.sfx('clunk');
  kick(j, -0.12);
  yield secs(0.3);
  j.face = 'grin';
  j.gaze = { x: v.x, y: -80 };
  v.face = 'flat';
  say(j, 'whatDo');
  yield held(0.8, 0.5);
  // cleo answers; jess is already busy with her heel. tug. tug. tug
  v.gaze = { x: v.x + 30, y: -300, until: RT + 1 };
  nudge(v, { ht: -0.1 }, { k: 70 });
  say(v, 'dunno');
  j.gaze = spot(j, 18, -10);
  j.face = 'strain';
  for (let i = 0; i < 3 || (VOICE.cleo && i < 6); i++) {
    if (i === 2) {
      v.gaze = { who: j };
      nudge(v, { ht: 0.06 }, { k: 80 });
    }
    pose(j, 'tug', { k: 320, z: 0.4 });
    nudge(j, { hFx: mx, hFy: -54 }, { k: 320 });
    Snd.sfx('squeak');
    tween(j.shoes.F, 'on', Math.min(0.74, 0.5 + i * 0.12), 0.2);
    yield secs(0.24);
    pose(j, 'tug2', { k: 320, z: 0.4 });
    nudge(j, { hFx: mx, hFy: -56 }, { k: 320 });
    yield secs(0.3);
  }
  yield held(0.1, 0.3);
  // it won't go. knee up, wait for it, and she stands on the back of it instead
  say(j, 'come');
  pose(j, 'stampUp', { k: 200, z: 0.5 });
  nudge(j, { hFx: mx, hFy: -58 });
  j.face = 'effort';
  yield secs(0.42);
  pose(j, 'stamp', { k: 700, z: 0.35 });
  nudge(j, { hFx: mx, hFy: -54 }, { k: 700, z: 0.35 });
  yield secs(0.07);
  j.shoes.F.on = 1;
  j.shoes.F.crush = 1;
  kick(j, -0.3);
  Snd.sfx('stamp');
  puff(j.x + 13, 5, j.z);
  S.mailWob = RT;
  yield held(0.35, 0.3);
  // on. more or less
  j.face = 'happy';
  j.gaze = { x: v.x, y: -80 };
  pose(j, 'slouch', { k: 130, z: 0.42 });
  say(j, 'dunno2');
  yield held(0.9, 0.7);
  v.gaze = Object.assign(spot(j, 12, 0), { until: RT + 1.6 });
  v.face = 'flat';
  nudge(v, { ht: 0.14 }, { k: 80 });
  yield secs(0.38); // cleo has seen the heel
  say(v, 'weird');
  yield held(0.9, 0.4);
  nudge(v, { ht: 0 }, { k: 80 });
  j.face = 'smug';
  nudge(j, { lean: -0.18, ht: -0.1 }, { k: 110 });
  say(j, 'anyway');
  yield held(1.1, 0.3);
  // and she steps off the path onto the pavement, where cleo is
  jump(j, 80);
  glide(j, j.x + 4, 0.34, 'out', 0, 0);
  yield secs(0.36);
  Snd.sfx('step');
  puff(j.x, 2, 0);
  yield secs(0.4);
  pose(v, 'pocket', { k: 100 });
}
// bye to the dad. he doesn't look up
function* byeBeat() {
  const v = G.cleo,
    j = G.jess,
    d = G.dad,
    S = G.S;
  G.view = VIEW.bye;
  if (Math.abs(j.x - v.x) < 44) glide(j, v.x - 44, 0.3, 'io'); // room between them, so both read
  v.f = -1;
  j.f = -1;
  v.gaze = { who: d };
  j.gaze = { who: d };
  pose(v, 'wave', { k: 140, z: 0.45 });
  v.face = 'smile';
  say(v, 'byeMr');
  yield secs(0.78);
  pose(j, 'wave', { k: 160, z: 0.4 });
  j.face = 'grin';
  say(j, 'byeDad');
  yield held(1.1);
  pose(v, 'pocket', { k: 100 });
  pose(j, 'slouch', { k: 100 });
  const waitForDad = secs(0.35);
  yield until(() => d.pose === 'turn' || d.pose === 'bend' || waitForDad()); // he waits for a good moment in his work, which is any moment
  G.view = VIEW.byeDad;
  yield secs(0.62);
  const goodbye = say(d, 'dBye');
  const speech = G.said.find(s => s.a === d);
  G.curfew = { speech, p: turnTo('curfew') };
  speech.dur = Math.max(speech.dur, 4.1);
  yield goodbye;
  // and drops the wrench
  act(d, null);
  const h = here0(d);
  d.tool = false;
  S.wrench = { x: h, h: 46, v: 0, r: 0.3 };
  d.face = 'wide';
  pose(d, 'look', { k: 200, z: 0.5 });
  yield until(() => S.wrench.h <= 0 && S.wrench.v === 0);
  S.bulb = RT;
  d.gaze = { x: S.wrench.x, y: 0 };
  yield secs(0.6);
  yield until(() => !G.pen?.rule && (G.curfew.at != null ? RT - G.curfew.at > 0.85 : RT - speech.t0 >= 3.9));
  G.curfew = null;
  d.face = 'flat';
  yield say(d, 'fine');
  G.view = VIEW.bye;
  yield secs(0.6);
  v.f = 1;
  j.f = 1;
  v.gaze = { x: j.x, y: -85, until: RT + 1 };
  j.gaze = { x: v.x, y: -85, until: RT + 1 };
  v.face = 'grin';
  j.face = 'laugh';
  jump(j, 60);
  yield secs(0.52); // a look between them
  v.face = 'flat';
  j.face = 'grin';
  act(d, dadPickUp);
  side(ruffle);
  yield secs(0.35); // the camera is home before her feet are yours again
  G.lock = false;
  G.view = null;
  j.follow = true;
  act(j, jessHeel);
  if (!G.night.cruise) G.hint = { text: 'walk on.', after: RT + 2.5, done: () => v.x > X.yard + 60 };
}
function here0(d) {
  const s = d.x + d.f * 50;
  return s;
} // about where his hand was
// he gets it back. it takes a while
function* dadPickUp() {
  const d = G.dad,
    S = G.S;
  yield secs(1.2);
  pose(d, 'bend', { k: 60, z: 0.7 });
  nudge(d, { cr: 14, lean: 0.8, hFx: S.wrench.x - d.x, hFy: -6 }, { k: 50 });
  d.face = 'strain';
  yield secs(1.2);
  S.wrench = null;
  d.tool = true;
  d.f = 1;
  yield* dadWork();
}
// the cap comes out of her back pocket. first the hair gets what it deserves, then the cap goes on, backwards, and gets one tug
function* ruffle() {
  const v = G.cleo,
    j = G.jess;
  if (j.x > v.x - 66) {
    jump(j, 60);
    glide(j, v.x - 66, 0.3, 'out');
    yield secs(0.34);
  } // a step of room first: her elbow is about to be everywhere
  j.gaze = spot(j, 30, -20);
  pose(j, 'ruffle', { k: 170, z: 0.42 });
  nudge(j, { hBx: -9, hBy: -43 }, { k: 170, z: 0.5 }); // the other hand stays in its pocket
  j.face = 'happy';
  v.gaze = { who: j };
  yield secs(0.26);
  j.ruf = RT;
  for (let i = 0; i < 6; i++) {
    nudge(j, { hFx: i % 2 ? 11 : -3, hFy: i % 2 ? -99 : -101, ht: i % 2 ? 0.3 : 0.16, hx: i % 2 ? 1.5 : -1.5 }, { k: 520, z: 0.45 });
    yield secs(0.11);
  } // a hand through her hair, hard, both ways
  j.face = 'grin';
  j.gaze = { who: v, until: RT + 1 };
  pose(j, 'slouch', { k: 110, z: 0.45 });
  yield secs(0.5);
}
// on the way, jess keeps trying to get her heel in. she stops, she hops, she gives up, she runs to catch up
function* jessHeel() {
  const j = G.jess;
  for (let n = 0; ; n++) {
    yield secs(2.4 + n * 0.8);
    if (!j.follow) return;
    if (!j.moving) continue;
    j.hold = true;
    j.moving = false;
    j.vx = 0;
    pose(j, 'tug', { k: 220, z: 0.45 });
    nudge(j, { hFx: 22, hFy: -62 });
    j.face = 'effort';
    j.gaze = spot(j, 16, -6);
    jump(j, 60);
    yield secs(0.5);
    Snd.sfx('squeak');
    nudge(j, { lean: 0.4 }, { k: 160, z: 0.35 });
    yield secs(0.4);
    pose(j, 'slouch', { k: 120 });
    j.face = 'smug';
    j.gaze = null;
    yield secs(0.25);
    j.hold = false;
    if (n >= 1) return;
  }
}
// a bit further on: whose story this is. the big moment, a car, the wind, and a flyer. then the scene closes
function* storyBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  act(j, null);
  j.hold = false;
  pose(j, 'slouch', { k: 120 });
  S.quiet = true; // no heel business now, and nothing of yours chiming in
  yield secs(0.3);
  fresh();
  v.face = 'smile';
  v.gaze = { x: v.x + 80, y: -60, until: RT + 1.2 };
  yield narr(T.thisIs, { gap: 0.15 });
  // jess, right in her space
  j.gap = 30;
  j.face = 'smug';
  j.gaze = { who: v };
  pose(j, 'tease', { k: 200, z: 0.42 });
  kick(j, 0.08);
  v.gaze = { who: j, until: RT + 1 };
  v.face = 'flat';
  yield say(j, 'andJess');
  yield secs(0.35); // a look. she carries on anyway
  pose(j, 'stand', { k: 110 });
  j.face = 'grin';
  j.gap = 40;
  v.face = 'smug';
  v.gaze = { x: v.x + 90, y: -110, until: RT + 1.6 };
  nudge(v, { ht: -0.1 }, { k: 90 });
  yield narr(T.myStory, { gap: 0.1 });
  // a shove
  j.gap = 30;
  j.face = 'annoyed';
  pose(j, 'shove', { k: 260, z: 0.5 });
  yield secs(0.16);
  j.face = 'yell';
  kick(v, 0.2);
  pose(v, 'shoved', { k: 300, z: 0.3 });
  v.face = 'wide';
  glide(v, v.x + 15, 0.28, 'out');
  Snd.sfx('step');
  say(j, 'ourStory');
  yield secs(0.4);
  pose(v, 'pocket', { k: 110 });
  v.face = 'flat';
  j.face = 'smug';
  j.gap = 40;
  yield secs(0.5);
  pose(j, 'stand', { k: 120 });
  yield secs(0.6);
  // they get where they're going (or you stop): she stops walking
  {
    const t0 = RT;
    yield until(() => v.x >= G.stopX - 4 || (!v.moving && RT - t0 > 0.6) || RT - t0 > 8);
  }
  G.lock = true;
  G.ptr = G.target = null;
  yield until(() => !v.moving);
  j.follow = false;
  j.moving = false;
  j.vx = 0;
  j.f = 1;
  for (const q of G.said) if (q.a === j) q.dur = Math.min(q.dur, RT - q.t0); // jess's line clears before the big moment
  // one decisive step away from her. she stops
  G.view = { x0: v.x - 90, x1: v.x + 66, top: 180, zin: 1.7 };
  v.f = 1;
  v.gaze = null;
  yield secs(0.2);
  v.moving = true;
  v.vx = 60;
  glide(v, v.x + 18, 0.4, 'io');
  yield secs(0.4);
  v.moving = false;
  v.vx = 0;
  kick(v, -0.08);
  Snd.sfx('step');
  j.gaze = { who: v };
  yield secs(0.25);
  // the wind-up: down, head down, arms in. and hold it
  fresh();
  pose(v, 'crouch', { k: 150, z: 0.65 });
  v.face = 'shut';
  yield secs(0.3);
  j.face = 'skept';
  nudge(j, { lean: -0.08, ht: 0.12 }, { k: 90 });
  yield secs(0.6); // ...what are you doing
  // SNAP: up into it. turned to you, a fist at the sky, eyes shut, so sure
  pose(v, 'hero', { k: 480, z: 0.3 });
  kick(v, 0.28);
  jump(v, 70);
  v.face = 'heroShut';
  Snd.sfx('swish');
  yield secs(0.22);
  Snd.sfx('stamp');
  narr(T.my, { big: 1.7, rot: -0.09, dur: 0.3 });
  yield secs(0.7);
  narr(T.story, { big: 1.7, rot: -0.09, dur: 0.45 });
  yield secs(0.22);
  // right on the word: a car
  {
    const cw = G.cam + G.viewW,
      z = -40,
      s = dS(z);
    G.car = { t0: RT, z, dur: 0.8, x0: camC() + (cw + 150 - camC()) / s, x1: camC() + (G.cam - 260 - camC()) / s };
  }
  Snd.sfx('whoosh');
  yield secs(0.34);
  fresh(true);
  // its wind, a beat later. she holds the pose against it. this second is the poster
  yield secs(0.08);
  tween(G.wind, 'x', -1, 0.22, 'out');
  tween(G, 'push', 0.3, 0.9, 'io');
  tween(G, 'starB', 1.6, 0.4);
  tween(G.view, 'x0', v.x - 62, 0.9, 'io');
  tween(G.view, 'x1', v.x + 72, 0.9, 'io');
  spawnLeaves(v.x, 13);
  Snd.sfx('rustle');
  j.face = 'wide';
  pose(j, 'wow', { k: 150, z: 0.4 });
  kick(j, 0.1);
  yield secs(0.9);
  G.car = null;
  j.face = 'grin';
  nudge(j, { ht: -0.16 }, { k: 80 }); // okay. that's cool
  // and on the tail of it, a sheet of paper
  {
    const h = headAt(v);
    G.fly = { t0: RT, dur: 0.62, x0: G.cam + G.viewW + 30, y0: h.y - 60 };
  }
  yield secs(0.62);
  // splat
  G.fly = null;
  v.paper = { peel: 0, off: 0, stuck: true };
  Snd.sfx('splat');
  {
    const h = headAt(v);
    noise(FX.splat, h.x + 26, h.y - 30, { sz: 1.2 });
  }
  kick(v, -0.1);
  nudge(v, { ht: -0.44 }, { k: 320, z: 0.3 });
  tween(G.wind, 'x', 0, 0.1, 'out');
  tween(G, 'starB', 0, 0.4);
  Music.duck = 0.1;
  j.face = 'wide';
  yield secs(0.18);
  nudge(v, { ht: -0.3 }, { k: 160, z: 0.5 });
  v.face = 'shut'; // frozen in it
  tween(G, 'push', 0.12, 1.6, 'io');
  tween(G.view, 'x0', v.x - 96, 1.6, 'io');
  tween(G.view, 'x1', v.x + 60, 1.6, 'io'); // and the camera eases back, slowly, so you can see jess
  // nothing. nobody says anything. a last leaf comes down
  {
    const l = G.leaves.find(l => l.mode === 'fall' || l.mode === 'swirl');
    if (l) {
      const h = headAt(v);
      Object.assign(l, { mode: 'head', x: h.x + 10, y: h.y - 120, z: 0, vx0: 0 });
    }
  }
  yield secs(0.55);
  j.face = 'hold';
  pose(j, 'lip', { k: 120, z: 0.5 });
  for (let i = 0; i < 4; i++) {
    kick(j, 0.035);
    yield secs(0.24);
  } // she is not laughing
  if (!v.paper.pulled) yield* invite('pull the flyer off', () => headAt(v), 3.4);
  v.paper.stuck = false;
  if (v.paper.pulled) {
    // If you take it off first, Jess reads it over Cleo's shoulder.
    Snd.sfx('peel');
    tween(v.paper, 'off', 1, 0.15, 'out');
    pose(v, 'peel', { k: 240, z: 0.5 });
    kick(v, 0.12);
    v.face = 'dead';
    v.damp = 1;
    yield secs(0.16);
    v.paper = null;
    v.flyer = true;
    pose(v, 'peeled', { k: 155, z: 0.6 });
    j.gaze = spot(v, 18, -57);
    j.face = 'wide';
    pose(j, 'peek', { k: 130, z: 0.55 });
    glide(j, v.x - 31, 0.37, 'io');
    yield secs(0.47);
    yield say(j, 'pizza');
    pose(j, 'stand', { k: 110 });
    j.face = 'grin';
    glide(j, v.x - 51, 0.4, 'io');
    yield secs(0.43);
  } else {
    // jess leans in and reads it
    j.face = 'flat';
    j.gaze = spot(v, 12, -82);
    pose(j, 'peek', { k: 150, z: 0.5 });
    glide(j, v.x - 50, 0.35, 'io');
    yield secs(0.4);
    tween(v.paper, 'peel', 1, 0.25, 'out');
    Snd.sfx('rub');
    yield secs(0.3);
    yield say(j, 'pizza');
    tween(v.paper, 'peel', 0, 0.15);
    pose(j, 'stand', { k: 110 });
    glide(j, v.x - 60, 0.4, 'io');
    j.face = 'hold';
    j.gaze = { who: v };
    yield secs(0.45);
    say(v, 'mmf');
    kick(v, 0.05);
    yield held(1);
    // she peels it off. slowly
    pose(v, 'peel', { k: 50, z: 0.8 });
    yield secs(0.6);
    tween(v.paper, 'off', 1, 1.2, 'in');
    Snd.sfx('peel');
    yield secs(0.75);
    v.face = 'dead';
    v.damp = 1;
    yield secs(0.5);
    v.paper = null;
    v.flyer = true;
    pose(v, 'peeled', { k: 90, z: 0.6 });
    yield secs(0.7);
  }
  yield narr(T.fine, { gap: 0.5 });
  // jess grins, and bumps her
  j.face = 'happy';
  pose(j, 'bump', { k: 280, z: 0.4 });
  glide(j, v.x - 32, 0.16, 'out');
  yield secs(0.15);
  kick(v, 0.2);
  glide(v, v.x + 10, 0.25, 'out');
  pose(v, 'shoved', { k: 220, z: 0.4 });
  Snd.sfx('step');
  yield secs(0.3);
  v.face = 'smile';
  v.flyer = false;
  j.flyer = true;
  pose(j, 'keep', { k: 180, z: 0.45 });
  glide(j, v.x - 52, 0.3, 'io');
  say(j, 'keep');
  pose(v, 'pocket', { k: 100 });
  yield held(1.3, 0.8);
  // and on they go
  S.quiet = false;
  Music.duck = 1;
  tween(G, 'push', 0, 1.5, 'io');
  pose(j, 'slouch', { k: 100 });
  j.flyer = false;
  j.follow = true;
  G.view = null;
  G.stopX = null;
  G.target = v.x + 200;
  side(function* () {
    yield secs(1.5);
    tween(v, 'damp', 0, 4);
  });
  yield secs(1.45);
  yield* pizzaWalk();
}

// place-bound beats: they start when cleo gets there. `stop` is where she stops on her own until the beat lets go
function mkTriggers() {
  return [
    { x: 70, run: jobBeat },
    { x: X.lamp1 - 50, run: lampBeat },
    { x: X.crack + 12, run: crackBeat },
    { x: X.lamp2 - 170, run: houseBeat },
    { x: X.gStop - 190, run: garageBeat, stop: X.gStop },
    { x: X.yard - 3, run: yellBeat },
    { x: X.yard - 3, run: runBeat },
    { x: X.yard - 3, run: doorBeat },
    { x: X.yard - 3, run: byeBeat },
    { x: X.story, run: storyBeat, stop: X.plant },
    ...nightStops()
  ];
}
function stepTriggers() {
  const vx = G.cleo.x;
  for (const t of G.triggers)
    if (!t.fired && vx >= t.x) {
      t.fired = true;
      if (t.stop != null) G.stopX = t.stop;
      run(t.run);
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

// ---------- small things on the street: the crack she hops, the pebble she kicks, the wrench he drops ----------
function stepStreet(dt) {
  const v = G.cleo,
    b = G.peb,
    S = G.S;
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
        if (v.face === 'smile') v.face = 'flat';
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
  const w = S.wrench;
  if (w && (w.h > 0 || w.v)) {
    w.v -= 900 * dt;
    w.h += w.v * dt;
    w.r += dt * 9;
    if (w.h <= 0) {
      w.h = 0;
      if (w.v < -120) {
        w.v = -w.v * 0.3;
        Snd.sfx('clank');
      } else {
        w.v = 0;
        w.r = 0.05;
      }
    }
  }
}
