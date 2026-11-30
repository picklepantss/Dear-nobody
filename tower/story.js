'use strict';
// page one of a new story: the note in the library book.
// the loop has not changed: she notices something, a wish shows up in pencil, you touch it and it is real.
// what has changed is that nobody here thinks they did it.

const T = {
  minutes: 'minutes of the thursday club.', me: "present: wren. that's me. i write things down so they count.",
  office: "this is the office. it's a bench behind the library. bo named it.",
  dot: 'also present: dot. dot is early. dot thinks on time is late.',
  old: 'old business: nothing happened. that makes forty one tuesdays of nothing.',
  bo: 'bo is here. bo found a thing. bo finds a thing every week.', frog: 'last week it was a frog. it was a leaf.',
  stamp: 'the book was last stamped thirty years ago. the note was inside, folded very small.',
  motion: 'new business. motion to go and look. all in favour.', carried: 'motion carried. two to one.',
  light: "the light on the water tower just came on. in the middle of the day. it has never worked. not once in our lives.",
  kevin: "the gribbles' dog. his name is kevin. kevin barks at everybody for exactly nine minutes.",
  ball: 'kevin has a ball now. kevin has never been this quiet.', nine: 'nine minutes. dot timed it. tradition.',
  gate: "the gate to the old rail path. it's the short way. it has been locked my whole life.",
  opened: 'the gate opened. by itself. i am writing that down exactly as it happened.', under: 'we went under. dot has opinions about under.',
  big: 'and there it is. it was always this big. we just never walked this close.',
  soft: "there's a new line on the note. and the pencil isn't thirty years old. it smudges.",
  twice: 'the light blinked. twice.', none: 'nobody answered. the note just sat there. being impossible.',
  okay: '...okay.', ontime: "i'm on time.", no: 'no.', yes: 'what.'
};
const TC = {
  late: ['dot', "you're late."], latep: ['dot', "that's what late people say."],
  guys: ['bo', 'GUYS.'], fell: ['bo', 'it fell out of a library book. a NOTE.'],
  old30: ['dot', 'thirty years. whoever wrote that is old now. with a job.'], ghost: ['bo', 'or a ghost.'], gjob: ['dot', 'a ghost with a job.'],
  aye: ['bo', 'AYE.'], news: ['dot', 'this is how people end up on the news.'],
  coin: ['dot', 'coincidence.'], GHOST: ['bo', 'GHOST.'],
  borf: ['kevin', 'BORF. BORF. BORF.'], buddy: ['bo', 'kevin. buddy. you okay?'], threw: ['dot', 'who threw that?'],
  whatif: ['dot', "what if nobody's there?"], snacks: ['bo', 'then we eat snacks at a water tower.'], nosnacks: ['dot', 'we have no snacks.'], onesnack: ['bo', 'i have a snack.'],
  locked: ['dot', 'locked. good. we tried. home.'], dont: ['dot', "gates don't do that."], polite: ['bo', "this one's polite."], spiders: ['dot', 'there are SPIDERS under.'],
  uh: ['bo', 'uh. guys. the note.'], name: ['bo', 'it knows my NAME.'], hat: ['dot', 'it knows your HAT.'],
  notans: ['dot', "that's not an answer."], yes2: ['bo', 'twice means yes.'],
  dwhat: ['dot', 'what.'], dthink: ['dot', "i'm thinking."], byes: ['bo', 'yes?'], bfriend: ['bo', 'hello, friend.']
};
const PENCIL = {
  club: '(it meets on tuesdays. long story.)', note: '"if you found this, meet me at the water tower."', tower: '(nobody ever looks at the water tower.)',
  ball: '(i wish kevin had something better to do.)', hope: '(i hope somebody is there.)', gate: '(it would be nice if it just. opened.)',
  ps: '"p.s. you brought friends. good. nice hat, bo."', who: '(who are you?)'
};
const bark = () => { if (!Snd.a || !Snd.on) return; const t = Snd.a.currentTime; for (let i = 0; i < 3; i++) { Snd.tone(260, .13, 'square', .035, 150, t + i * .3); Snd.noise(.09, .05, 900, 1.2, t + i * .3); } };
const creak = () => { if (!Snd.a || !Snd.on) return; const t = Snd.a.currentTime; Snd.tone(240, .9, 'sawtooth', .018, 520, t); Snd.tone(330, .5, 'sawtooth', .012, 300, t + .7); };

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
// wren writes a line. no voices yet, so it gets a beat longer to be read
function narr(text, o) {
  const k = voKey(text), d = voDur(k), len = Hand.len(text), wd = d ? d * .93 : Math.max(.5, len / 17);
  const r = addRow(text, Object.assign({ dur: wd, voiced: !!d }, o || {})); voPlay(k, 'cur');
  const t1 = RT + Math.max(d, wd) + (o && o.gap != null ? o.gap : .9); return () => RT >= t1;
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
function mkGhosts() {
  return {
    tower: { state: 'off', r: 58, pos: () => { const P = towerPos(); return [P[0], P[1] - 36]; }, draw: (kind, p, P) => drawFarTower(kind, p, P[0], P[1] + 36), did: 'the tower light came on. first time in our lives.' },
    ball: { state: 'off', r: 50, pos: () => [X.kev - 10, -58], draw: (kind, p, P) => drawBall(P[0], P[1] + Math.sin(RT * 2) * 3, p, kind), did: 'kevin got a ball. nobody threw it.' },
    gate: { state: 'off', r: 60, pos: () => [X.gate + 30, -44], draw: (kind, p) => drawGateWish(kind, p), did: 'the rail gate opened. by itself.' }
  };
}
function offer(id, text) { const g = G.ghosts[id]; if (g.state !== 'off') return; g.state = 'offer'; g.t0 = RT; G.offered++; if (text) g.row = pencil(text, { wish: id }); }
function retract(id) { const g = G.ghosts[id]; if (g.state !== 'offer') return false; g.state = 'off'; g.gone = RT; if (g.row && g.row.fade == null) g.row.fade = RT; return true; }
const lookAll = (x, y, t) => { for (const a of [G.vi, G.dot, G.bo]) a.gaze = { x, y, until: RT + t }; };
const GRANT = {
  *tower() { const d = G.dot, b = G.bo; yield secs(1.3); Snd.sfx('tick'); const P = towerPos(); lookAll(P[0], -200, 5); fresh(); yield narr(T.light); d.face = 'worry'; yield say(d, 'coin'); d.face = 'soft'; b.face = 'wide'; yield say(b, 'GHOST'); b.face = 'grin'; },
  *ball() { const S = G.S, d = G.dot, b = G.bo; S.ballT = RT; yield secs(.5); Snd.sfx('boing'); yield secs(.6); Snd.sfx('boing'); S.hasBall = true; S.bark = false; fresh(); yield narr(T.ball); yield say(b, 'buddy'); d.face = 'worry'; yield say(d, 'threw'); d.face = 'soft'; },
  *gate() { const d = G.dot, b = G.bo; creak(); yield secs(1.4); fresh(); yield narr(T.opened); d.face = 'wide'; yield say(d, 'dont'); d.face = 'soft'; yield say(b, 'polite'); }
};
const SKIP = {
  *ball() { G.S.bark = false; fresh(); yield narr(T.nine); },
  *gate() { fresh(); yield narr(T.under); yield say(G.dot, 'spiders'); }
};
function grant(id, sp) {
  const g = G.ghosts[id]; if (g.state !== 'offer') return; g.state = 'done'; g.t1 = RT; G.did.push(g.did); G.granted++;
  Snd.sfx('glit'); Snd.sfx('draw'); burst(sp[0], sp[1], 16); if (g.row) g.row.granted = RT;
  G.vi.gaze = { x: g.pos()[0], y: g.pos()[1], until: RT + 2.5 }; run(GRANT[id], true);
}
function stepGhosts(dt) {
  const S = G.S, gh = G.ghosts, k = (id, d) => gh[id].state === 'done' ? clamp((RT - gh[id].t1) / d, 0, 1) : 0;
  if (gh.ball.state === 'offer' && gh.ball.pos()[0] < G.cam - 36 && retract('ball')) run(SKIP.ball);
  if (gh.gate.state === 'offer' && G.vi.x > X.gate + 44 && retract('gate')) run(SKIP.gate);
  S.tower = k('tower', 1.6); S.ball = k('ball', 1); S.gate = k('gate', 1.3);
}

// ---------- the beats ----------
function* opening() {
  const v = G.vi; G.lock = true;
  yield secs(.9);
  const r = addRow('~dear diary,~', { dur: .8, strike: 0 });
  yield secs(1.5); r.strikeT = RT; Snd.sfx('scratch'); Snd.sfx('draw'); yield secs(.8);
  v.born = true; v.p = 0; G.drawVi = RT; Snd.sfx('draw');
  yield narr(T.minutes, { gap: .3 }); pencil(PENCIL.club); yield secs(1.9);
  yield narr(T.me);
  fresh(); G.worldOn = true; G.S.towerCam = G.cam; Snd.sfx('draw');
  yield narr(T.office, { gap: .3 });
  G.lock = false; G.hint = { text: 'touch the street. she walks there.', done: () => G.vi.x > 40 };
}
function* officeBeat() {
  const v = G.vi, d = G.dot, b = G.bo, S = G.S;
  fresh(); yield narr(T.dot, { gap: .3 }); yield say(d, 'late'); yield say(v, 'ontime'); d.face = 'smug'; yield say(d, 'latep'); d.face = 'soft';
  fresh(); yield narr(T.old);
  b.born = true; b.p = 1; b.x = Math.max(G.cam + G.viewW + 50, X.boStop + 260); b.f = -1; S.bo = 'in'; Snd.sfx('roll'); lookAll(b.x, -90, 2.5);
  yield say(b, 'guys'); yield until(() => S.bo === 'here');
  fresh(); yield narr(T.bo, { gap: .3 }); yield narr(T.frog); b.face = 'wide'; yield say(b, 'fell'); b.face = 'grin';
  fresh(); pencil(PENCIL.note); Snd.sfx('draw'); yield secs(3.2); yield narr(T.stamp);
  yield say(d, 'old30'); yield say(b, 'ghost'); d.face = 'annoyed'; yield say(d, 'gjob'); d.face = 'soft';
  fresh(); pencil(PENCIL.note); yield secs(.6); yield narr(T.motion, { gap: .2 }); yield say(b, 'aye'); d.face = 'worry'; yield say(d, 'news'); d.face = 'soft'; v.face = 'smug'; yield narr(T.carried); v.face = 'flat';
  const P = towerPos(); v.gaze = { x: P[0], y: -200, until: RT + 5 }; fresh(); offer('tower', PENCIL.tower);
  G.hint = { text: 'touch what is drawn in pencil.', after: RT + 4, done: () => G.granted > 0 || G.ghosts.tower.state !== 'offer' || G.vi.x > 420 };
  d.follow = true; b.follow = true; G.stopX = null;
}
function* kevinBeat() { const S = G.S; fresh(); S.bark = true; bark(); G.vi.gaze = { x: X.kev, y: -30, until: RT + 5 }; yield narr(T.kevin, { gap: .2 }); bark(); yield say('kevin', 'borf', { at: [X.kev + 4, -52], col: COL.red }); offer('ball', PENCIL.ball); yield secs(1.6); G.stopX = null; }
function* softBeat() {
  const d = G.dot, b = G.bo; if (!d.follow) return;
  d.face = 'worry'; yield say(d, 'whatif'); yield say(b, 'snacks'); d.face = 'annoyed'; yield say(d, 'nosnacks'); yield say(b, 'onesnack'); d.face = 'soft';
  fresh(); pencil(PENCIL.hope);
}
function* gateBeat() { const d = G.dot; fresh(); G.vi.gaze = { x: X.gate + 30, y: -50, until: RT + 5 }; yield narr(T.gate, { gap: .3 }); d.face = 'smug'; yield say(d, 'locked'); d.face = 'soft'; offer('gate', PENCIL.gate); yield secs(2.2); G.stopX = null; }
function* ending() {
  const v = G.vi, d = G.dot, b = G.bo, S = G.S; retract('tower'); retract('gate');
  fresh(); lookAll(X.big, -260, 6); yield narr(T.big); yield secs(.5);
  b.face = 'worry'; yield say(b, 'uh'); lookAll(b.x, -70, 6);
  fresh(); pencil(PENCIL.note); yield secs(2.2); pencil(PENCIL.ps); yield secs(3.4);
  b.face = 'wide'; yield say(b, 'name'); yield say(d, 'hat'); b.face = 'grin';
  yield narr(T.soft); yield secs(.3);
  v.f = 1; v.front = true; pencil(PENCIL.who); G.ask = RT; G.hint = { text: 'touch the page. anywhere.', after: RT + 5, done: () => G.answered };
  yield until(() => G.answered || RT - G.ask > 18);
  if (G.answered) {
    yield secs(.9); S.blinkT = RT; Snd.sfx('tick'); lookAll(X.big, -300, 6); v.face = d.face = b.face = 'wide'; kick(v, .2); yield secs(.55); Snd.sfx('tick'); yield secs(1.2);
    fresh(); yield narr(T.twice, { gap: .4 }); d.face = 'worry'; yield say(d, 'notans'); b.face = 'grin'; yield say(b, 'yes2'); d.face = 'soft'; v.face = 'soft'; yield say(v, 'okay');
  } else { fresh(); yield narr(T.none); }
  yield secs(1.8); G.endT = RT; Snd.sfx('page');
}

function mkTriggers() {
  return [
    { x: 46, run: officeBeat, stop: 96 },
    { x: X.kev - 210, run: kevinBeat, stop: X.kev - 74 },
    { x: X.soft, run: softBeat },
    { x: X.gate - 190, run: gateBeat, stop: X.gate - 44 },
    { x: X.end, run: ending, stop: X.end + 24 }
  ];
}
function stepTriggers() { const vx = G.vi.x; for (const t of G.triggers) if (!t.fired && vx >= t.x) { t.fired = true; if (t.stop != null) G.stopX = t.stop; run(t.run); } }

// touching a person: they notice. it never takes the walk away from you
const POKE = { vi: ['no', 'yes'], dot: ['dwhat', 'dthink'], bo: ['byes', 'bfriend'] };
function poke(a) {
  kick(a, .22); a.hop = 7; Snd.sfx('boing');
  if (G.said.some(s => RT - s.t0 < s.dur) || storyBusy()) return;
  a.pk = (a.pk || 0) + 1; say(a, POKE[a.id][(a.pk - 1) % 2]);
}
