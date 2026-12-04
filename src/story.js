'use strict';
// the morning, one thought at a time. one rule: only vi can see the ink. everyone else is having an ordinary tuesday.
// the loop is always the same, and it is the whole game:
//   vi notices something (chalk: she says it out loud), and thinks about it (pencil)
//   you are nobody, the ink. draw anything near what she's thinking about. nothing magic happens to the street:
//   it happens to her. she notices, and she does one small real thing she wouldn't have. the street answers that.
//   rubbing brings back what she wrote and rubbed out, which is where the real wishes are.
// you never have to. walk on and she shrugs. nothing waits on a hidden clock.

// ---------- every line. chalk lines are voiced (clips in vo3/), pencil lines are thoughts and stay silent ----------
const T = {
  diary: 'dear diary,', nobody: 'dear nobody.', vi: "i'm nell. short for eleanor. nobody's called me eleanor since my nan.", street: 'this is my street. welcome to my life.',
  sock: 'the sky was the color of a wet sock. it needed something.',
  birds: "three birds on the wire. judging me. they'd look better in sunglasses.",
  kow: 'mrs. kowalski is watching from her window again. that woman needs curtains.', stare: "fine. stare. i'm used to it.",
  jess: "and there's jess. waiting at the corner. like always.", thanks: '...thanks.', buzz: "her phone buzzed. she didn't look. jess always looks.",
  puddle: "a puddle. and here comes leo. leo never looks where he's going.", found: 'leo found the puddle. the puddle found all of us.',
  brad: 'brad. at the bus stop. he calls me "nelson." it has never once been nelson.', keeps: 'fine. he can keep talking. he will.', bus: 'the bus came. brad got on. technically, that counts.',
  can: 'a can took brad down. i will be taking credit for that.',
  miss: "miss what? it's tuesday.", going: 'okay. something is going on.', okay: '...okay.', no: 'no.', yes: 'yes?'
};
const TC = { // everyone else: [who, words]
  inside: ['jess', "your hoodie's on inside out. it's working."], hmph: ['kow', 'HMPH.'], meant: ['leo', 'i meant to do that.'], sponge: ['jess', 'you look like a sad sponge.'], sup: ['leo', 'sup.'],
  ayy: ['brad', 'ayy. NELSON.'], writes: ['brad', 'you still writing in that little diary? does it write back?'], died: ['brad', "nelson. nice hoodie. is it your dad's?"],
  gonna: ['jess', "i'm gonna miss this."], jwhat: ['jess', 'what.'], jwho: ['jess', 'who—'], lyes: ['leo', 'yes?'], lfriend: ['leo', 'hello, friend.'], bwhat: ['brad', 'what.'], bhey: ['brad', 'hey!'], clean: ['leo', 'clean.'], wait: ['jess', 'wait up.'],
  blink: ['brad', "nelson. blink twice if you're alive."], ow: ['brad', '...ow.'], litter: ['jess', 'who litters.']
};
const PENCIL = { // thoughts. never voiced
  again: '(again. she knows who it is without looking.)', sun: '(i wish it would at least try.)', curtains: "(i wish she'd stop staring.)", cloud: "(i wish he'd just. stop. talking.)", you: '(is this you?)', quiet: "(you're quiet today.)",
  // new with the one rule: what she thinks at the puddle, and what she writes when you answered a thought. handwriting only, no voice
  leo: "(i could say something. i won't.)", sunned: "(someone drew a sun. it's awful. i feel slightly better.)", birded: '(the birds look cool now. only i know.)',
  waved: "(i waved at mrs. kowalski. she waved back. we've lived next to each other for nine years.)", words: '(i said words to leo. out loud.)'
};
// what she writes and rubs out. you can rub it back. handwriting only, no voice: these are the quiet ones
const ERASED = { bus: '(i wish jess would just tell me.)' };
const FOUND = { hey: 'hey. that was rubbed out. that means no.', jess: "(don't tell jess.)", list: '(and somebody read the bit i rubbed out.)' };
const HELLO = { // the opening: she finds out someone is reading. handwriting only for now, no voice yet
  nobody: '(nobody reads this. obviously.)', weird: '...okay. that was weird.', drew: "(i drew that. i don't remember drawing that.)",
  how: "(if you're there: i think in pencil.)", make: '(you could draw back. if you feel like it.)'
};
for (const k in T) VOICE.want.add(voKey(T[k]));
for (const k in TC) VOICE.want.add(voKey(TC[k][0] + ':' + TC[k][1]));
T.hey = FOUND.hey; // said, not written. no clip yet
// the one rule's new lines. no clips yet: she says two things out loud she never would have, and two people answer
T.leoP = 'leo. puddle.'; T.ha = 'ha.'; T.laughed = "i laughed at brad. out loud. he stopped talking. turns out that's all it took.";
TC.huh = ['leo', 'huh?']; TC.funny = ['brad', "...what's funny."]; TC.jlaugh = ['jess', 'what are we laughing at.'];

