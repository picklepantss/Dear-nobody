'use strict';
// the opening of dear nobody, beat by beat. vi walks down maple street to tater's house.
// narr(...) is vi talking to us. vi(...) is vi out loud (tiny, and it counts). say(who, ...) is anyone else.

// lines she thinks while she walks, and where the street stops her for the next beat
const AMB = [
  { x: 40, text: 'this is maple street.' },
  { x: 170, text: 'and this... is my life.' },
  { x: 290, text: "it's the last day of summer. it smells like cut grass and somebody's barbecue." },
  { x: 700, text: 'tater lives at the end of the block. you will hear her before you see her.' }
];
const STOPS = [{ x: 404, beat: storyOkafor }, { x: 640, beat: storyOkaBye }, { x: 905, beat: storyTater }];
function stepTriggers() {
  const v = G.vi; if (!G.free) return;
  while (G.amb < AMB.length && v.x >= AMB[G.amb].x) { const a = AMB[G.amb++]; if (!G.cap || G.cap.doneT != null || UT - G.cap.t0 > G.cap.typeDur + .6) { narr(a.text); G.cap.doneLater = true; } }
  if (G.cap && G.cap.doneLater === true && UT - G.cap.t0 > G.cap.typeDur + G.cap.read + 1.2) G.cap.doneT = UT;
  const s = STOPS[G.trig]; G.stopAt = s ? s.x : X.edge;
  if (s && v.x >= s.x) { G.trig++; G.free = false; G.hold = false; v.moving = false; G.hint = null; run(s.beat); }
}
function letHerWalk(text) { G.free = true; followVi(1); if (text) { hint(text, () => G.vi.moving); } }

function* storyIntro() {
  const v = G.vi, pig = G.pig, oka = G.oka;
  oka.water = true;
  yield secs(1.4);
  // the door flies open and out she comes
  G.door1 = 1; sfx('bang'); shake(6); puff(X.viDoor + 15, 0, 6, 8); pop('BAM!', X.viDoor + 15, -70, { col: COL.chalk, sz: 1.4 });
  v.born = true; v.x = X.viDoor + 15; v.face = 'flat';
  yield walkTo(v, -60, 80);
  v.gaze = { x: 40, y: -260 }; v.face = 'annoyed'; v.headTilt = -.08;
  yield secs(.7);
  v.headTilt = 0; v.gaze = null; v.toUs = true; v.face = 'flat';
  faceShot(v, 1.9);
  yield narr('okay. hi.');
  yield narr("this is me. vi.");
  shotOn(v.x + 20, -64, 1.05);
  yield secs(.3);
  yield freeze(v, 'VI. 15.\nsays about nine words a day. out loud.'.replace('\n', ' '));
  yield narr('in here, though?');
  faceShot(v, 2.2); G.snap = true;
  yield narr('i never. shut. up.', { big: 1.15 });
  G.snap = false; v.toUs = false;
  G.counter = UT; sfx('pop');
  shotOn(-20, -60, 1.05);
  yield secs(.6);
  // pigeon, out of nowhere
  pig.born = true; pig.sink = 0; jump(pig, 34); sfx('boing'); puff(X.hedge1, -40, 5, 5); G.shake1 = 1.2;
  v.face = 'wide'; jump(v, 18); kick(v, .3); pop('!', v.x + 6, -118, { col: C.vi, sz: 1.6 });
  yield secs(.25); v.tx = v.x - 14; v.sp = 90; v.back = true;
  yield secs(.5); v.back = false; v.f = 1;
  yield say(pig, 'morning. wanna buy a rock?');
  v.face = 'flat';
  yield vi('no.');
  pig.headTilt = .08;
  yield say(pig, "it's a pet rock. it's shy.");
  yield say(pig, 'like you.');
  v.face = 'annoyed'; pig.headTilt = 0;
  yield narr('my little brother, pigeon. nine years old. three businesses. zero permits.');
  yield freeze(pig, 'PIGEON. 9. future billionaire. or future jail.');
  pig.pose = 'palm'; pig.face = 'smug';
  yield say(pig, "or. five bucks, and i don't tell mom about the diary.");
  v.face = 'wide'; kick(v, .3); sfx('gulp');
  yield secs(.7);
  v.pose = 'give'; v.bill = true; v.face = 'annoyed';
  yield secs(.6);
  v.bill = false; pig.pose = 'cash'; v.pose = 'idle'; sfx('pop');
  yield say(pig, 'pleasure doing business.');
  // down he goes, like a gopher
  pig.sinkTo = 80; sfx('whoosh'); G.shake1 = 1;
  yield secs(.3); pig.born = false;
  yield narr("he's bluffing. nobody knows about the diary.");
  v.toUs = true; faceShot(v, 1.7);
  yield narr('i mean it. nobody.');
  v.toUs = false;
  letHerWalk('hold anywhere to walk');
}

