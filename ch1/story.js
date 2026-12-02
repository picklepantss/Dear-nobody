'use strict';
// chapter one: smoke. every scene, every line, every choice, in order.
// a beat is a generator: it yields a wait (a line being said, a walk, a choice) and picks up when the wait is over.

// ---------- little tools ----------
const TW = [];
function tween(obj, key, to, dur, fn) { const tw = { obj, key, from: obj[key] || 0, to, t0: RT, dur, fn: fn || ease }; TW.push(tw); return { done: () => RT - tw.t0 >= dur }; }
function stepTweens() { for (let i = TW.length - 1; i >= 0; i--) { const t = TW[i], k = clamp((RT - t.t0) / t.dur, 0, 1); t.obj[t.key] = lerp(t.from, t.to, t.fn(k)); if (k >= 1) TW.splice(i, 1); } }
function tod(name, music, amb) { G.tod = name; if (music) Score.play(music); if (amb) Amb.set(amb); }
function placeVi(x, f) { const v = G.vi; v.x = x; v.f = f || 1; v.tx = null; v.pose = null; v.face = 'flat'; G.target = null; G.camSnap = true; }
function show(a, x, o) { a.on = true; if (x != null) a.x = x; a.tx = null; a.follow = null; a.runV = 0; Object.assign(a, o || {}); return a; }
function hide(...as) { for (const a of as) { a.on = false; a.follow = null; a.tx = null; } }
function turnTo(a, b) { a.f = b.x >= a.x ? 1 : -1; }
function faceEach(a, b) { turnTo(a, b); turnTo(b, a); }
function* lines(list) { for (const l of list) { if (typeof l === 'string') yield think(l); else if (l[0] === 'wait') yield secs(l[1]); else yield say(l[0], l[1], l[2]); } }
const ACT_NAMES = { morning: 'the morning after', main: 'main street', town: 'the town', ruins: 'the boathouse', june: 'june', night: 'that night', room: 'my room' };
function clearScene() { G.museQ = []; G.said = []; G.caps = []; G.choice = null; G.hint = null; G.spots = []; G.triggers = []; G.tick = null; G.props = []; G.onHold = null; G.onRelease = null; G.camLock = null; G.zoomT = 1; G.stopX = null; G.stopL = null; G.car = null; TW.length = 0; for (const a of ALL()) { a.tx = null; a.follow = null; a.runV = 0; a.gaze = null; a.noLook = false; a.lockF = false; } }
function startAct(name) { BEAT = null; WAIT = null; BEATQ.length = 0; clearScene(); if (name !== 'cold' && name !== 'end') save(name); (ACTS[name] || ACTS.cold)(); }
function pebble(x0, y0, x1, y1, dur, hit) { const t0 = RT; G.props.push({ draw() { const k = clamp((RT - t0) / dur, 0, 1); if (k >= 1) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 50; Pen.dot(x, y, 2.2, COL.chalk); } }); setTimeout(() => hit && hit(), dur * 1000); return secs(dur); }

// ======================================================================
// 0. the night before. her room.
// ======================================================================
const ACTS = {};
ACTS.cold = function () {
  G.place = 'room'; tod('night', 'night', 'room'); G.S.fire = 1; G.S.deskLamp = 0; G.fade = 1; G.fadeT = 1;
  placeVi(28, 1); G.vi.face = 'shut'; G.zoomT = G.zoom = 1;
  run(function* () {
    lock(); yield secs(.6); yield fadeTo(0, .5);
    yield think('dear nobody.', { hold: 1.4 });
    G.vi.face = 'flat'; G.vi.gaze = { x: 60, y: -150 };
    yield think('i woke up standing at my window.');
    yield think("i don't remember getting up. my feet are cold.");
    yield secs(.4);
    G.spots = [{ id: 'window', x: 36, y: -128, rx: 50, ry: 46, stand: 28, face: 1, inline: true }];
    hint('touch the window', () => G.seenSpot && G.seenSpot.window);
    unlock(); G.lock = false;
    yield until(() => G.seenSpot && G.seenSpot.window); lock();
    G.vi.pose = 'reach'; G.vi.gaze = { x: 70, y: -120 };
    yield think('out on the lake, the old boathouse is on fire.', { hold: 2 });
    Snd.sfx('siren'); G.vi.pose = null;
    yield think('the sirens start at 12:31. i know because i looked at my clock.');
    yield think("that's the kind of person i am.");
    yield secs(.6);
    G.spots = [{ id: 'desk', x: -62, y: -60, rx: 50, ry: 40, stand: -36, face: -1, inline: true }];
    hint('touch the desk', () => G.seenSpot && G.seenSpot.desk); unlock();
    yield until(() => G.seenSpot && G.seenSpot.desk); lock();
    G.S.deskLamp = 1; Snd.sfx('tick'); G.vi.f = -1; G.vi.pose = 'sketch'; G.vi.gaze = { x: -80, y: -60 };
    yield think('i should be scared. i draw it instead.');
    yield secs(1.6); G.sketches.push('the boathouse on fire, 12:31 am'); G.bookNew = RT;
    G.vi.pose = null; G.vi.f = 1; G.vi.gaze = { x: 60, y: -150 };
    yield think('i hold my breath when things get too loud. i always have.');
    yield think("i count. it's a thing.");
    G.vi.pose = 'hold'; G.vi.face = 'puff'; Snd.sfx('inhale');
    for (const n of ['one.', 'two.', 'three.', 'four.', 'five.', 'six.']) { yield think(n, { hold: .25 }); }
    G.vi.shake = 1.2; yield think('seven.', { hold: .1 });
    // for one second the world goes to pencil. and something stands at the window. then it doesn't
    G.flick = RT; Snd.sfx('beat', 1); G.props.push({ draw() { const k = RT - G.flick; if (k > .5) return; const a = Object.assign(mkActor('vi', 30), { kind: 'vi', on: true, f: 1, col: PALE, clipCol: PALE }); const c = Pen.c; c.save(); c.globalCompositeOperation = 'lighter'; Pen.tint = PALE; Pen.noFill = true; Pen.A = Math.sin(k / .5 * Math.PI) * .5; drawVi(a); Pen.tint = null; Pen.noFill = false; Pen.A = 1; c.restore(); } });
    yield secs(.5); G.vi.shake = 0; G.vi.pose = 'gasp'; G.vi.face = 'gasp'; Snd.sfx('gasp');
    yield secs(1); G.vi.pose = null; G.vi.face = 'wide';
    yield think('...weird.', { hold: 1.4 });
    G.vi.face = 'flat';
    yield think("i went back to bed. i didn't sleep.");
    yield fadeTo(1, .6); yield secs(.6);
    Score.play('none');
    yield card('dear nobody', 'chapter one: smoke', 3.2); yield secs(.5);
    startAct('morning');
  }());
};

