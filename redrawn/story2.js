'use strict';
// chapter two: afternoon. the Last Day List.
// the eraser is yours now. rub a thing with your finger and it goes. everything rubbed out does something,
// and the hand with the pencil does not like any of it.
// nothing hangs on you forever: every stop lets go by itself after a while, the slow way.

// ---------- things that can be rubbed out ----------
// state: off -> on -> gone.  k: how far gone (kept if you lift your finger).  need: how much rubbing, in screen pixels
function mkErasables() {
  const S = G.S, e = (r, need, pos, did) => ({ state: 'off', k: 0, rub: 0, r, need, pos, did });
  return {
    words: e(64, 230, () => [G.tater.x, -HEADTOP.tater - 40], "tater's goodbye to a gnome. minute four."),
    hat: e(26, 110, () => [X2.gnome, -28], "sir reginald's hat. he took it well."),
    rope: e(30, 150, () => [X2.tree + 104, -178], 'the rope. gus came down fast.'),
    wob: e(40, 170, () => { const P = swingAt(); return [P[0], P[1] - 64]; }, 'the wobbles. gus was brave for eight seconds.'),
    pond: e(52, 230, () => [X2.pond + 30, 6], 'the pond. gus noticed.'),
    no: e(26, 110, () => [X2.gate - 57, -131], 'the word "no".'),
    lock: e(24, 110, () => [X2.gate + 34, -50], 'the lock on the starlite.'),
    scrib: e(86, 560, () => [(X2.scr0 + X2.scr1) / 2, -168], 'the scribble over the tape.'),
    grip: e(46, 300, () => { const P = handTip(); return [P[0] + 18, P[1] - 46]; }, 'her grip on the pencil.')
  };
}
function erOn(id) { const e = G.er[id]; if (e.state === 'off') { e.state = 'on'; e.t0 = RT; } }
function erOff(id) { const e = G.er[id]; if (e.state === 'on') e.state = 'off'; }
const gone = id => G.er[id].state === 'gone';
function erased(id) {
  const e = G.er[id]; if (e.state !== 'on') return; e.state = 'gone'; e.k = 1; e.t1 = RT; if (e.did) G.did.push(e.did); G.rubbed++;
  Snd.sfx('erase'); Snd.sfx('tick'); const P = e.pos(); rub(P[0], P[1], e.r, 14);
  if (QUICK[id]) QUICK[id]();
  if (G.ch === 2 && G.rubbed === 2 && !G.S.scold) { G.S.scold = true; hand('(that is not what the eraser is for.)'); }
}
// small things answer straight away, without stopping anything
const QUICK = {
  hat() { const g = G.gus.born && Math.abs(G.gus.x - X2.gnome) < 300 ? G.gus : G.tater; G.tater.face = 'wide'; say(G.tater, 'his HAT. he is so cold now.'); },
  no() { const g = G.gus; if (g.follow) say(g, "oh. now it's not a warning. it's an instruction."); else say(G.tater, 'TRESPASSING. okay. if the sign insists.'); },
  pond() { const g = G.gus; if (G.S.gus2 === 'swing') { g.face = 'wide'; say(g, 'WHERE DID THE WATER GO. that is so much worse.'); } }
};