// ---------- the conductor: one thing at a time, in order ----------
const Q = []; let cur = null;
function run(gen, first) { if (first) Q.unshift(gen); else Q.push(gen); }
function stepStory() {
  for (let n = 0; n < 50; n++) {
    if (!cur) { if (!Q.length) break; cur = { g: Q.shift()(), wait: null }; }
    if (cur.wait) { if (!cur.wait()) break; cur.wait = null; }
    const r = cur.g.next(); if (r.done) { cur = null; continue; } cur.wait = r.value;
  }
  stepSide();
}
const storyBusy = () => !!cur || Q.length > 0;
// a second lane for small reactions that can't wait for the beat in front of them (she notices you read something)
const SIDE = [];
function side(gen) { SIDE.push({ g: gen(), wait: null }); }
function stepSide() { for (let i = SIDE.length - 1; i >= 0; i--) { const s = SIDE[i]; if (s.wait && !s.wait()) continue; const r = s.g.next(); if (r.done) SIDE.splice(i, 1); else s.wait = r.value; } }
const secs = t => { const t1 = RT + t; return () => RT >= t1; };
const until = fn => fn;

// ---------- the diary: her handwriting at the top of the page ----------
const D = { rows: [], y: 0 };
function fresh() { for (const r of D.rows) if (r.fade == null) { r.fade = RT; D.wipe = RT; } D.y = 0; }
function addRow(text, o) {
  const L = LAY, lines = Hand.wrap(ctx, text.replace(/~/g, ''), L.sz, L.textW);
  if (D.y + lines.length > L.maxRows) fresh();
  const r = Object.assign({ text, lines: text.indexOf('~') >= 0 ? [text] : lines, t0: Math.max(RT, (D.wipe || -9) + .3), dur: 1, len: Hand.len(text), y: D.y, fade: null, kind: 'chalk' }, o || {});
  D.y += r.lines.length + (r.kind === 'pencil' ? .15 : 0); D.rows.push(r); return r;
}
// vi says a line: it writes itself across the top of the page in time with her voice
function narr(text, o) {
  const k = voKey(text), d = voDur(k), len = Hand.len(text), wd = d ? d * .93 : Math.max(.5, len / 17);
  const r = addRow(text, Object.assign({ dur: wd, voiced: !!d }, o || {})); voPlay(k, 'cur');
  const t1 = RT + Math.max(d, wd) + (o && o.gap != null ? o.gap : .4); return () => RT >= t1;
}
// a thought: pencil, quiet. it doesn't block anything
function pencil(text, o) { const r = addRow(text, Object.assign({ kind: 'pencil', dur: Hand.len(text) / 22 }, o || {})); return r; }
// someone says something: it floats over their head in their colour
function say(a, key, o) {
  const id = a.id || a, text = TC[key] ? TC[key][1] : T[key], k = id === 'vi' ? voKey(text) : voKey(id + ':' + text), d = voDur(k) || 1.1 + Hand.len(text) / 14;
  if (a.id) { a.talkT = RT; a.talkDur = d; kick(a, .08); }
  G.said = G.said.filter(s => s.a !== a); G.said.push(Object.assign({ a, text, t0: RT, dur: d + .5 }, o || {})); voPlay(k, id === 'vi' ? 'cur' : 'cast');
  const t1 = RT + d + .3; return () => RT >= t1;
}

