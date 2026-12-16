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
const SAY_COL = { cleo: COL.green, jess: COL.blue, dad: '#ff9c90' };
// what the camera holds at jess's, on the pavement's plane: the garage and cleo, then the whole house and its yard (top: how much above the pavement has to fit)
const VIEW = {
  garage: { at: X.gStop + 40 },
  house: { x0: 1205, x1: 1428, top: 300 },
  bye: { at: 1240 }, // at the garage it just holds still; at jess's it eases back only as far as her window needs
  byeDad: { x0: X.garage + 40, x1: X.garage + 200, top: 240, zin: 1.55 }
}; // the bye pans across to him for his line and leans in a little, he's small way up the drive, then back

function newGame() {
  GLINT.now.length = GLINT.last.length = 0;
  G = {
    cleo: mkActor('cleo', 0),
    jess: mkActor('jess', 1450, { f: -1 }),
    dad: mkActor('dad', X.garage + 112, { f: 1, born: true, tool: true, z: Z.dad }),
    cam: 0,
    viewW: W / KB,
    zoom: 1,
    view: null,
    S: { rain: 0.6 }, // it rains all evening: steady, not a storm (G.S.rain, 0..1; world.js scales the drops, the wet road and the sound by it)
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
    paused: false,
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
  G.night = newNight();
  G.cam = -G.viewW * 0.4;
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

// for testing, and for going straight back to a moment: 'house' (just before the garage), 'yell', 'run', 'door', 'bye', 'story' (walking off, just before "our story")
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
  fresh();
  const x = w === 'house' ? X.garage - 230 : w === 'story' ? X.story - 60 : X.yard;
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
    { yell: [yellBeat, runBeat, doorBeat, byeBeat], run: [runBeat, doorBeat, byeBeat], door: [doorBeat, byeBeat], bye: [byeBeat] }[w] || [];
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
  if (w === 'story') {
    Object.assign(j, { born: true, inside: false, x: x - 40, y: 0, z: 0, f: 1, p: 1, follow: true, hold: false });
    j.shoes = { B: { st: 'foot', on: 1 }, F: { st: 'foot', on: 1, crush: 1 } };
    pose(j, 'slouch', { snap: true });
    S.door = { a: 1.25 };
    S.sash = 1;
    G.view = null;
    G.lock = false;
    G.target = X.edge;
  } // walking them off, you holding the street ahead
  for (const b of after) run(b);
  camNow();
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
  const sz = clamp(Math.round(Math.min(W * 0.082, H * 0.055)), 24, 38),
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
    if (!a.born || a.p < 1 || a.inside) continue;
    const h = headAt(a),
      f = a.pj || proj(a.x, a.y, a.z);
    if (Math.abs(wx - f.x) < 20 * f.s && wy < f.y + 6 && wy > h.y - 24 * f.s) return a;
  }
  return null;
}
function down(sx, sy, id) {
  if (!caption.hidden) {
    caption.blur();
    return;
  }
  if (G.pen || G.margin?.drag) return;
  if (G.paused) return pauseDown(sx, sy);
  if (book.open) return bookDown(sx, sy, id);
  Snd.wake();
  if (sx < 56 + SAFE.l && sy < 56 + SAFE.t) {
    Snd.setOn(!Snd.on);
    return;
  }
  if (state === 'play' && sy < SAFE.t + 50 && sx > SAFE.l + 55 && sx < SAFE.l + 99) return pauseGame();
  if (pageDown(sx, sy, id)) return;
  if (G.lock) return;
  const [wx, wy] = toWorld(sx, sy);
  // the ground walks her. a touch up in the air walks her too, or pokes whoever you tapped
  const a = personAt(wx, wy),
    air = wy < -20;
  if (a && !air) {
    poke(a);
    return;
  }
  G.ptr = { id, sx, sy, x0: sx, y0: sy, mode: air && a ? 'air' : 'walk', who: a, t0: RT, moved: 0 };
  if (G.ptr.mode === 'walk') {
    G.night.aim = null;
    G.target = wx;
  }
}
function move(sx, sy, id) {
  if (G.pen) return penMove(sx, sy, id);
  if (G.margin && !G.paused && !book.open) return marginMove(sx, sy, id);
  if (G.night.water && !G.paused && !book.open) return waterMove(sx, sy, id);
  if (book.open) return bookMove(sx, sy, id);
  const p = G && G.ptr;
  if (!p || p.id !== id) return;
  const d = Math.hypot(sx - p.sx, sy - p.sy);
  p.moved += d;
  if (p.mode === 'walk' && !G.lock) G.target = toWorld(sx, sy)[0];
  p.sx = sx;
  p.sy = sy;
}
function up(id) {
  if (G.pen) return penUp(id);
  if (G.margin && !book.open) return marginUp(id);
  if (G.night.water && !book.open) {
    G.night.water.pointer = null;
    return;
  }
  if (book.open) return bookUp(id);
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
cvs.addEventListener('pointercancel', e => {
  if (G.pen?.id === e.pointerId) cancelPen();
  else if (book.open) bookUp(e.pointerId);
  else if (G.margin) G.margin.drag = null;
  else if (G.ptr?.id === e.pointerId) {
    G.ptr = null;
    if (!G.lock) G.target = null;
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'play' && !book.open && !MANUAL) pauseGame();
});
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('blur', () => {
  if (G) cancelPen();
  if (book.drag) bookUp(book.drag.id);
  if (G?.margin) G.margin.drag = null;
  for (const key in KEYS) KEYS[key] = false;
  if (G && !G.lock) {
    G.ptr = null;
    G.target = null;
  }
});
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.paused) {
    if (['Escape', 'KeyP', 'Enter', 'Space'].includes(e.code)) resumeGame();
    else if (e.code === 'KeyH') backToCover();
    else if (e.code === 'Digit2' && !G.night.active) skipOpening();
    e.preventDefault();
    return;
  }
  if (state === 'play' && !book.open && (e.code === 'KeyP' || e.code === 'Escape')) {
    pauseGame();
    return;
  }
  if (!book.open) Snd.wake();
  if (pageKey(e.code)) {
    e.preventDefault();
    return;
  }
  if (/Arrow|Key[AD]/.test(e.code) && !G.lock) G.night.cruise = false;
  KEYS[e.code] = true;

  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => {
  KEYS[e.code] = false;
  if (G && !G.lock && !G.night.aim && /Arrow|Key[AD]/.test(e.code)) G.target = null;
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
      sp = far > 70 ? Math.max(125, vs + 20) : far > 20 ? Math.max(80, vs + 20) : Math.max(60, vs);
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
    const h = s.at ? proj(s.at[0], s.at[1], s.at[2]) : headAt(s.a);
    a.gaze = { x: h.x, y: h.y, auto: true };
  } else a.gaze = a === G.cleo ? null : { x: G.cleo.x, y: -80, auto: true };
}
function update(dt) {
  const v = G.cleo,
    j = G.jess,
    d = G.dad;
  if (G.drawCleo) v.p = clamp((RT - G.drawCleo) / 2.2, 0, 1);
  // keys walk her too
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0);
  if (!kd && G.night.cruise && !G.lock && !G.night.aim && !G.night.earbuds && !G.ptr) G.target = v.x + 90;
  if (kd && !G.lock && !G.night.aim) G.target = v.x + kd * 80;
  // a finger held on the ground: she keeps walking toward it for as long as it's there. the page scrolls under it, so it's asked again every frame
  // (not while the scale is easing: then the spot under the finger would slide, so she keeps the one she had)
  if (!G.night.aim && G.ptr && G.ptr.mode === 'walk' && !G.lock && RT - G.zt.t0 >= G.zt.dur) G.target = toWorld(G.ptr.sx, G.ptr.sy)[0];
  // cleo, at an easy pace
  let moving = false;
  if (G.target != null) {
    const start = G.night.active ? 1830 : G.stopX === X.plant ? X.story : -170;
    let tx = clamp(G.target, start, X.edge - 70);
    const blocked = G.stopX != null && tx > G.stopX;
    if (blocked) tx = Math.max(v.x, G.stopX);
    const dx = tx - v.x;
    if (Math.abs(dx) > 2.5) {
      const sp = !G.lock && (KEYS.ShiftLeft || KEYS.ShiftRight) ? 107 : !G.lock && G.night.active ? 75 : Math.abs(G.target - v.x) > 190 ? 82 : 66;
      v.vx = Math.sign(dx) * sp;
      v.x += v.vx * dt;
      v.f = Math.sign(dx);
      moving = true;
    } else if (!blocked && !G.ptr && !kd) G.target = null;
  }
  if (moving && !v.moving) kick(v, -0.05);
  v.moving = moving;
  if (!moving) v.vx = 0;
  if (moving) {
    const st = Math.floor(v.ph / Math.PI);
    if (st !== v.st) {
      v.st = st;
      if (Snd.a && Snd.on) Snd.noise(0.05, 0.028, 240 + Math.random() * 80, 1.4);
    }
  }
  stepNight(dt);
  if (j.follow) follow(j, j.gap || 40, dt);
  for (const a of [v, j, d]) {
    if (!a.born && !a.inside) continue;
    a.pj = proj(a.x, a.y, a.inside ? Z.house : a.z);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    autoGaze(a);
    if (a.gaze && a.gaze.sx != null) {
      const w = toWorld(a.gaze.sx, a.gaze.sy);
      a.gaze.x = w[0];
      a.gaze.y = w[1];
    }
    stepActor(a, dt);
  }
  stepTriggers();
  stepStory();
  stepTweens();
  stepStreet(dt);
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
}
// the camera. one steady scale for the whole evening (DZ): it only pans, gently, with her, a little ahead of where she's walking.
// the scale changes only where you'd miss something otherwise (jess's window, on a phone) or where the move is the joke (her big moment).
// every scale change goes through the same slow ease (ZOOM_T), and none starts while your finger is walking her
const DZ = () => 1,
  ZOOM_T = 2.4;
