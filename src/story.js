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
  dWho: ['dad', 'who goes there.']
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
    d = voDur(k) || 0.7 + Hand.len(text) / 15;
  a.talkT = RT;
  a.talkDur = Math.min(d, 0.5 + Hand.len(text) / 14);
  kick(a, 0.06);
  G.said = G.said.filter(s => s.a !== a);
  G.said.push(Object.assign({ a, text, t0: RT, dur: d + 0.1 }, o || {}));
  voPlay(k, a.id);
  const t1 = RT + d + 0.2;
  SAID = VOICE.buf[k] && Snd.on && !o ? RT + d : null;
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
  pencil(T.tbc);
  yield secs(2.4);
  G.endT = RT;
  Snd.sfx('page');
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
    { x: X.soda, run: sodaBeat },
    { x: X.tStop - 150, run: tobyBeat, stop: X.tStop }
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
