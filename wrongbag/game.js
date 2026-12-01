'use strict';
// DEAR NOBODY. page one: THE WRONG BAG.
// 11:41 pm. vi is out when she shouldn't be, holding a bag that isn't hers. inside: a rubber chicken, a walkie-talkie,
// and a tape that says DON'T PLAY THIS. somebody in an orange coat wants it back.
//
// how it plays: hold anywhere to run, let go to stop. the flashlight is sketched in pencil before it lands, the way the
// world always is: pencil is what's about to be real. be somewhere else when it turns real, or let go behind something.
// twinkling things can be messed with. getting caught costs two seconds, never more.

const cvs = document.getElementById('game'), ctx = cvs.getContext('2d'); Pen.c = ctx;
let W = 0, H = 0, DPR = 1, K = 1, GY = 0, RT = 0, paper = null, state = 'title', LAY = {}, SAFE = { t: 0, b: 0, l: 0, r: 0 }, G = null;
const GLIT = [COL.chalk, COL.pink, COL.chalk, COL.blue, COL.gold, COL.chalk, COL.leo];
const RUN = 122, COAT_SPEED = 50, FAST = new URLSearchParams(location.search);
const SAID_COL = { vi: COL.pink, leo: COL.leo, coat: COL.coat };

// ---------- the little story machine: a beat is a generator that yields "wait until this is true" ----------
let cur = null, waitFn = null;
function run(gen) { cur = gen(); waitFn = null; }
function stepStory() { let n = 0; while (cur && n++ < 20) { if (waitFn && !waitFn()) return; const r = cur.next(); if (r.done) { cur = null; waitFn = null; } else waitFn = r.value || null; } }
const secs = s => { const t = RT + s; return () => RT >= t; };
const readT = s => .9 + s.length * .052;
function say(a, text, o) { o = o || {}; const s = { a, text, t0: RT, dur: o.dur || readT(text), col: o.col, at: o.at, walkie: o.walkie }; G.said = G.said.filter(q => q.a !== a || q.walkie !== s.walkie); G.said.push(s); if (o.walkie) Snd.sfx('kssh'); if (a && a.talkT != null) { a.talkT = RT; a.talkDur = Math.min(s.dur, 2.2); } return secs(s.dur + .15); }
function walkie(text, o) { const v = G.vi; return say({ id: 'walkie' }, text, Object.assign({ walkie: true, col: COL.coat, at: () => [v.x - 4 * v.f, -112] }, o || {})); }
function diary(text, kind, col) { D.push({ text, kind: kind || 'chalk', t0: RT, dur: Math.max(.5, text.length * .035), col }); if (D.length > 3) D[D.length - 4].fade = D[D.length - 4].fade || RT; return secs(.3 + text.length * .035); }
let D = [];
function hint(text, done, after) { G.hint = { text, done, after: after ? RT + after : 0 }; }

function newGame() {
  G = { vi: mkActor('vi', 0, { born: true, p: 0, face: 'flat' }), bean: mkActor('leo', 0, { f: 1, face: 'grin', onBoard: true }), coat: mkActor('coat', -330, { f: 1, born: true }),
    cam: 0, viewW: W / K, said: [], sparks: [], drops: [], hint: null, lock: true, holding: false, stopX: null, chase: false, beam: null, beamNext: 0, caught: 0,
    hidden: false, distract: 0, wide: [], cp: null, fails: 0, streak: 0, scene: 'street', bagN: 0, bagOpen: 0, pop: [], sprink: 0, alarm: 0, gate: 0, chicken: null,
    clock: '11:41 pm', fade: 0, worldAl: 0, endT: 0, taps: [], light: 1, beanIn: false };
  G.coat.speed = COAT_SPEED; G.vi.crouch = 0; G.bean.crouch = 0;
  D = []; buildWorld(); G.cam = -G.viewW * .36; Snd.chase(false);
  const at = FAST.get('at');
  if (at === 'fence') { G.wide.forEach(w => w.done = true); G.vi.x = 1180; G.bean.born = true; G.bean.p = 1; G.bean.x = 1130; G.beanIn = true; startChase(); for (const it of ITEMS) it.r = 1; checkpoint(); }
  else if (at === 'laundry') { G.vi.x = 1420; G.bean.born = true; G.bean.p = 1; G.beanIn = true; run(laundry); }
  else if (at === 'hedge') { G.vi.x = 540; startChase(); for (const it of ITEMS) it.r = 1; checkpoint(); }
  else run(opening);
}

// ---------- the world ----------
function buildWorld() {
  ITEMS.length = 0;
  for (let x = -280; x < X.edge; x += 110) item(x, x + 110, p => Pen.line([x, 0, Math.min(X.edge, x + 110), 0], { w: 2.5, seed: x | 0, j: .9, p, al: .92 }), .6);
  item(-90, 90, p => busStop(X.stop, p), 1.2);
  item(-260, -120, p => house(-280, 150, 104, 50, p, { win: [[30, 84, 30, 26, 0], [96, 84, 30, 26, 0]] }));
  item(150, 200, p => lamp(170, p), .8);
  item(210, 380, p => { tree(250, 128, 44, p, 250); house(300, 130, 92, 44, p, { win: [[24, 74, 28, 24, 1]] }); });
  item(X.sprink - 80, X.sprink + 80, p => { house(X.sprink - 60, 160, 118, 54, p, { door: 66, win: [[18, 96, 30, 26, 0], [112, 96, 30, 26, 0]] }); });
  item(X.hedge - 120, X.hedge + 100, p => { tree(X.hedge + 70, 150, 54, p, 777); lamp(X.hedge - 110, p, true); });
  item(820, 940, p => house(820, 120, 100, 46, p, { win: [[24, 80, 28, 24, 1], [72, 80, 28, 24, 0]] }));
  item(1040, 1100, p => lamp(1060, p, Math.sin(RT * 17) > -.7), .8);
  item(1100, 1240, p => tree(1190, 140, 50, p, 1190));
  item(X.laund, X.laund + 230, p => drawLaundromat(X.laund, p), 1.4);
  // the front layer: things she can be behind
  item(X.sprink - 70, X.sprink + 70, p => drawSprinkler(X.sprink, p, G.sprink > RT ? 1 : clamp(1 - (RT - G.sprink), 0, 1)), .8, true);
  item(X.cans - 30, X.cans + 30, p => drawCans(X.cans, p, 300), .8, true);
  item(X.hedge - 50, X.hedge + 50, p => drawHedge(X.hedge, 92, 62, p), 1, true);
  item(X.car - 60, X.car + 60, p => drawCar(X.car, p, G.alarm > RT), 1, true);
  item(X.bins - 30, X.bins + 30, p => drawCans(X.bins, p, 1130), .8, true);
  item(X.fence - 70, X.fence + 70, p => drawFence(X.fence, p, G.gate), 1.2, true);
  // where the flashlight is guaranteed to sweep the whole street: one per hiding place
  G.wide = [
    { at: 150, cov: COVERS[0], warn: 1.9, hint: 'let go behind the trash cans' },
    { at: 600, cov: COVERS[1], warn: 1.7, hedge: true },
    { at: 835, cov: COVERS[2], warn: 1.5 },
    { at: 1010, cov: COVERS[3], warn: 1.35 }
  ];
}

