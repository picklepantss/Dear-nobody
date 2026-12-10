'use strict';
// the frame loop, the camera, your finger, and putting it all on the page.
const cvs = document.getElementById('game'),
  ctx = cvs.getContext('2d');
Pen.c = ctx;
let W = 0,
  H = 0,
  DPR = 1,
  KB = 1,
  K = 1,
  GY = 0,
  RT = 0,
  paper = null,
  state = 'title',
  LAY = {},
  SAFE = { t: 0, b: 0, l: 0, r: 0 };
let G = null;
const GLIT = [COL.chalk, COL.green, COL.chalk, COL.blue, COL.gold, COL.chalk, COL.dad];
const SAY_COL = { cleo: COL.green, jess: COL.blue, dad: COL.dad, toby: COL.toby, mum: COL.mum, man: COL.chalk, nat: COL.nat };
// what the camera holds at jess's, on the pavement's plane: the garage and cleo, then the whole house and its yard (top: how much above the pavement has to fit)
const VIEW = {
  garage: { at: X.gStop + 40 },
  house: { x0: 1205, x1: 1428, top: 300 },
  bye: { at: 1240 }, // at the garage it just holds still; at jess's it eases back only as far as her window needs
  byeDad: { x0: X.garage + 40, x1: X.garage + 200, top: 240, zin: 1.55 },
  toby: { at: X.tStop - 60 }, // toby's: it holds still on the girls, the bush behind them and the door ahead
  dog: { at: X.dogStop - 20 }, // the dog's fence: the girls, the dog, and its yard behind
  klein: { at: X.kStop + 20 }, // the foot of mrs. klein's side path: her window, the tree house up behind
  yard: { x0: 3270, x1: 3490, top: 300, zin: 1.3 }, // up in her yard: in a little, on the tree, the tree house and her windows
  dare: { x0: 3620, x1: 3950, top: 300 }, // the dare: toby back by the hedge, cleo, the gate, jess past it
  gate: { x0: X.gate - 140, x1: X.gate + 90, top: 300, zin: 1.15 }, // the quiet house's gate, her hand on it: a little closer, his window in it
  dadHome: { at: 1072 }, // home again: the dad at the bike, cleo, and jess by her path
  home: { x0: 985, x1: 1400, top: 330 }, // jess goes up her path and in: the door and her bedroom window, and cleo (at HOME_X) whole in it, not at the edge
  lawn: { x0: 2650, x1: 2995, top: 430 } // the two of them on the grass, low in the picture, and all that sky (set by lawnBeat to where they are)
}; // the bye pans across to him for his line and leans in a little, he's small way up the drive, then back

function newGame() {
  G = {
    cleo: mkActor('cleo', CLEO0),
    jess: mkActor('jess', 1450, { f: -1 }),
    dad: mkActor('dad', X.garage + 112, { f: 1, born: true, tool: true, z: Z.dad }),
    toby: mkActor('toby', X.bush - 14, { f: 1, z: Z.bush + 10, pose: 'hide', face: 'smug' }), // in the bush. he's been there a while
    dog: Object.assign(mkDog(1850, 120), { f: -1 }), // the dog next door, in its yard, with its ball
    nat: mkActor('nat', NAT.win[0], { f: 1, z: Z.house - 1, pose: 'stand' }), // natalie: up in her room till the window opens
    ball: null,
    shoe: null,
    clues: mkClues(),
    list: [],
    look: null,
    stopL: null,
    route: null,
    drops: [],
    flung: null,
    cam: 0,
    viewW: W / KB,
    zoom: 1,
    view: null,
    S: Object.assign({ bare: !FULL }, URLQ.has('rain') ? { rain: 1 } : {}), // bare: none of the old stories' props on the street (world.js). ?rain: a preview of rain, from the start (G.S.rain, 0..1)
    said: [],
    target: null,
    stopX: null,
    lock: true,
    worldOn: false,
    worldAl: 0,
    lamp: { t: 0 },
    bike: { rot: 0, w: 0 },
    peb: { x: X.peb, vx: 0, vy: 0, h: 0, r: 0 },
    tw: [],
    fx: [],
    dust: [],
    sparks: [],
    hint: null,
    endT: 0,
    ptr: null,
    wind: { x: 0 },
    leaves: [],
    car: null,
    fly: null,
    push: 0,
    starB: 0,
    zb: 1,
    zt: { from: 1, to: 1, t0: -9, dur: 2.4 },
    lead: 0.36,
    camV: 0
  };
  G.cam = -G.viewW * 0.4;
  natReset();
  G.triggers = mkTriggers();
  buildWorld();
  D.rows = [];
  D.y = 0;
  Q.length = 0;
  cur = null;
  SIDE.length = 0;
  voStopAll();
  act(G.dad, dadWork);
  run(opening);
  camNow();
}