// G.view: null (follow her), { at } (hold this x, default scale), or { x0, x1, top, zin } (fit that much of the street, never closer than zin, default DZ)
function camZ() {
  const V = G.view;
  if (state === 'title') return Math.min(LAY.tall ? 1.09 : 1.055, (GY - H * 0.355) / (KB * 175));
  if (V?.close) return G.night.lookout ? 1 : Math.min(1.32, W / (KB * 211), GY / (KB * 222));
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
  const lw = LAY.tall ? (G.cleo.f > 0 ? 0.34 : 0.64) : G.cleo.f > 0 ? 0.4 : 0.52;
  G.lead = approach(G.lead, lw, dt * 0.35); // turning round, the camera takes its time to swap sides
  const k = G.view ? 6 : 22,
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
  Pen.base = c.getTransform();
  Pen.baseInv = Pen.base.inverse();
}
function screenT() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  Pen.k = DPR;
  Pen.fade = 1;
}
function render(forPrint = false) {
  const c = ctx;
  screenT();
  c.drawImage(paper, 0, 0, W, H);
  if (book.open) return renderBook();
  if (G.night.water && !G.paused) return renderWater(forPrint);
  if (G.paused) return drawPause();
  if (state === 'title') stepCover();
  const v = G.cleo,
    wa = G.worldAl;
  // evening: a warm low light from where the sun is going down, the rest of the sky going blue-grey
  Pen.glow(W * 0.5, GY - 30 * K, Math.max(W * 0.8, 420 * K), 200 * K, 0.09 * wa, '214,214,240');
  Pen.boil = Math.floor(RT * 2.5);
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, GY * DPR);
  Pen.k = DPR * K;
  drawSky(wa);
  drawFar(wa * 0.95);
  townLight();
  {
    const ky = GY + proj(0, 0, Z.kerb).y * K;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.fillStyle = `rgba(7,12,31,${0.45 * wa})`;
    c.fillRect(0, ky, W, H - ky);
  } // the road, darker
  worldT();
  // back to front: things lying on the ground first, then everything else by how far back it stands, people included
  const L = [];
  for (const it of ITEMS) {
    if (it.r <= 0) continue;
    const fade = (it.z > 40 || it.flat) && it.x1 < 5300 ? ease(clamp((G.cleo.x - 5200) / 305, 0, 1)) : 0;
    if (fade === 1) continue;
    {
      const sp = it.flat ? flatSpan(it) : itemSpan(it);
      if (sp[1] < G.cam - 60 || sp[0] > G.cam + G.viewW + 60) continue;
    }
    L.push({ z: it.flat ? 1e4 : it.z, it, fade });
  } // ground too: a yard way off to the side isn't drawn
  for (const a of [G.dad, G.cleo, G.jess]) {
    if (!a.born || a.inside) continue;
    const x = proj(a.x, a.y, a.z).x;
    if (x < G.cam - 78 || x > G.cam + G.viewW + 78) continue;
    L.push({ z: a.z + 0.01, a });
  }
  if (G.car) L.push({ z: G.car.z, car: G.car });
  for (const l of G.leaves) if (RT >= l.t0) L.push({ z: l.mode === 'hat' ? -1 : l.z, leaf: l });
  if (G.S.rain > 0) L.push({ z: 5000, fn: wetGround }, { z: 300, fn: rainFar }, { z: 70, fn: rainMid }); // rain: the wet ground, and drops behind people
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
      e.it.draw(e.it.r * (1 - e.fade));
      continue;
    }
    if (e.car) {
      planeT(e.car.z);
      drawCar(e.car);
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
    if (a === v) {
      worldT();
      drawPebble();
      Pen.glow(v.x, 3, 74, 10, 0.12 * v.p);
      const lw = lampNear(v.x);
      if (lw > 0) {
        Pen.glow(v.x, -50, 60, 84, 0.2 * lw, COL.warm);
        Pen.glow(v.x, 3, 80, 12, 0.2 * lw, COL.warm);
      }
    } // a soft pool of light where she stands. under a street lamp, a warm one
    drawActor(a);
    if (a !== G.dad && !a.paper && a.p >= 1) wearInk(a);
    if (a === G.cleo && G.scribbled) drawObjection();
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
  drawPlaythings();
  drawCord();
  if (G.fly) drawFly(G.fly);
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
  // the edges of the page fall into the evening
  screenT();
  {
    const g = c.createRadialGradient(W * 0.5, GY - 80 * K, Math.min(W, H) * 0.3, W * 0.5, GY - 80 * K, Math.hypot(W, H) * 0.7);
    g.addColorStop(0, 'rgba(9,12,31,0)');
    g.addColorStop(1, `rgba(9,12,31,${0.55 * wa})`);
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
  if (state === 'title') {
    renderTitle();
    drawSkyInk();
    drawLivePen();
    return;
  }
  if (G.flash != null && RT - G.flash < 0.41) {
    ctx.fillStyle = 'rgba(255,246,214,' + 0.74 * (1 - (RT - G.flash) / 0.41) ** 2 + ')';
    ctx.fillRect(0, 0, W, H);
  }
  if (G.night.lookout) drawParade();
  drawSkyInk();
  drawFx();
  if (forPrint) return;
  if (G.snapAt && RT - G.snapAt > 1.25) G.snapAt = null;
  if (G.snapAt && RT >= G.snapAt && !G.pen) {
    G.snapAt = null;
    snap(true);
    G.flash = RT;
    Snd.sfx('shutter');
  }
  drawSaid();
  drawDiary();
  if (!G.margin && !G.cue && !G.curfew && !G.night.earbuds && !nearWater() && !G.night.lookout) drawHint();
  drawPageControls();
  drawLivePen();
  cameraTab();
  pauseMark();
}
function drawDiary() {
  const c = ctx,
    L = LAY;
  Pen.boil = Math.floor(RT * 2.5);
  for (const r of D.rows) {
    const fade = r.fade == null ? 1 : 1 - clamp((RT - r.fade) / 0.3, 0, 1),
      n = ((RT - r.t0) / r.dur) * r.len,
      sz = (r.kind === 'pencil' ? L.sz * 0.84 : L.sz) * (r.big || 1),
      bx = r.blow && r.fade != null ? -Math.pow(RT - r.fade, 1.6) * 1400 : 0; // blown off the page
    let done = 0;
    r.lines.forEach((ln, i) => {
      const y = L.top + (r.y + i) * L.rowH * (r.big || 1) + sz * 0.8,
        nn = clamp(n - done, 0, 1e9);
      c.save();
      c.shadowColor = 'rgba(24,24,28,.95)';
      c.shadowBlur = 10;
      c.translate(L.m + bx, y);
      if (r.rot) c.rotate(r.rot);
      Hand.write(c, ln, 0, 0, sz, nn, { kind: r.kind, al: fade * (r.kind === 'pencil' ? 0.95 : 1) });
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
    sz = Math.round(LAY.sz * 0.88),
    lh = sz * 0.95,
    placed = [];
  Pen.boil = Math.floor(RT * 3);
  for (const s of G.said.slice().sort((a, b) => b.t0 - a.t0)) {
    const a = s.a,
      t = RT - s.t0,
      al = clamp(t / 0.15, 0, 1) * (1 - clamp((t - s.dur) / 0.4, 0, 1)),
      h = s.at ? proj(s.at[0], s.at[1], s.at[2]) : headAt(a),
      ax = h.x,
      ay = s.at ? h.y : h.y - 26,
      col = SAY_COL[a.id];
    const lines = Hand.wrap(c, s.text, sz, Math.min(268, W * 0.7));
    let w = 0;
    for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx = clamp(sx(ax), w / 2 + 14, W - w / 2 - 14);
    let y0 = sy(ay) - 16 - (lines.length - 1) * lh;
    for (const other of [G.cleo, G.jess, G.dad]) {
      if (other === a || !other.born || other.inside) continue;
      const head = headAt(other);
      if (Math.abs(sx(head.x) - cx) < w / 2 + 20 * K && Math.abs(sy(head.y) - y0) < 21 * K + lines.length * lh)
        y0 = Math.min(y0, sy(head.y) - 25 * K - lines.length * lh);
    }
    for (let n = 0; n < 6; n++) {
      const R = [cx - w / 2 - 6, y0 - sz, cx + w / 2 + 6, y0 + (lines.length - 1) * lh + 8],
        hit = placed.find(q => R[0] < q[2] && R[2] > q[0] && R[1] < q[3] && R[3] > q[1]);
      if (!hit) break;
      y0 -= R[3] - hit[1] + 2;
    }
    y0 = Math.max(y0, SAFE.t + sz + 38);
    placed.push([cx - w / 2 - 6, y0 - sz, cx + w / 2 + 6, y0 + (lines.length - 1) * lh + 8]);
    c.save();
    // A soft patch of board behind the handwriting keeps window light out of the letters.
    const mid = y0 + (lines.length - 1) * lh * 0.5 - sz * 0.25;
    c.save();
    c.translate(cx, mid);
    c.scale(w / 2 + 25, (lines.length * lh) / 2 + 13);
    const wash = c.createRadialGradient(0, 0, 0, 0, 0, 1.22);
    wash.addColorStop(0, '#17171dfa');
    wash.addColorStop(0.62, '#17171de8');
    wash.addColorStop(1, '#17171d00');
    c.globalAlpha = al;
    c.fillStyle = wash;
    c.fillRect(-1.22, -1.22, 2.44, 2.44);
    c.restore();
    c.shadowColor = '#0c0c12';
    c.shadowBlur = 5;
    lines.forEach((ln, i) => {
      for (let q = 0; q < 2; q++) Hand.write(c, ln, cx, y0 + i * lh, sz, null, { align: 'center', col, al });
    });
    c.restore();
    if (G.curfew?.speech === s) drawRule(lines.at(-1), cx, y0 + (lines.length - 1) * lh, sz);
    const ty = y0 + (lines.length - 1) * lh + 8;
    if (Math.abs(sx(ax) - cx) < w / 2 && sy(ay) - ty < 60) Pen.line([sx(ax), ty, sx(ax) + 1, ty + 9], { w: 2, col, seed: 9, j: 0.3, al });
  }
}
// noises: thud, thump, bang. written where they happen, and gone
function drawFx() {
  const c = ctx;
  Pen.boil = Math.floor(RT * 4);
  for (const f of G.fx) {
    const t = RT - f.t0,
      al = clamp(t / 0.06, 0, 1) * clamp((1.3 - t) / 0.5, 0, 1),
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
    al = clamp((RT - t0) / 0.8, 0, 1) * (h.gone ? 1 - (RT - h.gone) / 0.6 : 1) * (0.92 + 0.08 * Math.sin(RT * 2.4));
  const bottom = LAY.tall ? H - SAFE.b - 30 : Math.min(H - SAFE.b - 22, GY + 70 * KB);
  const y = bottom - (W < 560 ? 33 : 0);
  const sz = Math.min(LAY.sz * 0.8, ((W < 560 ? W - 25 : W - 216) / Math.max(1, Hand.width(ctx, h.text, 28))) * 28);
  Hand.write(ctx, h.text, W / 2, y, sz, null, {
    col: COL.chalk,
    align: 'center',
    al
  });
}
// ---------- go ----------
let last = 0;
const URLQ = new URLSearchParams(location.search),
  SPEED = clamp(+URLQ.get('speed') || 1, 1, 12),
  MANUAL = URLQ.has('manual'); // ?speed=4 plays fast; ?manual steps only when told (tests)
if (URLQ.has('look')) LOOK = +URLQ.get('look') || 0; // ?look=1 or ?look=2: the outline experiment (cast.js)
function frame(ts) {
  // Preserve elapsed time on slower devices, without destabilising the springs or jumps.
  FDT = last ? clamp((ts - last) / 1000, 0, 0.16) * SPEED : 1 / 60;
  last = ts;
  const ticks = Math.max(1, Math.ceil(FDT * 60)),
    dt = FDT / ticks;
  for (let i = 0; i < ticks; i++) {
    if (book.open) {
      stepBook(dt);
      continue;
    }
    if (G.paused || ((G.pen?.actor || G.pen?.rule) && G.pen.xy.length > 2)) break;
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
    if (book.open) {
      stepBook(1 / 60);
      continue;
    }
    if (G.paused || ((G.pen?.actor || G.pen?.rule) && G.pen.xy.length > 2)) break;
    RT += 1 / 60;
    if (state !== 'title') update(1 / 60);
  }
  FDT = Math.min(0.1, s);
  render();
};
addEventListener('resize', resize);
resize();
prepareCover();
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
