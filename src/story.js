'use strict';
// the morning, one wish at a time.
// the loop is always the same, and it is the whole game:
//   vi notices something (chalk: she says it out loud)
//   a wish shows up in pencil: a thing that isn't really there yet, twinkling
//   you are nobody, the ink. rub over the pencil and it inks in and becomes real. the street answers, and vi takes the credit.
//   rubbing is the only verb. it also brings back what she wrote and rubbed out, which is where the real wishes are.
// you never have to. walk on and she shrugs. nothing waits on a hidden clock.

// ---------- every line. chalk lines are voiced (clips in vo3/), pencil lines are thoughts and stay silent ----------
const T = {
  diary: 'dear diary,', nobody: 'dear nobody.', vi: "i'm nell. short for eleanor. nobody's called me eleanor since my nan.", street: 'this is my street. welcome to my life.',
  sock: 'the sky was the color of a wet sock. it needed something.', happy: "ugh. it's too happy.",
  birds: "three birds on the wire. judging me. they'd look better in sunglasses.", cool: '...cool birds. cooler than me.',
  kow: 'mrs. kowalski is watching from her window again. that woman needs curtains.', curtains: "mrs. kowalski got curtains. you're welcome, mrs. kowalski.", mind: 'i did that. with my mind.', stare: "fine. stare. i'm used to it.",
  jess: "and there's jess. waiting at the corner. like always.", thanks: '...thanks.', buzz: "her phone buzzed. she didn't look. jess always looks.",
  puddle: "a puddle. and here comes leo. leo never looks where he's going.", bridge: 'i could build him a bridge. or... let it happen.', built: "i built a bridge. leo didn't even notice. typical.", found: 'leo found the puddle. the puddle found all of us.',
  brad: 'brad. at the bus stop. he calls me "nelson." it has never once been nelson.', soaked: "brad got soaked. he's quiet now. damp and quiet.", keeps: 'fine. he can keep talking. he will.', bus: 'the bus came. brad got on. technically, that counts.',
  can: 'a can took brad down. i will be taking credit for that.',
  miss: "miss what? it's tuesday.", going: 'okay. something is going on.', okay: '...okay.', no: 'no.', yes: 'yes?'
};
const TC = { // everyone else: [who, words]
  inside: ['jess', "your hoodie's on inside out. it's working."], hmph: ['kow', 'HMPH.'], meant: ['leo', 'i meant to do that.'], sponge: ['jess', 'you look like a sad sponge.'], sup: ['leo', 'sup.'],
  ayy: ['brad', 'ayy. NELSON.'], writes: ['brad', 'you still writing in that little diary? does it write back?'], hair: ['brad', 'my HAIR.'], humble: ['jess', 'he looks HUMBLE.'], died: ['brad', "nelson. nice hoodie. is it your dad's?"],
  gonna: ['jess', "i'm gonna miss this."], jwhat: ['jess', 'what.'], jwho: ['jess', 'who—'], lyes: ['leo', 'yes?'], lfriend: ['leo', 'hello, friend.'], bwhat: ['brad', 'what.'], bhey: ['brad', 'hey!'], clean: ['leo', 'clean.'], wait: ['jess', 'wait up.'],
  blink: ['brad', "nelson. blink twice if you're alive."], ow: ['brad', '...ow.'], litter: ['jess', 'who litters.']
};
const PENCIL = { // thoughts. never voiced
  again: '(again. she knows who it is without looking.)', sun: '(i wish it would at least try.)', curtains: "(i wish she'd stop staring.)", cloud: "(i wish he'd just. stop. talking.)", you: '(is this you?)', quiet: "(you're quiet today.)"
};
// what she writes and rubs out. you can rub it back. handwriting only, no voice: these are the quiet ones
const ERASED = { bus: '(i wish jess would just tell me.)' };
const FOUND = { hey: 'hey. that was rubbed out. that means no.', jess: "(don't tell jess.)", list: '(and somebody read the bit i rubbed out.)' };
const HELLO = { // the opening: she finds out someone is reading. handwriting only for now, no voice yet
  nobody: '(nobody reads this. obviously.)', weird: '...okay. that was weird.', drew: "(i drew that. i don't remember drawing that.)",
  how: "(if you're there: my wishes go in pencil.)", make: '(make them real. if you feel like it.)'
};
for (const k in T) VOICE.want.add(voKey(T[k]));
for (const k in TC) VOICE.want.add(voKey(TC[k][0] + ':' + TC[k][1]));
T.hey = FOUND.hey; // said, not written. no clip yet
TC.mmf = ['brad', 'mmf.']; T.scrib = "gave brad a moustache. he's never been quieter."; // the scribble way. no clips yet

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