function* storyOkafor() {
  const v = G.vi, oka = G.oka, gus = G.gus;
  shotOn((v.x + oka.x) / 2 + 10, -80, .92);
  oka.lookX = 0;
  yield narr('mr. okafor. waters his lawn every single morning.');
  yield narr('in a three-piece suit.');
  oka.headTilt = .12; kick(oka, -.1);
  yield say(oka, 'good morning, violet.');
  oka.headTilt = 0;
  yield vi('morning.');
  yield narr('nobody knows why. i have theories.');
  const th = ['spy.', 'goes to a wedding. every day.', 'the lawn is his boss.'];
  for (let i = 0; i < th.length; i++) { G.doodles.push({ text: th[i], x: oka.x - 60 + i * 52, y: -190 - (i % 2) * 26, w: 14 + th[i].length * 2.6, rot: (i - 1) * .08, t0: UT, seed: 40 + i }); sfx('tick'); yield secs(.55); }
  yield { tap: 1, t0: UT, auto: 2 };
  G.doodles = [];
  // here comes gus
  gus.born = true; gus.x = 790; gus.mode = 'ride'; gus.face = 'grin'; gus.zip = true;
  shotOn(560, -90, .78);
  sfx('roll'); say(gus, 'VI!!! WATCH THIS!!', { nowait: true });
  gus.tx = 640; gus.sp = 150;
  yield until(() => gus.tx == null);
  // the ollie
  gus.board = false; gus.mode = 'air'; gus.zip = false; jump(gus, 56); sfx('jump'); gus.tx = 548; gus.sp = 96; gus.spin = 0;
  G.board = { x: 640, y: -6, vx: -170, vy: -160, rot: 0, vr: -9, stopX: v.x + 18 };
  gus.spinV = -14;
  yield until(() => !gus.air);
  gus.spinV = 0;
  gus.mode = 'stuck'; gus.x = X.hedge2; gus.spin = 0; gus.kick = true; G.shake2 = 2.2; sfx('crash'); shake(8); puff(X.hedge2, -40, 8, 7);
  pop('CRUNCH', X.hedge2, -96, { col: C.gus, sz: 1.3 });
  yield until(() => G.board.vx === 0);
  sfx('tink'); kick(v, -.15); v.face = 'flat';
  yield secs(.6);
  gus.kick = false;
  yield say(gus, '...basically landed it.');
  oka.hoseBack = true; sfx('spray'); gus.kick = true;
  yield secs(.5);
  yield say(oka, 'good morning, augustus.');
  yield say(gus, 'morning, mr. okafor!');
  v.toUs = true; faceShot(v, 1.6);
  yield narr('gus. has skateboarded since fourth grade.');
  yield narr('has landed nothing. ever.');
  v.toUs = false; oka.hoseBack = false; gus.kick = false;
  G.board.stopX = null; G.board = null;
  letHerWalk();
}

function* storyOkaBye() {
  const v = G.vi, oka = G.oka;
  shotOn((v.x + oka.x) / 2, -80, .82);
  yield say(oka, 'big night tonight, violet.');
  v.f = -1; v.face = 'wide'; kick(v, .25); pop('?', v.x, -118, { col: C.vi });
  yield secs(.5);
  oka.wink = true; sfx('tick');
  yield secs(.8);
  oka.wink = false;
  yield narr("big night? what's tonight?");
  v.toUs = true; faceShot(v, 1.7);
  yield narr('...okay. creepy. moving on.');
  v.toUs = false; v.f = 1; v.face = 'flat';
  letHerWalk();
}