// ---------- the chase ----------
function startChase() { G.chase = true; G.lock = false; G.coat.x = G.vi.x - 300; G.beamNext = RT + 2.6; Snd.chase(true); }
function checkpoint(extra) { const v = G.vi; G.cp = Object.assign({ x: v.x, coatX: G.coat.x, bean: G.beanIn, beanX: G.bean.x, wide: G.wide.map(w => !!w.done), beat: null, clock: G.clock }, extra || {}); G.streak = 0; }
function restore() {
  const v = G.vi, cp = G.cp; G.caught = 0; G.beam = null; v.x = cp.x; v.vx = 0; v.face = 'flat'; v.crouch = 0; G.coat.x = cp.coatX; G.coat.aim = 0; G.coat.moving = false; G.hidden = false;
  G.beanIn = cp.bean; G.bean.born = cp.bean; G.bean.p = 1; G.bean.x = cp.beanX; G.bean.face = 'grin'; G.distract = 0; G.alarm = 0; G.sprink = 0; G.chicken = null; G.hint = null; G.coat.speed = COAT_SPEED; G.coatStop = null; G.camBias = 0; G.gateT = 0; G.gate = 0; G.auto = false; G.freeze = false; v.pose = 'idle'; G.bean.pose = 'idle';
  G.wide.forEach((w, i) => w.done = cp.wide[i]); G.said = []; G.clock = cp.clock; G.stopX = null; G.lock = false; G.chase = true; cur = null; waitFn = null;
  G.beamNext = RT + 1.6; G.taps = []; G.noSpots = false; Snd.sfx('page'); D = D.filter(r => !r.again); diary(pick(['(again.)', '(okay. again.)', '(that did not happen.)']), 'pencil'); D[D.length - 1].again = true;
  if (cp.beat) run(cp.beat);
}
const pick = a => a[Math.floor(Math.random() * a.length)];
function caught(why) {
  if (G.caught) return; G.why = why; const v = G.vi; G.caught = RT; G.fails++; G.streak++; v.face = 'wide'; v.vx = 0; v.moving = false; Snd.sfx('caught'); cur = null; waitFn = null; G.hint = null;
  G.coat.moving = false; say(v, pick(['cool. cool cool cool.', 'i would like to speak to my lawyer.', 'in my defense, i panicked.', 'this is fine.', 'i was never here.']), { dur: 1.6 });
  if (G.beanIn) setTimeout(() => G && G.caught && say(G.bean, pick(['i\'m with her. i mean i\'m not. hi.', 'we come in peace.', 'BEAN IS NOT MY REAL NAME.']), { dur: 1.4 }), 500);
}
function fireBeam(kind, a, b, warn, lit) { G.beam = { kind, a, b, t0: RT, warn, lit: lit || 1.15 }; Snd.sfx('click'); }
function stepChase(dt) {
  const v = G.vi, c = G.coat;
  if (G.caught) { if (RT - G.caught > 2.1) restore(); return; }
  const busy = G.distract > RT;
  if (!busy && !G.freeze) { c.x += c.speed * dt; c.moving = true; c.x = Math.max(c.x, v.x - 440); } else c.moving = false;
  if (G.coatStop != null) c.x = Math.min(c.x, G.coatStop);
  if (c.x > v.x - 38 && !G.freeze) { caught('grab'); return; }
  // the scripted sweeps, one per hiding place
  for (const w of G.wide) if (!w.done && v.x > w.at) {
    w.done = true; if (busy && !w.hedge) continue; // you messed with something: he missed this one
    if (w.hedge) G.distract = 0;
    if (G.beam) G.beam = null;
    fireBeam(w.hedge ? 'hedge' : 'wide', v.x - 330, v.x + 520, w.warn + Math.min(.6, G.streak * .2), 1.5);
    if (w.hint) hint(w.hint, () => G.hidden || !G.beam, 0);
    if (w.hedge) { checkpoint({ x: 540, coatX: 240, wide: G.wide.map((q, i) => i < 1) }); G.cp.wide[1] = false; }
  }
  // the little sweeps in between: it lands where she's going to be. stop if you're running, run if you've stopped
  if (!G.beam && !busy && RT > G.beamNext && !G.freeze && !G.noSpots) {
    const ahead = G.wide.some(w => !w.done && w.at - v.x < 190 && w.at > v.x);
    if (!ahead) { if (!G.spotHinted) { G.spotHinted = true; hint('pencil = where the light lands. don\'t be there.', () => !G.beam); } const warn = 1.0 + Math.min(.6, G.streak * .2), cx = v.x + v.vx * warn * .9; fireBeam('spot', cx - 62, cx + 62, warn, 1.05); if (G.beanIn && Math.random() < .45) say(G.bean, pick(['i\'m a bush. i\'m a bush.', 'should we split up? that always works in movies.', 'my mom thinks i\'m asleep!', 'is he SKIPPING?']), { dur: 1.5 }); }
    else G.beamNext = RT + .5;
  }
  const B = G.beam;
  if (B) {
    const t = RT - B.t0; c.aim = approach(c.aim || 0, -.05, dt * 2);
    if (t > B.warn && t < B.warn + B.lit) {
      if (!B.on) { B.on = true; Snd.sfx('thunk'); }
      const inside = B.kind !== 'intro' && v.x > B.a - 6 && v.x < B.b + 6;
      if (inside && !G.hidden) { caught('beam:' + B.kind); return; }
      if (inside && G.hidden && B.kind !== 'spot' && !B.close) { B.close = true; Snd.sfx('heart'); }
    }
    if (t > B.warn + B.lit) {
      if (B.kind === 'hedge' && !B.done) { B.done = true; G.beam = null; run(hedgeBeat); return; }
      G.beam = null; G.beamNext = RT + 2.6 + Math.random() * 1.2;
      if (B.close && B.kind === 'wide') { const C = coverAt(v.x); if (C && C.kind === 'car' && !G.said.length) say(v, '(nobody look at me.)'); }
    }
  }
}

