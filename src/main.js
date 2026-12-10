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
const SAY_COL = { cleo: COL.green, jess: COL.blue, dad: COL.dad, nat: COL.nat };

function newGame() {
  G = {
    cleo: mkActor('cleo', KERB.c, { z: KERB.z, pose: 'sitG' }), // on the kerb outside jess's, both of them, from the start
    jess: mkActor('jess', KERB.j, { z: KERB.z, born: true, pose: 'sitG' }),
    dad: mkActor('dad', X.garage + 112, { f: 1, born: true, tool: true, z: Z.dad }),
    nat: mkActor('nat', NAT.win[0], { f: 1, z: Z.house - 1, pose: 'stand' }), // natalie: up in her room till the window opens
    route: null,
    cam: 0,
    viewW: W / KB,
    zoom: 1,
    view: KVIEW,
    S: {},
    said: [],
    target: null,
    stopX: null,
    lock: true,
    worldOn: false,
    worldAl: 0,
    lamp: { t: 0 },
    bike: { rot: 0, w: 0 },
    tw: [],
    fx: [],
    dust: [],
    sparks: [],
    hint: null,
    endT: 0,
    ptr: null,
    wind: { x: 0 },
    push: 0,
    starB: 0,
    zb: 1,
    zt: { from: 1, to: 1, t0: -9, dur: 2.4 },
    lead: 0.36,
    camV: 0
  };
  const v = G.cleo,
    j = G.jess;
  v.born = true;
  v.p = 1;
  j.p = 1;
  j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
  natReset();
  buildWorld();
  for (const it of ITEMS) if (Math.abs((it.x0 + it.x1) / 2 - KERB.c) < 900) it.r = 1; // the street round them is already there
  Q.length = 0;
  cur = null;
  SIDE.length = 0;
  voStopAll();
  act(G.dad, dadWork);
  run(opening);
  camNow();
}