// for testing, and for going straight back to a moment: 'house' (just before the garage), 'yell', 'run', 'door', 'bye',
// 'dog' (walking off from jess's, before the dog's fence), 'soda' (past the dog, just before the can), 'toby' (on the way, the can open, just before toby's house),
// 'klein' (stopped at the foot of mrs. klein's side path, the lines about to start), 'quiet' (now: the end of natalie's street, see skipNat),
// 'yard' (the three of them under her tree, just run there from the quiet house, out of breath),
// 'tree' (three heads in the tree house window, just before "it's wendell's."), 'alone' (cleo back on the pavement by herself, yours to walk),
// 'dark' (walking alone, just before the fzzt), 'lawn' (both lying on the grass in the dark, before the first exchange),
// 'home' (later: the wagon at mrs. klein's pavement, loaded, the walk home about to start), 'garage' (the wagon walk, just short of jess's: the last stop)
function skipTo(w) {
  const v = G.cleo,
    j = G.jess,
    S = G.S;
  Q.length = 0;
  cur = null;
  SIDE.length = 0;
  G.worldOn = true;
  G.worldAl = 1;
  v.born = true;
  v.p = 1;
  G.drawCleo = 0;
  G.hint = null;
  G.play = G.aim = null;
  v.ball = j.ball = null;
  j.run = null;
  G.shoe = G.look = G.stopL = null;
  G.clues = mkClues();
  G.list = [];
  G.dog.shoe = false;
  j.sock = null;
  v.book = 0;
  fresh();
  natReset();
  const obs = ['trees', 'obs', 'caught', 'inside', 'ring'].includes(w),
    nat = w === 'window' || w === 'follow' || w === 'quiet' || obs,
    walk = w === 'dog' || w === 'soda' || w === 'toby' || nat,
    later = ['tree', 'alone', 'dark', 'lawn', 'home', 'garage'].includes(w),
    late = w === 'klein' || w === 'yard' || later,
    x =
      {
        house: X.garage - 230,
        dog: X.dogStop - 200,
        soda: X.soda - 90,
        toby: X.tStop - 190,
        klein: X.kStop,
        yard: X.kStop,
        window: FULL ? X.tStop : KERB.c,
        follow: FULL ? 2700 : 1600,
        quiet: 3840,
        trees: 4330,
        obs: 5420,
        caught: OBP.cv,
        inside: OBP.cIn[0],
        ring: OBP.cIn[0]
      }[w] || (later ? X.kStop : X.yard);
  G.pow = null;
  Object.assign(S, { stars: 0, flash: 0, xmas: 0, torch: 0, heads: 0, hf: null, hd: null, qLit: null, qCur: null, gateT: null });
  Object.assign(S, { stripped: false, wagonOut: false, tDoor: 0 });
  G.wagon = G.curtain = null;
  G.said.length = 0;
  G.props = [];
  G.wStop = false;
  G.wStart = 0;
  G.bike.run = false;
  G.bike.lamp = 0;
  j.pull = false;
  Object.assign(G.dog, { vis: 1, glint: 0, y: 0, along: false });
  G.toby.beside = false;
  G.walkK = null;
  G.noLook = false;
  for (const a of [v, j, G.toby]) Object.assign(a, { tilt: 0, clipY: null, torch: null });
  G.dog.sleep = false;
  G.dog.T.lie = G.dog.P.lie = 0;
  v.x = x;
  v.f = 1;
  G.target = null;
  G.stopX = null;
  G.lock = w !== 'house';
  for (const t of G.triggers) if (t.x <= x + 1) t.fired = true;
  for (const it of ITEMS) if (it.x0 < x + REACH) it.r = 1;
  G.lamp.t = RT - 5;
  S.hopped = true;
  G.peb.x = X.garage - 60;
  if (w !== 'house') {
    S.house = true;
    G.view = w === 'bye' ? VIEW.bye : VIEW.house;
    Object.assign(G.dad, { x: X.garage + 112, z: Z.dad, f: 1, gl: null, moving: false });
    act(G.dad, dadWork);
  }
  const after =
    (FULL
      ? { yell: [yellBeat, runBeat, doorBeat, byeBeat], run: [runBeat, doorBeat, byeBeat], door: [doorBeat, byeBeat], bye: [byeBeat] }
      : { yell: [yellBeat, runBeat, doorOut, kerbBeat], run: [runBeat, doorOut, kerbBeat], door: [doorOut, kerbBeat], bye: [kerbBeat] })[w] || [];
  if (w === 'run' || w === 'door') {
    S.bedLit = 1.2;
    S.sash = 1;
  }
  if (w === 'door') {
    Object.assign(j, { inside: false, x: X.door + 32, y: HOUSE.dn, z: Z.house - 2, f: -1 });
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'hand' } };
  }
  if (w === 'bye') {
    Object.assign(j, { born: true, inside: false, x: v.x - 34, y: 0, z: 0, f: 1, p: 1 });
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
    pose(j, 'slouch', { snap: true });
    v.f = -1;
    S.door = { a: 1.25 };
    S.sash = 1;
  }
  if (walk) {
    Object.assign(j, { born: true, inside: false, x: x - 40, y: 0, z: 0, f: 1, p: 1, follow: true, hold: false, gl: null });
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
    pose(j, 'slouch', { snap: true });
    act(j, null);
    j.can = null;
    S.door = { a: 1.25 };
    S.sash = 1;
    G.view = null;
    G.lock = false;
    G.target = X.edge;
    if (w === 'toby') {
      j.can = { in: 'F', open: true };
      pose(j, 'canHold', { snap: true });
      act(j, sodaSips);
    }
  } // walking them on, you holding the street ahead
  if (w === 'soda' || w === 'toby' || late || nat) dogDone();
  if (!URLQ.has('rain')) S.rain = 0;
  S.bare = !FULL && !(late || w === 'dog' || w === 'soda' || w === 'toby'); // the old evening's scenes keep their props
  G.route = null;
  if (late) {
    // past toby's: jess dripping, toby waiting at the path
    Object.assign(j, { born: true, inside: false, x: X.kStop - 52, y: 0, z: 0, f: 1, p: 1, follow: false, hold: false, gl: null, wet: 1, can: null });
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
    pose(j, 'slouch', { snap: true });
    act(j, null);
    Object.assign(G.toby, { born: true, x: X.kStop + 48, y: 0, z: 4, f: -1, gl: null, moving: false });
    pose(G.toby, 'stand', { snap: true });
    act(G.toby, null);
    S.door = { a: 1.25 };
    S.sash = 1;
    S.toby = true;
    G.view = VIEW.klein;
    G.lock = true;
    v.f = 1;
    for (const id of ['drum', 'tracks', 'arrow']) openClue(id); // past toby's: the machine, the tracks, the arrow are there to see
    if (w === 'klein') run(kleinTalk);
    else if (w === 'quiet') {
      // the three of them on mrs. klein's pavement, toby's "not jess's." just said: cleo looking at jess
      Object.assign(G.toby, { x: X.kStop + 62 });
      v.gaze = { who: j };
      G.toby.gaze = { who: v };
      j.gaze = KTREE;
      run(quietBeat);
    } else if (later) skipLate(w);
    else {
      // under the tree, just got there from the quiet house, out of breath
      G.view = VIEW.yard;
      for (const [a, k] of [
        [v, 'cleo'],
        [j, 'jess'],
        [G.toby, 'toby']
      ]) {
        const q = HIDE[k];
        Object.assign(a, { born: true, x: q[0], y: q[1], z: q[2] });
        run2(a);
        pose(a, 'puff', { snap: true });
      }
      S.qLit = 0;
      run(hideBeat);
    }
  }
  if (obs) skipObs(w);
  else if (nat) skipNat(w);
  for (const b of after) run(b);
  camNow();
}
// natalie's part, for skipTo: 'window' (at toby's, just before her window opens; toby is there, as he isn't in play), 'follow' (the walk just
// handed back, natalie a little ahead), 'quiet' (the end of the street: her third look back done, the girls coming up past the quiet house,
// natalie just short of the end of the pavement, about to take her torch out and go into the trees)
function skipNat(w) {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    n = G.nat,
    S = G.S;
  Object.assign(j, { follow: false, wet: 1, can: null, x: v.x - 69, z: 0, f: 1 });
  act(j, null);
  pose(j, 'slouch', { snap: true });
  S.toby = true;
  S.noClues = true; // no tracks, no arrow on natalie's night
  G.target = null;
  if (!FULL && w === 'window') {
    // the new game: the two of them sat on the kerb by jess's, nothing to do, the window next door about to open
    t.born = false;
    Object.assign(v, { x: KERB.c, z: KERB.z, f: 1 });
    Object.assign(j, { x: KERB.j, z: KERB.z, f: 1, wet: 0 });
    pose(v, 'sitG', { snap: true });
    pose(j, 'sitG', { snap: true });
    G.view = KVIEW;
    G.lock = true;
    run(winBeat);
    return;
  }
  if (w === 'window') {
    Object.assign(t, { born: true, x: X.bush - 10, y: 0, z: 8, f: 1, gl: null, moving: false, act: null });
    pose(t, 'stand', { snap: true });
    t.face = 'flat';
    G.view = VIEW.toby;
    G.lock = true;
    G.stopX = X.tStop;
    v.x = X.tStop + 10;
    j.x = X.tStop - 59;
    run(windowBeat);
    return;
  }
  t.born = false;
  S.natSash = 1;
  Object.assign(n, { born: true, p: 1, y: 0, z: 0, f: 1, pack: true, clipR: null, gl: null, moving: false, torch: null });
  pose(n, 'go', { snap: true });
  G.lock = false;
  Object.assign(j, { x: v.x + 70, z: -20 });
  pose(j, 'creep', { snap: true });
  pose(v, 'creep', { snap: true });
  if (!FULL) {
    j.wet = 0;
    n.z = NZ;
  }
  if (w === 'follow') {
    // the new game: just up from behind the bins by her house, jess going on ahead, natalie waiting along the street
    if (!FULL) Object.assign(j, { x: v.x + 70, z: -24 });
    n.x = FULL ? 2960 : NAT_GO;
    G.natStage = 'gone';
    run(followBeat);
    return;
  }
  // quiet: the end of the street. the following goes on from here, natalie's way from just after her last look back
  n.x = 4080;
  G.natStage = 'past';
  G.folFrom = 'end';
  run(followBeat);
}
// the second half of the evening, for skipTo: up the tree, alone, the dark, the lawn, home
function skipLate(w) {
  const v = G.cleo,
    j = G.jess,
    t = G.toby,
    S = G.S;
  act(t, null);
  for (const a of [v, j, t]) Object.assign(a, { gl: null, moving: false, vx: 0, follow: false, gaze: null });
  t.born = false; // he stays up the tree
  S.qLit = 0; // the quiet house went dark when she touched its gate
  S.torch = 1;
  S.xmas = 1;
  if (w === 'tree') {
    v.born = j.born = false;
    S.heads = 3;
    S.hf = [1, -1, 0];
    G.view = VIEW.yard;
    Object.assign(v, { x: KL.ladder, y: KL.plat - 140, z: KL.lz });
    run(windowTalk);
    return;
  }
  j.born = false;
  S.heads = 2;
  S.hf = [1, 1, 0];
  pose(v, 'pocket', { snap: true });
  Object.assign(v, { y: 0, z: 0, f: -1, born: true });
  if (w === 'alone') {
    v.x = PC - 8;
    G.view = null;
    run(aloneBeat);
    return;
  }
  if (w === 'dark') {
    v.x = ALONE_X + 40;
    G.view = null;
    G.lock = false;
    G.target = ALONE_X - 60; // walking, a step before it
    run(darkBeat);
    return;
  }
  // the dark: everything off, all the stars out
  if (w === 'lawn') {
    G.pow = { t0: RT - 999, x0: 1e5, v: 1000, off: true };
    S.stars = 1;
    dogLawn(); // it got out in the dark, and it's lying in the grass by them
    for (const id in G.clues) if (G.clues[id].st === 'open') G.clues[id].st = 'hidden';
    G.noLook = true;
    Object.assign(j, { born: true, inside: false, p: 1, f: 1, z: LAWN.jz, x: LAWN.jx, y: 0, hold: false });
    Object.assign(v, { f: -1, z: LAWN.cz, x: LAWN.cx, y: 0 });
    j.torch = { on: 0, ang: -0.15 };
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
    for (const [a, h] of [
      [v, -38],
      [j, -JHIP]
    ]) {
      pose(a, 'lie', { snap: true });
      a.tilt = -Math.PI / 2;
      a.x += a.f * h * -1;
      a.y = -11;
    }
    G.view = VIEW.lawn;
    run(lawnTalk);
    return;
  }
  // home: later, the wagon at mrs. klein's pavement, loaded (garage: just short of jess's, only the battery left in it)
  if (w === 'garage') G.list = ['lights', 'drum', 'tracks', 'arrow', 'lead'];
  setupWagon(w === 'garage' ? 3 : 0);
  run(wagonBeat);
}
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  W = innerWidth;
  H = innerHeight;
  cvs.width = Math.round(W * DPR);
  cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe'));
  SAFE = {
    t: parseFloat(s.paddingTop) || 0,
    b: parseFloat(s.paddingBottom) || 0,
    l: parseFloat(s.paddingLeft) || 0,
    r: parseFloat(s.paddingRight) || 0
  };
  const tall = H > W * 1.15;
  KB = clamp(Math.min(W / 250, H / 440), 0.7, 2.4);
  K = KB * (G ? G.zoom : 1);
  GY = Math.round(H * (tall ? 0.74 : 0.78));
  const sz = clamp(Math.round(Math.min(W * 0.078, H * 0.05)), 22, 36),
    m = Math.max(22, Math.round(W * (tall ? 0.07 : 0.08))) + SAFE.l;
  // on a tall phone her writing sits under the street, like a caption, and the whole sky stays free. on a wide screen it sits top left.
  LAY = {
    tall,
    sz,
    m,
    textW: Math.min(W - m * 2, tall ? 620 : 480),
    top: tall ? GY + Math.round(46 * KB) : SAFE.t + Math.max(54, Math.round(H * 0.1)),
    rowH: Math.round(sz * 1.08),
    maxRows: 4
  };
  paper = makePaper(W, H, DPR);
  Hand.wc.clear();
  if (G) {
    G.viewW = W / K;
    camNow();
  }
}