// ---------- wishes: pencil things that twinkle until you touch them ----------
// state: off -> offer -> done.  pos() is where it is on the street, r how forgiving the touch is.
function mkGhosts() {
  const S = G.S;
  return {
    sun: { state: 'off', r: 62, need: 330, pos: () => { const sx = Math.max(G.viewW * .3, G.viewW * .76 - (G.cam - (S.sunCam || 0)) * .05); return [G.cam + sx, -LAY.skyY]; }, draw: (kind, p, P) => drawSun(kind, p, P[0], P[1]), did: 'made the sky try. it tried too hard.' },
    shades: { state: 'off', r: 46, need: 220, pos: () => [X.birds + 27, wireY(X.birds + 27) - 9], draw: null, did: 'three birds. three pairs of sunglasses.' }, // drawn on the birds themselves
    curtains: { state: 'off', r: 52, need: 300, pos: () => [X.kowWin + 31, -121], draw: (kind, p) => drawCurtains(kind, p), did: 'got mrs. kowalski curtains.' },
    bridge: { state: 'off', r: 40, need: 260, pos: () => [X.puddle, -10], draw: (kind, p) => drawBridge(kind, p), did: 'built leo a bridge. he did not notice.' },
    cloud: { state: 'off', r: 58, need: 380, pos: () => [S.cloudX == null ? X.brad : S.cloudX, -178], draw: (kind, p, P) => drawCloud(kind, p, P[0], P[1], false), did: 'made it rain. only on brad.' },
    scrib: { state: 'off', r: 0, pos: () => [G.brad.x, -93], draw: null, did: 'gave brad a moustache. it worked.' }, // not rubbed: your own scribble over his mouth (doodle.js)
    can: { state: 'off', r: 0, pos: () => [G.can.x, -6], draw: null, did: 'rolled a can under brad. gravity did the rest.' } // not rubbed: the can is a toy. roll it under him and that counts too
  };
}
function offer(id, text) {
  const g = G.ghosts[id]; if (g.state !== 'off') return; g.state = 'offer'; g.t0 = RT; G.offered++;
  if (id === 'sun') G.S.sunCam = G.cam; if (id === 'shades') G.S.shadesOffer = true;
  if (text) g.row = pencil(text, { wish: id });
}
function retract(id) { const g = G.ghosts[id]; if (g.state !== 'offer') return false; g.state = 'off'; g.gone = RT; if (id === 'shades') G.S.shadesOffer = false; if (g.row && g.row.fade == null) g.row.fade = RT; return true; }
const BRADWAYS = ['cloud', 'can', 'scrib'];
function settleBrad(id) { for (const w of BRADWAYS) { const g = G.ghosts[w]; if (w !== id && g.state === 'offer') { g.state = 'off'; g.gone = RT; } } } // one wish, one answer: the other way quietly goes
// the one verb. rub over a pencil wish and it inks in, a little with every stroke. a plain touch does a little too, so it never looks dead
function rubWish(id, ev, w, d, scr) {
  const g = G.ghosts[id]; if (g.state !== 'offer') return; g.ink = g.ink || 0;
  if (ev === 'start') { g.ink = Math.min(.95, g.ink + .04); Snd.sfx('scratch'); }
  else if (ev === 'move') { const P = g.pos(); if (Math.hypot(w[0] - P[0], (w[1] - P[1]) * 1.3) < g.r * 1.3) { g.ink += d / g.need; if (Math.random() < .3) Snd.sfx('scratch'); } }
  if (g.ink >= 1) grant(id, scr);
}
const GRANT = {
  *sun() { yield secs(1.5); G.vi.face = 'annoyed'; G.vi.gaze = { x: G.ghosts.sun.pos()[0], y: -260, until: RT + 4 }; yield narr(T.happy); G.vi.face = 'flat'; },
  *shades() { Snd.sfx('chirp'); yield secs(1.3); Snd.sfx('chirp'); yield narr(T.cool); },
  *curtains() { yield secs(1.1); Snd.sfx('swish'); yield say('kow', 'hmph', { at: [X.kowWin + 31, -156], col: COL.lav }); G.vi.face = 'smug'; yield narr(T.curtains); yield secs(.3); yield narr(T.mind); G.vi.face = 'flat'; },
  *bridge() { },
  *cloud() {
    const S = G.S, b = G.brad; settleBrad('cloud'); yield secs(.9); S.raining = true; Snd.sfx('rain'); b.wet = 1; b.face = 'worry'; b.pose = 'idle'; kick(b, -.2); G.vi.face = 'smile';
    yield secs(1.1); Snd.sfx('rain'); yield say(b, 'hair'); yield narr(T.soaked); G.vi.face = 'flat';
    if (G.jess.follow) { G.jess.face = 'smile'; yield say(G.jess, 'humble'); G.jess.face = 'soft'; }
    S.bradDone = true; yield* busScene();
  },
  *scrib() { // you scribbled over his mouth. it stays there
    const S = G.S, b = G.brad, v = G.vi; settleBrad('scrib'); Snd.sfx('scratch'); b.pose = 'idle'; b.face = 'tight'; kick(b, -.2); b.hop = 5; yield secs(1.1);
    const w = say(b, 'mmf'); b.talkDur = 0; yield w; yield secs(.7); b.face = 'worry'; yield secs(.6); // muffled: his mouth doesn't move
    fresh(); v.face = 'smug'; yield narr(T.scrib); v.face = 'flat';
    if (G.jess.follow) { G.jess.face = 'smile'; yield say(G.jess, 'humble'); G.jess.face = 'soft'; }
    S.bradDone = true; yield* busScene();
  },
  *can() { // you rolled the can under his foot
    const S = G.S, b = G.brad, v = G.vi, c = G.can; settleBrad('can'); Snd.sfx('clank'); c.vx = -c.vx * .3; c.vy = 90;
    b.pose = 'idle'; b.face = 'wide'; kick(b, -.3); b.hop = 14; b.tilt = -.18; yield secs(.35); b.tilt = -.32; Snd.sfx('boing'); yield secs(1.2);
    b.face = 'shut'; yield secs(.8); yield say(b, 'ow'); yield secs(.6);
    fresh(); v.face = 'smug'; yield narr(T.can); v.face = 'flat';
    if (G.jess.follow) { yield say(G.jess, 'litter'); }
    b.tilt = 0; S.bradDone = true; yield* busScene();
  }
};
function grant(id, sp) {
  const g = G.ghosts[id]; if (g.state !== 'offer') return; g.state = 'done'; g.t1 = RT; G.did.push(g.did); G.granted++;
  Snd.sfx('glit'); Snd.sfx('draw'); burst(sp[0], sp[1], 16); if (g.row) g.row.granted = RT; if (id === 'shades') G.S.shadesOffer = false;
  G.vi.gaze = { x: g.pos()[0], y: g.pos()[1], until: RT + 2.5 }; run(GRANT[id], true);
}
function stepGhosts(dt) {
  const S = G.S, gh = G.ghosts, k = id => gh[id].state === 'done' ? clamp((RT - gh[id].t1) / (id === 'sun' ? 1.8 : 1.2), 0, 1) : 0;
  // a wish you walk away from quietly goes, once it has scrolled off the page behind her
  for (const id of ['shades', 'curtains']) if (gh[id].state === 'offer' && gh[id].pos()[0] < G.cam - 36 && retract(id) && SKIP[id]) run(SKIP[id]);
  S.sun = k('sun'); S.shades = k('shades'); S.curtain = k('curtains'); S.bridge = k('bridge'); S.cloud = k('cloud');
  // brad doesn't wait quietly while you think. one more, then he runs out
  if (gh.cloud.state === 'offer' && !S.jab && RT - gh.cloud.t0 > 11 && !storyBusy() && !VOICE.cur && !G.said.length) { S.jab = true; const b = G.brad; b.pose = 'point'; kick(b, .12); say(b, 'blink'); setTimeout(() => { if (b.pose === 'point') b.pose = 'idle'; }, 2200); }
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
function* skyBeat() { fresh(); G.vi.gaze = { x: G.vi.x + 80, y: -300, until: RT + 4 }; yield narr(T.sock); offer('sun', PENCIL.sun); G.hint = { text: 'rub over what is drawn in pencil.', after: RT + 5, done: () => G.granted > 0 || G.ghosts.sun.state !== 'offer' }; }
function* birdBeat() { fresh(); G.vi.gaze = { x: X.birds + 27, y: -180, until: RT + 5 }; yield narr(T.birds); offer('shades'); G.stopX = null; }
function* kowBeat() { fresh(); G.vi.gaze = { x: X.kowWin + 30, y: -121, until: RT + 6 }; yield narr(T.kow); offer('curtains', PENCIL.curtains); G.stopX = null; }
const SKIP = { *curtains() { fresh(); yield narr(T.stare); } }; // a wish she walked away from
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
  const l = G.leo, S = G.S; fresh(); l.born = true; l.p = 1; l.x = X.puddle + 420; l.f = -1; l.onBoard = true; l.moving = true; S.leo = 'far'; Snd.sfx('roll');
  yield narr(T.puddle); offer('bridge'); yield narr(T.bridge, { gap: 0 }); S.leo = 'go'; Snd.sfx('roll');
  yield until(() => l.x <= X.puddle + 44);
  { const g = G.ghosts.bridge; if (g.state === 'offer' && (g.ink || 0) > .45) grant('bridge', [sx(X.puddle), sy(-10)]); } // most of the way inked is enough: he's already rolling
  if (S.bridge > .5 || G.ghosts.bridge.state === 'done') { // over he goes
    yield until(() => l.x <= X.puddle - 70); S.leo = 'join'; l.face = 'grin'; yield narr(T.built); yield say(l, 'sup');
  } else {
    retract('bridge'); S.leo = 'fell'; Snd.sfx('splash'); splash(X.puddle, 26); l.pose = 'flail'; l.face = 'wide'; l.wet = 1; kick(l, -.25); l.hop = 18;
    for (const a of [G.vi, G.jess]) if (a.born && Math.abs(a.x - X.puddle) < 190) { a.wet = 1; a.face = a === G.vi ? 'annoyed' : 'wide'; kick(a, .25); }
    G.did.push('let leo find the puddle. it found all of us.');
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
  offer('cloud', PENCIL.cloud); offer('can'); offer('scrib'); G.offered -= 2; G.stopX = null;
}
function* bradSkip() {
  if (G.S.bradDone || BRADWAYS.some(w => G.ghosts[w].state === 'done')) return; BRADWAYS.forEach(retract); const b = G.brad; b.f = G.vi.x > b.x ? 1 : -1; yield say(b, 'died'); fresh(); yield narr(T.keeps); G.vi.face = 'flat'; G.S.bradDone = true; yield* busScene();
}
function* busScene() {
  const S = G.S, b = G.brad, stopAt = X.brad - 150; S.bus = { x: G.cam - 420 }; Snd.sfx('bus'); const t0 = RT, x0 = S.bus.x;
  yield until(() => { const k = clamp((RT - t0) / 2.3, 0, 1); S.bus.x = lerp(x0, stopAt, 1 - Math.pow(1 - k, 2.2)); return k >= 1; });
  Snd.sfx('psst'); b.born = false; G.said = G.said.filter(s => s.a !== b); yield secs(1.2); Snd.sfx('bus'); const t1 = RT;
  yield until(() => { const k = (RT - t1) / 2.6; S.bus.x = stopAt + k * k * 1500; if (S.raining) S.cloudX = Math.max(X.brad, S.bus.x + 150); return S.bus.x > G.cam + G.viewW + 300; });
  S.bus = null; S.raining = false; S.cloudGone = true; fresh(); yield narr(T.bus); S.busDone = true;
}
function* ending() {
  const v = G.vi, j = G.jess; if (!G.S.bradDone) yield* bradSkip(); fresh();
  if (j.follow) { j.face = 'sad'; yield say(j, 'gonna'); v.gaze = { x: j.x, y: -85, until: RT + 3 }; yield narr(T.miss); yield secs(1.4); j.face = 'soft'; }
  fresh();
  if (G.granted > 0) {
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
    { x: X.sky, run: skyBeat },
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
  // under brad's foot, while vi is wishing he'd stop: that's an answer too. only if you sent it; her own kick doesn't count
  const b = G.brad; if (G.ghosts.can.state === 'offer' && b.born && Math.abs(c.x - b.x) < 16 && Math.abs(c.vx) > 25 && c.byYou) grant('can', [sx(c.x), sy(-6)]);
  // the bird you're being, or the one flying home
  const B = G.S.bird; if (B && !B.held) { const k = clamp((RT - B.back) / 1, 0, 1), hx = X.birds + B.i * 27, hy = wireY(hx); B.x = lerp(B.fx, hx, ease(k)); B.y = lerp(B.fy, hy, ease(k)) - Math.sin(k * Math.PI) * 30; if (k >= 1) G.S.bird = null; }
}
const canAt = (wx, wy) => G.can && Math.abs(wx - G.can.x) < 16 && wy > -26 && wy < 8;
function birdAt(wx, wy) { if (!NAMED.wire || NAMED.wire.r < 1) return -1; for (let i = 0; i < 3; i++) { const x = X.birds + i * 27; if (Math.hypot(wx - x, wy - (wireY(x) - 8)) < 15) return i; } return -1; }