function* storyTater() {
  const v = G.vi, t = G.tater;
  shotOn(v.x - 10, -84, .8);
  v.gazeAt = () => ({ x: WIN.x0 + 26, y: WIN.y1 - 10 });
  yield narr("and this is tater's house.");
  yield narr('tater is my best friend. tater is a human firework.');
  yield narr('somebody in this friendship has to be.');
  yield vi('tater?');
  yield secs(1.1);
  v.gazeAt = null; v.toUs = true;
  yield narr('...that was me yelling.');
  v.toUs = false; v.gazeAt = () => ({ x: WIN.x0 + 26, y: WIN.y1 - 10 });
  // you help: tap the window, she throws a pebble
  let hit = false;
  spot(WIN.x0 + 27, (WIN.y0 + WIN.y1) / 2, 34, () => { hit = true; });
  hint('tap the window');
  yield until(() => hit);
  G.hint = null; v.pose = 'up'; kick(v, .2); sfx('whoosh');
  let landed = false; G.pebble = { x0: v.x + 20, y0: -84, x1: WIN.x0 + 22, y1: WIN.y0 + 22, t: 0, T: .45, done: () => { landed = true; sfx('tink'); } };
  yield until(() => landed);
  v.pose = 'idle';
  yield secs(.45);
  // the window flies open
  G.win = 1; sfx('bang'); shake(5); G.catGone = true;
  t.born = true; t.inWin = true; t.x = WIN.x0 + 26; t.y = WIN.y1 + 50; t.f = -1; t.pose = 'flail'; t.face = 'wide'; t.brush = true; jump(t, 10);
  G.cat = { x: WIN.x1 - 8, y: WIN.y1, vx: -40, vy: -260, rot: 0, vr: -5, f: -1, air: true, puff: true };
  sfx('meow'); pop('MRRAOW?!', WIN.x1 + 10, WIN.y0 - 10, { sz: .9 });
  yield secs(.4);
  t.face = 'grin';
  yield say(t, 'VI!!! HI!!! ONE SEC!!');
  yield say(t, "I'M COMING!!!");
  t.born = false; t.brush = false; G.win = 0; sfx('bang'); shake(4);
  G.cat.puff = false; G.cat.walk = false;
  yield secs(.55);
  // what it sounds like when tater gets ready
  sfx('crash'); shake(10); pop('THUD', WIN.x0 - 20, -160, { sz: 1.3, rot: -.2 });
  yield secs(.45);
  sfx('crash'); shake(12); pop('CRASH!', WIN.x1 + 30, -110, { sz: 1.5, col: C.tater, rot: .15 });
  yield secs(.5);
  sfx('bang'); shake(6); pop('clonk', X.tDoor + 20, -40, { sz: .9, rot: -.1 });
  yield secs(.4);
  say(t, "I'M OKAY!!", { at: [X.tDoor + 70, -120], nowait: true });
  yield secs(.9);
  G.cat.walk = true; G.cat.f = -1;
  v.toUs = true; v.gazeAt = null; faceShot(v, 1.9);
  yield narr("she's coming.");
  v.toUs = false; shotOn(v.x - 30, -70, .85);
  yield secs(.5);
  // the door blasts open
  G.door2 = 1; sfx('bang'); shake(9); puff(X.tDoor + 15, 0, 8, 9); pop('BAM!', X.tDoor + 15, -84, { sz: 1.5 }); G.flash = UT;
  t.born = true; t.inWin = false; t.y = 0; t.x = X.tDoor + 15; t.f = 1; t.pose = 'carry'; t.oneShoe = true; t.toast = true; t.face = 'grin'; t.zip = true;
  t.tx = v.x + 95; t.sp = 300; sfx('whoosh');
  kick(v, .2); v.face = 'wide';
  yield until(() => t.tx == null);
  // overshoot. skid. back up
  t.zip = false; sfx('skid'); puff(t.x, 0, 6, 6); kick(t, -.3); t.headTilt = -.15;
  yield secs(.25);
  t.headTilt = 0; t.back = true; t.tx = v.x + 58; t.sp = 120;
  yield until(() => t.tx == null);
  t.back = false; t.f = -1; v.face = 'flat';
  yield say(t, 'MORNING!');
  t.toast = false; t.pose = 'hop';
  yield freeze(t, 'TATER. 15. has a plan for everything. every plan is bad.');
  // walk and talk. tater hops into her shoe the whole way
  yield* walkAndTalk();
}

