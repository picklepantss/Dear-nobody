'use strict';
// v41: the day goes on. after the school gate the page turns to lunch, 12:04. (GUIDE.md, "v41" and "v42")
// v42: matched to page 3 of the Finish Plan (PLAN.md): cafeteria chaos, then a hard cut toward the bathroom.
// lunch is one stop: sit with jess, brad comes over for revenge, you answer it (or don't), vi gets the blame,
// jess leaves first, vi follows her out, and everything goes silent. the bathroom itself is not built yet.
// loaded last. it swaps STORY's methods (and a few IDLE habits) while lunch is on, and swaps them back when you start again.
// new lines here have no recordings yet: they are written (and babbled). the list is in data/lines.md, "v41" and "v42".

const DAY = { ch: 'walk', m: {}, walkList: null };
const WALK = Object.assign({}, STORY); // the morning, as story.js wrote it
const IDLE_WALK = { jess: IDLE.jess, leo: IDLE.leo, brad: IDLE.brad };
const DRAWFAR_WALK = drawFar, WORLD_WALK = WORLD;

// the morning plays exactly as story.js wrote it. (v42 removed v41's mixtape setup: it came from the old outline.)
const WALK41 = Object.assign({}, WALK);

// ---------- the room ----------
const CAF = { W: 1120, DOOR: 1068, LADY: 205, COUNTER: [112, 302], BT: [468, 540], BRAD: 556, KID: 452, TABLE: [800, 870], SEAT: 786, JESS: 884, LEO: 750, TRAY: 810, REC: 828, KET: 842, CEIL: GROUND - 170, TOP: GROUND - 33 };
const KETC = '#e07a52'; // ketchup. not her red: that one is only for corrections.
const sitY = a => GROUND - 12 * scaleOf(a); // on a stool, feet on the floor
function seat(a, x, f) { a.x = x; a.goalX = null; a.sit = 'curb'; a.y = sitY(a); a.f = f; a.vx = 0; a.home = x; a.homeF = f; }
function unseat(a) { if (!a.sit) return; a.sit = null; a.y = GROUND; }
const KET = { kind: 'ketchup', name: 'the ketchup', x: CAF.KET, y: CAF.TOP, wig: -9, n: 0, st: {} };

function startLunch(direct) {
  const o = S || { mem: new Set() }, W0 = o.wishes || {};
  DAY.m = direct ? {} : { how: W0.bus ? W0.bus.how : null, flat: !!o.bradFlat, called: !!o.kowCalled || has('kow_called'), splash: has('splash'), unfair: o.unfair || 0, grants: o.grants || 0 };
  DAY.ch = 'lunch'; if (!direct) snapshot('turn');
  S = { mem: direct ? new Set() : o.mem, n: {}, row: null, stopT0: {}, stopLeft: {}, wishes: {}, askN: {}, indoor: 1, lf: new Set(),
    grants: DAY.m.grants || 0, unfair: DAY.m.unfair || 0, bradFlat: DAY.m.flat ? 1 : 0, kowCalled: DAY.m.called ? 1 : 0 };
  if (W0.bus && !direct) S.wishes.bus = W0.bus; // the corrected count at the bottom of the page stays corrected
  A = {}; lines = []; said = []; things = []; kept = []; phrases = []; crumbs = []; items = []; nq = []; npen = null; nwait = .8; timers = []; cur = null; ptrs = {}; walkDir = 0;
  S.t0 = RT; SPK.cur = null; SPK.q = []; SPK.endT = -9; padRelease(); PAD.kx = PAD.ky = 0; PAD.armed = true; holdKeys = {};
  WORLD = CAF.W; cam = 0;
  initToybox(); HOPS = HOPS.filter(h => !h.bird); S.bird = []; bods = []; CAN = null; DOG = null; GNOME = null; LAUN = []; COMB = null; PHONE = null; PUDS = [];
  KET.wig = -9; KET.n = 0; KET.why = null; HOPS.push(KETH);
  Object.assign(STORY, LUNCH); Object.assign(IDLE, IDLE_LUNCH); drawFar = drawCafFar;
  STORY.init();
  state = 'play'; song(SONGS.gHall); Music.duck = MUSIC_BASE;
}
const _startGame = startGame;
startGame = function () {
  DAY.ch = 'walk'; DAY.walkList = null; DAY.cutDone = 0; Object.assign(STORY, WALK41); Object.assign(IDLE, IDLE_WALK); drawFar = DRAWFAR_WALK; WORLD = WORLD_WALK;
  _startGame();
  if (/lunch/.test(location.hash)) startLunch(true); // #lunch: straight to lunch (for testing, or for playing it again)
};
const _finish = finish;
finish = function (list) {
  if (DAY.ch === 'walk') { DAY.walkList = list; startLunch(false); return; } // the morning doesn't end the day any more
  if (DAY.ch === 'lunch' && !DAY.cutDone) { hardCut(list); return; } // v42: the loudest scene runs straight into the quietest
  _finish(list);
};

