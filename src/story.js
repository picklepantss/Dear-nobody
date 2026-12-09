'use strict';
// one evening. cleo walks to jess's, jess comes out, and they set off for the ice cream truck at the park. on the way: toby.
// out loud, everybody talks over their own heads (say). cleo's handwriting along the page (narr) is kept for later; tonight only the last line is written.
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work, jess's heel.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  // cleo, to you. handwriting. the walk is quiet now: only the end of the page is written
  tbc: '(to be continued.)'
};
const TC = {
  // out loud: [who, words]
  hiMr: ['cleo', 'hi mr. pickett.'],
  hiCleo: ['dad', 'hi, cleopatra.'],
  upstairs: ['dad', 'she said two minutes. an hour ago.'],
  jess: ['cleo', 'JESS!'],
  coming: ['jess', "i'm coming, i'm coming!"],
  small: ['jess', 'ugh. this shoe is too small.'],
  hurry: ['cleo', "hurry up. we'll miss the ice cream truck."],
  wont: ['jess', "we won't miss it."],
  untie: ['cleo', 'just untie it first.'],
  longer: ['jess', 'that takes longer.'],
  done: ['jess', 'done.'],
  notOn: ['cleo', "that's not on."],
  enough: ['jess', "it's on enough."],
  byeDad: ['jess', 'bye dad!'],
  byeMr: ['cleo', 'bye mr. pickett!'],
  dBye: ['dad', 'bye girls. home by nine.'],
  ditch: ['jess', 'wanna ding dong ditch toby?'],
  um: ['cleo', 'um.'],
  dunno: ['cleo', "i don't know."],
  oneRing: ['jess', 'come on. one ring.'],
  raah: ['toby', 'RAAAH!'],
  aahC: ['cleo', 'AAH!'],
  aahJ: ['jess', 'AAH!'],
  gotYou: ['toby', 'got you! i got you!'],
  vHm: ['cleo', 'hm?'],
  vWhat: ['cleo', 'what.'],
  jWhat: ['jess', 'what?'],
  jHey: ['jess', 'hey!'],
  dHm: ['dad', 'hm?'],
  dWho: ['dad', 'who goes there.'],
  // the dog next door (not recorded yet: written lines, held long enough to read)
  ohHi: ['jess', 'oh, hi.'],
  noTime: ['cleo', "jess. we don't have time."],
  oneThrow: ['jess', 'one throw.'],
  myGo: ['jess', 'my go.'],
  okWow: ['jess', 'okay, wow.'],
  byeDog: ['jess', 'bye, dog.'],
  // toby's secret, and mrs. klein's (not recorded yet)
  secret: ['toby', 'wanna see something?'],
  jWhat2: ['jess', 'what.'],
  secret2: ['toby', "it's a secret."],
  kHouse: ['cleo', "that's mrs. klein's house."],
  treeH: ['toby', "she's got a tree house."],
  teacher: ['cleo', "she's our teacher."],
  cool: ['jess', 'cool.']
};
const FX = { thud: 'thud.', thump: 'thump', crash: 'bang!', psst: 'pssht.', tink: 'tink.' }; // noises, written where they happen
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
  for (const a of [G.cleo, G.jess, G.dad, G.toby]) {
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
  G.hint = { text: 'touch the street. she walks there.', after: RT + 0.6, done: () => v.x > 50 };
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
  fresh();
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
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'hand' } }; // one on already. that's most of the way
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
// the door flies open, she comes out with one shoe on and the other in her hand, and puts it on, very badly, all the way down the path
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
  // out of the door: one leap onto the porch boards (her feet at the porch's height, HOUSE.dn), and she lands in a skid
  const yP = HOUSE.dn;
  Object.assign(j, { born: true, inside: false, x: dc, y: yP, z: zh - 3, f: 1, gaze: { who: v }, gl: null, hop: 0, hv: 0, moving: false, vx: 0 });
  pose(j, 'burst', { snap: true });
  j.face = 'yell';
  jump(j, 200);
  glide(j, dc - 3, 0.41, 'lin', yP, Z.porch + 11); // she only travels while she's in the air
  v.f = -1;
  pose(v, 'back', { k: 240, z: 0.4 });
  v.face = 'wide';
  jump(v, 160);
  kick(v, 0.2);
  glide(v, v.x + 9, 0.34, 'out');
  v.gaze = { who: j };
  yield until(() => j.hop <= 0 && j.hv <= 0 && !j.gl);
  pose(j, 'skid', { k: 300, z: 0.38 });
  glide(j, dc - 5, 0.24, 'out', yP, Z.porch + 7); // a skid on the boards: the one time the feet are meant to slide
  j.face = 'wide';
  Snd.sfx('stamp');
  puff(j.x, 3, j.z, j.y);
  yield secs(0.4); // brakes
  pose(v, 'pocket', { k: 100 });
  v.face = 'flat';
  // the other shoe. she looks at it, crouches for it, brings her foot up and the shoe down. it doesn't want to
  j.gaze = spot(j, 20, -10);
  j.face = 'effort';
  pose(j, 'reach', { k: 150, z: 0.55 });
  yield secs(0.4);
  j.shoes.F = { st: 'foot', on: 0.1, crush: 0 };
  Snd.sfx('squeak');
  tween(j.shoes.F, 'on', 0.35, 0.4);
  yield secs(0.3);
  j.face = 'strain';
  say(j, 'small');
  side(function* () {
    yield secs(0.7);
    pose(v, 'watch', { k: 160, z: 0.5 }); // the sleeve back, a look at her watch
    v.gaze = spot(v, 15 * v.f, -61);
    yield secs(0.15);
    v.watch = true;
    yield secs(0.85);
    v.gaze = { who: j };
    v.face = 'annoyed';
    yield secs(0.25);
    v.watch = false;
    pose(v, 'small', { k: 120, z: 0.55 });
  });
  yield held(0.5, 0.25);
  // she's on one foot, so she may as well travel: down the two porch steps, one hop each, the half-on shoe held up off the ground
  j.face = 'panic';
  j.gaze = spot(j, 14, 16);
  pose(j, 'hopC', { k: 200, z: 0.45 });
  nudge(j, { lean: 0.42, hFy: -64, hBy: -82 }, { k: 200, z: 0.45 }); // the edge of the porch. a look down. a wobble
  yield secs(0.3);
  yield* hop1(j, 1175, -12, 201, 125, { wait: 0.1, down: { lean: 0.44, hBy: -84, hFy: -52 } }); // the top step
  j.gaze = spot(j, 14, 14);
  yield secs(0.16);
  yield* hop1(j, 1171, 0, 192, 120, { wait: 0.1, down: { lean: 0.08, hFy: -76 } }); // the bottom one
  G.view = VIEW.bye; // off the steps and coming toward us: the camera eases back in to where it lives, and keeps her in the frame
  v.face = 'flat';
  say(v, 'hurry');
  side(function* () {
    yield secs(0.35);
    for (let i = 0; i < 2; i++) {
      pose(v, 'beckon', { k: 220, z: 0.5 }); // come on. come on
      yield secs(0.26);
      pose(v, 'beckon2', { k: 220, z: 0.5 });
      yield secs(0.26);
    }
    pose(v, 'pocket', { k: 90, z: 0.6 });
  });
  // and down the path toward us: small lopsided hops, wobbling inside the path's edges (on its own plane the path runs straight at x 1146..1200)
  j.face = 'effort';
  const run = [
    [1175, 170, 140, 0.1, { lean: 0.34, hBy: -64 }],
    [1170, 148, 145, 0.08, { lean: 0.12, hFy: -70 }],
    [1176, 126, 145, 0.12, { lean: 0.3, hBy: -72 }]
  ];
  const path = function* (L) {
    for (const [x, z, hv, w, dn] of L) {
      j.gaze = spot(j, 16, 12);
      yield* hop1(j, x, 0, z, hv, { wait: w, down: dn });
      yield secs(0.04);
    }
  };
  yield* path(run);
  // the stumble: a short one, she pitches forward, the arm goes round, and a quick hop to catch herself
  j.face = 'wide';
  yield* hop1(j, 1172, 0, 117, 112, { wait: 0.08, land: 'stumble' });
  kick(j, -0.15);
  yield secs(0.16);
  j.face = 'panic';
  yield* hop1(j, 1167, 0, 104, 118, { wait: 0.03, crouch: 'stumble', down: { lean: -0.12, hFy: -84, hBy: -60 } });
  yield secs(0.12);
  j.face = 'effort';
  yield* path([[1174, 86, 140, 0.1, { lean: 0.26 }]]);
  // nearly: mid-hop, both hands go down to the heel and pull. it goes on... and slips off again as she lands
  j.face = 'strain';
  j.gaze = spot(j, 16, -12);
  pose(j, 'hopC', { k: 240, z: 0.5 });
  yield secs(0.12);
  pose(j, 'hopFix', { k: 260, z: 0.45 });
  jump(j, 160);
  glide(j, 1172, 0.33, 'lin', 0, 77);
  Snd.sfx('squeak');
  tween(j.shoes.F, 'on', 0.62, 0.22);
  yield until(() => j.hop <= 0 && j.hv <= 0 && !j.gl);
  pose(j, 'hopLand', { k: 300, z: 0.4 });
  nudge(j, { lean: 0.36, hBy: -70 }, { k: 300, z: 0.4 });
  Snd.sfx('step');
  puff(j.x, 2, j.z);
  tween(j.shoes.F, 'on', 0.42, 0.16);
  j.face = 'effort';
  yield secs(0.22);
  yield* path([
    [1177, 62, 145, 0.1, { lean: 0.16, hFy: -72 }],
    [1171, 41, 148, 0.08, { lean: 0.34, hBy: -66 }],
    [1177, 21, 142, 0.1, { lean: 0.2 }]
  ]);
  // off the end of the path onto the pavement, and the mailbox saves her. a hand on it, from the pavement
  j.gaze = { x: v.x, y: -80 };
  j.face = 'panic';
  yield* hop1(j, 1193, 0, 0, 150, { wait: 0.1, land: 'lean' });
  const mx = () => proj(X.mail - 6, 0, Z.mail).x - j.x; // the mailbox stands a little behind the pavement: reach to where it shows, from her plane
  pose(j, 'lean', { k: 240, z: 0.4 });
  nudge(j, { hFx: mx(), hFy: -63 }, { k: 260, z: 0.4 });
  S.mailWob = RT;
  Snd.sfx('clunk');
  kick(j, -0.12);
  yield held(0.3, 0.3);
  j.face = 'grin';
  j.gaze = { x: v.x, y: -80, until: RT + 0.8 };
  say(j, 'wont');
  yield held(0.5, 0.3);
  // tug. tug. cleo watches, and has a better idea
  j.gaze = spot(j, 18, -10);
  j.face = 'strain';
  const tug = function* (n, to) {
    for (let i = 0; i < n; i++) {
      pose(j, 'tug', { k: 320, z: 0.4 });
      nudge(j, { hFx: mx(), hFy: -61 }, { k: 320 });
      Snd.sfx('squeak');
      tween(j.shoes.F, 'on', Math.min(to, j.shoes.F.on + 0.08), 0.2);
      yield secs(0.24);
      pose(j, 'tug2', { k: 320, z: 0.4 });
      nudge(j, { hFx: mx(), hFy: -63 }, { k: 320 });
      yield secs(0.3);
    }
  };
  yield* tug(2, 0.6);
  v.gaze = Object.assign(spot(j, 12, 0), { until: RT + 1.6 });
  nudge(v, { ht: 0.06, lean: -0.02 }, { k: 160, z: 0.5 }); // a breath in first
  side(function* () {
    yield secs(0.15);
    pose(v, 'pointDn', { k: 170, z: 0.5 }); // just untie it: there
    yield secs(1.5);
    pose(v, 'pocket', { k: 90, z: 0.6 });
  });
  yield secs(0.15);
  say(v, 'untie');
  yield* tug(1, 0.66);
  yield held(0.1, 0.3);
  say(j, 'longer'); // she doesn't even look up
  yield* tug(2, 0.74);
  yield held(0.1, 0.25);
  // it won't go. knee up, wait for it, and she stands on the back of it instead
  pose(j, 'stampUp', { k: 200, z: 0.5 });
  nudge(j, { hFx: mx(), hFy: -64 });
  j.face = 'effort';
  yield secs(0.42);
  pose(j, 'stamp', { k: 700, z: 0.35 });
  nudge(j, { hFx: mx(), hFy: -61 }, { k: 700, z: 0.35 });
  yield secs(0.07);
  j.shoes.F.on = 1;
  j.shoes.F.crush = 1;
  kick(j, -0.3);
  Snd.sfx('stamp');
  puff(j.x + 13, 5, j.z);
  S.mailWob = RT;
  yield secs(0.35);
  // on. more or less
  j.face = 'happy';
  j.gaze = { x: v.x, y: -80 };
  pose(j, 'slouch', { k: 130, z: 0.42 });
  say(j, 'done');
  yield held(0.7, 0.6);
  v.gaze = Object.assign(spot(j, 12, 0), { until: RT + 2.2 });
  v.face = 'flat';
  pose(v, 'peer', { k: 70, z: 0.6 }); // she leans in and looks down at it. slowly
  yield secs(0.7); // cleo has seen the heel
  v.face = 'skept';
  say(v, 'notOn');
  yield held(0.3, 0.3);
  pose(v, 'pocket', { k: 90, z: 0.6 }); // and straightens up
  j.face = 'smug';
  nudge(j, { lean: -0.18, ht: -0.1 }, { k: 110 });
  say(j, 'enough');
  yield held(0.3, 0.1);
  pose(v, 'pocket', { k: 100 }); // she's on the pavement already, by the mailbox. nothing left to fix
}
// bye to the dad. he doesn't look up
function* byeBeat() {
  const v = G.cleo,
    j = G.jess,
    d = G.dad;
  G.view = VIEW.bye;
  if (Math.abs(j.x - v.x) < 44) glide(j, v.x - 44, 0.3, 'io'); // room between them, so both read
  j.f = -1;
  j.gaze = { who: d };
  pose(j, 'wave', { k: 160, z: 0.4 });
  j.face = 'grin';
  say(j, 'byeDad'); // over her shoulder, on her way
  yield held(0.3, 0.12);
  v.f = -1; // round to the garage
  v.gaze = { who: d };
  pose(v, 'small', { k: 200, z: 0.5 }); // a little dip before the hand goes up
  yield secs(0.14);
  pose(v, 'wave', { k: 150, z: 0.42 });
  v.face = 'smile';
  say(v, 'byeMr');
  yield held(0.9);
  pose(v, 'pocket', { k: 100 });
  pose(j, 'slouch', { k: 100 });
  yield until(() => d.pose === 'turn' || d.pose === 'bend'); // he waits for a good moment in his work, which is any moment
  G.view = VIEW.byeDad;
  yield secs(1.3);
  yield say(d, 'dBye'); // and keeps on at the bike
  G.view = VIEW.bye;
  yield secs(0.6);
  v.f = 1;
  j.f = 1;
  v.gaze = { x: j.x, y: -85, until: RT + 1 };
  j.gaze = { x: v.x, y: -85, until: RT + 1 };
  v.face = 'grin';
  j.face = 'laugh';
  jump(j, 60);
  yield secs(0.9); // a look between them
  v.face = 'flat';
  j.face = 'grin';
  yield* ruffle();
  yield until(() => RT - G.zt.t0 >= G.zt.dur); // the camera is home before her feet are yours again
  G.lock = false;
  G.view = null;
  j.follow = true;
  act(j, jessHeel);
  G.hint = { text: 'walk on.', after: RT + 2.5, done: () => v.x > X.yard + 60 };
}
// a hand through her hair, hard. that's her ready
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
    if (!j.follow || G.endT) return;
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
// ---------- on the way: a can of soda ----------
// a few drops of it, from (x, y) on the pavement's plane: n of them, up and out (ang: which way, spread: how wide), fast or slow
function fizz(x, y, n, ang, spread, v0, v1) {
  for (let i = 0; i < n; i++) {
    const a = ang + (Math.random() - 0.5) * spread,
      sp = lerp(v0, v1, Math.random());
    G.drops.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: RT, w: 1.2 + Math.random() * 1.1, sd: 4500 + ((Math.random() * 400) | 0) });
  }
}
const canAt = (a, dx, dy) => (a.canM ? a.canM.transformPoint(new DOMPoint(dx || 0, dy || 0)) : headAt(a)); // a point on the can in her hand, on the pavement's plane
// out of her back pocket, it's been there all day. it opens with a crack and a hiss, and she drinks it as they go
function* sodaBeat() {
  const v = G.cleo,
    j = G.jess;
  yield until(() => !j.hold);
  act(j, null);
  j.face = 'flat';
  j.gaze = null;
  pose(j, 'canBack', { k: 150, z: 0.5 });
  yield secs(0.5);
  j.can = { in: 'B' };
  Snd.sfx('rub');
  j.face = 'grin';
  pose(j, 'canUp', { k: 170, z: 0.45 });
  yield secs(0.3);
  j.gaze = Object.assign(spot(j, 16, -58), { until: RT + 1.2 });
  j.can.in = 'F';
  yield secs(0.2);
  pose(j, 'canOpen', { k: 220, z: 0.45 });
  yield secs(0.35);
  // crack
  j.can.open = true;
  Snd.sfx('crack');
  kick(j, 0.08);
  nudge(j, { ht: 0.3, hBy: -71, hBx: 10 }, { k: 420, z: 0.35 });
  {
    const q = canAt(j, 0.8, -5.5);
    fizz(q.x, q.y, 7, -Math.PI / 2, 0.9, 40, 110);
    noise(FX.psst, q.x + 22 * j.f, q.y - 4, { sz: 0.75 });
  }
  v.gaze = { who: j, until: RT + 1.1 };
  v.face = 'smile';
  j.face = 'happy';
  yield secs(0.5);
  pose(j, 'canHold', { k: 130, z: 0.5 });
  yield secs(0.5);
  v.face = 'flat';
  act(j, sodaSips);
}
// a sip every few seconds: the can up, her head back, two gulps, ahh
function* sodaSips() {
  const j = G.jess;
  for (let n = 0; ; n++) {
    yield secs(n ? 2.4 + Math.random() * 1.6 : 0.4);
    if (!j.can || !j.can.open || G.S.toby) return;
    pose(j, 'sip', { k: 130, z: 0.5 });
    j.gaze = null;
    yield secs(0.3);
    j.face = 'shut';
    for (let i = 0; i < 2; i++) {
      Snd.sfx('gulp');
      kick(j, 0.035);
      nudge(j, { ct: -1.4 - i * 0.08 }, { k: 130, z: 0.5 });
      yield secs(0.3);
    }
    pose(j, 'canHold', { k: 120, z: 0.45 });
    j.face = 'happy';
    yield secs(0.5);
    j.face = 'grin';
  }
}