// ---------- her thoughts: what she's thinking about right now ----------
// only she can see your ink. draw anything near the thing on her mind and it isn't the street that changes, it's her: she notices, and does one small real thing.
// one thought at a time. near(B, cx, cy, pts) asks if a drawing (its bounds and middle in street units, its points) is near enough. at() is where space draws for you.
const nearPts = (pts, x, y, r) => { for (let i = 0; i < pts.length; i += 2) if (Math.hypot(pts[i] - x, pts[i + 1] - y) < r) return true; return false; };
const THINK = {
  sky: { near: (B, cx, cy) => cy < -150, at: () => [G.vi.x + 80, -LAY.skyY], did: 'someone drew me a sun. it was awful. it helped.' }, // anything in the sky is the sun
  birds: { near: (B, cx, cy, pts) => [0, 1, 2].some(i => nearPts(pts, X.birds + i * 27, wireY(X.birds + i * 27) - 8, 30)), at: () => [X.birds + 27, wireY(X.birds + 27) - 10], did: 'gave the birds a look. only i know.' },
  kow: { near: B => B[2] > X.kowWin - 25 && B[0] < X.kowWin + 87 && B[3] > -185 && B[1] < -80, at: () => [X.kowWin + 31, -121], did: 'waved at mrs. kowalski. she waved back.' },
  leo: { near: (B, cx, cy) => Math.abs(cx - X.puddle) < 75 && cy > -110, at: () => [X.puddle, -45], did: 'said words to leo.' }, // or a creature in the puddle (stepThoughts)
  brad: { near: (B, cx, cy) => { const b = G.brad; return cy > -300 && (Math.abs(cx - b.x) < 45 || (B[0] - 10 < b.x && B[2] + 10 > b.x)); }, at: () => [G.brad.x, -180], did: 'laughed at brad. it worked.' } // on him, over him, or a creature beside him
};
function think(id, text) { unthink(); G.th = { id, t0: RT, row: text ? pencil(text) : null }; }
function unthink(id) { const th = G.th; if (!th || (id && th.id !== id)) return false; G.th = null; if (th.row && th.row.fade == null) th.row.fade = RT; return true; }
function mood(d) { G.mood = clamp(G.mood + d, 0, 1); } // the light is her mood: it follows this, slowly (update in main.js)
// you drew near it. she noticed. `how` is the can: a real can under brad's real foot
function answer(id, at, how) {
  const th = G.th; if (!th || th.id !== id) return; G.th = null; G.noticed++; G.did.push(how === 'can' ? 'rolled a can under brad. gravity did the rest.' : THINK[id].did);
  if (th.row) th.row.heard = RT; Snd.sfx('glit'); if (at) G.vi.gaze = { x: at[0], y: at[1], until: RT + 2.5 };
  if (id === 'brad') G.S.bradHeard = true;
  if (id === 'leo') G.S.warned = true; else run(REACT[how || id], true); // leo's is in his beat: he's already rolling
}
// what she does about it. small, real, and in her voice
const REACT = {
  *sky() { const v = G.vi; yield secs(.9); kick(v, .1); yield secs(.5); fresh(); pencil(PENCIL.sunned); dd().said = RT; mood(.18); yield secs(1.4); v.face = 'smile'; yield secs(2.4); if (v.face === 'smile') v.face = 'flat'; },
  *birds() { const v = G.vi; yield secs(.7); v.face = 'smug'; kick(v, .25); v.hop = 3; if (Snd.a && Snd.on) Snd.noise(.12, .06, 480, 1.4); yield secs(.6); fresh(); pencil(PENCIL.birded); dd().said = RT; mood(.12); yield secs(2.6); if (v.face === 'smug') v.face = 'flat'; }, // a snort
  *kow() { // she waves. mrs. kowalski, who has watched her for nine years, waves back
    const v = G.vi, S = G.S; yield secs(.7); v.face = 'smile'; v.pose = 'up'; v.gaze = { x: X.kowWin + 31, y: -125, until: RT + 4.5 }; kick(v, .15); Snd.sfx('swish'); yield secs(1.1);
    S.kowWave = RT; yield secs(1.8); v.pose = 'idle'; yield secs(.3); fresh(); pencil(PENCIL.waved); dd().said = RT; mood(.15); yield secs(3.6); if (v.face === 'smile') v.face = 'flat';
  },
  *brad() { // she laughs. out loud. he has never heard her laugh, and it's the end of him
    const S = G.S, b = G.brad, v = G.vi, j = G.jess; yield secs(.5); v.face = 'smile'; kick(v, .3); v.hop = 4; mood(.2); yield say(v, 'ha');
    v.face = 'wide'; v.blush = true; v.pose = 'up'; b.pose = 'idle'; b.f = v.x < b.x ? -1 : 1; b.face = 'tight'; kick(b, -.15); yield secs(.6); // she covers her mouth. too late
    yield say(b, 'funny');
    if (j.follow) { j.face = 'smile'; kick(j, .3); j.hop = 5; yield say(j, 'jlaugh'); j.face = 'soft'; }
    b.face = 'flat'; v.pose = 'idle'; yield secs(1); v.blush = false; fresh(); v.face = 'smug'; yield narr(T.laughed); v.face = 'flat';
    S.bradDone = true; yield* busScene();
  },
  *can() { // you rolled the can under his foot. a real can: he trips for real
    const S = G.S, b = G.brad, v = G.vi, c = G.can; Snd.sfx('clank'); c.vx = -c.vx * .3; c.vy = 90;
    b.pose = 'idle'; b.face = 'wide'; kick(b, -.3); b.hop = 14; b.tilt = -.18; yield secs(.35); b.tilt = -.32; Snd.sfx('boing'); yield secs(1.2);
    b.face = 'shut'; yield secs(.8); yield say(b, 'ow'); yield secs(.6);
    fresh(); v.face = 'smug'; mood(.12); yield narr(T.can); v.face = 'flat';
    if (G.jess.follow) { yield say(G.jess, 'litter'); }
    b.tilt = 0; S.bradDone = true; yield* busScene();
  }
};
// a drawing just landed. was it near what she's thinking about?
function heard(B, cx, cy, pts) { const th = G.th; if (th && THINK[th.id].near(B, cx, cy, pts)) { answer(th.id, [cx, cy]); return th.id; } return null; }
function stepThoughts(dt) {
  const S = G.S, th = G.th;
  // walk past mrs. kowalski without anything and the window goes on staring. (said before jess's corner, so it isn't late)
  if (th && th.id === 'kow' && G.vi.x > X.kowWin + 150 && unthink('kow')) { mood(-.1); run(SKIP.kow); }
  // one of yours sitting in the puddle while leo rolls at it: she sees it, and says something
  if (th && th.id === 'leo' && G.dd) { const c = G.dd.all.find(c => c.kind === 'crit' && c.awake && !c.t1 && !c.floaty && Math.abs(c.x - X.puddle) < 48); if (c) answer('leo', [c.x, c.y]); }
  // brad doesn't wait quietly while you think. one more, then he runs out
  if (th && th.id === 'brad' && !S.jab && RT - th.t0 > 11 && !storyBusy() && !VOICE.cur && !G.said.length) { S.jab = true; mood(-.06); const b = G.brad; b.pose = 'point'; kick(b, .12); say(b, 'blink'); setTimeout(() => { if (b.pose === 'point') b.pose = 'idle'; }, 2200); }
}

