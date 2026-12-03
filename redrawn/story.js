'use strict';
// The Redrawn Day, page one: the last day of summer, morning.
// two hands write on this page.
//   CHALK is birdie, sixteen, out loud, today.
//   PENCIL is someone else. it reads like her thoughts at first. it isn't.
// you touch the pencil and it becomes real, same as take two. you never have to. nothing waits on a hidden clock,
// except at the very end, where the page waits for you on purpose.

// ---------- every line ----------
const T = { // birdie, out loud (chalk, in her rows)
  hi: "hi. i'm birdie. i'm sixteen, and today is the last day of summer.",
  tater: 'tater is my best friend. tomorrow morning she moves away. three thousand miles. so today has to be perfect.',
  lake: "tonight is our last night. at the lake, i'm going to tell her something i have never said.",
  mirror: "i practised it forty times in the mirror. the mirror is sick of me.",
  sky: "the sky hadn't decided what kind of day it was yet.",
  sunny: 'oh. sun. thanks, sky.',
  penny: 'mrs. pennywhistle. she says good morning to me every single day.',
  twice: '...did she just say that twice?',
  taterIs: 'and that is tater. she is making a documentary about today. nobody asked her to.',
  porch: '...was the porch always on that side?',
  gus: "and that's gus. gus has been bad at skateboarding for six years. he's very committed.",
  bridgeOk: "gus didn't fall. first time ever. it's a miracle. it's a sign.",
  fell: 'gus found the puddle. the puddle found all of us.',
  stops: '...the street stops here.',
  stopped: 'tater stopped. gus stopped. the whole day stopped.',
  wrist: 'there was a hair tie on its wrist. with a little heart clip.',
  mine: 'just like mine.'
};
const PEN = { // the other hand
  who1: "(i'm thirty-six. this is the last day of summer, the year i was sixteen.)",
  who2: '(it is the day i lost my best friend.)',
  who3: '(so i keep drawing it again. until it ends differently.)',
  me: "(that's me. birdie. she has no idea i'm here.)",
  again: '(okay. again. from the beginning.)',
  fortyone: '(it was forty-one.)',
  sun: "(there was sun that day. i'm almost sure there was sun.)",
  happier: '(no. she was happier than that.)',
  porch: '(no. the porch was on the right.)',
  bridge: "(he didn't fall that day. let's say he didn't fall.)",
  sayNow: '(say it now. please. just say it now.)',
  wont: "(it won't let me change that part.)",
  never: '(she never said it. not at the lake. not ever.)',
  far: '(this is as far as i ever got.)',
  lakeWas: '(the lake. it was right here.)',
  notIt: "(no. that's not how it looked either.)",
  yes: '(yes.)',
  because: '(because tonight, at the lake, it all goes wrong.)',
  eleven: "(i've drawn tonight eleven times. it always ends the same.)",
  thanks: "(thanks. i've had it forever.)",
  helping: "(and you. you've been helping me all morning, haven't you.)",
  scared: "(and you. you haven't touched anything yet. that's okay. i was scared too.)",
  cant: "(i can't erase tonight. i've tried. my hands won't do it.)",
  maybe: '(maybe yours will.)',
  see: '(see you tonight, birdie.)'
};

// ---------- the conductor: one thing at a time, in order ----------
const Q = []; let cur = null;
function run(gen, first) { if (first) Q.unshift(gen); else Q.push(gen); }
function stepStory() {
  for (let n = 0; n < 50; n++) {
    if (!cur) { if (!Q.length) return; cur = { g: Q.shift()(), wait: null }; }
    if (cur.wait) { if (!cur.wait()) return; cur.wait = null; }
    const r = cur.g.next(); if (r.done) { cur = null; continue; } cur.wait = r.value;
  }
}
const storyBusy = () => !!cur || Q.length > 0;
const secs = t => { const t1 = RT + t; return () => RT >= t1; };
const until = fn => fn;