function* walkAndTalk() {
  const v = G.vi, t = G.tater;
  t.withVi = true; followVi(.95);
  v.tx = 1150; v.sp = 26; t.gazeAt = () => ({ x: v.x, y: -80 });
  t.carried = true; t.moving = true;
  G.walkTalk = true;
  yield say(t, "okay. don't be mad.");
  yield narr("every bad day of my life started with 'okay, don't be mad.'");
  yield say(t, "you know the summer's end fair? tonight?");
  yield say(t, 'and the talent show? and how you have, like, the best voice in this entire town?');
  v.toUs = true;
  yield narr('i sang in the shower one time. she heard it through a wall.');
  v.toUs = false;
  // the shoe goes on
  t.pose = 'jazz'; t.oneShoe = false; sfx('pop'); kick(t, .3); jump(t, 12); pop('ha!', t.x + 10, -140, { col: C.tater, sz: 1 });
  yield say(t, 'so i signed you up!!');
  // vi stops dead. tater does not
  G.walkTalk = false; v.tx = null; v.moving = false; v.pose = 'statue'; v.face = 'wide'; t.carried = false;
  sfx('scratch'); shake(5); faceShot(v, 2.1); G.snap = true; pop('!!!', v.x + 6, -122, { col: C.vi, sz: 1.5 });
  t.tx = t.x + 60; t.sp = 70; t.pose = 'idle';
  yield secs(.9);
  G.snap = false;
  yield vi('what.');
  shotOn((v.x + t.x) / 2 + 20, -70, .9);
  t.back = true; t.tx = v.x + 58; t.sp = 140;
  yield until(() => t.tx == null);
  t.back = false; t.f = -1; t.pose = 'jazz'; t.face = 'grin';
  yield say(t, "SURPRISE!! eight o'clock. main stage.");
  yield say(t, "you're on right between the yo-yo kid and the goat.");
  v.toUs = true;
  yield narr("there's a goat.");
  v.toUs = false; v.pose = 'idle'; v.face = 'annoyed';
  yield vi('no.');
  t.pose = 'point'; t.f = 1;
  yield say(t, 'too late! i already made the poster!');
  // the poster
  shotOn(X.pole, -130, 1.5);
  yield secs(.9);
  yield narr('she put a heart on my name. in permanent marker.');
  shotOn((v.x + X.pole) / 2, -80, .95);
  v.toUs = true;
  yield narr('okay. new plan. i move to a different country.');
  v.toUs = false;
  t.pose = 'flail'; t.f = -1;
  yield say(t, "bike! gotta get my bike! don't move! i know you!");
  t.zip = true; t.tx = X.tDoor + 15; t.sp = 280; sfx('whoosh'); puff(t.x, 0, 5, 6); t.withVi = false; t.gazeAt = null;
  yield secs(.6);
  narr("...i'm moving. i'm definitely moving.");
  yield until(() => t.tx == null);
  t.born = false; G.door2 = 0; sfx('bang');
  // and then: something folded under the poster, with her name on it
  shotOn((v.x + X.pole) / 2 + 10, -90, 1.1);
  yield secs(.6);
  sfx('glit');
  let took = false; spot(X.pole, -80, 22, () => { took = true; });
  v.gazeAt = () => ({ x: X.pole, y: -80 });
  yield narr('...huh.');
  hint('tap the note', () => took);
  yield until(() => took);
  G.hint = null;
  yield walkTo(v, X.pole - 30, 70);
  G.noteTaken = true; v.pose = 'note'; v.gazeAt = () => ({ x: v.x + 30, y: -60 }); sfx('page');
  shotOn(v.x + 10, -70, 1.35);
  yield secs(.5);
  G.note = { t0: UT, text: ['dear vi,', 'last night you wrote: "i wish, just once, i could say it out loud."', "tonight's your once.", '— nobody'] };
  Music.duck = .35;
  yield { tap: 1, t0: UT, auto: 11 };
  G.note = null; Music.duck = 1;
  yield narr('i wrote that last night. in my diary.');
  yield narr('my diary lives inside a sock. inside my mattress.');
  yield narr('nobody has ever read it.');
  v.pose = 'idle'; v.gazeAt = null;
  yield secs(.4);
  v.toUs = true; faceShot(v, 2); v.face = 'wide';
  yield narr('...wait.');
  v.face = 'flat';
  yield narr('was it you?', { big: 1.3, col: C.vi });
  yield secs(1.4);
  G.endT = UT; state = 'end'; sfx('glit');
}