// ---------- what she rubbed out ----------
// her real wish stays pressed into the page. rub over it and it comes back, pale lead with the letters dark in it, like a pencil rubbing
function erasedRect() {
  const E = G.erased; if (!E || E.row.fade != null) return null; const r = E.row, L = LAY, sz = L.sz * .84, w = Hand.width(ctx, r.text, sz);
  const y = L.top + r.y * L.rowH + sz * .8; return [L.m - 22, y - sz * 1.4, w + 44, sz * 2.1, y, sz]; // roomy, so the rubbing frays out instead of ending in a clean box
}
function rubErased(x0, y0, x1, y1) {
  const E = G.erased, R = erasedRect(); if (!R) return;
  if (!E.cv || E.cw !== Math.round(R[2] * DPR)) { E.cv = document.createElement('canvas'); E.cw = E.cv.width = Math.round(R[2] * DPR); E.cv.height = Math.round(R[3] * DPR); E.rub = 0; }
  const c = E.cv.getContext('2d'), d = Math.hypot(x1 - x0, y1 - y0); c.setTransform(DPR, 0, 0, DPR, -R[0] * DPR, -R[1] * DPR); c.lineCap = 'round';
  // lead on its side: lots of short slanted strokes along your finger, never a smooth bar
  if (E.rub > R[2] * 3.2) { E.rub += 1; return; } // enough lead: past this it would turn into a solid bar
  const n = Math.max(3, Math.ceil(d / 1.6)), h = R[5] * .8, mid = R[4] - R[5] * .32;
  for (let i = 0; i < n; i++) { const t = i / n, px = lerp(x0, x1, t) + (Math.random() - .5) * 5, py = clamp(lerp(y0, y1, t), mid - h * .35, mid + h * .35) + (Math.random() - .5) * h * .5, l = h * (.4 + Math.random() * .6);
    c.strokeStyle = `rgba(200,198,216,${.16 + Math.random() * .2})`; c.lineWidth = .8 + Math.random() * 1.4; c.beginPath(); c.moveTo(px - l * .35, py + l * .5); c.lineTo(px + l * .35, py - l * .5); c.stroke(); }
  if (y1 > R[1] && y1 < R[1] + R[3]) E.rub += Math.min(d, 40); if (Math.random() < .35) Snd.sfx('rub');
  if (!E.found && E.rub > R[2] * 2.4) { E.found = true; E.foundAt = RT; G.S.read = true; side(foundIt); }
}
// she notices
function* foundIt() {
  const v = G.vi, j = G.jess, R = erasedRect(); yield secs(.4);
  v.face = 'wide'; kick(v, .25); v.hop = 5; if (R) v.gaze = { sx: R[0] + R[2] / 2, sy: R[4], until: RT + 2.5 };
  { const t0 = RT; yield until(() => !VOICE.cur || RT - t0 > 2.5); } yield secs(.5); // let her finish her sentence, but don't wait forever
  v.blush = true; yield say(v, 'hey');
  if (j.follow) { v.gaze = { x: j.x, y: -85, until: RT + 1.6 }; yield secs(1.6); } // jess didn't see. good
  v.blush = false; v.face = 'flat';
}