// ---------- v42: the hard cut. sound out, one door, one flickering light. ----------
// page 3 of the plan: "a hard cut to the bathroom, no sound". the bathroom scene itself is not built yet, so this is
// where the build stops: a silent page with the door jess went through, then the list.
function hardCut(list) {
  DAY.cutList = list; DAY.cutT = RT; DAY.cutDone = 1; state = 'cut';
  voStop(); Music.set(null); ambLevel(0); turn = null; // no fade. a cut.
}
function endCut() { if (state !== 'cut') return; state = 'end'; _finish(DAY.cutList); }
const _render = render;
render = function () { if (state === 'cut') return renderCut(); _render(); };
function renderCut() {
  screenPaper(); centered(440, 720); const el = RT - DAY.cutT; boil('env');
  const on = !(Math.sin(RT * 23) > .55 && Math.sin(RT * 3.1) > .2); // the light that never quite works
  if (on) { const g = ctx.createRadialGradient(0, -170, 4, 0, -60, 230); g.addColorStop(0, 'rgba(225,235,255,.10)'); g.addColorStop(1, 'rgba(225,235,255,0)'); ctx.fillStyle = g; ctx.fillRect(-220, -220, 440, 420); }
  Pen.begin(9301, .3).line(-26, -184, -26, -176, 0).line(26, -184, 26, -176, 0).rect(-30, -176, 60, 5); Pen.draw(1, on ? '#8e93a8' : CAFDIM, 1.4, .95);
  Pen.begin(9302, .6).rect(-48, -96, 96, 190).line(-40, -88, -40, 86, 0); Pen.draw(clamp(el / .4, 0, 1), CAFINK, 1.7);
  Pen.begin(9303, .3).circ(32, 4, 4, 4); Pen.draw(clamp(el / .4, 0, 1), CAFINK, 1.4);
  Pen.begin(9304, .5).line(-200, 94, 200, 95, 2); Pen.draw(1, CAFDIM, 1.3, .9);
  boil('text'); Hand.write(ctx, 'GIRLS', 0, -110, 16, null, { align: 'center', face: FACE.scrawl, col: CAFDIM, seed: 9305 });
  if (el > 2.2) Hand.write(ctx, '(to be continued.)', 0, 170, 20, Math.floor((el - 2.2) * 30), { align: 'center', col: DIM, seed: 9306 });
  if (el > 7) endCut();
}
cvs.addEventListener('pointerdown', () => { if (state === 'cut' && RT - DAY.cutT > 2.5) endCut(); });
addEventListener('keydown', e => { if (state === 'cut' && (e.code === 'Space' || e.code === 'Enter') && RT - DAY.cutT > 2.5) endCut(); });
// heart on brad at lunch: there is exactly one person in this room he could fall for
const _lovables = lovables;
lovables = function (e) { if (DAY.ch === 'lunch' && e && e.id === 'brad' && A.lady && present(A.lady)) return [A.lady]; return _lovables(e); };
// brad doesn't chase anyone through a cafeteria. he stands there and fumes.
const _madPlan = madPlan;
madPlan = function (a, md, dt) { if (DAY.ch === 'lunch' && a.id === 'brad') return null; return _madPlan(a, md, dt); };

// the lunch lady stands behind her counter: drawn with the room, under the counter, not with everyone else
const _drawPerson = drawPerson;
drawPerson = function (a) { if (a && a.back && !DAY.backstage) return; return _drawPerson(a); };
// ---------- the ketchup: hop in, tap to squeeze ----------
const KETH = Hop({ id: 'ketchup', pad: 14, alive: () => DAY.ch === 'lunch' && !KET.gone, ell: () => [KET.x, KET.y - 8, 5, 10], camX: () => KET.x,
  enter() { KET.why = act('became the ketchup'); KET.wig = RT; if (Snd.a && Snd.on) Snd.tone(300, .1, 'triangle', .04, 200); if (once('ket_in')) note(KET, '(loaded.)', { x: KET.x, y: KET.y - 22, dur: 2.6 }); },
  tap() { squirt(); } });
function squirt() {
  KET.wig = RT; KET.n++; const b = A.brad; // a ketchup bottle has range. it goes for brad if brad is anywhere on screen.
  let t = b && out(b) && Math.abs(b.x - KET.x) < 300 ? b : null, bd = 120;
  if (!t) for (const p of people()) { if (p.erasedT != null) continue; const d = Math.abs(p.x - KET.x) + (p === vi() ? 30 : 0); if (d < bd) { bd = d; t = p; } }
  if (Snd.a && Snd.on) { Snd.noise(.22, .09, 900, .7); Snd.tone(160, .12, 'sawtooth', .02, 60); }
  const dir = t ? Math.sign(t.x - KET.x) || 1 : (KET.n % 2 ? 1 : -1);
  for (let i = 0; i < 12; i++) crumbs.push({ x: KET.x, y: KET.y - 16, vx: dir * (60 + Math.random() * 140), vy: -70 - Math.random() * 60, t: 0, col: KETC });
  (S.pops = S.pops || []).push({ s: 'SPLURT.', x: KET.x + dir * 20, y: KET.y - 40, t0: RT, size: 22, col: KETC });
  if (!t) { note(KET, '(the table got it.)', { x: KET.x, y: KET.y - 22, dur: 2.4 }); return; }
  const id = act('squeezed the ketchup at ' + nm(t));
  later(.25, () => { if (!out(t)) return; const w = wet(t, id, null, 'got ketchup on ' + (t === vi() ? 'her' : t.id === 'jess' || t.id === 'lady' ? 'her' : 'him')); if (w) { mem('ketchup_' + t.id); note(t, t === A.brad ? '(ketchup. all of it.)' : '(ketchup)', { dur: 3.4 }); S.roomLaughT = RT; roomLaugh(); } else note(t, '(more ketchup)', { dur: 2 }); });
}
function roomLaugh() { if (!Snd.a || !Snd.on) return; for (let i = 0; i < 7; i++) Snd.tone(260 + Math.random() * 300, .07, 'triangle', .012, 0, Snd.a.currentTime + .1 + i * .09); Snd.noise(1.1, .02, 1400, .6); }

