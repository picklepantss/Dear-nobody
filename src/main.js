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
  GY0 = 0,
  RT = 0,
  paper = null,
  state = 'title',
  LAY = {},
  SAFE = { t: 0, b: 0, l: 0, r: 0 };
let G = null;
const GLIT = [COL.chalk, COL.green, COL.chalk, COL.blue, COL.gold, COL.chalk, COL.dad];

const SAY_COL = { neighbour: LIT, cleo: COL.green, jess: COL.blue, dad: COL.dad, mum: LIT };

function newGame() {
  G = {
    cleo: mkActor('cleo', DOOR4, { z: Z.house + 26, y: -24, pose: 'pocket' }), // inside, for now: out of her front door in a moment
    jess: mkActor('jess', X.door, { pose: 'stand' }),
    S: { bedLit: 0 },
    dad: mkActor('dad', X.garage + 112, { f: 1, born: true, tool: true, z: Z.dad }),
    cam: 0,
    viewW: W / KB,
    zoom: 1,
    view: { at: X.start + 40 },
    said: [],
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
    wind: { x: 0 },
    starB: 0,
    zb: 1,
    zt: { from: 1, to: 1, t0: -9, dur: 2.4 },
    lead: 0.36,
    camV: 0,
    camUp: 0
  };
  walkReset();
  buildWorld();
  Q.length = 0;
  cur = null;
  SIDE.length = 0;
  voStopAll();
  act(G.dad, dadWork);
  run(opening);
  camNow();
}