// ---------- the beats ----------
function* opening() {
  const v = G.vi; G.lock = true;
  yield secs(.9);
  const r = addRow('~dear diary,~', { dur: voDur(voKey(T.diary)) * .9 || .8, strike: 0 }); voPlay(voKey(T.diary), 'cur');
  yield secs(1.5); r.strikeT = RT; Snd.sfx('scratch'); Snd.sfx('draw'); yield secs(.8);
  v.born = true; v.p = 0; G.drawVi = RT; Snd.sfx('draw');
  yield narr(T.nobody); yield secs(.2);
  // who she's writing to: you. the ink answers her by drawing: your first drawing wakes up (doodle.js). a tap only sparkles
  pencil(HELLO.nobody); yield secs(2.2);
  G.helloAsk = RT; G.hint = { text: 'you are nobody. draw something.', after: RT + 1.5, done: () => G.hello };
  yield until(() => G.hello && G.hello.awake);
  const c = G.hello; v.face = 'wide'; kick(v, .3); v.hop = 9; Snd.sfx('boing'); v.gaze = { x: c.x, y: c.y, until: RT + 3.5 }; yield secs(.5); // she jumps
  fresh(); yield narr(HELLO.weird, { gap: .3 }); v.face = 'flat'; // rattled, for one beat
  pencil(HELLO.drew); yield secs(2.85); v.face = 'smug'; // then she takes the credit
  if (c.line) { pencil(c.line); dd().said = RT; yield secs(2.9); } v.face = 'flat';
  fresh(); pencil(HELLO.how); yield secs(2.7); pencil(HELLO.make); yield secs(2.5);
  // she says who she is while the street draws itself in. you can walk from here on
  fresh(); G.worldOn = true; G.lock = false; Snd.sfx('draw'); G.hint = { text: 'touch the street. she walks there.', after: RT + 5, done: () => G.vi.x > 70 };
  yield narr(T.vi); yield secs(.2); fresh(); yield narr(T.street);
}
function* skyBeat() { fresh(); G.vi.gaze = { x: G.vi.x + 80, y: -300, until: RT + 4 }; yield narr(T.sock); think('sky', PENCIL.sun); G.stopX = null; const m = dd().made; G.hint = { text: 'draw something for her.', after: RT + 4, done: () => dd().made > m || !G.th }; } // once, and it goes as soon as you draw
function* birdBeat() { fresh(); G.vi.gaze = { x: X.birds + 27, y: -180, until: RT + 5 }; yield narr(T.birds); think('birds'); G.stopX = null; }
function* kowBeat() { fresh(); G.vi.gaze = { x: X.kowWin + 30, y: -121, until: RT + 6 }; yield narr(T.kow); think('kow', PENCIL.curtains); G.stopX = null; }
const SKIP = { *kow() { fresh(); yield narr(T.stare); } }; // a window she walked past
function* jessBeat() {
  const j = G.jess, v = G.vi; fresh(); yield narr(T.jess);
  yield until(() => v.x > X.corner - 110 || G.stopX == null); j.pose = 'idle'; j.face = 'soft'; yield say(j, 'inside'); v.blush = true; yield say(v, 'thanks'); v.blush = false;
  j.follow = true; G.stopX = null; buzzAgain();
}
// jess's phone, more than once. the corner one she doesn't notice yet; after leo, she does. never in the way: in the side lane, and skipped rather than talk over a beat
function buzzAgain(line) {
  const g0 = G, j = G.jess;
  side(function* () {
    yield secs(2.2); const t0 = RT; yield until(() => G !== g0 || (!storyBusy() && !VOICE.cur && !G.endT) || RT - t0 > 6);
    if (G !== g0 || storyBusy() || VOICE.cur || G.endT || !j.follow || (G.erased && G.erased.foundAt && RT - G.erased.foundAt < 7)) return;
    j.buzz = RT + 1.5; Snd.sfx('buzz'); yield secs(.7); if (G !== g0) return; j.face = 'worry'; yield secs(1.3); if (j.face === 'worry') j.face = 'soft';
    if (line && !storyBusy() && !VOICE.cur) { fresh(); pencil(line); dd().said = RT; }
  });
}
function* buzzBeat() {
  const j = G.jess; if (!j.follow) return; yield until(() => !(j.buzz && RT < j.buzz + 1)); j.buzz = RT + 1.5; Snd.sfx('buzz'); yield secs(.7); j.face = 'worry'; yield secs(1.3); j.face = 'soft'; fresh(); yield narr(T.buzz);
}
function* leoBeat() {
  const l = G.leo, S = G.S, v = G.vi; fresh(); l.born = true; l.p = 1; l.x = X.puddle + 420; l.f = -1; l.onBoard = true; l.moving = true; S.leo = 'far'; Snd.sfx('roll');
  // she's thinking about it from the moment she sees him: a drawing there counts already
  think('leo'); yield narr(T.puddle); if (G.th && G.th.id === 'leo') G.th.row = pencil(PENCIL.leo); { const t0 = RT; yield until(() => S.warned || RT - t0 > 2.4); } S.leo = 'go'; Snd.sfx('roll');
  yield until(() => l.x <= X.puddle + 44 || S.warned);
  if (S.warned) { // she saw your drawing at the puddle, and for once she says it out loud. he swerves
    v.face = 'wide'; v.gaze = { x: l.x, y: -90, until: RT + 3 }; kick(v, .2); say(v, 'leoP'); yield secs(1.1); l.face = 'wide'; say(l, 'huh'); S.dodge = true;
    yield until(() => l.x <= X.puddle - 70); S.leo = 'join'; l.face = 'grin'; v.face = 'flat'; mood(.15); yield secs(.4); yield say(l, 'sup');
    fresh(); v.blush = true; pencil(PENCIL.words); dd().said = RT; yield secs(3); v.blush = false;
  } else {
    unthink('leo'); mood(-.08); S.leo = 'fell'; Snd.sfx('splash'); splash(X.puddle, 26); l.pose = 'flail'; l.face = 'wide'; l.wet = 1; kick(l, -.25); l.hop = 18;
    for (const a of [G.vi, G.jess]) if (a.born && Math.abs(a.x - X.puddle) < 190) { a.wet = 1; a.face = a === G.vi ? 'annoyed' : 'wide'; kick(a, .25); } // a real puddle. real water
    yield secs(.9); l.pose = 'idle'; l.face = 'grin'; yield say(l, 'meant'); yield narr(T.found); G.vi.face = 'flat';
    if (G.jess.follow) { G.jess.face = 'smile'; yield say(G.jess, 'sponge'); G.jess.face = 'soft'; }
    S.leo = 'join';
  }
  l.follow = true; G.stopX = null; buzzAgain(PENCIL.again);
}
function* bradFar() { fresh(); yield narr(T.brad); }
function* bradBeat() {
  const b = G.brad, v = G.vi, j = G.jess; b.pose = 'idle'; b.f = -1; b.face = 'smug'; kick(b, .12); yield say(b, 'ayy'); v.face = 'annoyed'; b.pose = 'point'; yield say(b, 'writes'); b.pose = 'idle';
  // the real wish. she looks at jess, writes it, and rubs it straight out. then she writes the one about brad instead
  fresh(); v.face = 'flat'; if (j.born) v.gaze = { x: j.x, y: -85, until: RT + 2.4 }; yield secs(.9);
  const e = pencil(ERASED.bus, { erased: true, lines: [ERASED.bus] }); // one line, even on a small phone, so it stays one thing to rub yield secs(e.dur + 1.1);
  e.eraseT = RT; Snd.sfx('erase'); kick(v, -.1); v.gaze = { x: v.x + 8 * v.f, y: 40, until: RT + 1 }; yield secs(1);
  G.erased = { row: e, rub: 0, found: false, cv: null };
  think('brad', PENCIL.cloud); G.stopX = null; // draw on him, over him, or beside him. or roll the can
}
function* bradSkip() {
  if (G.S.bradDone || G.S.bradHeard) return; unthink('brad'); const b = G.brad; b.f = G.vi.x > b.x ? 1 : -1; yield say(b, 'died'); fresh(); yield narr(T.keeps); G.vi.face = 'flat'; G.S.bradDone = true; yield* busScene();
}
function* busScene() {
  const S = G.S, b = G.brad, stopAt = X.brad - 150; S.bus = { x: G.cam - 420 }; Snd.sfx('bus'); const t0 = RT, x0 = S.bus.x;
  yield until(() => { const k = clamp((RT - t0) / 2.3, 0, 1); S.bus.x = lerp(x0, stopAt, 1 - Math.pow(1 - k, 2.2)); return k >= 1; });
  Snd.sfx('psst'); b.born = false; G.said = G.said.filter(s => s.a !== b); yield secs(1.2); Snd.sfx('bus'); const t1 = RT;
  yield until(() => { const k = (RT - t1) / 2.6; S.bus.x = stopAt + k * k * 1500; return S.bus.x > G.cam + G.viewW + 300; });
  S.bus = null; fresh(); yield narr(T.bus); S.busDone = true;
}
function* ending() {
  const v = G.vi, j = G.jess; if (!G.S.bradDone) yield* bradSkip(); fresh();
  if (j.follow) { j.face = 'sad'; yield say(j, 'gonna'); v.gaze = { x: j.x, y: -85, until: RT + 3 }; yield narr(T.miss); yield secs(1.4); j.face = 'soft'; }
  fresh();
  if (G.noticed > 0) {
    yield narr(T.going); yield secs(.5); v.f = 1; v.front = true; yield narr(T.nobody, { gap: .2 }); pencil(PENCIL.you); G.ask = RT;
    yield until(() => G.answered || RT - G.ask > 14);
    if (G.answered) { v.face = 'wide'; kick(v, .2); yield secs(1); v.face = 'soft'; yield say(v, 'okay'); }
  } else { v.front = true; yield narr(T.nobody, { gap: .3 }); pencil(PENCIL.quiet); yield secs(3); }
  if (G.S.read) { yield secs(.8); if (j.follow) v.gaze = { x: j.x, y: -85, until: RT + 2 }; yield secs(.6); pencil(FOUND.jess); yield secs(2.6); } // you read the rubbed-out wish. now it's a secret you share
  yield secs(1.6); G.endT = RT; Snd.sfx('page');
}