// ---------- what brad says about this morning ----------
const BRAD_REMEMBERS = {
  wet: 'morticia. my socks are STILL wet.', smitten: "about this morning. that never happened.", erase: 'i lost five seconds this morning. i know it was you.',
  sleep: 'i fell asleep at a bus stop. people SAW, morticia.', fall: "i know you tripped me. i don't know how. but i know.", hit: "something hit me this morning. i have a list. you're on it.",
  missbus: 'i had to WALK, morticia. i had to walk.', give: "thanks for the comb. it doesn't make us friends.", startle: "i didn't scream this morning. that was a car."
};
const LUNCH_WISH = {
  s: 'i wish brad would just... leave us alone.', who: 'brad', rules: new Set(['erase', 'wet', 'startle', 'smitten', 'sleep', 'fall', 'hit']),
  can: () => !!(A.brad && present(A.brad)),
  lines: {
    wet: 'ketchup. all of brad. the whole room saw.', smitten: 'brad fell in love with the lunch lady. he forgot we exist.', erase: "brad blinked out. his tray didn't.",
    sleep: 'brad fell asleep holding a tray. a professional.', fall: 'brad went down. the tray went up.', hit: 'something hit brad. he blamed the ceiling.', startle: 'brad screamed. in front of the whole cafeteria.'
  },
  skip: 'fine. let him come.',
  granted: how => LUNCH.answered(how),
  after: () => LUNCH.laughBeat(),
  hints: [[6, () => { const b = A.brad; if (b && present(b)) { const r = personRect(b); glint({ x: r[0], y: r[1], w: r[2], h: r[3], life: 8, done: () => !!(S.wish && S.wish.done) }); } }],
          [11, () => { glint({ x: KET.x - 8, y: KET.y - 22, w: 16, h: 24, life: 10, done: () => KET.n > 0 || !!(S.wish && S.wish.done) }); note(KET, '(ketchup. loaded.)', { x: KET.x, y: KET.y - 24, dur: 4 }); }],
          [17, () => { if (A.brad && present(A.brad)) note(A.brad, '(he needs someone to love. anyone.)', { dur: 4.5 }); }]]
};
WISHES.lunch = LUNCH_WISH;

// ---------- habits at lunch: everyone has a seat to go back to ----------
function backToSeat(a, sp) {
  if (a.sit || a.home == null) return null;
  if (Math.abs(a.x - a.home) > 3) return { tx: a.home, sp: sp || 70 };
  seat(a, a.home, a.homeF); return null;
}
const IDLE_LUNCH = {
  jess(j) { return backToSeat(j, 70); },
  leo(l) { return backToSeat(l, 90); },
  brad(b) { if (S.bradWalk) return null; return backToSeat(b, 60); }
};
IDLE.lady = function (k) { if (k.home == null || k.goalX != null || k.stay) return null; if (Math.abs(k.x - k.home) > 3) return { tx: k.home, sp: 50 }; k.back = true; k.f = 1; return null; };