// ---------- the rows of writing under the street ----------
const D = { rows: [], y: 0 };
function fresh() { for (const r of D.rows) if (r.fade == null) { r.fade = RT; D.wipe = RT; } D.y = 0; }
function addRow(text, o) {
  const L = LAY, sz = o && o.kind === 'pencil' ? L.sz * .84 : L.sz, lines = Hand.wrap(ctx, text.replace(/~/g, ''), sz, L.textW);
  if (D.y + lines.length > L.maxRows) fresh();
  const r = Object.assign({ text, lines: text.indexOf('~') >= 0 ? [text] : lines, t0: Math.max(RT, (D.wipe || -9) + .3), dur: 1, len: Hand.len(text), y: D.y, fade: null, kind: 'chalk' }, o || {});
  D.y += r.lines.length + (r.kind === 'pencil' ? .15 : 0); D.rows.push(r); return r;
}
const readT = text => .9 + Hand.len(text) / 16; // there are no voices yet, so every line waits long enough to read
// birdie says a line: it writes itself under the street
function narr(text, o) { const len = Hand.len(text), wd = len / 19, r = addRow(text, Object.assign({ dur: wd }, o || {})); const t1 = r.t0 + Math.max(wd, readT(text)) + (o && o.gap != null ? o.gap : .35); return () => RT >= t1; }
// the other hand writes. slower, careful, in pencil
function hand(text, o) { const len = Hand.len(text), wd = len / 13, r = addRow(text, Object.assign({ kind: 'pencil', dur: wd }, o || {})); G.lastPen = r; const t1 = r.t0 + Math.max(wd + .6, readT(text)) + (o && o.gap != null ? o.gap : .3); return () => RT >= t1; }
// someone says something out loud: it floats over them in their colour
function say(a, text, o) {
  const d = 1.1 + Hand.len(text) / 13.5;
  if (a.id) { a.talkT = RT; a.talkDur = Math.min(d, .5 + Hand.len(text) / 12); kick(a, .08); }
  G.said = G.said.filter(s => s.a !== a); const s = Object.assign({ a, text, t0: RT, dur: d + .5 }, o || {}); G.said.push(s); Snd.sfx('tick');
  const t1 = RT + d + .25; return () => RT >= t1;
}
const PENNY = { id: 'penny' };
const pennySay = (text, o) => say(PENNY, text, Object.assign({ at: [X.pennyWin + 31, -160], col: COL.lav }, o || {}));