// ---------- toby's house: a bush, a doorbell, and an idea ----------
function* tobyBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S;
  G.lock = true;
  G.target = X.tStop; // she stops here by herself
  Object.assign(t, { born: true, x: X.bush - 14, z: Z.bush + 10, f: 1, gl: null });
  pose(t, 'hide', { snap: true });
  t.face = 'smug';
  {
    const t0 = RT;
    yield until(() => (!v.moving && Math.abs(v.x - X.tStop) < 4) || RT - t0 > 8);
  }
  G.target = null;
  S.toby = true; // no more sips: the next one is the last
  G.view = VIEW.toby;
  yield until(() => j.pose !== 'sip');
  act(j, null);
  j.follow = false;
  if (Math.abs(j.x - (X.tStop - 66)) > 3) {
    j.f = j.x < X.tStop - 66 ? 1 : -1;
    yield* walkTo(j, X.tStop - 66, 0, 0.45);
  }
  j.z = 0; // on the pavement, beside her
  j.f = 1;
  v.f = 1;
  pose(j, 'canHold', { k: 110 });
  const door = { x: X.toby + 136, y: -110, z: Z.house };
  v.gaze = door;
  j.gaze = door;
  yield secs(0.9); // toby's house
  // jess has an idea
  j.gaze = { who: v };
  j.face = 'smug';
  pose(j, 'scheme', { k: 160, z: 0.45 });
  yield secs(0.3);
  v.gaze = { who: j };
  say(j, 'ditch');
  yield held(0.6, 0.7);
  // cleo looks at the house. a long look
  v.gaze = door;
  v.face = 'worry';
  pose(v, 'unsure', { k: 80, z: 0.6 });
  j.face = 'grin';
  pose(j, 'canHold', { k: 110 });
  yield secs(1.3);
  say(v, 'um');
  yield held(1.3, 1.2); // nothing else comes. jess waits
  nudge(v, { ht: 0.16 }, { k: 70 });
  v.gaze = { x: v.x + 30, y: -20, until: RT + 1.2 };
  say(v, 'dunno');
  yield held(0.3, 0.35);
  // come on
  pose(j, 'nudge', { k: 260, z: 0.4 }); // the can held out at the door. come on
  j.face = 'grin';
  kick(j, 0.08);
  yield secs(0.14);
  v.gaze = { who: j, until: RT + 1.5 };
  say(j, 'oneRing');
  yield secs(0.5);
  pose(j, 'canHold', { k: 120 });
  // behind them, the bush. something in it
  S.bushT = RT;
  S.bushA = 0.65;
  Snd.sfx('bush');
  pose(t, 'peek', { k: 120, z: 0.5 });
  yield secs(0.35);
  pose(t, 'hide', { k: 140, z: 0.5 });
  yield held(0.3, 0.35);
  // cleo looks at the door. a breath. she's going to say yes
  v.gaze = door;
  v.face = 'flat';
  pose(v, 'inhale', { k: 90, z: 0.6 });
  j.face = 'smug';
  yield secs(0.55);
  // RAAAH
  pose(t, 'dip', { k: 300, z: 0.5 });
  t.face = 'grin';
  yield secs(0.14);
  t.face = 'yell';
  pose(t, 'pounce', { k: 520, z: 0.32 });
  jump(t, 330);
  kick(t, 0.2);
  glide(t, X.bush - 8, 0.14, 'out', 0, Z.bush + 10);
  S.bushT = RT;
  S.bushA = 1.8;
  Snd.sfx('rustle');
  bushLeaves(14);
  say(t, 'raah');
  const raahEnd = RT + (voDur(voKey('toby:' + TC.raah[1])) || 0);
  yield secs(0.14);
  glide(t, X.tStop - 124, 0.5, 'out', 0, 5);
  // the girls: a flinch, then out of their skins
  pose(v, 'flinch', { k: 700, z: 0.5 });
  pose(j, 'flinch', { k: 700, z: 0.5 });
  v.face = 'wide';
  j.face = 'wide';
  kick(v, -0.2);
  kick(j, -0.2);
  yield secs(0.07);
  pose(v, 'scared', { k: 520, z: 0.3 });
  pose(j, 'jolt', { k: 560, z: 0.3 });
  v.face = 'panic';
  j.face = 'panic';
  jump(v, 300);
  jump(j, 330);
  glide(v, v.x + 12, 0.5, 'out');
  glide(j, j.x + 9, 0.5, 'out'); // away from it, whatever it is
  kick(v, 0.25);
  kick(j, 0.25);
  say(v, 'aahC');
  yield secs(0.05);
  say(j, 'aahJ');
  // the can: squeezed, and everywhere
  j.can.sq = 1;
  Snd.sfx('spray');
  {
    const q = canAt(j, 0, -5);
    fizz(q.x, q.y, 26, -Math.PI / 2 + 0.25, 1.1, 150, 360);
    G.flung = { x: q.x, h: -q.y, vx: -46, vh: 420, r: 0.3, vr: -14, z: 0, t0: RT };
  }
  j.can = null;
  side(function* () {
    for (let i = 0; i < 10; i++) {
      const f = G.flung;
      if (!f) return;
      fizz(f.x, -f.h, 4, -Math.PI / 2 + f.r, 1.6, 70, 220);
      yield secs(0.035);
    }
  }); // it keeps going, all the way up
  yield secs(0.12);
  v.f = -1;
  j.f = -1; // round, in the air, to see what it was
  v.gaze = { who: t };
  j.gaze = { who: t };
  yield until(() => t.hop <= 0 && t.hv <= 0);
  pose(t, 'land', { k: 320, z: 0.35 });
  t.face = 'grin';
  Snd.sfx('stamp');
  puff(t.x, 4, t.z);
  yield until(() => v.hop <= 0 && j.hop <= 0);
  pose(v, 'clutch', { k: 160, z: 0.4 });
  pose(j, 'drench', { k: 200, z: 0.4 });
  tween(j, 'wet', 1, 0.4, 'out');
  j.face = 'wide';
  side(function* () {
    for (let i = 0; i < 9 && !G.endT; i++) {
      yield secs(0.55);
      kick(v, 0.03); // her heart, going
    }
  });
  side(jessDrips);
  yield secs(0.3);
  // got you
  pose(t, 'point', { k: 260, z: 0.4 });
  t.face = 'laugh';
  kick(t, 0.12);
  jump(t, 70);
  yield until(() => RT >= raahEnd + 0.08); // he finishes his roar first
  say(t, 'gotYou');
  yield secs(0.5);
  act(t, tobyDance);
  j.face = 'dead';
  v.face = 'wide';
  // jess, slowly, lifts her arms away from her. they drip
  j.gaze = spot(j, 16 * j.f, -50);
  pose(j, 'lift', { k: 28, z: 0.8 });
  yield secs(1.3);
  // cleo, the hand still on her chest: a breath out, and her shoulders drop
  pose(v, 'inhale', { k: 90, z: 0.6 });
  nudge(v, { hFx: 6, hFy: -62, hBx: -2, hBy: -56 }, { k: 90, z: 0.6 });
  yield secs(0.45);
  pose(v, 'exhale', { k: 45, z: 0.75 });
  v.face = 'phew';
  yield held(0.2, 0.3);
  // her can, there on the pavement. then him
  {
    const f = G.flung;
    j.gaze = f ? { x: f.x, y: -2 } : spot(j, -14, -2);
  }
  nudge(j, { ht: 0.3 }, { k: 60, z: 0.7 });
  yield secs(1.0);
  j.gaze = { who: t };
  j.face = 'annoyed';
  nudge(j, { ht: 0.02 }, { k: 50, z: 0.7 });
  v.gaze = { who: j };
  v.face = 'flat';
  yield secs(0.9);
  run(secretBeat, true); // and toby has something to show them
}
// leaves, shaken out of the bush by somebody leaving it in a hurry
function bushLeaves(n) {
  const r = Math.random;
  for (let i = 0; i < n; i++)
    G.leaves.push({
      x: X.bush - 40 + r() * 80,
      y: -30 - r() * 40,
      z: Z.bush - 4 + r() * 8,
      vx0: (r() - 0.6) * 160,
      rot: r() * TAU,
      fl: r() * TAU,
      fs: 6 + r() * 8,
      sz: 4 + r() * 2.5,
      col: ['#a8c49a', '#b8cca8', '#c8b878'][i % 3],
      seed: 2200 + i,
      mode: 'fall',
      t0: RT + r() * 0.1
    });
}
// soda drips off her: her fringe, her chin, her fingers
function* jessDrips() {
  const j = G.jess;
  for (let i = 0; i < 40 && !G.endT; i++) {
    yield secs(0.22 + Math.random() * 0.35);
    const h = headAt(j),
      side = Math.random() < 0.6;
    G.drops.push({
      x: h.x + (side ? 6 + Math.random() * 8 : -6 + Math.random() * 18) * j.f,
      y: h.y + (side ? 12 : 30 + Math.random() * 30),
      vx: 0,
      vy: 20,
      t0: RT,
      w: 1.3,
      sd: 4900 + i
    });
    if (i % 3 === 0) Snd.sfx('drip');
  }
}
// got you, got you: a dance he has been saving for this
function* tobyDance() {
  const t = G.toby;
  for (let n = 0; ; n++) {
    pose(t, n % 2 ? 'dance2' : 'dance1', { k: 340, z: 0.38 });
    t.face = n % 4 < 2 ? 'laugh' : 'happy';
    jump(t, 85);
    kick(t, 0.1);
    yield secs(0.27);
    if (n % 6 === 5) {
      t.f = -t.f; // a turn, to the crowd
      pose(t, 'proud', { k: 260, z: 0.4 });
      jump(t, 60);
      yield secs(0.5);
      t.f = -t.f;
    }
  }
}

