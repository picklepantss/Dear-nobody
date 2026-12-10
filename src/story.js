'use strict';
// one evening. cleo walks to jess's, jess comes out, and they set off for the ice cream truck at the park. on the way: toby.
// out loud, everybody talks over their own heads (say). cleo's handwriting along the page (narr) is kept for later; tonight only the last line is written.
// the beats run one at a time, in order. each actor can also have one thing they keep doing on their own (act): the dad's work, jess's heel.
// nothing waits on a sound: lines without a recorded clip are written out at reading speed, and every wait has an end.

// ---------- every line ----------
const T = {
  // cleo, to you. handwriting. the walk is quiet now: only the end of the page is written
  tbc: '(the end. for now.)',
  more: '(more soon.)',
  part1: '(part one.)'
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
  // the shoe (not recorded yet)
  hey: ['jess', 'hey. HEY.'],
  needA: ['cleo', 'okay. we need a'],
  further: ['jess', 'further.'],
  lightsGone: ['jess', 'hey. their lights are gone.'],
  whatLights: ['cleo', 'what lights.'],
  sinceSix: ['jess', "the christmas lights. they've been up since i was six."],
  wet: ['jess', "it's wet."],
  isOn: ['cleo', 'is it on?'],
  // toby's washing machine, and mrs. klein's (not recorded yet)
  drumGone: ['toby', 'someone took the inside of our washing machine.'],
  theInside: ['jess', 'the inside.'],
  roundBit: ['toby', "the round bit. mum says it's the man in the quiet house."],
  whyWant: ['cleo', 'why would he want it.'],
  hundreds: ['toby', "he's got hundreds."],
  kHouse: ['cleo', "that's mrs. klein's house."],
  treeH: ['toby', "she's got a tree house."],
  teacher: ['cleo', "she's our teacher."],
  notJess: ['toby', "not jess's."],
  comeOn: ['jess', 'come on.'],
  // the quiet house (not recorded yet)
  quietH: ['toby', "that's the quiet house."],
  dare: ['jess', 'dare you to touch the gate.'],
  why: ['cleo', 'why.'],
  because: ['jess', 'because.'],
  whosThat: ['man', "WHO'S THAT?"],
  cleoCall: ['jess', 'CLEO!'],
  upHere: ['toby', 'up here!'],
  // the tree house: the words come out of the window (not recorded yet)
  allHere: ['toby', "it's all here."],
  listed: ['cleo', 'lights. the drum. the lead.'],
  wendell: ['toby', "it's wendell's. he was building a spaceship. he went home sunday."],
  washing: ['jess', "it's a washing machine."],
  notYours: ['cleo', 'what did he mean. not yours.'],
  nothing: ['jess', 'nothing.'],
  northfield: ['toby', "she's going to northfield. my mum said."],
  gonnaTell: ['jess', 'i was gonna tell you.'],
  when: ['cleo', 'when.'],
  monday: ['jess', 'monday.'],
  mondayStarts: ['cleo', "monday's when it starts."],
  yeahJ: ['jess', '...yeah.'],
  wasSecret: ['toby', 'was that a secret?'],
  // alone, and the power cut, and the lawn
  oops: ['jess', '...oops.'],
  thatWasMe: ['jess', 'okay. that was me.'],
  whoa: ['jess', 'whoa.'],
  pool: ['jess', "northfield's got a pool."],
  cantSwim: ['cleo', "you can't swim."],
  canSwim: ['jess', 'i can swim.'],
  canNot: ['cleo', 'you can not.'],
  plan: ['jess', "who's gonna tell me the plan."],
  neverListen: ['cleo', 'you never listen to the plan.'],
  half: ['jess', 'i listen to half.'],
  missed: ['cleo', 'we missed the truck.'],
  tomorrow: ['jess', "it's there tomorrow."],
  yeahC: ['cleo', '...yeah.'],
  // nine
  marsh: ['mum', 'TOBY ALAN MARSH!'],
  tComing: ['toby', 'coming!'],
  nine: ['dad', 'JESS! NINE!'],
  jComing: ['jess', 'coming!'],
  nightDog: ['jess', 'night, dog.'],
  onDot: ['dad', 'nine on the dot.'],
  seeYou: ['jess', 'see you tomorrow.'],
  yeahBye: ['cleo', 'yeah.'],
  // the lights dip (not recorded)
  seeThat: ['cleo', 'did you see that?'],
  seeWhat: ['jess', 'see what.'],
  // the dark: the dog (not recorded)
  notAllowed: ['cleo', "you're not allowed out."],
  // taking it back (not recorded)
  putBack: ['jess', 'we should put it back.'],
  allOfIt: ['cleo', 'all of it?'],
  gotList: ['jess', "you've got the list."],
  tNight: ['toby', 'night.'],
  mumWhere: ['mum', 'WHERE have you'],
  // natalie at the window, and following her (not recorded)
  thatsNat: ['toby', "that's natalie."],
  natWho: ['jess', 'who.'],
  whoThat: ['jess', "who's that."],
  whatDoing: ['jess', 'what are we doing.'], // the new opening: on the kerb with nothing to do
  youWant: ['cleo', "i don't know. what do you want to do."],
  jDunno: ['jess', "i don't know."],
  sinceWhen: ['jess', 'since when.'],
  twoYears: ['cleo', 'two years.'],
  jessC: ['cleo', 'jess.'],
  inClass: ['cleo', "natalie. she's in our class."],
  isNot: ['jess', 'she is not.'],
  sitsBehind: ['cleo', 'she sits behind you.'],
  tellMe: ['toby', 'tell me what she does.'],
  notFollowing: ['cleo', 'we are not following her.'],
  getAway: ['jess', "she's getting away."],
  whereGoing: ['jess', "where's she going."],
  theWoods: ['cleo', "that's the woods."],
  soWhat: ['jess', 'so?'],
  soWoods: ['cleo', "so it's the woods."],
  itsHer: ['cleo', "it's her."],
  whatsHer: ['jess', "what's her."],
  allOfIt2: ['cleo', 'the lights. the drum. all of it.'],
  natJ: ['jess', 'natalie.'],
  natC: ['cleo', 'natalie.'],
  behindMe: ['jess', 'who sits behind me.'],
  quietC: ['cleo', "that's the quiet house."],
  walkedPast: ['jess', 'she walked right past it.'],
  // the observatory: the window, caught, inside (not recorded)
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
  thatsHere: ['cleo', "that's here."], // (unused now)
  // monday, the hill, two minutes (not recorded)
  natNorth: ['nat', "you won't see it finished. you're going to northfield."],
  natSecret: ['nat', 'was that a secret?'],
  stillOn: ['nat', "it's still on."],
  twoMin: ['jess', 'two minutes.'],
  jessC: ['cleo', 'jess.']
};
const FX = {
  thud: 'thud.',
  thump: 'thump',
  crash: 'bang!',
  psst: 'pssht.',
  tink: 'tink.',
  fzzt: 'fzzt.',
  eeek: 'eeek.',
  bzz: 'bzz.',
  tk: 'tk tk tk',
  hh: 'hh. hh.',
  brm: 'brrrrm',
  pt: 'pt.',
  click: 'click.',
  rattle: 'rattle rattle',
  scuff: 'shff.',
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
  for (const a of [G.cleo, G.jess, G.dad, G.toby, G.nat]) {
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
  j.shoes = FULL ? { B: { st: 'foot', on: 1 }, F: { st: 'hand' } } : { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } }; // one on already. that's most of the way (the new game: both, more or less)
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
  yield until(() => !G.dipTalk); // the lights' two lines first, all the way off the screen
  yield cleared(0.2);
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
  // and she doesn't throw it. she drops it and boots it, and the loose shoe goes too
  v.face = 'flat';
  pose(v, 'pocket', { k: 90 });
  yield* shoeBeat(xJ);
}