// ======================================================================
// 1. the morning after. mum, the mayor, maple row.
// ======================================================================
ACTS.morning = function () {
  G.place = 'town'; tod('morning', 'morning', 'birds'); G.S.smoke = .8; G.fade = 1; G.fadeT = 1; G.power = false;
  placeVi(-150, 1); G.vi.pose = null; revealAll(-330, 60);
  show(G.mum, -96, { f: -1, pose: null, face: 'soft' });
  show(G.mayor, 260, { f: -1, pose: 'sit' });
  townie('gossipA', X.gossip - 26, { h: 104, wd: 11, hat: 2, prop: 'bag' }, { f: 1, face: 'smug' });
  townie('gossipB', X.gossip + 14, { h: 118, wd: 12, hat: 4, prop: 'paper', beard: 1, round: 2 }, { f: -1, face: 'flat' });
  townie('sprink', X.sprinkler + 20, { h: 122, wd: 14, hat: 1, round: 4, brow: 1 }, { f: -1, face: 'smile' });
  G.props.push({ draw() { if (NAMED.viHouse.r < .5) return; } });
  G.props.push({ draw() { // the sprinkler on the neighbours' lawn
    const x = X.sprinkler - 30; if (Math.abs(x - G.vi.x) > 400) return; const sw = Math.sin(RT * .9) * .9; for (let i = 0; i < 12; i++) { const k = ((RT * .7 + i / 12) % 1), ang = -Math.PI / 2 + sw + (i % 3 - 1) * .15, d = k * 70; Pen.dot(x + Math.cos(ang) * d, -2 + Math.sin(ang) * d * .9 + k * k * 60, 1.2, COL.blue, (1 - k) * .8); } } });
  run(function* () {
    lock(); yield card('the morning after', '8:12 am', 2.4); yield fadeTo(0, .7);
    G.vi.f = 1; faceEach(G.mum, G.vi); G.mum.f = 1; G.vi.f = -1;
    yield say(G.mum, "you're up early.");
    yield say(G.vi, "couldn't sleep.", { small: 1 });
    yield say(G.mum, 'nobody could. half the town was down at the lake till three.');
    G.mum.face = 'worry';
    yield say(G.mum, "vi... they're saying tater was there. last night.");
    G.vi.face = 'annoyed'; yield think('and there it is.');
    yield say(G.mum, 'just... be careful today. okay?');
    const k = yield choose(["she didn't do it.", 'okay, mum.']);
    G.flags.mum = k ? 'okay' : 'defend';
    if (!k) { G.vi.face = 'flat'; yield say(G.vi, "she didn't do it."); G.mum.face = 'soft'; yield say(G.mum, "i hope you're right, love."); yield think("i didn't know if i was right. i said it anyway."); }
    else { G.vi.face = 'flat'; yield say(G.vi, 'okay, mum.', { small: 1 }); G.mum.face = 'smile'; yield say(G.mum, 'thank you.'); G.vi.face = 'sad'; yield think("she looked so relieved. i felt like i'd stepped on something."); }
    G.vi.face = 'flat';
    yield say(G.mum, 'and eat something!');
    // the apple. vi does not catch the apple
    G.mum.pose = 'throw'; G.mum.k = 0; yield tween(G.mum, 'k', 1, .25); Snd.sfx('swish');
    const ax0 = G.mum.x + 20, t0 = RT, landX = G.vi.x + 70; let ax = ax0, ay = -100, rolling = false, rx = landX;
    G.props.push({ id: 'apple', draw() { const k2 = clamp((RT - t0) / .8, 0, 1); if (k2 < 1) { ax = lerp(ax0, landX, k2); ay = lerp(-100, -4, k2) - Math.sin(k2 * Math.PI) * 60; } else { if (!rolling) { rolling = true; Snd.sfx('thump', .4); } rx = Math.min(G.mayor.x - 22, rx + 60 / 60); ax = rx; ay = -4; } if (G.S.appleGone) return; Pen.shape(Pen.oval(ax, ay, 4.5, 4.5, 8, 71), { w: 1.8, col: C.mum, seed: 72, j: .2 }); Pen.line([ax, ay - 4, ax + 1, ay - 7], { w: 1.2, seed: 73 }); } });
    G.vi.pose = 'reach'; yield secs(.5); G.vi.face = 'wide'; yield secs(.4); G.vi.pose = null; G.mum.pose = null;
    yield think("i didn't catch it. i never catch it.");
    G.vi.f = 1; G.mayor.pose = null; G.mayor.wag = 1;
    yield walkTo(G.mayor, landX + 40, 30); G.mayor.f = -1; G.mayor.pose = 'sniff'; yield secs(1); G.S.appleGone = 1; G.mayor.pose = 'eat'; yield secs(.8); G.mayor.pose = 'sit';
    yield say(G.mum, 'morning, mr. mayor.');
    yield think("that's the mayor. he's a basset hound. nobody owns him.");
    yield think('he was elected anyway. write-in campaign. it was a slow year.');
    G.mum.pose = 'wave'; G.mum.face = 'smile'; yield say(G.mum, 'love you! lock nothing! i mean. bye!', { hold: 1 }); G.mum.pose = null;
    G.mayor.follow = G.vi; G.mayor.gap = 52; G.mayor.wag = 0;
    objective('get tater'); unlock(); hint('touch the street to walk', () => G.vi.x > -40);
    yield secs(2); G.mum.tx = -150; yield secs(1.5); hide(G.mum);
  }());
  // walking: vi shows us her life, a stretch of street at a time
  const m = (x, text, o) => trigger(x, null, Object.assign({ fn: () => muse(text) }, o || {}));
  m(30, 'this is hollow lake.'); m(170, 'one lake. one street that matters. four hundred people who all know what you had for breakfast.'); m(330, "i'm vi. i draw things. mostly instead of saying them.");
  trigger(X.gossip - 170, null, { fn: () => { const a = G.town.find(t => t.id === 'gossipA'), b = G.town.find(t => t.id === 'gossipB'); a.pose = 'whisper'; a.noLook = b.noLook = true; a.gaze = { x: b.x, y: -80 }; b.gaze = { x: a.x, y: -80 }; bark(a, '...the pickett girl. i always said.', { small: 1 }); setTimeout(() => bark(b, 'always that one.', { small: 1 }), 2200); } });
  trigger(X.gossip - 60, null, { fn: () => { const a = G.town.find(t => t.id === 'gossipA'), b = G.town.find(t => t.id === 'gossipB'); a.pose = null; a.noLook = b.noLook = false; a.gaze = b.gaze = null; a.face = 'flat'; muse("tater's real name is clementine pickett. nobody has called her that since she was six."); } });
  trigger(X.sprinkler - 80, null, { fn: () => { const s = G.town.find(t => t.id === 'sprink'); bark(s, 'morning, violet!'); setTimeout(() => { bark(G.vi, '...morning.', { small: 1 }); muse("he knows my name. i don't know his. that's hollow lake."); }, 1800); } });
  m(X.pole1 - 20, "tater's my best friend. since we were five. she's the loud half. i'm the half that holds the bag.");
  m(X.pole2 - 40, 'she ate fourteen hash browns at the fair in fourth grade. then won the pie contest. people here respect that.');
  m(X.cat - 40, 'or they did. until last night.');
  G.spots.push({ id: 'cat', x: X.cat, y: -50, rx: 26, ry: 30, act: function* () { G.vi.gaze = { x: X.cat, y: -50 }; yield think(['the cat at number nine. she judges me. she is usually right.', 'she blinked at me. i think that means something. i think it means no.'][(G.seenSpot && G.seenSpot.cat) ? 1 : 0]); G.vi.gaze = null; } });
  G.spots.push({ id: 'mayorpat', a: G.mayor, rx: 30, ry: 30, gap: 30, when: () => G.mayor.on && !busy(), act: function* () { G.mayor.wag = 1; G.mayor.pose = 'sit'; G.vi.pose = 'reach'; yield secs(.6); G.vi.pose = null; const n = (G.seenSpot && G.seenSpot.mayorpat) || 0; yield think(["good boy. good mayor.", "he's never once asked me a question. best politician in the state.", 'his ears are softer than anything that has ever been elected.'][n % 3]); G.mayor.wag = 0; } });
  trigger(X.taterHouse - 120, () => taterBurst(), { when: () => !busy() });
};