// ---------- small helpers for the walk to the park ----------
// rain the story brings in slowly. ?rain (the preview) keeps it at full from the start
function rainTo(v, dur) {
  if (!URLQ.has('rain')) tween(G.S, 'rain', v, dur);
}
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

// ---------- the dog next door: a ball, and two people who have somewhere to be ----------
// the dog trots (or tears) to x, z in its yard. it never leaves the yard
function* dogTo(x, z, sp) {
  const d = G.dog;
  x = clamp(x, X.dogF[0] + 14, X.dogF[1] - 14);
  z = clamp(z, Z.fence + 8, 200);
  d.T.sit = 0;
  d.T.bow = 0;
  d.T.nose = 0;
  yield frames(dt => {
    const dx = x - d.x,
      dz = z - d.z,
      L = Math.hypot(dx, dz);
    if (L < 1.5) {
      d.moving = false;
      d.vx = 0;
      return true;
    }
    const v = Math.min(sp, 40 + L * 4),
      st = Math.min(L, v * dt);
    d.x += (dx / L) * st;
    d.z += (dz / L) * st;
    d.moving = true;
    d.vx = v;
    if (Math.abs(dx) > L * 0.25) d.f = Math.sign(dx);
    return false;
  });
}
// the ball, out of somebody's hand: up, over the fence, into the yard. it comes down at about (tx, tz)
function throwBall(a, tx, tz, vh) {
  const q = a.handW || headAt(a),
    h0 = Math.max(4, -q.y),
    g = 700,
    T = (vh + Math.sqrt(vh * vh + 2 * g * h0)) / g;
  G.ball = { x: q.x, h: h0, z: a.z || 0, vx: (tx - q.x) / T, vz: (tz - (a.z || 0)) / T, vh, rot: 0, st: 'air', lx: tx, lz: tz };
  a.ball = null;
  Snd.sfx('swish');
}
// the ball by itself: in the air, a bounce or two on the grass, a roll, still. or being nosed under the fence (push: the story moves it)
function stepBall(dt) {
  const b = G.ball;
  if (!b || b.st === 'push' || b.st === 'still') return;
  if (b.st === 'air') {
    b.vh -= 700 * dt;
    b.h += b.vh * dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.rot += dt * 9;
    if (b.h <= 0) {
      b.h = 0;
      b.bn = true;
      if (b.vh < -90) {
        b.vh = -b.vh * 0.36;
        b.vx *= 0.55;
        b.vz *= 0.55;
        Snd.sfx('tick');
      } else {
        b.vh = 0;
        b.st = 'roll';
      }
    }
  } else {
    const k = Math.pow(0.1, dt);
    b.vx *= k;
    b.vz *= k;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.rot += (Math.hypot(b.vx, b.vz) * dt) / 4;
    if (Math.hypot(b.vx, b.vz) < 3) b.st = 'still';
  }
  if (b.st !== 'air' || b.bn) b.x = clamp(b.x, X.dogF[0] + 8, X.dogF[1] - 8); // out of a hand it can start off over the pavement, outside the yard: every throw comes down inside it
  b.z = clamp(b.z, b.st === 'air' ? -40 : Z.fence + 4, 185);
}
// the dog brings the ball back and noses it under the fence, onto the pavement at somebody's feet (at x). it ends up facing its way
function* dogBring(x, f, bz) {
  const d = G.dog,
    mx = x - 26 * f; // where it stands so its mouth is at x
  yield* dogTo(mx + 30 * f, 30, 200); // round, and in to the fence
  yield* dogTo(mx, 28, 120);
  d.f = f;
  d.T.nose = 1;
  d.wag = 1;
  yield secs(0.35);
  d.ball = false;
  const b = (G.ball = { x: d.x + 25 * f, h: 0, z: d.z - 2, st: 'push', rot: 0 });
  Snd.sfx('roll');
  tween(b, 'x', x, 0.7, 'out');
  tween(b, 'z', bz == null ? -3 : bz, 0.7, 'out');
  tween(b, 'rot', 4 * f, 0.7, 'out');
  yield secs(0.3);
  d.T.nose = 0;
  yield secs(0.4);
  b.st = 'still';
}
// after it: to where it's coming down, then to wherever it rolled, and picks it up. it never leaves its yard
function* dogGet() {
  const d = G.dog,
    t0 = RT;
  d.wag = 1;
  d.T.sit = d.T.bow = d.T.nose = d.T.up = 0;
  jump(d, 120); // off!
  yield frames(dt => {
    const b = G.ball;
    if (!b) return true;
    // which side it comes at the ball from: decided while it's still a way off, so it doesn't dither
    if (Math.abs(b.x - d.x) > 30) d.f = Math.sign(b.x - d.x);
    const tx = clamp(b.st === 'air' ? b.lx - 24 * d.f : b.x - 24 * d.f, X.dogF[0] + 14, X.dogF[1] - 14),
      tz = clamp(b.st === 'air' ? b.lz : b.z, Z.fence + 8, 200),
      dx = tx - d.x,
      dz = tz - d.z,
      L = Math.hypot(dx, dz);
    if ((b.st !== 'air' && b.h < 2 && L < 4) || (b.st !== 'air' && RT - t0 > 7)) {
      d.moving = false;
      d.vx = 0;
      return true;
    }
    const v = Math.min(210, 50 + L * 5),
      st = Math.min(L, v * dt);
    if (L > 0.5) {
      d.x += (dx / L) * st;
      d.z += (dz / L) * st;
    }
    d.moving = L > 1;
    d.vx = v;
    return false;
  });
  // got it
  d.T.nose = 1;
  yield secs(0.22);
  d.ball = true;
  G.ball = null;
  d.T.nose = 0;
  yield secs(0.15);
}
// jess picks the ball up off the pavement
function* jessPick() {
  const j = G.jess;
  j.gaze = { x: G.ball ? G.ball.x : j.x + 12, y: -4, z: G.ball ? G.ball.z : 0 };
  pose(j, 'stoop', { k: 150, z: 0.55 });
  yield secs(0.42);
  j.ball = 'F';
  G.ball = null;
  Snd.sfx('rub');
  pose(j, 'hold', { k: 130, z: 0.5 });
  yield secs(0.25);
}
// and throws it, properly, over the fence and right down the yard
function* jessThrow(tx, tz) {
  const j = G.jess;
  pose(j, 'cock', { k: 260, z: 0.45 });
  j.face = 'grin';
  yield secs(0.16);
  pose(j, 'throw', { k: 420, z: 0.4 });
  kick(j, 0.12);
  yield secs(0.1);
  throwBall(j, tx, tz, 250);
  j.gaze = { x: tx, y: -30, z: tz, until: RT + 1.2 };
  side(function* () {
    yield secs(0.5);
    if (j.pose === 'throw') pose(j, 'slouch', { k: 110, z: 0.5 });
  });
}
function* dogBeat() {
  const v = G.cleo,
    j = G.jess,
    d = G.dog;
  G.lock = true;
  G.target = X.dogStop; // she walks herself to the fence and stops
  G.view = VIEW.dog;
  const xJ = X.dogStop - 112,
    xB = xJ + 19; // where jess will stand (room between them for the dog to show), and the ball in front of her
  // it has seen them. it's up, and at the fence before they are, the ball in its mouth
  side(function* () {
    d.T.up = 0.6;
    d.wag = 0.9;
    yield secs(0.5);
    yield* dogTo(xB + 60, 40, 170);
    yield* dogTo(xB + 30, 30, 120);
    d.f = -1;
    d.T.up = 0.3;
  });
  {
    const t0 = RT;
    yield until(() => {
      if (!G.freeZ && G.target == null && Math.abs(v.x - X.dogStop) >= 4) G.target = X.dogStop; // a fence in the way on her way back down stops a walk: start it again
      return (!v.moving && !G.freeZ && Math.abs(v.x - X.dogStop) < 4) || RT - t0 > 8;
    });
  }
  G.target = null;
  act(j, null);
  j.hold = false;
  j.follow = false;
  if (Math.abs(j.x - xJ) > 3 || Math.abs(j.z) > 1) {
    j.f = j.x < xJ ? 1 : -1;
    yield* walkTo(j, xJ, 0, Math.max(0.35, Math.hypot(xJ - j.x, j.z) / 60));
  }
  j.z = 0;
  j.f = 1;
  v.f = -1;
  pose(j, 'slouch', { k: 110 });
  v.gaze = { x: xB + 20, y: -20, z: 30 };
  j.gaze = { x: xB + 20, y: -20, z: 30 };
  yield until(() => !d.moving);
  // the ball, under the fence, to her feet
  yield* dogBring(xB, -1);
  d.T.bow = 1; // and down on its front, bum up, tail going
  d.wag = 1;
  jump(d, 60);
  j.gaze = { x: xB, y: -4 };
  v.gaze = { x: xB, y: -4 };
  yield secs(0.5);
  j.face = 'grin';
  j.gaze = { x: d.x, y: -30, z: d.z };
  v.gaze = { x: d.x, y: -30, z: d.z };
  nudge(j, { ht: 0.16, lean: 0.02 }, { k: 90 });
  say(j, 'ohHi');
  yield secs(0.7);
  yield* jessPick();
  yield held(0.2, 0.3);
  // we don't have time
  v.gaze = { who: j };
  v.face = 'annoyed';
  pose(v, 'small', { k: 110 });
  say(v, 'noTime');
  yield held(0.3, 0.4);
  j.gaze = { who: v, until: RT + 0.8 };
  j.face = 'smug';
  say(j, 'oneThrow');
  d.T.bow = 0;
  d.T.up = 0.7;
  jump(d, 90);
  yield held(0.1, 0.2);
  // and she's thrown it before anyone can say anything
  v.face = 'flat';
  pose(v, 'pocket', { k: 90 });
  yield* jessThrow(xJ + 175, 110); // off to the right, clear of cleo
  yield* dogPlay(xJ);
}

