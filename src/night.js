'use strict';
// Memories belong to the walk, even before Jess gets out of the house.
const PUDDLES = [174, 455, 1965, 2130, 2290, 2660, 3180, 3480, 3870, 4050, 4500, 4770, 5080, 5270, 5430];
function newNight() {
  return { active: false, wet: 0, drops: [], jumpAt: -9, echo: 0, idle: 0, lastStep: 0, leaves: [], marks: {}, chapter: 'angels' };
}
function nightStops() {
  return [
    { x: 2310, run: rainBeat },
    { x: 2750, run: videoBeat },
    { x: 3210, run: arcadeBeat },
    { x: 3650, run: pizzaStop },
    { x: 4010, run: poolStop },
    { x: 4930, run: busStop },
    { x: 5640, run: homeStop }
  ];
}
function* line(a, text, face, stance) {
  if (face) a.face = face;
  if (stance) pose(a, stance);
  yield sayText(a, text);
  yield secs(0.27);
}
function* stopTogether(offset = 12) {
  G.lock = true;
  G.target = G.ptr = null;
  G.hint = null;
  G.jess.hold = G.night.retaliate = false;
  G.night.echo = G.night.returning = G.night.relax = 0;
  fresh();
  const v = G.cleo,
    j = G.jess;
  v.f = 1;
  G.view = { at: v.x + offset, close: true };
  yield secs(0.55);
  j.follow = false;
  j.moving = false;
  j.vx = 0;
  j.f = 1;
  if (Math.abs(j.x - v.x + 52) > 3) glide(j, v.x - 52, 0.34, 'io');
  pose(v, 'pocket', { face: 'flat' });
  pose(j, 'slouch', { face: 'smile' });
  v.gaze = null;
  j.gaze = null;
  yield secs(0.45);
}
function walkOn(hint) {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  G.lock = false;
  G.target = G.ptr = G.view = null;
  j.follow = true;
  j.hold = false;
  j.gap = 43;
  j.f = v.f = 1;
  j.gaze = v.gaze = null;
  pose(j, 'slouch', { face: 'smile' });
  pose(v, 'pocket', { face: 'soft' });
  n.idle = 0;
  fresh();
  saveWalk();
  const start = v.x;

  if (!n.cruise || hint) G.hint = { text: hint || 'hold the street to walk', after: RT + 0.6, done: () => Math.abs(v.x - start) > 180 };
}
function hopStreet() {
  const n = G.night,
    v = G.cleo;
  if (G.lock || v.hop || v.hv || RT - n.jumpAt < 0.55) return;
  n.jumpAt = RT;
  jump(v, 219);
  Snd.sfx('swish');
  if (n.active) n.echo = RT + 0.25;
}
function splash(x, big) {
  const n = G.night;
  n.drops.push({ x, t: RT, big });
  Snd.sfx('splash');
  if (big) noise('splash!', x, -34, { sz: 0.92 });
}
function playStreet(x, y) {
  if (G.lock) return false;
  if (petCat(x, y)) return true;
  const n = G.night,
    v = G.cleo;
  if (n.active && !storyBusy() && personAt(x, y) === G.jess && Math.abs(G.jess.x - v.x) < 75) {
    if (!G.jess.hop) {
      jump(G.jess, 210);
      G.jess.face = 'happy';
      Snd.sfx('boing');
      n.relax = RT + 1;
      side(function* () {
        yield secs(0.24);
        if (!G.lock) {
          jump(v, 210);
          v.face = 'happy';
        }
      });
    }
    return true;
  }
  const pool = PUDDLES.find(q => Math.abs(x - q) < 38 && Math.abs(y - 6) < 19);
  if (pool != null) {
    n.aim = pool;
    G.target = pool;
    return true;
  }
  if (Math.abs(x - G.peb.x) < 19 && Math.abs(y) < 20 && x < 718 && !G.peb.h) {
    G.peb.vx = 185;
    G.peb.vy = 120;
    Snd.sfx('tick');
    v.gaze = { x: x + 60, y: 0, until: RT + 1 };
    return true;
  }
  return false;
}
function stepNight(dt) {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  n.drops = n.drops.filter(d => RT - d.t < 0.79);
  stepCat(dt);
  if (n.water) return stepWater();
  if (n.relax && RT > n.relax && !G.lock) {
    v.face = 'soft';
    j.face = 'smile';
    n.relax = 0;
  }
  if (G.lock) {
    n.aim = null;
    return;
  }
  if (n.aim != null) {
    if (G.target != null && G.target !== n.aim) n.aim = null;
    else if (Math.abs(n.aim - v.x) < 17 && !v.hop && !v.hv && RT - n.jumpAt > 0.55) {
      n.aim = null;
      hopStreet();
    }
  }
  if (v.landT && v.landT !== n.lastStep) {
    n.lastStep = v.landT;
    const pool = PUDDLES.find(q => Math.abs(q - v.x) < 36);
    if (pool != null) {
      splash(v.x, true);
      if (n.active) {
        n.wet++;
        n.echo = RT + 0.32;
        j.face = n.wet === 1 ? 'wide' : 'happy';
        v.face = 'grin';
        if (!G.said.length && n.wet <= 3) sayText(j, ['hey!', 'cleo.', 'okay.'][n.wet - 1]);
        n.retaliate = true;
      }
    }
  }
  if (!n.active) return;
  if (n.echo && RT >= n.echo) {
    jump(j, n.retaliate ? 260 : 190);
    if (n.retaliate) {
      j.hold = true;
      j.moving = false;
      glide(j, v.x - v.f * 28, 0.48, 'io');
    }
    n.echo = 0;
    if (n.retaliate) {
      n.returning = RT + 0.12;
      n.retaliate = false;
    }
  }
  if (n.returning && RT > n.returning && j.hop === 0) {
    n.returning = 0;
    splash(j.x, false);
    j.hold = false;
    if (n.wet >= 2) {
      splash(v.x, false);
      kick(v, 0.17);
      v.face = 'wide';
      j.face = 'smug';
    }
    n.relax = RT + 1;
  }

  if (!v.moving) {
    n.idle += dt;
    if (n.idle > 5 && !G.hint && !nearWater() && !n.earbuds) G.hint = { text: 'hold the street to walk  →', done: () => v.moving };
    if (n.idle > 2 && !j.moving && !v.gaze) v.gaze = { who: j, until: RT + 1.5 };
  } else n.idle = 0;
}

