'use strict';
// the morning, one wish at a time.
// the loop is always the same, and it is the whole game:
//   vi notices something (chalk: she says it out loud)
//   a wish shows up in pencil: a thing that isn't really there yet, twinkling
//   you are nobody. touch it, and it becomes real. the street answers, and vi takes the credit.
// you never have to. walk on and she shrugs. nothing waits on a hidden clock.

// ---------- every line. chalk lines are voiced (clips in vo3/), pencil lines are thoughts and stay silent ----------
const T = {
  diary: 'dear diary,', nobody: 'dear nobody.', vi: "i'm vi. short for violet. nobody calls me violet. not twice.", street: 'this is my street. welcome to my life.',
  sock: 'the sky was the color of a wet sock. it needed something.', happy: "ugh. it's too happy.",
  birds: "three birds on the wire. judging me. they'd look better in sunglasses.", cool: '...cool birds. cooler than me.',
  kow: 'mrs. kowalski is watching from her window again. that woman needs curtains.', curtains: "mrs. kowalski got curtains. you're welcome, mrs. kowalski.", mind: 'i did that. with my mind.', stare: "fine. stare. i'm used to it.",
  jess: "and there's jess. waiting at the corner. like always.", thanks: '...thanks.', buzz: "her phone buzzed. she didn't look. jess always looks.",
  puddle: "a puddle. and here comes leo. leo never looks where he's going.", bridge: 'i could build him a bridge. or... let it happen.', built: "i built a bridge. leo didn't even notice. typical.", found: 'leo found the puddle. the puddle found all of us.',
  brad: 'brad. at the bus stop. the guy who calls me "morticia." every. single. day.', soaked: "brad got soaked. he's quiet now. damp and quiet.", keeps: 'fine. he can keep talking. he will.', bus: 'the bus came. brad got on. technically, that counts.',
  miss: "miss what? it's tuesday.", going: 'okay. something is going on.', okay: '...okay.', no: 'no.', yes: 'yes?'
};
const TC = { // everyone else: [who, words]
  eyeliner: ['jess', "your eyeliner is uneven. it's working."], hmph: ['kow', 'HMPH.'], meant: ['leo', 'i meant to do that.'], bat: ['jess', 'you look like a drowned bat.'], sup: ['leo', 'sup.'],
  ayy: ['brad', 'ayy. MORTICIA.'], writes: ['brad', 'you still writing in that little diary? does it write back?'], hair: ['brad', 'my HAIR.'], humble: ['jess', 'he looks HUMBLE.'], died: ['brad', 'hey morticia... who died?'],
  gonna: ['jess', "i'm gonna miss this."], jwhat: ['jess', 'what.'], jwho: ['jess', 'who—'], lyes: ['leo', 'yes?'], lfriend: ['leo', 'hello, friend.'], bwhat: ['brad', 'what.'], bhey: ['brad', 'hey!'], clean: ['leo', 'clean.'], wait: ['jess', 'wait up.']
};
const PENCIL = { // thoughts. never voiced
  sun: '(i wish it would at least try.)', curtains: "(i wish she'd stop staring.)", cloud: "(i wish he'd just. stop. talking.)", you: '(is this you?)', quiet: "(you're quiet today.)"
};
for (const k in T) VOICE.want.add(voKey(T[k]));
for (const k in TC) VOICE.want.add(voKey(TC[k][0] + ':' + TC[k][1]));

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
    sun: { state: 'off', r: 62, pos: () => { const sx = Math.max(G.viewW * .3, G.viewW * .76 - (G.cam - (S.sunCam || 0)) * .05); return [G.cam + sx, -LAY.skyY]; }, draw: (kind, p, P) => drawSun(kind, p, P[0], P[1]), did: 'made the sky try. it tried too hard.' },
    shades: { state: 'off', r: 46, pos: () => [X.birds + 27, wireY(X.birds + 27) - 9], draw: null, did: 'three birds. three pairs of sunglasses.' },
    curtains: { state: 'off', r: 52, pos: () => [X.kowWin + 31, -121], draw: (kind, p) => drawCurtains(kind, p), did: 'got mrs. kowalski curtains.' },
    bridge: { state: 'off', r: 60, pos: () => [X.puddle, -10], draw: (kind, p) => drawBridge(kind, p), did: 'built leo a bridge. he did not notice.' },
    cloud: { state: 'off', r: 58, pos: () => [S.cloudX == null ? X.brad : S.cloudX, -178], draw: (kind, p, P) => drawCloud(kind, p, P[0], P[1], false), did: 'made it rain. only on brad.' }
  };
}
function offer(id, text) {
  const g = G.ghosts[id]; if (g.state !== 'off') return; g.state = 'offer'; g.t0 = RT; G.offered++;
  if (id === 'sun') G.S.sunCam = G.cam; if (id === 'shades') G.S.shadesOffer = true;
  if (text) g.row = pencil(text, { wish: id });
}
function retract(id) { const g = G.ghosts[id]; if (g.state !== 'offer') return false; g.state = 'off'; g.gone = RT; if (id === 'shades') G.S.shadesOffer = false; if (g.row && g.row.fade == null) g.row.fade = RT; return true; }
const GRANT = {
  *sun() { yield secs(1.5); G.vi.face = 'annoyed'; G.vi.gaze = { x: G.ghosts.sun.pos()[0], y: -260, until: RT + 4 }; yield narr(T.happy); G.vi.face = 'flat'; },
  *shades() { Snd.sfx('chirp'); yield secs(1.3); Snd.sfx('chirp'); yield narr(T.cool); },
  *curtains() { yield secs(1.1); Snd.sfx('swish'); yield say('kow', 'hmph', { at: [X.kowWin + 31, -156], col: COL.lav }); G.vi.face = 'smug'; yield narr(T.curtains); yield secs(.3); yield narr(T.mind); G.vi.face = 'flat'; },
  *bridge() { },
  *cloud() {
    const S = G.S, b = G.brad; yield secs(.9); S.raining = true; Snd.sfx('rain'); b.wet = 1; b.face = 'worry'; b.pose = 'idle'; kick(b, -.2); G.vi.face = 'smile';
    yield secs(1.1); Snd.sfx('rain'); yield say(b, 'hair'); yield narr(T.soaked); G.vi.face = 'flat';
    if (G.jess.follow) { G.jess.face = 'smile'; yield say(G.jess, 'humble'); G.jess.face = 'soft'; }
    S.bradDone = true; yield* busScene();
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
}

// ---------- the beats ----------
function* opening() {
  const v = G.vi; G.lock = true;
  yield secs(.9);
  const r = addRow('~dear diary,~', { dur: voDur(voKey(T.diary)) * .9 || .8, strike: 0 }); voPlay(voKey(T.diary), 'cur');
  yield secs(1.5); r.strikeT = RT; Snd.sfx('scratch'); Snd.sfx('draw'); yield secs(.8);
  v.born = true; v.p = 0; G.drawVi = RT; Snd.sfx('draw');
  yield narr(T.nobody); yield secs(.2);
  yield narr(T.vi); yield secs(.5);
  fresh(); G.worldOn = true; Snd.sfx('draw');
  yield narr(T.street);
  G.lock = false; G.hint = { text: 'touch the street. she walks there.', done: () => G.vi.x > 70 };
}
function* skyBeat() { fresh(); G.vi.gaze = { x: G.vi.x + 80, y: -300, until: RT + 4 }; yield narr(T.sock); offer('sun', PENCIL.sun); G.hint = { text: 'you are nobody. touch what is drawn in pencil.', after: RT + 5, done: () => G.granted > 0 || G.ghosts.sun.state !== 'offer' }; }
function* birdBeat() { fresh(); G.vi.gaze = { x: X.birds + 27, y: -180, until: RT + 5 }; yield narr(T.birds); offer('shades'); G.stopX = null; }
function* kowBeat() { fresh(); G.vi.gaze = { x: X.kowWin + 30, y: -121, until: RT + 6 }; yield narr(T.kow); offer('curtains', PENCIL.curtains); G.stopX = null; }
const SKIP = { *curtains() { fresh(); yield narr(T.stare); } }; // a wish she walked away from
function* jessBeat() {
  const j = G.jess, v = G.vi; fresh(); yield narr(T.jess);
  yield until(() => v.x > X.corner - 110 || G.stopX == null); j.pose = 'idle'; j.face = 'soft'; yield say(j, 'eyeliner'); v.blush = true; yield say(v, 'thanks'); v.blush = false;
  j.follow = true; G.stopX = null;
}
function* buzzBeat() {
  const j = G.jess; if (!j.follow) return; j.buzz = RT + 1.5; Snd.sfx('buzz'); yield secs(.7); j.face = 'worry'; yield secs(1.3); j.face = 'soft'; fresh(); yield narr(T.buzz);
}
function* leoBeat() {
  const l = G.leo, S = G.S; fresh(); l.born = true; l.p = 1; l.x = X.puddle + 420; l.f = -1; l.onBoard = true; l.moving = true; S.leo = 'far'; Snd.sfx('roll');
  yield narr(T.puddle); offer('bridge'); yield narr(T.bridge, { gap: 0 }); S.leo = 'go'; Snd.sfx('roll');
  yield until(() => l.x <= X.puddle + 44);
  if (S.bridge > .5 || G.ghosts.bridge.state === 'done') { // over he goes
    yield until(() => l.x <= X.puddle - 70); S.leo = 'join'; l.face = 'grin'; yield narr(T.built); yield say(l, 'sup');
  } else {
    retract('bridge'); S.leo = 'fell'; Snd.sfx('splash'); splash(X.puddle, 26); l.pose = 'flail'; l.face = 'wide'; l.wet = 1; kick(l, -.25); l.hop = 18;
    for (const a of [G.vi, G.jess]) if (a.born && Math.abs(a.x - X.puddle) < 190) { a.wet = 1; a.face = a === G.vi ? 'annoyed' : 'wide'; kick(a, .25); }
    G.did.push('let leo find the puddle. it found all of us.');
    yield secs(.9); l.pose = 'idle'; l.face = 'grin'; yield say(l, 'meant'); yield narr(T.found); G.vi.face = 'flat';
    if (G.jess.follow) { G.jess.face = 'smile'; yield say(G.jess, 'bat'); G.jess.face = 'soft'; }
    S.leo = 'join';
  }
  l.follow = true; G.stopX = null;
}
function* bradFar() { fresh(); yield narr(T.brad); }
function* bradBeat() {
  const b = G.brad, v = G.vi; b.pose = 'idle'; b.f = -1; b.face = 'smug'; kick(b, .12); yield say(b, 'ayy'); v.face = 'annoyed'; b.pose = 'point'; yield say(b, 'writes'); b.pose = 'idle';
  fresh(); offer('cloud', PENCIL.cloud); G.stopX = null;
}
function* bradSkip() {
  if (G.S.bradDone || G.ghosts.cloud.state === 'done') return; retract('cloud'); const b = G.brad; b.f = G.vi.x > b.x ? 1 : -1; yield say(b, 'died'); fresh(); yield narr(T.keeps); G.vi.face = 'flat'; G.S.bradDone = true; yield* busScene();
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
    if (G.answered) { v.face = 'wide'; kick(v, .2); yield secs(1); const po = v.pose; v.pose = 'up'; yield secs(.35); v.hoodDown = true; Snd.sfx('swish'); kick(v, .12); yield secs(.3); v.pose = po; v.face = 'soft'; yield secs(.4); yield say(v, 'okay'); }
  } else { v.front = true; yield narr(T.nobody, { gap: .3 }); pencil(PENCIL.quiet); yield secs(3); }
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