// ---------- the dog's game: an open stop. nothing in order from here: the dog brings it back, whoever has it throws it, and it goes on
// for as long as you stay. walk on past the end of the fence and it's over. you (cleo) press to pick it up, hold to wind up, let go to throw.
// G.play: the game while it's on. G.aim: your press, while it lasts ({ id, t0, up, ph: 'pick' | 'wind' })
const playGone = () => G.cleo.x > X.dogF[1] + 30;
// the ball, lying on the pavement within reach of somebody
function ballNear(a, r) {
  const b = G.ball;
  return !!b && b.st === 'still' && b.z < Z.fence && Math.hypot(b.x - a.x, b.z - (a.z || 0)) < (r || 26);
}
const ballOnPave = () => !!G.ball && (G.ball.st === 'still' || G.ball.st === 'push') && G.ball.z < Z.fence;
// a generator run only while stop() stays false. returns whether it got to its end
function* task(g, stop) {
  for (;;) {
    if (stop()) return false;
    const r = g.next();
    if (r.done) return true;
    const w = r.value;
    let s = false;
    yield () => (s = stop()) || w();
    if (s) return false;
  }
}
function* dogPlay(xJ) {
  const v = G.cleo,
    j = G.jess,
    d = G.dog,
    P = (G.play = { t0: RT, last: 'jess', brings: 0, cN: 0, jN: 1, picked: false, long: false, jessGo: false, jx: xJ + 175, home: xJ });
  G.stopX = null;
  G.target = null;
  G.lock = false;
  side(playLife);
  while (!playGone()) {
    // 1. it's over there (in the air, in the grass, in its mouth): the dog gets it and brings it back, under the fence
    if (!ballOnPave() && !v.ball && !j.ball && !G.aim) {
      if (G.ball && G.ball.st === 'air') yield until(() => playGone() || !G.ball || G.ball.st !== 'air' || G.ball.h < 30);
      if (!d.ball && G.ball) {
        if (!(yield* task(dogGet(), playGone))) break;
      }
      // whose feet: the first time, yours. then whoever threw last, now and then the other one
      const toC = P.brings === 0 || (P.last === 'jess' && P.to === 'jess') || (P.last === 'cleo') !== Math.random() < 0.25, // never to jess twice running: you always get another chance
        a = toC ? v : j;
      P.brings++;
      const bx = clamp(a.x + (toC ? 13 : 16) * (a.f || 1), X.dogF[0] + 24, X.dogF[1] - 24),
        bz = clamp((a.z || 0) + 3, -22, 4);
      const f = bx >= d.x ? 1 : -1;
      if (!(yield* task(dogBring(bx, f, bz), playGone))) break;
      P.to = toC ? 'cleo' : 'jess';
      P.at = RT;
      d.T.up = 0.5;
      // a step back from the fence, to wait: beside her and clear of them both, where you can see it
      const o = toC ? j : v,
        sd = a.x >= o.x ? 1 : -1,
        w1 = a.x + 78 * sd,
        wx = Math.abs(a.x - o.x) >= 140 ? (a.x + o.x) / 2 : w1 > X.dogF[0] + 24 && w1 < X.dogF[1] - 24 ? w1 : a.x - 78 * sd; // between the two of them if there's room: the middle of the picture
      if (!(yield* task(dogTo(wx, 48, 110), playGone))) break;
      d.f = a.x >= d.x ? 1 : -1;
      d.T.bow = 1;
      d.wag = 1;
      jump(d, 60);
      if (toC && !P.cN && ballNear(v))
        G.hint = { text: '(hold, then let go)', after: RT + 0.3, done: () => !!G.aim || !G.play || P.jessGo || !ballNear(G.cleo, 40) };
      continue;
    }
    // 2. it's lying on the pavement: yours to pick up. leave it and jess has a go
    if (ballOnPave() && !G.aim) {
      let left = 0;
      const toJ = () => ballNear(j, 30) && !ballNear(v),
        stil = RT;
      yield frames(dt => {
        if (playGone() || G.aim || !G.ball) return true;
        if (!(v.moving && ballNear(v, 70))) left += dt; // walking up to it doesn't count as leaving it
        return (toJ() && RT - stil > 0.7) || left > 3.5;
      });
      if (playGone()) break;
      if (!G.aim && G.ball && ballOnPave()) {
        P.jessGo = true;
        const ok = yield* task(jessGo(!toJ() && P.to === 'cleo'), playGone);
        P.jessGo = false;
        if (!ok) break;
        P.last = 'jess';
        P.jN++;
      }
      continue;
    }
    // 3. you have it (or are picking it up): wait for the throw
    if (G.aim) {
      yield until(() => playGone() || !G.aim);
      continue;
    }
    yield secs(0.1); // anything else settles by itself
  }
  yield* dogLeave();
}
// jess's go: to the ball in small steps, standing on the far side of it from cleo, and a proper throw somewhere new
function* jessGo(mine) {
  const j = G.jess,
    v = G.cleo,
    P = G.play,
    b = G.ball;
  if (mine) {
    j.gaze = { who: v, until: RT + 0.7, keep: true };
    j.face = 'smug';
    if ((P.myGo = (P.myGo || 0) + 1) < 3) say(j, 'myGo'); // said twice. after that she just takes it
    yield secs(0.35);
  }
  // already in reach: no steps. otherwise she comes at it from her side. if it's at cleo's feet she comes round the far side of it,
  // hooks it away from cleo with her foot, and turns after it: stooping right next to cleo the two of them would be one white blob
  const byC = Math.abs(b.x - v.x) < 40 && Math.abs(b.z - v.z) < 30,
    dx = b.x - j.x,
    reach = !byC && Math.abs(dx) > 8 && Math.abs(dx) < 28 && Math.abs(b.z - j.z) < 8,
    s = byC ? (b.x >= v.x ? 1 : -1) : j.x >= b.x ? 1 : -1,
    tx = b.x + s * (byC ? 38 : 21),
    tz = clamp(b.z, -22, 4),
    L = Math.hypot(tx - j.x, tz - j.z);
  if (!reach && L > 4) {
    pose(j, 'slouch', { k: 110 });
    if (Math.abs(tx - j.x) > 1) j.f = Math.sign(tx - j.x);
    j.gaze = { x: b.x, y: -4, z: b.z };
    yield* walkTo(j, tx, tz, Math.max(0.35, L / 58));
  }
  if (!byC) j.f = b.x >= j.x ? 1 : -1;
  else {
    j.f = -s;
    j.gaze = { x: b.x, y: -4, z: b.z };
    pose(j, 'slouch', { k: 110 });
    nudge(j, { fFx: 27, fFy: -4, fBx: -9, lean: -0.1, ht: -0.04, cr: 4 }, { k: 220, z: 0.5 }); // a long step out, the foot on top of it
    yield secs(0.2);
    nudge(j, { fFx: -3, fFy: -2, lean: -0.04 }, { k: 260, z: 0.5 }); // and back: it rolls under her and out behind
    const to = b.x + s * 60;
    tween(b, 'x', to, 0.35, 'out');
    tween(b, 'rot', b.rot + 5 * s, 0.35, 'out');
    Snd.sfx('roll');
    yield secs(0.2);
    j.f = s; // round after it
    j.gaze = { x: to, y: -4, z: b.z };
    pose(j, 'slouch', { k: 160 });
    yield secs(0.2);
  }
  yield* jessPick();
  yield secs(0.12);
  // somewhere she hasn't just thrown it
  let x;
  for (let i = 0; i < 6; i++) {
    x = X.dogF[0] + 40 + Math.random() * (X.dogF[1] - X.dogF[0] - 80);
    if (Math.abs(x - P.jx) > 70) break;
  }
  P.jx = x;
  if (Math.abs(x - j.x) > 6) j.f = Math.sign(x - j.x);
  yield* jessThrow(x, 70 + Math.random() * 105);
  yield secs(0.6);
  // a step out of cleo's way, if she's on top of her
  if (Math.abs(j.x - v.x) < 26 && Math.abs(j.z - v.z) < 16) {
    const nx = clamp(v.x + (j.x >= v.x ? 34 : -34), X.dogF[0] - 30, X.dogF[1] + 20);
    j.f = Math.sign(nx - j.x) || 1;
    yield* walkTo(j, nx, j.z, Math.max(0.35, Math.abs(nx - j.x) / 55));
  }
}
// you press: she stoops and picks it up. nothing happens unless the ball is at her feet
function aimDown(id) {
  const P = G.play,
    v = G.cleo;
  if (!P || P.leaving || G.aim || P.jessGo || G.lock || v.gl || !ballNear(v)) return false;
  G.aim = { id, t0: RT, up: null, ph: 'pick' };
  G.target = null;
  side(cleoAim);
  return true;
}
// you let go: she throws
function aimUp(id) {
  const A = G.aim;
  if (!A || A.id !== id || A.up != null) return false;
  A.up = RT;
  return true;
}
const aimStill = () => !!G.aim && G.aim.ph === 'pick'; // stooping: her feet stay where they are
// her wind-up: from the ball held at her chest (0) to the ball up over her head, leaning back, the front knee up and the other arm out
// at the yard (1). (an arm pulled right back is hidden behind her pack and hair: up over her head is the way it shows)
const WIND = [
  { lean: -0.03, ht: 0.02, cr: 2, st: 1, ff: 3, fb: 2, lf: 0, arch: 0, hFx: 8, hFy: -72, hBx: 4, hBy: -50 },
  { lean: -0.26, ht: -0.2, cr: 5, st: 2, ff: 4, fb: 7, lf: 11, arch: 1, hFx: 16, hFy: -100, hBx: 22, hBy: -76 }
];
function* cleoAim() {
  const v = G.cleo,
    j = G.jess,
    d = G.dog,
    P = G.play,
    A = G.aim,
    b = G.ball,
    live = () => G.aim === A && G.play === P,
    thrown = () => {
      G.aim = null;
      P.cN++;
      P.last = 'cleo';
    };
  v.watch = false;
  if (Math.abs(b.x - v.x) > 2) v.f = Math.sign(b.x - v.x);
  v.gaze = { x: b.x, y: -3, z: b.z, keep: true };
  pose(v, 'stoop', { k: 150, z: 0.55 });
  yield secs(0.42);
  if (!live()) return;
  v.ball = true;
  G.ball = null;
  if (!P.picked) {
    // the first time: it's wet. two fingers, held away from her
    P.picked = true;
    v.face = 'tight';
    Snd.sfx('squeak');
    pose(v, 'holdOut', { k: 100, z: 0.6 });
    side(function* () {
      for (let i = 0; i < 3; i++) {
        yield secs(0.3 + i * 0.2);
        const q = v.handW;
        if (q && v.ball) G.drops.push({ x: q.x + 0.5, y: q.y + 4, vx: 0, vy: 15, t0: RT, w: 1.2, sd: 4800 + i, col: '#c8cedb' });
      }
    }); // a drip off it
    v.gaze = { x: d.x, y: -30, z: d.z, keep: true };
    yield secs(0.55);
    if (!live()) return;
  } else {
    Snd.sfx('rub');
    pose(v, 'holdOut', { k: 140, z: 0.55 });
    yield secs(0.12);
    if (!live()) return;
  }
  // the wind-up: for as long as you hold, the arm goes further back
  A.ph = 'wind';
  const tw = RT;
  let w = 0;
  yield frames(() => {
    if (!live()) return true;
    w = clamp(((A.up != null ? A.up : RT) - tw) / 1, 0, 1);
    if (A.up != null) return true;
    const T = {};
    for (const k in WIND[0]) T[k] = lerp(WIND[0][k], WIND[1][k], ease(w));
    if (w >= 1) T.hFy += Math.sin(RT * 34) * 0.9; // all the way back: it shakes a little
    pose(v, T, { k: 120, z: 0.6 });
    v.pose = 'wind';
    if (!v.moving) v.gaze = { x: v.x + v.f * 90, y: -40 - 30 * w, z: 120, keep: true };
    if (w > 0.25) v.face = 'effort';
    return false;
  });
  if (!live()) return;
  // and let go. a tap is the careful little throw that just about clears the fence; held, a real one
  const lob = w < 0.3;
  if (lob) {
    pose(v, 'lob', { k: 200, z: 0.5 });
    yield secs(0.2);
    if (!live()) return;
    pose(v, 'lob2', { k: 300, z: 0.45 });
    yield secs(0.08);
    if (!live()) return;
    throwBall(v, clamp(v.x + 28 * v.f, X.dogF[0] + 20, X.dogF[1] - 20), 46, 75); // just over the fence, and out to the side of her where you can see it
    thrown();
    v.face = 'flat';
    // the dog: thrilled. completely
    d.wag = 1;
    jump(d, 150);
    side(function* () {
      yield secs(0.15);
      d.f = -d.f;
      yield secs(0.12);
      d.f = -d.f;
    });
    side(function* () {
      yield secs(0.35);
      if (!G.play || P.jessGo) return;
      j.face = 'laugh';
      yield secs(1.4);
      if (j.face === 'laugh') j.face = 'grin';
    });
  } else {
    pose(v, 'fling', { k: 420, z: 0.4 });
    kick(v, 0.12);
    yield secs(0.09);
    if (!live()) return;
    const p = w,
      tx = clamp(v.x + v.f * lerp(40, 140, p), X.dogF[0] + 20, X.dogF[1] - 20),
      tz = lerp(80, 180, p);
    throwBall(v, tx, tz, lerp(170, 290, p));
    thrown();
    v.face = p > 0.7 ? 'grin' : 'flat';
    if (p > 0.7 && !P.long) {
      // her first real one. jess looks at her
      P.long = true;
      side(function* () {
        yield secs(0.9);
        if (!G.play || P.jessGo) return;
        j.gaze = { who: v, until: RT + 1.4, keep: true };
        j.face = 'wide';
        nudge(j, { ht: -0.06, lean: -0.05 }, { k: 90 });
        yield secs(0.3);
        say(j, 'okWow');
        yield secs(1.2);
        if (j.face === 'wide') j.face = 'grin';
      });
    }
  }
  v.gaze = null;
  yield secs(0.5);
  if (!G.aim && (v.pose === 'lob2' || v.pose === 'fling')) pose(v, 'pocket', { k: 90 });
  yield secs(0.8);
  if (v.face === 'grin' || v.face === 'effort') v.face = 'flat';
}
// what goes on by itself while the game's on: where everybody looks, the camera, the dog waiting, jess not standing still, cleo's watch
function* playLife() {
  const v = G.cleo,
    j = G.jess,
    d = G.dog,
    P = G.play;
  let antT = RT + 1,
    fidT = RT + 4,
    watchT = P.t0 + 25 + Math.random() * 4;
  yield frames(() => {
    if (G.play !== P || P.leaving) return true;
    // the view holds the two of them (and the yard behind), and follows her if she wanders off
    const m = (G.viewW || 250) * 0.24,
      c = clamp((v.x + j.x) / 2, X.dogF[0] + 60, X.dogF[1] - 60);
    G.view = { at: clamp(c, v.x - m, v.x + m) };
    // the ball in the air, everybody watches it. otherwise the dog
    const b = G.ball,
      g = b && b.st === 'air' ? { x: b.x, y: -b.h, z: b.z } : b && b.st !== 'still' ? { x: b.x, y: -4, z: b.z } : { x: d.x, y: -24, z: d.z };
    if (!G.aim && !(v.gaze && v.gaze.keep)) v.gaze = v.moving ? null : g;
    if (!P.jessGo && !j.ball && !(j.gaze && (j.gaze.keep || j.gaze.until))) j.gaze = Object.assign({}, g);
    // the dog, waiting for the ball to come back over: a bow, a bounce, the tail never stops
    if (ballOnPave() && !d.moving && !d.ball && RT > antT) {
      antT = RT + 0.8 + Math.random() * 1.2;
      d.wag = 1;
      const k = Math.random();
      if (k < 0.4) d.T.bow = d.T.bow ? 0 : 1;
      else if (k < 0.75) jump(d, 45 + Math.random() * 40);
      else d.T.up = 0.4 + Math.random() * 0.5;
    }
    // jess, standing about: her weight goes from one foot to the other, her head tips
    if (!P.jessGo && !j.ball && !j.moving && j.pose === 'slouch' && RT > fidT) {
      fidT = RT + 2.5 + Math.random() * 3;
      nudge(j, { hip: Math.random() < 0.5 ? -1 : 1, hx: 1 + Math.random() * 2.5 }, { k: 60, z: 0.7 });
    }
    // and if you've been here a while: a look at her watch, now and then. never in the middle of a throw
    if (RT > watchT && !G.aim && !v.ball && !v.moving && v.pose === 'pocket' && !(G.ball && G.ball.st === 'air')) {
      watchT = RT + 9 + Math.random() * 6;
      side(function* () {
        pose(v, 'watch', { k: 160, z: 0.5 });
        v.gaze = Object.assign(spot(v, 15 * v.f, -61), { keep: true });
        yield secs(0.15);
        if (v.pose !== 'watch') return;
        v.watch = true;
        yield secs(1.1);
        v.watch = false;
        if (v.pose === 'watch') {
          pose(v, 'pocket', { k: 120, z: 0.55 });
          v.gaze = null;
        }
      });
    }
    return false;
  });
}
// she's walked on. whoever has the ball sends it back over, jess says bye, and the dog goes along with them inside its fence
function* dogLeave() {
  const v = G.cleo,
    j = G.jess,
    d = G.dog,
    P = G.play;
  P.leaving = true;
  G.view = null;
  G.aim = null;
  if (G.hint && G.hint.text === '(hold, then let go)') G.hint = null;
  if (v.ball) {
    // she tosses it back over as she goes
    side(function* () {
      v.gaze = { x: X.dogF[1] - 40, y: -30, z: 70, until: RT + 1 };
      pose(v, 'lob', { k: 200, z: 0.5 });
      yield secs(0.2);
      pose(v, 'lob2', { k: 300, z: 0.45 });
      yield secs(0.08);
      throwBall(v, X.dogF[1] - 45, 70, 140);
      yield secs(0.4);
      pose(v, 'pocket', { k: 90 });
      if (v.face === 'effort' || v.face === 'tight') v.face = 'flat';
    });
  } else if (v.pose === 'stoop' || v.pose === 'wind' || v.pose === 'watch') {
    v.watch = false;
    pose(v, 'pocket', { k: 90 });
  }
  if (v.gaze && v.gaze.keep) v.gaze = null;
  // jess. if she's holding it, it goes back over first
  yield until(() => !j.gl);
  j.moving = false;
  j.vx = 0;
  if (j.ball) {
    j.f = X.dogF[1] - 50 >= j.x ? 1 : -1;
    yield* jessThrow(X.dogF[1] - 50, 120);
    yield secs(0.35);
  } else if (j.pose === 'stoop') pose(j, 'slouch', { k: 110 });
  // the dog: whatever it was doing, it gets the ball, then goes along with them
  side(function* () {
    if (v.ball || j.ball) yield until(() => !v.ball && !j.ball);
    if (ballOnPave()) {
      // lying on the pavement: it reaches under the fence and takes it back
      const b = G.ball;
      b.st = 'push';
      yield* dogTo(b.x - 22 * (b.x >= d.x ? 1 : -1), 30, 150);
      d.f = b.x >= d.x ? 1 : -1;
      d.T.nose = 1;
      tween(b, 'z', Z.fence - 2, 0.3, 'out');
      tween(b, 'x', d.x + 22 * d.f, 0.3, 'out');
      yield secs(0.3);
      d.ball = true;
      G.ball = null;
      d.T.nose = 0;
    } else if (G.ball) {
      yield until(() => !G.ball || G.ball.st !== 'air' || G.ball.h < 30);
      if (G.ball) yield* dogGet();
    }
    yield* dogAlong();
  });
  j.gaze = { x: d.x, y: -30, z: d.z, until: RT + 1.2 };
  j.face = 'grin';
  pose(j, 'slouch', { k: 110 });
  say(j, 'byeDog');
  yield secs(0.3); // said as she turns to go: you're already walking
  // and off after cleo, on the pavement
  if (Math.abs(j.z) > 1) {
    j.f = v.x >= j.x ? 1 : -1;
    yield* walkTo(j, j.x + 6 * j.f, 0, Math.max(0.3, Math.abs(j.z) / 50));
  }
  j.z = 0;
  j.gaze = null;
  j.hold = false;
  j.follow = true;
  G.jessZ = !!G.freeZ;
  G.play = null;
  act(j, jessWipe);
  // she jogs to catch her up, so the walk on (and the can in her pocket) has the two of them together
  j.run = 240;
  {
    const t0 = RT;
    yield until(() => Math.abs(j.x - v.x) < 70 || RT - t0 > 6);
  }
  j.run = null;
}
// the wet hand, down her jeans, as she walks
function* jessWipe() {
  const j = G.jess;
  yield secs(1);
  pose(j, 'wipe', { k: 150, z: 0.5 });
  for (let i = 0; i < 3; i++) {
    nudge(j, { hFy: -29 }, { k: 320, z: 0.5 });
    yield secs(0.2);
    nudge(j, { hFy: -38 }, { k: 320, z: 0.5 });
    yield secs(0.2);
  }
  pose(j, 'slouch', { k: 110 });
}
// beside them, inside the fence, to the corner of its yard. it sits there and watches them go, its tail slowing
function* dogAlong() {
  const d = G.dog,
    v = G.cleo,
    cx = X.dogF[1] - 16;
  d.T.sit = d.T.bow = d.T.nose = 0;
  d.T.up = 0.2;
  yield frames(dt => {
    const tx = Math.min(cx, Math.max(d.x, v.x + 6)),
      dx = tx - d.x,
      dz = 30 - d.z;
    if (Math.abs(dx) > 1.5 || Math.abs(dz) > 1) {
      const sp = Math.max(40, Math.abs(v.vx) + (Math.abs(dx) > 30 ? 40 : 0)),
        L = Math.hypot(dx, dz);
      d.x += (dx / L) * Math.min(L, sp * dt);
      d.z += (dz / L) * Math.min(L, sp * dt);
      d.moving = true;
      d.vx = sp;
      d.f = 1;
    } else {
      d.moving = false;
      d.vx = 0;
    }
    return d.x >= cx - 1 && v.x > cx + 40;
  });
  d.moving = false;
  d.vx = 0;
  d.T.sit = 1;
  d.T.up = 0.1;
  d.f = 1;
  yield frames(() => {
    d.wag = clamp(1 - (v.x - cx) / 500, 0.08, 1); // they're going. it watches. the tail slows
    return v.x > cx + 900 || G.endT;
  });
}
// the dog's evening when nothing is happening: sitting in the yard, the ball in its mouth. and after, at its corner
function dogDone() {
  const d = G.dog;
  Object.assign(d, { x: X.dogF[1] - 16, z: 30, f: 1, ball: true, moving: false, vx: 0, wag: 0.1 });
  Object.assign(d.T, { sit: 1, up: 0.1, bow: 0, nose: 0 });
  Object.assign(d.P, d.T);
  G.ball = null;
  G.play = G.aim = null;
  G.cleo.ball = G.jess.ball = null;
}