// for testing, and for going straight back to a moment: 'window' (on the kerb, the window next door about to open), 'follow' (the following
// just starting, behind the bins), 'quiet' (near the end of the street), and past the street (skipObs: 'trees', 'obs', 'caught', 'inside', 'ring')
function skipTo(w) {
  const v = G.cleo,
    j = G.jess;
  Q.length = 0;
  cur = null;
  SIDE.length = 0;
  G.worldOn = true;
  G.worldAl = 1;
  G.hint = null;
  natReset();
  const obs = ['trees', 'obs', 'caught', 'inside', 'ring'].includes(w),
    x = { window: KERB.c, follow: KERB.c, quiet: 3840, trees: 4330, obs: 5420, caught: OBP.cv, inside: OBP.cIn[0], ring: OBP.cIn[0] }[w] || KERB.c;
  G.said.length = 0;
  for (const a of [v, j]) Object.assign(a, { tilt: 0, clipY: null, torch: null, gl: null, hop: 0, hv: 0, y: 0 });
  v.x = x;
  v.f = 1;
  G.target = null;
  G.stopX = null;
  G.lock = true;
  for (const it of ITEMS) if (it.x0 < x + REACH) it.r = 1;
  G.lamp.t = RT - 5;
  G.route = null;
  if (obs) skipObs(w);
  else skipNat(w);
  camNow();
}
// natalie's part, for skipTo: 'window' (the two of them sat on the kerb by jess's, nothing to do, the window next door about to open),
// 'follow' (behind the bins by her house, natalie just out on the pavement, the following yours), 'quiet' (the end of the street, the
// third checkpoint passed, natalie near the end of the pavement)
function skipNat(w) {
  const v = G.cleo,
    j = G.jess,
    n = G.nat,
    S = G.S;
  Object.assign(j, { born: true, follow: false, f: 1, p: 1 });
  act(j, null);
  if (w === 'window') {
    Object.assign(v, { x: KERB.c, z: KERB.z, f: 1 });
    Object.assign(j, { x: KERB.j, z: KERB.z, f: 1 });
    pose(v, 'sitG', { snap: true });
    pose(j, 'sitG', { snap: true });
    G.view = KVIEW;
    run(winBeat);
    return;
  }
  S.natSash = 1;
  Object.assign(n, { born: true, p: 1, y: 0, z: NZ, f: 1, pack: true, clipR: null, gl: null, moving: false, torch: null });
  pose(n, 'go', { snap: true });
  G.natStage = 'street';
  G.cp = w === 'quiet' ? 2 : 0;
  G.startAt = true; // sneakBeat starts at the checkpoint, the way a restart does
  if (w === 'quiet') G.taught.heard = true;
  run(sneakBeat);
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
    if (!a.born || a.p < 1) continue;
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
  if (duckDown(id)) return; // at her window: a look over the sill
  const [wx, wy] = toWorld(sx, sy);
  if (G.fol && G.stealth) {
    // following her: a tap on a bit of cover sends them to hide behind it. anywhere else walks (and gets them up from behind something)
    if (G.failing) return;
    const c = coverAt(wx, wy);
    if (c) {
      G.hideReq = c;
      return;
    }
    G.pressT = RT;
    G.pressX = wx;
    G.pressZ = zAtTap(wy);
    G.tz = G.pressZ;
    G.tapHurry = Math.abs(wx - G.cleo.x) > STL.hurryD;
  }
  // the ground walks her. a touch up in the air walks her too, or pokes whoever you tapped (not while following: you'd give yourselves away)
  const a = G.fol ? null : personAt(wx, wy),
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
    else if (G && G.fol && G.stealth)
      G.hideReq = 'near'; // following her: behind the nearest thing
    else if (G && G.sill) G.duckKey = true;
  }
  if (G && state === 'play' && G.fol && G.stealth && (e.code === 'ArrowDown' || e.code === 'KeyS') && G.cleo.z <= 1) G.hideReq = 'near'; // down, on the pavement: the same
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => {
  KEYS[e.code] = false;
  if (G && state === 'play' && (e.code === 'Space' || e.code === 'Enter')) {
    G.duckKey = false;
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
const DIAG = 0.72; // 66 along and 58 in depth at once would be 88: cut back, it's about 66
function update(dt) {
  const v = G.cleo,
    j = G.jess,
    d = G.dad,
    fol = G.fol && G.stealth; // following her along the street: tiptoe or hurry, depth for going round things, down hides
  // keys walk her too
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0) || (Math.abs(G.joy || 0) > 0.25 ? Math.sign(G.joy) : 0);
  // up and down on the stick (or the keys): she walks back toward the houses, or down toward the road. depth does the rest: further back she is smaller and higher
  let kz = (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0) - (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0) || (Math.abs(G.joyY || 0) > 0.35 ? -Math.sign(G.joyY) : 0);
  G.kz0 = kz;
  if (fol) {
    // down on the stick, on the pavement: behind the nearest thing (once per push)
    const sd = (G.joyY || 0) > 0.5;
    if (sd && !G.stickDn && v.z <= 1) G.hideReq = 'near';
    G.stickDn = sd;
    if (kz < 0 && v.z <= 1) kz = 0;
    if (kz) G.tz = null;
  }
  G.upKz = !!G.sill && kz > 0; // at natalie's window: up on the stick (or the keys) looks over the sill too
  let zmove = false;
  // where she's headed in depth: the stick or the keys, or (following) a tap on the grass
  const zgo = kz || (fol && !G.lock && G.tz != null && Math.abs(G.tz - v.z) > 1 ? Math.sign(G.tz - v.z) : 0);
  // on a diagonal she goes no faster than straight: both parts are cut back (DIAG)
  const diag = zgo && !G.lock && !G.route && (kd || (G.target != null && Math.abs(G.target - v.x) > 2.5)) ? DIAG : 1;
  if (!G.route && !v.gl) {
    if (zgo && !G.lock) {
      const nz = clamp(v.z + zgo * 58 * diag * dt, fol ? 0 : Z.kerb + 8, zMax(v.x));
      if (nz !== v.z && !barAt(v.x, nz)) {
        v.z = kz ? nz : G.tz > v.z ? Math.min(nz, G.tz) : Math.max(nz, G.tz);
        zmove = G.freeZ = G.jessZ = true;
      } else if (!kz) G.tz = null; // as far as it goes
    } else if (G.lock && G.freeZ && !fol) {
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
  if (kd && !G.lock) G.target = v.x + kd * 80;
  G.kd = kd; // (sneakBeat asks whether you're walking)
  // a finger held on the ground: she keeps walking toward it for as long as it's there. the page scrolls under it, so it's asked again every frame
  // (not while the scale is easing: then the spot under the finger would slide, so she keeps the one she had)
  if (G.ptr && G.ptr.mode === 'walk' && !G.lock && RT - G.zt.t0 >= G.zt.dur) G.target = toWorld(G.ptr.sx, G.ptr.sy)[0];
  // following: hurrying is Shift, the stick pushed right over, or a finger (or a tap) well out ahead of her
  if (fol) {
    const far = G.target != null && Math.abs(G.target - v.x) > STL.hurryD;
    G.hurry =
      !G.lock &&
      G.target != null &&
      ((kd && (KEYS.ShiftLeft || KEYS.ShiftRight)) || Math.abs(G.joy || 0) > 0.85 || (!kd && (G.ptr ? far : G.tapHurry)));
  }
  // cleo, at an easy pace
  let moving = false;
  if (G.route) moving = routeInput(dt, kd);
  else if (G.target != null) {
    let tx = clamp(G.target, -170, G.xMax || X.edge - 70); // xMax: past the end of the street, once the story goes on there
    const blocked = (G.stopX != null && tx > G.stopX) || (G.stopL != null && tx < G.stopL);
    if (G.stopX != null && tx > G.stopX) tx = Math.max(v.x, G.stopX);
    if (G.stopL != null && tx < G.stopL) tx = Math.min(v.x, G.stopL); // the other way too (the wood: not back down to the street)
    const dx = tx - v.x;
    if (Math.abs(dx) > 2.5 && barAt(v.x + Math.sign(dx) * 66 * dt, v.z))
      G.target = null; // a fence or a hedge in the way
    else if (Math.abs(dx) > 2.5) {
      const sp = G.fol
        ? (G.hurry ? STL.hurry : STL.tip * sneakPace(v)) * diag
        : (Math.abs(G.target - v.x) > 190 ? 82 : 66) * diag * (G.walkK ? G.walkK(v, dx) : 1); // walkK: the run out of the street and up into the trees
      v.vx = Math.sign(dx) * sp;
      v.x += v.vx * dt;
      v.f = Math.sign(dx);
      moving = true;
      if (v.z > zMax(v.x)) v.z = Math.max(zMax(v.x), v.z - 110 * dt);
    } else if (!blocked && !G.ptr && !kd) {
      G.target = null;
      G.tapHurry = false;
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
      if (fol && G.hurry)
        hurryStep(); // hurrying: every footstep, written. near her, she hears it
      else if (Snd.a && Snd.on) {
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
  for (const a of [v, j, d, G.nat]) {
    if (!a.born) continue;
    a.pj = proj(a.x, a.y, a.z);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    if (a !== G.nat) autoGaze(a); // natalie looks where she's going, and behind her. nobody else
    if (a.gaze && a.gaze.sx != null) {
      const w = toWorld(a.gaze.sx, a.gaze.sy);
      a.gaze.x = w[0];
      a.gaze.y = w[1];
    }
    stepActor(a, dt);
  }
  stepStory();
  stepTweens();
  stepNoisy(dt);
  if (G.worldOn) {
    G.worldAl = Math.min(1, G.worldAl + dt / 2.5);
    stepWorld(dt);
  }
  stepCam(dt);
  // bits
  G.sparks = G.sparks.filter(s => RT - s.t < s.life);
  G.fx = G.fx.filter(f => RT - f.t0 < 1.3);
  G.dust = G.dust.filter(p => RT - p.t < 0.7);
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
  for (const a of [G.dad, G.cleo, G.jess, G.nat]) if (a.born) L.push({ z: a.z + 0.01, a });
  if (G.natPack) L.push({ z: G.natPack.z, npack: G.natPack });
  L.sort((p, q) => q.z - p.z);
  Pen.boil = Math.floor(RT * 2.5);
  for (const e of L) {
    if (e.it) {
      if (e.it.flat) worldT();
      else planeT(e.it.z);
      Pen.pw = powerAt(e.it.flat ? (e.it.x0 + e.it.x1) / 2 : proj((e.it.x0 + e.it.x1) / 2, 0, e.it.z).x); // the power, where it shows on the street
      e.it.draw(e.it.r);
      Pen.pw = 1;
      continue;
    }
    if (e.npack) {
      planeT(e.npack.z);
      drawNatPackAt(e.npack.x, e.npack.y, 1, e.npack.rot);
      continue;
    }
    const a = e.a;
    planeT(a.z);
    Pen.boil = Math.floor(RT * 6);
    if (a === v && v.z < 4) {
      worldT();
      Pen.glow(v.x, 3, 74, 10, 0.12 * v.p);
      const lw = lampNear(v.x);
      if (lw > 0) {
        Pen.glow(v.x, -50, 60, 84, 0.2 * lw, COL.warm);
        Pen.glow(v.x, 3, 80, 12, 0.2 * lw, COL.warm);
      }
      const ml = G.fol && v.x > MLIGHT.x0 && v.x < MLIGHT.x1 ? mlightOn() : 0;
      if (ml > 0) {
        Pen.glow(v.x - 30, -50, 110, 90, 0.32 * ml, COL.warm);
        Pen.glow(v.x - 30, 3, 120, 14, 0.3 * ml, COL.warm);
      } // in the security light: lit up like a shop window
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
  }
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
  drawFx();
  drawSaid();
  drawSus();
  drawHint();
  drawStick();
  drawWipe();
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
// what people say, over their heads. newest sits lowest; older lines get pushed up out of its way
function drawSaid() {
  const c = ctx,
    sz0 = Math.round(LAY.sz * (LAY.tall ? 0.9 : 0.82)),
    blocks = [];
  // where everybody is on screen, head to feet, so no line is written over anyone
  for (const a of [G.cleo, G.jess, G.dad]) {
    if (!a || !a.born || !(a.p > 0)) continue;
    const f = a.pj || proj(a.x, a.y, a.z),
      sc = f.s || 1,
      h = headAt(a),
      hw = 25 * sc * K;
    if (a.tilt)
      blocks.push([Math.min(sx(h.x), sx(f.x)) - hw, Math.min(sy(h.y), sy(f.y)) - 34 * sc * K, Math.max(sx(h.x), sx(f.x)) + hw, sy(f.y) + 4 * K]);
    else blocks.push([Math.min(sx(h.x), sx(f.x)) - hw, sy(h.y - 26 * sc), Math.max(sx(h.x), sx(f.x)) + hw, sy(f.y)]);
  } // lying down, a person is a long low box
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
// natalie's suspicion: a chalk "?" over her head. an outline at first, then it fills from the dot up with pink hatching as she grows
// sure; near full it shakes. off the right of the picture, it waits at the edge with a little arrow
const QM = [-0.38, -0.64, -0.3, -0.9, 0, -1.02, 0.32, -0.92, 0.38, -0.7, 0.18, -0.52, 0, -0.38, 0, -0.12]; // the hook and the stem, on a 1-high box
function qmShape(x, y, s) {
  // the stroke, fattened into an outline: out along one side, back along the other
  const L = [],
    R = [],
    n = QM.length / 2,
    w = 0.13 * s;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1),
      b = Math.min(n - 1, i + 1);
    let dx = QM[b * 2] - QM[a * 2],
      dy = QM[b * 2 + 1] - QM[a * 2 + 1];
    const d = Math.hypot(dx, dy) || 1,
      px = x + QM[i * 2] * s,
      py = y + QM[i * 2 + 1] * s;
    L.push(px - (dy / d) * w, py + (dx / d) * w);
    R.unshift(px + (dy / d) * w, py - (dx / d) * w);
  }
  for (let i = 0; i < R.length; i += 2) L.push(R[i], R[i + 1]);
  return L;
}
function drawSus() {
  const n = G.nat;
  if (!G.fol || !n.born || !G.stealth || G.failing) return;
  const c = ctx,
    s = clamp(G.sus || 0, 0, 1),
    h = headAt(n),
    sz = Math.max(34, 40 * K),
    lb = G.lookBack;
  let x = sx(h.x),
    y = sy(h.y) - 40 * K - sz * 0.15;
  const off = x > W - sz * 0.5;
  if (off) x = W - sz * 0.55 - SAFE.r;
  y = Math.max(y, SAFE.t + sz * 1.15);
  // it shakes as it nears full, and jumps when it goes up in a rush
  const sh = s > 0.7 ? (s - 0.7) * 10 : 0;
  x += Math.sin(RT * 47) * sh * 0.5;
  y += Math.cos(RT * 41) * sh * 0.35;
  const pts = qmShape(x, y, sz),
    dotY = y + 0.08 * sz,
    dot = Pen.oval(x, dotY, 0.1 * sz, 0.1 * sz, 9, 7712, 0.1),
    al = 0.4 + 0.6 * clamp(s * 4, 0, 1);
  Pen.boil = Math.floor(RT * (s > 0.7 ? 10 : 4));
  c.save();
  c.shadowColor = 'rgba(20,20,24,1)';
  c.shadowBlur = 8;
  // the fill: hatching from the bottom (the dot first) up, as far as she suspects
  if (s > 0.01) {
    // the dot first: scribbled in, round and round
    const sp = [];
    for (let i = 0; i <= 28; i++) {
      const a = i * 0.9,
        r = 0.085 * sz * (1 - i / 34);
      sp.push(x + Math.cos(a) * r, dotY + Math.sin(a) * r);
    }
    Pen.line(sp, { w: 3, col: COL.nat, seed: 7713, j: 0.3, p: clamp(s / 0.12, 0, 1) });
    if (s > 0.12) {
      // then the stem and the hook, from the bottom up
      const lvl = lerp(y - 0.08 * sz, y - 1.08 * sz, (s - 0.12) / 0.88);
      c.save();
      c.beginPath();
      c.rect(x - sz, lvl, sz * 2, sz * 2);
      c.clip();
      Pen.hatch(pts, { gap: 2.3, w: 2.6, col: COL.nat, slant: 0.7, seed: 7711, al: 1 });
      Pen.hatch(pts, { gap: 3.2, w: 2, col: COL.nat, slant: -0.6, seed: 7721, al: 0.8 }); // and across: it reads as filled in
      c.restore();
    }
  }
  Pen.line(pts, { close: true, w: 2.2, seed: 7714, j: 0.6, al });
  Pen.line(dot, { close: true, w: 2.2, seed: 7715, al });
  if (lb && lb.phase === 'look' && G.seen)
    Pen.line([x - sz * 0.62, y - sz * 0.62, x - sz * 0.5, y - sz * 0.5], { w: 2, col: COL.nat, seed: 7716, al: 0.9 }); // a tick of alarm: she sees you
  if (off) {
    const ax = W - SAFE.r - 8,
      ay = y - sz * 0.4;
    Pen.line([ax - 9, ay - 9, ax, ay, ax - 9, ay + 9], { w: 2.2, seed: 7717, al: 0.8 }); // she's on ahead, that way
  }
  c.restore();
}
// the chalk wipe after she gets away: the board comes across with a ragged edge, the words, then it goes on across and off
function drawWipe() {
  const w = G.wipe;
  if (!w) return;
  const c = ctx,
    t = RT - w.t0,
    inK = clamp(t / 0.4, 0, 1),
    outK = w.out ? clamp((RT - w.out) / 0.38, 0, 1) : 0,
    e = k => k * k * (3 - 2 * k),
    x0 = W * e(outK) * 1.15 - 40,
    x1 = (W + 40) * e(inK) * 1.1;
  if (x1 <= x0) return;
  // a ragged edge on both sides: the side of a stick of chalk
  const P = [],
    n = 14;
  for (let i = 0; i <= n; i++) P.push(x1 + Math.sin(i * 2.7 + 1) * 14 - 10, (H * i) / n);
  for (let i = n; i >= 0; i--) P.push(x0 + Math.sin(i * 3.1) * 14 + 10, (H * i) / n);
  c.save();
  c.beginPath();
  c.moveTo(P[0], P[1]);
  for (let i = 2; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]);
  c.closePath();
  c.clip();
  c.drawImage(paper, 0, 0, W, H);
  // the rubbing: long rough strokes the way it went
  Pen.boil = 1;
  for (let i = 0; i < 9; i++) {
    const yy = H * (0.08 + i * 0.11) + Math.sin(i * 5) * 10;
    Pen.line([x0 - 20, yy, (x0 + x1) / 2, yy + 6, x1 + 20, yy - 3], { w: 10, seed: 7800 + i, j: 2, al: 0.05 });
  }
  if (inK >= 1 && t > 0.45) Hand.write(c, w.text, W / 2, H * 0.44, LAY.sz, clamp((t - 0.45) * 26, 0, 99), { align: 'center', kind: 'pencil' });
  c.restore();
  Pen.line([x1 - 6, 0, x1 + 4, H * 0.5, x1 - 4, H], { w: 3, seed: 7820, j: 3, al: 0.25 * (1 - outK) });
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
// where she can't go when the player walks her in depth: the fences and hedges along the pavement, the big bush, and how far back each stretch lets her
const BARS = [
  [-380, -296, Z.fence],
  [40, 136, Z.fence],
  [214, 370, Z.fence],
  [424, 490, Z.fence],
  [552, 712, Z.fence],
  [1424, 1516, Z.fence], // jess's hedge
  [NAT.hedge[0], NAT.hedge[1], Z.fence], // natalie's
  [X.bush - 70, X.bush + 70, Z.bush]
];
function barAt(x, z) {
  for (const [x0, x1, zb] of BARS) if (x > x0 - 8 && x < x1 + 8 && Math.abs(z - zb) < 7) return true;
  if (z > zMax(x) + 0.5) return true; // too far back for the stretch she's walking into: she goes round
  return false;
}
function zMax(x) {
  if (x > X.garage - 14 && x < X.garage + X.gW + 14) return 112; // up the drive, but not into the garage: that's his
  if (x > KL.yard[0] - 6 && x < KL.yard[1] + 6) return KL.wall - 12; // the side yard: up to its wall
  if (x > X.quiet - 70 && x < X.edge) return Z.fence - 8; // the quiet house's railings, then a hedge: the pavement and the strip of grass
  return Z.steps - 14; // elsewhere, up to the foot of the porch steps
}
// following her: a tap on the grass (y on the pavement's plane, above its back edge) walks her up onto it, that far back. lower: the pavement
function zAtTap(y) {
  if (y < -64) return null; // up in the air: just along
  if (y > -12) return 0;
  const s = 1 - y / DEPTH.HZ;
  return clamp(DEPTH.F / s - DEPTH.F, 0, 80);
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