function* taterBurst() {
  lock(); G.S.music = 1; G.stopX = X.taterHouse + 90;
  yield walkTo(G.vi, X.taterHouse + 70); G.vi.f = 1; G.vi.gaze = { x: X.taterWin + 30, y: -120 };
  yield think("tater's house. you can always tell. it's the one that's loud.");
  G.spots.push({ id: 'pebble', x: X.taterWin + 27, y: -112, rx: 44, ry: 40, stand: X.taterHouse + 70, face: 1, inline: true });
  hint("touch tater's window", () => G.seenSpot && G.seenSpot.pebble); unlock();
  yield until(() => G.seenSpot && G.seenSpot.pebble); lock(); G.spots = G.spots.filter(s => s.id !== 'pebble');
  G.vi.pose = 'reach'; G.vi.lean = .5; yield secs(.4); G.vi.lean = null; G.vi.pose = 'throw'; G.vi.k = 0; yield tween(G.vi, 'k', 1, .2); Snd.sfx('swish');
  yield pebble(G.vi.x + 20, -84, X.taterWin + 20, -118, .55, () => Snd.sfx('tink')); G.vi.pose = null;
  G.S.music = 0; yield secs(.7);
  // her head, in the window
  Snd.sfx('pop'); yield tween(G.S, 'taterBust', 1, .35);
  const win = [X.taterWin + 27, -150];
  yield say(G.tater, 'VI!', { at: win });
  yield say(G.tater, 'you came! you actually came! after everything!', { at: win });
  G.vi.face = 'annoyed'; yield say(G.vi, "it's been one night.", { small: 1 }); G.vi.face = 'flat';
  yield say(G.tater, 'ONE NIGHT OF SCANDAL, VI.', { at: win });
  yield say(G.tater, "don't move. i'm coming.", { at: win });
  yield tween(G.S, 'taterBust', 0, .25);
  yield say(G.tater, "i'm COMING.", { at: [X.taterWin + 10, -100], hold: .6 });
  // through the house
  G.S.taterWin = 0; for (let i = 0; i < 3; i++) { Snd.sfx('thump'); G.shake = 1.2; yield secs(.22); G.shake = 0; yield secs(.12); }
  yield secs(.25); Snd.sfx('crash'); G.shake = 2; yield secs(.15); G.shake = 0;
  yield say(G.tater, "mum where's my other... never mind!", { at: [X.taterHouse + 90, -110], small: 1, hold: .7 });
  yield secs(.4); Snd.sfx('door'); G.S.door = 1;
  show(G.tater, X.taterHouse + 53, { f: 1, pose: 'hop', oneShoe: true, toast: true, holdShoe: false, face: 'grin' });
  yield walkTo(G.tater, G.vi.x - 30, 70); G.tater.f = 1;
  G.vi.f = -1; G.tater.pose = 'hug'; G.tater.x = G.vi.x - 16; G.vi.face = 'shut'; G.vi.pose = 'hug'; G.vi.f = -1; Snd.sfx('thump', .3);
  yield secs(.5); yield think('she smells like toothpaste and toast. she always smells like toothpaste and toast.');
  G.vi.pose = null; G.vi.face = 'flat'; G.tater.x = G.vi.x - 34; G.tater.pose = 'hop';
  yield say(G.tater, 'mmf. walk. walk walk walk.'); G.tater.toast = false;
  yield say(G.tater, 'if i stop moving, i start thinking.');
  G.tater.pose = 'shoe'; G.tater.follow = G.vi; G.tater.side = -1; G.tater.gap = 40; G.mayor.gap = 90;
  G.stopX = null; objective(''); Score.play('walk'); unlock(); G.vi.f = 1;
  // the walk and talk, paced by how fast you walk
  G.triggers.push({ x: G.vi.x + 90, beat: () => (function* () { yield say(G.tater, 'so. you heard.'); yield say(G.vi, 'the whole lake heard.', { small: 1 }); })() });
  G.triggers.push({ x: G.vi.x + 200, beat: () => (function* () { yield say(G.tater, 'it was SUCH a good boathouse. it had a rowing machine from 1971.'); yield say(G.tater, "i'm in mourning."); })() });
  G.triggers.push({ x: G.vi.x + 300, beat: () => askChoice() });
  G.triggers.push({ x: X.lamp2 - 20, beat: () => (function* () { G.tater.pose = 'hop'; yield secs(.4); G.tater.oneShoe = false; G.tater.pose = 'flail'; Snd.sfx('pop'); yield say(G.tater, 'HA. shoe.'); G.tater.pose = null; yield say(G.vi, 'congratulations.', { small: 1 }); yield say(G.tater, "thank you. i'd like to thank my foot."); })() });
  G.triggers.push({ x: X.mainSign - 20, beat: () => (function* () { yield say(G.tater, 'if they send me away, you get the trampoline. and the fork chimes. and the mayor.'); yield say(G.vi, "the mayor isn't yours.", { small: 1 }); G.tater.pose = 'point'; yield say(G.tater, 'the mayor belongs to all of us, vi. that is democracy.'); G.tater.pose = null; })() });
  G.triggers.push({ x: X.bakery - 30, beat: () => (function* () { startMainStreet(); })() });
}
function* askChoice() {
  lock(); G.tater.pose = 'shoe'; G.vi.f = 1;
  yield say(G.tater, "everyone's looking at me like i'm a lit match.");
  const k = yield choose(['where were you last night?', '(say nothing. just walk.)']);
  G.flags.ask = !k;
  if (!k) {
    yield say(G.vi, 'tater. where were you last night?'); G.tater.follow = null; G.tater.pose = null; G.tater.face = 'hurt'; G.tater.f = 1; yield secs(.8);
    yield say(G.tater, '...not you too.'); yield secs(.5); yield say(G.tater, "i can't, vi. okay? i just can't.");
    G.tater.face = 'flat'; G.tater.follow = G.vi; G.tater.side = 1; G.tater.gap = 46; G.tater.pose = 'shoe';
    yield think("i've known her since we were five. she has never once said 'i can't'.");
  } else {
    G.vi.face = 'flat'; yield secs(1.2); G.tater.face = 'soft';
    yield say(G.tater, '...thanks.', { small: 1 }); yield say(G.tater, 'for not asking.', { small: 1 });
    G.tater.x = G.vi.x - 22; Snd.sfx('thump', .2); kick(G.vi, .12); yield secs(.3); G.tater.face = 'grin';
    yield think('i wanted to ask so badly it itched.');
  }
  unlock();
}

// ======================================================================
// 2. main street. the bakery, ollie, the deputy's car
// ======================================================================
function startMainStreet() {
  save('main');
  townie('baker', X.bakery + 110, { h: 112, wd: 13, hat: 3, round: 3 }, { f: -1, face: 'flat' });
  show(G.haddock, X.shop + 150, { f: -1, pose: 'scoop', face: 'annoyed' });
  show(G.ollie, X.rack + 34, { f: -1, pose: 'crouch', face: 'smile' });
  G.S.juneBike = 1; Score.play('town'); Amb.set('town');
  run(function* () {
    // the bakery flips its sign
    const baker = G.town.find(t => t.id === 'baker');
    yield until(() => G.vi.x > X.bakery + 50); baker.gaze = { x: G.tater.x, y: -80 }; baker.noLook = true; baker.face = 'annoyed'; yield secs(.3);
    yield tween(G.S, 'closed', 1, .6); Snd.sfx('tick');
    yield secs(.4); G.tater.face = 'wide'; yield say(G.tater, 'wow. okay. rude.');
    G.tater.face = 'smug'; yield say(G.tater, "i've been banned from the post office. i can handle a bakery.");
    muse("(the post office thing was a goat. long story. not her fault. mostly.)");
    yield until(() => G.vi.x > X.rack - 120);
    lock(); yield walkTo(G.vi, X.rack - 60); G.vi.f = 1; G.ollie.lookX = 0;
    G.ollie.pose = 'wave'; G.ollie.face = 'smile'; G.ollie.blush = 1; yield say(G.ollie, 'hey, vi.');
    G.ollie.pose = 'crouch'; G.vi.face = 'flat'; yield say(G.vi, 'hey.', { small: 1 });
    G.tater.face = 'smug'; G.tater.lockF = true; G.tater.f = 1; yield say(G.tater, 'hey, ollie.', { hold: 1 });
    G.ollie.blush = 0; G.ollie.face = 'worry'; yield say(G.ollie, "hey, tater. sorry about the... cool. i mean. not cool. sorry.");
    yield think("ollie bramble. fixes bikes. says 'cool' like punctuation.");
    yield think("i don't like him. i just watch him a normal amount.");
    G.tater.lockF = false;
    // the car
    G.car = { x: X.car + 420, f: -1, tx: X.car + 60, sp: 140, spin: 0, passenger: true, back: null, heart: 0, front: true }; Snd.sfx('car');
    yield secs(.6); G.vi.f = 1; G.tater.face = 'worry';
    yield until(() => G.car.tx == null); yield secs(.4); Snd.sfx('cardoor');
    show(G.mooney, G.car.x - 40, { f: -1, pose: 'seeds', face: 'soft' }); yield walkTo(G.mooney, G.vi.x + 70, 40); G.mooney.f = -1;
    G.tater.follow = null; yield walkTo(G.tater, G.vi.x + 30, 50); G.tater.f = 1; G.tater.face = 'flat';
    yield say(G.mooney, 'morning, clementine.');
    yield say(G.tater, 'nobody calls me that.');
    yield say(G.mooney, 'your mother does.');
    yield say(null, 'get in the car, clementine.', { at: [G.car.x + 20, -80], col: C.town });
    G.mooney.pose = 'tip'; yield say(G.mooney, 'morning, vi.'); G.mooney.pose = 'seeds';
    yield say(G.vi, '...deputy.', { small: 1 });
    yield say(G.mooney, "just a talk, kiddo. down at the station. nobody's in trouble.");
    yield secs(.6); yield say(G.mooney, '...yet.', { small: 1 });
    G.tater.face = 'smug'; yield say(G.tater, "'yet.' great word. love that word.");
    G.tater.f = -1; G.vi.f = 1; G.tater.face = 'sad';
    yield say(G.tater, "they're sending me to my aunt bev's. on sunday. three states away.", { small: 1 });
    yield say(G.tater, 'she has eleven cats and no wifi.', { small: 1 });
    const k = yield choose(["i'll find out what really happened.", "i'll be right here when you get back."]);
    G.flags.promise = k ? 'here' : 'find';
    if (!k) { yield say(G.vi, "i'll find out what really happened."); G.tater.face = 'hurt'; yield say(G.tater, 'vi. don\'t.'); yield say(G.tater, 'please. just... don\'t dig.', { small: 1 }); yield think('tater has never once in her life asked me not to do something.'); }
    else { yield say(G.vi, "i'll be right here when you get back."); G.tater.face = 'soft'; yield say(G.tater, "you're always right here. it's your best quality."); G.tater.face = 'grin'; yield say(G.tater, 'and your worst.', { small: 1 }); }
    yield say(G.mooney, "c'mon, kiddo.");
    yield walkTo(G.tater, G.car.x - 14, 50); hide(G.tater); Snd.sfx('cardoor'); G.car.back = G.tater;
    yield walkTo(G.mooney, G.car.x - 40, 40); hide(G.mooney); Snd.sfx('cardoor');
    yield secs(.8); G.car.tx = X.car - 30; G.car.sp = 20; yield secs(.6);
    yield tween(G.car, 'heart', 1, 1.6); yield secs(.5);
    G.vi.pose = 'wave'; yield secs(.6); G.car.tx = X.lamp1 - 500; G.car.sp = 160; Snd.sfx('car'); G.vi.pose = null;
    G.vi.f = -1; yield secs(1.6); G.mayor.pose = 'sit'; Snd.sfx('aroo'); yield secs(1.6); G.car = null;
    startTheBreath();
  }());
}