// ---------- the beats ----------
function* opening() {
  const v = G.vi; G.lock = true; v.x = 0; v.f = 1; G.drawVi = RT; G.bagOpen = .01;
  G.taps.push({ id: 'bag', pos: () => [v.x + 30, -16], r: 34, on: () => { if (G.bagN >= 3) return; G.bagN++; Snd.sfx('rustle'); G.pop.push({ n: G.bagN, t: RT }); if (G.bagN >= 3) G.taps = G.taps.filter(t => t.id !== 'bag'); } });
  yield secs(.8); yield diary('dear nobody.');
  yield secs(.5); yield diary("it's 11:41 pm. i'm not supposed to be out.");
  yield secs(.6); yield diary('and this is not my bag.');
  hint('touch the bag', () => G.bagN > 0, 1);
  yield () => G.bagN >= 1; Snd.sfx('squeak'); yield say(v, '...a rubber chicken.');
  hint('again', () => G.bagN > 1, 1.2);
  yield () => G.bagN >= 2; yield say(v, 'a walkie-talkie. who even has these.');
  yield () => G.bagN >= 3; G.taps = G.taps.filter(t => t.id !== 'bag');
  v.face = 'annoyed'; yield say(v, "a tape that says don't play this.");
  yield secs(.6); v.face = 'wide';
  G.walkieLive = RT; yield walkie('kssh. whoever took my bag.');
  yield walkie('i can see you.');
  // the light finds her. the first one is free
  G.coat.x = -310; G.coat.born = true; fireBeam('intro', -60, 120, 1.4, 1.6); G.clockPulse = RT;
  yield secs(2.2); v.face = 'flat'; yield say(v, 'nope.', { dur: .8 });
  G.bagOpen = 0; G.pop = []; startChase(); checkpoint({ x: 0, coatX: -300 });
  hint('hold anywhere to run', () => v.x > 60, 0);
  yield () => v.x > 60;
  yield walkie('bring it back by midnight. or else.');
}
function* hedgeBeat() {
  const v = G.vi, b = G.bean; G.freeze = true; G.lock = true; G.beam = null;
  b.born = true; b.p = 1; b.x = X.hedge + 16; b.y = 0; b.onBoard = false; b.f = -1; b.face = 'grin'; b.peek = RT; Snd.sfx('rustle');
  yield secs(.4); yield say(b, 'occupied.');
  v.face = 'wide'; yield say(v, 'BEAN??');
  yield say(b, 'shh. i live here now.');
  v.face = 'annoyed'; yield say(v, 'since when?');
  yield say(b, 'since my mom found the thing. long story. why are we whispering?');
  G.walkieLive = RT; yield walkie('i can hear you whispering.');
  b.face = 'wide'; yield say(b, "who's the marshmallow?");
  v.face = 'flat'; yield say(v, 'no idea. RUN.', { dur: 1 });
  b.peek = 0; b.onBoard = true; b.f = 1; b.x = v.x - 40; G.beanIn = true; G.freeze = false; G.lock = false; v.face = 'flat'; b.face = 'grin';
  G.coat.x = v.x - 300; G.beamNext = RT + 2.4; checkpoint();
  G.sparkHint = true;
}
function* fenceBeat() {
  const v = G.vi, b = G.bean, c = G.coat; G.lock = true; G.freeze = true; G.noSpots = true; G.beam = null; G.clock = '11:52 pm';
  yield secs(.3); v.face = 'annoyed'; yield say(v, 'locked. obviously.');
  b.pose = 'flail'; yield say(b, 'i got this. i got this.', { dur: 1.2 }); b.pose = 'idle';
  // here he comes. you see him this time
  c.x = v.x - 330; G.freeze = false; c.speed = 60; G.coatStop = v.x - 175; G.camBias = -105;
  G.walkieLive = RT; yield walkie('end of the road, bag thief.');
  v.face = 'annoyed'; yield say(v, "YOU'RE the bag thief!", { dur: 1.2 });
  fireBeam('fence', v.x - 90, v.x + 60, 3.4 + Math.min(1.2, G.streak * .4), 1.4);
  G.chicken = { state: 'held', t: RT };
  G.taps.push({ id: 'chicken', screen: () => [W - 64 - SAFE.r, H - 74 - SAFE.b], r: 56, on: throwChicken });
  hint('throw the chicken! (touch it)', () => G.chicken && G.chicken.state !== 'held', .4);
  yield () => G.chicken && G.chicken.state === 'landed';
  yield secs(.4); c.aim = .5; yield say(c, '...is that a chicken?', { col: COL.coat });
  b.face = 'smile'; b.f = 1; yield say(b, 'oh. it says PUSH.');
  G.gateT = RT; Snd.sfx('creak');
  yield secs(.7); v.face = 'annoyed'; yield say(v, 'bean.', { dur: .9 });
  b.face = 'grin'; yield say(b, 'what.', { dur: .9 });
  yield say(c, 'hey. HEY!', { col: COL.coat, dur: 1 });
  G.auto = true; G.stopX = null; c.speed = 45; G.coatStop = null; G.camBias = 0;
  yield () => v.x > X.laund + 40;
  G.auto = false; G.lock = true; Snd.chase(false); G.fadeT = RT; Snd.sfx('door');
  yield secs(.9); run(laundry);
}
function throwChicken() {
  const v = G.vi, ch = G.chicken; if (!ch || ch.state !== 'held') return;
  if (G.beam && RT - G.beam.t0 > G.beam.warn) return; // too late
  ch.state = 'fly'; ch.t = RT; ch.x0 = v.x - 4; ch.x1 = v.x - 115; G.taps = G.taps.filter(t => t.id !== 'chicken'); v.pose = 'up'; setTimeout(() => G && (G.vi.pose = 'idle'), 500);
  Snd.sfx('swish'); burst(W - 64, H - 74, 18);
}

function* laundry() {
  const v = G.vi, b = G.bean; G.scene = 'laundry'; G.lock = true; G.chase = false; G.beam = null; G.said = []; G.hint = null; G.taps = []; G.clock = '11:58 pm';
  v.x = 0; b.x = 46; v.f = 1; b.f = -1; b.born = true; b.onBoard = false; v.crouch = 1; b.crouch = 1; v.face = 'flat'; b.face = 'flat'; G.cam = -G.viewW * .5; G.coat.born = false;
  G.fadeT = 0; G.inT = RT; D = [];
  yield secs(1.2); yield diary("(we're hiding in a laundromat. at midnight. this is my life now.)", 'pencil');
  yield secs(.4); b.face = 'grin'; yield say(b, "okay. what's IN the bag.");
  v.face = 'flat'; G.tapeOut = RT; yield say(v, "it says don't play this.");
  b.face = 'smile'; yield say(b, "so we're playing it.");
  G.taps.push({ id: 'tape', pos: () => [23, -86], r: 30, on: () => { G.tapeIn = RT; Snd.sfx('clunk'); } });
  hint('touch the tape', () => G.tapeIn, 1);
  yield () => G.tapeIn; G.taps = []; b.pose = 'idle';
  yield secs(1); Snd.sfx('hiss');
  // the tape. somebody reading her diary out loud. in orange.
  yield secs(.8); G.tapeVoice = true;
  yield diary('"dear nobody."', 'chalk', COL.coat);
  v.face = 'wide';
  yield secs(.5); yield diary('"today i got detention for having a face."', 'chalk', COL.coat);
  yield secs(.6); yield say(v, "...that's my diary.");
  b.face = 'wide'; yield say(b, 'you keep a DIARY?');
  v.face = 'annoyed'; yield say(v, 'not the point, bean.');
  yield secs(.2); yield diary('"also. i think bean is—"', 'chalk', COL.coat);
  Snd.sfx('clunk'); G.tapeVoice = false; v.pose = 'up'; v.face = 'wide'; yield secs(.6); v.pose = 'idle';
  b.face = 'wide'; yield say(b, 'bean is WHAT.');
  v.face = 'flat'; yield say(v, 'nothing. bean is nothing.', { dur: 1.6 });
  yield secs(.8);
  G.walkieLive = RT; v.face = 'wide'; b.face = 'wide';
  yield walkie('hi, vi.', { dur: 1.6 });
  yield walkie('you have my bag. i have your diary.', { dur: 2.4 });
  G.windowBeam = RT; Snd.sfx('thunk');
  yield secs(.9); yield walkie('dryer four looks comfy.', { dur: 2.2 });
  yield secs(.6); v.lookAtYou = true; v.face = 'flat';
  yield diary('(dear nobody. ...help?)', 'pencil');
  yield secs(3.2); G.endT = RT; state = 'end'; Snd.sfx('page');
}