// ---------- toby has something to show them ----------
function* secretBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby;
  act(t, null);
  pose(t, 'stand', { k: 160, z: 0.5 });
  t.f = 1;
  t.face = 'grin';
  t.gaze = { who: j };
  yield secs(0.45);
  nudge(t, { lean: 0.16, ht: 0.06 }, { k: 120 }); // he leans in. a secret's coming
  t.face = 'smug';
  say(t, 'secret');
  yield held(0.4, 0.6);
  pose(j, 'slouch', { k: 70, z: 0.7 }); // the arms come down. she's still dripping
  j.face = 'annoyed';
  say(j, 'jWhat2');
  yield held(0.3, 0.5);
  t.face = 'grin';
  pose(t, 'beckon', { k: 220 });
  say(t, 'secret2');
  yield held(0.2, 0.35);
  // and he's off, round behind them, along the pavement
  t.face = 'laugh';
  pose(t, 'stand', { k: 200 });
  side(function* () {
    yield* walkRoute(
      t,
      [
        [X.tStop - 100, 0, 18],
        [X.tStop + 60, 0, 18],
        [X.kStop + 62, 0, 4]
      ],
      135
    );
    t.f = -1;
    act(t, tobyWait);
  });
  v.gaze = { who: t };
  j.gaze = { who: t };
  v.face = 'wide';
  yield secs(1.0);
  v.f = 1;
  j.f = 1;
  v.face = 'flat';
  j.face = 'flat';
  pose(v, 'pocket', { k: 100 });
  yield secs(0.3);
  j.gaze = { who: v, until: RT + 0.7 };
  v.gaze = { who: j, until: RT + 0.7 };
  yield secs(0.8);
  v.gaze = j.gaze = null;
  G.view = null;
  G.stopX = null;
  yield until(() => RT - G.zt.t0 >= G.zt.dur);
  G.lock = false;
  j.follow = true;
  side(jessDrips);
  G.hint = { text: 'walk on.', after: RT + 2.5, done: () => v.x > X.tStop + 80 };
}
// toby, waiting at mrs. klein's path: up on his toes, looking back, come on, come on
function* tobyWait() {
  const t = G.toby,
    v = G.cleo;
  for (let n = 0; ; n++) {
    t.gaze = { who: v };
    t.f = v.x < t.x ? -1 : 1;
    pose(t, n % 3 === 2 ? 'proud' : 'beckon', { k: 220, z: 0.45 });
    t.face = 'grin';
    if (n % 2) jump(t, 70);
    yield secs(0.35);
    pose(t, 'beckon2', { k: 220, z: 0.45 });
    yield secs(0.35 + (n % 3) * 0.3);
  }
}