// ======================================================================
// 3. the breath
// ======================================================================
function startTheBreath() {
  run(function* () {
    lock(); Score.play('sad'); G.vi.f = 1; G.vi.face = 'sad';
    const b1 = townie('starer', X.rack - 210, { h: 116, wd: 12, hat: 0, prop: 'bag' }, { f: 1, face: 'annoyed' });
    yield think('four hundred people. every single one of them already decided.');
    yield think('my chest does the thing. so i do my thing.');
    yield think('i hold my breath.', { hold: 1.5 });
    G.power = true; G.scene = null;
    hint('hold the heart', () => G.holding); G.hintHeart = true;
    yield until(() => G.holding); G.hintHeart = false;
    yield until(() => !G.holding);
    if (!(G.seen.run1 && G.seen.run2)) {
      G.vi.face = 'wide'; yield think('what.', { hold: .8 }); yield think('what was that.');
      if (!G.seen.run1 && !G.seen.run2) yield think('i need to see it again. longer. i hold it again.');
      else yield think('there was more. i hold it again.');
      hint('hold the heart. as long as you can.', () => G.holding);
      while (!(G.seen.run1 && G.seen.run2)) { yield until(() => G.holding); yield until(() => !G.holding); if (!(G.seen.run1 && G.seen.run2)) yield think(['again.', 'one more time.', 'come on. again.'][Math.floor(Math.random() * 3)]); }
    }
    yield secs(.8); G.vi.face = 'wide';
    yield think('okay.'); yield think('okay okay okay.');
    yield say(G.vi, 'what was that.', { small: 1 });
    G.vi.face = 'flat';
    yield think('that was tater. last night. at 11:56.');
    yield think('running away from the lake. the sirens started at 12:31.');
    yield think('and someone was with her. someone in green. or blue. or both.');
    yield think('i can see where people have been.', { hold: 1.8 });
    G.vi.face = 'smug'; yield think('hollow lake, you are going to tell me everything.');
    G.vi.face = 'flat'; b1.tx = X.rack - 600; b1.sp = 40;
    startTown();
  }());
}