// ---------- input: hold to run. a touch that starts on something you can mess with does that instead ----------
const toWorld = (px, py) => [G.cam + px / K, (py - GY) / K];
function tapAt(px, py) {
  const [wx, wy] = toWorld(px, py); let best = null, bd = 1;
  for (const t of G.taps) { let d; if (t.screen) { const s = t.screen(); d = Math.hypot(px - s[0], py - s[1]) / t.r; } else { const P = t.pos(); d = Math.hypot(wx - P[0], wy - P[1]) / t.r; } if (d < bd) { bd = d; best = t; } }
  return best;
}
function mischief(wx, wy) {
  const v = G.vi;
  if (G.chase && !G.caught && G.sprink < RT && Math.abs(wx - X.sprink) < 48 && wy > -55 && wy < 16 && Math.abs(v.x - X.sprink) < 300 && !G.sprinkUsed) {
    G.sprinkUsed = true; G.sprink = RT + 3.2; G.distract = RT + 3.4; G.beam = null; Snd.sfx('spray'); G.coat.wet = 1; setTimeout(() => G && G.chase && say(G.coat, 'AUGH. a SPRINKLER? in december?', { col: COL.coat }), 300); return true;
  }
  if (G.chase && !G.caught && Math.abs(wx - X.car) < 60 && wy > -62 && wy < 8 && Math.abs(v.x - X.car) < 300 && !G.alarmUsed) {
    G.alarmUsed = true; G.alarm = RT + 3.4; G.distract = RT + 3.2; G.beam = null; Snd.sfx('alarm'); setTimeout(() => G && G.chase && say(G.coat, 'not my car. NOT MY CAR.', { col: COL.coat }), 300); return true;
  }
  return false;
}
function down(px, py, id) {
  Snd.wake();
  if (px < 56 + SAFE.l && py < 56 + SAFE.t) { Snd.setOn(!Snd.on); return; }
  if (state === 'title') { state = 'play'; Snd.sfx('page'); newGame(); return; }
  if (state === 'end') { if (RT - G.endT > 2) { state = 'play'; Snd.sfx('page'); newGame(); } return; }
  const t = tapAt(px, py); if (t) { burst(px, py, 16); Snd.sfx('glit'); t.on(); return; }
  const [wx, wy] = toWorld(px, py); if (mischief(wx, wy)) { burst(px, py, 24); Snd.sfx('glit'); return; }
  G.holding = id;
}
function up(id) { if (G && G.holding === id) G.holding = false; }
cvs.addEventListener('pointerdown', e => { e.preventDefault(); cvs.setPointerCapture && cvs.setPointerCapture(e.pointerId); down(e.clientX, e.clientY, e.pointerId); });
cvs.addEventListener('pointerup', e => up(e.pointerId)); cvs.addEventListener('pointercancel', e => up(e.pointerId));
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('keydown', e => {
  if (e.repeat) return; KEYS[e.code] = true; Snd.wake();
  if (e.code === 'Enter' || (e.code === 'Space' && state !== 'play')) { e.preventDefault(); if (state !== 'play') { down(W / 2, H / 2, -1); up(-1); } }
  if (e.code === 'KeyE' && G && G.taps.length) { const t = G.taps[G.taps.length - 1]; t.on(); } // the newest touchable thing, for keyboards
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => { KEYS[e.code] = false; });

// ---------- effects ----------
function burst(px, py, n) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU, sp = 30 + Math.random() * 130; G.sparks.push({ x: px, y: py, vx: Math.cos(g) * sp, vy: Math.sin(g) * sp - 40, t: RT, life: .6 + Math.random() * .6, c: i % GLIT.length, s: 2 + Math.random() * 4 }); } }
function spark(x, y, s, col, al) { const c = ctx; c.globalAlpha = Math.max(0, al); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.globalAlpha = 1; }
function twinkle(px, py, R, seed, al) { for (let i = 0; i < 5; i++) { const ph = Math.floor(RT * 1.6 + i * .37), r = mulberry(hashN(ph * 31 + i * 7 + seed)), tw = (RT * 1.6 + i * .37) % 1; spark(px + (r() - .5) * 2 * R, py + (r() - .5) * 1.6 * R, (3 + r() * 5) * Math.sin(tw * Math.PI), GLIT[(ph + i) % GLIT.length], al * Math.sin(tw * Math.PI)); } }

// ---------- one step ----------
function update(dt) {
  const v = G.vi, b = G.bean, c = G.coat;
  if (G.drawVi) v.p = clamp((RT - G.drawVi) / 1.6, 0, 1); else v.p = 1;
  const hold = G.holding !== false || KEYS.ArrowRight || KEYS.KeyD || KEYS.Space;
  let want = (!G.lock && !G.caught && hold) || G.auto ? RUN : 0;
  if (G.stopX != null && v.x >= G.stopX) want = 0;
  v.vx = approach(v.vx, want, dt * (want ? 700 : 1100)); v.x += v.vx * dt; v.f = 1;
  const moving = v.vx > 8; if (moving && !v.moving) kick(v, -.05); v.moving = moving;
  if (moving) { const st = Math.floor(v.ph / Math.PI); if (st !== v.st) { v.st = st; if (Snd.a && Snd.on) Snd.noise(.05, .03, 260 + Math.random() * 80, 1.4); } }
  // hiding: stopped, behind something
  if (G.scene === 'street') { const cov = coverAt(v.x), hide = !moving && cov && (G.chase || G.freeze); v.crouch = approach(v.crouch, hide ? 1 : 0, dt * 8); G.hidden = v.crouch > .75; }
  // bean: rolls along behind her, ducks when she ducks
  if (G.beanIn && G.scene === 'street') {
    const wantX = v.x - 44, dx = wantX - b.x; if (Math.abs(dx) > 3) { b.vx = clamp(dx * 4, -160, 160); b.x += b.vx * dt; b.moving = Math.abs(b.vx) > 10; } else { b.vx = 0; b.moving = false; }
    b.f = 1; b.crouch = approach(b.crouch, v.crouch > .5 ? 1 : 0, dt * 8);
  }
  if (b.born && b.p < 1) b.p = Math.min(1, b.p + dt / 1.2);
  // the coat
  if (G.chase && G.scene === 'street') stepChase(dt);
  else if (G.beam && G.beam.kind === 'intro' && RT - G.beam.t0 > G.beam.warn + G.beam.lit) G.beam = null;
  if (c.born) { c.f = 1; if (c.wet > 0) c.wet = Math.max(0, c.wet - dt * .15); }
  // the fence
  if (G.scene === 'street' && G.chase && !G.fenceDone && v.x > X.fence - 120) { G.stopX = X.fence - 34; }
  if (G.scene === 'street' && G.chase && !G.fenceDone && v.x >= X.fence - 36 && !G.caught) { G.fenceDone = true; checkpoint({ beat: fenceBeat, x: X.fence - 36, coatX: X.fence - 400 }); G.cp.fence = true; run(fenceBeat); }
  if (G.cp && G.cp.fence && G.caught) G.fenceDone = true;
  if (G.gateT) G.gate = clamp((RT - G.gateT) / .6, 0, 1);
  // the chicken in flight
  const ch = G.chicken;
  if (ch && ch.state === 'fly') { const k = clamp((RT - ch.t) / .9, 0, 1); ch.x = lerp(ch.x0, ch.x1, k); ch.y = -60 - Math.sin(k * Math.PI) * 120; ch.rot = k * 9; if (k >= 1) { ch.state = 'landed'; ch.y = -4; Snd.sfx('squeak'); if (G.beam) { G.beam.a = ch.x - 36; G.beam.b = ch.x + 36; G.beam.t0 = RT - G.beam.warn; G.beam.lit = 3; G.beam.chicken = true; } G.coat.aim = .45; } }
  for (const a of [v, b, c]) { if (!a.born) continue; if (a !== v) a.gaze = { x: v.x, y: -80 }; else if (G.beam && G.beam.on) a.gaze = { x: G.coat.x, y: -80 }; else a.gaze = null; stepActor(a, dt); }
  if (G.scene === 'street') { stepWorld(dt); G.worldAl = Math.min(1, G.worldAl + dt / 2); }
  stepStory();
  // camera: she sits left of the middle so you see what's coming
  if (G.scene === 'street') { const lead = LAY.tall ? .34 : .4, want2 = v.x - G.viewW * lead + (G.camBias || 0); G.cam += (want2 - G.cam) * Math.min(1, dt * 4); }
  else G.cam = -G.viewW * .5 + 20;
  G.sparks = G.sparks.filter(s => RT - s.t < s.life); G.said = G.said.filter(s => RT - s.t0 < s.dur + .4); D = D.filter(r => r.fade == null || RT - r.fade < .6); if (G.chase) for (const r of D) if (r.fade == null && RT - r.t0 > 7) r.fade = RT;
}

