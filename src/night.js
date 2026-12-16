'use strict';
// Memories belong to the walk, even before Jess gets out of the house.
const PUDDLES = [174, 455, 1965, 2130, 2290, 2660, 3180, 3480, 3870, 4050, 4500, 4770, 5080, 5270, 5430];
function newNight() {
  return { active: false, wet: 0, drops: [], jumpAt: -9, echo: 0, idle: 0, lastStep: 0, leaves: [], marks: {}, chapter: 'angels' };
}
function nightStops() {
  return [
    { x: 2310, run: rainBeat },
    { x: 3280, run: arcadeBeat },
    { x: 3650, run: pizzaStop },
    { x: 4210, run: poolStop },
    { x: 4930, run: busStop },
    { x: 5480, run: homeStop }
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
  G.view = { at: v.x + offset };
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

  G.hint = { text: hint || 'hold to walk  →', after: RT + 1.1, done: () => Math.abs(v.x - start) > 60 };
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
  if (n.relax && RT > n.relax) {
    j.face = 'smile';
    v.face = 'soft';
    n.relax = 0;
  }
  if (!v.moving) {
    n.idle += dt;
    if (n.idle > 5 && !G.hint) G.hint = { text: 'hold the street to walk  →', done: () => v.moving };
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
  yield* stopTogether();
  const p = yield* aside('flyer', 4.5);
  j.flyer = true;
  yield* line(j, p.cross ? 'you had cheese on your forehead.' : 'which part did you save me from?', 'smug', 'keep');
  j.flyer = false;
  yield* line(v, p.cross ? 'it was ink.' : 'hunger.', 'flat', 'pocket');
  walkOn('hold to walk   ·   diary to interrupt');
}
function* rainBeat() {
  const j = G.jess,
    v = G.cleo;
  yield* stopTogether();
  const p = yield* aside('rain', 4);
  if (p.cross) {
    v.f = -1;
    pose(v, 'laugh', { face: 'grin' });
    jump(v, 205);
    yield secs(0.44);
    splash(v.x, true);
    G.night.wet++;
    yield* line(j, 'my sock just made a noise.', 'wide', 'back');
  } else {
    jump(j, 215);
    yield secs(0.44);
    splash(j.x, true);
    G.night.wet++;
    v.face = 'wide';
    kick(v, -0.18);
    yield* line(j, 'now i did.', 'grin', 'proud');
  }
  walkOn();
}
function* arcadeBeat() {
  const p = turnTo('booth');
  fresh();
  pencil('one normal picture. please.');
  G.hint = { text: 'open the diary to draw on it', done: () => G.cleo.x > 3500 };
  Snd.sfx('shutter');
  pose(G.jess, 'proud', { face: 'panic' });
  yield secs(1.15);
  pose(G.jess, 'slouch', { face: p.strokes.length ? 'laugh' : 'grin' });
}
function* pizzaStop() {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  yield* stopTogether(17);
  v.gaze = { x: 3700, y: -88 };
  yield* line(v, 'oh.', 'wide', 'back');
  yield* line(j, 'is that the guy who lent you his pen?', 'grin', 'tease');
  yield* line(v, 'in october.', 'soft', 'small');
  yield* line(j, 'you still have it.', 'smug', 'lip');
  const p = yield* turnLeaf('pizza', true);
  n.confessed = p.cross;
  n.ordered = true;
  if (p.cross) {
    pose(v, 'crouch', { face: 'panic' });
    glide(v, j.x - 33, 0.45, 'io');
    yield secs(0.46);
    j.f = -1;
    yield* line(j, 'i can still see both your feet.', 'smug', 'slouch');
    glide(v, j.x + 54, 0.64, 'io');
    yield secs(0.7);
    j.f = 1;
    yield* line(v, 'i dropped something.', 'worry', 'small');
    yield* line(j, 'his pen?', 'grin', 'wave');
  } else {
    pose(v, 'wave', { face: 'happy' });
    yield secs(0.66);
    yield* line(v, 'you too!', 'happy', 'wave');
    yield* line(j, 'he said hi.', 'smug', 'lip');
    yield* line(v, 'i heard.', 'dead', 'pocket');
  }
  Snd.sfx('door');
  j.napkin = true;
  yield* line(j, 'he drew a heart on the napkin.', 'grin', 'keep');
  v.f = -1;
  v.gaze = { who: j };
  yield* line(v, 'give me that.', 'happy', 'offer');
  j.napkin = false;
  if (!p.reply) p.reply = p.cross ? 'she kept the pen AND the napkin.  - j' : 'you too!!!   - j';
  walkOn();
}
function* poolStop() {
  const n = G.night,
    j = G.jess;
  yield* stopTogether();
  yield* line(j, 'they never fixed that gate.', 'smile', 'tease');
  const p = yield* aside('water', 6);
  if (p.cross) {
    n.soaked = true;
    n.water = { notes: [], last: -1 };
    Music.duck = 0.2;
    yield until(() => !n.water);
    Music.duck = 1;
    yield* line(G.cleo, 'my socks were finally dry.', 'smile', 'laugh');
  } else {
    yield* line(j, "i'm counting this as swimming.", 'smile', 'slouch');
  }
  walkOn();
}
function* busStop() {
  const n = G.night,
    v = G.cleo,
    j = G.jess;
  yield* stopTogether(-16);
  tween(G.S, 'rain', 0.9, 2);
  v.f = -1;
  v.gaze = { who: j };
  j.gaze = { who: v };
  yield* line(v, "do you think we'll still do this?", 'soft', 'small');
  yield* line(j, 'what, eat?', 'grin', 'slouch');
  yield* line(v, 'when we’re thirty.', 'soft');
  const p = yield* turnLeaf('bus', true);
  if (cord(p)) {
    yield* line(j, 'you come in too early.', 'grin', 'tease');
    yield* line(v, "you said you didn't know it.", 'smug', 'laugh');
  }
  yield secs(1.1);
  glide(j, v.x - 34, 0.74, 'io');
  yield secs(0.8);
  yield* line(j, cord(p) ? "we'll need a longer cord." : "i'll come get you.", 'soft', 'slouch');
  if (!cord(p)) yield* line(v, "you'll still be upstairs.", 'smile', 'laugh');
  p.reply = p.reply || MEMORIES.bus[3];
  tween(G.S, 'rain', 0.35, 4);
  walkOn();
}
function* homeStop() {
  const n = G.night,
    j = G.jess,
    v = G.cleo;
  yield* stopTogether();
  v.f = -1;
  yield* line(j, 'can i have the pen?', 'soft', 'keep');
  yield* line(v, n.confessed ? 'it’s not mine.' : 'why?', 'soft', 'small');
  yield* line(j, 'last line.', 'smile', 'offer');
  pose(v, 'offer', { face: 'smile' });
  yield secs(0.7);
  j.f = -1;
  yield* walkTo(j, j.x - 54, 0, 1.35);
  j.f = 1;
  yield* line(j, n.cat ? "don't let him follow me upstairs." : 'wait. one more thing.', 'smile', 'wave');
  if (!n.cat) {
    glide(j, v.x - 45, 0.75, 'io');
    yield secs(0.8);
    j.slice = true;
    yield* line(j, 'your half.', 'happy', 'keep');
  }
  const p = turnTo('home');
  p.cat = n.cat;
  // Jess kept the very first drawing. A copy, so you can change this one separately.
  const first = n.leaves.find(a => a.key === 'angels');
  if (first) {
    p.strokes = structuredClone(first.strokes.filter(s => s.who != null));
    p.retort = structuredClone(first.retort);
    p.returnTo = first.returnTo;
  }
  p.echo = n.listening
    ? 'p.s. i knew all the words.'
    : n.soaked
      ? 'p.s. your socks are on the radiator.'
      : n.cat
        ? 'p.s. the cat is on my pillow.'
        : n.marks.jess?.lines.length
          ? 'p.s. draw me like that again.'
          : 'p.s. tomorrow. same time.';
  n.finished = true;
  clearWalk();
  openBook();
  answerInk(MEMORIES.home[3]);
  keepPage();
}