// ---------- wishes: pencil things that twinkle until you touch them ----------
function mkGhosts() {
  const S = G.S;
  return {
    sun: { state: 'off', r: 62, pos: () => { const sx = Math.max(G.viewW * .3, G.viewW * .76 - (G.cam - (S.sunCam || 0)) * .05); return [G.cam + sx, -LAY.skyY]; }, draw: (kind, p, P) => drawSun(kind, p, P[0], P[1]), did: 'gave the sky some sun.' },
    bridge: { state: 'off', r: 60, pos: () => [X.puddle, -10], draw: (kind, p) => drawBridge(kind, p), did: "gus didn't fall. (he always fell.)" },
    say: { state: 'off', r: 50, pos: () => [G.vi.x + 4, -HEADTOP.vi - 34], draw: (kind, p, P) => drawSayWish(kind, p, P), did: 'tried to make her say it. the page would not let us.' },
    eraser: { state: 'off', r: 64, pos: () => S.eraserAt || [X.end + 70, -120], draw: (kind, p, P) => drawEraser(kind, p, P[0], P[1]), did: null }
  };
}
// the wish over her head: a speech mark, open, waiting for words
function drawSayWish(kind, p, P) { const x = P[0], y = P[1]; Pen.line(Pen.oval(x, y, 24, 15, 14, 7300, .08), { kind, close: true, w: 1.3, seed: 7301, p }); Pen.line([x - 8, y + 13, x - 13, y + 24, x - 1, y + 14], { kind, w: 1.2, seed: 7302, p }); for (let i = 0; i < 3; i++) Pen.dot(x - 8 + i * 8, y, 1.3, COL.pencil, p * (.5 + .5 * Math.sin(RT * 4 - i))); }
function offer(id, text) {
  const g = G.ghosts[id]; if (g.state !== 'off') return; g.state = 'offer'; g.t0 = RT; G.offered++;
  if (id === 'sun') G.S.sunCam = G.cam;
  if (text) { hand(text, { wish: id }); g.row = G.lastPen; }
}
function retract(id) { const g = G.ghosts[id]; if (g.state !== 'offer') return false; g.state = 'off'; g.gone = RT; if (g.row && g.row.fade == null) g.row.fade = RT; return true; }
const GRANT = {
  *sun() { yield secs(1.6); G.vi.face = 'smile'; G.vi.gaze = { x: G.ghosts.sun.pos()[0], y: -260, until: RT + 4 }; yield narr(T.sunny); G.vi.face = 'flat'; },
  *bridge() { },
  *say() {
    // you try. the page won't take it.
    const v = G.vi, t = G.tater, gs = G.gus; G.S.trySay = true; v.face = 'wide'; yield secs(.6);
    yield say(v, 'actually. tater. i—'); yield secs(.3);
    const s = G.said.find(q => q.a === v); if (s) { s.erasing = RT; rvStop('birdie'); rub(v.x + 10, -HEADTOP.vi - 20, 50, 14); } yield secs(1);
    G.said = G.said.filter(q => q.a !== v);
    if (gs.follow) { gs.face = 'wide'; gs.f = 1; yield say(gs, 'IS THAT THE ICE CREAM TRUCK?'); t.f = 1; v.f = 1; yield secs(.8); }
    v.face = 'flat'; yield say(v, '...never mind.'); fresh(); yield hand(PEN.wont); yield hand(PEN.never); G.S.sayDone = true; G.stopX = null;
  },
  *eraser() { }
};
function grant(id, sp) {
  const g = G.ghosts[id]; if (g.state !== 'offer') return; G.pencilT -= .07; g.state = 'done'; g.t1 = RT; if (g.did) G.did.push(g.did); G.granted++;
  Snd.sfx('glit'); Snd.sfx('draw'); burst(sp[0], sp[1], 16); if (g.row) g.row.granted = RT;
  if (id !== 'say') G.vi.gaze = { x: g.pos()[0], y: g.pos()[1], until: RT + 2.5 };
  if (id === 'eraser') { G.S.eraserGot = RT; G.S.eraserFrom = [sp[0], sp[1]]; return; }
  run(GRANT[id], true);
}
function stepGhosts(dt) {
  const S = G.S, gh = G.ghosts, k = id => gh[id].state === 'done' ? clamp((RT - gh[id].t1) / (id === 'sun' ? 1.8 : 1.2), 0, 1) : 0;
  // a wish you walk away from quietly goes, once it has scrolled off the page behind her
  if (gh.say.state === 'offer' && G.vi.x > X.bench + 110 && retract('say')) run(SKIP.say, true);
  S.sun = k('sun'); S.bridge = k('bridge');
}
const SKIP = { *say() { fresh(); yield hand(PEN.never); G.S.sayDone = true; } };