// ---------- the beats ----------
function* opening2() {
  const v = G.vi, t = G.tater, S = G.S; G.lock = true; G.worldOn = true; G.worldAl = 0;
  yield secs(1.2);
  yield narr('so. a giant hand is redrawing my day. only i can see it.'); yield narr('it wants tonight to go differently. it gave you an eraser.', { gap: .8 });
  fresh(); yield narr('afternoon. tater has a list for our last day.');
  t.pose = 'idle'; t.face = 'grin'; yield say(t, 'THE LAST DAY LIST. item one: say goodbye to sir reginald.');
  yield narr("sir reginald is the gnome she stole from mrs. pennywhistle.", { gap: 0 }); yield say(t, 'LIBERATED.');
  t.f = 1; t.gaze = { x: X2.gnome, y: -10 }; t.face = 'sad'; S.speech = RT; t.talkT = RT; t.talkDur = 99;
  yield secs(4.4); fresh(); v.face = 'annoyed';
  yield narr('she has been saying goodbye to a gnome for four minutes.');
  yield narr('there is an eraser in my pocket. i think it is actually yours.', { gap: 0 });
  erOn('words'); G.hint = { text: 'rub her words out with your finger.', done: () => G.er.words.state !== 'on' };
  const t0 = RT; yield until(() => gone('words') || RT - t0 > 16);
  t.talkDur = 0; v.face = 'flat';
  if (gone('words')) { S.speech = 0; t.face = 'wide'; kick(t, .2); yield secs(.5); yield say(t, 'HEY. i was MID-SENTENCE.'); v.face = 'smug'; yield say(v, 'weird. anyway.'); v.face = 'flat'; }
  else { erOff('words'); S.speech = 0; yield say(t, '...goodbye, old friend.'); yield narr('eleven minutes. i timed it.'); }
  t.gaze = null; t.face = 'soft'; t.pose = 'cam'; fresh();
  yield say(t, 'item two: gus FINALLY does the tire swing. he is already up there.');
  erOn('hat'); G.lock = false; G.hint = { text: 'walk on. rub anything that twinkles pink.', after: RT + 1, done: () => G.vi.x > X2.start + 160 };
}
function* swingBeat() {
  const v = G.vi, t = G.tater, g = G.gus, S = G.S; fresh();
  yield until(() => v.x > X2.tree - 60 || G.stopX == null);
  yield narr('gus has been about to jump off that swing since we were ten.');
  g.face = 'worry'; yield say(g, 'i am doing it. this is me, doing it.');
  yield say(t, 'you have said that for six summers, gus.');
  erOn('rope'); erOn('wob'); erOn('pond'); G.hint = { text: 'the rope. the pond. the wobbles. pick one.', after: RT + 3, done: () => S.gus2 !== 'swing' };
  const t0 = RT;
  yield until(() => gone('rope') || gone('wob') || RT - t0 > 32);
  erOff('rope'); erOff('wob'); const wet = !gone('pond'); erOff('pond');
  if (gone('wob')) { // you rubbed out the fear
    S.brave = RT; g.face = 'grin'; kick(g, .2); yield say(g, "wait. i'm not scared. why am i not scared?"); yield secs(.4); yield say(g, 'WATCH THIS.'); yield secs(.5);
    yield* gusDrop(wet, true);
    yield say(g, wet ? 'NAILED IT. six years. NAILED IT.' : 'nailed it. ow. nailed it.'); yield say(t, 'i got it. it is going in the documentary.');
    fresh(); yield hand('(he never jumped. not once. not ever.)');
  } else if (gone('rope')) {
    g.face = 'wide'; yield secs(.25); yield* gusDrop(wet, false);
    yield say(g, wet ? 'i meant to do that.' : 'who took the WATER.'); t.face = 'grin'; yield say(t, 'oh, that is DEFINITELY going in the documentary.'); t.face = 'soft';
    fresh(); yield hand('(the rope never broke. that never happened.)');
  } else { // nobody did anything. the slow way.
    yield say(g, 'okay. i am coming down the normal way. respect my choice.'); S.gus2 = 'climb'; g.y = 0; g.x = X2.tree + 40; g.face = 'flat'; Snd.sfx('boing');
    fresh(); yield narr('six summers. zero jumps. a perfect record.');
  }
  S.gus2 = 'join'; g.follow = true; g.face = 'grin'; G.stopX = null;
  yield say(t, "item three. the big one. one last movie at the starlite.");
  yield say(g, 'the starlite has been shut since we were six.');
}
function* gusDrop(wet, flip) {
  const g = G.gus, S = G.S; S.gus2 = 'drop'; const y0 = g.y, t0 = RT; if (flip) g.spin = RT;
  yield until(() => { const k = clamp((RT - t0) / (flip ? .75 : .45), 0, 1); g.y = lerp(y0, 0, k * k) - (flip ? Math.sin(k * Math.PI) * 46 : 0); g.tilt = flip ? k * TAU : 0; return k >= 1; });
  g.tilt = 0; g.y = 0; S.gus2 = 'landed';
  if (wet) { Snd.sfx('splash'); splash(g.x, 30); g.wet = 1; kick(g, -.3); for (const a of [G.vi, G.tater]) if (Math.abs(a.x - g.x) < 190) { a.wet = 1; kick(a, .2); } }
  else { Snd.sfx('boing'); g.hop = 16; kick(g, -.4); }
  g.face = flip ? 'grin' : 'wide'; yield secs(.9);
}
function* gateBeat() {
  const v = G.vi, t = G.tater, g = G.gus, S = G.S; fresh();
  yield until(() => v.x > X2.gate - 130 || G.stopX == null);
  yield narr("the starlite drive-in. we were going to sneak in every summer. we never did.");
  yield say(t, "it's locked."); if (g.follow) yield say(g, 'the sign says no. the sign is pretty clear.');
  yield hand('(it was locked. we never got in.)', { gap: 0 });
  erOn('no'); erOn('lock'); G.hint = { text: 'rub the lock.', after: RT + 5, done: () => G.er.lock.state !== 'on' };
  const t0 = RT; yield until(() => gone('lock') || RT - t0 > 30);
  erOff('no');
  if (gone('lock')) { yield secs(.3); t.face = 'wide'; yield say(t, 'the lock just... fell off the page.'); t.face = 'grin'; }
  else { erOff('lock'); yield say(t, 'gus. shoulder.'); if (g.follow) { yield say(g, 'on it.'); } Snd.sfx('boing'); G.er.lock.state = 'gone'; G.er.lock.k = 1; }
  Snd.sfx('swish'); const t1 = RT; yield until(() => { S.gateOpen = ease(clamp((RT - t1) / .9, 0, 1)); return S.gateOpen >= 1; });
  G.stopX = null; fresh(); yield hand('(stop. this is not how the afternoon went.)');
  v.gaze = { x: v.x + 40, y: -330, until: RT + 3 }; yield say(v, 'i know. it is better.');
}
function* screenBeat() {
  const v = G.vi, t = G.tater, g = G.gus, S = G.S; fresh(); S.duskT = RT;
  yield until(() => v.x >= X2.stopEnd - 6 || G.stopX == null);
  v.f = 1; S.seats = true; yield narr('the screen was still there. taller than i ever imagined it.');
  t.pose = 'cam'; t.f = 1; yield say(t, 'sit down. world premiere. THE LAST DAY, a film by tater.');
  if (g.follow) yield say(g, 'do i get a credit?'); yield say(t, 'you are "boy who falls".');
  S.film = RT; S.shot = 3; S.shotT = RT; Snd.sfx('psst'); yield secs(1.2);
  // the hand does not want this watched
  S.hand = RT; S.hkT = 1; S.scribOn = RT + .9; Snd.sfx('draw'); fresh(); yield secs(1.2); Snd.sfx('draw'); G.pencilT = .5;
  yield hand('(not the tape. please. not the tape.)', { gap: 0 });
  v.face = 'annoyed'; v.gaze = { x: X2.scr0 + 80, y: -170, until: RT + 30 }; yield say(v, "it's back.");
  erOn('scrib'); G.hint = { text: 'rub the scribble off the screen.', after: RT + 2, done: () => G.er.scrib.state !== 'on' };
  const t0 = RT; yield until(() => gone('scrib') || RT - t0 > 40); if (!gone('scrib')) { yield say(v, 'no. we are watching it.'); G.er.scrib.state = 'gone'; G.er.scrib.k = 1; rub((X2.scr0 + X2.scr1) / 2, -168, 90, 20); }
  S.hkT = .45; S.handUp = RT; fresh();
  // shot one: this morning
  S.shot = 1; S.shotT = RT; yield secs(2.2);
  yield narr(G.carry.sun ? "that's this morning. but there's no sun. there was sun. i thanked it." : "that's this morning. it looks so much sadder on tape.");
  // shot two: mrs. pennywhistle, once
  S.shot = 2; S.shotT = RT; yield secs(3);
  yield say(t, 'see? she said it ONCE. like a normal person.'); v.face = 'worry';
  yield say(v, "that's not what happened."); yield say(t, "birdie. it's a TAPE. tapes can't lie.");
  // snow. and then tonight
  S.shot = 3; S.shotT = RT; Snd.sfx('psst'); fresh(); yield secs(1.3);
  S.shot = 4; S.shotT = RT; Music.duck = .2; yield secs(2.4);
  yield narr('and then the tape kept going.', { gap: .2 });
  S.tapeLine = "she's coming. she's just late."; S.tapeLineT = RT; yield secs(Math.max(3.2, rvPlay('tater', S.tapeLine, 'tape') + .6));
  t.pose = 'idle'; t.face = 'worry'; yield say(t, "...that's my voice. i didn't film that.");
  if (g.follow) { g.face = 'wide'; yield say(g, "it says 9:47 pm. that's TONIGHT. how is that tonight?"); }
  S.tapeLine = 'birdie?'; S.tapeLineT = RT; rvPlay('tater', 'birdie?', 'tape'); yield secs(2.2);
  // the hand comes down for the screen. birdie gets there first
  fresh(); S.lunge = RT; S.hkT = 1; Snd.sfx('draw'); yield hand('(STOP.)', { gap: 0 });
  v.face = 'annoyed'; yield say(v, 'YOU.'); S.film = 0;
  v.pose = 'up'; kick(v, -.3); S.tug = RT; Snd.sfx('boing'); yield secs(.7);
  yield narr('i grabbed the pencil. it was a lot bigger than it looked.');
  erOn('grip'); G.hint = { text: 'rub her fingers. help birdie.', after: RT + 1.5, done: () => G.er.grip.state !== 'on' };
  const t1 = RT; yield until(() => gone('grip') || RT - t1 > 30); if (!gone('grip')) { G.er.grip.state = 'gone'; G.er.grip.k = 1; }
  // she has it
  S.tug = 0; S.stolen = RT; S.hkT = 0; v.pose = 'idle'; kick(v, -.35); Snd.sfx('boing'); Snd.sfx('glit'); burst(sx(v.x), sy(-90), 22); yield secs(1.4);
  fresh(); const r = addRow('(give it b', { kind: 'pencil', dur: .9 }); yield secs(2.2); r.fade = RT;
  yield narr("she can't write anything. i have her pencil.");
  t.face = 'wide'; yield say(t, 'okay. THAT is going in the documentary.');
  if (g.follow) yield say(g, 'is that a pencil? why is it so BIG?');
  v.front = true; v.gaze = null; v.face = 'smug'; yield secs(.8);
  yield say(v, 'my turn.'); yield secs(1.6);
  G.endT = RT; Snd.sfx('page');
}

function mkTriggers2() {
  return [
    { x: X2.tree - 230, run: swingBeat, stop: X2.tree + 6 },
    { x: X2.gate - 260, run: gateBeat, stop: X2.gate - 40 },
    { x: X2.booth + 60, run: screenBeat, stop: X2.stopEnd }
  ];
}