// ---------- the dog and the shoe: she boots the ball, her loose shoe goes over the fence with it, and the dog wants the shoe ----------
// G.shoe: the sneaker by itself ({ x, z, h, rot, st: 'air' | 'lawn' }, drawn by drawLooseShoe). in the dog's mouth it's d.shoe; in her hand, j.shoes.F.st 'hand'.
// j.sock: the foot that has only a sock on it (drawJess leaves that shoe off)
function mkShoe(x, z, h) {
  return { x, z, h, rot: 0, st: 'air', p: 1, y: 0, ropes: {}, lags: {} };
}
function* pause1(t) {
  yield secs(t);
}
// something flying: from where it is to (x1, z1, h1) in T seconds, along an arc top over the straight line (top = h0/4 is a plain drop). spin: how far it turns
function* arc(o, x1, z1, h1, T, top, spin) {
  const x0 = o.x,
    z0 = o.z,
    h0 = o.h,
    r0 = o.rot || 0,
    t0 = RT;
  yield frames(() => {
    const k = clamp((RT - t0) / T, 0, 1);
    o.x = lerp(x0, x1, k);
    o.z = lerp(z0, z1, k);
    o.h = lerp(h0, h1, k) + 4 * top * k * (1 - k);
    o.rot = r0 + (spin || 0) * k;
    return k >= 1;
  });
}
// where a ball that comes back out under the fence stops: at cleo's feet, wherever she's standing along it
const cleoFeet = () => ({ x: clamp(G.cleo.x + 13 * (G.cleo.f || 1), X.dogF[0] + 12, X.dogF[1] - 12), z: -3 });
// a ball rolling over the grass, out under the bottom rail, and slowing to a stop at (x, z)
function* rollTo(b, x, z, dur) {
  b.st = 'push';
  b.h = 0;
  Snd.sfx('roll');
  tween(b, 'x', x, dur, 'out');
  tween(b, 'z', z, dur, 'out');
  tween(b, 'rot', b.rot + (x - b.x) / 5 + (b.z - z) / 9, dur, 'out');
  yield secs(dur);
  b.st = 'still';
}
const HOOKS = { x: 1799, y: -196, z: Z.porch - 6 }; // the dog's porch beam, where the christmas lights were
function* shoeBeat(xJ) {
  const v = G.cleo,
    j = G.jess,
    d = G.dog;
  // 1. she lets go of the ball and her leg goes back
  const q = j.handW || headAt(j),
    b = (G.ball = { x: q.x, h: Math.max(8, -q.y), z: 0, st: 'push', rot: 0 });
  j.ball = null;
  j.f = 1;
  j.face = 'grin';
  pose(j, 'kickBack', { k: 120, z: 0.55 });
  side(function* () {
    // the dog bounces back out of the way, ready: it knows what a ball does
    d.T.up = 0.7;
    jump(d, 80);
    yield* dogTo(...clearOf(d.x - 4, 96, X.dogF[0] + 30, X.dogF[1] - 30), 160);
    d.f = -1;
    d.T.bow = 1;
    d.wag = 1;
  });
  j.gaze = { x: j.x + 20, y: -4, keep: true };
  v.gaze = { x: j.x + 20, y: -8 };
  const fx = j.x + 21; // where it meets her foot
  yield* arc(b, fx, 1, 0, 0.42, b.h / 4, 1.2); // down it drops
  Snd.sfx('tick');
  pose(j, 'kick', { k: 420, z: 0.42 });
  yield* arc(b, fx + 1, 1, 8, 0.12, 2, 0.3); // and up off the pavement into her foot
  // 2. the kick. the ball goes over the fence and up the yard, and so does her shoe, higher, slower, end over end
  Snd.sfx('thump');
  kick(j, 0.14);
  j.sock = 'F';
  j.shoes.F = { st: 'off' };
  const sh = (G.shoe = mkShoe(j.x + 27, 0, 36));
  sh.rot = -0.4;
  side(function* () {
    yield* arc(sh, 1682, 162, 0, 1.3, 96, -4 * Math.PI - 0.25);
    Snd.sfx('thump');
    yield* arc(sh, 1687, 166, 0, 0.22, 4, -0.35);
    sh.st = 'lawn';
  });
  // the ball: off the bottom step of the porch, back down the yard, out under the fence, and it stops at cleo's feet
  side(function* () {
    yield* arc(b, 1802, 193, 7, 0.55, 46, 7);
    Snd.sfx('tick');
    yield* arc(b, 1798, 150, 0, 0.42, 16, -3);
    Snd.sfx('tick');
    yield* arc(b, 1794, 104, 0, 0.3, 6, -2);
    const f = cleoFeet();
    yield* rollTo(b, f.x, f.z, 1.15);
  });
  // everybody watches the shoe go
  side(function* () {
    yield frames(() => {
      if (sh.st !== 'air' || G.shoe !== sh) return true;
      const g = { x: sh.x, y: -sh.h - 5, z: sh.z };
      v.gaze = Object.assign({}, g);
      j.gaze = Object.assign({ keep: true }, g);
      d.T.up = 0.8;
      return false;
    });
  });
  d.T.bow = 0;
  yield secs(0.32);
  pose(j, 'stand', { k: 90, z: 0.6 });
  nudge(j, { fFy: -10, fFx: 12, fFa: 0.2, hFx: 22, hFy: -58, hBx: -20, hBy: -60 }, { k: 90, z: 0.6 }); // the leg comes down slowly. not all the way
  yield until(() => sh.st === 'lawn');
  // a beat. jess on one leg, looking at her sock
  pose(j, 'oneLeg', { k: 110, z: 0.55 });
  j.face = 'flat';
  j.gaze = Object.assign(spot(j, 14, -8), { keep: true });
  v.gaze = { x: j.x + 14, y: -8 };
  v.face = 'flat';
  // 3. the dog: not the ball. the shoe
  side(function* () {
    yield secs(0.35);
    d.wag = 1;
    d.T.up = 0;
    const f = sh.x >= d.x ? 1 : -1;
    yield* dogTo(sh.x - 22 * f, sh.z, 105);
    d.f = f;
    d.T.nose = 1;
    yield secs(0.3);
    d.shoe = true;
    G.shoe = null;
    Snd.sfx('rub');
    d.T.nose = 0;
    yield secs(0.25);
    d.f = (v.x + j.x) / 2 >= d.x ? 1 : -1; // and looks at them. well?
    d.T.up = 0.5;
    d.wag = 1;
    jump(d, 50);
  });
  yield secs(1);
  v.gaze = { x: sh.x, y: -10, z: sh.z };
  yield until(() => d.shoe);
  j.gaze = { x: d.x, y: -22, z: d.z, keep: true };
  v.gaze = { x: d.x, y: -22, z: d.z };
  yield secs(0.5);
  // 4. hey
  pose(j, 'yell', { k: 140 });
  j.face = 'yell';
  say(j, 'hey');
  yield held(0.1, 0.3);
  v.gaze = { who: j };
  v.face = 'worry';
  pose(v, 'unsure', { k: 120 });
  say(v, 'needA'); // and she's already going
  yield secs(0.45);
  j.face = 'grin';
  yield* jessOver(false, j.x + 10);
  v.gaze = null;
  v.face = 'flat';
  pose(v, 'pocket', { k: 100 });
  // 5 and 6. keep-away in the yard, and the ball at your feet. a real throw and the dog drops the shoe for it
  const P = (G.play = {
    shoe: true,
    state: 'keep',
    t0: RT,
    last: 'jess',
    brings: 0,
    cN: 0,
    jN: 1,
    weak: 0,
    picked: false,
    long: false,
    jessGo: false,
    jx: xJ + 175,
    home: xJ
  });
  G.stopX = X.dogF[1] - 12; // she can't go anywhere: her friend is in somebody's yard. she stops at the ends of the fence
  G.stopL = X.dogF[0] + 12;
  G.target = null;
  G.lock = false;
  side(playLife);
  side(keepAway);
  if (ballNear(v, 40)) G.hint = { text: '(hold, then let go)', after: RT + 0.6, done: () => !!G.aim || !G.play || !ballNear(G.cleo, 40) };
  yield until(() => P.state === 'go');
  // the dog's head snaps round, the shoe drops out of its mouth, and it's gone after the ball
  P.leaving = true;
  G.lock = true;
  G.target = null;
  G.view = { at: (G.view && G.view.at) || v.x };
  yield secs(0.12);
  const bl = G.ball;
  d.T.bow = d.T.sit = 0;
  d.T.up = 0.9;
  d.f = bl && bl.lx >= d.x ? 1 : -1;
  yield secs(0.22);
  d.shoe = false;
  const s2 = (G.shoe = mkShoe(d.x + 15 * d.f, Math.max(40, d.z - 1), 9));
  s2.rot = 1.1;
  side(function* () {
    yield* arc(s2, s2.x + 3 * d.f, s2.z, 0, 0.24, 2.5, -0.95);
    Snd.sfx('thump');
    s2.st = 'lawn';
  });
  side(function* () {
    if (G.ball) yield* dogGet();
    // back with it: near the fence, between the two of them, sitting, the ball in its mouth. waiting
    yield* dogTo(...clearSpot(56), 120);
    d.f = v.x >= d.x ? 1 : -1;
    d.T.sit = 1;
    d.T.up = 0.4;
    d.wag = 1;
  });
  // jess: after the shoe
  yield until(() => !j.gl);
  j.moving = false;
  j.vx = 0;
  yield until(() => s2.st === 'lawn');
  {
    const sd = j.x <= s2.x ? -1 : 1,
      tx = s2.x + sd * 21,
      tz = s2.z,
      L = Math.hypot(tx - j.x, tz - j.z);
    pose(j, 'slouch', { k: 140 });
    j.gaze = { x: s2.x, y: -4, z: s2.z, keep: true };
    if (L > 3) {
      if (Math.abs(tx - j.x) > 1) j.f = Math.sign(tx - j.x);
      yield* walkTo(j, tx, tz, Math.max(0.3, L / 120));
    }
    j.f = s2.x >= j.x ? 1 : -1;
  }
  pose(j, 'stoop', { k: 160, z: 0.55 });
  yield secs(0.42);
  G.shoe = null;
  j.shoes.F = { st: 'hand' };
  Snd.sfx('rub');
  pose(j, 'pinch', { k: 110, z: 0.55 });
  j.face = 'tight';
  j.gaze = Object.assign(spot(j, 30 * j.f, -58), { keep: true });
  yield secs(0.9);
  // 9. still in the yard, the shoe in her hand: she looks up at the porch
  if (Math.abs(j.x - v.x) > 4) v.f = Math.sign(j.x - v.x);
  j.face = 'flat';
  j.f = HOOKS.x >= j.x ? 1 : -1;
  j.gaze = Object.assign({ keep: true }, HOOKS);
  pose(j, 'lookUp', { k: 90 });
  yield secs(0.75);
  say(j, 'lightsGone');
  yield held(0.2, 0.7);
  v.gaze = { who: j };
  say(v, 'whatLights');
  yield held(0.1, 0.3);
  v.gaze = Object.assign({}, HOOKS);
  pose(v, 'gazeUp', { k: 90 });
  say(j, 'sinceSix');
  yield held(0.3, 0.6);
  openClue('lights');
  v.gaze = { who: j };
  pose(v, 'pocket', { k: 100 });
  // and back over, somewhere clear of cleo
  {
    const lo = X.dogF[0] + 22,
      hi = X.dogF[1] - 22,
      c1 = clamp(v.x - 84, lo, hi),
      c2 = clamp(v.x + 84, lo, hi),
      ex = [c1, c2].filter(x => Math.abs(x - v.x) > 60).sort((a, b) => Math.abs(a - j.x) - Math.abs(b - j.x))[0] || c1;
    j.gaze = { x: ex, y: -10, z: 18, keep: true };
    pose(j, 'pinch', { k: 110 });
    yield* jessOver(true, ex);
  }
  // 8. on the pavement: the shoe, at arm's length
  j.f = v.x >= j.x ? 1 : -1;
  v.f = -j.f;
  pose(j, 'pinch', { k: 110, z: 0.55 });
  j.face = 'tight';
  j.gaze = Object.assign(spot(j, 30 * j.f, -58), { keep: true });
  v.gaze = { who: j };
  yield secs(0.35);
  say(j, 'wet');
  yield held(0.3, 0.6);
  // she gets it on, hopping
  j.sock = null;
  j.shoes.F = { st: 'foot', on: 0.25, crush: 1 };
  j.gaze = Object.assign(spot(j, 14 * j.f, -10), { keep: true });
  j.face = 'effort';
  pose(j, 'hopFix', { k: 200, z: 0.5 });
  tween(j.shoes.F, 'on', 0.85, 1.6, 'out');
  v.gaze = { x: j.x + 14 * j.f, y: -8 };
  say(v, 'isOn');
  for (let i = 0; i < 3; i++) {
    pose(j, 'hopC', { k: 260, z: 0.5 });
    yield secs(0.1);
    jump(j, 120 + i * 15);
    glide(j, j.x + (i === 1 ? -3 : 2) * j.f, 0.24, 'io');
    pose(j, i % 2 ? 'hopFix' : 'reach', { k: 260, z: 0.5 });
    yield secs(0.05);
    yield until(() => !(j.hop > 0));
    pose(j, 'hopLand', { k: 260, z: 0.5 });
    yield secs(0.12 + (i === 1 ? 0.15 : 0));
  }
  pose(j, 'slouch', { k: 160, z: 0.5 });
  kick(j, -0.12);
  Snd.sfx('stamp');
  j.face = 'smug';
  j.gaze = { who: v, until: RT + 1.5 };
  yield held(0.2, 0.4);
  say(j, 'enough');
  yield held(0.2, 0.5);
  v.gaze = null;
  v.face = 'flat';
  j.face = 'grin';
  j.z = 0;
  // 10. and the dog brings the ball: the fetch toy, as it was
  G.stopL = null;
  yield* dogPlay(j.x, { picked: P.picked, cN: P.cN, long: P.long });
}
// jess over the dog's low fence: hands on the top rail, a little hop with her knees tucked, over, and down on the other side.
// out: from the yard back onto the pavement. x: where along the fence
function* jessOver(out, x) {
  const j = G.jess,
    fz = Z.fence - 10,
    z0 = out ? fz + 15 : fz - 9,
    z1 = out ? 2 : fz + 16;
  x = clamp(x, X.dogF[0] + 18, X.dogF[1] - 18);
  {
    const L = Math.hypot(x - j.x, z0 - j.z);
    if (L > 2) {
      if (Math.abs(x - j.x) > 1) j.f = Math.sign(x - j.x);
      yield* walkTo(j, x, z0, Math.max(0.25, L / (out ? 70 : 110)));
    }
  }
  pose(j, 'fence', { k: 170, z: 0.55 }); // hands on the rail, and down a little: the wind-up
  yield secs(0.32);
  Snd.sfx('creak');
  pose(j, 'vault', { k: 300, z: 0.5 });
  jump(j, 178);
  glide(j, j.x + 7 * (j.f || 1), 0.36, 'io', 0, z1);
  yield secs(0.36);
  pose(j, 'ready', { k: 220, z: 0.5 });
  yield until(() => !(j.hop > 0));
  yield secs(0.22);
  j.z = z1;
  if (out) {
    yield* walkTo(j, j.x + 3 * (j.f || 1), 0, 0.3);
    j.z = 0;
  }
}
// somewhere in the yard that shows right behind cleo's head (or jess's, when she's on the pavement) would make one white blob of the two.
// behindCleo: is it? clearOf: the nearest place along that isn't
const behindCleo = (x, z) => z < 175 && Math.abs(proj(x, 0, z).x - ax(G.cleo)) < 54;
function clearOf(x, z, lo, hi) {
  if (!behindCleo(x, z)) return [x, z];
  const s = proj(x, 0, z).s,
    v = ax(G.cleo),
    q = proj(x, 0, z).x,
    a = x + (v - 56 - q) / s,
    b = x + (v + 56 - q) / s,
    c = [a, b].filter(u => u >= lo && u <= hi).sort((u, w) => Math.abs(u - x) - Math.abs(w - x));
  return c.length ? [c[0], z] : [x, 178];
}
// where the dog waits, a little back from the fence: clear of both of them, near the middle of the picture
function clearSpot(z) {
  const v = G.cleo,
    j = G.jess,
    lo = X.dogF[0] + 30,
    hi = X.dogF[1] - 30,
    ok = x => Math.abs(proj(x, 0, z).x - ax(v)) > 64 && Math.abs(proj(x, 0, z).x - ax(j)) > 60;
  let best = clamp((v.x + j.x) / 2, lo, hi);
  for (let i = 0; i < 40 && !ok(best); i++) best = clamp((v.x + j.x) / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 9, lo, hi);
  return [best, z];
}
// keep-away, in the yard: she goes for it, it play-bows, dodges a few steps, stops and waits for her. for as long as it takes
function* keepAway() {
  const j = G.jess,
    d = G.dog,
    P = G.play,
    on = () => G.play === P && P.state === 'keep',
    stop = () => !on() || P.pause,
    lo = X.dogF[0] + 28,
    hi = X.dogF[1] - 28;
  // stopped halfway: nobody is left walking on the spot
  const settle = function* () {
    yield until(() => !j.gl);
    j.moving = false;
    j.vx = 0;
    d.moving = false;
    d.vx = 0;
  };
  let n = 0;
  while (on()) {
    if (P.pause) {
      // a ball in the air: they both stop and watch it come down. the dog doesn't move a paw
      yield* settle();
      d.T.bow = 0;
      d.T.up = 0.7;
      d.wag = 1;
      pose(j, 'slouch', { k: 120 });
      yield until(() => {
        const b = G.ball;
        if (b) {
          j.gaze = { x: b.x, y: -b.h - 4, z: b.z, keep: true };
          if (Math.abs(b.x - d.x) > 12) d.f = b.x >= d.x ? 1 : -1;
        }
        return !on() || !P.pause;
      });
      j.gaze = null;
      continue;
    }
    n++;
    // the dog waits for her: down on its front, bum up, the tail going
    const sd = j.x <= d.x ? -1 : 1;
    d.f = -sd;
    d.T.up = 0;
    d.T.bow = 1;
    d.wag = 1;
    if (n > 1) jump(d, 50 + Math.random() * 40);
    pose(j, 'ready', { k: 120, z: 0.55 });
    j.face = 'grin';
    j.gaze = { x: d.x, y: -22, z: d.z, keep: true };
    let tx = clamp(d.x + sd * (42 + Math.random() * 8), lo - 10, hi + 10),
      tz = clamp(d.z + (Math.random() - 0.5) * 12, 40, 175);
    if (behindCleo(tx, tz)) tx = clamp(d.x - sd * 44, lo - 10, hi + 10); // not right behind cleo's head: from the other side of it
    const L = Math.hypot(tx - j.x, tz - j.z);
    if (L > 6) {
      if (Math.abs(tx - j.x) > 2) j.f = Math.sign(tx - j.x);
      if (!(yield* task(walkTo(j, tx, tz, Math.max(0.35, L / (85 + Math.random() * 25))), stop))) {
        yield* settle();
        continue;
      }
    }
    j.f = d.x >= j.x ? 1 : -1;
    // a moment, eye to eye
    if (!(yield* task(pause1(0.15 + Math.random() * 0.5), stop))) continue;
    // the lunge. and it's gone: a hop, and off a few steps away from her (round past her if it's cornered)
    pose(j, 'grab', { k: 320, z: 0.45 });
    j.face = 'effort';
    glide(j, j.x + j.f * 13, 0.22, 'out');
    d.T.bow = 0;
    jump(d, 120);
    let dx = d.x - sd * (55 + Math.random() * 40),
      dz = d.z + (Math.random() - 0.5) * 90;
    if (dx < lo || dx > hi) {
      dx = d.x + sd * (75 + Math.random() * 30);
      dz = d.z > 110 ? d.z - 80 : d.z + 80;
    }
    [dx, dz] = clearOf(clamp(dx, lo, hi), clamp(dz, 45, 172), lo, hi);
    if (!(yield* task(dogTo(dx, dz, 240), stop))) {
      yield* settle();
      continue;
    }
    d.f = j.x >= d.x ? 1 : -1; // round, to face her. come on, then
    d.T.up = 0.5;
    pose(j, 'slouch', { k: 110, z: 0.6 });
    j.face = 'annoyed';
    j.gaze = { x: d.x, y: -22, z: d.z, keep: true };
    if (!(yield* task(pause1(0.35 + Math.random() * 0.9), stop))) continue;
  }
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
function* dogPlay(xJ, was) {
  const v = G.cleo,
    j = G.jess,
    d = G.dog,
    P = (G.play = Object.assign(
      { t0: RT, last: 'jess', brings: 0, cN: 0, jN: 1, picked: false, long: false, jessGo: false, jx: xJ + 175, home: xJ },
      was || {}
    ));
  G.stopX = G.stopL = null;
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
        if (!(v.moving && ballNear(v, 70)) && !G.look) left += dt; // walking up to it doesn't count as leaving it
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
// the press: shorter than AIM_TAP is the careful little lob; AIM_TAP + AIM_FULL is all the way back
const AIM_TAP = 0.3,
  AIM_FULL = 0.6;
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
  if (P.shoe) {
    // the dog has the shoe: she turns to throw it right past the dog, to the far end of the yard from it
    const fe = farEnd();
    if (Math.abs(fe - v.x) > 30) v.f = Math.sign(fe - v.x);
  }
  // how hard: counted from your press, not from when she has the ball up. she takes a second over the wet ball the first time,
  // and a hold that long felt like a long hold, and came out as a tap
  const power = () => clamp(((A.up != null ? A.up : RT) - A.t0 - AIM_TAP) / AIM_FULL, 0, 1);
  let w = power();
  if (A.up != null && w >= 0.3) {
    // you let go while she was still picking it up: she still winds up, quickly, so you see the throw you asked for
    for (let i = 0; i < 6; i++) {
      const T = {};
      for (const k in WIND[0]) T[k] = lerp(WIND[0][k], WIND[1][k], ease((w * (i + 1)) / 6));
      pose(v, T, { k: 160, z: 0.5 });
      v.pose = 'wind';
      yield secs(0.035);
      if (!live()) return;
    }
  }
  yield frames(() => {
    if (!live()) return true;
    w = power();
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
  if (P.shoe) yield* shoeThrow(v, P, w, lob, live, thrown);
  else if (lob) {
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
// the end of the yard furthest from the dog
const farEnd = () => (G.dog.x > (X.dogF[0] + X.dogF[1]) / 2 ? X.dogF[0] + 40 : X.dogF[1] - 40);
// your throw while the dog has jess's shoe. a real one (held about a second: the same as the one that gets "okay, wow.") goes far up the yard
// and the dog drops the shoe for it. anything less: the dog watches it come down, keeps the shoe, and the ball rolls back out to you
function* shoeThrow(v, P, w, lob, live, thrown) {
  // most of the way back is enough. and after two short ones, any real throw does it: nobody gets stuck at a fence
  const good = !lob && (w > 0.6 || P.weak >= 2);
  if (good) {
    const fe = farEnd();
    if (Math.abs(fe - v.x) > 30 && Math.sign(fe - v.x) !== v.f) v.f = Math.sign(fe - v.x);
  }
  if (lob) {
    pose(v, 'lob', { k: 200, z: 0.5 });
    yield secs(0.2);
    if (!live()) return;
    pose(v, 'lob2', { k: 300, z: 0.45 });
    yield secs(0.08);
  } else {
    pose(v, 'fling', { k: 420, z: 0.4 });
    kick(v, 0.12);
    yield secs(0.09);
  }
  if (!live()) return;
  if (good) {
    throwBall(v, clamp(farEnd() + (Math.random() - 0.5) * 30, X.dogF[0] + 25, X.dogF[1] - 25), 160 + Math.random() * 15, 290);
    thrown();
    P.state = 'go';
    v.face = 'grin';
  } else {
    const tx = clamp(v.x + v.f * (lob ? 28 : lerp(40, 80, w)), X.dogF[0] + 20, X.dogF[1] - 20);
    throwBall(v, tx, lob ? 46 : lerp(55, 85, w), lob ? 75 : lerp(150, 200, w));
    thrown();
    P.weak++;
    v.face = 'flat';
    const wb = G.ball;
    side(() => weakBall(P, wb));
    G.hint = { text: '(hold it longer)', after: RT + 1.2, done: () => !!G.aim || !G.play || P.state !== 'keep' };
  }
}
// a throw that wasn't enough: it comes down, the dog watches it and doesn't move, and it rolls back out under the fence to her.
// after the second, jess (once): "further."
function* weakBall(P, b) {
  const j = G.jess,
    v = G.cleo;
  P.pause = true;
  yield until(() => G.ball !== b || b.st !== 'air' || G.play !== P);
  yield secs(0.3);
  if (G.play === P && P.weak === 2 && !P.further) {
    P.further = true;
    j.gaze = { who: v, until: RT + 1.3, keep: true };
    j.face = 'annoyed';
    say(j, 'further');
  }
  yield secs(0.25);
  if (G.ball !== b || G.play !== P || P.state !== 'keep') {
    P.pause = false;
    return;
  }
  const f = cleoFeet();
  yield* rollTo(b, f.x, f.z, 1.1);
  P.pause = false;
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
    if (!P.shoe && !P.jessGo && !j.ball && !(j.gaze && (j.gaze.keep || j.gaze.until))) j.gaze = Object.assign({}, g);
    // the dog, waiting for the ball to come back over: a bow, a bounce, the tail never stops
    if (!P.shoe && ballOnPave() && !d.moving && !d.ball && RT > antT) {
      antT = RT + 0.8 + Math.random() * 1.2;
      d.wag = 1;
      const k = Math.random();
      if (k < 0.4) d.T.bow = d.T.bow ? 0 : 1;
      else if (k < 0.75) jump(d, 45 + Math.random() * 40);
      else d.T.up = 0.4 + Math.random() * 0.5;
    }
    // jess, standing about: her weight goes from one foot to the other, her head tips
    if (!P.shoe && !P.jessGo && !j.ball && !j.moving && j.pose === 'slouch' && RT > fidT) {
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
  d.shoe = false;
  G.shoe = null;
  G.jess.sock = null;
}

// ---------- looking: odd things along the street, and cleo's list ----------
// each clue: where the odd thing is (x, y on its own plane z), the note she writes, and st: 'hidden' (not yet), 'open' (a "?" over it when she's
// near), 'found' (on her list). G.clues holds them by id; G.list is the ids in the order she wrote them down (later scenes cross them off).
// a press on the "?" (or Space/Enter with one in reach) and she looks properly: she turns to it, the notebook comes out, one plain line.
const CLUES = [
  { id: 'lights', x: HOOKS.x, y: HOOKS.y, z: HOOKS.z, note: 'porch lights. gone. the hooks are still there.' },
  { id: 'drum', x: WASH.x, y: -100, z: WASH.z, note: "washing machine drum. toby's." },
  { id: 'tracks', x: TRACKS.x0 + (TRACKS.x1 - TRACKS.x0) * 0.6, y: 0, z: 120, note: 'wheel tracks. two. close together.' },
  { id: 'arrow', x: ARROW.x, y: 0, z: ARROW.z, note: 'an arrow. chalk.' },
  { id: 'lead', x: 3362, y: KL.yy, z: 236, note: 'a lead from her back door. it goes up the tree.' }
];
const LOOK_R = 220; // how near she has to be, along the street
function mkClues() {
  const o = {};
  for (const c of CLUES) o[c.id] = Object.assign({ st: 'hidden', al: 0 }, c);
  return o;
}
function openClue(id) {
  const c = G.clues[id];
  if (c && c.st === 'hidden') {
    c.st = 'open';
    c.t0 = RT;
  }
}
// the open clue nearest her, if one is in reach
function clueNear() {
  let best = null,
    bd = LOOK_R;
  for (const id in G.clues) {
    const c = G.clues[id];
    if (c.st !== 'open') continue;
    const dd = Math.abs(c.x - G.cleo.x); // along the street, the same however the camera stands
    if (dd < bd) {
      bd = dd;
      best = c;
    }
  }
  return best;
}
// she's free to stop and look: nothing else has her
const canLook = () =>
  !!G && !G.lock && !G.look && !G.aim && !G.noLook && !G.cleo.ball && (!G.route || G.route.look) && !G.cleo.gl && state === 'play'; // route.look: a walk you can stop to look on
function lookAt(id) {
  const c = G.clues[id];
  if (!c || c.st !== 'open' || G.look) return false;
  G.look = { c, t0: RT };
  G.target = null;
  side(lookBeat);
  return true;
}
function* lookBeat() {
  const v = G.cleo,
    c = G.look.c,
    lk = G.lock;
  G.lock = true;
  G.target = null;
  G.hint = G.hint && G.hint.text === '(hold, then let go)' ? G.hint : null;
  v.watch = false;
  const q = proj(c.x, c.y, c.z);
  if (Math.abs(q.x - v.x) > 3) v.f = Math.sign(q.x - v.x);
  v.gaze = { x: c.x, y: c.y, z: c.z, keep: true };
  pose(v, 'gazeUp', { k: 110, z: 0.6 });
  v.face = 'flat';
  yield secs(0.55);
  // the notebook, out of her pocket
  pose(v, 'note', { k: 140, z: 0.55 });
  tween(v, 'book', 1, 0.25, 'out');
  Snd.sfx('page');
  yield secs(0.3);
  c.st = 'found';
  c.found = RT;
  G.list.push(c.id);
  fresh();
  const r = pencil(G.list.length + '. ' + c.note, { sky: true, big: 1.2 });
  v.writing = RT;
  side(function* () {
    yield secs(r.dur + 3);
    if (r.fade == null) r.fade = RT;
  }); // readable for about three seconds once it's written, then gone
  // a look back up at it while she writes, and down again
  yield secs(0.7);
  v.gaze = { x: c.x, y: c.y, z: c.z, keep: true };
  nudge(v, { ht: 0.05 }, { k: 90 });
  yield secs(0.45);
  v.gaze = Object.assign(spot(v, 16 * v.f, -58), { keep: true });
  nudge(v, { ht: 0.3 }, { k: 90 });
  yield secs(0.5);
  tween(v, 'book', 0, 0.2, 'in');
  pose(v, 'pocket', { k: 110, z: 0.55 });
  yield secs(0.2);
  v.book = 0;
  v.writing = null;
  v.gaze = null;
  G.look = null;
  if (G.lock) G.lock = lk;
}
// each frame: with a "?" in reach and nothing else going on, her head turns to it, now and then (and when it first comes in reach)
function stepLook() {
  const v = G.cleo,
    c = clueNear();
  if (!c) G.lookC = null;
  if (!c || !canLook()) return;
  if (G.lookC !== c) {
    G.lookC = c;
    G.lookT = RT + 0.4;
  }
  if (RT > G.lookT && !(v.gaze && v.gaze.keep) && !(G.ball && G.ball.st === 'air')) {
    v.gaze = { x: c.x, y: c.y, z: c.z, keep: true, until: RT + 1.3 };
    G.lookT = RT + 4.5 + Math.random() * 2.5;
  }
}

// ---------- toby's washing machine ----------
// after the scare: toby has news. somebody took the inside of their washing machine (it's out on the lawn by his steps, the lid up)
function* secretBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    wq = () => ({ x: WASH.x, y: -40, z: WASH.z });
  act(t, null);
  pose(t, 'stand', { k: 160, z: 0.5 });
  t.f = t.x < j.x ? 1 : -1;
  t.face = 'flat';
  t.gaze = { who: j };
  yield secs(0.5);
  nudge(t, { lean: 0.12, ht: 0.08 }, { k: 120 }); // he leans in. this is news
  t.face = 'wide';
  say(t, 'drumGone');
  yield held(0.3, 0.3);
  pose(j, 'slouch', { k: 70, z: 0.7 }); // the arms come down. she's still dripping
  j.face = 'annoyed';
  say(j, 'theInside');
  yield held(0.3, 0.3);
  // the round bit: he points at it, out on the lawn with its lid up
  t.f = WASH.x < t.x ? -1 : 1;
  pose(t, 'point', { k: 220, z: 0.45 });
  nudge(t, { hFy: -50 }, { k: 200 });
  t.gaze = wq();
  t.face = 'grin';
  say(t, 'roundBit');
  yield secs(0.5);
  v.gaze = wq();
  j.gaze = wq();
  yield held(0.7, 0.7);
  // cleo, at the machine a while longer. then at him
  pose(v, 'unsure', { k: 80, z: 0.6 });
  v.face = 'flat';
  yield secs(0.4);
  v.gaze = { who: t };
  say(v, 'whyWant');
  yield cleared(0.2);
  t.f = t.x < v.x ? 1 : -1;
  t.gaze = { who: v };
  pose(t, 'proud', { k: 200, z: 0.45 });
  t.face = 'smug';
  say(t, 'hundreds');
  yield held(0.8, 0.6);
  openClue('drum');
  openClue('tracks');
  openClue('arrow');
  // he doesn't run on ahead any more: the next house along, a window opens (windowBeat)
  run(windowBeat, true);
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

// ---------- natalie: the girl at the window (scene 4), following her (5) ----------
// the porch roof under her window slopes from the wall (z 226, NAT.top - 16 high) down to its front edge (z 200, NAT.top)
const roofY = z => lerp(NAT.top, NAT.top - 16, clamp((z - 200) / 26, 0, 1));
const NWIN = () => ({ x: NAT.win[0] + NAT.win[2] / 2, y: NAT.win[1] + NAT.win[3] / 2, z: Z.house }); // her window, to look at
const natAt = () => ({ x: G.nat.x, y: G.nat.y - 60, z: G.nat.z }); // to look at her
// where the three crouch behind toby's bush while she goes by (toby back in it, where he was all evening)
const BUSHH = { toby: [X.bush - 14, 0, Z.bush + 10], jess: [2588, 0, 58], cleo: [2626, 0, 66] };
// natalie, her wagon, the arrow and the lead as they are at the start of the evening (newGame, skipTo)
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
    duck: null,
    duckPtr: null,
    duckKey: false,
    duckKz: false,
    lookBack: null,
    folTalk: false,
    folFrom: null,
    natStage: null
  });
  Object.assign(G, { quiet2: false, endText: null, hid: false, natLeadDone: false, sill: null, oball: null, xMax: null, upKz: false });
  Object.assign(G, { dipTalk: false, hill: false, lawnL: null });
  Object.assign(G, { hide: null, caught: false, diveReq: false, lastCover: null, lbEnd: 0, pressT: 0, pressX: null }); // the new game's following (sneakBeat)
  Object.assign(n, { qmS: 1, tellT: null });
  Object.assign(n, { coat: false, hairPencil: false, bisc: false, book: 0, bite: false, ballN: null, specs: false, specY: 0, glint: null, qm: null });
  Object.assign(n, { gog: null, sheet: false, coatHeld: false, sleeve: 1 });
  for (const a of [G.cleo, G.jess]) if (a) Object.assign(a, { sneak: false, hush: false });
  Object.assign(G.S, { natIn: false, obsDoor: 0, cut: 0, lever: 0, knife: 0, hoop: 0, past: 0, drumT: null, drumGlow: null, faceLit: 0, obsPow: 1 });
  Object.assign(G.S, { slotFlare: null, hoopOwn: 0, open: 0, openT: 0, hoopFlare: null, kids: [] });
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
  if (G.dog) G.dog.cock = 0;
  Object.assign(ARROW, { x: ARROW.x0, a: 1, nk: 0 });
  if (G.clues && G.clues.arrow) G.clues.arrow.x = ARROW.x0;
  Object.assign(G.S, { natSash: 0, leadK: 0, leadGone: false, noClues: false });
  if (G.wagon && G.wagon.nat) G.wagon = null;
}
// the wagon after her back hand: on her plane, with some slack in the handle, never pushed. it rattles when it rolls (written by it, fainter the further away)
function stepWagonN(dt) {
  const w = G.wagon,
    n = G.nat;
  if (!w || !w.nat) return;
  const h = w.puller === n && n.born && n.hP && n.hP.B;
  if (h) {
    w.hand = { x: h.x, y: h.y };
    const dx = h.x - (w.x + WAG.front * w.hf),
      dz = n.z - w.z,
      d = Math.hypot(dx, dz),
      over = d - WAG.slack;
    if (Math.abs(h.x - w.x) > 8) w.hf = Math.sign(h.x - w.x);
    if (over > 0) {
      w.x += (dx / d) * over;
      w.z += (dz / d) * over;
      w.rot += (Math.sign(dx) * over) / 5;
      w.vx = over / Math.max(dt, 0.001);
    } else w.vx *= 0.8;
  } else {
    if (w.hand && !w.held) w.hand = null;
    w.vx *= 0.8;
  }
  if (Math.abs(w.vx) > 18 && RT > (w.rt || 0)) {
    const far = Math.abs(w.x - G.cleo.x),
      k = clamp(1.15 - (far - 200) / 380, 0.2, 1);
    noise(FX.rattle, w.x + w.hf * 8, -22, { z: w.z, sz: 0.5 * (0.6 + 0.4 * k), al: k, rot: (Math.random() - 0.5) * 0.25 });
    w.rt = RT + 0.55;
  }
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
const FOL_Z = FULL ? 0.62 : 0.58,
  folLead = () => W / KB / FOL_Z - (FULL ? 92 : 146); // the new game frames jess too, half a step behind cleo
// natalie: never frozen while she waits. she hitches the pack, glances along the way ahead (not the big look), looks down at her boots.
// with the torch out it stays out in front of her
function* natIdle() {
  const n = G.nat;
  for (let i = 0; ; i++) {
    const lit = n.torch && n.torch.held;
    if (!FULL && !lit && G.fol && i % 4 === 3) {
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
// scene 4. a window opens in the house next to toby's. a backpack, a girl. (toby goes in, when he's there.) jess goes after her
// toby's mum calls him in, and he goes, backwards up his path at first: "tell me what she does."
function* tobyGoesIn() {
  const v = G.cleo,
    t = G.toby,
    S = G.S;
  say(MUM, 'marsh', { at: [2790, -190, Z.house] });
  t.face = 'wide';
  jump(t, 60);
  t.gaze = { x: 2780, y: -150, z: Z.house, until: RT + 1 };
  yield held(0.4, 0.3);
  t.f = 1;
  say(t, 'tComing');
  yield held(0.3, 0.2);
  // up his path. the first few steps backwards, at them
  yield* walkRoute(
    t,
    [
      [2620, 0, 34],
      [2768, 0, 30]
    ],
    110
  ); // behind the girls, not through them
  t.f = -1;
  t.gaze = { who: v };
  t.face = 'grin';
  pose(t, 'beckon', { k: 180 });
  side(function* () {
    yield* walkRoute(t, [[2768, 0, 60]], 50);
    t.f = 1;
    t.gaze = null;
    pose(t, 'stand', { k: 120 });
    yield* walkRoute(
      t,
      [
        [2768, 0, 184],
        [2768, -12, 194],
        [2770, -12, 200],
        [2772, -24, 208],
        [2776, -24, Z.house - 3]
      ],
      100
    );
    tween(S, 'tDoor', 1, 0.3, 'out');
    Snd.sfx('door');
    yield secs(0.35);
    t.born = false;
    yield secs(0.3);
    tween(S, 'tDoor', 0, 0.25, 'in');
    yield secs(0.25);
    Snd.sfx('door');
  });
  yield secs(0.3);
  say(t, 'tellMe');
  yield cleared(0.4);
}
function* windowBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    n = G.nat,
    S = G.S;
  G.lock = true;
  G.view = VIEW.toby;
  G.natStage = 'window';
  const solo = !t.born; // come straight from jess's: toby isn't there
  yield secs(0.7);
  // the sash goes up. toby hears it first
  tween(S, 'natSash', 1, 0.8, 'io');
  Snd.sfx('creak');
  yield secs(0.25);
  t.gaze = Object.assign(NWIN(), { keep: true });
  t.face = 'wide';
  pose(t, 'tiptoe', { k: 160, z: 0.5 });
  yield secs(0.45);
  j.gaze = Object.assign(NWIN(), { keep: true });
  yield secs(0.2);
  v.gaze = Object.assign(NWIN(), { keep: true });
  v.face = 'flat';
  pose(v, 'gazeUp', { k: 90, z: 0.6 });
  side(natOut);
  // she's at the hedge, and she'll come this way. down behind the bush, all three: toby back in it, the girls behind it
  side(function* () {
    yield until(() => G.natStage === 'tug');
    G.view = { at: VIEW.toby.at - 45 }; // a little left, to keep her in the frame at the hedge
    t.face = 'wide';
    side(function* () {
      yield* walkRoute(t, [BUSHH.toby], 120);
      t.f = 1;
      pose(t, 'hide', { k: 140, z: 0.55 });
    });
    pose(j, 'yank', { k: 220, z: 0.45 });
    yield secs(0.12);
    side(function* () {
      yield* walkRoute(j, [[j.x - 4, 0, 30], BUSHH.jess], 110);
      j.f = 1;
      pose(j, 'duckJ', { k: 150, z: 0.55 });
    });
    pose(v, 'yanked', { k: 260, z: 0.4 });
    v.face = 'wide';
    yield secs(0.2);
    yield* walkRoute(v, [[v.x - 20, 0, 26], BUSHH.cleo], 115);
    v.f = -1;
    pose(v, 'duck', { k: 150, z: 0.55 });
    for (const a of [v, j, t]) a.gaze = { who: n, keep: true };
  });
  // the three watch. heads follow her
  yield until(() => G.natStage === 'out');
  for (const a of [v, j, t]) a.gaze = { who: n, keep: true };
  yield secs(0.4);
  if (!solo) {
    t.f = n.x < t.x ? -1 : 1;
    pose(t, 'point', { k: 200, z: 0.45 });
    nudge(t, { hFy: -62 }, { k: 200 });
    t.face = 'grin';
    say(t, 'thatsNat');
    yield cleared(0.3);
    pose(t, 'stand', { k: 140 });
    t.face = 'flat';
  }
  j.face = 'flat';
  nudge(j, { ht: 0.05, lean: 0.04 }, { k: 80 });
  say(j, solo ? 'whoThat' : 'natWho');
  yield cleared(0.6);
  v.gaze = { who: j, until: RT + 1.4 };
  say(v, 'inClass');
  yield cleared(0.3);
  j.face = 'skept';
  say(j, 'isNot');
  yield cleared(0.7);
  v.gaze = { who: j, until: RT + 1.2 };
  v.face = 'flat';
  say(v, 'sitsBehind');
  yield cleared(0.2);
  for (const a of [v, j, t]) a.gaze = { who: n, keep: true };
  j.face = 'wide';
  // she goes by along the pavement, in front of the bush, her head down
  yield until(() => G.natStage === 'street' && n.x > BUSHH.cleo[0] - 40);
  G.view = VIEW.toby;
  yield until(() => n.x > BUSHH.cleo[0] + 90);
  yield secs(0.6);
  // up again, back on the pavement. a breath
  if (!solo)
    side(function* () {
      yield* walkRoute(t, [[X.bush + 10, 0, 6]], 70);
      pose(t, 'stand', { k: 120 });
      t.f = 1;
    });
  pose(j, 'creep', { k: 100 });
  side(function* () {
    yield* walkRoute(j, [[2640, 0, 0]], 70);
    j.f = 1;
    pose(j, 'slouch', { k: 90 });
  });
  pose(v, 'creep', { k: 100 });
  yield* walkRoute(v, [[2700, 0, 0]], 70);
  v.f = 1;
  pose(v, 'pocket', { k: 90 });
  for (const a of [v, j, t]) a.gaze = { who: n, until: RT + 2 };
  yield secs(0.5);
  if (!solo) yield* tobyGoesIn();
  // jess
  v.gaze = { who: n };
  j.gaze = { who: n };
  yield secs(0.4);
  j.face = 'smug';
  j.f = 1;
  say(j, 'comeOn');
  yield held(0.3, 0.3);
  // she's already going. half crouched
  pose(j, 'creep', { k: 110 });
  side(function* () {
    yield* walkRoute(
      j,
      [
        [v.x - 6, 0, -26],
        [v.x + 62, 0, -20]
      ],
      62
    ); // round her on the kerb side
    j.f = 1;
  });
  yield secs(0.2);
  v.gaze = { who: j };
  v.face = 'annoyed';
  say(v, 'notFollowing');
  yield cleared(0.1);
  v.face = 'flat';
  run(followBeat, true);
}
// natalie out of her window, down the porch roof, onto the lawn, a look round the end of the hedge, and off along the pavement
function* natOut() {
  const n = G.nat,
    S = G.S,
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
  G.natStage = 'tug'; // (the name is old: she's at the hedge. the three get down behind toby's bush)
  yield secs(0.7);
  n.f = -1;
  n.gaze = { x: n.x - 300, y: -40, z: 0 };
  nudge(n, { ht: 0.1 }, { k: 120 });
  yield secs(0.8);
  n.f = 1;
  n.gaze = null;
  if (!FULL) {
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
  }
  pose(n, 'hitch', { k: 180, z: 0.45 });
  kick(n, 0.07);
  yield secs(0.35);
  pose(n, 'go', { k: 120 });
  G.natStage = 'street';
  const nz = FULL ? 0 : NZ;
  yield* natTo(
    [
      [NAT.steps[0] + 14, 0, 62],
      [NAT.steps[0] + 16, 0, nz + 6],
      [NAT.steps[0] + 40, 0, nz],
      [FULL ? 2960 : NAT_GO, 0, nz]
    ],
    62,
    'go'
  );
  G.natStage = 'gone';
  act(n, natIdle);
}

// scene 5: following her. the walk is yours (left and right). press and hold anywhere to duck, let go to stand. she stops and looks back three times
// G.fol: the following, while it lasts. G.duck: { by: 'you' | 'jess' } while cleo is down. G.lookBack: while natalie looks back (phase 'tell', then 'look')
const FOL = FULL ? { near: 230, wait: 430, far: 560, look: 310 } : { near: 190, wait: 380, far: 480, look: 262 }; // look: she turns round only once you are this near, so you see her do it
// cover along the way: a hedge (you step back behind it), a mailbox (crouch behind it), the lamp post (jess, and none of her hidden) with a hedge for cleo
const COVERS = [
  { x0: COVER.hedgeT[0], x1: COVER.hedgeT[1], z: 46, kind: 'hedge' },
  { x0: COVER.mailK - 10, x1: COVER.mailK + 10, z: 27, kind: 'mail' },
  { x0: COVER.hedgeK[0], x1: COVER.hedgeK[1], z: 46, kind: 'hedge', lamp: COVER.lamp }
];
function coverNear(x) {
  return COVERS.find(c => x > c.x0 - 75 && x < c.x1 + 25) || null;
}
function duckDown(id) {
  if (!G || !(G.fol || G.sill) || state !== 'play') return false; // following: a duck. at her window (G.sill): a look over the sill
  if (G.fol && !G.sill && !FULL) {
    // the new game: a press while she's turning round sends them for cover (sneakBeat). any other press walks
    if (!G.lookBack || G.caught) return false;
    G.diveReq = true;
    return true;
  }
  if (G.fol && !G.sill) {
    // following: a press only hides while she's turning round, and you stay down till she turns away. any other press walks you
    if (!G.lookBack) return false;
    G.duckLatch = true;
  }
  G.duckPtr = id;
  return true;
}
function duckUp(id) {
  if (!G || G.duckPtr == null || G.duckPtr !== id) return false;
  G.duckPtr = null;
  return true;
}
const duckHeld = () => G.duckPtr != null || !!G.duckKz || !!G.duckLatch;
// where each of them hides behind a bit of cover
function hideSpots(c, vx) {
  if (!c) return { v: [vx, 0, 0], j: [vx + 68, 0, -12] }; // jess ahead of her, as she walks: nobody crosses anybody getting up
  if (c.kind === 'mail') return { v: [c.x0 + 4, 0, c.z], j: [c.x0 + 60, 0, -12] }; // the mailbox hides one, barely. jess crouches in the open ahead
  if (c.lamp) return { v: [c.x1 - 16, 0, c.z], j: [c.lamp - 4, 0, -12], post: true };
  const x = clamp(vx, c.x0 + 42, c.x1 - 10);
  return { v: [x, 0, c.z], j: [x + 58 <= c.x1 ? x + 58 : x - 58, 0, c.z + 4] };
}
// down: to the cover if there is some, the quick way (a hop over a hedge), then crouched
function* duckTo(by) {
  const v = G.cleo,
    j = G.jess,
    c = null, // down where they are: hopping to a hedge threw them forward at her and through each other (COVERS is kept, unused)
    sp = hideSpots(c, v.x);
  G.duck = { by, c, t0: RT, sp };
  G.lock = true;
  G.target = null;
  G.hint = G.hint && G.hint.text === '(press to hide)' ? null : G.hint;
  G.hid = true;
  // jess
  side(function* () {
    if (by === 'jess') {
      // she grabs cleo by the hood and hauls her down. a beat late, and quick
      // from where she is, ahead of cleo on the kerb side: back to her, never past her
      yield* walkRoute(j, [[Math.max(v.x + 60, Math.min(j.x, v.x + 66)), 0, -16]], 190); // an arm's length: any nearer and their heads run together
      j.f = -1;
      j.P.lean = Math.min(j.P.lean, 0); // turned round, she's not still leaning on toward natalie: that would put her right into cleo
      j.P.cr = Math.min(j.P.cr, 9);
      pose(j, 'yank', { k: 340, z: 0.4 }); // a fistful of hood
      yield secs(0.2);
      pose(j, 'yank2', { k: 320, z: 0.38 }); // and down
      kick(j, -0.1);
      yield secs(0.2);
      j.f = 1;
      pose(j, 'duckJ', { k: 200, z: 0.45 });
      j.face = 'tight';
      return;
    }
    const q = sp.j,
      over = c && c.kind === 'hedge' && q[2] > 30;
    if (over) jump(j, 110);
    yield* walkRoute(j, [q], 150);
    j.f = 1;
    if (sp.post) {
      pose(j, 'post', { k: 200, z: 0.5 });
      j.face = 'flat';
    } else {
      // down on her heels with a little bounce
      pose(j, 'duckJ', { k: 220, z: 0.38 });
      kick(j, -0.12);
      j.face = 'tight';
    }
  });
  if (by === 'jess') {
    yield secs(0.4);
    // off her feet: hauled back by the hood, her feet kick up, and she drops with a pop
    pose(v, 'yanked', { k: 420, z: 0.35 });
    v.face = 'wide';
    jump(v, 80);
    Snd.sfx('boing');
    yield secs(0.26);
    pose(v, 'duck', { k: 260, z: 0.36 });
    kick(v, -0.22);
    puff(v.x, 3, v.z);
    yield secs(0.12);
    v.hush = true;
  } else {
    const q = sp.v;
    if (Math.abs(q[0] - v.x) > 3 || Math.abs(q[2] - v.z) > 2) {
      pose(v, 'creep', { k: 200 });
      if (c && c.kind === 'hedge') jump(v, 110);
      yield* walkRoute(v, [q], 150);
    }
    v.f = 1;
    // down in a blink: squashed into the crouch, both hands over her mouth
    pose(v, 'duck', { k: 300, z: 0.38 });
    kick(v, -0.16);
    v.face = 'wide';
    yield secs(0.08);
    v.hush = true;
  }
  v.gaze = { who: G.nat, keep: true };
  j.gaze = sp.post ? null : { who: G.nat, keep: true };
  if (sp.post) j.gaze = Object.assign(natAt(), { keep: true });
}
// up again, and back to the pavement
function* duckUpBeat() {
  const v = G.cleo,
    j = G.jess,
    d = G.duck;
  G.duck = Object.assign(d || {}, { rising: true });
  // first just their eyes, up over the top. the breath out. then up onto their toes again
  v.hush = false;
  v.face = 'phew';
  pose(v, 'peekUp', { k: 150, z: 0.5 });
  yield secs(0.12);
  if (j.pose === 'duckJ') pose(j, 'peekJ', { k: 140, z: 0.5 });
  j.face = 'flat';
  yield secs(0.38);
  pose(v, 'creep', { k: 130, z: 0.45 });
  pose(j, 'creep', { k: 120, z: 0.45 });
  v.gaze = j.gaze = null;
  v.face = 'flat';
  if (v.z > 1) {
    if (v.z > 30) jump(v, 100);
    yield* walkRoute(v, [[v.x - 4, 0, 0]], 90);
    v.f = 1;
  }
  side(function* () {
    if (Math.abs(j.z) > 1) {
      if (j.z > 30) jump(j, 100);
      yield* walkRoute(j, [[j.x + 6, 0, -20]], 90);
    }
    j.f = 1;
    pose(j, 'creep', { k: 110 });
  });
  G.duck = null;
  G.lock = false;
}
// natalie looks back, a cartoon beat: she stops dead mid-step and her eyes slide round first (the tell: your moment to hide), then she whips
// round with a hop, squints, pushes her glasses up, peers one way and the other. a shrug of the pack, and on. if you're not down by the time
// she's round, jess pulls you down. k 2: a fake-out. she turns away, takes two steps, and spins straight back for one more look.
// G.lookBack (and so your duck, G.duckLatch) holds all the way through, the fake-out too
function* natLook(k) {
  const n = G.nat,
    v = G.cleo,
    j = G.jess,
    pl = natGo;
  yield until(() => !G.look && !G.folTalk && !G.caught);
  n.sheet = false;
  if (!G.hid && !G.hint) G.hint = { text: FULL ? '(press to hide)' : '(get behind something)', after: RT, done: () => G.hid };
  G.lookBack = { phase: 'tell', t0: RT };
  // the tell: stopped dead, a boot still up, and her eyes go round to the corner. the head hasn't moved yet
  // (the new game: longer, and three quivering strokes off the back of her head, so a phone can see it coming)
  const tell = FULL ? 0.6 : 0.9;
  pose(n, 'tell', { k: 300, z: 0.42 });
  if (!FULL) nudge(n, { ht: -0.16, pk: 5 }, { k: 300, z: 0.42 }); // her shoulders come up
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
  const hidden = () => (FULL ? !!G.duck : !!(G.hide && G.hide.st === 'down'));
  if (!FULL) {
    // the new game: round, and if they're not behind something by now, she sees them (caughtOpen)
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
  } else if (!G.duck) {
    yield secs(0.25);
    if (!G.duck) side(() => duckTo('jess'));
  } else yield secs(0.25);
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
    if (!FULL || (G.duck && G.duck.by && j.pose === 'duckJ')) j.face = 'puff';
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
  G.duckLatch = false; // she's turned away: up you get
  yield secs(0.25);
}
// she waits at a stop (never frozen) until they're near enough, and until nobody's talking
function* natWait(near) {
  const n = G.nat;
  act(n, natIdle);
  yield until(() => n.x - G.cleo.x < (near || FOL.wait) && !G.folTalk && !G.look && !G.caught && !(G.hide && G.hide.st !== 'down'));
  act(n, null);
  n.sheet = false;
  pose(n, natGo(), { k: 120 });
  n.gaze = null;
}
// the arrow: she rubs it out with her boot, and draws a new one a few steps on
function* natArrow() {
  const n = G.nat,
    A = ARROW;
  yield* natTo([[A.x0 - 26, 0, 0]], 64);
  pose(n, 'tell', { k: 120 });
  n.gaze = { x: A.x0, y: 0, z: A.z };
  yield secs(0.5);
  for (let i = 0; i < 3; i++) {
    pose(n, 'rub', { k: 170, z: 0.5 });
    nudge(n, { ff: 2 }, { k: 170 });
    yield secs(0.18);
    nudge(n, { ff: 15 }, { k: 220 });
    Snd.sfx('rub');
    noise(FX.scuff, A.x0 + 4, -6, { sz: 0.5 });
    tween(A, 'a', Math.max(0, 0.66 - i * 0.33), 0.2, 'out');
    yield secs(0.25);
  }
  pose(n, 'pull', { k: 120 });
  yield secs(0.3);
  yield* natTo([[A.nx - 22, 0, 0]], 64);
  n.f = 1;
  pose(n, 'crouch', { k: 150 });
  n.gaze = { x: A.nx, y: 0, z: A.z };
  n.chalk = true;
  yield secs(0.35);
  Snd.sfx('scratch');
  const t0 = RT;
  yield frames(() => {
    const k = clamp((RT - t0) / 1.5, 0, 1);
    A.nk = k;
    nudge(n, { hFx: 20 + Math.sin(RT * 13) * 5 + k * 10, hFy: -6 + Math.cos(RT * 11) * 2 }, { k: 260 });
    return k >= 1;
  });
  A.x = A.nx;
  if (G.clues.arrow) G.clues.arrow.x = A.nx;
  n.chalk = false;
  pose(n, 'hitch', { k: 150 });
  yield secs(0.3);
  pose(n, 'pull', { k: 120 });
}
// the lead: she leaves the wagon on the pavement, goes up mrs. klein's side path to the back step, unplugs it and coils it up, and puts it in the wagon
function* natLead() {
  const n = G.nat,
    w = G.wagon,
    S = G.S;
  yield* natTo([[PC - 22, 0, 0]], 64);
  // the handle down
  pose(n, 'crouch', { k: 150 });
  yield secs(0.3);
  w.puller = null;
  w.hand = null;
  Snd.sfx('tick');
  pose(n, 'stand', { k: 120 });
  yield secs(0.3);
  yield* natTo(UP.concat([[KL.yard[0] + 20, KL.yy, Z.house + 6]]), 60, 'go');
  n.f = -1;
  pose(n, 'crouch', { k: 150 });
  n.gaze = { x: LEAD.x0, y: KL.yy - 20, z: Z.house + 14 };
  yield secs(0.5);
  Snd.sfx('tick');
  noise(FX.click, LEAD.x0 + 6, KL.yy - 14, { z: Z.house + 14, sz: 0.5 });
  yield secs(0.4);
  pose(n, 'coil', { k: 120 });
  n.coil = 0.05;
  n.f = 1;
  const t0 = RT;
  yield frames(() => {
    const k = clamp((RT - t0) / 2.4, 0, 1);
    n.coil = k;
    S.leadK = k;
    nudge(n, { hFx: 15 + Math.sin(RT * 9) * 5, hFy: -44 + Math.cos(RT * 9) * 5 }, { k: 240 });
    return k >= 1;
  });
  S.leadGone = true;
  pose(n, 'hold', { k: 120 });
  yield secs(0.3);
  yield* natTo(
    UP.slice()
      .reverse()
      .concat([
        [PC - 8, 0, 0],
        [w.x + 26, 0, 0]
      ]),
    60,
    'hold'
  );
  n.f = -1;
  pose(n, 'lower', { k: 140 });
  yield secs(0.4);
  n.coil = 0;
  w.load = w.load.concat(['lead']);
  Snd.sfx('thud');
  yield secs(0.3);
  n.f = 1;
  w.puller = n;
  pose(n, 'pull', { k: 120 });
  G.natLeadDone = true;
}
// after the lead: they work it out
function* folTalk() {
  const v = G.cleo,
    j = G.jess;
  G.folTalk = true;
  yield until(() => !G.duck && !G.look);
  G.lock = true;
  G.target = null;
  v.gaze = { who: G.nat };
  yield secs(0.6);
  v.face = 'wide';
  say(v, 'itsHer');
  yield cleared(0.3);
  j.gaze = { who: v };
  say(j, 'whatsHer');
  yield cleared(0.5);
  v.gaze = { who: j };
  v.face = 'flat';
  say(v, 'allOfIt2');
  yield cleared(0.7);
  j.gaze = { who: G.nat };
  say(j, 'natJ');
  yield cleared(0.3);
  say(v, 'natC');
  yield cleared(0.8);
  j.face = 'skept';
  say(j, 'behindMe');
  yield cleared(0.2);
  v.gaze = j.gaze = null;
  j.face = 'flat';
  G.folTalk = false;
  G.lock = false;
}
// two whispered lines between the girls, in a plain stretch of the following (never during a look back: she waits for them, G.folTalk)
function* folWhisper(keys) {
  const v = G.cleo,
    j = G.jess;
  yield until(() => !G.lookBack && !G.duck && !G.look && !G.caught);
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
// the street: from where scene 4 left her to just past the quiet house. three looks back, and between them she keeps going
function* natStreet() {
  const v = G.cleo,
    j = G.jess;
  yield* natWait(FOL.look); // where scene 4 left her
  yield* natTo([[3110, 0, 0]], 64);
  yield* natWait(FOL.look);
  yield* natLook(1);
  side(function* () {
    yield secs(0.9);
    yield* folWhisper([
      [j, 'whereGoing', 0.35],
      [v, 'dunno', 0.2]
    ]);
  });
  yield* natTo([[3560, 0, 0]], 64);
  yield* natWait(FOL.look);
  yield* natLook(2);
  yield* natTo([[4050, 0, 0]], 64);
  yield* natWait(FOL.look);
  yield* natLook(3);
}
// natalie's way along the street: three looks back, spaced out along it, and between them she keeps going. past the last house (the quiet
// house is just a dark house), her torch out where the pavement stops, and into the trees
function* natAlong() {
  const n = G.nat,
    v = G.cleo,
    j = G.jess;
  if (G.folFrom !== 'end') yield* FULL ? natStreet() : natStreet2(); // (skipTo('quiet') starts at the end of the street: G.folFrom)
  G.folFrom = null;
  // on, off the end of the pavement. the torch. into the trees
  G.natStage = 'past';
  yield* natTo([[X.edge - 24, 0, FULL ? 0 : NZ]], 64);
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
// the following itself: the walk, the creeping, jess beside you, the duck, hanging back
function* followBeat() {
  if (!FULL) {
    yield* sneakBeat(); // the new game: from cover to cover
    return;
  }
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  G.fol = true;
  G.view = null;
  G.lock = false;
  G.target = null;
  G.duck = null;
  G.hid = false;
  j.follow = false;
  pose(v, 'creep', { k: 100 });
  pose(j, 'creep', { k: 100 });
  v.sneak = j.sneak = true; // tiptoeing (cast.js: high knees, pointed toes, slow, slow, quick)
  act(n, null);
  side(natAlong);
  let away = false;
  G.walkK = (a, dx) => (dx > 0 ? lerp(0.32, 0.8, clamp(((G.folNx || n.x) - FOL.near - a.x) / 110, 0, 1)) : 0.8) * sneakPace(a); // creeping. she slows by herself as she gets near
  yield frames(dt => {
    // as near as she'll go
    const nx = n.x;
    G.folNx = nx;
    if (n.born) G.stopX = Math.max(v.x, nx - FOL.near);
    if (n.x > X.edge) G.xMax = X.edge + 120; // she's off the end of the pavement: you may go after her, onto the grass
    // the camera: her and natalie, as far as both fit, her never off the left
    // on a phone that means pulling back a little when she is far ahead (to about three quarters), on a wide screen it never has to
    // (a phone pulls back as far as FOL_Z at most; natalie never walks further ahead than that can hold: natTo)
    if (n.born) {
      const x0 = v.x - 44,
        span = clamp(n.x + 64 - x0, 220, W / KB / FOL_Z); // room past her for her pack, and the "?" when she looks back
      G.folSpan = G.folSpan == null ? span : approach(G.folSpan, span, dt * 90); // eased: the scale never jumps
      G.view = { x0: Math.round(x0), x1: Math.round(x0 + G.folSpan), top: 300 };
    }
    // ducking: down while it's held, up when it's let go (jess's pull keeps you down till natalie turns away)
    if (duckHeld() && !G.duck && !G.look && !G.folTalk && !(G.route && !G.route.done)) side(() => duckTo('you'));
    else if (G.duck && !G.duck.rising && !(G.cleo.gl || (G.lock && G.duck && RT - G.duck.t0 < 0.5))) {
      if (G.duck.by === 'you' && !duckHeld()) side(duckUpBeat);
      else if (G.duck.by === 'jess' && duckHeld()) G.duck.by = 'you';
      else if (G.duck.by === 'jess' && !G.lookBack && RT - G.duck.t0 > 1) side(duckUpBeat);
    }
    // jess: beside you, a little ahead, on the kerb side, half crouched. at the end of the street she closes in to where the wood has her (woodsBeat)
    if (!G.duck && !G.lock) {
      const e = clamp((v.x - 4200) / 150, 0, 1),
        want = v.x + lerp(70, 44, e), // far enough ahead that her head and cleo's keep apart, leaning in as they both do
        dx = want - j.x,
        dz = lerp(-20, -16, e) - j.z;
      if (Math.abs(dx) > (j.moving ? 3 : 16) || Math.abs(dz) > 2) {
        const sp = Math.abs(dx) > 60 ? 110 : clamp(Math.abs(v.vx) + Math.abs(dx) * 0.8, 24, 90) * sneakPace(j); // her own slow, slow, quick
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
    }
    if (!G.duck && v.pose !== 'creep' && !G.look && !G.lock) pose(v, 'creep', { k: 100 });
    // hanging back: once, jess
    if (!away && n.born && (n.x - v.x > FOL.far || (G.natHeldT && RT - G.natHeldT > 2.5)) && !G.lock && !G.said.length) {
      away = true;
      say(j, 'getAway');
    }
    // she's gone into the trees, and you're off the pavement after her
    return G.natStage === 'woods' && v.x > X.edge + 52 && !G.duck;
  });
  G.fol = false;
  v.sneak = j.sneak = false;
  G.walkK = null;
  G.folNx = null;
  G.duckPtr = null;
  G.duckLatch = false;
  G.hint = null;
  run(woodsBeat, true); // on, into the trees (natWoods is already walking her there)
  // woodsBeat takes a jess more than 30 ahead for one who ran on and waits for cleo, facing back: for a frame. not this jess: she walks on
  // (a side's first step runs after the story's in the same tick, so before anything is drawn)
  side(function* () {
    j.f = 1;
  });
}
// ---------- the new game (not ?full): jess's door, the kerb, natalie's window next door, and following her from cover to cover ----------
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
  run(followBeat, true);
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
    if (!h && !G.caught && !G.look && n.born && G.natStage !== 'woods' && !G.testNoHide) {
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
    if (!G.hide && !G.caught && v.pose !== 'creep' && !G.look && !G.lock) pose(v, 'creep', { k: 100 });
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
  G.duckLatch = false;
  G.hint = null;
  run(woodsBeat, true);
}
// the street, the new game: from her house to the end of the pavement, four looks back, spaced so you get past two or three bits of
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
// scene 6: the quiet house. she went right past it. the dare as before; this time they run on, after her
function* quiet2Beat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  G.lock = true;
  G.target = null;
  // both to their places at once; if they have to pass, jess goes by on the kerb side and cleo on the inside
  const cross = j.x > v.x - 20 && j.x < QS.c + 20;
  side(function* () {
    if (Math.abs(j.x - QJ.x) > 3 || Math.abs(j.z - QJ.z) > 2) {
      pose(j, 'slouch', { k: 90 });
      yield* walkRoute(j, (cross ? [[(j.x + QJ.x) / 2, 0, -40]] : []).concat([[QJ.x, 0, QJ.z]]), 70);
    }
    j.f = 1;
    pose(j, 'slouch', { k: 90 });
  });
  if (Math.abs(v.x - QS.c) > 3) yield* walkRoute(v, (cross ? [[(v.x + QS.c) / 2, 0, 26]] : []).concat([[QS.c, 0, 0]]), 60);
  v.f = 1;
  pose(v, 'pocket', { k: 90 });
  const tq = RT;
  yield until(() => (!j.moving && Math.abs(j.x - QJ.x) < 4) || RT - tq > 4);
  // her lamp, going away into the dark past the end of the street. they watch it
  if (n.born) {
    G.view = { at: 4150 };
    v.gaze = j.gaze = { who: n, keep: true };
    yield secs(2.4);
  }
  G.view = VIEW.dare;
  v.gaze = n.born ? { who: n } : { x: X.edge + 120, y: -60, z: 100 };
  j.gaze = v.gaze;
  yield secs(1.0);
  v.gaze = { x: X.quiet + 150, y: -170, z: Z.house };
  yield secs(0.5);
  say(v, 'quietC');
  yield cleared(0.6);
  j.gaze = { x: X.edge + 100, y: -60, z: 120 };
  j.face = 'skept';
  say(j, 'walkedPast');
  yield cleared(0.9);
  // the dare, as before
  j.face = 'smug';
  j.gaze = { who: v };
  nudge(j, { hip: 1.5, ht: -0.04 }, { k: 80, z: 0.6 });
  yield secs(0.6);
  say(j, 'dare');
  yield held(0.7, 0.6);
  v.gaze = { who: j };
  v.face = 'flat';
  say(v, 'why');
  yield cleared(0.15);
  j.face = 'flat';
  j.gaze = { x: X.gate + 16, y: -20, z: Z.fence };
  say(j, 'because');
  yield held(1.2, 0.4); // a stubborn silence
  G.quiet2 = true;
  run(gateBeat, true);
}
const QJ = { x: 3660, z: 0 }; // where jess waits for the dare: behind cleo, back by the hedge
// WHO'S THAT?: they run on, not back. jess first, round cleo on the kerb side, off the end of the street into the dark after natalie's lamp. you run cleo after her
function* runOnBeat() {
  const v = G.cleo,
    j = G.jess;
  side(function* () {
    act(j, null);
    j.gaze = null;
    pose(j, 'slouch', { k: 160 });
    j.run = 240;
    yield* walkRoute(
      j,
      [
        [v.x - 40, 0, -34],
        [v.x + 50, 0, -36],
        [4250, 0, -34], // out on the kerb all the way: never across her
        [4400, 0, -16] // and stops where the grass starts, out of breath, to wait for her
      ],
      230
    );
    j.run = null;
    j.f = -1;
    pose(j, 'puff', { k: 140, z: 0.55 });
  });
  yield secs(0.45);
  v.gaze = { who: j, until: RT + 0.6 };
  G.view = null;
  G.stopX = null;
  G.stopL = QS.c - 40;
  G.noLook = true;
  G.walkK = (a, dx) => (dx > 0 ? 1.9 : 1);
  G.lead = LAY.tall ? 0.3 : 0.36;
  G.lock = false;
  let idle = 0,
    called = false;
  yield frames(dt => {
    if (v.moving && v.vx > 0) {
      idle = 0;
      if (v.pose !== 'dash') pose(v, 'dash', { k: 180, z: 0.5 });
      const s = Math.sin(v.ph || 0);
      nudge(v, { hFx: 14 + 9 * s, hBx: -8 - 9 * s, hFy: -58 + 3 * s }, { k: 220, z: 0.5 });
      v.face = 'panic';
    } else {
      idle += dt;
      if (v.pose === 'dash') pose(v, 'clutch', { k: 120, z: 0.55 });
    }
    if (!called && idle > 2.5) {
      called = true;
      say(j, 'cleoCall', { edge: 1 });
    }
    return v.x > 4112; // past the end of the railings
  });
  run(woodsBeat, true); // on, into the trees
}

// ---------- mrs. klein's: her house, her yard, her tree. and what toby says ----------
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
  down: [[3306, KL.yy, 132]].concat(UP.slice().reverse(), [[PC - 8, 0, 0]]) // down again, by herself
};
function* kleinBeat() {
  const v = G.cleo,
    j = G.jess;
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
  yield secs(0.6);
  // the lights dip again. nobody says anything this time: a look up at the lamp, and back
  {
    yield until(() => !G.pow);
    const lx = dipLights(0.4);
    yield secs(0.35);
    v.gaze = { x: lx + 24, y: -172, z: Z.lamp, until: RT + 1.0 };
    t.gaze = { x: lx + 24, y: -172, z: Z.lamp, until: RT + 0.8 };
    yield secs(1.1);
    v.gaze = { x: X.klein + 150, y: -170, z: Z.house };
    t.gaze = { who: v };
    yield secs(0.4);
  }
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
  yield held(0.3, 0.3);
  // toby, lightly, as if everybody knows
  t.f = -1;
  t.gaze = { who: j };
  pose(t, 'stand', { k: 160 });
  t.face = 'grin';
  say(t, 'notJess');
  yield held(1.3, 0.2);
  // a beat. cleo looks at toby. then at jess
  v.face = 'flat';
  v.gaze = { who: t };
  yield secs(0.8);
  v.gaze = { who: j };
  pose(v, 'pocket', { k: 80, z: 0.7 });
  yield secs(0.7);
  run(quietBeat, true);
}
// ---------- the quiet house: a dare, a gate, a light going out ----------
// jess won't talk about it. she says "come on." and heads on along the street instead, to the last house, the one nobody looks after
const QS = { t: 3640, tz: 20, c: 3730, j: 3930, jz: -16 }; // where toby stops (by the hedge), where cleo stops, where jess waits (past the gate, by the kerb)
const QSTOP = X.gate - 16; // as far as cleo goes: her hand on the gate
const MAN = { id: 'man', sq: 0, sqv: 0, talkT: -9, talkDur: 0, x: 0, y: 0 }; // the man in the quiet house: never seen, only heard
const QW = () => ({ x: QWIN.x + QWIN.w / 2, y: QWIN.y + QWIN.h / 2, z: Z.house }); // his window
// under the tree, out of breath, where each of them ends up, up the side path. air between their heads
const HIDE = { toby: [3392, KL.yy, 204], jess: [3522, KL.yy, 160], cleo: [3322, KL.yy, 112] };
const upTo = sp => UP.concat([sp]);
function* quietBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby;
  G.lock = true;
  // jess looks away. a shoulder
  j.gaze = { x: X.quiet + 150, y: -120, z: Z.house };
  j.face = 'flat';
  nudge(j, { hip: 2.5, ht: 0.04, lean: -0.05 }, { k: 90, z: 0.6 });
  t.gaze = { who: v };
  yield secs(0.7);
  say(j, 'comeOn');
  yield held(0.3, 0.2);
  // and she's off. not up the path: on along the street, past the tree, to the last house
  pose(j, 'slouch', { k: 120 });
  j.gaze = null;
  j.f = 1;
  // toby steps back out of her way (and cleo's), by the yard wall
  act(t, null);
  pose(t, 'stand', { k: 120 });
  side(function* () {
    yield* walkRoute(t, [[t.x + 6, 0, 46]], 50);
    t.f = 1;
  });
  side(function* () {
    // in front of the others, along the kerb side: she doesn't stop to go round
    yield* walkRoute(
      j,
      [
        [X.kStop - 20, 0, -24],
        [QS.j, 0, QS.jz]
      ],
      74
    );
    j.f = -1;
    j.gaze = { who: v };
  });
  yield secs(0.7);
  v.gaze = { who: j };
  t.gaze = { who: j };
  t.face = 'wide';
  yield secs(1.0);
  // cleo goes after her. toby, a few steps behind cleo, and no further than the hedge
  v.f = 1;
  v.gaze = null;
  pose(v, 'pocket', { k: 100 });
  G.view = null;
  side(function* () {
    yield until(() => v.x > t.x + 70);
    t.f = 1;
    yield* walkRoute(t, [[QS.t, 0, QS.tz]], 60);
    t.f = 1;
    pose(t, 'tiptoe', { k: 120, z: 0.5 });
    t.gaze = QW();
  });
  yield* walkRoute(v, [[QS.c, 0, 0]], 62);
  v.f = 1;
  v.gaze = { x: X.quiet + 150, y: -170, z: Z.house };
  G.view = VIEW.dare;
  yield until(() => !t.moving && !j.moving);
  yield secs(0.4);
  // toby, stopped by the hedge. he isn't going any nearer
  t.face = 'wide';
  say(t, 'quietH');
  yield held(0.8, 0.8);
  // jess, from up ahead
  j.face = 'smug';
  j.gaze = { who: v };
  nudge(j, { hip: 1.5, ht: -0.04 }, { k: 80, z: 0.6 });
  yield secs(0.6);
  say(j, 'dare');
  yield held(0.7, 0.6);
  v.gaze = { who: j };
  v.face = 'flat';
  say(v, 'why');
  yield cleared(0.15);
  j.face = 'flat';
  j.gaze = { x: X.gate + 16, y: -20, z: Z.fence };
  say(j, 'because');
  yield held(1.2, 0.4); // a stubborn silence
  run(gateBeat, true);
}
// toby, keeping his distance: on his toes, a look at the window, a look at cleo, a hop from foot to foot
function* tobyBack() {
  const t = G.toby;
  for (let n = 0; ; n++) {
    pose(t, 'tiptoe', { k: 140, z: 0.5 });
    nudge(t, { lean: 0.14 + (n % 2) * 0.1, hFy: -44 - (n % 3) * 4 }, { k: 140 });
    t.gaze = n % 3 === 1 ? QW() : { who: G.cleo };
    if (n % 4 === 3) jump(t, 40);
    yield secs(0.7 + (n % 3) * 0.4);
  }
}
// jess, waiting by the kerb: hands in her pockets, her weight from one foot to the other, watching cleo
function* jessWait() {
  const j = G.jess;
  for (let n = 0; ; n++) {
    pose(j, 'slouch', { k: 70, z: 0.65 });
    nudge(j, { hip: n % 2 ? -1.5 : 2, ht: 0.06 }, { k: 60, z: 0.7 });
    j.gaze = n % 4 === 2 ? QW() : { who: G.cleo };
    yield secs(1.4 + (n % 3) * 0.5);
  }
}
// the gate: yours. she walks up to it alone, slower and slower over the last steps, her hand coming up (it goes by how near she is,
// so she can stop, and back off). she touches it. it swings an inch. a curtain moves. the light goes out. a man's voice. they run
function* gateBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S,
    q2 = G.quiet2; // the new way: no toby, jess behind her, and afterwards they run on, after natalie
  if (!q2) act(t, tobyBack);
  act(j, jessWait);
  pose(v, 'sneak', { k: 90, z: 0.6 });
  v.gaze = null;
  G.view = null;
  G.stopX = QSTOP;
  G.stopL = q2 ? QS.c - 40 : QS.t + 30; // the way back is for later
  G.walkK = (a, dx) => (dx > 0 ? lerp(0.32, 1, clamp((QSTOP - a.x) / 95, 0, 1)) : 1); // the last few steps, slower
  G.target = null;
  G.lock = false;
  G.hint = { text: 'walk on.', after: RT + 4, done: () => v.x > QS.c + 30 };
  let at = 0;
  yield frames(dt => {
    const k = clamp(1 - (QSTOP - v.x) / 85, 0, 1),
      e = k * k * (3 - 2 * k);
    nudge(v, { lean: 0.12 - 0.04 * e, ht: 0.06 + 0.04 * e, cr: -1.5 + 2 * e, hFx: lerp(5, 22, e), hFy: lerp(-42, -50, e) }, { k: 60, z: 0.7 });
    if (k > 0.3) {
      const q = gateTip();
      v.gaze = { x: q.x, y: q.y, until: RT + 0.3 };
      v.face = 'worry';
    } else if (v.face === 'worry') v.face = 'flat';
    at = v.x >= QSTOP - 4 ? at + dt : 0; // (a walk stops within a step of where it was going)
    return at > 0.3;
  });
  // she touches it
  G.lock = true;
  G.walkK = null;
  G.target = null;
  G.hint = null;
  const q = gateTip();
  v.gaze = { x: q.x, y: q.y, keep: true };
  nudge(v, { lean: 0.16, ht: 0.1, hFx: 26, hFy: -46 }, { k: 170, z: 0.5 });
  yield secs(0.22);
  S.gateT = RT;
  Snd.sfx('creak');
  noise(FX.eeek, q.x + 30, q.y - 26);
  G.view = VIEW.gate;
  yield secs(0.35);
  nudge(v, { lean: 0.06, hFx: 17, hFy: -48 }, { k: 70, z: 0.6 }); // the hand comes back a little
  act(t, null);
  act(j, null);
  t.gaze = { who: v };
  j.gaze = { x: q.x, y: q.y };
  yield secs(0.8);
  // a curtain moves in the lit window
  S.qCur = RT;
  for (const a of [v, j, t]) a.gaze = Object.assign(QW(), { keep: true });
  yield secs(0.25);
  v.face = 'wide';
  j.face = 'wide';
  t.face = 'wide';
  nudge(v, { ht: -0.1, lean: 0 }, { k: 50, z: 0.7 });
  nudge(j, { ht: -0.06 }, { k: 50, z: 0.7 });
  yield secs(1.1);
  // and the light goes out
  S.qLit = 0;
  yield secs(1.6); // a long second. nobody moves
  // WHO'S THAT?
  say(MAN, 'whosThat', { at: [QWIN.x + QWIN.w / 2, QWIN.y - 6, Z.house], big: true });
  pose(v, 'flinch', { k: 320, z: 0.4 });
  pose(j, 'jolt', { k: 320, z: 0.4 });
  pose(t, 'land', { k: 320, z: 0.4 });
  v.face = j.face = t.face = 'panic';
  jump(j, 90);
  jump(t, 110);
  jump(v, 60);
  yield secs(0.18);
  pose(v, 'scared', { k: 260, z: 0.45 });
  if (q2) {
    run(runOnBeat, true);
    return;
  }
  // they run: toby first, back the way they came and up mrs. klein's side path. jess after him
  side(function* () {
    t.f = -1;
    t.gaze = null;
    yield* walkRoute(t, upTo(HIDE.toby), 150);
    run2(t);
  });
  yield secs(0.15);
  side(function* () {
    j.f = -1;
    j.gaze = null;
    pose(j, 'slouch', { k: 160 });
    yield* walkRoute(
      j,
      [
        [QS.j - 30, 0, -26],
        [PC + 60, 0, -14]
      ].concat(upTo(HIDE.jess)),
      165
    );
    run2(j);
  });
  yield secs(0.3);
  // yours: run
  v.gaze = { who: j, until: RT + 0.5 };
  G.view = null;
  G.stopX = null;
  G.stopL = null;
  G.noLook = true;
  G.walkK = (a, dx) => (dx < 0 ? 1.9 : 1);
  G.lead = LAY.tall ? 0.6 : 0.55; // the camera turns with her at once: she is running
  G.lock = false;
  let idle = 0,
    called = false;
  yield frames(dt => {
    if (v.moving && v.vx < 0) {
      idle = 0;
      if (v.pose !== 'dash') pose(v, 'dash', { k: 180, z: 0.5 });
      const s = Math.sin(v.ph || 0);
      nudge(v, { hFx: 14 + 9 * s, hBx: -8 - 9 * s, hFy: -58 + 3 * s }, { k: 220, z: 0.5 }); // her arms go, at last
      v.face = 'panic';
    } else {
      idle += dt;
      if (v.pose === 'dash') pose(v, 'clutch', { k: 120, z: 0.55 });
    }
    if (!called && idle > 2.5) {
      called = true; // once, from the side path. nothing else happens till she moves
      say(j, 'cleoCall');
    }
    return v.x <= PC + 14;
  });
  // up the side path after them, by herself
  G.lock = true;
  G.walkK = null;
  G.target = null;
  G.noLook = false;
  yield* walkRoute(v, upTo(HIDE.cleo), 118);
  run(hideBeat, true);
}
// arrived under the tree: bent over, out of breath
function run2(a) {
  a.f = a.id === 'toby' ? 1 : -1;
  a.moving = false;
  a.vx = 0;
  pose(a, 'puff', { k: 160, z: 0.5 });
  a.face = 'effort';
  a.gaze = null;
  act(a, puffFor(a));
}
// breathing hard: the back goes up and down, quick, then slower
const puffFor = a =>
  function* () {
    for (let n = 0; n < 40; n++) {
      const sl = 0.32 + Math.min(n, 12) * 0.03;
      nudge(a, { ht: (a.id === 'toby' ? 0.22 : 0.28) - 0.1, cr: (a.id === 'toby' ? 8 : 7) - 2 }, { k: 140, z: 0.6 });
      yield secs(sl * 0.45);
      nudge(a, { ht: a.id === 'toby' ? 0.26 : 0.32, cr: a.id === 'toby' ? 9 : 8 }, { k: 110, z: 0.6 });
      yield secs(sl * 0.55);
    }
  };
// under the tree. the three of them bent over, getting their breath. a beat. then jess laughs, and toby. the man is never explained.
// then toby's on the ladder, "up here!", and the climb goes on as before: toby, jess, and cleo (yours, to the ladder: the lead is there to see)
function* hideBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S;
  G.lock = true;
  G.route = null;
  G.view = VIEW.yard;
  run2(v);
  v.f = 1;
  yield until(() => !j.moving && !t.moving);
  openClue('lead');
  yield secs(1.6);
  // jess first: it goes out of her in a snort, and she can't stop
  act(j, null);
  pose(j, 'laughB', { k: 140, z: 0.45 });
  j.face = 'laugh';
  j.gaze = { who: t };
  side(function* () {
    for (let i = 0; i < 9; i++) {
      kick(j, 0.08);
      nudge(j, { ht: i % 2 ? -0.32 : -0.2 }, { k: 200, z: 0.45 });
      yield secs(0.21 + (i % 3) * 0.05);
    }
    pose(j, 'slouch', { k: 70, z: 0.7 });
    j.face = 'happy';
  });
  yield secs(0.6);
  // then toby, louder, hopping
  act(t, null);
  pose(t, 'laugh', { k: 160, z: 0.45 });
  t.face = 'laugh';
  t.gaze = { who: j };
  side(function* () {
    for (let i = 0; i < 6; i++) {
      jump(t, 45);
      kick(t, 0.1);
      yield secs(0.28);
    }
    pose(t, 'stand', { k: 120 });
    t.face = 'grin';
  });
  yield secs(0.7);
  // cleo comes up last, a hand on her chest, and nearly smiles
  act(v, null);
  pose(v, 'exhale', { k: 60, z: 0.7 });
  v.face = 'phew';
  v.gaze = { who: j };
  yield secs(1.1);
  v.face = 'smile';
  yield secs(0.9);
  // toby, to the ladder and straight up it
  t.gaze = KTREE;
  t.face = 'grin';
  yield* walkRoute(t, [[KL.ladder, KL.yy, KL.lz]], 60);
  side(function* () {
    yield secs(0.7);
    say(t, 'upHere');
  });
  yield* climb(t, 0.32);
  S.heads = 1;
  // a torch, on. and then, round the tree house, a string of old christmas lights: somebody has been building something up here
  side(function* () {
    S.torch = 0.6;
    yield secs(0.07);
    S.torch = 0;
    yield secs(0.12);
    tween(S, 'torch', 1, 0.25);
    yield secs(0.9);
    for (const [on, w] of [
      [1, 0.06],
      [0, 0.1],
      [1, 0.05],
      [0, 0.3],
      [0.6, 0.08],
      [0, 0.12],
      [1, 0]
    ]) {
      S.xmas = on;
      yield secs(w);
    }
  });
  Snd.sfx('flick');
  v.gaze = KTREE;
  j.gaze = KTREE;
  yield secs(1.3);
  nudge(v, { ht: -0.12 }, { k: 60 }); // she looks up at them
  yield secs(1.0);
  // jess
  j.gaze = null;
  pose(j, 'slouch', { k: 120 });
  yield* walkRoute(j, [[KL.ladder, KL.yy, KL.lz]], 50);
  yield* climb(j, 0.36);
  S.heads = 2;
  // cleo: yours, to the ladder. there's a lead across the grass on the way, if you look
  pose(v, 'pocket', { k: 100 });
  v.face = 'flat';
  v.gaze = null;
  G.route = mkRoute(v, [[KL.ladder, KL.yy, KL.lz]], 36);
  G.route.look = true;
  G.target = null;
  G.lock = false;
  G.hint = { text: 'walk on.', after: RT + 4, done: () => !G.route || G.route.s > 12 };
  yield until(() => G.route && G.route.done && !G.look);
  G.lock = true;
  G.route = null;
  G.hint = null;
  v.moving = false;
  v.vx = 0;
  yield* climb(v, 0.42);
  S.heads = 3;
  S.hf = [1, -1, 0];
  run(windowTalk, true);
}
// up the ladder: a foot up two rungs and a hand up two, then the body up one. whatever is planted stays where it is.
// at the top she goes up through the hatch in the floor (everything above the floor is hidden: a.clipY), and in
const climbRig = a => ({
  R: KL.rung,
  feet: a.id === 'cleo' ? ['lf', 'lb'] : ['fFy', 'fBy'],
  fs: a.id === 'cleo' ? 1 : -1, // cleo's lifts go up; the others' foot heights are negative up
  hi: a.id === 'toby' ? -64 : a.id === 'jess' ? -112 : -80, // hands on the rungs above the head (jess is taller: two rungs higher)
  set: (k, v) => {
    a.P[k] = a.PT[k] = v;
    a.PV[k] = 0;
  }
});
function* climb(a, dt0) {
  const { R, feet, fs, hi, set } = climbRig(a),
    st = dt0 || 0.4;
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
// and down: out through the hatch feet first, then a rung at a time, carefully. the body down one (what's planted stays where it is, so
// it rises against her), then the upper foot down two, and the upper hand
function* climbDown(a, dt0) {
  const { R, feet, fs, hi, set } = climbRig(a),
    st = dt0 || 0.45;
  Object.assign(a, { born: true, x: KL.ladder, z: KL.lz, f: 1, clipY: KL.plat, gl: null, tilt: 0 });
  pose(a, 'climb', { snap: true });
  a.y = KL.plat - 130;
  set(feet[0], 0);
  set(feet[1], fs * R);
  set('hFy', hi);
  set('hBy', hi + R);
  glide(a, a.x, 0.7, 'out', KL.plat + 40);
  yield secs(0.75);
  a.clipY = null;
  for (let n = 0; a.y < KL.yy - 0.5; n++) {
    const fu = feet[(n + 1) % 2], // the one up on the higher rung goes down
      fl = feet[n % 2],
      hu = n % 2 ? 'hBy' : 'hFy',
      hl = n % 2 ? 'hFy' : 'hBy',
      d = Math.min(R, KL.yy - a.y),
      y0 = a.y,
      t1 = RT;
    // the body down one: the planted feet and hands rise against her
    yield frames(() => {
      const k = ease(clamp((RT - t1) / (st * 0.55), 0, 1));
      a.y = y0 + d * k;
      set(fl, fs * d * k);
      set(fu, fs * (R + d * k));
      set(hu, hi - d * k);
      set(hl, hi + R - d * k);
      return k >= 1;
    });
    // and the upper foot down to the rung below, the upper hand down two
    const t0 = RT;
    yield frames(() => {
      const k = ease(clamp((RT - t0) / (st * 0.45), 0, 1));
      set(fu, fs * (R + d) * (1 - k));
      set(hu, hi - d + (R + d) * k);
      return k >= 1;
    });
    Snd.sfx('step');
  }
  a.y = KL.yy;
  pose(a, a.id === 'cleo' ? 'pocket' : a.id === 'jess' ? 'slouch' : 'stand', { k: 110, z: 0.6 });
  kick(a, -0.06);
}
// up in the tree house. we stay outside, in the yard; the words come out of the window. three heads in it: toby, jess, cleo
// (G.S.hf: which way each head faces, -1 left, 0 out at us, 1 right. G.S.hd: how far each one has dropped)
const winAt = i => [TH_WIN[0] + 9 + i * 16, TH_WIN[1] - 2, TH_WIN[4]];
function* windowTalk() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S,
    from = (a, k, i) => say(a, k, { at: winAt(i) });
  S.hf = S.hf || [1, -1, 0];
  S.hd = S.hd || { 0: 0, 1: 0, 2: 0 };
  G.lock = true;
  G.view = VIEW.yard;
  yield secs(1.6);
  S.hf[0] = 1;
  yield from(t, 'allHere', 0);
  yield secs(0.7);
  S.hf[2] = 1; // cleo, looking round it all
  yield secs(0.4);
  S.hf[2] = -1;
  yield from(v, 'listed', 2);
  yield secs(0.4);
  S.hf[0] = 1;
  yield from(t, 'wendell', 0);
  yield secs(0.3);
  S.hf[1] = -1;
  yield from(j, 'washing', 1);
  // a pause
  S.hf[0] = 0;
  yield secs(1.4);
  S.hf[2] = -1; // cleo, to jess
  yield secs(0.5);
  yield from(v, 'notYours', 2);
  S.hf[1] = 0; // she looks out
  yield secs(0.3);
  yield from(j, 'nothing', 1);
  yield secs(0.3);
  S.hf[0] = 1;
  yield from(t, 'northfield', 0);
  // a long pause. jess's head goes down a little
  tween(S.hd, 1, 2.5, 0.8);
  S.hf[0] = 0;
  yield secs(2.8);
  S.hf[1] = 1;
  tween(S.hd, 1, 0, 0.4);
  yield secs(0.4);
  yield from(j, 'gonnaTell', 1);
  yield secs(0.7);
  yield from(v, 'when', 2);
  yield secs(0.5);
  yield from(j, 'monday', 1);
  yield secs(1.0);
  yield from(v, 'mondayStarts', 2);
  S.hf[1] = 0;
  tween(S.hd, 1, 2, 0.6);
  yield secs(1.4);
  yield from(j, 'yeahJ', 1);
  yield secs(1.5);
  S.hf[0] = 1;
  yield from(t, 'wasSecret', 0);
  yield secs(1.2);
  // cleo's head goes from the window
  S.hf[2] = 0;
  tween(S.hd, 2, 10, 0.5, 'in');
  yield secs(0.55);
  S.heads = 2;
  S.hd[2] = 0;
  S.hf[1] = 1;
  yield secs(0.8);
  run(leaveBeat, true);
}
// she climbs down, and walks out of the yard by herself
function* leaveBeat() {
  const v = G.cleo,
    S = G.S;
  v.face = 'flat';
  v.gaze = null;
  yield* climbDown(v, 0.5);
  yield secs(0.4);
  v.gaze = { x: PC, y: -40, z: 40 };
  pose(v, 'pocket', { k: 90 });
  yield* walkRoute(v, ROUTE.down, 42);
  S.hf = [1, 1, 0];
  run(aloneBeat, true);
}
// ---------- alone. the walk back, and nobody following ----------
// the way they came, back toward toby's. she stops where the power goes (darkBeat)
const ALONE_X = 2745;
function* aloneBeat() {
  const v = G.cleo,
    j = G.jess;
  j.follow = false;
  v.f = -1;
  v.face = 'flat';
  v.gaze = null;
  pose(v, 'pocket', { k: 90 });
  nudge(v, { ht: 0.12 }, { k: 50 }); // her head a little down
  G.route = null;
  G.view = null;
  G.stopX = PC; // no further than the foot of the side path
  G.target = null;
  G.lock = false;
  let walked = 0;
  yield frames(dt => {
    if (v.moving) walked += dt;
    return v.x <= ALONE_X || (walked > 10.5 && v.x < X.kStop - 300);
  });
  run(darkBeat, true);
}
// ---------- the power cut ----------
// a fizz and a flash from the tree behind her, and the lights go out house by house, sweeping past her down the street (G.pow, powerAt in world.js)
function cutPower(x0, dur) {
  G.pow = { t0: RT, x0, v: G.viewW / dur, off: true };
}
function* darkBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  G.lock = true;
  G.stopX = null;
  G.target = v.x + 12 * (v.f || -1); // a last step or two, and she stops
  yield secs(0.35);
  noise(FX.fzzt, G.cam + G.viewW - 30, -190, { sz: 0.85 });
  Snd.sfx('fzzt');
  S.flash = RT;
  S.xmas = 0;
  cutPower(G.cam + G.viewW + 20, 2.5);
  yield secs(0.3);
  G.target = null;
  // she turns round to it, and watches the lights go out toward her, past her, and on down the street
  v.f = 1;
  v.face = 'wide';
  const P = G.pow;
  side(function* () {
    const t0 = RT;
    yield frames(() => {
      const fx = P.x0 - (RT - P.t0) * P.v;
      v.gaze = { x: Math.max(fx, v.x - 150), y: -130 };
      return RT - t0 > 2.6;
    });
  });
  yield secs(1.4);
  v.f = -1; // it's gone past her
  yield secs(1.4);
  v.face = 'flat';
  // far off, small
  yield say(j, 'oops', { edge: 1, small: true, ey: -250 });
  yield secs(1.0);
  // dark. she looks about
  v.gaze = { x: v.x - 220, y: -90 };
  yield secs(1.0);
  v.gaze = { x: v.x + 200, y: -100 };
  yield secs(0.9);
  // something coming, in the dark. it's the dog
  for (const id in G.clues) if (G.clues[id].st === 'open') G.clues[id].st = 'hidden'; // no "?" from here on: nobody's looking at things now
  G.noLook = true;
  yield* darkThing();
  // she looks up, and the stars come out. far more than before
  v.gaze = { x: v.x - 30, y: -480 };
  pose(v, 'look', { k: 40, z: 0.8 });
  nudge(v, { ht: -0.42, lean: -0.08 }, { k: 40, z: 0.8 });
  yield secs(0.8);
  tween(S, 'stars', 1, 3.0, 'io');
  v.face = 'soft';
  G.dog.T.up = 0.6; // it looks where she's looking
  yield secs(3.0);
  yield secs(1.8);
  yield* torchIn();
  yield* lieDown(LAWN);
}
// a torch beam swings in from behind her. jess, running. o.door: she comes out of the observatory's door first
function* torchIn(o) {
  o = o || {};
  const v = G.cleo,
    j = G.jess;
  Object.assign(j, {
    born: true,
    inside: false,
    p: 1,
    x: o.door ? o.door[0] : v.x + G.viewW * 0.6 + 110,
    y: 0,
    z: o.door ? o.door[2] : 0,
    f: -1,
    tilt: 0,
    follow: false,
    hold: false,
    gl: null,
    clipY: null
  });
  pose(j, 'torch', { snap: true });
  j.torch = { on: 1, ang: 0.6 };
  j.face = 'flat';
  j.gaze = { who: v };
  G.view = { at: v.x + 60 }; // the camera eases over to hold the two of them
  if (o.door) {
    // out of the door, and down onto the grass, at a run
    j.act = null;
    yield* walkRoute(j, [[o.door[0] - 6, 0, 4]], 110);
  }
  yield* runIn(j, v.x + 120);
  side(dogToJess);
  yield secs(0.7);
  j.face = 'flat';
  say(j, 'thatWasMe');
  yield held(1.5, 0.2); // nothing. she is looking up
  j.gaze = { who: v, until: RT + 0.6 };
  yield secs(0.6);
  j.gaze = { x: j.x - 30, y: -480 };
  nudge(j, { ht: -0.32, lean: -0.06 }, { k: 50, z: 0.7 });
  j.face = 'wide';
  yield secs(0.9);
  say(j, 'whoa');
  yield held(1.2, 0.3);
}
// jess walks onto the grass and flops down on her back; cleo after her. L: where (LAWN on the street, HILL up on the hill)
function* lieDown(L) {
  const v = G.cleo,
    j = G.jess;
  G.lawnL = L;
  // jess walks onto the lawn and flops down on her back
  j.face = 'flat';
  pose(j, 'torch', { k: 80 });
  G.view = L.view || VIEW.lawn; // the camera eases back: the two of them, low, and all that sky
  side(() => dogToLawn(L));
  yield* walkRoute(
    j,
    [
      [L.jx - 10, 0, 22],
      [L.jx, 0, L.jz]
    ],
    50
  );
  j.f = 1;
  yield secs(0.25);
  // the torch clicks off before she goes down
  Snd.sfx('flick');
  j.torch.on = 0;
  kick(j, 0.04);
  yield secs(0.45);
  yield* lieTo(j, -Math.PI / 2, 0.5, 'lie', { hy: -11, e: 'in', k: 140 });
  Snd.sfx('thump');
  kick(j, -0.15);
  j.torch.ang = -0.15; // pointing straight up
  j.gaze = { x: j.x - 40, y: -500 };
  G.view = L.view || VIEW.lawn;
  yield secs(1.6);
  // after a moment cleo goes and sits, then lies back. room between them
  v.gaze = { who: j };
  v.face = 'flat';
  yield secs(0.8);
  pose(v, 'pocket', { k: 80 });
  yield* walkRoute(
    v,
    [
      [L.cx + 6, 0, 18],
      [L.cx, 0, L.cz]
    ],
    40
  );
  v.f = -1;
  v.gaze = { x: v.x - 60, y: -20 };
  yield secs(0.4);
  pose(v, 'sitG', { k: 45, z: 0.75 });
  yield secs(1.3);
  v.gaze = { x: v.x, y: -480 };
  yield secs(0.6);
  yield* lieTo(v, -Math.PI / 2, 1.5, 'lie', { hy: -11, k: 70 });
  v.gaze = { x: v.x + 30, y: -500 };
  run(lawnTalk, true);
}
// where the two of them lie: cleo's hips (her head toward jess) and jess's (her head toward cleo), with plenty of room between the heads
const LAWN = { cx: 2722, cz: 46, jx: 2918, jz: 62, dx: 2668, dz: 104 }; // dx, dz: where the dog lies, up the lawn from cleo's feet
// running in, small quick steps, and slowing to a stop a little short of her
function* runIn(a, x) {
  const d = Math.abs(a.x - x),
    s = Math.sign(x - a.x),
    fast = Math.max(0, d - 46);
  a.moving = true;
  a.vx = 130 * s;
  a.f = s;
  side(function* () {
    yield frames(() => {
      if (a.torch) a.torch.ang = 0.62 + Math.sin(RT * 11) * 0.1;
      return !a.moving;
    });
    if (a.torch) a.torch.ang = 0.75;
  });
  glide(a, x - 46 * s, fast / 130, 'lin');
  yield secs(fast / 130);
  glide(a, x, 0.75, 'out');
  yield secs(0.75);
  a.moving = false;
  a.vx = 0;
  kick(a, -0.06);
}
// turn somebody over onto their back on the grass (th -PI/2) or back up (0), about their hips: the hips stay put (going to hy), the feet
// go round. the rig can't lie anybody down by itself, so the whole figure turns (a.tilt, in begin)
const hipL = a => (a.id === 'jess' ? -JHIP + a.P.cr * JL : -38 + a.P.cr);
function* lieTo(a, th1, dur, poseName, o) {
  o = o || {};
  const th0 = a.tilt || 0,
    h0 = hipL(a),
    hx = a.x - a.f * h0 * Math.sin(th0),
    hy0 = a.y + h0 * Math.cos(th0),
    hy1 = o.hy == null ? hy0 : o.hy,
    t0 = RT,
    e = EASE[o.e || 'io'];
  pose(a, poseName, { k: o.k || 90, z: 0.75 });
  yield frames(() => {
    const k = clamp((RT - t0) / dur, 0, 1),
      th = lerp(th0, th1, e(k)),
      h = hipL(a);
    a.tilt = th;
    a.x = hx + a.f * h * Math.sin(th);
    a.y = lerp(hy0, hy1, e(k)) - h * Math.cos(th);
    return k >= 1;
  });
  if (!th1) {
    a.tilt = 0;
    a.x = hx;
    a.y = 0;
  } else {
    // the spring may still be settling: the hips keep their place a moment longer
    const t1 = RT;
    yield frames(() => {
      const h = hipL(a);
      a.x = hx + a.f * h * Math.sin(th1);
      a.y = hy1 - h * Math.cos(th1);
      return RT - t1 > 0.6;
    });
  }
}
// up off her back: the chin tucks (pre), then she sits up quickly (dur) into sitG. quick, so the turn of the whole figure is
// over in a few frames and reads as sitting up, not as falling. a bump as she lands on her seat
function* sitUp(a, pre, dur, hy) {
  nudge(a, { ht: 0.28 }, { k: 90, z: 0.7 });
  yield secs(pre);
  yield* lieTo(a, 0, dur, 'sitG', { hy, e: 'out', k: 260 });
  kick(a, -0.1);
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
// three little exchanges, lying on the grass, with the pauses. they look up; now and then a head turns a little toward the other and back
function* lawnTalk() {
  const v = G.cleo,
    j = G.jess,
    sky = a => ({ x: headAt(a).x + 20 * (a.f || 1), y: -520 }),
    look = (a, b, dur) => {
      a.gaze = { who: b, until: RT + dur };
      side(function* () {
        yield secs(dur);
        if (!a.gaze) a.gaze = sky(a);
      });
    };
  G.lock = true;
  G.view = (G.lawnL && G.lawnL.view) || VIEW.lawn;
  v.gaze = sky(v);
  j.gaze = sky(j);
  side(lawnLife);
  yield secs(1.4);
  if (j.torch && j.torch.on) {
    Snd.sfx('flick');
    j.torch.on = 0;
  } // (it went off before she lay down)
  yield secs(3.2);
  // every line waits till the one before has gone from the screen (cleared): quick comebacks 0.3 after, a look first 0.6 to 0.8
  say(j, 'pool');
  yield cleared(0.1);
  look(v, j, 1.8);
  yield secs(0.6);
  say(v, 'cantSwim');
  yield cleared(0.3);
  look(j, v, 1.2);
  say(j, 'canSwim');
  yield cleared(0.3);
  say(v, 'canNot');
  yield cleared(0.9);
  // a pause
  say(j, 'plan');
  yield cleared(0.1);
  nudge(v, { hFx: 14, hFy: -70 }, { k: 60 }); // a hand comes up off her middle
  yield secs(0.6);
  say(v, 'neverListen');
  yield cleared(0.3);
  look(j, v, 1.0);
  say(j, 'half');
  yield cleared(0.2);
  pose(v, 'lie', { k: 50 });
  yield secs(1.0);
  // a pause
  say(v, 'missed');
  yield cleared(0.3);
  say(j, 'tomorrow');
  yield cleared(0.9); // a stubborn silence
  look(v, j, 1.6);
  yield secs(0.3);
  say(v, 'yeahC');
  yield cleared(1.0);
  run(G.hill ? twoBeat : nineBeat, true);
}
// lying there: breathing, a foot moving, the knee up rocking. nobody is still, nobody is busy
function* lawnLife() {
  const v = G.cleo,
    j = G.jess;
  for (let n = 0; v.tilt && j.tilt; n++) {
    yield secs(2.2 + (n % 3) * 0.9);
    if (!v.tilt || !j.tilt) return;
    if (n % 3 === 1 && G.dog.P.lie > 0.5) G.dog.thump = RT; // the dog's tail, on the grass
    if (n % 2)
      nudge(j, { fFx: 9 + (n % 4 === 1 ? 4 : -2) }, { k: 30, z: 0.8 }); // the knee rocks
    else nudge(v, { ff: n % 4 === 0 ? 5 : 1, fb: n % 4 === 0 ? -6 : -3 }, { k: 30, z: 0.8 }); // feet crossed, uncrossed
  }
}
// ---------- nine ----------
// the lights come back house by house, the same way, and the extra stars go. somebody's mum, far off. then the dad
function* nineBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  G.pow = { t0: RT, x0: G.cam + G.viewW + 30, v: G.viewW / 2.5, off: false };
  S.bedLit = 0; // jess's room: dark till she's home
  S.xmas = 1;
  side(function* () {
    yield secs(0.8);
    tween(S, 'stars', 0, 3.2, 'io');
  });
  v.gaze = { x: G.cam + G.viewW, y: -150, until: RT + 2.2 };
  j.gaze = { x: G.cam + G.viewW, y: -150, until: RT + 2.6 };
  yield secs(3.4);
  v.gaze = { x: v.x + 20, y: -500 };
  j.gaze = { x: j.x - 20, y: -500 };
  yield secs(0.8);
  say(MUM, 'marsh', { edge: 1, small: true, ey: -220 });
  yield secs(1.6 + 0.8);
  say(G.toby, 'tComing', { edge: 1, small: true, ey: -150 });
  yield secs(1.4 + 1.2);
  // the dad, from down the street
  say(G.dad, 'nine', { edge: -1, small: true, ey: -170 });
  j.gaze = { x: G.cam, y: -120 };
  yield secs(1.5);
  // she sits bolt upright to shout it
  yield* sitUp(j, 0.2, 0.22, -8);
  j.face = 'yell';
  say(j, 'jComing');
  v.gaze = { who: j };
  yield held(0.5, 0.2);
  j.face = 'flat';
  // up: jess first, quickly. then cleo, by way of sitting
  yield* getUp(j, 'torch', 70);
  j.gaze = { who: v };
  yield secs(0.2);
  yield* sitUp(v, 0.4, 0.3, -7);
  yield secs(0.6);
  yield* getUp(v, 'pocket', 45);
  yield secs(0.4);
  // both back to the pavement, on their own feet
  G.view = null;
  side(function* () {
    yield* walkRoute(j, [[j.x - 8, 0, 0]], 46);
  });
  yield* walkRoute(v, [[v.x - 4, 0, 0]], 40);
  yield until(() => !j.moving);
  run(backBeat, true);
}
// ---------- home ----------
const MUM = { id: 'mum', sq: 0, sqv: 0, talkT: -9, talkDur: 0, x: 0, y: 0 }; // toby's mum: never seen, only heard
// the dog, asleep at its corner, lying down with its ball by its nose
function dogSleep() {
  const d = G.dog;
  Object.assign(d, { x: X.dogF[1] - 34, z: 36, f: -1, ball: false, moving: false, vx: 0, wag: 0, sleep: true, hop: 0, hv: 0 });
  Object.assign(d.T, { sit: 0, up: 0, bow: 0, nose: 0, lie: 1 });
  Object.assign(d.P, d.T);
  G.ball = { x: d.x - 30, z: 38, h: 0, vx: 0, vz: 0, vh: 0, rot: 0.6, st: 'still' };
}
const HOME_X = 1000; // cleo stops here, at the mouth of his drive, short of jess's path (jess, with the battery set down, stops at JESS_HOME)
const JESS_HOME = 1092;
function* homeBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  // at jess's, the battery set down. the wagon stays where she left it, by her path
  G.lock = true;
  G.view = VIEW.dadHome;
  v.f = 1;
  j.f = -1;
  j.gaze = { who: v };
  v.gaze = { who: j };
  yield secs(0.6);
  // mr. pickett, still at the bike
  G.dad.gaze = { x: X.garage + 177, y: -60, z: Z.house };
  say(G.dad, 'onDot');
  yield cleared(0.2);
  j.face = 'smile';
  yield secs(0.5);
  say(j, 'seeYou');
  yield cleared(0.5);
  v.face = 'soft';
  say(v, 'yeahBye');
  yield cleared(0.2);
  // up her path and in. small steps, the way she came down, without the hopping
  G.view = VIEW.home;
  j.gaze = null;
  v.gaze = { who: j };
  yield* walkRoute(
    j,
    [
      [1176, 0, 14],
      [1173, 0, 188],
      [1173, -12, 196],
      [1174, -12, 202],
      [1176, -24, 209],
      [X.door + 32, -24, Z.house - 2]
    ],
    40
  );
  if (!S.door) S.door = { a: 1.25 };
  if (S.door.a < 0.5) {
    tween(S.door, 'a', 1.25, 0.35, 'out');
    yield secs(0.4);
  }
  j.f = -1;
  yield secs(0.3);
  j.born = false;
  j.torch = null;
  yield secs(0.35);
  tween(S.door, 'a', 0, 0.3, 'in');
  yield secs(0.3);
  Snd.sfx('door');
  // and her window, up there, lights
  v.gaze = { x: HOUSE.bed[0] + 40, y: HOUSE.bed[1] + 40, z: Z.house };
  yield secs(2.6);
  side(function* () {
    for (const [on, w] of [
      [0.9, 0.06],
      [0, 0.08],
      [1, 0]
    ]) {
      S.bedLit = on;
      yield secs(w);
    }
  });
  Snd.sfx('flick');
  yield secs(1.4);
  // she stands a second, looking at it. then you walk her home, past his drive
  v.face = 'flat';
  yield secs(1.0);
  v.gaze = null;
  G.view = null;
  G.stopX = v.x + 30;
  G.lock = false;
  const t0 = RT;
  yield until(() => v.x < HOME_X - 40 || RT - t0 > 7);
  run(bikeBeat, true);
}

// ---------- the dark: something coming along the pavement. it's the dog ----------
// the dog trots (or creeps) to x, z anywhere on the street, out of its yard (dogTo keeps it in). y: what it's standing on, eased with the way
function* dogGo(x, z, sp, y) {
  const d = G.dog,
    y0 = d.y || 0,
    L0 = Math.hypot(x - d.x, z - d.z) || 1;
  d.T.sit = d.T.bow = d.T.nose = d.T.lie = 0;
  yield frames(dt => {
    const dx = x - d.x,
      dz = z - d.z,
      L = Math.hypot(dx, dz);
    if (y != null) d.y = lerp(y, y0, clamp(L / L0, 0, 1));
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
  if (y != null) d.y = y;
}
// a step back, facing it: her feet go backward under her (she keeps facing the way she was; the walk measures the ground she covers)
function* stepBack(v, dist, dur) {
  const f = v.f || -1,
    t0 = RT,
    lk = G.lock;
  G.lock = true;
  G.target = v.x - f * dist;
  G.walkK = () => dist / dur / 66;
  yield frames(() => {
    v.f = f;
    return RT - t0 > dur || Math.abs(v.x - G.target) < 1;
  });
  G.target = null;
  v.f = f;
  G.lock = lk;
}
// cleo alone in the dark. from the left, ahead of her, something comes along the pavement: first only sounds, low down, nearer and bigger each
// time. she stops, holds her straps, backs off a step, and another. two glints, and then the shape of it. the dog. it drops its ball at her feet
function* darkThing(stopX) {
  const v = G.cleo,
    d = G.dog,
    K = { n: 0, seen: false, done: false, wait: false };
  // it got out under its fence, the way the ball does. nothing says so
  Object.assign(d, {
    x: v.x - 310,
    z: 6,
    y: 0,
    f: 1,
    vis: 0,
    glint: 0,
    ball: true,
    sleep: false,
    moving: false,
    vx: 0,
    wag: 0.3,
    hop: 0,
    hv: 0,
    along: false
  });
  Object.assign(d.T, { sit: 0, up: 0, bow: 0, nose: 0.5, lie: 0 });
  Object.assign(d.P, d.T);
  G.ball = null;
  G.lock = false;
  G.target = null;
  G.stopX = stopX == null ? PC : stopX;
  const creep = (a, dx) => (dx < 0 ? 0.2 : 1); // toward it, no faster than a creep
  G.walkK = creep;
  side(function* () {
    // it comes on at a sniffing walk, and never falls behind her. what's heard of it is written low over the pavement where it is
    let nT = RT + 0.2;
    yield frames(dt => {
      if (K.done) return true;
      const D = v.x - d.x,
        tx = v.x - 52,
        sp = K.seen ? 95 : K.wait ? 0 : Math.max(28, v.moving && v.vx > 0 ? Math.abs(v.vx) + 10 : 28);
      if (d.x < tx - 1 && sp > 0) {
        d.x = Math.min(tx, d.x + sp * dt);
        d.moving = true;
        d.vx = sp;
        d.f = 1;
      } else {
        d.moving = false;
        d.vx = 0;
      }
      if (!K.seen) G.view = { at: v.x - 70 }; // room on the left, where it's coming from
      if (!K.seen && !K.wait && RT > nT) {
        const k = clamp(1 - (D - 150) / 160, 0, 1),
          nx = Math.max(d.x + 12, G.cam + 16);
        noise(K.n % 2 ? FX.hh : FX.tk, nx, -14 - k * 8, { z: d.z, sz: 0.75 + 0.55 * k });
        K.n++;
        nT = RT + (K.n % 2 ? 1.05 : 1.25) - k * 0.3;
        if (v.gaze && v.gaze.keep) v.gaze = { x: nx, y: -10, z: d.z, keep: true };
      }
      return false;
    });
  });
  // the first sound: she stops
  yield until(() => K.n >= 1);
  yield secs(0.25);
  G.target = null;
  v.face = 'wide';
  v.gaze = { x: d.x + 12, y: -10, z: d.z, keep: true };
  yield secs(0.5);
  pose(v, 'straps', { k: 70, z: 0.7 }); // her hands go to her straps
  yield until(() => v.x - d.x < 212);
  yield* stepBack(v, 9, 0.6);
  G.walkK = creep;
  nudge(v, { lean: -0.05 }, { k: 60 });
  yield until(() => v.x - d.x < 182);
  yield* stepBack(v, 8, 0.55);
  G.walkK = creep;
  yield until(() => v.x - d.x < 152);
  // two glints. it stops a moment, looking at her
  K.wait = true;
  tween(d, 'glint', 1, 0.25, 'out');
  G.lock = true;
  G.target = null;
  v.gaze = { x: d.x + 26, y: -42, keep: true };
  yield secs(1.1);
  // and the shape of it comes out of the dark. a scruffy dog, a ball in its mouth
  K.seen = true;
  K.wait = false;
  tween(d, 'vis', 1, 0.9, 'io');
  d.wag = 1;
  d.T.nose = 0;
  d.T.up = 0.4;
  v.gaze = { x: d.x + 26, y: -30, keep: true };
  yield until(() => !d.moving && d.x >= v.x - 54);
  // it drops the ball at her feet and wags
  d.T.nose = 1;
  d.T.up = 0;
  yield secs(0.3);
  d.ball = false;
  G.ball = { x: d.x + 24, h: 0, z: -3, st: 'push', rot: 0 };
  Snd.sfx('roll');
  tween(G.ball, 'x', v.x - 14, 0.5, 'out');
  yield secs(0.35);
  d.T.nose = 0;
  d.T.sit = 1;
  d.T.up = 0.5;
  jump(d, 60);
  yield secs(0.3);
  G.ball.st = 'still';
  K.done = true;
  d.glint = 0;
  // her shoulders come down
  v.gaze = { x: d.x + 20, y: -30, keep: true };
  pose(v, 'exhale', { k: 50, z: 0.7 });
  v.face = 'soft';
  yield secs(0.9);
  pose(v, 'pocket', { k: 60, z: 0.75 });
  yield secs(0.5);
  v.face = 'flat';
  say(v, 'notAllowed');
  yield cleared(0.5);
  G.walkK = null;
  G.view = null;
  G.stopX = null;
}
// jess is here: it picks its ball up and goes to her, a jump up at her, and stays
function* dogToJess() {
  const d = G.dog,
    j = G.jess;
  yield secs(0.3);
  if (G.ball) {
    yield* dogGo(G.ball.x - 24, 4, 120);
    d.f = 1;
    d.T.nose = 1;
    yield secs(0.22);
    d.ball = true;
    G.ball = null;
    d.T.nose = 0;
  }
  yield* dogGo(j.x - 30, 12, 140);
  d.f = 1;
  d.T.up = 1;
  jump(d, 110);
  yield secs(0.6);
  d.T.up = 0.3;
  d.T.sit = 1;
}
// on the lawn: after them, and down in the grass up from cleo's feet, not between their heads. its tail thumps now and then (lawnLife)
function* dogToLawn(L) {
  const d = G.dog;
  L = L || LAWN;
  yield secs(0.5);
  yield* dogGo(L.dx + 40, 40, 80);
  yield* dogGo(L.dx, L.dz, 60);
  d.f = 1;
  d.T.lie = 1;
  d.wag = 0.2;
}
function dogLawn() {
  const d = G.dog;
  Object.assign(d, { x: LAWN.dx, z: LAWN.dz, y: 0, f: 1, ball: true, sleep: false, moving: false, vx: 0, wag: 0.2, vis: 1, glint: 0, along: false });
  Object.assign(d.T, { sit: 0, up: 0, bow: 0, nose: 0, lie: 1 });
  Object.assign(d.P, d.T);
  G.ball = null;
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
// between the soda and toby's bush, while they walk. nobody stops for long
// it only starts while there's room before toby's (G.dipTalk holds jess's "wanna ding dong ditch toby?" till its two lines are gone)
function* dipBeat() {
  const v = G.cleo,
    j = G.jess;
  yield until(() => !G.pow);
  if (v.x > X.tStop - 260 || G.S.toby) return; // too late: they're at toby's. no dip this time
  G.dipTalk = true;
  const lx = dipLights(0.4);
  yield secs(0.45);
  v.gaze = { x: lx + 24, y: -172, z: Z.lamp, until: RT + 1.4 };
  yield secs(0.6);
  yield cleared(0);
  say(v, 'seeThat');
  yield cleared(0.3);
  say(j, 'seeWhat');
  yield cleared(0);
  G.dipTalk = false;
}
function* dipStart() {
  side(dipBeat);
}

// ---------- taking it back ----------
// cleo's list, a line at a time: written (in her hand), then a line struck through it. one she never wrote is written now
function* crossOff(id, note) {
  const v = G.cleo;
  let i = G.list.indexOf(id);
  if (i < 0) {
    G.list.push(id);
    i = G.list.length - 1;
    if (G.clues[id]) G.clues[id].st = 'found';
  }
  fresh();
  pose(v, 'note', { k: 140, z: 0.55 });
  tween(v, 'book', 1, 0.25, 'out');
  Snd.sfx('page');
  yield secs(0.3);
  const r = pencil(i + 1 + '. ' + note, { sky: true, big: 1.2 });
  v.writing = RT;
  yield secs(r.dur + 0.35);
  r.strike = RT;
  Snd.sfx('scratch');
  v.writing = RT;
  yield secs(0.6);
  tween(v, 'book', 0, 0.2, 'in');
  pose(v, 'pocket', { k: 110, z: 0.55 });
  yield secs(0.2);
  v.book = 0;
  v.writing = null;
  side(function* () {
    yield secs(1.6);
    if (r.fade == null) r.fade = RT;
  });
}
// a thing out of the wagon (or a hand) and over to where it goes: along, up a little and down, in dur seconds
function* propTo(pr, x, y, z, dur, h) {
  pr.by = null;
  const x0 = pr.x,
    y0 = pr.y,
    z0 = pr.z,
    t0 = RT;
  yield frames(() => {
    const k = clamp((RT - t0) / dur, 0, 1),
      e = EASE.io(k);
    pr.x = lerp(x0, x, e);
    pr.z = lerp(z0, z, e);
    pr.y = lerp(y0, y, e) - Math.sin(k * Math.PI) * (h || 6);
    return k >= 1;
  });
}
// take something out of the wagon: it's a prop now, at the wagon, until it's carried or set down
function fromWagon(kind) {
  const w = G.wagon;
  w.load = w.load.filter(k => k !== kind);
  const pr = { kind, x: w.x + 2 * -w.hf, y: -30, z: w.z };
  G.props.push(pr);
  return pr;
}
// each frame: whatever's carried stays in front of whoever carries it
function stepProps() {
  for (const pr of G.props || [])
    if (pr.by) {
      const a = pr.by;
      pr.x = a.x + (pr.dx || 14) * (a.f || 1);
      pr.y = (a.y || 0) + (pr.dy || -42);
      pr.z = (a.z || 0) - 0.5;
    }
}
// the walk with the wagon: jess pulls it, it comes after her on its handle; toby walks beside it; the dog trots along, ahead and back
function* wagonLife() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    d = G.dog;
  let dT = RT + 2.5,
    dOff = -48,
    idle = 0;
  yield frames(dt => {
    const w = G.wagon;
    if (!w || G.endT) return true;
    stepProps();
    if (!G.lock && G.wStop) G.view = { at: (v.x + w.x) / 2 + 20 + clamp(v.vx || 0, -90, 90) * 0.75 }; // the camera holds all of them: her, jess, the wagon, toby (and leads her a little: it lags)
    if (!G.lock && G.wStop) G.stopX = Math.min(G.stopX == null ? v.x + 40 : G.stopX, v.x + 40); // the way is left, home
    // the handle, in her back hand. it pulls the wagon after her (never pushes it)
    const h = w.puller && w.puller.born && w.puller.hW && w.puller.hW.B;
    if (h) {
      w.hand = { x: h.x, y: h.y };
      const s = Math.sign(h.x - w.x) || w.hf,
        over = Math.abs(h.x - (w.x + WAG.front * s)) - WAG.slack;
      w.hf = s;
      if (over > 0) {
        w.x += s * over;
        w.rot += (s * over) / 5;
        w.vx = (s * over) / Math.max(dt, 0.001);
      } else w.vx *= 0.8;
    } else {
      w.hand = null;
      w.vx = 0;
    }
    // toby with it, at its back end, a hand near it
    if (t.beside && t.born) {
      const dx = w.x - w.hf * 46 - t.x;
      if (Math.abs(dx) > (t.moving ? 2 : 12)) {
        const sp = clamp(Math.abs(dx) * 2.4, 50, 120);
        t.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt);
        t.vx = Math.sign(dx) * sp;
        t.f = Math.sign(dx);
        t.moving = true;
      } else {
        t.moving = false;
        t.vx = 0;
      }
    }
    // the dog: ahead of her, then back by the wagon, then ahead
    if (d.along) {
      if (RT > dT) {
        dOff = [-52, -72, -96][Math.floor(Math.random() * 3)];
        dT = RT + 2.5 + Math.random() * 2.5;
      }
      const dx = v.x + dOff - d.x,
        dz = 30 - d.z,
        L = Math.hypot(dx, dz);
      if (L > (d.moving ? 3 : 18)) {
        const sp = clamp(L * 2.2, 50, 150);
        d.x += (dx / L) * Math.min(L, sp * dt);
        d.z += (dz / L) * Math.min(L, sp * dt);
        d.vx = sp;
        d.moving = true;
        if (Math.abs(dx) > 4) d.f = Math.sign(dx);
        d.T.sit = 0;
        idle = 0;
      } else {
        d.moving = false;
        d.vx = 0;
        idle += dt;
        if (idle > 0.8) d.T.sit = 1;
        d.f = v.x >= d.x ? 1 : -1;
      }
    }
    return false;
  });
}
const WALK_T = { toby: 2830, dog: 1915 }; // where cleo's walk with the wagon stops for toby's and the dog's
// after "coming!": the two of them back on the pavement. jess has an idea. then later, the wagon
function* backBeat() {
  const v = G.cleo,
    j = G.jess,
    d = G.dog;
  G.lock = true;
  // the dog's up too
  d.T.lie = 0;
  d.T.sit = 1;
  d.wag = 0.8;
  side(function* () {
    yield secs(0.6);
    yield* dogGo(v.x - 52, 24, 90);
    d.f = 1;
    d.T.sit = 1;
  });
  // jess comes over, a few steps
  if (j.x - v.x > 90) {
    j.f = -1;
    yield* walkTo(j, v.x + 86, 0, Math.min(2.4, (j.x - v.x - 86) / 60 + 0.4));
  }
  j.f = -1;
  v.f = 1;
  j.gaze = { x: G.cam + 30, y: -90 }; // along the street, the way they came
  yield secs(0.7);
  j.gaze = { who: v };
  say(j, 'putBack');
  yield cleared(0.7);
  v.gaze = { who: j };
  say(v, 'allOfIt');
  yield cleared(0.3);
  say(j, 'gotList');
  nudge(v, { ht: 0.25 }, { k: 70 }); // she looks down at her pocket, where the notebook is
  v.gaze = spot(v, 10, -40);
  yield cleared(0.6);
  // later
  G.curtain = { a: 0, text: '(later.)', t0: RT + 0.6 };
  tween(G.curtain, 'a', 1, 0.6, 'in');
  yield secs(0.6);
  Snd.sfx('page');
  yield secs(1.7);
  setupWagon(0);
  yield secs(0.1);
  tween(G.curtain, 'a', 0, 0.8, 'out');
  yield secs(0.5);
  run(wagonBeat, true);
}
// the wagon walk, set up at mrs. klein's pavement: everything loaded in it, jess at the handle, toby beside it, the dog. stage: where it starts
// (0 at mrs. klein's, 3 just short of jess's: the lead, the drum and the lights already gone back)
function setupWagon(stage) {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    d = G.dog,
    S = G.S;
  G.pow = null;
  S.stars = 0;
  S.stripped = true; // off the tree house: the drum, the battery, the lights, the lead
  S.wagonOut = true;
  S.xmas = 0;
  S.torch = 0;
  S.heads = 0;
  S.bedLit = 0;
  G.noLook = true;
  for (const id in G.clues) if (G.clues[id].st === 'open') G.clues[id].st = 'hidden'; // nobody's looking at things now
  G.props = [];
  G.said.length = 0;
  G.route = null;
  G.view = null;
  G.lock = true;
  G.target = null;
  G.stopX = null;
  G.walkK = null;
  G.wStop = false;
  G.wStart = stage;
  const x0 = stage ? HOME_X + 190 : PC - 78; // cleo well left of the side path, so jess doesn't pass behind her head
  for (const a of [v, j, t])
    Object.assign(a, { tilt: 0, gl: null, moving: false, vx: 0, y: 0, z: 0, gaze: null, clipY: null, follow: false, hold: false });
  Object.assign(v, { x: x0, f: -1, born: true, p: 1 });
  v.face = 'flat';
  pose(v, 'pocket', { snap: true });
  Object.assign(j, { x: x0 + 64, f: -1, born: true, inside: false, p: 1, torch: null, pull: true, wet: 1, can: null });
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  act(j, null);
  pose(j, 'pull', { snap: true });
  G.wagon = { x: x0 + 64 + 62, y: 0, z: 0.5, hf: -1, rot: 0, vx: 0, puller: j, load: stage ? ['battery'] : ['lead', 'drum', 'lights', 'battery'] };
  act(t, null);
  Object.assign(t, { x: x0 + 64 + 62 + 46, z: -10, f: -1, born: !stage, beside: false });
  pose(t, 'stand', { snap: true });
  t.face = 'grin';
  if (stage) {
    // the dog's home, asleep on its porch step, the lights by it
    dogPorch();
    G.props.push({ kind: 'lights', x: 1799, y: -4, z: 186 });
    S.tDoor = 0;
  } else {
    Object.assign(d, { x: x0 - 72, z: 30, y: 0, f: -1, ball: true, sleep: false, moving: false, vx: 0, wag: 0.8, vis: 1, glint: 0, along: true });
    Object.assign(d.T, { sit: 1, up: 0, bow: 0, nose: 0, lie: 0 });
    Object.assign(d.P, d.T);
  }
  G.ball = null;
  act(G.dad, dadWork);
  side(wagonLife);
  camNow();
}
// the dog at home again: lying on its porch's top step, asleep
function dogPorch() {
  const d = G.dog;
  Object.assign(d, {
    x: 1792,
    z: 199,
    y: -12,
    f: -1,
    ball: false,
    moving: false,
    vx: 0,
    wag: 0,
    sleep: true,
    hop: 0,
    hv: 0,
    along: false,
    vis: 1,
    glint: 0
  });
  Object.assign(d.T, { sit: 0, up: 0, bow: 0, nose: 0, lie: 1 });
  Object.assign(d.P, d.T);
}
// jess lets go of the handle, and takes it again
function letGo() {
  G.jess.pull = false;
  if (G.wagon) G.wagon.puller = null;
}
function takeHold() {
  const j = G.jess;
  j.pull = true;
  pose(j, 'pull', { k: 110 });
  if (G.wagon) G.wagon.puller = j;
}
// jess walks to the end of the wagon's handle and picks it up
function* toHandle() {
  const j = G.jess,
    w = G.wagon,
    hx = w.x + (WAG.front + WAG.slack - 4) * w.hf;
  if (Math.abs(j.x - hx) > 3 || Math.abs(j.z) > 1) yield* walkRoute(j, [[hx, 0, 0]], 55);
  j.f = w.hf;
  takeHold();
}
// the walk home with the wagon, and a stop at each place
function* wagonBeat() {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    d = G.dog,
    S = G.S,
    st = G.wStart || 0;
  if (st < 1) {
    // 1. mrs. klein's step: jess takes the lead up the side path and sets it on the first step
    v.f = -1;
    yield secs(0.6);
    letGo();
    pose(j, 'slouch', { k: 100 });
    yield secs(0.2);
    const pr = fromWagon('lead');
    pr.by = j;
    pr.dx = 13;
    pr.dy = -40;
    v.f = 1;
    v.gaze = { who: j };
    side(function* () {
      yield secs(0.4);
      yield* crossOff('lead', CLUES.find(c => c.id === 'lead').note);
    });
    yield* walkRoute(
      j,
      [
        [PC + 6, 0, 18],
        [PC, 0, KL.steps - 8]
      ],
      55
    );
    pose(j, 'set', { k: 120, z: 0.6 });
    yield secs(0.35);
    yield* propTo(pr, PC + 2, -12, KL.steps + 4, 0.35, 3);
    Snd.sfx('thud');
    yield secs(0.3);
    pose(j, 'slouch', { k: 100 });
    yield* walkRoute(j, [[PC + 8, 0, 16]], 55);
    yield* toHandle();
    yield until(() => !v.book);
    v.gaze = null;
    v.f = -1;
    j.follow = true;
    j.gap = 58;
    t.beside = true;
    G.wStop = true;
    G.lock = false;
    // 2. toby's
    yield until(() => v.x < WALK_T.toby);
    G.lock = true;
    G.target = null;
    j.hold = true; // she waits where she is while cleo turns round
    yield secs(0.3);
    t.beside = false;
    t.moving = false;
    t.f = G.wagon.x > t.x ? 1 : -1;
    pose(t, 'dip', { k: 150, z: 0.6 });
    yield secs(0.35);
    const dr = fromWagon('drum');
    dr.by = t;
    dr.dx = 13;
    dr.dy = -36;
    pose(t, 'carry', { k: 110, z: 0.5 });
    kick(t, 0.1);
    v.f = 1;
    v.gaze = { who: t };
    yield* crossOff('drum', CLUES.find(c => c.id === 'drum').note);
    // up his path with it, and in. his mum, from inside. they watch him go, then walk on
    v.gaze = { who: t };
    j.gaze = { who: t };
    side(function* () {
      yield* walkRoute(
        t,
        [
          [2768, 0, 12],
          [2768, 0, 184],
          [2768, -12, 194],
          [2770, -12, 200],
          [2772, -24, 208],
          [2776, -24, Z.house - 3]
        ],
        92
      );
      t.f = -1;
      yield secs(0.2);
      say(t, 'tNight');
      yield secs(0.9);
      tween(S, 'tDoor', 1, 0.35, 'out');
      Snd.sfx('door');
      yield secs(0.4);
      t.f = 1;
      yield secs(0.25);
      t.born = false;
      G.props = G.props.filter(p => p !== dr);
      say(MUM, 'mumWhere', { at: [2776, -100, Z.house] });
      yield secs(0.85);
      tween(S, 'tDoor', 0, 0.25, 'in');
      yield secs(0.25);
      Snd.sfx('door');
      for (const s of G.said) if (s.a === MUM) s.dur = Math.min(s.dur, RT - s.t0); // cut off
    });
    yield until(() => t.z > 120); // watch him start up it; his door is ahead of them, so they still see it walking on
    v.gaze = null;
    j.gaze = null;
    v.f = -1;
    j.hold = false;
    G.lock = false;
    // 3. the dog's: the lights over the fence onto its porch step, and the dog back under its fence, home
    yield until(() => v.x < WALK_T.dog);
    G.lock = true;
    G.target = null;
    yield until(() => !j.moving);
    j.follow = false;
    letGo();
    d.along = false;
    const lg = fromWagon('lights');
    lg.by = j;
    lg.dx = 14;
    lg.dy = -44;
    j.f = -1;
    pose(j, 'cock', { k: 140, z: 0.55 });
    v.f = 1;
    v.gaze = { who: j };
    yield secs(0.5);
    pose(j, 'lob', { k: 220, z: 0.45 });
    Snd.sfx('swish');
    side(function* () {
      yield* propTo(lg, 1799, -4, 186, 0.75, 70);
      Snd.sfx('rustle');
    });
    side(function* () {
      yield secs(0.4);
      yield* crossOff('lights', CLUES.find(c => c.id === 'lights').note);
    });
    yield secs(0.6);
    pose(j, 'slouch', { k: 100 });
    j.gaze = { x: 1799, y: -10, z: 186, until: RT + 1.5 };
    // the dog goes home the way it came out: under the fence
    yield* dogGo(1862, 6, 110);
    d.f = 1;
    d.T.bow = 1;
    yield secs(0.3);
    yield* dogGo(1858, 46, 50);
    d.T.bow = 0;
    yield* dogGo(1806, 160, 90);
    yield* dogGo(1792, 199, 50, -12);
    d.f = -1;
    d.T.lie = 1;
    d.wag = 0.2;
    yield secs(0.6);
    j.gaze = { x: d.x, y: -20, z: d.z, until: RT + 1.6 };
    say(j, 'nightDog');
    yield secs(0.9);
    d.thump = RT;
    Snd.sfx('thump');
    yield secs(0.5);
    d.sleep = true;
    yield until(() => !v.book);
    yield* toHandle();
    v.gaze = null;
    v.f = -1;
    j.follow = true;
    G.lock = false;
  } else {
    G.wStop = true;
    j.follow = true;
    j.gap = 58;
    t.beside = false;
    G.lock = false;
  }
  // 4. home. mr. pickett's garage: jess sets the battery down just inside his drive while his back is turned
  yield until(() => v.x < HOME_X + 70);
  G.lock = true;
  G.target = HOME_X;
  G.view = VIEW.dadHome;
  yield until(() => !v.moving && Math.abs(v.x - HOME_X) < 4);
  G.target = null;
  yield until(() => !j.moving);
  j.follow = false;
  j.gap = null;
  yield secs(0.3);
  letGo();
  pose(j, 'slouch', { k: 100 });
  // back to the wagon for it
  j.f = 1;
  yield* walkRoute(j, [[G.wagon.x - 34, 0, 6]], 52);
  pose(j, 'set', { k: 140, z: 0.6 });
  yield secs(0.35);
  const bt = fromWagon('battery');
  bt.by = j;
  bt.dx = 14;
  bt.dy = -40;
  pose(j, 'sneakJ', { k: 120, z: 0.6 });
  j.gaze = { x: G.dad.x, y: -80, z: G.dad.z, until: RT + 1.2 };
  v.f = 1;
  v.gaze = { who: j };
  side(function* () {
    yield secs(0.5);
    yield* crossOff('battery', "battery. mr. pickett's.");
  });
  yield* walkRoute(j, [[BATT.x + 18, 0, BATT.z]], 46); // in at the side of the drive, quietly
  j.f = -1;
  j.gaze = { x: G.dad.x, y: -80, z: G.dad.z, until: RT + 0.9 };
  yield secs(0.3);
  pose(j, 'set', { k: 120, z: 0.6 });
  yield secs(0.3);
  yield* propTo(bt, BATT.x, -6, BATT.z, 0.3, 2);
  Snd.sfx('clunk');
  yield secs(0.25);
  pose(j, 'sneakJ', { k: 120 });
  j.gaze = { x: G.dad.x, y: -80, z: G.dad.z, until: RT + 0.8 };
  yield secs(0.3);
  yield* walkRoute(j, [[JESS_HOME, 0, 0]], 56);
  j.f = -1;
  pose(j, 'slouch', { k: 100 });
  yield until(() => !v.book);
  run(homeBeat, true);
}
const WAG = { front: 29, slack: 24 }; // the wagon's front end from its middle, and how much slack the handle has before it pulls
// where she sets the battery: just inside his drive, by the pavement
const BATT = { x: 1046, z: 40 };
// the end: behind her, mr. pickett finds it. he looks round. he fits it. for three seconds the bike runs
function* bikeBeat() {
  const v = G.cleo,
    d = G.dad,
    B = G.bike;
  G.lock = true;
  G.target = X.garage + 84;
  G.walkK = () => 0.75;
  G.view = { at: X.garage + 160 }; // her, the drive, the battery and the bike
  yield until(() => !v.moving && Math.abs(v.x - (X.garage + 84)) < 4);
  G.walkK = null;
  G.target = null;
  v.f = -1;
  yield secs(0.4);
  // he straightens up from the bike, a hand on his back, and sees it
  act(d, null);
  pose(d, 'back', { k: 70, z: 0.7 });
  d.face = 'flat';
  yield secs(0.9);
  d.gaze = { x: BATT.x, y: -6, z: BATT.z };
  yield secs(0.8);
  d.face = 'wide';
  pose(d, 'stand', { k: 80 });
  yield secs(0.4);
  yield* walkTo(d, BATT.x - 18, BATT.z + 4, 2.4);
  d.f = 1;
  pose(d, 'stoop', { k: 110, z: 0.6 });
  yield secs(0.45);
  const bt = G.props.find(p => p.kind === 'battery');
  if (bt) {
    bt.by = d;
    bt.dx = 18;
    bt.dy = -40;
  }
  pose(d, 'carry', { k: 100, z: 0.6 });
  d.face = 'flat';
  yield secs(0.5);
  // he looks at it. he looks round: up the street, down the street
  d.gaze = { x: d.x + 20, y: -40, z: d.z };
  yield secs(0.8);
  d.f = -1;
  d.gaze = { x: d.x - 300, y: -80 };
  yield secs(0.7);
  d.f = 1;
  d.gaze = { x: d.x + 300, y: -80 };
  yield secs(0.7);
  d.gaze = { x: X.garage + 177, y: -60, z: Z.house };
  yield* walkTo(d, X.garage + 112, Z.dad, 2.4);
  d.f = 1;
  pose(d, 'stoop', { k: 110, z: 0.6 });
  yield secs(0.4);
  if (bt) {
    bt.by = null;
    Object.assign(bt, { x: X.garage + 172, y: -6, z: Z.house - 4 });
  }
  pose(d, 'bend', { k: 90, z: 0.6 });
  d.face = 'tight';
  yield secs(0.5);
  for (let i = 0; i < 2; i++) {
    pose(d, 'turn', { k: 260, z: 0.45 });
    yield secs(0.17);
    Snd.sfx('ratchet');
    yield secs(0.3);
    pose(d, 'bend', { k: 130, z: 0.6 });
    yield secs(0.35);
  }
  // a go
  pose(d, 'spin', { k: 240, z: 0.45 });
  yield secs(0.2);
  B.w = 11;
  Snd.sfx('tick');
  yield secs(0.5);
  // it runs
  B.run = true;
  B.lamp = 1;
  Snd.sfx('hum');
  const bx = X.garage + 200;
  noise(FX.brm, bx, -80, { z: Z.house, sz: 1.5 });
  d.face = 'wide';
  pose(d, 'back', { k: 200, z: 0.5 });
  yield secs(0.35);
  pose(d, 'arms', { k: 160, z: 0.45 });
  d.face = 'happy';
  jump(d, 90);
  v.f = 1;
  v.gaze = { x: bx, y: -60, z: Z.house };
  v.face = 'smile';
  yield secs(0.95);
  noise(FX.brm, bx + 10, -90, { z: Z.house, sz: 1.5 });
  yield secs(1.0);
  noise(FX.brm, bx + 20, -84, { z: Z.house, sz: 1.4 });
  yield secs(0.7);
  // and dies
  B.run = false;
  B.lamp = 0;
  noise(FX.pt, bx, -70, { z: Z.house, sz: 1.1 });
  Snd.sfx('clunk');
  yield secs(0.5);
  pose(d, 'stare', { k: 40, z: 0.8 });
  d.face = 'flat';
  d.gaze = { x: X.garage + 177, y: -60, z: Z.house };
  v.face = 'flat';
  yield secs(2.6);
  G.endT = RT;
  Snd.sfx('page');
}

// place-bound beats: they start when cleo gets there. `stop` is where she stops on her own until the beat lets go
function mkTriggers() {
  if (!FULL)
    // the new game: she starts a little way along (CLEO0), jess's house, and then the two of them on the kerb with nothing to do (kerbBeat),
    // natalie's window next door (winBeat), and the following
    return [
      { x: X.lamp2 - 170, run: houseBeat },
      { x: X.gStop - 190, run: garageBeat, stop: X.gStop },
      { x: X.yard - 3, run: yellBeat },
      { x: X.yard - 3, run: runBeat },
      { x: X.yard - 3, run: doorOut },
      { x: X.yard - 3, run: kerbBeat }
    ];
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
    // ?full: the old evening. the dog and the shoe, the soda, the lights dipping, toby's scare, and natalie's window by toby's bush
    { x: X.dogStop - 150, run: dogBeat, stop: X.dogStop },
    { x: X.soda, run: sodaBeat },
    { x: 2260, run: dipBeat, side: true },
    { x: X.tStop - 150, run: tobyBeat, stop: X.tStop }
  ];
}
// the walk from jess's ends here: they stop on the pavement by the bush, and the window next door opens (windowBeat). no toby
function* natStop() {
  const v = G.cleo,
    j = G.jess;
  G.lock = true;
  G.target = X.tStop;
  {
    const t0 = RT;
    yield until(() => (!v.moving && Math.abs(v.x - X.tStop) < 4) || RT - t0 > 8);
  }
  G.target = null;
  act(j, null);
  j.follow = false;
  if (Math.abs(j.x - (X.tStop - 59)) > 3) {
    j.f = j.x < X.tStop - 59 ? 1 : -1;
    yield* walkTo(j, X.tStop - 59, 0, 0.45);
  }
  j.z = 0;
  j.f = 1;
  v.f = 1;
  pose(j, 'slouch', { k: 90 });
  G.S.noClues = true; // and the old clues' marks are not drawn: the wheel tracks, the chalk arrow (world.js)
  run(windowBeat, true); // nothing to look at on the way: no clues open in this part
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
  then: { x0: 5588, x1: 5884, top: 330 }, // the other side: the hilltop, then. the observatory new, a car outside, the way back
  hill: { x0: 5236, x1: 5636, top: 330 } // the hill's edge, looking back (unused now)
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
  G.noLook = true;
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
      const want = FULL ? v.x + 42 : v.x - 56, // a step ahead of her, on the near side: never across her (the new game: half a step behind on her left, as all the way along the street)
        dx = want - j.x,
        dz = (FULL ? -16 : 4) - j.z;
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
  if (G.wagon && G.wagon.nat) G.wagon = null; // no wagon up here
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
  S.faceLit = 1;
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
  S.faceLit = 0;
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
// ---------- monday ----------
// natalie, back at a dial, not looking at anyone, says it. then the rest of it, with its pauses. cleo walks out
function* mondayBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat;
  G.lock = true;
  G.view = OVIEW.room;
  // she goes back to a dial on the wall by her switch, and fiddles with it
  n.f = 1;
  n.gaze = { x: OB.x + OB.r - 60, y: -80, z: OB.zb, keep: true };
  act(n, natDial);
  v.gaze = { x: OB.hoop.x, y: OB.hoop.y + 10, z: OB.hoop.z, keep: true };
  j.gaze = { x: OB.hoop.x - 10, y: OB.hoop.y, z: OB.hoop.z, keep: true };
  v.face = 'soft';
  j.face = 'flat';
  pose(v, 'pocket', { k: 60 });
  yield secs(1.6);
  say(n, 'natNorth');
  yield secs(0.9);
  j.gaze = { who: n, keep: true }; // jess goes still, looking at her
  yield cleared(0.1); // quick
  v.face = 'wide';
  v.gaze = { who: j, keep: true };
  kick(v, 0.1);
  say(v, 'vWhat');
  yield cleared(0.5);
  // jess, to the floor
  j.gaze = { x: j.x + 30, y: -4, z: j.z, keep: true };
  nudge(j, { ht: 0.2 }, { k: 50 });
  say(j, 'gonnaTell');
  yield cleared(0.3);
  yield secs(0.5); // a look first
  say(v, 'when');
  yield cleared(0.3);
  say(j, 'monday');
  yield cleared(0.5);
  v.face = 'flat';
  say(v, 'mondayStarts');
  yield cleared(0.3);
  yield secs(1.2); // a stubborn silence
  j.gaze = { who: v, keep: true, until: RT + 0.5 };
  yield secs(0.5);
  j.gaze = { x: j.x + 30, y: -4, z: j.z, keep: true };
  say(j, 'yeahJ');
  yield cleared(0.6);
  // natalie, looking up at last
  act(n, null);
  n.f = -1;
  pose(n, 'stand', { k: 110 });
  n.face = 'flat';
  n.gaze = { who: j, keep: true };
  yield secs(0.5);
  say(n, 'natSecret');
  yield cleared(0.9);
  run(outBeat, true);
}
// her hand on a dial on the wall: a turn, a wait, a turn back. not looking at anyone
function* natDial() {
  const n = G.nat;
  pose(n, 'switch', { k: 110 });
  for (let i = 0; ; i++) {
    yield secs(0.7 + (i % 3) * 0.3);
    nudge(n, { hFx: 22 + (i % 2 ? 3 : -2), hFy: -84 + (i % 2 ? -2 : 2) }, { k: 140, z: 0.6 });
    if (i % 4 === 3) {
      n.book = 1;
      nudge(n, { ht: 0.3 }, { k: 60 });
      yield secs(0.9);
      n.book = 0;
      nudge(n, { ht: -0.1 }, { k: 60 });
    }
  }
}
// cleo turns and walks out: the walk is yours, out of the door (a route: hold either way), then left along the hilltop, alone
const HILL_GO = 260; // how far from the door before the power goes
function* outBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  v.f = 1;
  v.face = 'flat';
  v.gaze = { x: OB.door[0] + 30, y: -60, z: OB.z, keep: true };
  pose(v, 'pocket', { k: 90 });
  nudge(v, { ht: 0.14 }, { k: 50 }); // her head a little down
  j.gaze = { who: v, keep: true };
  yield secs(0.7);
  v.gaze = null;
  const dx = (OB.door[0] + OB.door[1]) / 2;
  G.route = mkRoute(
    v,
    [
      [dx - 16, 0, 70],
      [dx - 18, 0, 10],
      [dx - 34, 0, 0]
    ],
    46
  );
  G.lock = false;
  let shut = false;
  yield frames(() => {
    if (!shut && v.z < 40) {
      // out: the wall comes back, and the view eases back to wide
      shut = true;
      tween(S, 'cut', 0, 1.6, 'io');
      G.view = { x0: dx - 274, x1: dx + 256, top: 380 };
      j.gaze = { x: OB.door[0], y: -60, z: OB.z, keep: true };
    }
    return G.route.done;
  });
  G.route = null;
  v.f = -1;
  // left, down the hilltop. nobody follows. she can't go back in
  G.stopX = dx - 30;
  G.xMax = dx;
  G.stopL = OB.crest - 200;
  G.target = null;
  G.hint = null;
  const x0 = dx - 34;
  let still = 0;
  yield frames(dt => {
    G.view = { x0: Math.round(Math.min(v.x, x0) - 240), x1: Math.round(Math.min(v.x, x0) + 290), top: 380 }; // the dome stays in it, behind her
    if (v.moving) still = 0;
    else still += dt;
    if (still > 7 && G.target == null) G.target = x0 - HILL_GO - 20; // nobody is stuck: she goes on by herself
    return v.x <= x0 - HILL_GO;
  });
  run(hillBeat, true);
}
// ---------- the hill ----------
// behind her, small, the dome's slot flares. the street below goes dark house by house, and the observatory with it. "...oops."
// the stars. something on the path: the dog. jess with the torch. the two of them on the grass, and the three small exchanges
const HILL = { cx: 5600, cz: 30, jx: 5770, jz: 36, dx: 5546, dz: 92, view: { x0: 5500, x1: 5890, top: 430 } };
function* hillBeat() {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  G.hill = true;
  G.lock = true;
  G.stopX = null;
  G.target = v.x - 10; // a last step, and she stops
  G.noLook = true;
  // inside, out of sight, jess does what jess does
  Object.assign(j, { x: OBP.jIn[0], z: OBP.jIn[2], f: 1, gaze: null });
  pose(j, 'slouch', { snap: true });
  S.lever = 1;
  yield secs(0.35);
  S.slotFlare = RT;
  S.drumGlow = RT;
  Snd.sfx('fzzt');
  noise(FX.fzzt, OB.x + 40, -236, { z: OB.z, sz: 0.85 });
  yield secs(0.25);
  G.target = null;
  // she turns round to it
  v.f = 1;
  v.face = 'wide';
  v.gaze = { x: OB.x + 30, y: -200, z: OB.z, keep: true };
  // the street below: out house by house, from the far end (the lead's end) back toward jess's
  G.pow = { t0: RT, x0: 4400, v: 4800 / 2.6, off: true };
  // the observatory: its lights blink and go
  side(function* () {
    for (const [lv, t] of [
      [0.2, 0.08],
      [1, 0.1],
      [0.1, 0.07],
      [0.7, 0.12],
      [0, 0]
    ]) {
      S.obsPow = lv;
      if (t) yield secs(t);
    }
  });
  yield secs(1.0);
  // then she looks down at the street, going out
  v.f = -1;
  side(function* () {
    const t0 = RT;
    yield frames(() => {
      const fx = clamp(4400 - (RT - t0) * (4800 / 2.6), -300, 4400);
      v.gaze = { x: G.cam + farX(fx), y: PV.y - 14, keep: true };
      return RT - t0 > 1.8;
    });
  });
  yield secs(2.6);
  v.face = 'flat';
  // far off behind her, small
  yield say(j, 'oops', { edge: 1, small: true, ey: -250 });
  yield secs(1.0);
  // she looks up, and the stars come out: as many again
  v.gaze = { x: v.x - 30, y: -480, keep: true };
  pose(v, 'look', { k: 40, z: 0.8 });
  nudge(v, { ht: -0.42, lean: -0.08 }, { k: 40, z: 0.8 });
  yield secs(0.8);
  tween(S, 'stars', 1, 3.0, 'io');
  v.face = 'soft';
  yield secs(3.6);
  v.face = 'flat';
  pose(v, 'pocket', { k: 60 });
  v.gaze = { x: v.x - 200, y: -60 };
  yield secs(0.8);
  // something on the path, coming up out of the trees. the dog
  yield* darkThing(OB.door[0] - 40);
  G.stopX = G.xMax = null;
  G.stopL = null;
  G.lock = true;
  // jess, out of the door with the torch, at a run
  yield* torchIn({ door: [(OB.door[0] + OB.door[1]) / 2, 0, 56] });
  yield* lieDown(HILL);
}
// ---------- two minutes ----------
// natalie at the door with her head torch on: "it's still on." behind her the hoop's lights, lit on their own, the street still dark.
// up, by way of sitting. in. it's open now: a firefly comes through. the dad, a long way off. jess goes through, then you walk cleo
// through, then natalie with her notebook and her biscuits. the bulbs go out one by one. the dog in the doorway. (part one.)
const HOOPV = { x0: 5810, x1: 6040, top: 220, zin: 1.7 }; // in close on the ring: the hilltop then, and who is on it
function* twoBeat() {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    d = G.dog,
    S = G.S,
    H = OB.hoop,
    dx = (OB.door[0] + OB.door[1]) / 2;
  G.lock = true;
  // the hoop: all its lights on, by themselves. the room otherwise dark
  S.hoopOwn = 1;
  S.hoop = 1;
  S.past = 1;
  S.lever = 0;
  yield secs(1.2);
  // natalie comes to the door
  Object.assign(n, { born: true, x: dx + 10, y: 0, z: 100, f: -1, coat: true, book: 0, bisc: false, bite: false, gl: null, act: null });
  n.torch = { on: 1, len: 120, sp: 0.2 };
  pose(n, 'go', { k: 120 });
  G.view = { x0: HILL.cx - 70, x1: dx + 40, top: 400 };
  yield* walkRoute(n, [[dx, 0, 56]], 46);
  pose(n, 'stand', { k: 110 });
  n.face = 'flat';
  n.gaze = { who: v, keep: true };
  yield secs(0.6);
  v.gaze = { who: n };
  j.gaze = { who: n };
  yield secs(0.7);
  say(n, 'stillOn');
  yield cleared(0.5);
  // up: jess first, by way of sitting. then cleo
  yield* sitUp(j, 0.2, 0.25, -8);
  yield secs(0.3);
  yield* getUp(j, 'slouch', 60);
  j.gaze = { who: n };
  yield* sitUp(v, 0.4, 0.3, -7);
  side(function* () {
    // the dog gets up too, and sits watching them
    yield secs(0.4);
    d.T.lie = 0;
    d.T.sit = 1;
    d.T.up = 0.5;
    d.wag = 0.6;
  });
  yield secs(0.5);
  yield* getUp(v, 'pocket', 45);
  yield secs(0.4);
  // to the door, and in. natalie goes ahead of them, back to the far side of the hoop
  side(function* () {
    n.f = 1;
    pose(n, 'go', { k: 120 });
    yield* walkRoute(
      n,
      [
        [dx + 20, 0, 80],
        [H.x + 86, 0, 104]
      ],
      50
    );
    n.f = -1;
    pose(n, 'stand', { k: 110 });
    n.gaze = { x: H.x, y: H.y, z: H.z, keep: true };
  });
  side(function* () {
    pose(j, 'slouch', { k: 90 });
    yield* walkRoute(
      j,
      [
        [dx - 14, 0, 4],
        [dx - 10, 0, 56],
        [H.x - 92, 0, 104]
      ],
      58
    );
    j.f = 1;
    j.gaze = { x: H.x, y: H.y, z: H.z, keep: true };
  });
  yield secs(0.7);
  pose(v, 'pocket', { k: 90 });
  yield* walkRoute(
    v,
    [
      [dx - 30, 0, 4],
      [dx - 24, 0, 56]
    ],
    52
  );
  G.view = OVIEW.room;
  tween(S, 'cut', 0.92, 2.0, 'io');
  yield* walkRoute(v, [[H.x - 150, 0, 90]], 48);
  v.f = 1;
  v.gaze = { x: H.x, y: H.y, z: H.z, keep: true };
  yield until(() => !j.moving && !n.moving);
  // it's open: sharp, and something comes through from the other side
  S.open = 0;
  S.openT = RT - 3.5; // the first firefly is already on its way
  tween(S, 'open', 1, 1.2, 'io');
  Snd.sfx('hum');
  v.face = 'wide';
  j.face = 'wide';
  nudge(v, { ht: -0.12 }, { k: 50 });
  yield secs(3.4);
  // from a long way off, down the hill
  say(G.dad, 'nine', { edge: -1, small: true, ey: -170 });
  yield cleared(0.5);
  j.face = 'flat';
  j.gaze = { who: v, keep: true };
  yield secs(0.6);
  j.gaze = { x: H.x, y: H.y, z: H.z, keep: true };
  j.face = 'smug';
  say(j, 'twoMin');
  yield cleared(0.2);
  // she steps through. the view in close on the ring
  G.view = HOOPV;
  yield* walkRoute(j, [[H.x - 4, 0, H.z - 10]], 46);
  yield* stepThrough(j, 4);
  yield secs(2.6); // small, on the hilltop then, by the car. she looks back
  v.face = 'flat';
  say(v, 'jessC');
  yield cleared(0.2);
  // the last walk is yours: into the hoop
  G.route = mkRoute(
    v,
    [
      [H.x - 50, 0, H.z - 16],
      [H.x - 4, 0, H.z - 10]
    ],
    40
  );
  G.lock = false;
  yield until(() => G.route.done);
  G.route = null;
  G.lock = true;
  yield* stepThrough(v, 14);
  yield secs(1.6);
  // natalie: her notebook and the biscuits off the bench, and after them
  G.view = OVIEW.room;
  n.f = -1;
  pose(n, 'go', { k: 120 });
  n.gaze = null;
  yield* walkRoute(
    n,
    [
      [H.x + 40, 0, 110],
      [OB.x - 70, 0, 120]
    ],
    60
  );
  pose(n, 'put', { k: 140 });
  yield secs(0.4);
  n.book = 1;
  n.bisc = true;
  Snd.sfx('page');
  pose(n, 'stand', { k: 120 });
  yield secs(0.4);
  n.f = 1;
  pose(n, 'go', { k: 120 });
  side(function* () {
    // the dog, out on the grass, gets up and comes after them
    yield secs(0.8);
    d.T.sit = 0;
    d.T.up = 0;
    yield* dogGo(dx - 4, 44, 70);
    d.f = 1;
    d.T.sit = 1;
    d.T.up = 0.4;
    d.wag = 0.3;
  });
  yield* walkRoute(n, [[H.x - 4, 0, H.z - 10]], 60);
  G.view = HOOPV;
  yield* stepThrough(n, 26);
  yield secs(2.4);
  // the bulbs go out one by one. the ring empty, the room empty
  G.view = { x0: 5840, x1: 6060, top: 262, zin: 1.25 };
  for (let i = 17; i >= 0; i--) {
    S.hoop = i / 18;
    if (i % 2) Snd.sfx('tick');
    yield secs(0.16);
  }
  tween(S, 'past', 0, 0.6, 'in');
  tween(S, 'open', 0, 0.6, 'in');
  yield secs(0.8);
  S.hoopOwn = 0;
  // the dog in the doorway: it sits, and puts its head on one side
  yield until(() => !d.moving);
  yield secs(0.6);
  tween(d, 'cock', 1, 0.35, 'out');
  yield secs(1.4);
  tween(d, 'cock', 0.2, 0.5, 'io');
  yield secs(0.6);
  tween(d, 'cock', 1, 0.3, 'out');
  yield secs(1.8);
  G.endText = T.part1;
  G.endT = RT;
}
// through the hoop: up to it, a crouch, a hop up and into the ring, a flare, and gone from the room. on the other side, small,
// they walk out toward the car and look back (G.S.kids; kx: where they stop, in pastView's units)
function* stepThrough(a, kx) {
  const H = OB.hoop;
  a.f = 1;
  a.gaze = { x: H.x, y: H.y, z: H.z, keep: true };
  nudge(a, { cr: 12, lean: 0.2, ht: 0.1 }, { k: 150, z: 0.6 }); // the wind-up
  yield secs(0.35);
  nudge(a, { cr: -2, lean: -0.05, ht: -0.05 }, { k: 220, z: 0.5 });
  jump(a, 150);
  glide(a, H.x, 0.3, 'out', a.y, H.z + 2);
  Snd.sfx('swish');
  yield secs(0.22);
  G.S.hoopFlare = RT;
  Snd.sfx('whoosh');
  a.born = false;
  a.gl = null;
  a.moving = false;
  a.vx = 0;
  if (a.torch) a.torch.on = 0;
  G.S.kids.push({ id: a.id, t0: RT, x: kx });
}

// for skipTo: 'trees' (just past the end of the pavement, the walk yours), 'obs' (coming up to the observatory, natalie inside),
// 'caught' (under the sill, her work done, just before the sneeze), 'inside' and 'ring' (skipIn)
function skipObs(w) {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  dogDone();
  Object.assign(j, { born: true, inside: false, follow: false, hold: false, gl: null, wet: 1, can: null, y: 0, z: 0, f: 1, p: 1, moving: false });
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  act(j, null);
  Object.assign(S, { door: { a: 1.25 }, sash: 1, toby: true, natSash: 1, qLit: 0, leadGone: true });
  for (const id of ['drum', 'tracks', 'arrow']) openClue(id);
  Object.assign(ARROW, { a: 0, nk: 1, x: ARROW.nx });
  G.clues.arrow.x = ARROW.nx;
  G.quiet2 = true;
  G.toby.born = false;
  Object.assign(n, { born: true, p: 1, y: 0, z: 0, f: 1, pack: true, clipR: null, gl: null, moving: false, torch: { on: 1, len: 120, sp: 0.2 } });
  pose(n, 'go', { snap: true });
  G.wagon = null; // (no wagon in the story as it's told)
  G.noLook = true;
  G.view = null;
  G.target = null;
  if (w === 'trees') {
    // just off the end of the pavement, after her: jess beside, natalie ahead in the trees with her torch. no wagon, no clues
    G.wagon = null;
    for (const id in G.clues) if (G.clues[id].st === 'open') G.clues[id].st = 'hidden';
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
  // natalie in. no wagon up here
  G.wagon = null;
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
  Object.assign(S, { obsDoor: 1, cut: 0.92, faceLit: 0 });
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