// place-bound beats: they start when vi gets there. `stop` is where she stops on her own until the beat lets go
function mkTriggers() {
  return [
    { x: X.sky, run: skyBeat, stop: X.sky + 70 },
    { x: X.birds - 150, run: birdBeat, stop: X.birds + 10 },
    { x: X.kowWin - 170, run: kowBeat, stop: X.kowWin - 62 },
    { x: X.corner - 190, run: jessBeat, stop: X.corner - 50 },
    { x: X.buzz, run: buzzBeat },
    { x: X.puddle - 230, run: leoBeat, stop: X.puddle - 92 },
    { x: X.brad - 330, run: bradFar },
    { x: X.brad - 150, run: bradBeat, stop: X.brad - 78 },
    { x: X.brad + 150, run: bradSkip },
    { x: X.end, run: ending, stop: X.end + 30 }
  ];
}
function stepTriggers() { const vx = G.vi.x; for (const t of G.triggers) if (!t.fired && vx >= t.x) { t.fired = true; if (t.stop != null) G.stopX = t.stop; run(t.run); } }

// touching a person: they notice. it never takes the walk away from you
const POKE = { vi: ['no', 'yes'], jess: ['jwhat', 'jwho'], leo: ['lyes', 'lfriend'], brad: ['bwhat', 'bhey'] };
function poke(a) {
  kick(a, .22); a.hop = 7; Snd.sfx('boing');
  if (VOICE.cur || VOICE.cast || G.said.some(s => RT - s.t0 < s.dur) || storyBusy()) return;
  a.pk = (a.pk || 0) + 1; say(a, POKE[a.id][(a.pk - 1) % 2]);
}

