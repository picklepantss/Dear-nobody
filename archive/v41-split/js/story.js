'use strict';
// the stops (gates), wishes and the scenes of the morning
const AT_JESS = () => A.jess ? A.jess.x : null, AT_BRAD = () => A.brad ? A.brad.x : null, AT_PUD = (PUD[0] + PUD[1]) / 2;
// v23: the stops, in the order she meets them. gate: how far she goes until it's done. patience: seconds before 'tap again and i'll go' works.
const STOPS = [
  { id: 'jess', on: () => S.fired.has(520), gate: () => (A.jess ? A.jess.x : 640) + 30, done: () => !!(A.jess && A.jess.follow), msg: '(jess first.)', patience: 6 },
  { id: 'kow', on: () => !!S.kowStop, gate: () => KWIN + 34, done: () => !!(S.wishes.kow && S.wishes.kow.done && (S.wishes.kow.tick || S.wishes.kow.quiet || S.wishes.kow.skipT) && !npen && !nq.length), msg: "(she's watching. obviously.)", patience: 22 },
  { id: 'puddle', on: () => S.fired.has(PUD[0] - 190), gate: () => PUD[0] - 26, done: () => !!(S.leoDone || S.splash || S.rolled), msg: '(waiting for the disaster.)', patience: 40 },
  { id: 'bus', on: () => !!S.stopT, gate: () => SIGN - 22, done: () => !!(S.bus || (S.wishes.bus && S.wishes.bus.done && (S.wishes.bus.tick || S.wishes.bus.quiet))), msg: '(not yet. i want to see this.)', patience: 45 }
];
const WISHES = {
  kow: {
    s: "i wish she'd stop staring.", who: 'kow', rules: new Set(['erase', 'sleep', 'startle', 'smitten', 'wet', 'hit', 'fall']),
    can: () => !!(A.kow && A.kow.mode === 'window' && !S.curtained),
    poll: () => S.curtained ? 'curtain' : null,
    lines: { sleep: 'she fell asleep at the window. on duty. a first.', startle: 'she jumped so hard she left the window. victory.', smitten: "she's in love with something now. she's not looking at me. finally.", wet: 'mrs. kowalski got wet. she went inside to be mad about it.', hit: "something hit mrs. kowalski's window. she's reconsidering the whole window thing.", fall: 'mrs. kowalski fell over. she is still somehow watching.' },
    skip: "fine. stare. i'm used to it.",
    hints: [[9, () => glint({ x: WIN[0], y: WIN[1], w: WIN[2], h: WIN[3], life: 10, done: () => !!S.curtained })], [18, () => { if (A.kow) note(A.kow, '(curtains. someone. please.)', { x: WIN[0] + WIN[2] / 2, y: WIN[1] - 14, dur: 5 }); }]]
  },
  bus: {
    s: 'i wish brad would just... shut up.', who: 'brad', rules: new Set(['erase', 'wet', 'startle', 'smitten', 'sleep', 'fall', 'hit', 'missbus', 'give', 'board']),
    can: () => { const v = vi(); return !!(v && v.x < SIGN + 120 && A.brad && present(A.brad)); },
    lines: {
      wet: "brad got soaked. he's quiet now. damp and quiet.",
      startle: "brad screamed like a car alarm. then nothing. i'll take it.",
      smitten: "brad is in love with something. he stopped talking. somehow it's worse.",
      sleep: 'brad fell asleep standing up. peace on earth.',
      fall: 'brad. horizontal. very quiet down there.',
      hit: "something hit brad. he's rethinking some things.",
      missbus: 'brad missed the bus. i could hear him not talking from here.',
      give: 'someone gave brad his comb back. he said thanks. then he had nothing left.',
      board: 'the bus came. brad got on. technically, that counts.'
    },
    skip: 'fine. he can keep talking. he will.',
    granted: () => { if (A.brad) A.brad.heckN = 99; },
    after: () => later(6, () => { if (!S.bus && !S.done) S.busCall = RT; }),
    hints: [[12, () => { const b = A.brad; if (b && present(b)) { const r = personRect(b); glint({ x: r[0], y: r[1], w: r[2], h: r[3], life: 12, done: () => !!(S.wishes.bus && S.wishes.bus.done) }); } }],
            [24, () => { if (A.brad && present(A.brad)) note(A.brad, '(scribble-out-able?)', { dur: 5 }); }],
            [36, () => { if (FLY) glint({ x: FLY.x - 12, y: FLY.y - 12, w: 24, h: 24, life: 12, done: () => !!(S.wishes.bus && S.wishes.bus.done) }); }]]
  }
};
// v24: the bus stop is a place. you hear it change, the light comes in, she writes on the world.
const SIGNE = { kind: 'sign' };
function stopMood(dt, v) {
  const near = !S.done && ((v.x > BRADX - 520 && v.x < SIGN + 220) || (v.x < 520 && !S.fired.has(520))); // v25: the opening gets the light too
  S.mood = lerp(S.mood || 0, near ? (v.sit ? 1.6 : 1) : 0, Math.min(1, dt * .45));
  if (S.stopT && once('arrive')) {
    song(SONGS.gStop); ambLevel(.022); S.camAt = { x: (STOPV + BRADH) / 2, until: RT + 3 };
    later(1.6, () => note(SIGNE, '(the bus stop. where mornings go to die.)', { x: SIGN, y: 336, dur: 5 }));
    later(6.5, () => { if (A.brad && present(A.brad) && !(S.wishes.bus && S.wishes.bus.done)) note(A.brad, '(brad. drawn accurately.)', { dur: 4.5 }); });
  }
  if (has('_arrive') && !near && !v.sit && Music.cfg === SONGS.gStop) song(SONGS.gHome);
}
function drawLight(c) { // v24: low warm light through the street, stronger while they sit
  const m = (S && S.mood) || 0; if (m < .02) return;
  c.save();
  for (let i = 0; i < 4; i++) {
    const x0 = ((i * 120 - cam * .25) % 480 + 480) % 480 - 60 + Math.sin(RT * .07 + i * 1.9) * 14, w = 24 + (i % 3) * 20, a = (.02 + .012 * Math.sin(RT * .3 + i)) * m;
    const g = c.createLinearGradient(0, 70, 0, GY + 8); g.addColorStop(0, 'rgba(255,214,140,' + (a * 1.9).toFixed(4) + ')'); g.addColorStop(1, 'rgba(238,220,143,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0 + 150, 70); c.lineTo(x0 + 150 + w, 70); c.lineTo(x0 + w - 50, GY + 8); c.lineTo(x0 - 50, GY + 8); c.closePath(); c.fill();
  }
  const g2 = c.createLinearGradient(0, GY - 230, 0, GY + 6); g2.addColorStop(0, 'rgba(238,196,120,0)'); g2.addColorStop(1, 'rgba(238,196,120,' + (.08 * m).toFixed(4) + ')'); c.fillStyle = g2; c.fillRect(0, GY - 230, PW, 236);
  c.restore();
}
function drawPops() { // v24: the sound a thing made, written in the air
  if (!S.pops) return; S.pops = S.pops.filter(p => RT - p.t0 < 1.9);
  for (const p of S.pops) { if (RT < p.t0) continue; const k = (RT - p.t0) / 1.9, sz = p.size * (k < .1 ? .55 + k / .1 * .6 : 1.15 - k * .15); Hand.write(ctx, p.s, p.x, p.y - k * 24, sz, null, { align: 'center', face: FACE.scrawl, col: p.col, alpha: 1 - k * k, seed: 9100 }); }
}
const HECKLE = ['ayy. MORTICIA.', 'hey morticia... who died?', 'nice hair. did you do it yourself, or did a blender help?', 'you still writing in that little diary? does it write back?'];
const STORY = {
  init() {
    const P = (id, x, o) => Object.assign(mkActor(id, x, GROUND, Object.assign({ scale: 1 }, o)), { kind: 'person' });
    A.vi = P('vi', 170, { headphones: true, z: 3, born: -9 });
    A.jess = P('jess', 640, { z: 2, f: -1, pose: 'cross' });
    A.brad = P('brad', BRADH, { z: 1, f: -1, home: BRADH, nextBit: 0 }); // v22: past the sign, so the sign shows
    A.kow = P('kow', SX(1040), { z: 1, f: 1, born: -9, mode: 'out', errand: 'hang' });
    S.fired = new Set(); S.curtain = -9; S.birdCool = null; S.jph = 'open'; S.float = []; S.unfair = 0; S.kindN = 0; S.lastEvT = 0; S.banT = 25;
    PUDS = []; PUDN = 0; mkPuddle(PUD[0], PUD[1], true);
    GNOME = { kind: 'gnome', name: 'her gnome', owner: 'kow', x: GNOMEX, w: 12, h: 20, st: {} };
    DOG = mkDog();
    LAUN = [['her sheet', 'sheet', SX(975), 26, 44], ['her bloomers', 'bloomers', SX(1036), 18, 20], ['her sock', 'sock', SX(1094), 8, 16]].map(([name, cloth, hx, w, h]) => mkBod({ kind: 'laundry', name, cloth, owner: 'kow', x: hx, hx, line: true, w, h, bounce: 0, fr: 5, g: .7, wets: 1, low: cloth === 'sheet' }));
    COMB = mkBod({ kind: 'comb', name: "brad's comb", owner: 'brad', x: BRADX, w: 10, h: 3, bounce: .2, fr: 4, pocket: true, by: A.brad }); A.brad.carry = COMB;
    PHONE = mkBod({ kind: 'phone', name: "jess's phone", owner: 'jess', x: 640, w: 6, h: 9, bounce: .2, fr: 5, by: A.jess, wets: 1 }); A.jess.carry = PHONE;
    buildStreet();
    // the morning first, then the diary opens: "dear nobody." runs straight into the first line, like one entry
    // v25: no mom. she's already walking, alone, and she introduces herself.
    A.vi.tapX = 236;
    wait(1.2); narrate('dear diary,', { big: 1, keep: 1, strike: 1 }); wait(.85);
    narrate('dear nobody.', { big: 1, keep: 1 }); wait(.6);
    narrate("i'm vi. short for violet. nobody calls me violet. not twice.");
    narrate('this is my street. welcome to my life.'); wait(.4);
    then(() => { S.introDone = RT; });
    narrate('tuesday. walking to school. alone. as usual.');
    // a short beat for the loose word "alone" to be noticed. it only pauses her narration, never her feet.
    until(() => { const w = S.lw.alone, L = w.L; if (w.state === 'wait') return true; if (!L.doneT) return false; const age = RT - L.doneT; return NB.in === w.hop && w.state === 'line' ? age > 8 : age > 2.5 || w.state !== 'line' || vi().x > 300; });
  },
  // the day is a row of moments. passing one starts it; nothing waits for anything and nothing holds her back.
  // narration a moment brings is dropped if she has walked far past it by the time it would be said (maxX).
  triggers: [
    [250, () => { if (A.mom) delete A.mom; narrate('the sky was the color of a wet sock. it needed something.', { maxX: 1100 }); S.skyAsk = RT; glint({ spark: 1, screen: 1, x: 120, y: 236, life: 14, done: () => has('sky') }); }],
    [400, () => { narrate("three birds on the wire. judging me. they'd look better in sunglasses.", { maxX: 820, at: BIRDS[0] + 50 }); S.birdAsk = RT; glint({ x: 442, y: 316, w: 74, h: 24, done: () => S.birdCool || !S.bird.some(b => b.mode === 'wire') }); }],
    // jess: she's at the corner; she falls in beside vi when vi reaches her (IDLE.jess), and they talk while walking
    [520, () => { const j = A.jess; j.born = RT; j.waiting = 1; Snd.noise(.6, .02, 3800, 2); held(() => narrate("and there's jess. waiting at the corner. like always.", { maxX: 900, at: AT_JESS })); }, { must: 1 }],
    [660, () => { buzzJess(); held(() => { wait(1); narrate("her phone buzzed. she didn't look. jess always looks.", { if: () => S.jph === 'closed', maxX: 1000 }); }); }, { ready: () => !!A.jess.follow }],
    [SX(740), () => { S.curtain = RT; S.kowStop = RT; narrate('mrs. kowalski is watching from her window again. that woman needs curtains.', { maxX: SX(1060), at: WIN[0] + 30 }); glint({ x: WIN[0], y: WIN[1], w: WIN[2], h: WIN[3], done: () => S.curtained }); }, { ready: () => A.kow && (A.kow.mode === 'window'), late: 420 }],
    // leo: rides in from the right as soon as the puddle is on screen (STORY.update), whatever she's doing
    [PUD[0] - 190, () => {
      held(() => { narrate("a puddle. and here comes leo. leo never looks where he's going.", { maxX: PUD[1] + 240, at: AT_PUD, if: () => !S.splash && !S.leoDone });
      narrate('i could build him a bridge. or... let it happen.', { at: AT_PUD, if: () => !S.splash && !PUDS[0].bridge && !S.rolled && !S.leoDone }); });
      then(() => { S.leoGo = 1; }); // v15: setup before payoff. leo rides in after she has said it (or after the line was dropped), never before. glint({ x: PUD[0], y: GROUND - 12, w: PUD[1] - PUD[0], h: 20, done: () => PUDS[0].bridge || S.splash || S.flatUsed || S.leoDone });
    }, { must: 1 }],
    [SX(1440), () => { held(() => { say('leo', "jess. you good? you're like... quiet."); say('jess', "i'm always quiet."); narrate('jess is never quiet.', { maxX: BRADX }); }); }, { ready: () => !!S.leoIn && A.jess && A.jess.follow && !busy(A.jess) && !storyBusy(), late: 300 }],
    [BRADX - 160, () => { const b = A.brad; if (b && !b.born) b.born = RT; if (b && out(b) && !busy(b) && b.x > vi().x) { chat('brad', HECKLE[0]); anim(b, 'o', 1); b.heckT = RT; b.heckN = 1; } freshRows(); held(() => narrate('brad. at the bus stop. the guy who calls me "morticia." every. single. day.', { maxX: SCHOOL - 120, at: AT_BRAD })); then(() => STORY.wishOpen('bus')); }, { late: 600 }],
    // v17: small thoughts for the quiet stretches. nothing depends on them.
    [1505, () => narrate('mrs. kowalski waves at the school bus every morning. her kids are like forty.', { maxX: 1640 })],
    [2470, () => { const jf = () => !!(A.jess && A.jess.follow); narrate('jess is being weird. jess is always weird. this is a different weird.', { if: jf, maxX: 2700 });
      // v41: vi's want for the day. the tape recorder pays off at lunch (js/lunch.js). not recorded yet.
      narrate("i'm making her a mixtape. for saturday. eleven songs done.", { if: jf, maxX: 3300 });
      narrate("track twelve is jess laughing. a real one. she's been fake-laughing all week.", { if: jf, maxX: 3600 }); then(() => { mem('tape'); }); }],
    [2980, () => narrate("leo has been learning one trick since june. he says it's a kickflip. it's a fall.", { if: () => !!S.leoIn, maxX: 3220 })],
    [4000, () => narrate("the bus smells like a wet glove. even in june. that's why we walk.", { maxX: 4300 })],
    // the walk to the gate: if they never sat on the curb, the same little moment happens on the way in
    [SCHOOL - 400, () => { if (!S.curb) STORY.curb(true); }, { must: 1 }],
    [SCHOOL - 30, () => STORY.end(), { must: 1 }]
  ],
  update(dt) {
    const v = vi();
    for (const [x, fn, o] of this.triggers) {
      if (S.fired.has(x) || v.x <= x) continue;
      if (o && o.must) { S.fired.add(x); fn(); continue; }
      if (v.x > x + ((o && o.late) || 380)) { S.fired.add(x); continue; } // a passing thought she never got to: let it go
      if (o && o.ready && !o.ready()) continue;
      S.fired.add(x); fn();
    }
    // leo rides in once the puddle is on screen. he heads for vi (IDLE.leo); short of the puddle, he stops on her side of it.
    if (S.fired.has(PUD[0] - 190) && S.leoGo && !A.leo && cam + VIEWW > PUD[1] + 10) {
      const l = A.leo = Object.assign(mkActor('leo', Math.max(PUD[1] + 70, cam + VIEWW + 30, v.x + 170), GROUND, { scale: 1, z: 2, f: -1, board: true, speed: 150, born: RT, arriving: 1 }), { kind: 'person' }); BOARD.x = l.x;
    }
    // leo and the first puddle: the slip rule decides; this only notices when he made it across dry
    const l = A.leo;
    if (l && !S.leoDone) {
      if (puddleFlat() && l.x < PUD[1] + 6 && l.x > PUD[0] && !S.splash) { if (!S.flatUsed) { S.flatUsed = 1; mem('flat'); S.style.kind += 2; } }
      if (!S.splash && l.x < PUD[0] && !S.rolled) { if (PUDS[0].bridge) { S.rolled = 1; mem('bridge_used'); narrate("i built a bridge. leo didn't even notice. typical."); } else if (S.flatUsed) { S.rolled = 1; mem('flat_used'); narrate("the puddle held its breath. leo rolled right over it. didn't even look down."); } }
    }
    if (l && l.board && l.moving && Math.random() < dt * 20) Snd.noise(.05, .012, 300, .6);
    // brad shows up when his corner draws in; the bus clock starts when we get to the stop
    const b = A.brad; if (b && !b.born && cam + VIEWW > BRADX - 40) { b.born = RT; Snd.noise(.6, .02, 3800, 2); }
    if (!S.stopT && v.x > BRADX - 260) { S.stopT = RT; if (v.tapX != null && v.tapX > STOPV) { v.tapX = STOPV; v.runTo = false; } } // v22: a tap past the stop ends at her mark // v14: no bus clock. it comes when you call it (tap the sign), or when she walks on well past the stop.
    if (!S.bus && S.stopT && (S.busCall || v.x > SIGN + 150)) S.bus = { ph: 'far', t0: RT, at: RT + (S.busCall ? 9 : 5) };
    if (S.stopT && !S.bus && !S.busHint && (!S.wishes.bus || S.wishes.bus.done) && (S.curbDone || RT - S.stopT > 30)) { S.busHint = 1; glint({ x: SIGN - 22, y: 346, w: 44, h: 30, life: 900, done: () => !!S.bus }); }
    stepBus(dt);
    // the curb: after the bus has gone, if she stops near the stop for a moment, they all sit. push the pad and she's up again.
    const WB = S.wishes.bus, curbOk = (WB ? !!(WB.tick || WB.skipT || WB.quiet) : (S.stopT && RT - S.stopT > 45)) && (S.curbReady || (S.stopT && RT - S.stopT > 10 && RT - NB.lastInput > 3 && chasers(v) === 0 && calm())); // v22: not while the wish is open
    this.wishStep(v); // v14: the curb doesn't wait for the bus. stop playing for a moment and they sit.
    // v24: the bench is a sit spot. it glows; tap it and she sits. stop playing for a while and she sits anyway.
    S.sitReady = !!(curbOk && !S.curb && !S.done && v.x > BRADX - 260 && v.x < SIGN + 200);
    if (S.sitReady && once('sitInvite')) { glint({ x: BENCH[0], y: 446, w: BENCH[1] - BENCH[0], h: 54, life: 40, done: () => !!S.curb }); later(1.4, () => { if (!S.curb) note(SIGNE, '(sit for a sec?)', { x: SIGN, y: 436, dur: 6 }); }); }
    if (S.sitReady && !v.crouch && !busy(v) && ((S.sitAsk && Math.abs(v.x - S.sitAsk) < 10) || (!v.moving && RT - (v.stillT || RT) > 1.1 && RT - NB.lastInput > 8))) { S.sitAsk = 0; this.curb(false); }
    if (v.sit && S.sitT) { const sat = ['vi', 'jess', 'leo'].map(k => A[k]).filter(a => a && a.sit), gx = sat.reduce((t, a) => t + a.x, 0) / sat.length; S.camAt = { x: gx + 10 + 18 * Math.sin((RT - S.sitT) * .11), until: RT + .3 }; } // the camera keeps all of them in, and sways a little while they sit
    if (v.sit && S.sitLongT && RT - S.sitLongT > 32 && RT - NB.lastInput > 20 && once('sitUp')) { chat('jess', 'okay. school. tragically.'); later(1.8, () => { if (vi().sit) this.standUp(); }); }
    stopMood(dt, v);
  },
  // ---- v23: stops. every place that matters holds her until its moment has happened (or you've clearly given up on it) ----
  stopNow() { // the first stop that's live, unfinished and not yet passed
    const v = vi(); if (!v || S.done) return null;
    for (const st of STOPS) {
      if (S.stopLeft[st.id] || !st.on() || st.done()) continue;
      if (!S.stopT0[st.id]) S.stopT0[st.id] = RT;
      if (v.x > st.gate() + 70) { S.stopLeft[st.id] = 1; continue; } // she was already past it (keys, a chase): never yank her back
      return st;
    }
    return null;
  },
  stopPatient(st) { return RT - S.stopT0[st.id] > st.patience && !npen && !nq.length; },
  stopLeave(st) { // you walked on before it happened: she writes that down too
    S.stopLeft[st.id] = 1; const W = S.wishes[st.id];
    if (W && !W.done) { W.done = RT; W.skipT = RT; W.how = 'skip'; const D = WISHES[st.id]; later(.6, () => { narrate(D.skip); if (D.after) then(D.after); }); }
  },
  clampGo(gx) { // every walk you ask for goes through here
    const st = this.stopNow(), v = vi(); if (!st || gx <= st.gate()) return gx;
    if (this.stopPatient(st) && RT - (S.askOnT || -9) < 8 && S.askOnId === st.id) { this.stopLeave(st); return gx; } // asked twice, after a fair wait: fine.
    S.askOnT = RT; S.askOnId = st.id;
    if (RT - (S.notPastT || -9) > 3) { S.notPastT = RT; note(v, this.stopPatient(st) ? '(tap again and i\'ll go.)' : this.firstAsk(st), { dur: 2.6 }); }
    return st.gate();
  },
  firstAsk(st) { // v24: the first time she just stops and looks back at it. the second time she says why.
    const n = S.askN[st.id] = (S.askN[st.id] || 0) + 1, v = vi(); if (v) { v.f = -1; v.turnT = RT; }
    return n === 1 ? '(...)' : st.msg;
  },
  // ---- the wishes: a wish in pencil, any answer, then her entry ----
  wishOpen(id) {
    const D = WISHES[id], v = vi(); if (S.wishes[id] || S.done || !v) return;
    if (!D.can()) { S.wishes[id] = { id, t0: RT, done: RT, how: 'none', quiet: 1 }; return; }
    S.wish = S.wishes[id] = { id, t0: RT, done: 0 }; Snd.noise(.5, .02, 5200, 2);
  },
  wishStep(v) {
    if (S.stopT && !S.wishes.bus && RT - S.stopT > 2.2) this.wishOpen('bus'); // shows when she gets there, not after her line
    if (S.kowStop && !S.wishes.kow && RT - S.kowStop > 3) this.wishOpen('kow');
    const W = S.wish; if (!W || W.done) return; const D = WISHES[W.id], age = RT - W.t0;
    const how = D.poll && D.poll(); if (how) { this.wishGrant(how); return; }
    for (let k = 0; k < D.hints.length; k++) if (age > D.hints[k][0] && !(W.h & (1 << k))) { W.h = (W.h || 0) | (1 << k); D.hints[k][1](W); }
  },
  wishGrant(how) {
    const W = S.wish; if (!W || W.done) return; const D = WISHES[W.id]; W.done = RT; W.how = how; mem('wish_' + W.id); S.grants = (S.grants || 0) + 1;
    if (D.granted) D.granted(how); this.payoff(D, how);
    later(D.who === 'brad' ? 3.2 : 2.4, () => {
      if (D.lines[how]) narrate(D.lines[how]);
      narrate(S.grants === 1 ? 'i did that. with my mind.' : S.grants === 2 ? "twice now. i'm not saying it's me. it's me." : 'okay. something is going on.');
      then(() => { W.tick = RT; Snd.tone(880, .12, 'triangle', .04); });
      if (D.after) then(D.after);
    });
  },
  // v24: a granted wish is an event. a sound, a word in the air, the camera looks, leo yells, jess takes a photo.
  payoff(D, how) {
    const t = A[D.who], j = A.jess, l = A.leo, n = D.who === 'brad' ? 'brad' : 'mrs. k'; if (!t) return;
    const win = t.id === 'kow' && t.mode !== 'out', px = win ? KWIN + 16 : t.x, py = win ? WIN[1] - 18 : t.y - (t.hy || 0) - charH(t) - 46;
    const POP = { wet: 'sploosh.', startle: 'EEK.', fall: 'thud.', sleep: 'zzz', smitten: 'swoon.', hit: 'bonk.', erase: 'poof.', curtain: 'swish.' };
    later(.25, () => closeup(t, 2.4)); // v30
    if (POP[how]) (S.pops = S.pops || []).push({ s: POP[how], x: px, y: py, t0: RT + .1, size: 26, col: how === 'smitten' ? ACC.pink : INK });
    S.shakeT = ['wet', 'fall', 'hit', 'startle'].includes(how) ? RT : S.shakeT; S.camAt = { x: (px + vi().x) / 2, until: RT + 3.5 };
    if (Snd.a && Snd.on) {
      const a = Snd.a, t0 = a.currentTime, hz = m => 440 * Math.pow(2, (m - 69) / 12);
      if (how === 'wet') { Snd.noise(.7, .13, 900, .5); Snd.noise(.35, .06, 3000, 1); }
      else if (how === 'startle') Snd.tone(1250, .32, 'square', .035, 480);
      else if (how === 'fall') { Snd.tone(140, .32, 'sine', .15, 45); Snd.noise(.22, .08, 400, .8); }
      else if (how === 'sleep') Snd.tone(440, .7, 'sine', .04, 330);
      else if (how === 'smitten') Snd.sfx('heart');
      else if (how === 'hit') Snd.tone(320, .16, 'triangle', .1, 120);
      else if (how === 'erase') Snd.noise(.45, .06, 5000, 1, 0, 'highpass');
      else if (how === 'curtain') Snd.noise(.5, .05, 2400, .6);
      [64, 67, 71, 76].forEach((m, k) => Snd.pluck(hz(m), t0 + .45 + k * .09, .09)); // a little sting
    }
    const LEOR = { wet: 'dude. ' + n + ' is soaked.', startle: 'did ' + n + ' just... squeak?', smitten: 'is ' + n + '... in love? with that?', sleep: n + ' fell asleep. standing up. legend.', fall: 'timber.', hit: 'ooh. right in the ' + n + '.', erase: 'wait. where did ' + n + ' go?', curtain: 'mrs. k got curtains? since when?' };
    for (const f of [j, l]) if (f && out(f) && !busy(f)) { f.f = Math.sign(px - f.x) || f.f; f.turnT = RT; anim(f, 'o', 1.2); }
    if (l && out(l) && LEOR[how]) later(.5, () => chat('leo', LEOR[how]));
    if (j && out(j) && !busy(j) && !S.curb) later(1.5, () => { if (busy(j)) return; anim(j, 'photo', 1.5); j.f = Math.sign(px - j.x) || j.f; later(.8, () => { flash = RT - .12; if (Snd.a && Snd.on) Snd.noise(.05, .05, 4000, 2); }); later(1.2, () => chat('jess', 'this is going in the yearbook.')); });
  },
  onEv(e) {
    if (S.wish && !S.wish.done) { const D = WISHES[S.wish.id]; if (D.rules.has(e.rule) && (e.who === D.who || (e.rule === 'give' && new RegExp(' ' + D.who + '$').test(e.what || '')))) this.wishGrant(e.rule); }
    if (e.rule === 'slip' && e.who === 'leo' && !S.leoDone && e.pd === PUDS[0].id && !S.splash) { S.splash = 1; mem('splash'); narrate('leo found the puddle. the puddle found all of us.'); this.leoJoin(); }
    if (e.rule === 'puddle') { const v = vi(); if (v && Math.abs(v.x - e.x) < 300 && once('newpud')) later(1.2, () => quip("a new puddle. i'm going to get blamed for this.")); }
  },
  leoJoin(quiet) { const l = A.leo; if (!l || S.leoDone) return; S.leoDone = 1; l.arriving = 0; l.board = true; l.speed = 120; l.goalX = null; S.leoIn = 1; S.leoJoinT = RT; l.follow = A.jess.follow ? 2 : 1; l.trickT = RT + 14; mem('leo'); chat('leo', quiet ? 'sup.' : 'i meant to do that.'); },
  // after the bus: the three of them on the curb, out of breath. short and still -- unless you walk on: then it's said on the way.
  curb(walking) {
    if (S.curb || S.done) return; S.curb = walking ? 'walk' : 'sit'; const v = vi(); S.ban = null;
    const chased = RT - (S.chaseT || -99) < 60, B = S.bus || {};
    let beat = null;
    if (B.missed) beat = [['leo', 'brad missed the bus.'], ['jess', 'tragic.']];
    else if (has('kow_called')) beat = [['jess', 'your mom is gonna kill you.'], ['vi', 'probably.']];
    else if (chased) beat = [['leo', 'brad runs like a fridge.']];
    else if (DOG && sget(DOG, 'loose')) beat = [['jess', 'somewhere, a dog is free.']];
    else if (S.unfair >= 2) beat = [['leo', 'you got blamed for like... everything today.'], ['vi', 'i know.']];
    if (beat) beat = beat.filter(([id]) => A[id] && out(A[id]));
    if (!walking) {
      for (const id of ['vi', 'jess', 'leo']) { const a = A[id]; if (!a || !out(a) || (a !== v && (busy(a) || Math.abs(a.x - v.x) > 150))) continue; a.f0 = a.follow; a.follow = 0; a.goalX = null; a.trick = null; a.texting = 0; a.sit = 'curb'; a.board = false; sclr(a, 'mad'); sclr(a, 'smitten'); }
      if (A.jess && S.jph === 'open') { S.jph = 'closed'; PHONE.pocket = true; }
      if (chased) note(v, '(out of breath)', { dur: 4 });
      wait(1.2);
      then(() => { S.sitT = RT; S.sitMusic = 1; song(SONGS.gCurb); Music.duck = 1; ambLevel(.016); if (A.jess && A.jess.sit) note(A.jess, '(one earbud. hers now.)', { dur: 4.5 }); }); // v24
      narrate("jess took one of my headphones. she didn't ask. she never has to.");
      wait(2.4);
    }
    const L = (beat || []).concat([['jess', "i'm gonna miss this."], ['vi', "miss what? it's tuesday."]]);
    if (walking) { for (const [id, s] of L) chat(id, s); S.curbDone = 1; mem('curb'); return; } // walking on: they say it on the way
    for (const [id, s] of L) say(id, s);
    then(() => { S.curbDone = 1; mem('curb'); S.sitLongT = RT; }); // v24: and then nothing. they just sit. tap anywhere when you're ready.
  },
  standUp() { // off the curb: vi got up (you pushed the pad) or the moment is over. everyone falls back in.
    if (S.sitMusic) { S.sitMusic = 0; S.sitT = 0; song(SONGS.gStop); Music.duck = MUSIC_BASE; ambLevel(.03); } // v24
    for (const id of ['vi', 'jess', 'leo']) { const a = A[id]; if (!a || !a.sit) continue; a.sit = null; if (a.f0) a.follow = a.f0; if (id === 'leo') a.board = true; }
  },
  // the school gate: she slows down and walks in by herself. the only stretch you aren't steering.
  end() {
    const v = vi(); v.lock = true; S.done = 1; holdKeys = {}; v.crouch = false; this.standUp();
    walkTo(v, Math.max(v.x + 30, SCHOOLDOOR - 38)); v.speed = 32;
    Music.duck = .25; ambLevel(.015);
    SPK.q = SPK.q.filter(r => r.pri >= 3); if (SPK.cur && SPK.cur.pri < 3) endLine(SPK.cur, .2); S.ban = null;
    freshRows(); narrate('school.');
    then(() => { buzzJess(); const j = A.jess; if (j && PHONE.by === j) { S.jph = 'open'; PHONE.pocket = false; } if (j) { j.follow = 0; j.goalX = null; j.noFace = true; j.f = -1; S.camAt = { x: (Math.min(j.x, v.x) + SCHOOLDOOR) / 2 + 10, until: RT + 60 }; if (has('phone_seen')) later(1.5, () => note(PHONE, '(did you tell her yet?)', { dur: 7 })); } }); wait(.3);
    say('jess', "go ahead. i'll catch up."); say('vi', '...okay.');
    then(() => { walkTo(v, SCHOOLDOOR); v.speed = 56; v.then = () => { v.inside = true; Snd.noise(.3, .03, 500, .8); }; if (A.leo) { const l = A.leo; l.follow = 0; l.speed = 80; walkTo(l, SCHOOLDOOR); l.then = () => { l.inside = true; }; } });
    wait(1.4); narrate("jess said she'd catch up. jess never catches up. she's always already there.");
    wait(2.2); then(() => finish(endList()));
  },
  // drawing on special spots in the street: the birds, the window, a puddle
  special(P, I, zig) {
    if (!zig && inRect(P, BIRDS) > .5 && S.bird.some(b => b.mode === 'wire') && !S.birdCool) { S.birdCool = P.slice(); mem('birds_cool'); act('drew sunglasses on the birds'); Snd.tone(988, .1, 'triangle', .04); quip('...cool birds. cooler than me.'); return true; }
    const wr = [WIN[0] - 8, WIN[1] - 8, WIN[2] + 16, WIN[3] + 16];
    if (inRect(P, wr) > .5 && !S.curtained) { S.curtained = RT; mem('curtains'); act('drew curtains on her window'); Snd.noise(.5, .04, 2000, .7); floatSay('HMPH.', WIN[0] + WIN[2] / 2, WIN[1] - 8); narrate("mrs. kowalski got curtains. you're welcome, mrs. kowalski."); return true; }
    if (!zig) for (const pd of PUDS) if (!pd.bridge && pd.erasedT == null && I.x0 < pd.x0 + 10 && I.x1 > pd.x1 - 10 && I.y1 > GROUND - 34 && I.y0 < GROUND + 24 && I.w > (pd.x1 - pd.x0) * .8) { pd.bridge = P.slice(); mem('bridge'); ev('bridge', pd, 'got a bridge', act('drew a bridge')); note(pd, '(bridge)', { x: pd.cx, y: GROUND - 20 }); S.style.kind++; for (let i = 0; i < 3; i++) Snd.tone(330 + i * 40, .08, 'square', .02, 0, Snd.a ? Snd.a.currentTime + i * .09 : 0); return true; }
    return false;
  },
  onErase(e) {
    const L = { brad: 'erased brad. the air felt cleaner.', jess: 'erased jess. regretted it immediately.', leo: 'erased leo. for like five seconds.', kow: 'erased mrs. kowalski. the street exhaled.', princess: 'the dog blinked out. she seemed fine about it.' };
    const s = L[nm(e)]; if (s && once('er_' + nm(e))) quip(s); else if (once('er_any')) quip('gone. for now.');
  },
  onReturn(a) {
    if (a.id === 'jess') sayNow('jess', 'did you just ERASE me?');
    if (a.id === 'leo') { sayNow('leo', 'i saw the light. it was a hot dog.'); later(2.2, () => quip('he came back. he always comes back.')); }
    if (a.id === 'brad') { sayNow('brad', '...did i fall asleep?'); a.f = -1; }
    if (a.id === 'kow') sayNow('kow', '...where are my KEYS.');
  },
  onTap(a) {
    const L = { jess: ['what.', "your eyeliner is uneven. it's working.", "stop staring. it's weird.", 'i know. i look tired.'], leo: ['yes?', 'hello, friend.', 'did you need a hot dog opinion?'], brad: ['what do you want, morticia.'], mom: ['eat something!'], kow: ['shoo.', "don't touch the gnome."] }[a.id];
    if (L) { const i = S['tap' + a.id] = (S['tap' + a.id] || 0) + 1; sayNow(a.id, L[(i - 1) % L.length]); }
  },
  drawBack() {
    boil('env'); Pen.wmul = .78;
    Pen.begin(4001, .8).line(0, GROUND + 2, WORLD, GROUND + 2, 4); Pen.draw(1, INK, 1.6);
    Pen.begin(4002, .8).line(0, GROUND + 34, WORLD, GROUND + 35, 4); Pen.draw(1, DIM, 1.2, .45);
    for (const b of S.bird) { if (b.mode !== 'wire' || b.erasedT != null) continue; Pen.begin(4010 + b.i, .3).poly([b.x - 6, b.y + 1, b.x, b.y + 2, b.x + 6, b.y + 1]); Pen.draw(1, INK, 1.5); if (S.birdCool && b.i === 1) drawShades(b); }
    drawPuddles();
    Pen.wmul = 1;
    if (fenceBorn()) { for (const b of LAUN) if (b.line && b.erasedT == null) { const c = ctx; c.save(); c.translate(b.hx, lineY(b.hx) + b.h + 2); boil('char'); drawCloth(b, 0); c.restore(); } }
    if (DOG && !sget(DOG, 'loose')) drawDog();
    for (const k in A) { const a = A[k]; if (a.behind) drawPerson(a); }
    drawGnome(); drawBus();
  },
  drawFront() {
    drawJessPhone(); drawFloats();
    if (S.busHint && !S.bus && !S.done) lab2('(bus?)', SIGN + 26, 358, .5 + .3 * Math.sin(RT * 2.4)); // v14: her own pencil doubt, next to the sign you can tap
    if (DOG && sget(DOG, 'loose')) drawDog();
  }
};