// In the margins, let a confident sentence sit there just long enough to object to it.
function* aside(key, seconds) {
  const p = turnTo(key);
  if (!p.cross) {
    G.margin = { p };
    yield untilWithAir(p, seconds);
    G.margin = null;
  }
  return p;
}
function untilWithAir(p, s) {
  const untilTime = RT + s;
  let finish;
  return () => {
    if (p.cross && !finish) finish = RT + 1.85;
    return finish ? RT >= finish : RT >= untilTime && !G.margin?.drag;
  };
}
function* pizzaWalk() {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  G.target = G.ptr = null;
  G.lock = true;
  if (v.x < 1830) {
    G.target = 1830;
    yield until(() => v.x >= 1827);
    G.target = null;
  }

  n.active = true;
  const p = turnTo('flyer');
  p.reply = "i'm keeping this.  - j";
  walkOn('tap a puddle');
}
function* rainBeat() {
  const { cleo: v, jess: j, night: n } = G;
  const p = turnTo('rain');
  p.reply = n.wet ? 'my socks would like a word.  - j' : "i don't remember that.  - j";
  // She waits for you, then doubles back and does it on purpose.
  if (!n.wet) {
    j.hold = true;
    j.moving = false;
    j.vx = 0;
    pose(j, 'tease', { face: 'smug' });
    j.gaze = { who: v };
    yield secs(0.25);
    jump(j, 238);
    glide(j, 2290, 0.46, 'io');
    yield secs(0.47);
    splash(2290, true);
    n.wet++;
    v.face = 'wide';
    kick(v, -0.12);
    v.gaze = { who: j, until: RT + 1.3 };
    j.hold = false;
    j.gaze = null;
    pose(j, 'slouch', { face: 'grin' });
    yield secs(0.32);
    sayText(v, 'that went up my leg.');
    n.relax = RT + 1.8;
  } else {
    sayText(j, 'listen.');
    yield secs(1.25);
    for (let i = 0; i < 3; i++) {
      Snd.sfx('squeak');
      noise('squish', j.x, -11, { sz: 0.72 });
      yield secs(0.44);
    }
    pose(v, 'laugh', { face: 'laugh' });
    yield secs(0.8);
    pose(v, 'pocket', { face: 'soft' });
  }
}
function* videoBeat() {
  const f = lastFigure();
  if (!f) return;
  G.jess.gaze = { x: 2880, y: -96, z: 146, until: RT + 3 };
  yield* line(G.jess, "hey. that's ours.", 'wide', 'wave');
  pose(G.jess, 'slouch', { face: 'grin' });
}
function* arcadeBeat() {
  const j = G.jess;
  fresh();
  sayText(j, 'quick. look normal.');
  yield secs(1.1);
  pose(j, 'proud', { face: 'panic' });
  G.cleo.face = 'dead';
  G.snapAt = RT + 0.18;
  yield secs(0.65);
  pose(j, 'slouch', { face: 'grin' });
  G.cleo.face = 'soft';
}
function* pizzaStop() {
  const { cleo: v, jess: j, night: n } = G;
  yield* stopTogether(0);
  v.gaze = { x: 3690, y: -75, z: 146 };
  yield* line(v, 'oh.', 'wide', 'back');
  yield* line(j, 'is that the guy who lent you his pen?', 'grin', 'tease');
  yield* line(v, 'in october.', 'soft', 'small');
  // His wave hangs for an awkward beat. Pick which telling survives.
  const p = yield* aside('pizza', 5);
  n.confessed = p.cross;
  n.ordered = true;
  if (p.cross) {
    G.view = { at: v.x - 33, close: true };
    pose(v, 'crouch', { face: 'panic' });
    glide(v, j.x - 29, 0.42, 'io');
    yield secs(0.47);
    j.f = -1;
    yield* line(j, 'your feet are sticking out.', 'smug', 'lip');
    G.view = { at: v.x + 80, close: true };
    glide(v, j.x + 54, 0.64, 'io');
    yield secs(0.65);
    j.f = 1;
    yield* line(v, 'i dropped something.', 'worry', 'small');
  } else {
    pose(v, 'wave', { face: 'happy' });
    yield secs(0.4);
    yield* line(v, 'you too!', 'happy', 'wave');
    yield* line(j, 'he said hi.', 'smug', 'lip');
    yield* line(v, 'i heard.', 'dead', 'pocket');
  }
  Snd.sfx('door');
  j.napkin = true;
  v.f = -1;
  v.gaze = { who: j };
  yield* line(j, 'look what he drew.', 'grin', 'keep');
  pose(v, 'offer', { face: 'wide' });
  yield secs(0.38);
  j.napkin = false;
  p.reply = p.cross ? 'she kept the napkin too.  - j' : 'you too!!!   - j';
  walkOn();
  sayText(v, 'give me that.');
}
function nearWater() {
  return G.night.active && !G.lock && G.cleo.x >= 3985 && G.cleo.x < 4490;
}
function poolTap(x, y) {
  if (!nearWater()) return false;
  if (
    (Math.abs(y - (H - SAFE.b - (W < 560 ? 62 : 30))) < 33 && Math.abs(x - W / 2) < 112) ||
    (y > GY - 90 * K && y < GY - 19 * K && !personAt(...toWorld(x, y)))
  ) {
    enterPool();
    return true;
  }
  return false;
}
function enterPool() {
  if (!nearWater()) return;
  const p = turnTo('water'),
    n = G.night;
  p.cross = true;
  p.reply = MEMORIES.water[4];
  n.soaked = true;
  n.water = { notes: [], last: -1 };
  G.lock = true;
  G.target = G.ptr = G.hint = null;
  Music.duck = 0.2;
  Snd.sfx('splash');
  run(function* () {
    yield until(() => !n.water);
    Music.duck = 1;
    walkOn();
    sayText(G.cleo, 'my socks were finally dry.');
  }, true);
}
function* poolStop() {
  turnTo('water');
  sayText(G.jess, 'they never fixed that gate.');
}
function* busStop() {
  const { cleo: v, jess: j, night: n } = G;
  yield* stopTogether(-23);
  tween(G.S, 'rain', 0.91, 2);
  v.f = -1;
  v.gaze = { who: j };
  j.gaze = { who: v };
  yield* line(v, "do you think we'll still do this?", 'soft', 'small');
  yield* line(j, 'what, eat?', 'grin', 'slouch');
  yield* line(v, "when we're thirty.", 'soft');
  const p = turnTo('bus');
  n.earbuds = RT;
  yield until(() => cord(p) || n.passBuds);
  n.earbuds = null;
  n.passBuds = false;
  yield secs(0.5);
  glide(j, v.x - 37, 0.78, 'io');
  yield secs(0.8);
  yield* line(j, cord(p) ? "we'll need a longer cord." : "i'll come get you.", 'soft', 'slouch');
  if (!cord(p)) yield* line(v, "you'll still be upstairs.", 'smile', 'laugh');
  p.reply = p.reply || MEMORIES.bus[3];
  tween(G.S, 'rain', 0, 6);
  walkOn();
}
function* homeStop() {
  const { cleo: v, jess: j, night: n } = G;
  yield* stopTogether(-24);
  pose(v, 'look', { face: 'soft' });
  pose(j, 'slouch', { face: 'smile' });
  v.gaze = { x: v.x + 65, y: -214 };
  j.gaze = { x: j.x - 61, y: -182 };
  yield secs(0.5);
  const p = turnTo('home');
  p.cat = n.cat;
  n.lookout = RT;
  G.played = null;
  p.ten = !!n.leaves.find(page => page.key === 'curfew')?.cross;
  if (p.ten) {
    yield* line(v, 'it’s sixteen past nine.', 'worry', 'look');
    yield* line(j, 'he said ten.', 'soft', 'slouch');
    yield* line(v, 'YOU said ten.', 'flat', 'back');
    yield* line(j, 'he said that’s fine.', 'grin', 'tease');
  } else {
    yield* line(j, 'can you see my house?', 'soft', 'wow');
    yield* line(v, "your dad's still in the garage.", 'smile', 'look');
  }
  pose(j, 'slouch', { face: 'smile' });
  n.stay = true;
  yield until(() => !n.stay);
  n.lookout = null;
  v.f = -1;
  v.gaze = { who: j };
  j.gaze = { who: v };
  yield* line(j, 'give me the pen.', 'soft', 'keep');
  yield* line(v, n.confessed ? 'it’s not mine.' : 'why?', 'soft', 'small');
  yield* line(j, 'last line.', 'smile', 'tease');
  pose(v, 'offer', { face: 'smile' });
  yield secs(0.7);

  p.portraits = Object.fromEntries(Object.entries(n.marks).map(([id, m]) => [id, structuredClone(m.lines)]));
  p.skyline = true;
  p.echo = n.listening
    ? 'p.s. i knew all the words.'
    : n.soaked
      ? 'p.s. your socks are on the radiator.'
      : n.cat
        ? 'p.s. the cat is on my pillow.'
        : n.marks.jess?.lines.length
          ? 'p.s. draw me like that again.'
          : 'p.s. tomorrow. same time.';
  // Prints from the overlook go just before Jess's last line.
  n.leaves.splice(n.leaves.indexOf(p), 1);
  n.leaves.push(p);
  n.finished = true;
  clearWalk();
  openBook();
  answerInk(MEMORIES.home[3]);
  keepPage();
}