const LUNCH = {
  init() {
    const P = (id, x, o) => Object.assign(mkActor(id, x, GROUND, Object.assign({ scale: 1 }, o)), { kind: 'person', born: RT });
    A.vi = P('vi', 46, { headphones: true, z: 3 });
    A.jess = P('jess', CAF.JESS, { z: 2 }); seat(A.jess, CAF.JESS, -1);
    A.leo = P('leo', CAF.LEO, { z: 2.5 }); seat(A.leo, CAF.LEO, 1); // leo on vi's side of the table, so brad has to come past him
    A.brad = P('brad', CAF.BRAD, { z: 1 }); seat(A.brad, CAF.BRAD, -1);
    A.lady = P('lady', CAF.LADY, { z: .5, f: 1 }); A.lady.home = CAF.LADY; A.lady.back = true;
    A.kid = P('kid', CAF.KID, { z: .8, look: 'x', faint: true }); seat(A.kid, CAF.KID, 1);
    S.trayHeld = 1;
    A.vi.tapX = 120;
    wait(.9); narrate('lunch. 12:04.', { big: 1, keep: 1 }); wait(.4);
    then(() => note(A.lady, '(the cafeteria. where food goes to be misunderstood.)', { x: 206, y: CAF.CEIL + 14, dur: 6 }));
    narrate('jess is at our table. brad is at his.');
  },
  ltrig: [
    [100, () => { say('lady', "tuesday. it's the brown one."); say('vi', 'what is it.'); say('lady', 'brown.'); }],
    [CAF.BT[0] - 70, () => { const h = DAY.m.how, b = A.brad; if (!b) return; S.bradSaid = 1; chat('brad', BRAD_REMEMBERS[h] || 'ayy. MORTICIA.'); anim(b, 'o', 1); later(2.6, () => note(vi(), BRAD_REMEMBERS[h] ? '(brad has a grudge. today it has a reason.)' : '(every. single. day.)', { dur: 3.6 })); }],
    [CAF.DOOR - 40, () => LUNCH.end(), { must: () => !!S.lunchOver }]
  ],
  update(dt) {
    const v = vi(); if (!v) return;
    for (const [x, fn, o] of this.ltrig) { if (S.lf.has(x) || v.x <= x) continue; if (o && o.must && !o.must()) continue; S.lf.add(x); fn(); }
    // she sits down at the table when she gets there, and again if she gets up and stands around
    if (!S.done && !v.sit && !v.lock && Math.abs(v.x - CAF.SEAT) < 5 && !v.moving && !busy(v) && (!S.seatT || RT - (v.stillT || RT) > 1.4) && !S.lunchOver) this.sitDown();
    if (S.seatT && !S.lunchOver) { // keep the table in frame; lean left to take brad in as he comes
      const b = A.brad, k = A.lady, R = CAF.JESS + 14; let lo = b && S.bradWalk && out(b) ? Math.min(b.x, CAF.LEO) : CAF.LEO; if (k && !k.back && k.x > CAF.LEO - 120) lo = Math.min(lo, k.x - 16); const mid = Math.max((lo + R) / 2, (CAF.LEO + R) / 2 - 50);
      if (!(S.camAt && S.camAt !== S.myCam && RT < S.camAt.until)) S.camAt = S.myCam = { x: S.camFocus && RT < S.camFocus.until ? S.camFocus.x : mid, until: RT + .3 }; } // a payoff's own look wins for its few seconds
    this.wishStep(v);
    this.room(dt);
    if (S.trayFly) { const k = (RT - S.trayFly.t0) / .55; if (k >= 1) S.trayFly = null; }
  },
  sitDown() {
    const v = vi(); seat(v, CAF.SEAT, 1); v.tapX = null; S.trayHeld = 0; S.trayDown = 1;
    if (Snd.a && Snd.on) { Snd.noise(.12, .05, 1200, 1); Snd.tone(220, .06, 'triangle', .03); }
    if (S.seatT) return; S.seatT = RT; mem('lunch_sat');
    wait(.6);
    say('leo', "the brown one is good if you don't think about it.");
    say('vi', "i don't think about anything. it's a lifestyle.");
    then(() => { const j = A.jess; if (j) { anim(j, 'laugh', 1); note(j, '(fake.)', { dur: 3 }); } });
    say('jess', 'ha.');
    narrate('fake. her fake laugh has a little gap in it.');
    wait(1.2);
    then(() => this.bradGo());
  },
  bradGo() { // brad gets up with his tray. he takes his time. that's the point.
    const b = A.brad; if (!b || S.bradWalk) return; S.bradWalk = RT; unseat(b); b.tray = 1; b.speed = 14; b.goalX = CAF.SEAT - 104; S.camFocus = { x: b.x + 60, until: RT + 3.2 };
    b.then = () => { if (!S.bradWalk || (S.wish && S.wish.done)) return; anim(b, 'laugh', 1.2); chat('brad', 'ayy. MORTICIA.'); later(4.5, () => { if (!S.bradWalk || (S.wish && S.wish.done)) return; b.goalX = CAF.SEAT - 64; b.speed = 10; b.then = () => this.dump(); }); };
    this.wishOpen('lunch');
    narrate('and here comes brad. with a tray. and a reason.');
  },
  answered(how) { // you got there first
    const b = A.brad; S.bradWalk = 0; if (b) { b.goalX = null; b.then = null; if (b.tray) { b.tray = 0; S.trayDrop = { x: b.x, t0: RT }; if (Snd.a && Snd.on) later(.3, () => { Snd.noise(.3, .12, 1800, .6); Snd.tone(900, .1, 'square', .02, 300); }); } }
    mem('lunch_' + how); S.lunchHow = how; later(5, () => this.ladyCome());
    if (how === 'smitten') { later(.6, () => { S.camFocus = { x: CAF.LADY + 70, until: RT + 6 }; }); later(3.8, () => { if (A.lady) { A.lady.f = 1; sayNow('lady', '...extra pudding?'); } }); }
    if (b) later(4, () => { if (sget(b, 'mad')) sclr(b, 'mad'); });
  },
  dump() { // you didn't. he "trips". the tray goes on vi.
    const b = A.brad, v = vi(), W = S.wish; if (!b || (W && W.done) || S.dumped) return;
    S.dumped = RT; S.bradWalk = 0; mem('lunch_dump'); S.lunchHow = 'dump'; later(4, () => this.ladyCome());
    if (W) { W.done = RT; W.skipT = RT; W.how = 'skip'; } // her wish gets struck out
    interrupt();
    say('brad', 'oops.');
    then(() => {
      b.tray = 0; S.trayFly = { x0: b.x, x1: v.x, t0: RT }; anim(b, 'laugh', 1.6);
      later(.5, () => { const id = ev('dump', b, 'dumped his tray on vi', null); wet(v, id, b, 'got lunch dumped on her'); note(v, '(brown.)', { dur: 3.4 }); (S.pops = S.pops || []).push({ s: 'SPLAT.', x: v.x, y: v.y - charH(v) - 30, t0: RT, size: 28, col: INK }); S.shakeT = RT; closeup(v, 2.4); roomLaugh(); S.roomLaughT = RT; if (Snd.a && Snd.on) { Snd.noise(.5, .14, 700, .5); Snd.tone(120, .3, 'sine', .12, 50); } });
    });
    wait(2.2);
    then(() => { const j = A.jess; if (j) { anim(j, 'laugh', 3.2); later(3.3, () => anim(j, 'laugh', 2)); (S.pops = S.pops || []).push({ s: 'SNRK.', x: j.x, y: j.y - charH(j) - 26, t0: RT + .4, size: 22, col: ACC.cyan }); closeup(j, 2.6); } if (A.leo) anim(A.leo, 'laugh', 2.4); });
    say('jess', "i'm sorry. i'm SO sorry. your FACE.");
    narrate('she laughed. a real one. the big one, with the snort.');
    then(() => { if (A.brad) { A.brad.goalX = null; } });
    wait(1); then(() => this.blame());
  },
  laughBeat() { // after an answer: jess laughs. it's the one with the gap in it.
    wait(.6);
    then(() => { const j = A.jess; if (j) { anim(j, 'laugh', 1.8); note(j, '(fake.)', { dur: 3 }); } });
    say('jess', 'HA. okay. that was good.');
    narrate('she laughed. the one with the gap.');
    wait(1); then(() => this.blame());
  },
  ladyCome() { // she saw it. she always sees it. she comes out from behind the counter.
    const k = A.lady; if (!k || S.ladyGo) return; S.ladyGo = RT; k.back = false; k.stay = 1; k.goalX = CAF.LEO - 50; k.speed = 64; k.then = () => { k.f = 1; S.ladyHere = RT; };
  },
  blame() { // whatever happened, it was vi. the whole room saw, so the lunch lady saw. (v42: no detention any more)
    const k = A.lady; if (!k || S.blameT) return; S.blameT = RT;
    then(() => { this.ladyCome(); S.blameT = RT; });
    until(() => !!S.ladyHere || RT - S.blameT > 12);
    say('lady', 'you. the one in black.');
    say('vi', '...me?');
    say('lady', 'you know what.');
    narrate('i genuinely did not know what.');
    then(() => { mem('lunch_blamed'); k.stay = 0; k.goalX = k.home; k.speed = 55; k.then = () => { k.back = true; }; });
    wait(1.2);
    then(() => this.jessGoes());
  },
  jessGoes() { // jess gets up first. she leaves her tray. that's the cut toward the bathroom (page 3, part two: not built yet)
    const j = A.jess;
    if (j) then(() => { unseat(j); j.home = null; j.f = 1; j.goalX = CAF.DOOR; j.speed = 52; j.then = () => { j.back = true; S.jessOut = RT; if (Snd.a && Snd.on) Snd.noise(.3, .03, 500, .8); }; });
    say('jess', "i'll be right back.");
    until(() => !!S.jessOut || !A.jess || RT - S.blameT > 20);
    narrate('she left her tray. she never leaves her tray.');
    then(() => { S.lunchOver = RT; S.ban = null; const v = vi(); if (v && v.sit) { unseat(v); v.f = 1; } glint({ x: CAF.DOOR - 22, y: GROUND - 64, w: 44, h: 64, life: 900, done: () => S.done }); });
  },
  end() { // out the doors. jess stays at the table. (her face drops when vi's back is turned. that's js/engine.js secrets())
    const v = vi(); if (S.done) return; S.done = 1; v.lock = true; walkTo(v, CAF.DOOR); v.speed = 46;
    v.then = () => { v.inside = true; Snd.noise(.3, .03, 500, .8); };
    Music.duck = .25;
    wait(1.4); then(() => finish(lunchList()));
  },
  standUp() { const v = vi(); if (v && v.sit) { unseat(v); if (!S.lunchOver) note(v, '(lunch first.)', { dur: 2 }); } },
  stopNow() { const v = vi(); if (!v || S.done || S.lunchOver || !S.seatT && v.x < CAF.SEAT - 200) return null; return LSTOP; },
  stopPatient() { return false; },
  stopLeave() { },
  clampGo(gx) { const st = this.stopNow(); if (!st || gx <= st.gate()) return gx; if (RT - (S.notPastT || -9) > 3) { S.notPastT = RT; note(vi(), S.seatT ? '(lunch first.)' : '(our table.)', { dur: 2.2 }); } return st.gate(); },
  firstAsk(st) { return S.seatT ? '(lunch first.)' : '(our table.)'; },
  wishStep(v) { WALK.wishStep.call(STORY, v); },
  special() { return false; },
  onEv(e) {
    const W = S.wish; if (W && !W.done) { const D = WISHES[W.id]; if (D.rules.has(e.rule) && e.who === D.who) this.wishGrant(e.rule); }
  },
  onTap(a) {
    const L = { jess: ['what.', 'i know. i look tired.', "stop staring. it's weird."], leo: ['yes?', 'hello, friend.', 'did you need a hot dog opinion?'], brad: ['what do you want, morticia.'], lady: ['keep moving.', "it's brown. that's all i know."] }[a.id];
    if (L) { const i = S['tap' + a.id] = (S['tap' + a.id] || 0) + 1; sayNow(a.id, L[(i - 1) % L.length]); }
  },
  onErase(e) { if (nm(e) !== 'brad') WALK.onErase.call(STORY, e); }, // brad's own line comes from the wish
  onReturn(a) { if (a.id === 'brad') { sayNow('brad', '...did i fall asleep?'); } else WALK.onReturn.call(STORY, a); },
  drawBack() { drawCafRoom(); },
  drawFront() { drawCafFront(); },
  room(dt) { // the room's own sounds: a murmur, a fork, a tray somewhere, the tube that buzzes
    S.rmT = (S.rmT || 0) - dt; if (S.rmT > 0 || !Snd.a || !Snd.on) return; S.rmT = .9 + Math.random() * 1.4;
    Snd.noise(1.6, .009, 600 + Math.random() * 300, .5);
    if (Math.random() < .35) Snd.tone(2400 + Math.random() * 1200, .03, 'triangle', .006);
    if (Math.random() < .08) Snd.noise(.2, .03, 1800, .7);
    if (Math.random() < .25) { S.flickT = RT; Snd.tone(118, .35, 'sawtooth', .0025); }
  }
};
const LSTOP = { id: 'table', gate: () => CAF.SEAT, msg: '(our table.)', patience: 1e9 };
for (const k of ['wishOpen', 'wishGrant', 'leoJoin', 'curb']) LUNCH[k] = WALK[k];
LUNCH.payoff = function (D, how) { WALK.payoff.call(STORY, D, how); if (how === 'wet' && S.pops) S.pops = S.pops.filter(p => p.s !== 'sploosh.'); }; // ketchup already said SPLURT // the wish machinery is the same as the morning's