// for testing: skipTo('walk') is the walk just given to you, outside her house. skipTo('arrive'): a few steps short of jess's drive
function skipTo(w) {
  if (w !== 'walk' && w !== 'arrive') return;
  newGame();
  Q.length = 0;
  cur = null;
  G.worldOn = true;
  G.worldAl = 1;
  for (const it of ITEMS) it.r = 1;
  const v = G.cleo;
  Object.assign(v, { born: true, x: w === 'walk' ? DOOR4 + 6 : ARRIVE - 70, y: 0, z: 6, f: 1 });
  G.view = null;
  if (w === 'arrive') {
    G.walk.car = true;
    G.lamp.t = RT - 5;
  }
  run(walkBeat);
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
  GY0 = GY = Math.round(H * (tall ? 0.76 : 0.78));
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

// ---------- input: a tap (or a click) walks cleo there, or to a thing and does its bit. keys walk her too ----------
const toWorld = (sx, sy) => [G.cam + sx / K, (sy - GY) / K];
// a finger held on the street: she keeps walking to wherever it is (the picture moves on under it)
let PRESS = null;
function pressWalk() {
  if (!PRESS || !G.walk.on || G.lock) return;
  const [wx, wy] = toWorld(PRESS[0], PRESS[1]),
    [gx, gz] = groundAt(wx, wy);
  walkGo(gx, gz);
}
function down(sx, sy) {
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
  if (G.wipe && G.wipe.stay) {
    if (RT - G.wipe.t0 > 3) newGame();
    return;
  }
  if (G.prompt) { G.prompt.hit = true; return; }
  // a thing walks her there and does it; anywhere else, she walks there
  if (!G.walk.on || G.lock) return;
  const t = thingAt(sx, sy);
  if (t) walkThing(t);
  else {
    PRESS = [sx, sy];
    pressWalk();
  }
}
cvs.addEventListener('pointerdown', e => {
  e.preventDefault();
  down(e.clientX, e.clientY);
});
cvs.addEventListener('pointermove', e => {
  if (PRESS) PRESS = [e.clientX, e.clientY];
});
for (const ev of ['pointerup', 'pointercancel', 'pointerleave'])
  cvs.addEventListener(ev, () => {
    PRESS = null;
  });
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('keydown', e => {
  if (e.repeat) return;
  KEYS[e.code] = true;
  Snd.wake();
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (state !== 'play' || G.wipe?.stay) down(W / 2, H / 2);
    else if (G.prompt) G.prompt.hit = true;
    else if (G.walk.on && !G.lock) walkAct();
  }
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => {
  KEYS[e.code] = false;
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
    d = G.dad;
  // the keys walk her: along the street, and up and down in depth (further back she is smaller and higher)
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0),
    kz = (KEYS.ArrowUp || KEYS.KeyW ? 1 : 0) - (KEYS.ArrowDown || KEYS.KeyS ? 1 : 0);
  if (G.walk.on) {
    pressWalk();
    const moved = walkMove(dt, kd, kz);
    // the walk is yours, or a bit walks her
    if (!G.lock) {
      if (!moved) v.vx = 0;
      if (moved && !v.moving) kick(v, -0.05);
      v.moving = moved;
    }
  }
  if (v.moving) {
    const st = Math.floor(v.ph / Math.PI);
    if (st !== v.st) {
      v.st = st;
      if (Snd.a && Snd.on) Snd.noise(0.05, 0.028, 240 + Math.random() * 80, 1.4);
      if (RT < G.walk.bouncy && !v.hop) jump(v, 55); // pleased with herself: a spring in every step
    }
  }
  stepThings(dt);
  for (const a of [v, j, d]) {
    if (!a.born && !a.inside) continue;
    a.pj = proj(a.x, a.y, a.z);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    autoGaze(a);
    if (a.gaze && a.gaze.sx != null) {
      const w = toWorld(a.gaze.sx, a.gaze.sy);
      a.gaze.x = w[0];
      a.gaze.y = w[1];
    }
    stepActor(a, dt);
  }
  stepStory();
  stepTweens();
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
}
// the camera. one steady scale for the whole evening (DZ): it only pans, gently, with her, a little ahead of where she's walking.
// the scale changes only where you'd miss something otherwise (jess's window, on a phone) or where the move is the joke (her big moment).
// every scale change goes through the same slow ease (ZOOM_T), and none starts while your finger is walking her
// on a tall phone, a little closer, so she isn't a speck: about a quarter of the screen tall, with the sky still over the roofs
const DZ = () => (LAY.tall ? clamp((0.23 * H) / (100 * KB), 1, 1.45) : 1),
  ZOOM_T = 2.4;
// G.view: null (follow her), { at, zin } (hold this x, default scale or zin), or { x0, x1, top, zin } (fit that much of the street, never closer than zin, default DZ)
function camZ() {
  const V = G.view;
  if (!V) return DZ();
  if (V.at != null) return Math.max(DZ(), V.zin || 0); // held on a spot, maybe a little closer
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
    want = camZ();
  if (Math.abs(want - Zt.to) > 0.002) {
    if (RT - Zt.t0 >= Zt.dur || Math.abs(want - Zt.to) > 0.05) {
      Zt.from = G.zb;
      Zt.t0 = RT;
      Zt.dur = ZOOM_T;
    }
    Zt.to = want;
  } // a new target starts a fresh ease from where it is; a view that drifts just carries the ease along
  G.zb = lerp(Zt.from, Zt.to, ease(clamp((RT - Zt.t0) / Zt.dur, 0, 1)));
  G.zoom = G.zb;
  K = KB * G.zoom;
  G.viewW = W / K;
  const lw = LAY.tall ? (G.cleo.f > 0 ? 0.36 : 0.56) : G.cleo.f > 0 ? 0.4 : 0.52;
  G.lead = approach(G.lead, lw, dt * 0.35); // turning round, the camera takes its time to swap sides
  // a soft spring that knows where the target is going: walking, she keeps her room ahead instead of the camera trailing her
  const T = camX(G.zoom),
    jumpT = G.camT == null || Math.abs(T - G.camT) > 30 * dt * 60,
    tv = jumpT || !dt ? 0 : (T - G.camT) / dt;
  G.camT = T;
  G.camTv = lerp(G.camTv || 0, tv, 1 - Math.exp(-dt * 5));
  const k = 5,
    cv = G.camV || 0,
    a = k * (T - G.cam) - 2 * Math.sqrt(k) * (cv - G.camTv);
  G.camV = cv + a * dt;
  G.cam += G.camV * dt; // a soft spring: it starts gently and settles without a bump
  // looking up (G.up, units): the street slides down the screen, more sky. slow in, slow out
  G.camUp = approach(G.camUp, G.up || 0, dt * Math.max(8, Math.abs((G.up || 0) - G.camUp) * 1.4));
  GY = GY0 + Math.round(G.camUp * K);
}
function camNow() {
  const z = camZ();
  G.zb = z;
  G.zt = { from: z, to: z, t0: -9, dur: ZOOM_T };
  G.zoom = z;
  K = KB * G.zoom;
  G.viewW = W / K;
  G.lead = LAY.tall ? 0.36 : 0.4;
  G.cam = camX(G.zoom);
  G.camV = 0;
  G.camT = null;
  G.camTv = 0;
  G.camUp = G.up || 0;
  GY = GY0 + Math.round(G.camUp * K);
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
  for (const a of [G.dad, G.cleo, G.jess]) if (a.born) L.push({ z: (a.zs == null ? a.z : a.zs) + 0.01, a });
  L.sort((p, q) => q.z - p.z);
  Pen.boil = Math.floor(RT * 2.5);
  for (const e of L) {
    if (e.it) {
      if (e.it.flat) worldT();
      else planeT(e.it.z);
      e.it.draw(e.it.r);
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
      planeT(a.z);
    } // a soft pool of light where she stands. under a street lamp, a warm one
    if (a.clip) {
      // still inside: only what the doorway shows
      const q = a.clip;
      c.save();
      planeT(q[4]);
      c.beginPath();
      c.rect(q[0], q[1], q[2], q[3]);
      c.clip();
      planeT(a.z);
      drawActor(a);
      c.restore();
    } else drawActor(a);
    Pen.boil = Math.floor(RT * 2.5);
  }
  worldT();
  if (G.S.lost) {
    c.save();
    planeT(212);
    c.translate(1628, -29);
    c.scale(SHOE, SHOE);
    sneaker(G.jess, "lost", 1, 841);
    c.restore();
  }
  if (G.S.receipt) {
    c.save();
    planeT(G.jess.z);
    c.translate(G.jess.x + 25, -33);
    c.rotate(-0.2);
    Pen.shape([-5,-9,5,-9,5,9,-5,9], { fill: COL.chalk, seed: 771, w: 1 });
    c.restore();
  }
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
  // the edges of the page fall into the evening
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
  drawMarks();
  drawHint();
  drawDare();
  drawNarr();
  drawWipe();
  c.globalAlpha = 0.5;
  Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' });
  c.globalAlpha = 1;
}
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
// a chalk mark by everything that has something new to do: a little asterisk, three strokes, wobbling. it fades once that's done.
// near cleo (Enter would do it), it's a touch bigger
function chalkMark(x, y, al, big, sd) {
  const r = 8 * (big ? 1.25 : 1),
    rot = Math.sin(RT * 1.7 + sd) * 0.25 + sd;
  for (let i = 0; i < 3; i++) {
    const a = rot + (i * Math.PI) / 3,
      dx = Math.cos(a) * r,
      dy = Math.sin(a) * r;
    Pen.line([x - dx, y - dy, x + dx * 0.1 + 0.6, y + dy * 0.1, x + dx, y + dy], { w: 2.2, col: COL.gold, seed: 8800 + sd * 7 + i, j: 0.7, al });
  }
}
function drawMarks() {
  const c = ctx;
  Pen.boil = Math.floor(RT * 3);
  c.save();
  c.shadowColor = 'rgba(20,20,24,1)';
  c.shadowBlur = 6;
  if (G.walk.on) {
    const v = G.cleo,
      M = (G.marks = G.marks || {});
    WT.forEach((t, i) => {
      const want = wLive(t) && !(G.wipe && G.wipe.stay) ? (G.lock ? 0.35 : 1) : 0;
      M[t.id] = approach(M[t.id] == null ? 0 : M[t.id], want, FDT * 1.6);
      if (M[t.id] < 0.01) return;
      const m = t.mark(),
        q = proj(m[0], m[1], m[2]),
        px = sx(q.x),
        py = sy(q.y);
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) return;
      const near = !G.lock && !TOUCH && Math.abs(t.spot()[0] - v.x) < 130;
      chalkMark(px, py, M[t.id] * (0.75 + 0.25 * Math.sin(RT * 2.2 + i)), near, i + 1);
    });
  }
  c.restore();
}
// the three lines at the start, written onto the board one under another, then rubbed away
function drawNarr() {
  const N = G.narr;
  if (!N) return;
  const c = ctx,
    sz = Math.round(LAY.sz * 1.15),
    rh = Math.round(sz * 1.5),
    y0 = H * 0.42 - rh,
    out = N.out ? clamp((RT - N.out) / 1, 0, 1) : 0;
  Pen.boil = Math.floor(RT * 3);
  N.lines.forEach((ln, i) => {
    if (N.at[i] == null) return;
    const n = (RT - N.at[i]) * NARR_RATE;
    Hand.write(c, ln, W / 2, y0 + i * rh, sz, Math.floor(n) + 1, { align: 'center', al: 1 - out });
  });
}
// the chalk wipe at the end: the board comes across with a ragged edge, then the words (w.stay: it stays)
function drawWipe() {
  const w = G.wipe;
  if (!w) return;
  const c = ctx,
    t = RT - w.t0,
    inK = clamp(t / (w.dur || 0.4), 0, 1),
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
  const tw = t - (w.dur || 0.4) - 0.05;
  if (inK >= 1 && tw > 0) Hand.write(c, w.text, W / 2, H * 0.44, LAY.sz, clamp(tw * (w.stay ? 14 : 26), 0, 99), { align: 'center', kind: 'pencil' });
  if (w.stay && t > 3) Hand.write(c, TOUCH ? 'tap to play again' : 'click or enter to play again', W / 2, H * 0.54, 21, null, { align: 'center', col: COL.gold });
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

// ---------- go ----------
let last = 0;
const URLQ = new URLSearchParams(location.search),
  TOUCH = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0, // a finger, not a mouse: the hints say tap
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


function drawDare() {
  const p = G.prompt;
  if (!p) return;
  const c = ctx;
  c.save();
  if (G.S.showList) {
    c.save();
    c.translate(W / 2, SAFE.t + Math.min(132, H * 0.28));
    c.rotate(-0.05);
    const scale = Math.min(1, H / 440, W / 280);
    c.scale(scale, scale);
    Pen.shape([-111,-83,110,-85,108,81,-110,84], { fill: '#e2d9be', w: 2, seed: 819 });
    ['tonight', '1. knock & run', '2. phone box', '3. corner shop', '4. pool'].forEach((line, i) =>
      Hand.write(c, line, -87, -50 + 28 * i, 23, null, { col: '#253958' }));
    c.restore();
  }
  const y = H - SAFE.b - 44;
  const text = (TOUCH ? 'tap' : 'enter') + '  ·  ' + p.label;
  const r = Math.min(W / 2 - 12, Hand.width(c, text, 23) / 2 + 24);
  c.translate(W / 2, y);
  Pen.shape([-r,-24,r,-24,r,23,-r,23], { fill: COL.paper, col: COL.gold, seed: 784, w: 1.8 });
  Hand.write(c, text, 0, 7, 23, null, { align: 'center', col: COL.gold });
  if (p.duration) {
    const left = clamp(1 - (RT - p.start) / p.duration, 0, 1);
    Pen.line([-r, 24, -r + 2*r*left, 24], { col: COL.gold, w: 4, seed: 793 });
  }
  c.restore();
}