// ---------- input: one gesture, one meaning, decided by where the touch starts ----------
const toWorld = (sx, sy) => [G.cam + sx / K, (sy - GY) / K];
function personAt(wx, wy) {
  for (const a of [G.jess, G.cleo, G.dad]) {
    if (!a.born || a.p < 1 || a.inside) continue; // toby can't be poked: he does the poking
    const h = headAt(a),
      f = a.pj || proj(a.x, a.y, a.z);
    if (Math.abs(wx - f.x) < 20 * f.s && wy < f.y + 6 && wy > h.y - 24 * f.s) return a;
  }
  return null;
}
function down(sx, sy, id) {
  Snd.wake();
  if (sx < 56 + SAFE.l && sy < 56 + SAFE.t) {
    Snd.setOn(!Snd.on);
    if (!Snd.on) voStopAll();
    return;
  }
  if (state === 'title') {
    state = 'play';
    Music.start();
    Snd.sfx('page');
    newGame();
    return;
  }
  if (state === 'end') {
    if (RT - G.endShown > 2.2) {
      state = 'play';
      Snd.sfx('page');
      newGame();
    }
    return;
  }
  if (STICK) {
    const [jx, jy] = stickAt();
    if (Math.hypot(sx - jx, sy - jy) < 72) {
      G.joyPtr = id;
      G.joy = clamp((sx - jx) / 30, -1, 1);
      G.joyY = clamp((sy - jy) / 30, -1, 1);
      return;
    }
  } // the chalk stick: a thumb on it walks her, and nothing else happens
  if (lookPress(sx, sy)) return; // a "?" over something odd: she looks. it wins over the ball and doesn't walk her
  if (aimDown(id)) return; // the dog's ball at her feet: a press anywhere else picks it up, and holding winds her up
  if (duckDown(id)) return; // following natalie: a press anywhere (but the stick) is a duck, for as long as it's held
  const [wx, wy] = toWorld(sx, sy);
  if (G.fol) {
    G.pressT = RT; // following (the new game): a press while she's tucked in behind something gets her up and walking (sneakBeat)
    G.pressX = wx;
  }
  // the ground walks her. a touch up in the air walks her too, or pokes whoever you tapped
  const a = personAt(wx, wy),
    air = wy < -20;
  if (a && !air) {
    poke(a);
    return;
  }
  G.ptr = { id, sx, sy, x0: sx, y0: sy, mode: air ? 'air' : 'walk', who: a, t0: RT, moved: 0 };
  if (!air && !G.lock) G.target = wx;
}
function move(sx, sy, id) {
  if (G && G.joyPtr === id) {
    G.joy = clamp((sx - stickAt()[0]) / 30, -1, 1);
    G.joyY = clamp((sy - stickAt()[1]) / 30, -1, 1);
    return;
  }
  const p = G && G.ptr;
  if (!p || p.id !== id) return;
  const d = Math.hypot(sx - p.sx, sy - p.sy);
  p.moved += d;
  if (p.mode === 'walk' && !G.lock) G.target = toWorld(sx, sy)[0];
  p.sx = sx;
  p.sy = sy;
}
function up(id) {
  if (G && aimUp(id)) return; // let go: she throws
  if (G && duckUp(id)) return; // let go: she stands
  if (G && G.joyPtr === id) {
    G.joyPtr = null;
    G.joy = G.joyY = 0;
    if (!G.lock) G.target = null;
    return;
  }
  const p = G && G.ptr;
  if (!p || p.id !== id) return;
  G.ptr = null;
  if (p.mode === 'walk' && RT - p.t0 > 0.4 && !G.lock)
    G.target = null; // let go after holding: she stops. a tap still walks her to the spot
  else if (p.mode === 'air') {
    if (p.who) poke(p.who);
    else if (!G.lock) G.target = toWorld(p.sx, p.sy)[0];
  }
}
cvs.addEventListener('pointerdown', e => {
  e.preventDefault();
  cvs.setPointerCapture && cvs.setPointerCapture(e.pointerId);
  down(e.clientX, e.clientY, e.pointerId);
});
cvs.addEventListener('pointermove', e => move(e.clientX, e.clientY, e.pointerId));
cvs.addEventListener('pointerup', e => up(e.pointerId));
cvs.addEventListener('pointercancel', e => up(e.pointerId));
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('keydown', e => {
  if (e.repeat) return;
  KEYS[e.code] = true;
  Snd.wake();
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (state !== 'play') down(W / 2, H / 2, -1);
    else if (G && (G.fol || G.sill)) G.duckKey = true;
    else if (G && !lookKey()) aimDown('key');
  }
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => {
  KEYS[e.code] = false;
  if (G && state === 'play' && (e.code === 'Space' || e.code === 'Enter')) {
    G.duckKey = false;
    aimUp('key');
  }
  if (G && !G.lock && /Arrow|Key[AD]/.test(e.code)) G.target = null;
});

// ---------- little effects ----------
function spark(x, y, s, col, al) {
  const c = ctx;
  c.globalAlpha = al;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y - s);
  c.quadraticCurveTo(x, y, x + s, y);
  c.quadraticCurveTo(x, y, x, y + s);
  c.quadraticCurveTo(x, y, x - s, y);
  c.quadraticCurveTo(x, y, x, y - s);
  c.fill();
  c.globalAlpha = 1;
}