// ======================================================================
// 4. the town, in any order
// ======================================================================
function townSpots() {
  const fisher = G.town.find(t => t.id === 'fisher');
  G.spots = [
    { id: 'haddock', a: G.haddock, rx: 34, ry: 60, gap: 40, act: haddockTalk },
    { id: 'ollie', a: G.ollie, rx: 34, ry: 60, gap: 44, act: ollieTalk },
    { id: 'june', a: G.june, rx: 30, ry: 64, gap: 40, when: () => G.june.on, act: juneTalk },
    { id: 'hotdog', x: X.hotdog + 15, y: -70, rx: 60, ry: 50, act: function* () { G.vi.gaze = { x: X.hotdog, y: -80 }; const n = (G.seenSpot && G.seenSpot.hotdog) || 0; yield think(["frank's franks. frank is a vegetarian. nobody knows why.", 'the hot dog on the sign is smiling. it should not be smiling.', 'the mayor is staring at it like it owes him money.'][n % 3]); } },
    { id: 'bench', x: X.bench + 10, y: -46, rx: 46, ry: 34, stand: X.bench + 4, act: benchSit },
    { id: 'mayorpat', a: G.mayor, rx: 30, ry: 30, gap: 30, when: () => G.mayor.on, act: function* () { G.mayor.wag = 1; G.mayor.pose = 'sit'; G.vi.pose = 'reach'; yield secs(.6); G.vi.pose = null; const n = (G.seenSpot && G.seenSpot.mayorpat) || 0; yield think(["good boy. good mayor.", "he's never once asked me a question. best politician in the state.", 'his ears are softer than anything that has ever been elected.'][n % 3]); G.mayor.wag = 0; } }
  ];
  if (fisher) G.spots.push({ id: 'fisher', a: fisher, rx: 30, ry: 60, gap: 40, act: function* () { const n = (G.seenSpot && G.seenSpot.fisher) || 0; yield say(fisher, ['caught a shopping cart this morning. third one this year.', "fish don't care who burned what. that's why i like fish.", "your gran used to sit on that bench. she never caught anything either."][n % 3]); } });
}
function startTown() {
  G.townOpen = true;
  objective('find out who was with tater'); Score.play('town'); Amb.set('lake'); tod('day');
  show(G.june, X.tower + 6, { f: -1, pose: 'cross', face: 'smile', bracelet: true });
  G.mayor.follow = G.vi; G.mayor.gap = 56; G.mayor.side = null;
  townie('fisher', X.fisher, { h: 120, wd: 13, hat: 1, prop: 'rod', beard: 1, round: 3 }, { f: 1, face: 'flat', noLook: true });
  townie('walker1', X.hotdog + 120, { h: 110, wd: 11, hat: 2, prop: 'bag' }, { f: -1 });
  townie('walker2', X.post + 60, { h: 124, wd: 14, hat: 0, prop: 'paper', round: 4 }, { f: 1 });
  townSpots(); unlock(); save('town');
  G.stopX = X.tape - 70;
  const barks = [[X.post + 20, 'walker2', 'they should have sent that girl away years ago.'], [X.hotdog + 40, 'walker1', 'shame about the boathouse. my dad proposed to my mum in there.'], [X.hotdog + 140, 'walker1', 'and my uncle. different day.']];
  for (const b of barks) trigger(b[0], null, { fn: () => { const a = G.town.find(t => t.id === b[1]); if (a && Math.abs(a.x - G.vi.x) < 220) bark(a, b[2], { small: 1 }); } });
  let nagT = 0, readyShown = false;
  G.tick = dt => {
    // the tape: not yet, not with people watching
    if (!busy() && G.vi.x >= X.tape - 76 && clueCount() < 2 && RT - nagT > 7 && !G.holding) { nagT = RT; muse(["not yet. there are still people watching.", "i don't know enough yet. i'll come back.", 'the tape is gold. like the deputy. not yet.'][Math.floor(RT) % 3]); }
    if (clueCount() >= 2 && !readyShown && !busy()) { readyShown = true; objective('go to the boathouse'); muse('i know enough. the boathouse.'); G.stopX = X.tape - 30; trigger(X.tape - 60, () => toGolden(), { when: () => !busy() && !G.holding }); }
  };
  // what she sees when she lets go
  G.onRelease = r => {
    if (!r.scene) { if (!G.toldNothing) { G.toldNothing = 1; muse("nothing here. it has to be somewhere somebody was."); } return; }
    const f = r.found; if (!f.length) return;
    const react = { cones: () => { muse('two cones. june fairweather. at 10:59.'); muse('june fairweather does not eat ice cream. she once gave a speech about sugar.'); }, dance: () => muse('i am never telling anyone. i am drawing it, though.'), ollie: () => { G.vi.blush = 1; muse("i didn't see that."); setTimeout(() => { muse('i saw that.'); }, 1800); setTimeout(() => G.vi.blush = 0, 6000); }, bike: () => muse("june's bike. 10:48 pm. she said she was home all night."), mayor: () => muse('the mayor. a criminal. i love him more now.') };
    for (const id of f) if (react[id]) react[id]();
    if (f.includes('dance') && !G.sketches.includes('mrs. haddock, dancing')) G.sketches.push('mrs. haddock, dancing');
  };
}
function* haddockTalk() {
  const h = G.haddock, n = G.seenSpot && G.seenSpot.haddock || 0; h.pose = null; turnTo(h, G.vi);
  if (n === 0) {
    h.face = 'annoyed'; yield say(h, 'you look like a wet sock.');
    h.pose = 'give'; yield say(h, 'here. mint chip.'); h.pose = null; G.vi.carry = 'cone'; Snd.sfx('tick');
    yield say(G.vi, "i don't have any money.", { small: 1 });
    yield say(h, "it's on the house. the worms cost money. the ice cream is charity.");
    yield say(G.vi, 'did you see tater last night?', { small: 1 });
    h.face = 'flat'; yield say(h, "i don't gossip, violet. i sell worms.");
    yield secs(.6); h.f = -1; yield say(h, '...the fairweather girl came by at closing.', { small: 1 });
    yield say(h, 'bought something. none of your business what.', { small: 1 });
    yield think("mrs. haddock gossips about everything. if she won't say, it's interesting.");
    if (!has('cones')) { yield think('the shop might remember. if i hold my breath here.'); G.hintHeart = true; setTimeout(() => G.hintHeart = false, 8000); }
    h.pose = 'scoop';
  } else {
    const L = ['go on. melt somewhere else.', 'your gran ordered mint chip too. every sunday. you get her face when you think.', "worms are two dollars. ice cream's free. don't ask me why. i don't know either."];
    yield say(h, L[(n - 1) % 3]); h.pose = 'scoop';
  }
}
function* ollieTalk() {
  const o = G.ollie, n = G.seenSpot && G.seenSpot.ollie || 0; o.pose = null; o.f = -1; turnTo(o, G.vi);
  if (n === 0) {
    yield say(o, 'hey. again.'); yield say(G.vi, 'hey. again.', { small: 1 });
    o.face = 'worry'; yield say(o, "tater's gonna be okay, right?");
    yield think("he looks really worried. that's annoying. i was busy not liking him.");
    const k = yield choose(['cool.', "is that june fairweather's bike?"]);
    G.flags.ollie = k ? 'bike' : 'cool';
    if (!k) { yield say(G.vi, 'cool.'); o.face = 'grin'; yield say(o, "hey. that's my word."); yield say(G.vi, "i'm borrowing it.", { small: 1 }); o.blush = 1; o.pose = 'neck'; yield say(o, '...cool.'); o.pose = null; yield secs(.4); o.blush = 0; o.face = 'smile'; yield say(o, 'weird thing, though.'); }
    else { o.face = 'smile'; yield say(o, 'yeah! good eye.'); }
    yield say(o, "june fairweather's bike was here all night. like, all night.");
    yield say(o, "i noticed 'cause it's really clean. who keeps a bike that clean?");
    yield say(G.vi, 'june fairweather.', { small: 1 }); yield say(o, 'right. yeah. cool.');
    note('bike', 'june fairweather left her bike at the rack last night. it stayed all night. june lives up church hill. nobody walks up church hill.', C.june);
    yield think('june lives up on church hill. nobody walks home up church hill.');
  } else {
    const L = ["i'm gonna fix this bike so good.", 'hey, vi? ...nothing. cool.', "tater fixed my chain once with a fork. i still don't know how."];
    o.blush = n % 3 === 2 ? 0 : 1; yield say(o, L[(n - 1) % 3]); o.blush = 0;
  }
  o.pose = 'crouch'; o.face = 'smile';
}
function* juneTalk() {
  const j = G.june, n = G.seenSpot && G.seenSpot.june || 0; turnTo(j, G.vi);
  if (n === 0) {
    j.pose = 'wave'; j.face = 'grin'; yield say(j, 'vi marsh! hi!'); j.pose = 'cross';
    j.face = 'smile'; yield say(j, 'so sad about the boathouse, right? it was, like, historical.');
    yield say(j, 'i was home all night. with my parents. who can confirm.');
    G.vi.face = 'annoyed'; yield think('nobody asked her.'); G.vi.face = 'flat';
    const k = yield choose(['nobody asked.', 'is that a new bracelet?']);
    G.flags.juneMeet = k ? 'bracelet' : 'poke';
    if (!k) { yield say(G.vi, 'nobody asked.', { small: 1 }); j.face = 'worry'; yield say(j, "...right! totally. i'm just saying. it's awful."); }
    else { yield say(G.vi, 'is that a new bracelet?', { small: 1 }); j.face = 'worry'; j.pose = 'hide'; yield secs(.3); j.pose = 'cross'; yield say(j, 'this? fair. got it at the fair.'); }
    G.vi.gaze = { x: j.x, y: -60, until: RT + 4 };
    yield think("she's wearing one of tater's bracelets. orange string. three knots. a bead shaped like a potato.");
    yield think('tater only makes those for people she loves. she made me mine when we were nine.');
    note('bracelet', "june fairweather is wearing one of tater's bracelets. tater only makes them for people she loves.", C.tater);
    if (has('someone')) { G.vi.face = 'wide'; yield think('...and june fairweather is teal.', { hold: 1.6 }); G.vi.face = 'flat'; }
    j.face = 'grin'; yield say(j, 'anyway! lifeguard stuff! very busy!'); j.f = 1; j.noLook = true; j.gaze = { x: j.x + 200, y: -100 };
  } else {
    j.face = 'worry'; yield say(j, ["i'm working, vi.", 'please go away. nicely. i mean that nicely.', '...is tater okay? forget it. forget i asked.'][(n - 1) % 3]); j.f = 1;
  }
}
function* benchSit() {
  const v = G.vi, sat = G.sketches.includes('the lake, from gran\'s bench');
  if (sat) { yield think("i already drew the lake. it hasn't changed. that's what i like about it."); return; }
  lock(); v.f = 1; v.x = X.bench + 4; v.pose = 'sit'; v.book = 1; v.y = 0; G.zoomT = .72; G.camLock = X.bench + 70; Score.play('golden');
  G.mayor.follow = null; yield walkTo(G.mayor, X.bench + 46, 30); G.mayor.f = -1; G.mayor.pose = 'sit';
  v.pose = 'sit';
  yield secs(1.5);
  yield think('this was my gran\'s bench. it has her name on it. she would hate that.');
  v.pose = 'sketch';
  yield think('when we were nine, tater dared me to hold my breath underwater for a whole minute.');
  yield think('i did forty seconds.');
  yield think('she told everyone it was two minutes. she told it so many times it became true.');
  yield secs(.8);
  yield think("she's always been the loud half of me. i don't know what the quiet half does alone.", { hold: 2.4 });
  G.sketches.push("the lake, from gran's bench"); G.bookNew = RT; Snd.sfx('found');
  yield secs(1); v.pose = null; v.book = 0; G.zoomT = 1; G.camLock = null; Score.play('town'); G.mayor.follow = v; unlock();
}
function toGolden() {
  return (function* () {
    lock(); G.vi.f = 1; G.vi.gaze = { x: X.ruins, y: -120 };
    yield think('the boathouse. i need to see it. without anyone watching.');
    yield fadeTo(1, .8); G.vi.carry = null;
    for (const t of G.town) t.on = false; hide(G.june); G.haddock.pose = 'scoop';
    tod('golden', 'golden', 'lake');
    yield card('later', '6:40 pm', 2.2);
    startAct('ruins');
  })();
}