// ---------- the end page after lunch: the morning's list, then lunch's ----------
function lunchList() {
  const old = (DAY.walkList || []).filter(s => /^\d+\. /.test(s) && !/_{4}/.test(s) && !/^1\. nothing/.test(s)).map(s => s.replace(/^\d+\. /, ''));
  const h = S.lunchHow, add = [];
  const L = { wet: 'the ketchup. all of it.', smitten: "brad and the lunch lady. i don't want to talk about it.", erase: 'brad disappearing. indoors this time.', sleep: 'brad. asleep. holding a tray.', fall: 'brad. horizontal. in the cafeteria.', hit: 'whatever hit brad.', startle: 'brad screaming in the cafeteria.', dump: 'the tray. on me. (that one was brad.)' };
  if (L[h]) add.push(L[h]);
  for (const id of ['jess', 'leo', 'lady', 'vi']) if (has('ketchup_' + id) && !(id === 'brad')) add.push(id === 'vi' ? 'the ketchup on me.' : id === 'lady' ? 'the ketchup on the lunch lady.' : 'the ketchup on ' + id + '.');
  if (has('lunch_blamed')) add.push('whatever the lunch lady thinks i did.');
  const all = old.slice(-5).concat(add).slice(0, 9);
  const out = all.map((s, i) => (i + 1) + '. ' + s);
  out.push((all.length + 1) + '. ________');
  out.push('(to be continued.)');
  return out;
}