// ---------- mrs. klein's: her house, her yard, her tree. it starts to rain ----------
const KWIN = { x: X.klein + 190, y: -117, z: Z.house }; // her lit window, where she's marking
const KTREE = { x: KL.trunk - 10, y: KL.plat - 30, z: KL.tz };
const PC = (KL.path[0] + KL.path[1]) / 2;
// the way up: along the pavement to the path, straight back up it, three steps (one at a time: y changes over a short way at each), then on top
const UP = [
  [PC, 0, 16],
  [PC, 0, KL.steps - 3],
  [PC, -8, KL.steps + 1],
  [PC, -8, KL.steps + 5],
  [PC, -16, KL.steps + 9],
  [PC, -16, KL.steps + 13],
  [PC, -24, KL.steps + 17],
  [PC, -24, KL.wall + 8]
];
const ROUTE = {
  toby: UP.concat([[KL.ladder, KL.yy, KL.lz]]),
  jess: [
    [3262, 0, 24],
    [PC - 4, 0, 40]
  ].concat(UP.slice(1), [[3470, KL.yy, 192]]), // behind cleo, across the grass (she doesn't do paths), round to the far side of the tree
  cleo: UP.concat([[3306, KL.yy, 132]])
};
function* kleinBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby;
  G.lock = true;
  G.target = X.kStop;
  {
    const t0 = RT;
    yield until(() => (!v.moving && Math.abs(v.x - X.kStop) < 4) || RT - t0 > 8);
  }
  G.target = null;
  G.view = VIEW.klein;
  j.follow = false;
  if (Math.abs(j.x - (X.kStop - 64)) > 3) {
    j.f = j.x < X.kStop - 64 ? 1 : -1;
    yield* walkTo(j, X.kStop - 64, 0, 0.5);
  }
  j.z = 0;
  run(kleinTalk, true);
}
function* kleinTalk() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby;
  act(t, null);
  pose(t, 'stand', { k: 150 });
  t.f = -1;
  t.face = 'grin';
  t.gaze = { who: v };
  v.f = 1;
  j.f = 1;
  pose(j, 'slouch', { k: 100 });
  v.gaze = { x: X.klein + 150, y: -170, z: Z.house };
  j.gaze = { x: X.klein + 150, y: -170, z: Z.house };
  yield secs(0.8);
  say(v, 'kHouse');
  yield held(0.5, 0.6);
  // the tree house: he points up at it
  t.face = 'smug';
  t.f = 1;
  pose(t, 'point', { k: 200, z: 0.45 });
  nudge(t, { hFy: -62, ht: -0.2 }, { k: 200 });
  t.gaze = KTREE;
  say(t, 'treeH');
  v.gaze = KTREE;
  j.gaze = KTREE;
  j.face = 'wide';
  yield held(0.8, 0.8);
  // her window. she's in there
  v.gaze = KWIN;
  v.face = 'worry';
  pose(v, 'unsure', { k: 80, z: 0.6 });
  yield secs(0.8);
  say(v, 'teacher');
  yield held(0.9, 0.9);
  j.gaze = KTREE;
  j.face = 'grin';
  t.f = -1;
  t.gaze = { who: v };
  pose(t, 'beckon', { k: 200 });
  say(j, 'cool');
  yield held(0.5, 0.6);
  // the first drops
  rainTo(0.3, 5);
  yield secs(0.7);
  pose(v, 'palm', { k: 120, z: 0.55 });
  v.face = 'flat';
  v.gaze = { x: v.x + 20, y: -420 };
  yield secs(0.5);
  j.gaze = { x: j.x + 30, y: -420, until: RT + 1 };
  yield secs(1.0);
  pose(v, 'pocket', { k: 90 });
  v.gaze = { x: PC + 20, y: -60, z: 120 };
  G.view = VIEW.yard; // the camera eases in on the yard while they go up
  // toby first, on tiptoe. very quietly. you can hear him from here
  t.face = 'smug';
  t.gaze = null;
  pose(t, 'tiptoe', { k: 120, z: 0.5 });
  side(function* () {
    yield* walkRoute(t, ROUTE.toby, 30);
    pose(t, 'stand', { k: 130 });
    t.f = -1;
    act(t, tobyYard);
  });
  yield secs(1.7);
  // jess after him, hands in her pockets. she doesn't tiptoe
  pose(j, 'slouch', { k: 100 });
  j.gaze = null;
  side(function* () {
    yield* walkRoute(j, ROUTE.jess, 46);
    j.f = -1;
    j.gaze = { who: G.cleo };
  });
  {
    const t0 = RT;
    yield until(() => (j.z > KL.wall + 16 && RT - G.zt.t0 >= G.zt.dur) || RT - t0 > 8); // she's up the steps before cleo starts up them
  }
  // and you take cleo up
  startClimbUp();
  run(yardBeat, true);
}
// cleo's walk up the path and the steps into the yard: yours. on her toes, a look at the window now and then. the rain comes on
function startClimbUp() {
  const v = G.cleo;
  pose(v, 'sneak', { k: 100 });
  v.face = 'flat';
  v.gaze = null;
  G.route = mkRoute(v, ROUTE.cleo, 40);
  G.lock = false;
  G.target = null;
  G.hint = { text: 'walk on.', after: RT + 2, done: () => !G.route || G.route.s > 12 };
  rainTo(0.6, 8);
  side(function* () {
    for (let n = 0; G.route && !G.route.done; n++) {
      yield secs(1.6 + (n % 2) * 0.9);
      if (!G.route || G.route.done) return;
      v.gaze = Object.assign({}, KWIN, { until: RT + 0.8 }); // the window. is she looking?
    }
  });
}
// toby in the yard, waiting at the bottom of the ladder for everybody: on his toes, can't keep still
function* tobyYard() {
  const t = G.toby;
  for (let n = 0; ; n++) {
    pose(t, n % 2 ? 'beckon' : 'tiptoe', { k: 200, z: 0.45 });
    if (n % 3 === 0) jump(t, 50);
    t.gaze = n % 2 ? { who: G.cleo } : KTREE;
    yield secs(0.6 + (n % 3) * 0.25);
  }
}
// up the ladder: a foot up two rungs and a hand up two, then the body up one. whatever is planted stays where it is.
// at the top she goes up through the hatch in the floor (everything above the floor is hidden: a.clipY), and in
function* climb(a, dt0) {
  const R = KL.rung,
    st = dt0 || 0.4,
    feet = a.id === 'cleo' ? ['lf', 'lb'] : ['fFy', 'fBy'],
    fs = a.id === 'cleo' ? 1 : -1, // cleo's lifts go up; the others' foot heights are negative up
    hi = a.id === 'toby' ? -64 : a.id === 'jess' ? -112 : -80, // hands on the rungs above the head (jess is taller: two rungs higher)
    set = (k, v) => {
      a.P[k] = a.PT[k] = v;
      a.PV[k] = 0;
    };
  a.clipY = KL.plat;
  a.f = 1;
  pose(a, 'climb', { k: 200, z: 0.5 });
  yield secs(0.2);
  set(feet[1], fs * R); // one foot on the first rung
  set('hBy', hi);
  set('hFy', hi + R);
  for (let n = 0; ; n++) {
    const fl = feet[n % 2],
      fu = feet[(n + 1) % 2],
      hl = n % 2 ? 'hBy' : 'hFy',
      hu = n % 2 ? 'hFy' : 'hBy';
    // reach: the lower foot up two rungs, the lower hand up two
    const t0 = RT;
    yield frames(() => {
      const k = ease(clamp((RT - t0) / (st * 0.42), 0, 1));
      set(fl, fs * 2 * R * k);
      set(hl, hi + R - 2 * R * k);
      return k >= 1;
    });
    Snd.sfx('step');
    // and up one: what's planted stays where it is
    const y0 = a.y,
      t1 = RT;
    yield frames(() => {
      const k = ease(clamp((RT - t1) / (st * 0.58), 0, 1));
      a.y = y0 - R * k;
      set(fl, fs * R * (2 - k));
      set(fu, fs * R * (1 - k));
      set(hl, hi - R + R * k);
      set(hu, hi + R * k);
      return k >= 1;
    });
    if (a.y <= KL.plat + 40) break; // her head and shoulders are through the hatch
  }
  // up, and in
  kick(a, 0.1);
  glide(a, a.x, 0.5, 'in', KL.plat - 140);
  yield secs(0.5);
  a.born = false;
  a.clipY = null;
  a.moving = false;
}
function* yardBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S;
  yield until(() => G.route && G.route.done);
  G.lock = true;
  G.route = null;
  G.target = null;
  G.stopX = null;
  v.moving = false;
  v.vx = 0;
  v.f = 1;
  pose(v, 'pocket', { k: 100 });
  v.gaze = { who: t };
  v.face = 'smile';
  // toby first
  act(t, null);
  pose(t, 'stand', { k: 150 });
  yield* walkRoute(t, [[KL.ladder, KL.yy, KL.lz]], 40);
  yield* climb(t, 0.32);
  S.heads = 1;
  // a torch, on. somebody brought a torch
  side(function* () {
    S.torch = 0.6;
    yield secs(0.07);
    S.torch = 0;
    yield secs(0.12);
    tween(S, 'torch', 1, 0.25);
  });
  Snd.sfx('flick');
  rainTo(1, 7);
  v.gaze = KTREE;
  j.gaze = KTREE;
  yield secs(0.4);
  // jess
  j.gaze = null;
  yield* walkRoute(j, [[KL.ladder, KL.yy, KL.lz]], 50);
  yield* climb(j, 0.36);
  S.heads = 2;
  yield secs(0.3);
  // cleo
  v.face = 'flat';
  v.gaze = null;
  pose(v, 'pocket', { k: 100 });
  yield* walkRoute(v, [[KL.ladder, KL.yy, KL.lz]], 46);
  yield* climb(v, 0.42);
  S.heads = 3;
  // the yard, the tree house lit, the rain, the wet street
  yield secs(5);
  yield* kleinNotices(); // the director's idea, not the owner's: delete this line and it's gone
  yield secs(1.6);
  G.endT = RT;
  Snd.sfx('page');
}
// mrs. klein gets up from her marking, goes to the window by the yard and looks out at her tree. a moment. her lamp by the back door comes on,
// lighting the yard path, and she goes back to her table. (G.S.kw: where she is, G.S.kLamp: the lamp)
function* kleinNotices() {
  const S = G.S;
  tween(S, 'kw', 1, 3.2, 'io');
  yield secs(3.2);
  yield secs(1.6); // she looks
  side(function* () {
    S.kLamp = 0.7;
    yield secs(0.08);
    S.kLamp = 0;
    yield secs(0.14);
    tween(S, 'kLamp', 1, 0.3);
  });
  Snd.sfx('flick');
  yield secs(1.8);
  tween(S, 'kw', 0, 3.2, 'io');
  yield secs(3.4);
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
    { x: X.dogStop - 150, run: dogBeat, stop: X.dogStop },
    { x: X.soda, run: sodaBeat },
    { x: X.tStop - 150, run: tobyBeat, stop: X.tStop },
    { x: X.kStop - 160, run: kleinBeat, stop: X.kStop }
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
  // soda in the air, and on the ground
  for (const d of G.drops) {
    if (d.land) continue;
    d.vy += 700 * dt;
    d.vx *= Math.pow(0.6, dt);
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.y >= 0) {
      d.y = Math.random() * 3;
      d.land = RT;
    }
  }
  if (G.drops.length > 400 || (G.drops.length && G.drops[0].land && RT - G.drops[0].land > 2.6))
    G.drops = G.drops.filter(d => !d.land || RT - d.land < 2.6);
  // the can: up, down, a bounce, then it lies down and rolls to a stop. a little puddle comes out of it
  const f = G.flung;
  if (f && !f.still) {
    f.vh -= 900 * dt;
    f.h += f.vh * dt;
    f.x += f.vx * dt;
    f.r += f.vr * dt;
    if (f.h <= 0) {
      f.h = 0;
      if (f.vh < -110) {
        f.vh = -f.vh * 0.32;
        f.vx = -14;
        f.vr *= -0.5;
        Snd.sfx('tin');
        noise(FX.tink, f.x, -10, { sz: 0.6 });
      } else {
        f.vh = 0;
        f.rolling = true;
      }
    }
    if (f.rolling) {
      f.vx *= Math.pow(0.22, dt);
      const lie = Math.round((f.r - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2;
      f.r = approach(f.r, lie, dt * 8) + (f.vx * dt) / 40;
      if (!f.rs) {
        f.rs = 1;
        Snd.sfx('roll');
      }
      if (Math.abs(f.vx) < 2) {
        f.still = true;
        f.px = f.x + 6 * Math.sign(Math.cos(f.r - Math.PI / 2) || 1);
        tween(f, 'pool', 1, 1.5, 'out');
      }
    }
  }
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