// ======================================================================
// 5. the boathouse, at golden hour
// ======================================================================
ACTS.town = function () { // only for carrying on from a save
  G.place = 'town'; tod('day', 'town', 'lake'); G.power = true; G.fade = 1; G.fadeT = 0; revealAll(-330, X.tape);
  placeVi(X.rack - 40, 1); show(G.mayor, X.rack - 100, { follow: G.vi, gap: 56 }); show(G.haddock, X.shop + 150, { f: -1, pose: 'scoop' }); show(G.ollie, X.rack + 34, { f: -1, pose: 'crouch' }); G.S.juneBike = 1; G.S.closed = 1; G.S.door = 1;
  startTown();
};
ACTS.main = function () { // carrying on from a save: tater has just got her shoe on
  G.place = 'town'; tod('morning', 'walk', 'birds'); G.fade = 1; G.fadeT = 0; revealAll(-330, X.bakery + 200); G.S.door = 1;
  placeVi(X.mainSign - 30, 1); show(G.tater, X.mainSign - 70, { follow: G.vi, side: -1, gap: 40, pose: null, oneShoe: false }); show(G.mayor, X.mainSign - 140, { follow: G.vi, gap: 90 }); unlock();
  startMainStreet();
};
ACTS.ruins = function () {
  G.place = 'town'; tod('golden', 'golden', 'lake'); G.power = true; G.townOpen = true; G.fade = 1; G.fadeT = 1; revealAll(-330, X.tape + 40);
  for (const t of G.town) t.on = false; hide(G.june, G.tater, G.mooney, G.mum); G.town = [];
  show(G.haddock, X.shop + 150, { f: -1, pose: 'scoop' }); show(G.ollie, X.rack + 34, { f: -1, pose: 'crouch' }); G.S.closed = 1; G.S.door = 1; G.S.juneBike = 0;
  placeVi(X.tape - 80, 1); show(G.mayor, X.tape - 150, { pose: 'sit', f: 1 });
  objective('see what the boathouse remembers');
  run(function* () {
    lock(); yield fadeTo(0, .7);
    yield walkTo(G.vi, X.tape - 20); G.vi.lean = .35; G.vi.pose = 'reach'; yield secs(.4); G.S.tapeDown = 1; Snd.sfx('swish'); yield walkTo(G.vi, X.tape + 30, 40); G.vi.lean = null; G.vi.pose = null;
    yield think('the mayor stops at the tape. he respects the law more than i do.');
    yield walkTo(G.vi, X.ruins + 10); G.vi.gaze = { x: X.ruins + 60, y: -100 };
    yield think('it smells like a campfire somebody cried into.');
    yield walkTo(G.vi, X.ruins + 130, 50); G.vi.f = 1;
    yield think('okay, hollow lake. show me.');
    hint('hold the heart. slide your finger to move through the night.', () => G.holding); unlock(); G.stopL = X.tape + 10; G.stopX = X.dock + 120;
    G.onRelease = r => {
      if (!r.scene || r.scene !== TRACES.ruins) return; const f = r.found;
      const L = { r_cones: 'two cones. june bought them. they ate them here.', r_tie: 'tater tied the bracelet on her. on the dock. like a promise.', r_candle: 'a candle in a jar. she blew it out. she always blows them out.', r_run: 'someone came with a flashlight. they ran. her lighter fell through the boards.', r_nobody: 'someone with no colour. walking in. and then the fire.' };
      for (const id of f) if (L[id]) muse(L[id]);
      const left = ['r_cones', 'r_tie', 'r_candle', 'r_run'].filter(id => !G.seen[id]);
      if (!f.length && left.length) muse(['i missed it. again. slower this time.', 'slide back. find the moment.', "there's more here. i can feel it."][Math.floor(RT) % 3]);
      if (!left.length && !G.seen.r_nobody && !G.saidAfter) { G.saidAfter = 1; muse('they ran at 11:52. the fire started after midnight. what happened in between?'); }
    };
    G.onHold = () => { G.zoomT = .85; };
    yield until(() => G.seen.r_nobody && !G.holding); lock(); G.zoomT = 1; G.onRelease = null; G.onHold = null;
    yield secs(1); G.vi.face = 'wide';
    yield think('tater was here. with june fairweather. from 11:19 until 11:52.');
    yield think('two cones. one bracelet. one candle, blown out. she is weirdly responsible about fire.');
    yield think('they ran when someone came. she dropped her lighter. that is what they found.');
    yield think('the fire started at 12:24. half an hour after they left.');
    G.vi.face = 'sad'; yield think('and someone else was here. someone with no colour at all.');
    yield think("i didn't know people could have no colour.", { hold: 1.6 });
    G.vi.face = 'flat'; yield think("tater didn't do it. and june fairweather knows she didn't.", { hold: 1.6 });
    note('alibi', 'tater left at 11:52. the fire started at 12:24. june was with her the whole time. june is her alibi.', C.june);
    yield fadeTo(1, .7); startAct('june');
  }());
};