// ---------- drawing the cafeteria ----------
// flat white light from tube lights, a back wall with windows onto the wet-sock sky, a clock, the counter, tables.
const CAFFILL = '#0f1018', CAFINK = '#c9cbd6', CAFDIM = '#4d4f60', CAFFAR = '#34364a';
function cafWorld(par) { const c = ctx; c.save(); c.translate(0, GY); c.scale(Z, Z); c.translate(-cam * par, -GROUND); return c; }
function drawCafFar() {
  const c = ctx; boil('env');
  { const g = c.createLinearGradient(0, 300, 0, GY + 40); g.addColorStop(0, 'rgba(205,222,255,0)'); g.addColorStop(.35, 'rgba(205,222,255,0.035)'); g.addColorStop(.8, 'rgba(205,222,255,0.03)'); g.addColorStop(1, 'rgba(205,222,255,0)'); c.fillStyle = g; c.fillRect(0, 300, PW, GY - 260); } // flat white light, no edges
  // the ceiling: tiles in perspective above, tube lights hanging under it
  const par = .8, w = cafWorld(par), x0 = cam * par - 30, x1 = x0 + VIEWW + 60, C = CAF.CEIL;
  Pen.begin(6600, .4).line(x0, C, x1, C + .5, 0); Pen.draw(1, CAFDIM, 1.2, .9);
  Pen.begin(6601, .3); for (let x = Math.floor(x0 / 46) * 46; x < x1; x += 46) Pen.line(x, C, x - 14, C - 38, 0); Pen.line(x0, C - 18, x1, C - 18, 0).line(x0, C - 38, x1, C - 38, 0); Pen.draw(1, '#25263a', 1, .8);
  for (let i = Math.floor(x0 / 150); i <= Math.ceil(x1 / 150); i++) {
    const tx = i * 150 + 40, fl = S && S.flickT && RT - S.flickT < .3 && (i & 1) && Math.sin(RT * 90) > 0;
    const gg = c.createRadialGradient(tx + 25, C + 10, 2, tx + 25, C + 40, 120); gg.addColorStop(0, 'rgba(225,235,255,' + (fl ? .03 : .11) + ')'); gg.addColorStop(1, 'rgba(225,235,255,0)'); c.fillStyle = gg; c.fillRect(tx - 100, C, 250, 170);
    Pen.begin(6610 + (i & 255), .3).line(tx + 6, C, tx + 6, C + 6, 0).line(tx + 44, C, tx + 44, C + 6, 0).rect(tx, C + 6, 50, 4); Pen.draw(1, fl ? CAFDIM : '#8e93a8', 1.2, .95);
  }
  w.restore();
  // the back wall: windows (the sky is still a wet sock), a clock, a poster about feelings
  const p2 = .9, c2 = cafWorld(p2), y0 = GROUND - 140, y1 = GROUND - 84, xa = cam * p2 - 30, xb = xa + VIEWW + 60;
  for (let i = Math.floor(xa / 240); i <= Math.ceil(xb / 240); i++) {
    const wx = i * 240 + 330; if (wx < 380 || wx > 1060) continue;
    c2.fillStyle = '#151621'; c2.fillRect(wx, y0, 70, y1 - y0);
    Pen.begin(6650 + (i & 63), .4).rect(wx, y0, 70, y1 - y0).line(wx + 35, y0, wx + 35, y1, 0).line(wx, (y0 + y1) / 2, wx + 70, (y0 + y1) / 2, 0); Pen.draw(1, CAFDIM, 1.2, .9);
    const cx = wx + ((RT * 1.6 + i * 40) % 90) - 10; Pen.begin(6680 + (i & 63), .5).circ(cx, y0 + 14, 9, 5, Math.PI, TAU).circ(cx + 10, y0 + 11, 7, 5, Math.PI, TAU); Pen.draw(1, '#2e3042', 1, .8); // a cloud going past outside
    Pen.begin(6690 + (i & 63), .2); for (let k = 0; k < 6; k++) { const rx = wx + 6 + ((k * 23 + RT * 30) % 60), ry = y0 + 24 + ((k * 17 + RT * 60) % 26); Pen.line(rx, ry, rx - 1.5, ry + 4, 0); } Pen.draw(1, '#3a3d55', .8, .7); // drizzle
  }
  { const kx = 700, ky = GROUND - 150; c2.fillStyle = '#141520'; c2.beginPath(); c2.arc(kx, ky, 11, 0, TAU); c2.fill(); Pen.begin(6700, .3).circ(kx, ky, 11, 11); const mn = 4 + Math.min(40, (RT - ((S && S.t0) || RT)) / 30), am = mn / 60 * TAU - Math.PI / 2; Pen.line(kx, ky, kx + Math.cos(am) * 8, ky + Math.sin(am) * 8, 0).line(kx, ky, kx, ky - 6, 0); Pen.draw(1, '#9aa0b5', 1.2, .9); boil('text'); Hand.write(c2, '(it has said 12:04 for an hour.)', kx + 16, ky + 4, 10, null, { col: '#5d6075', seed: 6701 }); boil('env'); }
  { const px = 560, py = GROUND - 150; Pen.begin(6710, .4).rect(px, py, 34, 44); Pen.draw(1, CAFDIM, 1.1, .9); Pen.begin(6711, .6).heart(px + 17, py + 18, 7); Pen.draw(1, '#5f5470', 1.2, .9); boil('text'); Hand.write(c2, 'FEELINGS', px + 17, py + 38, 8, null, { align: 'center', face: FACE.scrawl, col: '#5d6075', seed: 6712 }); boil('env'); }
  // the back of the room: a long table of people who are not in this story, drawn the way she sees them
  { const by = GROUND - 44; Pen.begin(6720, .4).line(xa, by, xb, by + .5, 0); Pen.draw(1, CAFFAR, 1.1, .9);
    const laugh = S && S.roomLaughT && RT - S.roomLaughT < 2.5;
    for (let i = Math.floor(xa / 38); i <= Math.ceil(xb / 38); i++) { const r = mulberry32(hash(i * 977 + 5)); if (r() < .3) continue; const hx = i * 38 + r() * 14, bob = laugh ? Math.abs(Math.sin(RT * 14 + i)) * 3 : Math.sin(RT * 1.3 + i * 2.1) * .8, hh = by - 16 - r() * 6 - bob;
      Pen.begin(6730 + (i & 255), .5).circ(hx, hh, 5.5, 6).line(hx - 6, by, hx - 4, hh + 7, 0).line(hx + 6, by, hx + 4, hh + 7, 0); Pen.draw(1, CAFFAR, 1.1, .9); }
  }
  c2.restore();
}
function drawCafRoom() {
  const c = ctx; boil('env'); Pen.wmul = .78;
  // the floor: a hard line and tiles
  Pen.begin(4601, .6).line(0, GROUND + 2, WORLD, GROUND + 2, 4); Pen.draw(1, CAFINK, 1.5);
  Pen.begin(4602, .4); for (let x = Math.floor(cam / 40) * 40; x < cam + VIEWW + 40; x += 40) Pen.line(x, GROUND + 3, x - 12, GROUND + 34, 0); Pen.line(cam - 20, GROUND + 18, cam + VIEWW + 20, GROUND + 18, 0); Pen.draw(1, '#3a3c4e', 1, .7);
  // the doors: in, on the left; out, on the right
  Pen.begin(4610, .6).rect(4, GROUND - 92, 34, 92).line(21, GROUND - 92, 21, GROUND, 0).rect(CAF.DOOR - 20, GROUND - 92, 40, 92).line(CAF.DOOR, GROUND - 92, CAF.DOOR, GROUND, 0); Pen.draw(1, CAFINK, 1.5);
  boil('text'); Hand.write(ctx, 'EXIT', CAF.DOOR, GROUND - 100, 11, null, { align: 'center', face: FACE.scrawl, col: S.lunchOver ? RED : CAFDIM, seed: 4611 }); boil('env');
  // the lunch lady, behind her counter
  if (A.lady && A.lady.back) { DAY.backstage = 1; drawPerson(A.lady); DAY.backstage = 0; }
  { const [a, b] = CAF.COUNTER, top = GROUND - 46; fillPoly([a, top, b, top, b, GROUND, a, GROUND], CAFFILL);
    Pen.begin(4620, .7).rect(a, top, b - a, 46).line(a - 4, top, b + 4, top, 0).line(a + 10, top - 30, b - 10, top - 30, 0).line(a + 10, top - 30, a + 14, top, 0).line(b - 10, top - 30, b - 14, top, 0); Pen.draw(1, CAFINK, 1.6);
    Pen.begin(4621, .9); for (let i = 0; i < 4; i++) { const tx = a + 22 + i * 42; Pen.rect(tx, top - 8, 30, 8).scribble(tx + 15, top - 11, 6, 7); } Pen.draw(1, '#8a8c9c', 1.2, .9); // the trays of food. one is brown.
    boil('text'); Hand.write(ctx, "TUES: brown", (a + b) / 2, CAF.CEIL + 22, 14, null, { align: 'center', face: FACE.scrawl, col: '#9aa0b5', seed: 4622 }); boil('env');
    Pen.begin(4623, .4).rect(a + 40, CAF.CEIL + 6, b - a - 80, 24); Pen.draw(1, CAFDIM, 1.1, .9); }
  // tables and stools
  const table = (x0, x1, sd) => { const t = CAF.TOP; fillPoly([x0, t - 1, x1, t - 1, x1, t + 3, x0, t + 3], CAFFILL); Pen.begin(sd, .5).rect(x0, t - 1, x1 - x0, 4).line(x0 + 8, t + 3, x0 + 6, GROUND, 0).line(x1 - 8, t + 3, x1 - 6, GROUND, 0); Pen.draw(1, CAFINK, 1.6); };
  table(CAF.BT[0], CAF.BT[1], 4630); table(CAF.TABLE[0], CAF.TABLE[1], 4631);
  for (const [x, sd] of [[CAF.KID, 4640], [CAF.BRAD, 4641], [CAF.SEAT, 4642], [CAF.JESS, 4643], [CAF.LEO, 4644]]) { const sy = GROUND - 18; Pen.begin(sd, .4).line(x - 7, sy, x + 7, sy, 0).line(x - 4, sy, x - 5, GROUND, 0).line(x + 4, sy, x + 5, GROUND, 0); Pen.draw(1, '#8a8c9c', 1.3, .9); }
  Pen.wmul = 1;
}
function drawTray(x, y, rot, al) { // a cafeteria tray, side on: a long flat box with a scoop of brown on it
  const c = ctx; c.save(); c.translate(x, y); c.rotate(rot || 0); boil('char');
  fillPoly([-11, -2, 11, -2, 10, 1, -10, 1], CAFFILL, al); Pen.begin(4700, .3).poly([-11, -2, 11, -2, 10, 1, -10, 1], true); Pen.draw(1, INK, 1.3, al);
  Pen.begin(4701, .5).circ(-3, -4, 4, 2.6, Math.PI, TAU).line(4, -2, 6, -6, 0).line(7, -2, 8, -6, 0); Pen.draw(1, '#b49a7a', 1.3, al);
  c.restore();
}
function drawCafFront() {
  const v = vi(), T0 = CAF.TOP;
  // what's on our table: vi's tray, jess's tray, the ketchup
  if (S.trayDown) drawTray(CAF.TRAY, T0 - 1, 0, 1); drawTray(CAF.JESS - 24, T0 - 1, 0, 1);
  if (!KET.gone) { const c = ctx, k = RT - KET.wig, wg = k < .5 ? Math.sin(k * 34) * (1 - k / .5) * .2 : 0; c.save(); c.translate(KET.x, KET.y); c.rotate(wg); boil('char');
    const p = [-3.5, 0, 3.5, 0, 4, -10, 2, -13, 1, -16, -1, -16, -2, -13, -4, -10]; fillPoly(p, CAFFILL); colorIn(p, KETC, .55, 4711, 2.2); Pen.begin(4710, .3).poly(p, true); Pen.draw(1, KETC, 1.4, 1); c.restore(); }
  // trays in hands
  if (S.trayHeld && v && !v.sit) { const s = scaleOf(v); drawTray(v.x + v.f * 9 * s, v.y - (v.hy || 0) - 28 * s, 0, 1); }
  const b = A.brad; if (b && b.tray && out(b)) { const s = scaleOf(b); drawTray(b.x + b.f * 12 * s, b.y - (b.hy || 0) - 30 * s, Math.sin(RT * 2) * .03, 1); }
  if (S.trayFly && b) { const k = clamp((RT - S.trayFly.t0) / .55, 0, 1), x = lerp(S.trayFly.x0, S.trayFly.x1, k), y = GROUND - 50 - Math.sin(k * Math.PI) * 40; drawTray(x, y, k * Math.PI * 1.1, 1); }
  if (S.trayDrop) { const k = clamp((RT - S.trayDrop.t0) / .35, 0, 1); drawTray(S.trayDrop.x + 10, lerp(GROUND - 48, GROUND - 1, k * k), k * .5, 1); }
}