// ---------- the beats ----------
function* opening() {
  const v = G.vi, S = G.S; G.lock = true;
  yield secs(.8);
  // something was here a moment ago. it's being rubbed out.
  for (let i = 0; i < 5; i++) { rub(-40 + i * 22 + Math.random() * 10, -60 + Math.sin(i) * 30, 80, 6); yield secs(.22); }
  yield secs(.5);
  // the one who is drawing all this. you meet her first, so you always know more than birdie does
  S.prolog = true; S.hand = RT; Snd.sfx('draw'); yield secs(2.2);
  yield hand(PEN.who1, { gap: .5 }); yield hand(PEN.who2, { gap: .5 }); yield hand(PEN.who3, { gap: .9 });
  fresh(); yield hand(PEN.again, { gap: .4 });
  v.born = true; v.p = 0; G.drawVi = RT; S.drawing = RT; Snd.sfx('draw'); yield secs(2.3);
  yield hand(PEN.me, { gap: .8 }); S.handOut = RT; yield secs(1.3); S.hand = 0; S.handOut = 0; S.prolog = false;
  fresh(); yield narr(T.hi);
  G.worldOn = true; Snd.sfx('draw');
  yield narr(T.tater);
  fresh(); v.face = 'soft'; yield narr(T.lake); v.face = 'flat';
  yield narr(T.mirror, { gap: .7 });
  yield hand(PEN.fortyone, { gap: .4 });
  G.lock = false; G.hint = { text: 'touch the street. she walks there.', done: () => G.vi.x > 70 };
}
function* skyBeat() { fresh(); G.vi.gaze = { x: G.vi.x + 80, y: -300, until: RT + 4 }; yield narr(T.sky); offer('sun', PEN.sun); G.hint = { text: 'touch what is drawn in pencil, and it becomes real.', after: RT + 5, done: () => G.granted > 0 || G.ghosts.sun.state !== 'offer' || G.vi.x > X.penny + 60 }; }
function* pennyBeat() {
  const v = G.vi, S = G.S; fresh(); v.gaze = { x: X.pennyWin + 30, y: -130, until: RT + 9 };
  yield narr(T.penny); yield until(() => v.x > X.pennyWin - 150 || G.stopX == null);
  S.pennyBob = 0; yield pennySay('oh. morning, birdie.'); yield secs(.5);
  yield hand(PEN.happier); G.pencilT -= .07;
  // the page takes her back, and draws her again
  const said = G.said.find(q => q.a === PENNY); if (said) said.erasing = RT;
  const t0 = RT; rub(X.pennyWin + 31, -128, 70, 16);
  yield until(() => { S.pennyP = 1 - clamp((RT - t0) / .9, 0, 1); return S.pennyP <= 0; });
  G.said = G.said.filter(q => q.a !== PENNY); yield secs(.5); S.pennyHappy = true; Snd.sfx('draw');
  const t1 = RT; yield until(() => { S.pennyP = clamp((RT - t1) / 1.1, 0, 1); return S.pennyP >= 1; });
  S.pennyBounce = RT; yield pennySay('MORNING, BIRDIE! BIG DAY!');
  v.face = 'wide'; kick(v, .2); yield secs(.4); fresh(); yield narr(T.twice); v.face = 'flat';
  yield pennySay('say what twice, dear?');
  yield say(v, 'nothing. morning, mrs. pennywhistle.'); G.stopX = null;
}
function* taterBeat() {
  const v = G.vi, t = G.tater; fresh(); t.pose = 'cam'; t.face = 'grin';
  yield until(() => v.x > X.tater - 140 || G.stopX == null);
  t.f = -1; yield say(t, 'BIRDIE. look into the camera. say something historic.'); v.gaze = { x: t.x, y: -86, until: RT + 4 };
  yield say(v, '...hi.');
  yield say(t, 'HISTORIC. that is going in the documentary.');
  yield narr(T.taterIs);
  yield say(t, "day eighty-one of summer. the last one. birdie is wearing her sad shirt.");
  yield say(v, "it's my only shirt.");
  yield say(t, 'the tape never lies, birdie.');
  t.follow = true; G.stopX = null;
}
function* gnomeBeat() {
  const v = G.vi, t = G.tater; if (!t.follow) return; fresh(); v.gaze = { x: t.x, y: -86, until: RT + 3 }; yield say(v, 'did mrs. pennywhistle say good morning to you twice?');
  t.pose = 'idle'; yield say(t, 'she says good morning to me zero times. she thinks i stole her gnome.'); yield say(v, 'you did steal her gnome.'); yield say(t, 'i LIBERATED her gnome.'); t.pose = 'cam';
}
function* redoBeat() {
  const S = G.S, v = G.vi; yield until(() => NAMED.redo.r >= 1 && v.x >= X.redo); yield secs(.4);
  fresh(); yield hand(PEN.porch, { gap: 0 }); G.pencilT -= .07;
  const t0 = RT; rub(X.redo + 40, -60, 90, 10); rub(X.redo + 140, -100, 90, 10);
  yield until(() => { S.redoOut = clamp((RT - t0) / 1, 0, 1); return S.redoOut >= 1; }); Snd.sfx('draw');
  const t1 = RT; yield until(() => { S.redoIn = clamp((RT - t1) / 1.4, 0, 1); return S.redoIn >= 1; });
  v.gaze = { x: X.redo + 120, y: -80, until: RT + 3 }; v.face = 'wide'; yield narr(T.porch); v.face = 'flat';
  if (G.tater.follow) { yield say(G.tater, 'birdie. have you eaten anything today?'); } G.stopX = null;
}
function* gusBeat() {
  const l = G.gus, S = G.S; fresh(); l.born = true; l.p = 1; l.x = X.puddle + 420; l.f = -1; l.onBoard = true; l.moving = true; S.gus = 'far'; Snd.sfx('roll');
  yield narr(T.gus); offer('bridge', PEN.bridge); S.gus = 'go'; Snd.sfx('roll');
  yield until(() => l.x <= X.puddle + 44);
  if (S.bridge > .5 || G.ghosts.bridge.state === 'done') {
    yield until(() => l.x <= X.puddle - 70); S.gus = 'join'; l.face = 'grin'; yield say(l, 'NAILED IT. did you get that?');
    if (G.tater.follow) yield say(G.tater, 'i got it. it is going in the documentary.');
    yield narr(T.bridgeOk);
  } else {
    retract('bridge'); S.gus = 'fell'; Snd.sfx('splash'); splash(X.puddle, 26); l.pose = 'flail'; l.face = 'wide'; l.wet = 1; kick(l, -.25); l.hop = 18;
    for (const a of [G.vi, G.tater]) if (a.born && Math.abs(a.x - X.puddle) < 190) { a.wet = 1; a.face = a === G.vi ? 'annoyed' : 'wide'; kick(a, .25); }
    G.did.push('let gus find the puddle. (he always did.)');
    yield secs(.9); l.pose = 'idle'; l.face = 'grin'; yield say(l, 'i meant to do that.'); yield narr(T.fell); G.vi.face = 'flat';
    if (G.tater.follow) { G.tater.face = 'grin'; yield say(G.tater, 'oh, that is DEFINITELY going in the documentary.'); G.tater.face = 'soft'; }
    S.gus = 'join';
  }
  l.follow = true; G.stopX = null;
}
function* interview() {
  const v = G.vi, t = G.tater, S = G.S; fresh(); if (!t.follow) { G.stopX = null; return; }
  yield until(() => v.x >= X.bench - 20 || G.stopX == null);
  t.pose = 'cam'; t.face = 'soft'; t.f = 1; v.f = -1; yield secs(.4);
  yield say(t, 'okay. last interview. birdie. anything you want to say to me? for the record?');
  v.face = 'sad'; v.gaze = { x: t.x, y: -86, until: RT + 6 }; yield secs(.8);
  yield say(v, '...later. tonight. at the lake.'); v.face = 'flat';
  yield say(t, 'ooh. mysterious. the audience is hooked.');
  offer('say', PEN.sayNow); G.stopX = null;
  G.hint = { text: 'touch the pencil to make it real. or walk on.', after: RT + 4, done: () => G.ghosts.say.state !== 'offer' };
}
function* ending() {
  const v = G.vi, S = G.S, t = G.tater, gs = G.gus;
  if (G.ghosts.say.state === 'offer') retract('say');
  retract('sun'); G.hint = null; fresh();
  yield narr(T.stops); yield hand(PEN.far, { gap: .5 }); v.gaze = { x: X.edge + 120, y: -40, until: RT + 3 };
  G.frozen = RT; Snd.sfx('page'); Music.duck = .25; yield secs(.6);
  v.f = -1; yield say(v, 'tater?'); yield secs(.6); yield say(v, '...gus?'); v.f = 1;
  yield narr(T.stopped, { gap: .9 });
  // the hand comes down onto the page
  S.hand = RT; Snd.sfx('draw'); yield secs(2.4); fresh();
  S.lakeT = RT; yield hand(PEN.lakeWas, { gap: 1.6 });
  S.scribT = RT; G.pencilT -= .1; yield secs(1.6); yield hand(PEN.notIt, { gap: .4 });
  v.gaze = { x: X.edge + 200, y: -250, until: RT + 60 }; v.face = 'wide'; kick(v, .15);
  yield say(v, 'hey.'); S.handStill = RT; yield secs(1.2);
  v.face = 'flat'; yield say(v, 'are you... drawing me?'); yield secs(1);
  fresh(); yield hand(PEN.yes, { gap: .8 });
  yield say(v, 'okay. totally normal. cool. why?');
  yield hand(PEN.because); yield hand(PEN.eleven, { gap: .8 });
  v.face = 'worry'; yield say(v, 'what goes wrong?'); yield secs(1.4);
  fresh(); yield hand('(you\'ll see.)', { gap: 1 });
  const W2 = wristPos(handTip()[0], handTip()[1], handLean()); v.gaze = { x: W2[0], y: W2[1], until: RT + 8 }; S.wristGlow = RT;
  yield narr(T.wrist); v.pose = 'up'; yield secs(.6); yield narr(T.mine, { gap: .8 }); v.pose = 'idle';
  v.face = 'smug'; yield say(v, '...nice clip.'); v.face = 'flat';
  yield hand(PEN.thanks, { gap: 1.2 });
  fresh(); yield hand(G.granted > 0 ? PEN.helping : PEN.scared, { gap: .6 });
  yield hand(PEN.cant, { gap: .4 });
  S.eraserAt = [X.edge + 20, -175]; S.eraserShown = RT; Snd.sfx('draw'); yield secs(1.4);
  offer('eraser'); yield hand(PEN.maybe);
  G.hint = { text: 'touch the eraser. it is yours now.', after: RT + 4, done: () => G.ghosts.eraser.state !== 'offer' };
  yield until(() => G.ghosts.eraser.state === 'done'); yield secs(1.6);
  v.front = true; v.face = 'wide'; v.gaze = null; yield secs(.6); v.face = 'flat';
  yield say(v, '...who are you talking to?'); yield secs(1.2);
  fresh(); yield hand(PEN.see, { gap: 2 });
  G.endT = RT; Snd.sfx('page');
}