// ---------- drawing ----------
const sx = wx => (wx - G.cam) * K, sy = wy => GY + wy * K;
function worldT() { ctx.setTransform(DPR * K, 0, 0, DPR * K, -G.cam * K * DPR, GY * DPR); Pen.k = DPR * K; }
function screenT() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); Pen.k = DPR; }
function drawPerson(a, draw) {
  if (!a.born || a.p <= 0) return; const cr = a.crouch || 0, c = ctx;
  if (cr > 0) { c.save(); c.translate(a.x, 0); c.scale(1 + cr * .08, 1 - cr * .34); c.translate(-a.x, 0); }
  draw(a); if (cr > 0) c.restore();
}
function render() {
  const c = ctx; screenT(); c.drawImage(paper, 0, 0, W, H);
  if (state === 'title') return renderTitle();
  if (G.scene === 'laundry') return renderLaundry();
  const v = G.vi, vsx = sx(v.x), wa = G.worldAl;
  Pen.glow(vsx + 60 * K, GY - 30 * K, Math.max(W * .8, 420 * K), 200 * K, .11 * wa, '214,214,240');
  c.fillStyle = `rgba(12,12,15,${.3 * wa})`; c.fillRect(0, GY + 3 * K, W, H - GY);
  worldT(); Pen.boil = Math.floor(RT * 2.5);
  for (const it of ITEMS) if (!it.front && it.r > 0 && it.x1 > G.cam - 80 && it.x0 < G.cam + G.viewW + 80) it.draw(it.r);
  Pen.glow(v.x, 3, 74, 10, .12 * v.p);
  // people
  Pen.boil = Math.floor(RT * 6);
  drawPerson(G.coat, drawCoat);
  if (G.bean.born && G.bean.peek) { // bean, in the hedge: just a head, popping up
    const k = clamp((RT - G.bean.peek) * 4, 0, 1); c.save(); c.beginPath(); c.rect(X.hedge - 80, -400, 160, 400 - 48); c.clip(); c.translate(0, (1 - ease(k)) * 60 + 14); drawLeo(G.bean); c.restore();
  } else drawPerson(G.bean, drawLeo);
  // her, and the bag on her back (or in front of her, at the start)
  if (G.bagOpen) drawBag(v.x + 30, 0, 1, v.p, 1);
  drawPerson(v, a => { drawVi(a); if (!G.bagOpen) { c.save(); c.translate(a.x, a.y - (a.moving ? Math.abs(Math.sin(a.ph)) * 1.6 : 0)); drawBag(-15, -32, .82, a.p, 0); c.restore(); } });
  // what came out of the bag
  for (const it of G.pop) { const k = clamp((RT - it.t) / .45, 0, 1), x = v.x + 44 + (it.n - 1) * 32, y = -56 - ease(k) * 34 - (it.n === 2 ? 10 : 0); if (it.n === 1) drawChicken(x, y, 1.1, k, Math.sin(RT * 3) * .1); if (it.n === 2) drawWalkie(x, y, 1.1, k, G.walkieLive && RT - G.walkieLive < 1.5); if (it.n === 3) drawTape(x, y, 1, k); }
  const ch = G.chicken; if (ch && ch.state !== 'held') drawChicken(ch.x, ch.y, 1, 1, ch.rot);
  Pen.boil = Math.floor(RT * 2.5);
  for (const it of ITEMS) if (it.front && it.r > 0 && it.x1 > G.cam - 80 && it.x0 < G.cam + G.viewW + 80) it.draw(it.r);
  // the dark. the page only exists near her. hiding pulls it in tight, like holding your breath
  screenT();
  const tight = v.crouch, r0 = lerp(130, 46, tight) * K, r1 = lerp(480, 230, tight) * K, al = lerp(.7, .86, tight);
  { const g = c.createRadialGradient(vsx + 20 * K, GY - 50 * K, r0, vsx + 20 * K, GY - 50 * K, r1); g.addColorStop(0, 'rgba(16,16,19,0)'); g.addColorStop(1, `rgba(16,16,19,${al})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (tight > .5 && G.beam) { const hb = Math.pow(Math.max(0, Math.sin(RT * 7.5)), 8) * .08 * tight; c.fillStyle = `rgba(0,0,0,${hb})`; c.fillRect(0, 0, W, H); }
  drawBeam();
  // where you can mess with things: glitter. that's you
  if (G.chase && !G.caught) {
    if (!G.sprinkUsed && Math.abs(v.x - X.sprink) < 300) twinkle(sx(X.sprink), sy(-14), 16 * K, 47, .9);
    if (!G.alarmUsed && Math.abs(v.x - X.car) < 300) twinkle(sx(X.car + 50), sy(-30), 16 * K, 96, .9);
  }
  for (const t of G.taps) if (t.pos) { const P = t.pos(); twinkle(sx(P[0]), sy(P[1]), t.r * K * .7, strHash(t.id), 1); }
  if (G.chicken && G.chicken.state === 'held') drawChickenButton();
  screenT(); Pen.boil = Math.floor(RT * 6);
  for (const s of G.sparks) { const t = RT - s.t, k = t / s.life; spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - k * .6), GLIT[s.c], 1 - k); }
  if (G.caught) { const k = clamp((RT - G.caught) / .25, 0, 1); c.fillStyle = `rgba(242,162,92,${.1 * (1 - k * .6)})`; c.fillRect(0, 0, W, H); const sz = Math.min(W * .2, 90); Hand.write(c, 'CAUGHT.', W / 2, H * .22, sz, (RT - G.caught) * 30, { align: 'center', col: COL.coat }); }
  if (G.fadeT) { c.fillStyle = `rgba(43,43,48,${clamp((RT - G.fadeT) / .8, 0, 1)})`; c.fillRect(0, 0, W, H); }
  drawSaid(); drawDiary(); drawHint(); drawHud();
}
function drawBeam() {
  const B = G.beam; if (!B) return; const c = ctx, t = RT - B.t0, co = G.coat, F = flashAt(co), ox = sx(F[0]), oy = sy(F[1]);
  const a = sx(B.a), b = sx(B.b), top = sy(-150), bot = sy(6);
  if (t < B.warn) { // pencil: this is where the light is about to be
    worldT(); Pen.boil = Math.floor(RT * 5); const p = clamp(t / (B.warn * .55), 0, 1), al = .6 + .4 * Math.sin(t * 10 * (1 + t / B.warn));
    Pen.line([F[0], F[1], B.a, -150], { kind: 'pencil', p, w: 1.3, seed: 41, al }); Pen.line([F[0], F[1], B.a, 4], { kind: 'pencil', p, w: 1.3, seed: 42, al });
    Pen.line([B.a, -150, B.a, 4], { kind: 'pencil', p, w: 1.2, seed: 43, al }); Pen.line([B.b, -150, B.b, 4], { kind: 'pencil', p, w: 1.2, seed: 44, al });
    Pen.line(Pen.oval((B.a + B.b) / 2, 2, (B.b - B.a) / 2, 7, 18, 45), { kind: 'pencil', p, w: 1.3, seed: 45, al, close: true });
    screenT(); return;
  }
  const k = t - B.warn, on = clamp(k / .08, 0, 1) * clamp((B.lit - k) / .25, 0, 1); if (on <= 0) return;
  // the light: soft layers so it has no hard edge, a warm pool where it lands, and a few dry chalk rays
  c.save(); c.globalCompositeOperation = 'lighter'; const mx = (a + b) / 2, sp = (b - a) / 2;
  for (let L = 0; L < 4; L++) { const grow = (3 - L) * 14 * K, al = .035 * on;
    const g = c.createLinearGradient(ox, oy, mx, oy); g.addColorStop(0, `rgba(255,205,150,${al * .4})`); g.addColorStop(1, `rgba(255,215,165,${al})`); c.fillStyle = g;
    c.beginPath(); c.moveTo(ox, oy - 3); c.quadraticCurveTo(mx - sp * .3, top - grow, b + grow, sy(-120) - grow); c.quadraticCurveTo(b + grow * 1.4, sy(-40), b + grow, bot); c.lineTo(a - grow, bot); c.quadraticCurveTo(a - sp * .2, sy(-20), ox, oy + 3); c.closePath(); c.fill(); }
  c.restore();
  Pen.glow(mx, sy(-55), Math.max(70 * K, sp * 1.15), 105 * K, .26 * on, '255,214,165'); Pen.glow(mx, sy(2), Math.max(60 * K, sp), 14 * K, .3 * on, '255,222,180');
  worldT(); Pen.boil = Math.floor(RT * 7);
  for (let i = 0; i < 6; i++) { const tx = lerp(B.a, B.b, (i + .5) / 6), ty = -140 + (i % 3) * 50; Pen.line([F[0], F[1], lerp(F[0], tx, .92), lerp(F[1], ty, .92)], { w: 2.2, col: '#f6d7ae', seed: 90 + i, j: 1.2, al: .16 * on }); }
  screenT(); Pen.glow(ox, oy, 26 * K, 26 * K, .55 * on, '255,214,160');
}
function drawChickenButton() {
  const c = ctx, px = W - 64 - SAFE.r, py = H - 74 - SAFE.b, s = K * 1.9, wob = Math.sin(RT * 9) * .15;
  Pen.glow(px, py, 70, 70, .14 + .08 * Math.sin(RT * 6)); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.translate(px, py + 10 * s); Pen.k = DPR * s; c.scale(s, s); drawChicken(0, 0, 1, 1, wob); screenT(); twinkle(px, py, 40, 9, 1);
}
function drawSaid() {
  const c = ctx; Pen.boil = Math.floor(RT * 3);
  for (const s of G.said) {
    const a = s.a, t = RT - s.t0, al = clamp(t / .15, 0, 1) * (1 - clamp((t - s.dur) / .4, 0, 1)), sz = Math.round(LAY.sz * .8);
    let ax, ay; if (s.at) { const P = typeof s.at === 'function' ? s.at() : s.at; ax = P[0]; ay = P[1]; } else { ax = a.x; ay = a.y - (a.id === 'leo' ? 128 : a.id === 'coat' ? 124 : 108) * (1 - (a.crouch || 0) * .4) - 4; if (a.peek) ay = -84; }
    const col = s.col || SAID_COL[a.id] || COL.chalk, text = s.walkie ? s.text : s.text;
    const lines = Hand.wrap(c, text, sz, Math.min(230, W - 40)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx = clamp(sx(ax), w / 2 + 14, W - w / 2 - 14), y0 = Math.max(SAFE.t + 70 + sz, sy(ay) - 12 - (lines.length - 1) * sz * .95);
    c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 12;
    lines.forEach((ln, i) => { for (let q = 0; q < 2; q++) Hand.write(c, ln, cx, y0 + i * sz * .95, sz, null, { align: 'center', col, al }); });
    c.restore();
    if (s.walkie) { const bx = cx - w / 2 - 12, by = y0 - sz * .3; for (let i = 0; i < 3; i++) Pen.line(Pen.arc(bx, by, 4 + i * 4, 5 + i * 4, Math.PI * .75, Math.PI * 1.25, 5), { w: 1.6, col: COL.coat, seed: 60 + i + Pen.boil, j: .4, al: al * (.5 + .5 * Math.sin(RT * 12 - i)) }); }
  }
}
function drawDiary() {
  const c = ctx, L = LAY; Pen.boil = Math.floor(RT * 2.5); let y = 0;
  for (const r of D) {
    const fade = r.fade == null ? 1 : 1 - clamp((RT - r.fade) / .4, 0, 1), sz = r.kind === 'pencil' ? L.sz * .84 : L.sz, n = (RT - r.t0) / r.dur * Hand.len(r.text);
    const lines = Hand.wrap(c, r.text, sz, L.textW);
    let done = 0; for (const ln of lines) { const nn = Math.max(0, n - done); c.save(); c.shadowColor = 'rgba(24,24,28,.95)'; c.shadowBlur = 10; Hand.write(c, ln, L.m, L.top + y * L.rowH + sz * .8, sz, nn, { kind: r.kind, al: fade, col: r.col }); c.restore(); done += Hand.len(ln) + 1; y++; }
    if (n < Hand.len(r.text) && Math.floor(n) !== r.lastN) { r.lastN = Math.floor(n); if (r.lastN % 2 === 0) Snd.sfx('scratch'); }
  }
}
function drawHint() {
  const h = G.hint; if (!h) return; if (h.done()) { h.gone = h.gone || RT; if (RT - h.gone > .6) { G.hint = null; return; } }
  if (h.after && RT < h.after) return; const t0 = h.shown = h.shown || RT, al = clamp((RT - t0) / .5, 0, 1) * (h.gone ? 1 - (RT - h.gone) / .6 : 1) * (.75 + .25 * Math.sin(RT * 3));
  Hand.write(ctx, h.text, W / 2, LAY.tall ? H - SAFE.b - 34 : Math.min(H - SAFE.b - 22, GY + 76 * K), Math.round(LAY.sz * .8), null, { kind: 'pencil', align: 'center', al });
}
function drawHud() {
  const c = ctx; c.globalAlpha = .5; Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' }); c.globalAlpha = 1;
  if (G.chase || G.scene === 'laundry' || G.walkieLive) { const pulse = G.clockPulse && RT - G.clockPulse < 1.2 ? 1.25 : 1; Hand.write(c, G.clock, W - 20 - SAFE.r, 36 + SAFE.t, Math.round(LAY.sz * .8 * pulse), null, { align: 'right', col: COL.coat, al: .85 }); Hand.write(c, 'midnight: bring it back', W - 20 - SAFE.r, 36 + SAFE.t + LAY.sz * .7, Math.round(LAY.sz * .5), null, { align: 'right', kind: 'pencil', al: .55 }); }
}

// ---------- inside the laundromat ----------
function renderLaundry() {
  const c = ctx, v = G.vi, b = G.bean, inK = clamp((RT - G.inT) / 1, 0, 1);
  worldT(); Pen.boil = Math.floor(RT * 2.5);
  // warm, buzzing light. a row of dryers. the big window above them, black outside
  screenT(); Pen.glow(sx(20), sy(-90), 420 * K, 260 * K, .16 * inK, '244,232,206'); worldT();
  const p = inK;
  PL([-200, 0, 240, 0], p, { w: 2.2, seed: 2001 });
  for (let i = 0; i < 5; i++) { const x = -150 + i * 72; Pen.fill([x - 30, 0, x - 30, -66, x + 30, -66, x + 30, 0], COL.shade, p); PL([x - 30, 0, x - 30, -66, x + 30, -66, x + 30, 0], p, { close: true, w: 1.4, seed: 2010 + i }); PL(Pen.oval(x, -32, 17, 17, 14, 2020 + i), p, { close: true, w: 1.4, seed: 2020 + i }); if (i === 3) Hand.write(c, '4', x + 20, -54, 12, null, { kind: 'pencil', al: p }); }
  // the window
  const wb = G.windowBeam ? clamp((RT - G.windowBeam) / .4, 0, 1) : 0;
  PL([-190, -100, 230, -100, 230, -230, -190, -230], p, { close: true, w: 1.6, seed: 2030 }); PL([20, -100, 20, -230], p, { w: 1.2, seed: 2031 });
  c.save(); c.globalAlpha = .6 * p; Hand.write(c, 'SRH 42 NEPO', 20, -205, 22, null, { align: 'center', col: COL.blue }); c.restore();
  Pen.boil = Math.floor(RT * 6);
  drawPerson(b, drawLeo);
  drawPerson(v, a => { drawVi(a); c.save(); c.translate(a.x, a.y); drawBag(-15, -32, .82, a.p, 0); c.restore(); });
  // the tape and walkman
  if (G.tapeOut && !G.tapeIn) drawTape(23, -86, .9, clamp((RT - G.tapeOut) / .4, 0, 1));
  if (G.tapeIn) { Pen.shape([30, -58, 52, -58, 52, -42, 30, -42], { w: 2, seed: 2040, p: 1 }); if (G.tapeVoice) { Pen.line(Pen.arc(41, -50, 4, 4, RT * 6, RT * 6 + 5, 7), { w: 1.4, seed: 2041, col: COL.coat }); } }
  screenT();
  if (wb > 0) { // the flashlight, through the glass, onto them
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(sx(20), sy(-60), 0, sx(20), sy(-60), 150 * K); g.addColorStop(0, `rgba(255,214,160,${.32 * wb})`); g.addColorStop(1, 'rgba(255,214,160,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = `rgba(255,205,150,${.07 * wb})`; c.beginPath(); c.moveTo(sx(-80), sy(-230)); c.lineTo(sx(110), sy(-230)); c.lineTo(sx(140), sy(6)); c.lineTo(sx(-110), sy(6)); c.closePath(); c.fill(); c.restore();
    // the shape in the window: a puffy orange outline, a flashlight
    worldT(); Pen.boil = Math.floor(RT * 6); c.save(); c.beginPath(); c.rect(-190, -230, 420, 130); c.clip();
    const sh = Pen.oval(78, -140, 32, 44, 16, 2050, .08); Pen.line(sh, { close: true, w: 2.6, col: COL.coat, seed: 2051, al: wb }); Pen.line(Pen.oval(80, -196, 18, 17, 12, 2052), { close: true, w: 2.4, col: COL.coat, seed: 2053, al: wb }); c.restore();
    screenT(); Pen.glow(sx(52), sy(-150), 40 * K, 40 * K, .6 * wb, '255,214,160');
  }
  const vg = c.createRadialGradient(sx(20), sy(-60), 120 * K, sx(20), sy(-60), 420 * K); vg.addColorStop(0, 'rgba(16,16,19,0)'); vg.addColorStop(1, 'rgba(16,16,19,.7)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  for (const t of G.taps) if (t.pos) { const P = t.pos(); twinkle(sx(P[0]), sy(P[1]), t.r * K * .7, 77, 1); }
  for (const s of G.sparks) { const t = RT - s.t, k = t / s.life; spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - k * .6), GLIT[s.c], 1 - k); }
  drawSaid(); drawDiary(); drawHint(); drawHud();
  if (state === 'end') renderEnd();
}
function renderEnd() {
  const c = ctx, k = clamp((RT - G.endT) / 1.2, 0, 1), L = LAY; c.globalAlpha = k; c.drawImage(paper, 0, 0, W, H); c.globalAlpha = 1; if (k < 1) return;
  const t = RT - G.endT - 1.2, sz = L.sz, x = L.m + (W > 760 ? W * .18 : 0); let y = Math.max(SAFE.t + 70, H * .16); Pen.boil = Math.floor(RT * 2.5);
  const row = (s, o, t0, size) => { const n = (t - t0) * 26; for (const ln of Hand.wrap(c, s, size || sz, Math.min(W - x - L.m, 560))) { if (n > 0) Hand.write(c, ln, x, y, size || sz, n, o); y += (size || sz) * 1.15; } };
  row('end of page one.', {}, 0); y += sz * .4;
  row('the bag: not mine.', { kind: 'pencil' }, 1, sz * .82);
  row('the tape: my diary.', { kind: 'pencil' }, 1.9, sz * .82);
  row('the marshmallow: knows my name.', { kind: 'pencil' }, 2.8, sz * .82);
  row('bean: is nothing.', { kind: 'pencil' }, 3.9, sz * .82);
  if (G.fails) row(`(caught ${G.fails} time${G.fails > 1 ? 's' : ''}. we don't talk about it.)`, { kind: 'pencil', col: COL.coat }, 4.9, sz * .7);
  y += sz * .8; row('next page: dryer four.', { col: COL.pink }, 6);
  if (t > 7.5) Hand.write(c, 'touch the page to run it again.', x, Math.min(H - SAFE.b - 30, y + sz), sz * .66, null, { kind: 'pencil', al: .55 + .3 * Math.sin(RT * 2.2) });
}
function renderTitle() {
  const c = ctx, cx = W / 2, sz = Math.min(W * .17, H * .1, 96), ty = H * .24; Pen.boil = Math.floor(RT * 3);
  Pen.glow(cx, H * .62, Math.min(W * .7, 340), 230, .13);
  Hand.write(c, 'dear nobody', cx, ty, sz, null, { align: 'center' }); Hand.write(c, 'dear nobody', cx + .6, ty + .4, sz, null, { align: 'center', al: .5 });
  const tw = Hand.width(c, 'dear nobody', sz); Pen.line([cx - tw * .5, ty + sz * .2, cx + tw * .52, ty + sz * .14], { w: 3.4, col: COL.pink, seed: 5, j: 1.2 });
  Hand.write(c, 'page one: the wrong bag', cx, ty + sz * .85, sz * .42, null, { align: 'center', col: COL.coat });
  const k = Math.min(2.1, H / 400), gy = H * .7; c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR); Pen.k = DPR * k;
  Pen.line([-90, 0, 90, 0], { w: 2.4, seed: 3, j: .8 }); TV.blinkT -= 1 / 60; if (TV.blinkT < -.12) TV.blinkT = 2 + Math.random() * 3; TV.lookX = -.6; drawVi(TV); drawBag(-15, -32, .82, 1, 0);
  // a pencil cone creeping in from the left: something is about to find her
  const t = (RT % 4) / 4; Pen.line([-140, -60, -20, -110], { kind: 'pencil', p: ease(clamp(t * 2, 0, 1)), w: 1.2, seed: 8, al: .7 }); Pen.line([-140, -60, -20, 4], { kind: 'pencil', p: ease(clamp(t * 2, 0, 1)), w: 1.2, seed: 9, al: .7 });
  screenT();
  Hand.write(c, 'touch the page to open it', cx, H * .86, Math.max(22, sz * .36), null, { align: 'center', kind: 'pencil', al: .7 + .3 * Math.sin(RT * 2.2) });
  Hand.write(c, 'sound on.', cx, H * .86 + Math.max(26, sz * .42), Math.max(18, sz * .28), null, { align: 'center', col: COL.pink, al: .85 });
}
const TV = mkActor('vi', 0, { born: true });

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0 };
  const tall = H > W * 1.15; K = clamp(Math.min(W / 250, H / 440), .7, 2.4); GY = Math.round(H * (tall ? .6 : .76));
  const sz = clamp(Math.round(Math.min(W * .078, H * .05)), 22, 36), m = Math.max(22, Math.round(W * (tall ? .07 : .08))) + SAFE.l;
  LAY = { tall, sz, m, textW: Math.min(W - m * 2, 620), top: tall ? GY + Math.round(30 * K) : SAFE.t + Math.max(64, Math.round(H * .1)), rowH: Math.round(sz * 1.08) };
  paper = makePaper(W, H, DPR); Hand.wc.clear(); if (G) G.viewW = W / K;
}