// ---------- one step of the world ----------
function follow(a, gap, dt) {
  // jess, a step behind her. never slower than her when she's behind, or she'd never catch up
  if (a.hold) return;
  const v = G.cleo,
    want = v.x - gap * (v.f || 1),
    dx = want - a.x,
    far = Math.abs(dx);
  if (far > (a.moving ? 3 : 14)) {
    const vs = Math.abs(v.vx),
      sp = far > 70 ? a.run || 125 : far > 20 ? Math.max(80, vs + 20) : Math.max(60, vs);
    a.vx = Math.sign(dx) * sp;
    a.x += a.vx * dt;
    a.f = Math.sign(dx);
    a.moving = true;
  } else {
    a.moving = false;
    a.vx = 0;
    if (!talking(a)) a.f = v.x >= a.x ? 1 : -1;
  }
}
// whoever is talking, the others look at them. otherwise jess and the dad keep an eye on cleo
function autoGaze(a) {
  if (a.gaze && !a.gaze.auto) return;
  const s = G.said.filter(s => s.a !== a && RT - s.t0 < s.dur).pop();
  if (s) {
    const h = s.edge ? { x: G.cam + (s.edge > 0 ? G.viewW : 0), y: -140 } : s.at ? proj(s.at[0], s.at[1], s.at[2]) : headAt(s.a);
    a.gaze = { x: h.x, y: h.y, auto: true };
  } else a.gaze = a === G.cleo ? null : { x: G.cleo.x, y: -80, auto: true };
}
const FULL_OR_LATE = () => FULL || !G.S.bare; // the dog is only out in the old evening (?full, or skipTo one of its scenes)
const DIAG = 0.72; // 66 along and 58 in depth at once would be 88: cut back, it's about 66
function update(dt) {
  const v = G.cleo,
    j = G.jess,
    d = G.dad;
  if (G.drawCleo) v.p = clamp((RT - G.drawCleo) / 2.2, 0, 1);
  // keys walk her too
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0) || (Math.abs(G.joy || 0) > 0.25 ? Math.sign(G.joy) : 0);
  // up and down on the stick (or the keys): she walks back toward the houses, or down toward the road. depth does the rest: further back she is smaller and higher
  const kz0 = (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0) - (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0) || (Math.abs(G.joyY || 0) > 0.35 ? -Math.sign(G.joyY) : 0),
    kz = G.fol ? 0 : kz0; // following natalie: no walking up the lawns. down (the keys, the stick) ducks instead
  G.duckKz = !!G.fol && (kz0 < 0 || ((KEYS.Space || KEYS.Enter) && G.duckKey));
  G.upKz = !!G.sill && kz0 > 0; // at natalie's window: up on the stick (or the keys) looks over the sill too
  let zmove = false;
  // on a diagonal she goes no faster than straight: both parts are cut back (DIAG)
  const diag = kz && !G.lock && !G.route && (kd || (G.target != null && Math.abs(G.target - v.x) > 2.5)) ? DIAG : 1;
  if (!G.route && !v.gl) {
    if (kz && !G.lock && !aimStill()) {
      const nz = clamp(v.z + kz * 58 * diag * dt, Z.kerb + 8, zMax(v.x));
      if (nz !== v.z && !barAt(v.x, nz)) {
        v.z = nz;
        zmove = G.freeZ = G.jessZ = true;
      }
    } else if (G.lock && G.freeZ) {
      // the story has her: back to the pavement first, on her own feet
      const d = -v.z;
      if (Math.abs(d) < 1.5) {
        v.z = 0;
        G.freeZ = false;
      } else {
        v.z += Math.sign(d) * Math.min(Math.abs(d), 110 * dt);
        zmove = true;
      }
    } else if (G.freeZ && Math.abs(v.z) < 0.01) G.freeZ = false;
  }
  if (kd && !G.lock && !aimStill()) G.target = v.x + kd * 80;
  if (FULL && G.fol && G.ptr && G.ptr.mode === 'walk') G.ptr = null; // following (?full): a press is a duck, not a walk
  G.kd = kd; // (sneakBeat asks whether you're walking)
  // a finger held on the ground: she keeps walking toward it for as long as it's there. the page scrolls under it, so it's asked again every frame
  // (not while the scale is easing: then the spot under the finger would slide, so she keeps the one she had)
  if (G.ptr && G.ptr.mode === 'walk' && !G.lock && RT - G.zt.t0 >= G.zt.dur) G.target = toWorld(G.ptr.sx, G.ptr.sy)[0];
  // cleo, at an easy pace
  let moving = false;
  if (G.route) moving = routeInput(dt, kd);
  else if (G.target != null && !aimStill()) {
    let tx = clamp(G.target, -170, G.xMax || X.edge - 70); // xMax: past the end of the street, once the story goes on there
    const blocked = (G.stopX != null && tx > G.stopX) || (G.stopL != null && tx < G.stopL);
    if (G.stopX != null && tx > G.stopX) tx = Math.max(v.x, G.stopX);
    if (G.stopL != null && tx < G.stopL) tx = Math.min(v.x, G.stopL); // the other way too (the dog's yard: she won't leave jess in it)
    const dx = tx - v.x;
    if (Math.abs(dx) > 2.5 && barAt(v.x + Math.sign(dx) * 66 * dt, v.z))
      G.target = null; // a fence or a hedge in the way
    else if (Math.abs(dx) > 2.5) {
      const sp = (Math.abs(G.target - v.x) > 190 ? 82 : 66) * diag * (G.walkK ? G.walkK(v, dx) : 1); // walkK: slower to the gate, a run away from it
      v.vx = Math.sign(dx) * sp;
      v.x += v.vx * dt;
      v.f = Math.sign(dx);
      moving = true;
      if (v.z > zMax(v.x)) v.z = Math.max(zMax(v.x), v.z - 110 * dt);
    } else if (!blocked && !G.ptr && !kd) G.target = null;
    if (blocked && G.play && G.play.shoe && Math.abs(dx) <= 2.5 && RT > (G.stallT || 0)) {
      // pushed against the end of the dog's fence: she stops, and turns round to look back at jess in the yard
      G.stallT = RT + 4;
      if (Math.abs(j.x - v.x) > 6) v.f = Math.sign(j.x - v.x);
      v.gaze = { who: j, keep: true, until: RT + 1.6 };
    }
  }
  if (zmove && !moving) {
    moving = true;
    v.vx = (v.f || 1) * 46; // her feet keep time with it
  } else if (!moving) v.vx = 0;
  if (moving && !v.moving) kick(v, -0.05);
  v.moving = moving;
  if (moving) {
    const st = Math.floor(v.ph / Math.PI);
    if (st !== v.st) {
      v.st = st;
      if (Snd.a && Snd.on) {
        if (v.sneak)
          Snd.sfx('rub'); // on tiptoe: hardly a sound
        else Snd.noise(0.05, 0.028, 240 + Math.random() * 80, 1.4);
      }
    }
  }
  if (j.follow) follow(j, j.gap || 54, dt); // far enough back that the two of them never run together into one shape
  if (G.jessZ && j.follow && !j.hold && !j.gl) {
    // jess comes up the lawn after her
    const d = v.z - j.z;
    if (Math.abs(d) > 2) {
      j.z += Math.sign(d) * Math.min(Math.abs(d), 62 * dt);
      if (!j.moving) {
        j.moving = true;
        j.vx = (j.f || 1) * 46;
      }
    } else if (!G.freeZ) {
      j.z = v.z;
      G.jessZ = false;
    }
  }
  for (const a of [v, j, d, G.toby, G.nat]) {
    if (!a.born && !a.inside) continue;
    a.pj = proj(a.x, a.y, a.inside ? Z.house : a.z);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    if (a !== G.nat) autoGaze(a); // natalie looks where she's going, and behind her. nobody else
    if (a.gaze && a.gaze.sx != null) {
      const w = toWorld(a.gaze.sx, a.gaze.sy);
      a.gaze.x = w[0];
      a.gaze.y = w[1];
    }
    stepActor(a, dt);
  }
  stepTriggers();
  stepStory();
  stepLook();
  stepTweens();
  stepStreet(dt);
  if (G.dog) stepDog(G.dog, dt);
  stepWagonN(dt); // natalie's wagon, after her hand
  stepBall(dt);
  if (G.worldOn) {
    G.worldAl = Math.min(1, G.worldAl + dt / 2.5);
    stepWorld(dt);
  }
  stepCam(dt);
  if (G.S.rain) RainSnd.step(G.S.rain, drainNear()); // the rain, and the drain trickling when one is near (only once sound is running)
  // bits
  G.sparks = G.sparks.filter(s => RT - s.t < s.life);
  G.fx = G.fx.filter(f => RT - f.t0 < 1.3);
  G.dust = G.dust.filter(p => RT - p.t < 0.7);
  D.rows = D.rows.filter(r => r.fade == null || RT - r.fade < 0.7);
  G.said = G.said.filter(s => RT - s.t0 < s.dur + 0.4);
  if (G.endT && RT - G.endT > 0.2 && state === 'play') {
    state = 'end';
    G.endShown = RT;
  }
}
// the camera. one steady scale for the whole evening (DZ): it only pans, gently, with her, a little ahead of where she's walking.
// the scale changes only where you'd miss something otherwise (jess's window, on a phone) or where the move is the joke (her big moment).
// every scale change goes through the same slow ease (ZOOM_T), and none starts while your finger is walking her
const DZ = () => 1,
  ZOOM_T = 2.4;
// G.view: null (follow her), { at } (hold this x, default scale), or { x0, x1, top, zin } (fit that much of the street, never closer than zin, default DZ)
function camZ() {
  const V = G.view;
  if (!V || V.at != null) return DZ();
  const avail = LAY.tall ? (GY - SAFE.t - 20) / KB : (GY - 24) / KB;
  const z = Math.min(V.zin || DZ(), W / KB / (V.x1 - V.x0), avail / V.top);
  return V.zin ? Math.max(DZ(), z) : z;
} // a view that leans in never ends up pulling back
function camX(z) {
  const V = G.view,
    v = G.cleo,
    vw = W / (KB * z);
  if (V && V.at != null) return V.at - vw / 2;
  // on a wide screen, the house sits right of her writing. either way cleo is never left behind on her way into the shot
  if (V) {
    const c = LAY.tall ? (V.x0 + V.x1) / 2 - vw / 2 : Math.max(V.x1 + 20 - vw, V.x0 - 20 - vw * 0.45);
    return v.moving ? clamp(c, v.x - vw * 0.85, v.x - vw * 0.15) : c;
  }
  return v.x - vw * G.lead; // she sits a little behind the middle, so you see where she's going
}
function stepCam(dt) {
  const Zt = G.zt,
    want = camZ(),
    held = G.ptr && G.ptr.mode === 'walk' && !G.lock; // never change scale under a walking finger
  if (Math.abs(want - Zt.to) > 0.002 && !held) {
    if (RT - Zt.t0 >= Zt.dur || Math.abs(want - Zt.to) > 0.05) {
      Zt.from = G.zb;
      Zt.t0 = RT;
      Zt.dur = ZOOM_T;
    }
    Zt.to = want;
  } // a new target starts a fresh ease from where it is; a view that drifts just carries the ease along
  G.zb = lerp(Zt.from, Zt.to, ease(clamp((RT - Zt.t0) / Zt.dur, 0, 1)));
  G.zoom = G.zb * (1 + (G.push || 0));
  K = KB * G.zoom;
  G.viewW = W / K; // push: her big moment, the one showy move
  const lw = LAY.tall ? (G.cleo.f > 0 ? 0.36 : 0.56) : G.cleo.f > 0 ? 0.4 : 0.52;
  G.lead = approach(G.lead, lw, dt * 0.35); // turning round, the camera takes its time to swap sides
  const k = 5,
    cv = G.camV || 0,
    a = k * (camX(G.zoom) - G.cam) - 2 * Math.sqrt(k) * cv;
  G.camV = cv + a * dt;
  G.cam += G.camV * dt; // a soft spring: it starts gently and settles without a bump
}
function camNow() {
  const z = camZ();
  G.zb = z;
  G.zt = { from: z, to: z, t0: -9, dur: ZOOM_T };
  G.zoom = z * (1 + (G.push || 0));
  K = KB * G.zoom;
  G.viewW = W / K;
  G.lead = LAY.tall ? 0.36 : 0.4;
  G.cam = camX(G.zoom);
  G.camV = 0;
}