// ---------- toys: things on the street you can be, wish or no wish. every one of them answers ----------
// the can: touch it and you're the can. drag to roll it, let go to send it. vi kicks it if it's in her way.
function stepToys(dt) {
  if (!G.can) G.can = { x: X.corner + 150, vx: 0, vy: 0, h: 0, rot: 0, held: false, kicks: 0 };
  const c = G.can, v = G.vi;
  if (!c.held) {
    if (v.moving && v.vx > 0 && c.x - v.x > 0 && c.x - v.x < 10 && Math.abs(c.vx) < 40 && c.h <= 0) { // she kicks it
      c.vx = 150 + Math.random() * 40; c.vy = 70; Snd.sfx('clank'); c.kicks++; c.byYou = false;
      if (c.kicks === 1 && !storyBusy()) { fresh(); pencil('(kicked a can. very cinematic.)'); }
      else if (c.kicks === 3 && G.jess.follow && !storyBusy() && !G.said.length) say(G.jess, 'litter');
    }
    c.x += c.vx * dt; c.vx *= Math.pow(.4, dt); if (Math.abs(c.vx) < 4) c.vx = 0;
    c.vy -= 420 * dt; c.h += c.vy * dt; if (c.h < 0) { c.h = 0; if (c.vy < -60) { c.vy = -c.vy * .35; Snd.sfx('clank'); } else c.vy = 0; }
  }
  if (c.x < -150 || c.x > X.edge - 40) { c.x = clamp(c.x, -150, X.edge - 40); c.vx = -c.vx * .4; Snd.sfx('clank'); }
  c.rot += c.vx * dt / 5; if (!c.vx && c.h <= 0) { const q = Math.round(c.rot / (Math.PI / 2)) * Math.PI / 2; c.rot = lerp(c.rot, q, Math.min(1, dt * 8)); }
  // under brad's foot, while vi is wishing he'd stop: a real can, so he really trips. only if you sent it; her own kick doesn't count
  const b = G.brad; if (G.th && G.th.id === 'brad' && b.born && Math.abs(c.x - b.x) < 16 && Math.abs(c.vx) > 25 && c.byYou) answer('brad', [c.x, -6], 'can');
  // the bird you're being, or the one flying home
  const B = G.S.bird; if (B && !B.held) { const k = clamp((RT - B.back) / 1, 0, 1), hx = X.birds + B.i * 27, hy = wireY(hx); B.x = lerp(B.fx, hx, ease(k)); B.y = lerp(B.fy, hy, ease(k)) - Math.sin(k * Math.PI) * 30; if (k >= 1) G.S.bird = null; }
}
const canAt = (wx, wy) => G.can && Math.abs(wx - G.can.x) < 16 && wy > -26 && wy < 8;
function birdAt(wx, wy) { if (!NAMED.wire || NAMED.wire.r < 1) return -1; for (let i = 0; i < 3; i++) { const x = X.birds + i * 27; if (Math.hypot(wx - x, wy - (wireY(x) - 8)) < 15) return i; } return -1; }