// ---------- extra sounds for tonight ----------
const _sfx = Snd.sfx.bind(Snd);
Snd.sfx = function (n) {
  if (!this.a || !this.on) return; const t = this.a.currentTime;
  switch (n) {
    case 'kssh': this.noise(.18, .06, 2600, .5); this.tone(1200, .05, 'square', .012, 0, t + .16); return;
    case 'click': this.tone(2200, .03, 'square', .02); this.noise(.05, .04, 5000, 2); return;
    case 'thunk': this.tone(90, .25, 'sine', .14, 50); this.noise(.12, .07, 900, 1); return;
    case 'caught': this.tone(330, .2, 'triangle', .08, 165); this.tone(220, .35, 'triangle', .07, 110, t + .16); return;
    case 'heart': for (let i = 0; i < 2; i++) { this.tone(58, .14, 'sine', .2, 40, t + i * .22); } return;
    case 'squeak': this.tone(900, .12, 'square', .03, 1500); this.tone(1400, .18, 'square', .025, 700, t + .12); return;
    case 'rustle': for (let i = 0; i < 5; i++) this.noise(.06, .05, 1800 + Math.random() * 1500, 1.2, t + i * .05); return;
    case 'spray': for (let i = 0; i < 16; i++) this.noise(.08, .04, 4500, 1.5, t + i * .1); return;
    case 'alarm': for (let i = 0; i < 6; i++) { this.tone(880, .25, 'sawtooth', .03, 0, t + i * .5); this.tone(660, .25, 'sawtooth', .03, 0, t + i * .5 + .25); } return;
    case 'creak': this.tone(140, .5, 'sawtooth', .02, 260); return;
    case 'door': this.noise(.3, .08, 600, 1); this.tone(1760, .5, 'sine', .03, 0, t + .1); this.tone(1320, .6, 'sine', .03, 0, t + .3); return; // a shop bell
    case 'clunk': this.noise(.06, .12, 500, 1.4); this.tone(140, .08, 'square', .04); return;
    case 'hiss': this.noise(2.2, .025, 6000, .4, t, 'highpass'); return;
  }
  _sfx(n);
};
// the chase: a bass that won't sit still. it drops out when she hides, and you hear her heart instead
const Pulse = { on: false, iv: 0, next: 0, step: 0 };
Snd.chase = function (on) { Pulse.on = on; if (on && !Pulse.iv) Pulse.iv = setInterval(pulseTick, 40); };
function pulseTick() {
  const a = Snd.a; if (!a || !Pulse.on || !Snd.on || a.state !== 'running' || state !== 'play') return; const sp = 60 / 138 / 2;
  if (Pulse.next < a.currentTime) Pulse.next = a.currentTime + .05;
  while (Pulse.next < a.currentTime + .2) {
    const s = Pulse.step++, t = Pulse.next, hid = G && G.vi && G.vi.crouch > .5, line = [41, 41, 53, 41, 44, 41, 53, 46], hz = m => 440 * Math.pow(2, (m - 69) / 12);
    if (G && G.caught) { Pulse.next += sp; continue; }
    if (hid) { if (s % 4 === 0) Snd.tone(55, .12, 'sine', .16, 40, t); if (s % 4 === 1) Snd.tone(52, .1, 'sine', .11, 38, t); }
    else { Snd.tone(hz(line[s % 8]), .16, 'triangle', .07, 0, t); if (s % 2) Snd.noise(.03, .02, 7000, 1, t, 'highpass'); if (s % 8 === 4) Snd.noise(.09, .05, 200, .8, t); }
    Pulse.next += sp;
  }
}

// ---------- go ----------
let last = 0; const SPEED = Math.max(1, +FAST.get('speed') || 1);
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  for (let i = 0; i < SPEED; i++) { RT += dt; if (state !== 'title' && G) update(dt); }
  render(); requestAnimationFrame(frame);
}
addEventListener('resize', resize); resize();
if (FAST.get('at')) { state = 'play'; newGame(); }
const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
fontsIn.then(() => { Hand.wc.clear(); requestAnimationFrame(frame); }, () => requestAnimationFrame(frame));