// place-bound beats: they start when birdie gets there. `stop` is where she stops on her own until the beat lets go
function mkTriggers() {
  return [
    { x: X.sky, run: skyBeat },
    { x: X.pennyWin - 260, run: pennyBeat, stop: X.pennyWin - 70 },
    { x: X.tater - 230, run: taterBeat, stop: X.tater - 60 },
    { x: X.tater + 60, run: gnomeBeat },
    { x: X.redo - 80, run: redoBeat, stop: X.redo + 30 },
    { x: X.puddle - 260, run: gusBeat, stop: X.puddle - 92 },
    { x: X.bench - 140, run: interview, stop: X.bench },
    { x: X.end - 40, run: ending, stop: X.end }
  ];
}
function stepTriggers() { const vx = G.vi.x; for (const t of G.triggers) if (!t.fired && vx >= t.x) { t.fired = true; if (t.stop != null) G.stopX = t.stop; run(t.run); } }

// touching a person: they notice. it never takes the walk away from you
const POKE = { vi: ['hi.', 'rude.'], tater: ["don't touch the talent.", "you're in the shot."], gus: ['sup.', 'high five? no? okay.'] };
function poke(a) {
  kick(a, .22); a.hop = 7; Snd.sfx('boing');
  if (G.frozen && a !== G.vi) return;
  if (G.said.some(s => RT - s.t0 < s.dur) || storyBusy()) return;
  a.pk = (a.pk || 0) + 1; say(a, POKE[a.id][(a.pk - 1) % 2]);
}