// ======================================================================
// 6. june, at sunset
// ======================================================================
ACTS.june = function () {
  G.place = 'town'; tod('dusk', 'tension', 'lake'); G.power = true; G.townOpen = true; G.fade = 1; G.fadeT = 1; revealAll(-330, X.edge); G.town = [];
  hide(G.tater, G.mooney, G.mum); G.S.tapeDown = 1; G.S.closed = 1; G.S.door = 1;
  show(G.june, X.tower - 40, { f: 1, pose: 'sit', face: 'sad', bracelet: true, noLook: true }); G.june.gaze = { x: X.tower + 200, y: -40 };
  placeVi(X.tower + 160, -1); show(G.mayor, X.tower + 220, { follow: G.vi, gap: 60 });
  objective('talk to june');
  run(function* () {
    lock(); yield fadeTo(0, .8); yield card('sunset', '8:02 pm', 2);
    yield walkTo(G.vi, X.tower + 20, 50); G.vi.f = -1;
    yield say(G.june, "lifeguard duty's over, vi. go home.", { small: 1 });
    yield say(G.vi, 'i know where you were last night.');
    G.june.noLook = false; G.june.gaze = null; G.june.pose = null; G.june.face = 'smile'; G.june.f = 1; yield secs(.3);
    yield* confront();
  }());
};
function* confront() {
  const j = G.june, v = G.vi;
  const LIES = [
    { lie: 'i told you. i was home all night.', right: 'bike', ok: ["...ollie bramble needs a hobby.", 'fine. i went for a walk.'] },
    { lie: 'alone. i went for a walk, alone.', right: 'cones', ok: ['...mrs. haddock needs a hobby too.'] },
    { lie: "we're not... it's not... we're barely even friends.", right: 'bracelet', ok: [] }
  ];
  const STATE = { bike: 'your bike was at the rack all night.', cones: 'you bought two ice creams at closing. you hate ice cream.', bracelet: "you're wearing her bracelet.", saw: 'i saw you. on the dock.' };
  const DEFLECT = { bike: "so? i left it. people leave bikes.", cones: 'so i like ice cream now. people change.', bracelet: "i told you. it's from the fair.", saw: "you were home asleep, vi. everyone knows you don't go anywhere." };
  for (const L of LIES) {
    j.face = 'smile'; yield say(j, L.lie);
    const tried = new Set();
    for (;;) {
      const keys = ['bike', 'cones', 'bracelet'].filter(k => has(k) && !tried.has(k)); keys.push('saw');
      const k = keys[yield choose(keys.map(q => STATE[q]))];
      yield say(v, STATE[k]);
      if (k === L.right || (k === 'saw' && !has(L.right))) {
        j.face = 'worry'; if (k === 'saw') { yield say(j, '...how could you possibly...', { small: 1 }); G.flags.bluffs = (G.flags.bluffs || 0) + 1; }
        for (const o of L.ok) yield say(j, o, { small: 1 });
        break;
      }
      tried.add(k); j.face = 'annoyed'; yield say(j, DEFLECT[k]); G.flags.misses = (G.flags.misses || 0) + 1;
      if (k === 'saw') { G.vi.face = 'hurt'; yield secs(.4); G.vi.face = 'flat'; }
    }
  }
  if (has('bracelet')) yield say(v, 'she only makes those for people she loves. she made me mine when we were nine.', { small: 1 });
  j.face = 'hurt'; j.pose = 'sit'; Score.play('sad'); yield secs(1.2);
  j.tears = 1; yield say(j, "she said you'd figure it out.", { small: 1 });
  yield say(j, "she said you notice everything. that it's kind of terrifying.", { small: 1 });
  yield say(j, "it's been all summer. since the fourth of july.");
  j.face = 'sad'; yield say(j, "my dad's running for mayor. the human one. not the dog.");
  G.mayor.wag = 1; yield secs(.6); G.mayor.wag = 0;
  yield say(j, 'if i tell deputy mooney where i was, everyone knows by dinner. you know this town.');
  yield say(j, "she'd rather go to aunt bev's than out me. she said so. she said it like it was nothing.");
  yield think("that sounds exactly like her. that's what makes it awful.");
  yield say(v, "you left at 11:52. the fire started at 12:24. you're her alibi. you're the only one.");
  yield say(j, 'i know.', { small: 1 }); yield secs(.6); yield say(j, 'i know.', { small: 1 });
  yield think('i could walk to the station right now. tater would be home by dinner.');
  yield think('and june would be whatever this town decides she is.', { hold: 2 });
  Score.play('none');
  const k = yield choose(['tell deputy mooney.', 'keep their secret.']);
  G.flags.big = k ? 'keep' : 'tell';
  if (!k) {
    yield say(v, "i'm sorry, june. i'm telling him."); j.tears = 0; j.pose = null; j.face = 'hurt'; yield secs(.6);
    yield say(j, '...then i hope she forgives you.'); yield say(j, "i don't think i will.", { small: 1 });
    j.noLook = true; yield walkTo(j, X.tape - 400, 50); hide(j);
    yield think('i did the right thing. i think i did the right thing.', { hold: 2 });
  } else {
    yield say(v, "it's yours to tell. not mine."); j.face = 'sad'; yield secs(.8);
    yield say(j, '...vi.', { small: 1 }); yield say(j, 'thank you.', { small: 1 });
    yield think("tater's still leaving on sunday. and i just helped.", { hold: 2 });
  }
  yield fadeTo(1, .6); startAct('night');
}

// ======================================================================
// 7. that night. tater's window
// ======================================================================
ACTS.night = function () {
  G.place = 'town'; tod('night', 'night', 'night'); G.power = true; G.townOpen = true; G.fade = 1; G.fadeT = 1; revealAll(-330, X.edge); G.town = [];
  hide(G.june, G.haddock, G.ollie, G.mum); G.S.door = 0; G.S.taterWin = 1; G.S.music = 0; G.S.smoke = 0; G.S.closed = 1;
  placeVi(X.taterHouse - 160, 1); show(G.mayor, X.taterHouse - 220, { follow: G.vi, gap: 60 });
  const tell = G.flags.big === 'tell';
  objective('');
  run(function* () {
    lock(); yield card('that night', '10:47 pm', 2.2); yield fadeTo(0, .8);
    if (tell) {
      G.car = { x: X.taterHouse + 260, f: -1, spin: 0, passenger: false, front: false }; show(G.mooney, X.taterHouse + 190, { f: -1, pose: 'seeds' });
      yield walkTo(G.vi, X.taterHouse + 70, 50); G.vi.f = 1;
      yield say(G.mooney, "evenin', kiddo."); yield say(G.mooney, "she's home. you did that.");
      G.mooney.face = 'sad'; yield say(G.mooney, "wasn't easy for the fairweather girl. her daddy came down to the station."); yield say(G.mooney, "you did right. doesn't always feel like it. g'night, vi.");
      G.mooney.pose = 'tip'; yield secs(.6); yield walkTo(G.mooney, G.car.x - 30, 40); hide(G.mooney); Snd.sfx('cardoor'); yield secs(.5); G.car.tx = X.edge + 400; G.car.sp = 90; Snd.sfx('car');
      G.vi.f = -1; G.vi.gaze = { x: X.taterWin + 27, y: -120 }; yield secs(1);
      yield tween(G.S, 'taterBust', 1, .5); G.tater.face = 'hurt';
      const win = [X.taterWin + 27, -150];
      yield say(G.tater, 'you told them.', { at: win }); yield say(G.tater, 'about june.', { at: win, small: 1 });
      yield say(G.vi, "you'd have gone to aunt bev's.");
      yield say(G.tater, 'YES, vi. that was the PLAN. it was a bad plan. it was MY bad plan.', { at: win });
      yield say(G.tater, "her dad came to the station. you should've seen her face.", { at: win, small: 1 });
      yield secs(.8);
      if (G.flags.ask) yield say(G.tater, 'you asked me this morning. i should have just told you.', { at: win, small: 1 });
      yield say(G.tater, "...you got me out. i know you did. i'm not stupid.", { at: win, small: 1 });
      yield say(G.tater, 'i just needed it to be hers to tell.', { at: win, small: 1 });
      yield think("i saved her. it doesn't feel like saving.", { hold: 2 });
      yield say(G.tater, 'goodnight, vi.', { at: win, small: 1 });
      yield secs(1.2);
      yield say(G.tater, 'hey. you hold your breath when you get scared. you did it at the car. i saw.', { at: win, small: 1 });
      yield say(G.vi, 'did not.', { small: 1 });
      yield say(G.tater, 'your face goes all gray. like a pencil drawing. it is creepy.', { at: win, small: 1 });
      yield say(G.tater, '...goodnight for real.', { at: win, small: 1 }); yield tween(G.S, 'taterBust', 0, .5); G.S.taterWin = 0; Snd.sfx('tick');
      yield secs(1.2); G.car = null;
    } else {
      yield walkTo(G.vi, X.taterHouse + 70, 50); G.vi.f = 1; G.vi.gaze = { x: X.taterWin + 27, y: -120 };
      yield think('her window is lit. there are boxes in it. she is packing.');
      G.spots = [{ id: 'pebble2', x: X.taterWin + 27, y: -112, rx: 44, ry: 40, stand: X.taterHouse + 70, face: 1, inline: true }];
      hint("touch tater's window", () => G.seenSpot && G.seenSpot.pebble2); unlock();
      yield until(() => G.seenSpot && G.seenSpot.pebble2); lock(); G.spots = [];
      G.vi.pose = 'throw'; G.vi.k = 0; yield tween(G.vi, 'k', 1, .2); yield pebble(G.vi.x + 20, -84, X.taterWin + 20, -118, .55, () => Snd.sfx('tink')); G.vi.pose = null;
      yield secs(.6); yield tween(G.S, 'taterBust', 1, .4);
      const win = [X.taterWin + 27, -150];
      yield say(G.tater, 'june told me.', { at: win, small: 1 }); yield say(G.tater, 'she said you knew. and you didn\'t tell.', { at: win, small: 1 });
      yield secs(.6); yield say(G.tater, 'hang on.', { at: win });
      yield tween(G.S, 'taterBust', 0, .3); yield secs(.4);
      // down the trellis, the way she has since we were seven
      show(G.tater, X.taterHouse + 196, { f: -1, pose: 'flail', face: 'grin', oneShoe: false, toast: false, y: -120 });
      yield tween(G.tater, 'y', 0, .7, k => k * k); G.tater.y = 0; Snd.sfx('thump'); kick(G.tater, .25); G.tater.pose = null;
      yield say(G.tater, 'ow.', { small: 1 });
      yield walkTo(G.tater, G.vi.x + 64, 60); G.tater.f = -1;
      G.vi.pose = 'sit'; G.tater.pose = 'sit'; G.tater.f = -1; G.vi.f = 1; G.zoomT = 1.15; G.camLock = G.vi.x + 32;
      G.mayor.follow = null; yield walkTo(G.mayor, G.vi.x - 62, 30); G.mayor.f = 1; G.mayor.pose = 'sit';
      Score.play('end');
      yield say(G.tater, 'i should have told you. about her.', { small: 1 });
      yield say(G.tater, 'i wanted one thing that was just mine. that is a terrible reason.', { small: 1 });
      yield say(G.vi, "it's a pretty good reason.", { small: 1 });
      if (G.flags.promise === 'find') { yield say(G.tater, 'you dug.', { small: 1 }); yield say(G.vi, 'i dug.', { small: 1 }); yield say(G.tater, 'thank you for putting it back.', { small: 1 }); }
      if (!G.flags.ask) yield say(G.tater, "and you didn't even ask me. this morning. you just walked.", { small: 1 });
      yield say(G.tater, "sunday's in three days.", { small: 1 });
      yield say(G.vi, 'three days is a lot of days.', { small: 1 });
      G.tater.face = 'smug'; yield say(G.tater, "you're doing the thing where you're secretly optimistic.", { small: 1 });
      yield say(G.vi, "don't tell anyone.", { small: 1 });
      yield secs(1);
      G.tater.face = 'soft'; yield say(G.tater, 'hey. you hold your breath when you get scared. you did it at the car. i saw.', { small: 1 });
      yield say(G.vi, 'did not.', { small: 1 });
      yield say(G.tater, 'your face goes all gray. like a pencil drawing.', { small: 1 });
      G.tater.face = 'grin'; yield say(G.tater, "it's creepy. i love you. go home.", { small: 1 });
      yield secs(1);
    }
    yield fadeTo(1, .6); startAct('room');
  }());
};