// ---------- drawing a frame ----------
const sx = wx => (wx - G.cam) * K,
  sy = wy => GY + wy * K;
function worldT() {
  ctx.setTransform(DPR * K, 0, 0, DPR * K, -G.cam * K * DPR, GY * DPR);
  Pen.k = Pen.k0 = DPR * K;
  Pen.fade = 1;
  Pen.z = 0;
  Pen.world = Pen.base = ctx.getTransform();
  Pen.worldInv = Pen.baseInv = Pen.base.inverse();
}
// the plane at depth z: smaller, higher, a little fainter. Pen.base follows, so things that trail (hair, laces) live on their owner's plane
function planeT(z) {
  if (!z) {
    worldT();
    return;
  }
  const s = dS(z),
    cc = camC(),
    c = ctx;
  c.setTransform(Pen.world);
  c.translate(cc * (1 - s), DEPTH.HZ * (1 - s));
  c.scale(s, s);
  Pen.k = Pen.k0 * s;
  Pen.fade = clamp(1 - z / 700, 0.55, 1);
  Pen.z = z;
  Pen.base = c.getTransform();
  Pen.baseInv = Pen.base.inverse();
}
function screenT() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  Pen.k = DPR;
  Pen.fade = 1;
}
function render() {
  const c = ctx;
  screenT();
  c.drawImage(paper, 0, 0, W, H);
  if (state === 'title') return renderTitle();
  const v = G.cleo,
    wa = G.worldAl;
  // evening: a warm low light from where the sun is going down, the rest of the sky going blue-grey
  Pen.glow(W * 0.5, GY - 30 * K, Math.max(W * 0.8, 420 * K), 200 * K, 0.09 * wa, '214,214,240');
  Pen.boil = Math.floor(RT * 2.5);
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, GY * DPR);
  Pen.k = DPR * K;
  drawSky(wa);
  drawFar(wa * 0.95);
  drawValley(wa); // up the hill: the street, far off and small
  streetGlow(wa);
  {
    const ky = GY + proj(0, 0, Z.kerb).y * K,
      ex = clamp(sx(X.edge), 0, W);
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = `rgba(12,12,15,${0.45 * wa})`;
    c.fillRect(0, ky, ex, H - ky);
  } // the road, darker (it ends with the street)
  worldT();
  // back to front: things lying on the ground first, then everything else by how far back it stands, people included
  const L = [];
  for (const it of ITEMS) {
    if (it.r <= 0) continue;
    {
      const sp = it.flat ? flatSpan(it) : itemSpan(it);
      if (sp[1] < G.cam - 60 || sp[0] > G.cam + G.viewW + 60) continue;
    }
    L.push({ z: it.flat ? 1e4 : it.z, it });
  } // ground too: a yard way off to the side isn't drawn
  for (const a of [G.dad, G.cleo, G.jess, G.toby, G.nat]) if (a.born && !a.inside) L.push({ z: a.z + 0.01, a });
  if (G.natPack) L.push({ z: G.natPack.z, npack: G.natPack });
  if (G.flung) L.push({ z: G.flung.z || 0, flung: G.flung });
  if (G.dog && FULL_OR_LATE() && Math.abs(proj(G.dog.x, 0, G.dog.z).x - camC()) < G.viewW) L.push({ z: G.dog.z + 0.02, dog: G.dog });
  if (G.ball) L.push({ z: G.ball.z - 0.02, ball: G.ball });
  if (G.shoe) L.push({ z: G.shoe.z - 0.03, shoe: G.shoe });
  if (G.wagon && !G.wagon.nat) L.push({ z: G.wagon.z, wagon: G.wagon }); // (natalie has no wagon now: one left over from a skip is not drawn)
  for (const pr of G.props || []) L.push({ z: pr.z - 0.03, prop: pr });
  if (G.car) L.push({ z: G.car.z, car: G.car });
  for (const l of G.leaves) if (RT >= l.t0) L.push({ z: l.mode === 'hat' ? -1 : l.z, leaf: l });
  if (G.S.rain > 0) L.push({ z: 5000, fn: wetGround }, { z: 300, fn: rainFar }, { z: 70, fn: rainMid }); // rain (?rain): the wet ground, and drops behind people
  L.sort((p, q) => q.z - p.z);
  Pen.boil = Math.floor(RT * 2.5);
  for (const e of L) {
    if (e.fn) {
      e.fn();
      continue;
    }
    if (e.it) {
      if (e.it.flat) worldT();
      else planeT(e.it.z);
      Pen.pw = powerAt(e.it.flat ? (e.it.x0 + e.it.x1) / 2 : proj((e.it.x0 + e.it.x1) / 2, 0, e.it.z).x); // the power, where it shows on the street
      e.it.draw(e.it.r);
      Pen.pw = 1;
      continue;
    }
    if (e.car) {
      planeT(e.car.z);
      drawCar(e.car);
      continue;
    }
    if (e.flung) {
      planeT(e.flung.z || 0);
      drawFlung(e.flung);
      continue;
    }
    if (e.dog) {
      planeT(e.dog.z);
      Pen.boil = Math.floor(RT * 6);
      drawDog(e.dog);
      Pen.boil = Math.floor(RT * 2.5);
      continue;
    }
    if (e.wagon) {
      planeT(e.wagon.z);
      Pen.boil = Math.floor(RT * 4);
      drawWagon(e.wagon, 1);
      Pen.boil = Math.floor(RT * 2.5);
      continue;
    }
    if (e.prop) {
      planeT(e.prop.z);
      drawProp(e.prop.kind, e.prop.x, e.prop.y, 1);
      continue;
    }
    if (e.npack) {
      planeT(e.npack.z);
      drawNatPackAt(e.npack.x, e.npack.y, 1, e.npack.rot);
      continue;
    }
    if (e.shoe) {
      planeT(e.shoe.z);
      drawLooseShoe(e.shoe);
      continue;
    }
    if (e.ball) {
      planeT(e.ball.z);
      drawBall(e.ball.x, -e.ball.h - 5, 5, 1, e.ball.rot, 4630);
      continue;
    }
    if (e.leaf) {
      if (e.leaf.mode === 'hat') worldT();
      else planeT(e.leaf.z);
      drawLeaf(e.leaf);
      continue;
    }
    const a = e.a;
    planeT(a.z);
    Pen.boil = Math.floor(RT * 6);
    if (a === v && v.z < 4) {
      worldT();
      drawPebble();
      Pen.glow(v.x, 3, 74, 10, 0.12 * v.p);
      const lw = lampNear(v.x);
      if (lw > 0) {
        Pen.glow(v.x, -50, 60, 84, 0.2 * lw, COL.warm);
        Pen.glow(v.x, 3, 80, 12, 0.2 * lw, COL.warm);
      }
      planeT(a.z);
    } // a soft pool of light where she stands. under a street lamp, a warm one
    if (a.clipY != null) {
      c.save();
      c.beginPath();
      c.rect(a.x - 500, a.clipY, 1000, 2000);
      c.clip();
    }
    if (a.clipR) {
      c.save();
      c.beginPath();
      c.rect(a.clipR[0], a.clipR[1], a.clipR[2] - a.clipR[0], a.clipR[3] - a.clipR[1]);
      c.clip();
    } // in her window: only what shows through it // going up through the tree house floor: what's above it is inside
    drawActor(a);
    if (a.clipY != null) c.restore();
    if (a.clipR) c.restore();
    if (a.torch && a.torch.on > 0 && a.born) torchBeam(a);
    Pen.boil = Math.floor(RT * 2.5);
    {
      const cl = carLight(ax(a));
      if (cl > 0) {
        Pen.glow(a.x + 10 * a.f, -52, 26, 62, 0.42 * cl, COL.warm);
        Pen.glow(a.x, 3, 70, 10, 0.4 * cl, COL.warm);
      }
    } // the car's lights go over them
  }
  worldT();
  if (G.fly) drawFly(G.fly);
  worldT();
  if (G.drops.length) drawDrops();
  worldT();
  for (const p of G.dust) {
    const t = (RT - p.t) / 0.7,
      q = proj(p.x + p.vx * t * 0.7, (p.y || 0) - 3 - t * 5, p.z || 0);
    Pen.line(Pen.arc(q.x, q.y, (p.r + t * 6) * q.s, (p.r * 0.7 + t * 3) * q.s, 0, TAU, 8), {
      kind: 'pencil',
      close: true,
      w: q.s,
      seed: p.s,
      al: (1 - t) * 0.8
    });
  } // a puff of dust
  if (G.S.rain > 0) {
    rainNear();
    worldT();
  } // and the nearest drops, in front of everyone
  Pen.boil = Math.floor(RT * 6);
  // out in the trees: really dark. the board goes darker, the further from the street (less on the hilltop), then what light there is
  {
    const dk = woodsDark();
    if (dk > 0.01) {
      screenT();
      c.fillStyle = `rgba(9,9,12,${0.42 * dk * wa})`;
      c.fillRect(0, 0, W, H);
      worldT();
      fireflies();
      for (const a of [G.nat, G.jess])
        if (a.born && a.torch && a.torch.on > 0 && a.torchM) {
          const q = a.torchM.transformPoint(new DOMPoint(12, 0));
          Pen.glow(q.x, q.y, 22, 20, 0.6 * a.torch.on * dk, COL.warm); // her lamp, a point in the dark
        }
    }
  }
  // the edges of the page fall into the evening
  screenT();
  {
    const g = c.createRadialGradient(W * 0.5, GY - 80 * K, Math.min(W, H) * 0.3, W * 0.5, GY - 80 * K, Math.hypot(W, H) * 0.7);
    g.addColorStop(0, 'rgba(16,16,19,0)');
    g.addColorStop(1, `rgba(16,16,19,${0.55 * wa})`);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  screenT();
  Pen.boil = Math.floor(RT * 6);
  for (const s of G.sparks) {
    const t = RT - s.t,
      k = t / s.life;
    spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - k * 0.6), GLIT[s.c], 1 - k);
  }
  if (G.S.flash && RT - G.S.flash < 0.7) {
    const t = RT - G.S.flash,
      f = t < 0.07 ? 1 : t < 0.15 ? 0.1 : t < 0.26 ? 0.75 : Math.max(0, 0.5 - (t - 0.26) * 1.2);
    Pen.glow(W, GY - 230 * K, W * 0.55, H * 0.45, 0.32 * f, '226,232,255');
  } // the flash, from the tree behind her
  drawFx();
  drawClues();
  drawSaid();
  drawDiary();
  drawHint();
  drawStick();
  if (G.curtain && G.curtain.a > 0.005) {
    // a dip to dark between two moments: the board, and a word on it
    const k = clamp(G.curtain.a, 0, 1);
    c.globalAlpha = k;
    c.drawImage(paper, 0, 0, W, H);
    c.globalAlpha = 1;
    if (G.curtain.text && k > 0.9)
      Hand.write(c, G.curtain.text, W / 2, H * 0.44, LAY.sz, clamp((RT - G.curtain.t0) * 18, 0, 99), {
        align: 'center',
        kind: 'pencil',
        al: (k - 0.9) * 10
      });
  }
  c.globalAlpha = 0.5;
  Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' });
  c.globalAlpha = 1;
  if (state === 'end') renderEnd();
}
// jess's torch: a cone of warm light from the end of it to the ground, a few chalk lines down its edges, and a pool where it lands
function torchBeam(a) {
  if (!a.torchM) return;
  const M = a.torchM,
    p0 = M.transformPoint(new DOMPoint(12, 0)),
    p1 = M.transformPoint(new DOMPoint(13, 0)),
    on = clamp(a.torch.on, 0, 1),
    gy = (a.pj ? a.pj.y : 0) + 2;
  let dx = p1.x - p0.x,
    dy = p1.y - p0.y;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl;
  dy /= dl;
  const Lm = a.torch.len || 260,
    L = dy > 0.12 ? Math.min(Lm, (gy - p0.y) / dy) : Math.min(200, Lm),
    sp = a.torch.sp || 0.3,
    e1 = [p0.x + (dx * Math.cos(sp) - dy * Math.sin(sp)) * L, p0.y + (dy * Math.cos(sp) + dx * Math.sin(sp)) * L],
    e2 = [p0.x + (dx * Math.cos(-sp) - dy * Math.sin(-sp)) * L, p0.y + (dy * Math.cos(-sp) + dx * Math.sin(-sp)) * L],
    hx = p0.x + dx * L,
    hy = p0.y + dy * L,
    c = ctx;
  worldT();
  c.save();
  const g = c.createLinearGradient(p0.x, p0.y, hx, hy);
  g.addColorStop(0, `rgba(${COL.warm},${0.3 * on})`);
  g.addColorStop(1, `rgba(${COL.warm},${0.05 * on})`);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(p0.x, p0.y);
  c.lineTo(e1[0], e1[1]);
  c.lineTo(e2[0], e2[1]);
  c.closePath();
  c.fill();
  c.restore();
  Pen.line([p0.x, p0.y, lerp(p0.x, e1[0], 0.5) + 1, lerp(p0.y, e1[1], 0.5), e1[0], e1[1]], { w: 1.1, col: LIT, seed: 5101, j: 0.6, al: 0.35 * on });
  Pen.line([p0.x, p0.y, lerp(p0.x, e2[0], 0.5) - 1, lerp(p0.y, e2[1], 0.5), e2[0], e2[1]], { w: 1.1, col: LIT, seed: 5102, j: 0.6, al: 0.3 * on });
  Pen.line([p0.x + dx * 8, p0.y + dy * 8, hx, hy], { w: 0.9, col: LIT, seed: 5103, j: 0.8, al: 0.14 * on }); // a stroke down the middle, rubbed
  Pen.glow(p0.x + dx * 4, p0.y + dy * 4, 16, 16, 0.5 * on, COL.warm);
  if (dy > 0.12 && L < Lm - 1) {
    const pw = Math.max(16, Math.abs(e1[0] - e2[0]) * 0.6 + 12);
    Pen.glow(hx, hy, pw, pw * 0.26, 0.5 * on, COL.warm); // the pool on the ground
    Pen.line(Pen.oval(hx, hy, pw * 0.7, pw * 0.16, 12, 5104, 0.12), { close: true, w: 1, col: LIT, seed: 5105, j: 0.5, al: 0.25 * on });
  }
  planeT(a.z);
}
function drawDiary() {
  const c = ctx,
    L = LAY;
  Pen.boil = Math.floor(RT * 2.5);
  for (const r of D.rows) {
    const top = r.sky && L.tall ? SAFE.t + 98 : L.top, // her notes: up in the sky on a phone, clear of the street and the chalk stick
      fade = r.fade == null ? 1 : 1 - clamp((RT - r.fade) / 0.3, 0, 1),
      n = ((RT - r.t0) / r.dur) * r.len,
      sz = (r.kind === 'pencil' ? L.sz * 0.84 : L.sz) * (r.big || 1),
      bx = r.blow && r.fade != null ? -Math.pow(RT - r.fade, 1.6) * 1400 : 0; // blown off the page
    let done = 0;
    r.lines.forEach((ln, i) => {
      const y = top + (r.y + i) * L.rowH * (r.big || 1) + sz * 0.8,
        nn = clamp(n - done, 0, 1e9);
      c.save();
      c.shadowColor = 'rgba(24,24,28,.95)';
      c.shadowBlur = 10;
      c.translate(L.m + bx, y);
      if (r.rot) c.rotate(r.rot);
      Hand.write(c, ln, 0, 0, sz, nn, { kind: r.kind, al: fade * (r.kind === 'pencil' ? 0.95 : 1) });
      if (r.strike != null && RT > r.strike) {
        // crossed off: one chalk line through it, drawn left to right
        const k = clamp((RT - r.strike) / 0.4, 0, 1),
          lw = Hand.width(c, ln, sz);
        const kb = [Pen.k, Pen.base, Pen.baseInv];
        Pen.k = DPR;
        Pen.base = c.getTransform();
        Pen.baseInv = Pen.base.inverse();
        Pen.line([-4, -sz * 0.28, lerp(-4, lw * 0.5, k), -sz * 0.3 + 1, lerp(-4, lw + 4, k), -sz * 0.34], {
          w: 2.6,
          seed: 951 + i,
          j: 0.5,
          al: fade
        });
        [Pen.k, Pen.base, Pen.baseInv] = kb;
      }
      c.restore(); // rot: a movie title, on a slant
      done += Hand.len(ln) + 1;
    });
    if (!r.voiced && n < r.len && Math.floor(n) !== r.lastN) {
      r.lastN = Math.floor(n);
      if (r.lastN % 2 === 0) Snd.sfx('scratch');
    }
  }
}
// what people say, over their heads. newest sits lowest; older lines get pushed up out of its way
function drawSaid() {
  const c = ctx,
    sz0 = Math.round(LAY.sz * (LAY.tall ? 0.9 : 0.82)),
    blocks = [];
  // where everybody is on screen, head to feet, so no line is written over anyone
  for (const a of [G.cleo, G.jess, G.dad, G.toby]) {
    if (!a || (!a.born && !a.inside) || !(a.p > 0)) continue;
    const f = a.pj || proj(a.x, a.y, a.z),
      sc = f.s || 1,
      h = headAt(a),
      hw = 25 * sc * K;
    if (a.tilt)
      blocks.push([Math.min(sx(h.x), sx(f.x)) - hw, Math.min(sy(h.y), sy(f.y)) - 34 * sc * K, Math.max(sx(h.x), sx(f.x)) + hw, sy(f.y) + 4 * K]);
    else blocks.push([Math.min(sx(h.x), sx(f.x)) - hw, sy(h.y - 26 * sc), Math.max(sx(h.x), sx(f.x)) + hw, sy(f.y)]);
  } // lying down, a person is a long low box
  if (G.S.heads) {
    const q0 = proj(TH_WIN[0] - 6, TH_WIN[1] - 14, TH_WIN[4]),
      q1 = proj(TH_WIN[0] + TH_WIN[2] + 6, TH_WIN[1] + TH_WIN[3] + 4, TH_WIN[4]);
    blocks.push([sx(q0.x), sy(q0.y), sx(q1.x), sy(q1.y)]);
  } // the heads in the tree house window
  Pen.boil = Math.floor(RT * 3);
  for (const s of G.said.slice().sort((a, b) => b.t0 - a.t0)) {
    const a = s.a,
      t = RT - s.t0,
      al = clamp(t / 0.15, 0, 1) * (1 - clamp((t - s.dur) / 0.4, 0, 1)),
      h = s.edge ? { x: G.cam + (s.edge > 0 ? G.viewW - 4 : 4), y: s.ey == null ? -170 : s.ey } : s.at ? proj(s.at[0], s.at[1], s.at[2]) : headAt(a),
      ax = h.x,
      ay = s.at || s.edge ? h.y : h.y - 26,
      col = SAY_COL[a.id],
      sz = s.small ? Math.round(sz0 * 0.74) : s.big ? Math.round(sz0 * 1.6) : sz0, // somebody far off, out of the picture: small, at the edge it comes from. big: a shout
      lh = sz * 0.95;
    const lines = Hand.wrap(c, s.text, sz, Math.min(230, W - 40));
    let w = 0;
    for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx0 = clamp(sx(ax), w / 2 + 14, W - w / 2 - 14),
      by = Math.max(sy(ay) - 12 - (lines.length - 1) * lh, SAFE.t + sz),
      rect = (cx, y0) => [cx - w / 2 - 6, y0 - sz, cx + w / 2 + 6, y0 + (lines.length - 1) * lh + 8],
      hits = R => blocks.some(q => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1]);
    // never on top of anybody: the nearest clear spot, up first, then aside
    let best = null;
    for (let dy = 0; dy <= 420 && !(best && best.c <= dy); dy += 6) {
      const y0 = by - dy;
      if (y0 < SAFE.t + sz) break;
      for (const n of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
        const cx = clamp(cx0 + n * 28, w / 2 + 14, W - w / 2 - 14),
          c = dy + Math.abs(cx - cx0) * 1.4;
        if (best && c >= best.c) continue;
        if (!hits(rect(cx, y0))) best = { cx, y0, c };
      }
    }
    if (!best) best = { cx: cx0, y0: by };
    if (s.px == null || t < 0.05) [s.px, s.py] = [best.cx, best.y0];
    else {
      s.px += (best.cx - s.px) * 0.2;
      s.py += (best.y0 - s.py) * 0.2;
    } // it eases to a new spot rather than jumping
    const cx = s.px,
      y0 = s.py;
    blocks.push(rect(cx, y0));
    c.save();
    c.shadowColor = 'rgba(20,20,24,1)';
    c.shadowBlur = 12;
    lines.forEach((ln, i) => {
      for (let q = 0; q < 2; q++) Hand.write(c, ln, cx, y0 + i * lh, sz, null, { align: 'center', col, al });
    });
    c.restore();
    const ty = y0 + (lines.length - 1) * lh + 8;
    if (!s.edge && Math.abs(sx(ax) - cx) < w / 2 && sy(ay) - ty < 60) Pen.line([sx(ax), ty, sx(ax) + 1, ty + 9], { w: 2, col, seed: 9, j: 0.3, al });
  }
}
// noises: thud, thump, bang. written where they happen, and gone
function drawFx() {
  const c = ctx;
  Pen.boil = Math.floor(RT * 4);
  for (const f of G.fx) {
    const t = RT - f.t0,
      al = clamp(t / 0.06, 0, 1) * clamp((1.3 - t) / 0.5, 0, 1) * (f.al == null ? 1 : f.al),
      sz = Math.round(LAY.sz * 0.8 * (f.sz || 1) * Math.min(1.2, G.zoom + 0.2));
    const q = proj(f.x, f.y, f.z);
    c.save();
    c.translate(sx(q.x), sy(q.y) - t * 14);
    c.rotate(f.rot);
    c.shadowColor = 'rgba(20,20,24,1)';
    c.shadowBlur = 8;
    Hand.write(c, f.text, 0, 0, sz * (1 + 0.25 * Math.max(0, 0.1 - t) * 10), null, { align: 'center', al });
    c.restore();
  }
}
// the "?" over an odd thing in reach (a press on it and she looks), and the tick once she has: chalk marks, drawn by hand, on screen
const clueXY = k => {
  const q = proj(k.x, k.y, k.z);
  return [sx(q.x), sy(q.y) - 30 + Math.sin(RT * 2.1 + k.x) * 2.5];
};
function lookPress(px, py) {
  if (state !== 'play' || !G || !canLook()) return false;
  const k = clueNear();
  if (!k) return false;
  const [x, y] = clueXY(k);
  if (Math.hypot(px - x, py - (y + 2)) > 46) return false;
  return lookAt(k.id);
}
// space or enter: she looks, if there's a "?" in reach and the ball isn't lying at her feet (then it's the ball)
function lookKey() {
  if (state !== 'play' || !G || !canLook() || (G.play && !G.play.leaving && ballNear(G.cleo))) return false;
  const k = clueNear();
  return !!k && lookAt(k.id);
}
function drawClues() {
  if (!G.clues) return;
  const c = ctx,
    near = clueNear();
  c.save();
  Pen.k = DPR;
  Pen.base = c.getTransform();
  Pen.baseInv = Pen.base.inverse();
  Pen.boil = Math.floor(RT * 3);
  for (const id in G.clues) {
    const k = G.clues[id];
    if (k.st === 'hidden') continue;
    const want = k.st === 'open' && k === near ? (canLook() ? 1 : 0.35) : 0;
    k.al = approach(k.al || 0, want, FDT * (want > k.al ? 2.5 : 1.5));
    const [x, y] = clueXY(k),
      wob = Math.sin(RT * 1.7 + k.x) * 0.09,
      R = (u, v) => [x + 1.9 * (u * Math.cos(wob) - v * Math.sin(wob)), y + 1.9 * (u * Math.sin(wob) + v * Math.cos(wob))],
      P = pts => pts.reduce((o, _, i) => (i % 2 ? o : o.concat(R(pts[i], pts[i + 1]))), []);
    if (k.al > 0.01) {
      // the hook of the "?", then its dot. a little dark under it so it reads over a roof
      Pen.line(P([-6.5, -9, -5.5, -14.5, -0.5, -17.5, 5.5, -15.5, 7, -10, 4.5, -6, 0.5, -3.5, 0, 2.5]), {
        w: 6,
        col: COL.paper,
        seed: 931,
        j: 0.3,
        al: k.al * 0.5
      });
      Pen.line(P([-6.5, -9, -5.5, -14.5, -0.5, -17.5, 5.5, -15.5, 7, -10, 4.5, -6, 0.5, -3.5, 0, 2.5]), { w: 2.8, seed: 932, j: 0.45, al: k.al });
      const d = R(0.2, 8.5);
      Pen.line([d[0] - 1.2, d[1] - 0.6, d[0] + 1.3, d[1] + 0.8], { w: 3.4, seed: 933, j: 0.3, al: k.al });
    }
    if (k.st === 'found' && k.found != null) {
      // a tick, where the "?" was, and it fades
      const t = RT - k.found,
        al = clamp(t / 0.3, 0, 1) * clamp((2.6 - t) / 1, 0, 1);
      if (al > 0.01) {
        const n = clamp(t / 0.25, 0, 1),
          a = R(-7, -5),
          b = R(-2.5, 1.5),
          e = R(8, -13);
        Pen.line(
          n < 0.4
            ? [a[0], a[1], lerp(a[0], b[0], n / 0.4), lerp(a[1], b[1], n / 0.4)]
            : [a[0], a[1], b[0], b[1], lerp(b[0], e[0], (n - 0.4) / 0.6), lerp(b[1], e[1], (n - 0.4) / 0.6)],
          {
            w: 2.8,
            seed: 934,
            j: 0.4,
            al
          }
        );
      }
    }
  }
  c.restore();
}
function drawHint() {
  const h = G.hint;
  if (!h) return;
  if (h.done() || (h.until && RT > h.until)) {
    h.gone = h.gone || RT;
    if (RT - h.gone > 0.6) {
      G.hint = null;
      return;
    }
  }
  if (h.after && RT < h.after) return;
  const t0 = (h.shown = h.shown || RT),
    al = clamp((RT - t0) / 0.8, 0, 1) * (h.gone ? 1 - (RT - h.gone) / 0.6 : 1) * (0.75 + 0.25 * Math.sin(RT * 2.4));
  Hand.write(ctx, h.text, W / 2, LAY.tall ? H - SAFE.b - 30 : Math.min(H - SAFE.b - 22, GY + 70 * KB), Math.round(LAY.sz * 0.74), null, {
    kind: 'pencil',
    align: 'center',
    al
  });
}
function renderTitle() {
  const c = ctx,
    cx = W / 2,
    sz = Math.min(W * 0.17, H * 0.11, 96),
    ty = H * 0.3;
  Pen.boil = Math.floor(RT * 3);
  Pen.glow(cx, H * 0.6, Math.min(W * 0.7, 340), 230, 0.13);
  Pen.glow(cx, H * 0.72, Math.min(W * 0.5, 260), 120, 0.1, COL.warm);
  Hand.write(c, 'dear nobody', cx, ty, sz, null, { align: 'center' });
  Hand.write(c, 'dear nobody', cx + 0.6, ty + 0.4, sz, null, { align: 'center', al: 0.5 });
  const tw = Hand.width(c, 'dear nobody', sz);
  Pen.line([cx - tw * 0.5, ty + sz * 0.2, cx + tw * 0.52, ty + sz * 0.14], { w: 3.4, col: COL.green, seed: 5, j: 1.2 });
  Hand.write(c, 'one evening', cx, ty + sz * 0.78, sz * 0.42, null, { align: 'center', kind: 'pencil' });
  const k = Math.min(2.1, H / 400),
    gy = H * 0.72;
  c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR);
  Pen.k = DPR * k;
  Pen.base = c.getTransform();
  Pen.baseInv = Pen.base.inverse();
  Pen.line([-90, 0, 90, 0], { w: 2.4, seed: 3, j: 0.8 });
  TV.gaze = { x: 60, y: -40 };
  stepActor(TV, FDT);
  drawCleo(TV);
  screenT();
  Hand.write(c, 'touch the page to open it', cx, H * 0.86, Math.max(22, sz * 0.36), null, {
    align: 'center',
    kind: 'pencil',
    al: 0.7 + 0.3 * Math.sin(RT * 2.2)
  });
  Hand.write(c, 'sound on, if you can.', cx, H * 0.86 + Math.max(26, sz * 0.42), Math.max(18, sz * 0.28), null, {
    align: 'center',
    col: COL.green,
    al: 0.85
  });
}
const TV = mkActor('cleo', 0, { born: true });
// the end of the scene: the page goes quiet, and asks
function renderEnd() {
  const c = ctx,
    t = RT - G.endShown,
    k = clamp(t / 2, 0, 1);
  c.globalAlpha = ease(k);
  c.drawImage(paper, 0, 0, W, H);
  c.globalAlpha = 1;
  if (k < 1) return;
  Pen.boil = Math.floor(RT * 2.5);
  const sz = LAY.sz;
  Hand.write(c, G.endText || T.tbc, W / 2, H * 0.44, sz, clamp((t - 2.1) * 22, 0, 99), { align: 'center', kind: 'pencil' });
  if (t > 3.2)
    Hand.write(c, 'again?', W / 2, H * 0.44 + sz * 2, sz * 0.9, null, {
      align: 'center',
      al: (0.55 + 0.3 * Math.sin(RT * 2.2)) * clamp(t - 3.2, 0, 1)
    });
}

