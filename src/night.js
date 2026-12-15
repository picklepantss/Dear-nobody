'use strict';
// The girls have the flyer. Everything between here and the counter is optional.
const PUDDLES = [174, 455, 1965, 2130, 2290, 3180, 3480, 3870, 4050, 4500, 4770, 5080, 5270, 5430];
const QUARTERS = [2050, 2220, 3120, 3420];
const BUMPS = [2580, 2750, 2910, 3020];
function newNight() {
  return {
    active: false,
    wet: 0,
    drops: [],
    change: [],
    cartX: 2440,
    cleared: 0,
    hits: 0,
    photos: [],
    strokes: [],
    stickers: [],
    jumpAt: -9,
    echo: 0,
    idle: 0,
    lastStep: 0
  };
}
function nightStops() {
  return [
    { x: 2380, run: cartStop },
    { x: 3280, run: photoStop },
    { x: 3650, run: pizzaStop },
    { x: 4210, run: poolStop },
    { x: 4930, run: busStop },
    { x: 5500, run: homeStop }
  ];
}
function* line(a, text, face, stance) {
  if (face) a.face = face;
  if (stance) pose(a, stance);
  yield sayText(a, text);
  yield secs(0.27);
}
function* choose(question, options) {
  const prompt = { question, options, answer: null };
  G.night.prompt = prompt;
  yield until(() => prompt.answer != null);
  G.night.prompt = null;
  return prompt.answer;
}
function answer(i) {
  const p = G.night.prompt;
  if (!p || p.answer != null || !p.options[i]) return;
  p.answer = i;
  Snd.sfx('tick');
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
  if (n.rode && !n.cartNote && v.x > 3070 && v.x < 3280) {
    n.cartNote = true;
    pencil(n.hits ? 'i can still hear the wheel.' : 'all four. we cleared all four.');
  }
  if (n.order && v.x < 4000) {
    pencil(
      ['he waved first. i checked.', 'i hid behind jess. she moved.', 'never letting her order again.'][['wave', 'duck', 'jess'].indexOf(n.order)]
    );
  }
  if (n.future == null && v.x > 4200 && n.swam) pencil(n.song ? 'we made up a song.' : 'the water was still warm.');
  G.hint = { text: hint || 'walk on  →', after: RT + 0.4, done: () => Math.abs(v.x - start) > 75 };
}
function* pizzaWalk() {
  const n = G.night;
  G.target = G.ptr = null;
  G.lock = true;
  if (G.cleo.x < 1830) {
    G.target = 1830;
    yield until(() => G.cleo.x >= 1827);
    G.target = null;
  }
  fresh();
  n.active = true;
  G.jess.gaze = null;
  G.cleo.gaze = null;
  yield* line(G.jess, "we've got four bucks, right?", 'smile', 'talk');
  yield* line(G.cleo, 'three seventy-five.', 'flat', 'small');
  yield secs(0.48);
  yield* line(G.jess, 'check the gutter.', 'grin', 'poke');
  walkOn('tap puddles + shiny quarters');
  n.tip = RT;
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
  if (n.active && !n.order) {
    const coin = QUARTERS.find(q => !n.change.includes(q) && Math.abs(x - q) < 21 && Math.abs(y - 20) < 26);
    if (coin != null) {
      n.change.push(coin);
      saveWalk();
      Snd.sfx('coin');
      noise('+25¢', coin, -17);
      v.gaze = { x: coin, y: 12, until: RT + 0.8 };
      if (n.change.length === 1 && !storyBusy()) sayText(G.jess, "that's four!");
      return true;
    }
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
  if (n.ride) return stepCart(dt);
  if (n.booth) return stepBooth(dt);
  if (n.pool) return stepPool();
  if (n.race) return stepRace(dt);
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
  if (v.x > 1980 && v.x < 2320 && !G.hint && !n.change.length) G.hint = { text: 'a quarter by the curb!', done: () => n.change.length || v.x > 2320 };
}
function* cartStop() {
  const n = G.night,
    v = G.cleo,
    j = G.jess;
  yield* stopTogether(22);
  j.gaze = { x: 2440, y: -40 };
  yield* line(j, 'get on the back.', 'grin', 'tease');
  const go = yield* choose('the parking lot slopes a little.', ['ride it', 'walk around']);
  if (go === 0) {
    n.rode = true;
    jump(j, 315);
    glide(j, 2440, 0.66, 'io');
    pose(j, 'burst', { face: 'happy' });
    yield secs(0.45);
    glide(v, 2393, 0.36, 'io');
    yield secs(0.37);
    n.riding = true;
    G.view = null;
    j.gaze = null;
    pose(v, 'offer', { face: 'worry' });
    pose(j, 'proud', { face: 'grin' });
    n.ride = { speed: 30, next: 0, t: RT, height: 0, results: [] };
    yield until(() => !n.ride);
    pose(j, 'skid', { face: 'wide' });
    v.face = 'wide';
    Snd.sfx('squeak');
    yield secs(0.4);
    n.riding = false;
    jump(j, 285);
    glide(j, n.cartX + 47, 0.57, 'io');
    glide(v, n.cartX + 86, 1.15, 'io');
    yield secs(1.25);
    yield* line(j, n.hits ? 'my teeth are still moving.' : 'again.', 'laugh', 'lip');
    if (!n.hits) yield* line(v, 'you push.', 'smug', 'laugh');
  }
  walkOn();
}
function cartJump() {
  const r = G.night.ride;
  if (!r || r.air || r.speed < 40) return;
  r.air = RT;
  Snd.sfx('swish');
}
function stepCart(dt) {
  const n = G.night,
    r = n.ride,
    j = G.jess,
    v = G.cleo;
  r.speed = Math.min(116, r.speed + dt * 58, Math.max(24, (3070 - n.cartX) * 2));
  n.cartX = Math.min(3070, n.cartX + r.speed * dt);
  v.x = n.cartX - 47;
  j.x = n.cartX;
  const t = r.air ? RT - r.air : 0;
  if (!r.air) {
    // Cleo runs the cart up to speed, then rides the rear axle.
    v.moving = r.speed < 80;
    v.vx = v.moving ? r.speed : 0;
  }
  r.height = Math.max(0, 250 * t - 420 * t * t);
  if (t > 0.6) r.air = 0;
  j.y = -r.height;
  v.y = -r.height - clamp((r.speed - 70) * 0.25, 0, 9);
  j.tilt = 0.04 * Math.sin(RT * 22) + (r.hit ? -0.23 * clamp(1 - (RT - r.hit) * 3, 0, 1) : 0);
  if (n.cartX >= BUMPS[r.next]) {
    r.next++;
    if (r.height > 6) {
      r.results[r.next - 1] = true;
      n.cleared++;
      Snd.sfx('tick');
      noise('whee!', j.x, -122);
      v.face = 'grin';
      j.face = 'happy';
    } else {
      n.hits++;
      r.hit = RT;
      kick(v, -0.18);
      kick(j, 0.25);
      r.speed *= 0.67;
      noise('ka-klunk', j.x, -120);
      Snd.sfx('clunk');
      v.face = 'panic';
      j.face = 'wide';
      splash(j.x, false);
    }
  }
  if (n.cartX >= 3070 && !r.air) {
    n.ride = null;
    j.tilt = v.y = j.y = v.vx = 0;
    v.moving = false;
  }
}
function* photoStop() {
  yield* stopTogether(23);
  yield* line(G.jess, 'can we do one nice one?', 'smile', 'talk');
  const pick = yield* choose('four pictures for free', ['pull the curtain', 'keep walking']);
  if (pick === 0) {
    do {
      startBooth();
      yield until(() => !G.night.booth);
      G.night.review = G.night.photos.map(loadPrint);
    } while ((yield* choose('still warm.', ['tape them in', 'try again'])) === 1);
    G.night.review = null;
    openBook();
    yield until(() => !book.open);
  }
  walkOn('pizza, straight ahead  →');
}
function* pizzaStop() {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  yield* stopTogether(17);
  v.gaze = { x: 3730, y: -96 };
  yield* line(v, 'oh.', 'wide', 'back');
  yield* line(j, 'is that the guy from band?', 'grin', 'tease');
  yield* line(v, 'he sits next to me.', 'worry', 'small');
  j.face = 'smug';
  pose(j, 'lip');
  const how = yield* choose('he waved.', ['wave back', 'duck', 'send jess']);
  n.order = ['wave', 'duck', 'jess'][how];
  if (how === 0) {
    pose(v, 'wave', { face: 'smile' });
    yield secs(0.85);
    yield* line(v, 'see you monday!', 'happy', 'wave');
    yield* line(j, "it's friday. we still need to order.", 'smug', 'lip');
  } else if (how === 1) {
    pose(v, 'crouch', { face: 'panic' });
    yield secs(0.85);
    pose(j, 'poke', { face: 'skept' });
    yield* line(j, 'he can see you.', 'smile');
    yield* line(v, 'i know.', 'dead');
  } else {
    yield* line(j, 'hi! cleo wants to know if you...', 'happy', 'wave');
    yield* line(v, 'HAVE TWO SLICES.', 'panic', 'cup');
  }
  if (how !== 2) yield* line(v, 'two slices, please.', 'soft', 'small');
  if (!n.change.length) {
    yield* line(v, "we're a quarter short.", 'worry', 'small');
    pose(j, 'tug', { face: 'effort' });
    yield secs(1.2);
    Snd.sfx('coin');
    noise('25¢', j.x, -44);
    yield* line(j, 'other shoe.', 'smug', 'proud');
    n.shoe = true;
  }
  Snd.sfx('door');
  n.pizza = true;
  pose(v, 'offer', { face: 'soft' });
  yield secs(0.68);
  j.napkin = true;
  yield* line(j, 'he drew a heart on your napkin.', 'grin', 'keep');
  v.f = -1;
  v.gaze = { who: j };
  yield* line(v, 'give me that.', 'smile', 'offer');
  j.napkin = false;

  pose(v, 'pocket');
  pose(j, 'slouch');
  yield secs(0.6);
  yield* line(j, 'i taped this off the radio.', 'soft', 'keep');
  const track = yield* choose('one earbud each', ['side A', 'side B', 'just rain']);
  if (track < 2) {
    n.track = track + 1;
    setTape(n.track);
    walkOn('tap the tape to flip it  →');
  } else walkOn('the long way home  →');
}
function* busStop() {
  const v = G.cleo,
    j = G.jess,
    n = G.night;
  setTape(0);
  yield* stopTogether(-16);
  tween(G.S, 'rain', 0.94, 2);
  v.f = -1;
  v.gaze = { who: j };
  j.gaze = { who: v };
  if (n.change.length > 1) {
    n.treat = true;
    j.soda = true;
    pose(j, 'keep');
    Snd.sfx('splash');
    yield* line(j, 'got us a soda with the change.', 'soft');
  }
  yield secs(1.35);
  yield* line(j, "do you think we'll still hang out when we're thirty?", 'soft', 'slouch');
  const how = yield* choose("when we're thirty...", ['every friday', 'next door', 'stay quiet']);
  n.future = how;
  if (how === 0) {
    yield* line(v, 'fridays. after work.', 'soft');
    yield* line(j, 'okay.', 'smile');
  } else if (how === 1) {
    yield* line(v, "i'm getting the house next to yours.", 'smile');
    yield* line(j, "we'll take the fence out.", 'happy');
  } else {
    glide(j, v.x - 26, 0.74, 'io');
    pose(j, 'bump', { face: 'soft' });
    yield secs(1.3);
    pose(v, 'laugh', { face: 'happy' });
  }
  yield secs(1.3);
  j.soda = false;
  tween(G.S, 'rain', 0.28, 4);
  yield* line(v, 'what time is it?', 'wide', 'peeled');
  yield secs(0.65);
  yield* line(j, 'run.', 'panic', 'burst');
  walkOn();
  G.hint = null;
  G.lock = true;
  j.follow = false;
  n.race = { start: 0, boost: 0, last: -9 };
  G.view = { at: v.x };
}
function* homeStop() {
  const n = G.night,
    v = G.cleo,
    j = G.jess;
  n.race = null;
  j.follow = true;
  tween(j, 'z', 0, 0.6);
  j.moving = false;
  j.vx = 0;
  yield* stopTogether();
  v.f = -1;
  yield* line(j, n.won ? 'i let you win.' : 'beat you.', 'grin', 'tease');
  yield* line(j, n.future === 0 ? 'next friday?' : 'tomorrow?', 'smile', 'wave');
  yield* line(v, 'tomorrow.', 'smile', 'wave');
  j.f = -1;
  pose(j, 'slouch');
  G.view = { at: v.x - 47 };
  yield* walkTo(j, j.x - 118, 0, 1.62);
  pose(v, 'small', { face: 'soft' });
  yield secs(1.1);
  j.f = 1;
  yield* line(j, 'cleo!', 'yell', 'yell');
  glide(j, v.x - 64, 0.91, 'io');
  j.moving = true;
  j.vx = 130;
  yield secs(0.95);
  j.moving = false;
  j.vx = 0;
  pose(j, 'keep', { face: 'smile' });
  j.slice = true;
  yield* line(j, 'your half.', 'smile');
  pose(v, 'offer', { face: 'happy' });
  yield secs(0.9);
  if (n.cat) yield* line(j, "we're not telling my dad about the cat.", 'smile');
  n.finished = true;
  clearWalk();
  openBook();
}