// ======================================================================
// 8. her room. one more breath, just to be sure
// ======================================================================
ACTS.room = function () {
  G.place = 'room'; tod('night', 'none', 'room'); G.power = true; G.S.fire = 0; G.S.deskLamp = 1; G.S.sand = 0; G.S.winOpen = 0; G.fade = 1; G.fadeT = 1;
  for (const a of ALL()) if (a !== G.vi) a.on = false; G.town = [];
  placeVi(-36, -1); G.vi.pose = 'sketch'; G.zoomT = G.zoom = 1; G.S.roomTrace = 0;
  objective('');
  run(function* () {
    lock(); yield card('12:01 am', null, 1.8); yield fadeTo(0, .6);
    yield think('dear nobody.', { hold: 1.3 });
    yield think('today i found out i can see where people have been.');
    yield think("and that my best friend has a girlfriend. i don't know which one is more insane.");
    yield secs(.6); G.vi.pose = null; G.vi.f = 1; G.vi.gaze = { x: 60, y: -120 };
    yield think("there's one place i haven't looked.");
    yield think('here.', { hold: 1.4 });
    G.S.roomTrace = 1; hint('hold the heart', () => G.holding); unlock(); G.stopL = -60; G.stopX = 60;
    G.onRelease = r => { if (r.found.length) return; if (!(G.seen.me && G.seen.back)) muse(['again.', 'all of it. i need to see all of it.'][Math.floor(RT) % 2]); };
    yield until(() => G.seen.me && G.seen.back && !G.holding); lock(); G.onRelease = null;
    yield secs(1.2); G.vi.face = 'wide';
    yield think('that was me.', { hold: 1.6 });
    yield think('12:03. i climbed out of my window.');
    yield think('i came back at 12:29. i stood at the window. which is where i woke up.');
    G.vi.gaze = { x: 30, y: 0 }; G.S.sand = 1; yield secs(1.4);
    yield think('there is sand on my floor.', { hold: 1.6 });
    yield think('the only sand in hollow lake is down by the boathouse.', { hold: 2 });
    G.vi.face = 'flat'; G.vi.gaze = null; Score.play('end');
    yield secs(1); G.vi.clipCol = GRAYV;
    yield think('dear nobody.', { hold: 1.4 });
    yield think('i was asleep.', { hold: 1.8 });
    yield think("...wasn't i?", { hold: 3, slow: 2 });
    yield fadeTo(1, .35); yield secs(1.2);
    yield card('end of chapter one', null, 3); yield secs(.5);
    try { localStorage.removeItem('dn-ch1'); } catch (e) { }
    state = 'end'; G.endShown = RT; Snd.sfx('page');
  }());
};

// ======================================================================
// what the town remembers
// ======================================================================
function remembered() {
  const F = G.flags, out = [];
  out.push(F.mum === 'okay' ? ['you told mum okay. she slept. you didn\'t.', C.mum] : ["you told mum tater didn't do it. she remembered.", C.mum]);
  out.push(F.ask ? ["you asked tater where she was. she said 'i can't'.", C.tater] : ["you didn't ask tater. she noticed. she said thanks.", C.tater]);
  if (F.ollie === 'cool') out.push(["you said 'cool' to ollie bramble. he is still thinking about it.", C.ollie]);
  out.push(F.promise === 'find' ? ['you promised to dig. you dug.', C.tater] : ['you promised to be right here. you were.', C.tater]);
  out.push(F.big === 'tell' ? ["you told deputy mooney. tater is home. june's dad knows.", C.june] : ['you kept their secret. tater leaves on sunday. june owes you everything.', C.june]);
  const extra = [];
  if (G.seen.dance) extra.push("you saw mrs. haddock dance. you'll never tell.");
  if (G.seen.ollie) extra.push('you saw ollie practise saying hi.');
  if (G.seen.mayor) extra.push("you witnessed the mayor's crime.");
  if (G.sketches.includes("the lake, from gran's bench")) extra.push("you sat on gran's bench.");
  return { out, extra };
}
function renderEnd() {
  const c = ctx, t = RT - G.endShown, L = LAY, sz = L.sz, x = L.m + (W > 760 ? W * .14 : 0), mw = Math.min(W - x - L.m, 560); let y = SAFE.t + 70; Pen.boil = Math.floor(RT * 2.5); screenT();
  const row = (s, o, t0, size) => { size = size || sz; let n = (t - t0) * 30; for (const ln of Hand.wrap(c, s, size, mw)) { if (n > 0) Hand.write(c, ln, x, y, size, n, o); n -= ln.length; y += size * 1.12; } };
  row('what hollow lake remembers', {}, .3, Math.round(sz * 1.15)); y += sz * .5;
  const R = remembered(); let tt = 1.2;
  for (const [s, col] of R.out) { if (t > tt) spark(x - 12, y - sz * .3, 4, col, 1); const xx = x; row(s, { col: COL.chalk }, tt, Math.round(sz * .9)); y += sz * .2; tt += .9; }
  if (R.extra.length) { y += sz * .2; for (const s of R.extra) { row(s, { kind: 'pencil' }, tt, Math.round(sz * .8)); tt += .6; } }
  y += sz * .6; row('violet left: ' + Math.round(G.violet * 100) + '%', { col: viCol() }, tt + .4, Math.round(sz * .9));
  y = Math.max(y + sz, H * .84);
  if (t > tt + 1.6) { Hand.write(c, 'chapter two: not drawn yet.', x, y, Math.round(sz * .8), (t - tt - 1.6) * 30, { kind: 'pencil' }); Hand.write(c, 'touch the page to go back to the start.', x, y + sz * 1.1, Math.round(sz * .7), null, { kind: 'pencil', al: .5 + .3 * Math.sin(RT * 2.2) }); }
  drawSoundIcon();
}