// ---------- go ----------
let last = 0;
// ---------- the stick: a chalk ring and a knob, bottom left, for a thumb. a try-out the owner asked for (?nostick hides it, ?stick shows it without a touch screen) ----------
// where she can't go when the player walks her in depth: the fences and hedges along the pavement, toby's bush, and how far back each stretch lets her
const BARS = [
  [-380, -296, Z.fence],
  [40, 136, Z.fence],
  [214, 370, Z.fence],
  [424, 490, Z.fence],
  [552, 712, Z.fence],
  [1424, 1516, Z.fence],
  [X.dogF[0], X.dogF[1], Z.fence - 10],
  [2404, 2500, Z.fence],
  [X.bush - 70, X.bush + 70, Z.bush]
];
function barAt(x, z) {
  if (x > X.dogF[0] - 8 && x < X.dogF[1] + 8 && z > Z.fence - 17) return true; // the dog's yard is fenced at the sides too: no walking into it off the next lawn
  for (const [x0, x1, zb] of BARS) if (x > x0 - 8 && x < x1 + 8 && Math.abs(z - zb) < 7) return true;
  if (z > zMax(x) + 0.5) return true; // too far back for the stretch she's walking into (the garage, mrs. klein's wall): she goes round
  return false;
}
function zMax(x) {
  if (x > X.garage - 14 && x < X.garage + X.gW + 14) return 112; // up the drive, but not into the garage: that's his
  return x > X.kStop - 240 ? 14 : Z.steps - 14; // mrs. klein's lot is a wall and a raised yard: the pavement only. elsewhere, up to the foot of the porch steps
}
function stickAt() {
  return [SAFE.l + 78, H - SAFE.b - 96];
}
function drawStick() {
  if (!STICK || state !== 'play' || !G) return;
  const c = ctx,
    [x, y] = stickAt(),
    want = G.lock && !G.route ? 0.14 : G.joyPtr != null ? 0.95 : 0.6; // when the story has her, it fades: it would do nothing
  G.joyAl = (G.joyAl == null ? 0 : G.joyAl) + (want - (G.joyAl || 0)) * Math.min(1, FDT * 5);
  G.joyK = (G.joyK || 0) + ((G.joy || 0) - (G.joyK || 0)) * Math.min(1, FDT * 18);
  const al = G.joyAl,
    kx = x + G.joyK * 24,
    ky = y + (G.joyKY = (G.joyKY || 0) + ((G.joyY || 0) - (G.joyKY || 0)) * Math.min(1, FDT * 18)) * 24;
  c.save();
  Pen.k = DPR;
  Pen.base = c.getTransform();
  Pen.baseInv = Pen.base.inverse();
  Pen.line(Pen.oval(x, y, 41, 39, 16, 901, 0.05), { close: true, w: 2.2, seed: 901, j: 0.5, al });
  Pen.line([x - 51, y - 7, x - 59, y, x - 51, y + 7], { w: 2, seed: 902, j: 0.3, al: al * 0.8 });
  Pen.line([x + 51, y - 7, x + 59, y, x + 51, y + 7], { w: 2, seed: 903, j: 0.3, al: al * 0.8 });
  Pen.line([x - 7, y - 51, x, y - 59, x + 7, y - 51], { w: 2, seed: 906, j: 0.3, al: al * 0.8 });
  Pen.line([x - 7, y + 51, x, y + 59, x + 7, y + 51], { w: 2, seed: 907, j: 0.3, al: al * 0.8 });
  const kn = Pen.oval(kx, ky, 17, 16, 12, 904, 0.06);
  Pen.shape(kn, { w: 2.6, seed: 904, j: 0.4, fill: COL.dark, al });
  Pen.hatch(kn, { gap: 4.2, w: 1.2, seed: 905, slant: 0.5, al: al * 0.6 });
  c.restore();
}
const URLQ = new URLSearchParams(location.search),
  STICK = !URLQ.has('nostick') && (URLQ.has('stick') || (window.matchMedia && matchMedia('(pointer: coarse)').matches)),
  SPEED = Math.max(1, +URLQ.get('speed') || 1),
  MANUAL = URLQ.has('manual'); // ?speed=4 plays fast; ?manual steps only when told (tests)
if (URLQ.has('look')) LOOK = +URLQ.get('look') || 0; // ?look=1 or ?look=2: the outline experiment (cast.js)
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  FDT = dt * SPEED;
  for (let i = 0; i < SPEED; i++) {
    RT += dt;
    if (state !== 'title') update(dt);
  }
  render();
  if (!MANUAL) requestAnimationFrame(frame);
}
// tests: move the clock on by s seconds in 1/60 steps, then draw once
window.adv = s => {
  const n = Math.max(1, Math.round(s * 60));
  for (let i = 0; i < n; i++) {
    RT += 1 / 60;
    if (state !== 'title') update(1 / 60);
  }
  FDT = Math.min(0.1, s);
  render();
};
addEventListener('resize', resize);
resize();
const fontsIn =
  document.fonts && document.fonts.load
    ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))])
    : Promise.resolve();
fontsIn.then(
  () => {
    Hand.wc.clear();
    requestAnimationFrame(frame);
  },
  () => requestAnimationFrame(frame)
);
