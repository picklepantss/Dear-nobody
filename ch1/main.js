'use strict';
// the frame loop, the camera, your finger, the breath, and putting it all on the page.
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d'); Pen.c = ctx;
let W = 0, H = 0, DPR = 1, K = 1, GY = 0, RT = 0, paper = null, state = 'title', LAY = {}, SAFE = { t: 0, b: 0, l: 0, r: 0 };
let G = null;
const GLIT = [COL.chalk, C.vi, COL.chalk, COL.blue, COL.gold, COL.chalk, C.tater];
const Q = new URLSearchParams(location.search);

// ---------- the game state ----------
function mkCast() {
  const a = (id, x, o) => Object.assign(mkActor(id, x), { kind: id, on: false, born: true, p: 1 }, o || {});
  return {
    vi: a('vi', 0, { on: true }), tater: a('tater', X.taterDoor), june: a('june', X.tower), mooney: a('mooney', X.car), mum: a('mum', -120, { pose: 'mug', f: 1 }),
    haddock: a('haddock', X.shop + 150, { pose: 'scoop', f: -1 }), ollie: a('ollie', X.rack + 30, { pose: 'crouch', f: -1 }), mayor: a('mayor', -60)
  };
}
function townie(id, x, look, o) { const a = Object.assign(mkActor(id, x, o), { id, kind: null, look, on: true, born: true, p: 1 }); G.town.push(a); return a; }
function newState() {
  G = Object.assign(mkCast(), {
    place: 'town', tod: 'morning', cam: -200, zoom: 1, zoomT: 1, viewW: W / K, camLock: null, camLead: null, shake: 0,
    S: { closed: 0, door: 0, taterWin: 1, taterBust: 0, music: 0 }, flags: {}, notes: [], sketches: [], seen: {}, violet: 1,
    town: [], said: [], caps: [], choice: null, hint: null, objective: '', card: null, fade: 1, fadeT: 0, fadeSp: 1.2,
    lock: true, target: null, stopX: null, ptr: null, sparks: [], circles: [], ripples: [], fish: [], props: [],
    power: false, holding: false, holdK: 0, breath: 1, holdStart: 0, tt: 0, scene: null, holdPtr: null, lastScrub: 0, gaspT: -9, flick: -9, heldTotal: 0, chime: 0,
    car: null, book: false, spots: [], triggers: []
  });
  G.crit = mkCritters(); buildWorld();
}
const ALL = () => [G.mayor, ...G.town, G.mum, G.haddock, G.ollie, G.june, G.mooney, G.tater, G.vi];

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0 };
  const tall = H > W * 1.15; K = clamp(Math.min(W / 260, H / 450), .7, 2.4); GY = Math.round(H * (tall ? .56 : .72));
  const sz = clamp(Math.round(Math.min(W * .072, H * .046)), 20, 34), m = Math.max(20, Math.round(W * (tall ? .065 : .07))) + SAFE.l;
  LAY = { tall, sz, m, textW: Math.min(W - m * 2, 640), capTop: tall ? GY + Math.round(46 * K) : SAFE.t + Math.max(64, Math.round(H * .1)), rowH: Math.round(sz * 1.12) };
  LAY.heart = { x: W - SAFE.r - (tall ? 58 : 76), y: H - SAFE.b - (tall ? 70 : 76), r: tall ? 34 : 38 };
  LAY.book = { x: W - SAFE.r - 38, y: SAFE.t + 36, r: 22 };
  LAY.snd = { x: W - SAFE.r - 86, y: SAFE.t + 36, r: 18 };
  LAY.choiceY = tall ? GY + Math.round(40 * K) : GY + Math.round(30 * K);
  paper = makePaper(W, H, DPR); Hand.wc.clear(); if (G) G.viewW = W / (K * G.zoom);
}
const KE = () => K * G.zoom;

// ---------- story machinery: one beat at a time, each beat a generator that yields waits ----------
let BEAT = null, WAIT = null; const BEATQ = [];
function run(gen) { BEATQ.push(gen); }
function stepStory() {
  if (!BEAT) { const g = BEATQ.shift(); if (!g) return; BEAT = g; WAIT = null; resume(undefined); return; }
  if (WAIT && WAIT.done()) { const v = WAIT.val ? WAIT.val() : undefined; WAIT = null; resume(v); }
}
function resume(v) {
  let r; try { r = BEAT.next(v); } catch (e) { console.error(e); BEAT = null; return; }
  if (r.done) { BEAT = null; return; }
  WAIT = r.value || { done: () => true };
}
const busy = () => !!BEAT || BEATQ.length > 0;
const secs = n => { const t = RT + n; return { done: () => RT >= t }; };
const until = fn => ({ done: fn });
const writeDur = s => s.length / 26;
// someone says something out loud: chalk words over their head, in their colour
function say(a, text, o) {
  o = o || {}; const b = { a, text, t0: RT, wd: writeDur(text), hold: o.hold != null ? o.hold : 1.15 + text.length * .045, small: o.small, at: o.at, col: o.col, ghost: o.ghost };
  b.end = () => b.t0 + b.wd + b.hold; G.said = G.said.filter(s => s.a !== a); G.said.push(b);
  if (a && a.talkT != null) { a.talkT = RT; a.talkDur = b.wd + .3; }
  return { done: () => RT >= b.end() || b.cut, line: b };
}
function bark(a, text, o) { say(a, text, Object.assign({ hold: 1.4 + text.length * .04 }, o)); }
// vi thinks: pencil, under the street on a phone
function think(text, o) {
  o = o || {}; const c = { text, t0: RT, wd: writeDur(text) * (o.slow || 1), hold: o.hold != null ? o.hold : 1.1 + text.length * .05, kind: o.kind || 'pencil' };
  c.end = () => c.t0 + c.wd + c.hold; G.caps.push(c); if (G.caps.length > 3) G.caps.shift().gone = RT;
  return { done: () => RT >= c.end() || c.cut, line: c };
}
// the same, but nobody waits for it. muses queue up so they never pile on top of each other
function muse(text, o) { G.museQ = G.museQ || []; if (G.museQ.length > 2) G.museQ.shift(); G.museQ.push([text, o]); }
function stepMuse() { if (!G.museQ || !G.museQ.length || RT < (G.museUntil || 0) || (WAIT && WAIT.line && G.caps.length && !G.caps[G.caps.length - 1].muse && RT < G.caps[G.caps.length - 1].end())) return; const [text, o] = G.museQ.shift(); const w = think(text, o); w.line.muse = 1; G.museUntil = RT + w.line.wd + 1 + text.length * .035; }
function choose(opts) { G.choice = { opts, t0: RT, pick: null }; Snd.sfx('tick'); return { done: () => G.choice && G.choice.pick != null && RT - G.choice.picked > .35, val: () => { const k = G.choice.pick; G.choice = null; return k; } }; }
function walkTo(a, x, sp) { a.tx = x; a.sp = sp || (a === G.vi ? 66 : 60); return { done: () => a.tx == null }; }
function hint(text, done) { G.hint = { text, done, t0: RT }; }
function objective(text) { if (G.objective !== text) { G.objective = text; G.objT = RT; if (text) Snd.sfx('tick'); } }
function card(text, sub, dur) { G.card = { text, sub, t0: RT, dur: dur || 3 }; return secs(dur || 3); }
function fadeTo(a, sp) { G.fadeT = a; G.fadeSp = sp || 1.2; return { done: () => Math.abs(G.fade - a) < .01 }; }
function lock() { G.lock = true; G.target = null; }
function unlock() { G.lock = false; }
function note(id, text, col) { if (G.notes.find(n => n.id === id)) return false; G.notes.push({ id, text, col: col || COL.chalk, t: RT }); G.bookNew = RT; return true; }
const has = id => !!G.notes.find(n => n.id === id);
const clueCount = () => ['bike', 'cones', 'bracelet'].filter(has).length;

// ---------- the breath ----------
const BREATH_SECS = 7.5;
function sceneHere() {
  if (!G.power) return null;   let best = null, bd = 1e9; for (const id in TRACES) { const s = TRACES[id]; if (s.place !== G.place || (s.when && !s.when())) continue; const vx = G.vi.x, out = vx < s.x0 ? s.x0 - vx : vx > s.x1 ? vx - s.x1 : 0, d = out * 3 + Math.abs(vx - s.cx); if (out < 120 && d < bd) { bd = d; best = s; } }
  return best;
}
function startHold(pid, sx) {
  if (!G.power || G.holding || RT - G.gaspT < .9 || G.book) return;
  G.holding = true; G.holdPtr = pid; G.holdStart = RT; G.breath = Math.max(G.breath, .25); G.scrubX = sx; G.scrubbed = 0;
  const s = sceneHere(); if (s !== G.scene) { G.scene = s; if (s) G.tt = s.t0; } else if (s && G.tt >= s.t1 - .01) G.tt = s.t0;
  G.ripples.push({ t: RT, x: G.vi.x, y: -50, out: false }); Snd.sfx('inhale'); SFX.glassOn && Snd.a && Snd.on && SFX.glassOn(); Score.under(true);
  G.vi.prevPose = G.vi.pose; G.vi.pose = 'hold'; G.vi.face = 'puff'; G.target = null; G.beatK = 0;
  if (G.onHold) G.onHold();
}
function endHold() {
  if (!G.holding) return; G.holding = false; G.holdPtr = null; const held = RT - G.holdStart; G.heldTotal += held; G.violet = Math.max(.18, G.violet - held * .0055);
  G.gaspT = RT; G.ripples.push({ t: RT, x: G.vi.x, y: -50, out: true }); Snd.sfx('gasp'); SFX.glassOff(); Score.under(false);
  G.vi.pose = 'gasp'; G.vi.face = 'gasp'; G.vi.shake = 0; G.lastRelease = { t: RT, scene: G.scene, held, found: G.foundThis || [] }; G.foundThis = [];
  if (G.onRelease) G.onRelease(G.lastRelease);
}
function stepHold(dt) {
  G.holdK = approach(G.holdK, G.holding ? 1 : 0, dt * (G.holding ? 2.6 : 2.2));
  const v = G.vi;
  if (!G.holding) { if (RT - G.gaspT > .9 && v.pose === 'gasp') { v.pose = v.prevPose === 'hold' ? null : v.prevPose || null; v.face = 'flat'; } G.breath = Math.min(1, G.breath + dt * .5); return; }
  G.breath -= dt / BREATH_SECS; v.shake = G.breath < .3 ? (.3 - G.breath) * 6 : 0;
  // heartbeat, faster as the breath runs out
  G.beatK += dt * (1.1 + (1 - G.breath) * 1.6); if (G.beatK > 1) { G.beatK -= 1; Snd.sfx('beat', .6 + (1 - G.breath) * .6); G.thump = RT; }
  const s = G.scene; if (s) {
    const prev = G.tt; if (!G.scrubbing) G.tt = Math.min(s.t1, G.tt + dt * s.rate);
    checkMoments(s, Math.min(prev, G.tt), Math.max(prev, G.tt));
  }
  if (G.breath <= 0) endHold();
}
function checkMoments(s, a, b) {
  for (const m of s.moments) {
    if (G.seen[m.id] || (m.req && !m.req.every(r => G.seen[r]))) continue;
    if (m.t >= a - m.win && m.t <= b + m.win) {
      const gp = ghostPos(s, m.who, m.t); if (!gp) continue;
      G.seen[m.id] = RT; (G.foundThis = G.foundThis || []).push(m.id);
      G.circles.push({ x: gp.x, y: gp.y, r: gp.r, t: RT, label: m.label, col: gp.col });
      if (m.note) note(m.note, m.noteText || m.label, gp.col);
      Snd.sfx('found'); G.breath = Math.min(1, G.breath + .12);
    }
  }
}

// ---------- input ----------
const toWorld = (sx, sy) => [G.cam + sx / KE(), (sy - GY) / KE()];
const near = (sx, sy, o) => Math.hypot(sx - o.x, sy - o.y) < o.r + 12;
function spotAt(wx, wy) {
  let best = null, bd = 1e9;
  for (const s of G.spots) { if (s.when && !s.when()) continue; const P = spotPos(s); const d = Math.hypot((wx - P.x) / (s.rx || 30), (wy - P.y) / (s.ry || 50)); if (d < 1 && d < bd) { bd = d; best = s; } }
  return best;
}
function spotPos(s) { if (s.a) return { x: s.a.x, y: -topOf(s.a) * .55 }; return { x: s.x, y: s.y == null ? -50 : s.y }; }
function down(sx, sy, id) {
  Snd.wake(); Score.init();
  if (near(sx, sy, LAY.snd)) { Snd.setOn(!Snd.on); return; }
  if (state === 'title') { titleTap(sx, sy); return; }
  if (state === 'end') { if (RT - G.endShown > 3) { state = 'title'; titleShown = RT; } return; }
  if (G.book) { G.book = false; Snd.sfx('page'); return; }
  if (near(sx, sy, LAY.book) && G.notes.length + G.sketches.length > 0) { G.book = true; G.bookOpen = RT; G.bookNew = 0; Snd.sfx('page'); return; }
  if (G.power && near(sx, sy, { x: LAY.heart.x, y: LAY.heart.y, r: LAY.heart.r + 14 }) && !G.choice) { startHold(id, sx); return; }
  if (G.holding) return;
  // a choice
  if (G.choice && G.choice.pick == null) { const k = choiceAt(sx, sy); if (k != null) { G.choice.pick = k; G.choice.picked = RT; Snd.sfx('pick'); burst(sx, sy, 12); } return; }
  // a line someone is saying: tap to hurry it along
  if (WAIT && WAIT.line) { const L = WAIT.line; if (RT - L.t0 < L.wd) L.t0 = RT - L.wd; else if (RT - L.t0 > L.wd + .25) L.cut = true; return; }
  if (G.lock) return;
  const [wx, wy] = toWorld(sx, sy), sp = spotAt(wx, wy);
  if (sp) { useSpot(sp); burst(sx, sy, 6); return; }
  G.ptr = { id, sx, sy, t0: RT }; G.target = wx; G.tapMark = { x: wx, t: RT };
}
function move(sx, sy, id) {
  if (G && G.holding && id === G.holdPtr) {
    const s = G.scene, dx = sx - G.scrubX; G.scrubX = sx;
    if (s && Math.abs(dx) > .5) { const span = s.t1 - s.t0, prev = G.tt; G.tt = clamp(G.tt + dx / (W * .75) * span, s.t0, s.t1); G.scrubbing = true; G.scrubbed += Math.abs(dx); G.lastScrub = RT; checkMoments(s, Math.min(prev, G.tt), Math.max(prev, G.tt)); if (Math.random() < .3) Snd.sfx('scrub'); }
    return;
  }
  const p = G && G.ptr; if (!p || p.id !== id) return; p.sx = sx; p.sy = sy; if (!G.lock) G.target = toWorld(sx, sy)[0];
}
function up(id) { if (G && G.holding && id === G.holdPtr) { endHold(); return; } if (G) G.scrubbing = false; const p = G && G.ptr; if (!p || p.id !== id) return; G.ptr = null; }
cvs.addEventListener('pointerdown', e => { e.preventDefault(); cvs.setPointerCapture && cvs.setPointerCapture(e.pointerId); down(e.clientX, e.clientY, e.pointerId); });
cvs.addEventListener('pointermove', e => move(e.clientX, e.clientY, e.pointerId));
cvs.addEventListener('pointerup', e => { if (G) G.scrubbing = false; up(e.pointerId); }); cvs.addEventListener('pointercancel', e => up(e.pointerId));
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('keydown', e => {
  if (e.repeat) return; KEYS[e.code] = true; Snd.wake(); Score.init();
  if (state !== 'play') { if (e.code === 'Space' || e.code === 'Enter') down(W / 2, H * .5, -1); return; }
  if (e.code === 'KeyH' || e.code === 'ShiftLeft') { if (G.power) startHold(-2, W / 2); return; }
  if (G.holding && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) return;
  if (G.choice && G.choice.pick == null && /Digit[1-4]/.test(e.code)) { const k = +e.code.slice(5) - 1; if (k < G.choice.opts.length) { G.choice.pick = k; G.choice.picked = RT; Snd.sfx('pick'); } return; }
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (G.book) { G.book = false; return; } if (WAIT && WAIT.line) { down(W / 2, 10, -1); return; } const sp = nearestSpot(); if (sp && !G.lock) useSpot(sp); }
  if (e.code === 'KeyB') { G.book = !G.book; G.bookOpen = RT; }
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => { KEYS[e.code] = false; if (G && (e.code === 'KeyH' || e.code === 'ShiftLeft')) endHold(); if (G && /Arrow|Key[AD]/.test(e.code)) G.target = null; });
function nearestSpot() { let best = null, bd = 140; for (const s of G.spots) { if (s.when && !s.when()) continue; const d = Math.abs(spotPos(s).x - G.vi.x); if (d < bd) { bd = d; best = s; } } return best; }
function useSpot(s) {
  if (s.inline) { const v = G.vi, P = spotPos(s); lock(); v.tx = s.stand != null ? s.stand : v.x; v.sp = 66; G.pendingSpot = { s, P }; return; }
  if (busy()) return; lock(); const v = G.vi, P = spotPos(s), side = s.side != null ? s.side : (v.x < P.x ? -1 : 1), gx = s.stand != null ? s.stand : P.x + side * (s.gap || 34);
  run(function* () { if (Math.abs(v.x - gx) > 4) yield walkTo(v, gx); v.f = s.face != null ? s.face : (P.x >= v.x ? 1 : -1); if (s.a && s.a !== G.mayor) s.a.f = v.x < s.a.x ? -1 : 1; yield* s.act(); G.seenSpot = G.seenSpot || {}; G.seenSpot[s.id] = (G.seenSpot[s.id] || 0) + 1; if (!s.keepLock) unlock(); }());
}

// ---------- the world, one step ----------
function burst(sx, sy, n, col) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU, v = 30 + Math.random() * 120; G.sparks.push({ x: sx, y: sy, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 40, t: RT, life: .6 + Math.random() * .6, c: col ? -1 : i % GLIT.length, col, s: 2 + Math.random() * 3.5 }); } }
function spark(x, y, s, col, al) { const c = ctx; c.globalAlpha = clamp(al, 0, 1); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.globalAlpha = 1; }
function stepActorMove(a, dt) {
  if (a.tx != null) { const dx = a.tx - a.x; if (Math.abs(dx) > 2) { const sp = a.sp || 60; a.vx = Math.sign(dx) * sp; a.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); a.f = Math.sign(dx); a.moving = true; } else { a.x = a.tx; a.tx = null; a.moving = false; a.vx = 0; } }
  else if (a.follow) {
    const t = a.follow, side = a.side || -1, want = t.x + side * (a.gap || 46) * (a.side ? 1 : t.f), dx = want - a.x, far = Math.abs(dx);
    if (far > (a.moving ? 3 : 14)) { const sp = far > 120 ? 110 : far > 50 ? 80 : 60; a.vx = Math.sign(dx) * sp; a.x += a.vx * dt; a.f = Math.sign(dx); a.moving = true; a.idleT = 0; }
    else { a.moving = false; a.vx = 0; a.idleT = (a.idleT || 0) + dt; if (!talking(a) && !a.lockF) a.f = t.x >= a.x ? 1 : -1; }
  } else if (a.runV) { a.x += a.runV * dt; a.f = Math.sign(a.runV); a.moving = true; }
  else a.moving = false;
}
function update(dt) {
  if (G.book) return;
  const v = G.vi;
  G.fade = approach(G.fade, G.fadeT, dt * G.fadeSp);
  stepHold(dt);
  const frozen = G.holdK > .5;
  if (!frozen) {
    // vi, walked by your finger
    const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0); if (kd && !G.lock) G.target = v.x + kd * 80;
    if (v.tx == null) {
      let moving = false;
      if (G.target != null && !G.lock) {
        const P = PLACES[G.place]; let tx = clamp(G.target, P.x0 + 20, P.x1 - 20); const blocked = G.stopX != null && tx > G.stopX; if (blocked) tx = Math.max(Math.min(v.x, tx), G.stopX);
        const blockedL = G.stopL != null && tx < G.stopL; if (blockedL) tx = Math.min(Math.max(v.x, tx), G.stopL);
        const dx = tx - v.x;
        if (Math.abs(dx) > 2.5) { const far = Math.abs(G.target - v.x) > 170; v.run = far; const sp = far ? 100 : 68; v.vx = Math.sign(dx) * sp; v.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt); v.f = Math.sign(dx); moving = true; }
        else if (!G.ptr && !kd) G.target = null;
      }
      if (moving && !v.moving) kick(v, -.05); v.moving = moving; if (!moving) { v.vx = 0; v.run = false; }
    } else { stepActorMove(v, dt); v.run = v.sp > 80; }
    if (v.moving) { const st = Math.floor(v.ph / Math.PI); if (st !== v.st) { v.st = st; if (Snd.a && Snd.on) Snd.noise(.05, v.x > X.board && G.place === 'town' ? .04 : .026, v.x > X.board && G.place === 'town' ? 520 : 240 + Math.random() * 80, 1.4); } }
    for (const a of ALL()) { if (a === v || !a.on) continue; stepActorMove(a, dt); }
    // the mayor: sits when you stop, sniffs things
    const m = G.mayor; if (m.on && m.follow) { if (!m.moving && m.idleT > 1.6 && !m.pose) m.pose = 'sit'; if (m.moving && m.pose === 'sit') m.pose = null; if (!m.moving && m.idleT > 5 && Math.random() < dt * .2) { m.pose = 'sniff'; setTimeout(() => { if (m.pose === 'sniff') m.pose = 'sit'; }, 1600); } }
    for (const a of ALL()) { if (!a.on) continue; if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null; if (a !== v && !a.gaze && !a.noLook) a.gaze = { x: v.x, y: -80 }; stepActor(a, dt); }
    if (G.car) stepCar(dt);
    stepCritters(dt);
    G.chime = approach(G.chime, Math.abs(v.x - X.taterHouse - 90) < 60 && v.moving ? 1 : 0, dt); if (G.chime > .5 && Math.random() < dt * 1.2) Snd.sfx('chime');
  } else { stepActor(v, dt * .3); }
  if (G.pendingSpot && v.tx == null) { const { s, P } = G.pendingSpot; v.f = s.face != null ? s.face : (P.x >= v.x ? 1 : -1); G.seenSpot = G.seenSpot || {}; G.seenSpot[s.id] = 1; G.pendingSpot = null; }
  stepStory(); stepTriggers(); stepTweens(dt); stepMuse(); if (G.tick) G.tick(dt);
  if (G.place === 'town') stepWorld(dt);
  // camera
  const P = PLACES[G.place]; G.zoom = approach(G.zoom, G.zoomT, dt * .5 * Math.max(.2, Math.abs(G.zoomT - G.zoom) * 3)); G.viewW = W / KE();
  let want;
  if (G.holding && G.scene && G.scene.cx != null) want = G.scene.cx - G.viewW / 2;
  else if (G.camLock != null) want = G.camLock - G.viewW / 2;
  else { const lead = G.camLead != null ? G.camLead : LAY.tall ? .36 : .4; want = v.x - G.viewW * (v.f > 0 ? lead : 1 - lead - .06); }
  if (P.fixed) want = P.cx - G.viewW / 2; else want = clamp(want, P.x0 - 40, P.x1 + 40 - G.viewW);
  G.cam += (want - G.cam) * Math.min(1, dt * (G.camSnap ? 30 : G.holding ? 2.2 : 3.2)); G.camSnap = false;
  // bits
  G.sparks = G.sparks.filter(s => RT - s.t < s.life); G.circles = G.circles.filter(c => RT - c.t < 4.5); G.ripples = G.ripples.filter(r => RT - r.t < 1.4);
  G.said = G.said.filter(s => RT < s.end() + .35 && !s.cut); G.caps = G.caps.filter(c => !(c.gone && RT - c.gone > .5) && RT - c.t0 < c.wd + c.hold + 9);
}
function stepTriggers() { if (G.holding) return; for (const t of G.triggers) { if (t.done || (t.when && !t.when())) continue; const hit = t.left ? G.vi.x <= t.x : G.vi.x >= t.x; if (hit && (!t.free || !busy())) { t.done = true; if (t.beat) run(t.beat()); if (t.fn) t.fn(); } } }
function trigger(x, beat, o) { G.triggers.push(Object.assign({ x, beat }, o || {})); }
function stepCar(dt) { const car = G.car; if (car.tx != null) { const dx = car.tx - car.x; if (Math.abs(dx) > 1) { const sp = Math.min(car.sp || 150, Math.abs(dx) * 1.6 + 10); car.x += Math.sign(dx) * sp * dt; car.spin += Math.sign(dx) * sp * dt * .01; } else car.tx = null; } }

// ---------- drawing a frame ----------
const SX = wx => (wx - G.cam) * KE(), SY = wy => GY + wy * KE();
function worldT() { const k = KE(), sk = G.shake ? (Math.random() - .5) * G.shake : 0; ctx.setTransform(DPR * k, 0, 0, DPR * k, (-G.cam * k + sk) * DPR, GY * DPR); Pen.k = DPR * k; }
function screenT() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); Pen.k = DPR; }
const TOD = {
  night: { dark: .74, glow: '196,200,236', tint: 'rgba(10,12,24,.28)', r0: 110, r1: 420 },
  morning: { dark: .36, glow: '226,230,246', tint: 'rgba(190,204,236,.05)', r0: 180, r1: 680 },
  day: { dark: .3, glow: '240,236,226', tint: 'rgba(240,230,200,.045)', r0: 200, r1: 760 },
  golden: { dark: .4, glow: '250,214,168', tint: 'rgba(250,170,90,.075)', r0: 160, r1: 580 },
  dusk: { dark: .6, glow: '226,178,200', tint: 'rgba(120,80,140,.1)', r0: 130, r1: 480 }
};
function render() {
  const c = ctx; screenT(); c.drawImage(paper, 0, 0, W, H);
  if (state === 'title') return renderTitle();
  if (state === 'end') return renderEnd();
  const v = G.vi, T = TOD[G.tod], hk = Math.max(G.holdK, G.flick > RT - .5 ? Math.sin((RT - G.flick) / .5 * Math.PI) * .85 : 0), k = KE();
  c.fillStyle = T.tint; c.fillRect(0, 0, W, H);
  const vsx = SX(v.x);
  Pen.glow(vsx + 40 * k, GY - 40 * k, Math.max(W * .8, 420 * k), 220 * k, .1 * (1 - hk * .6), T.glow);
  c.fillStyle = `rgba(12,12,15,${.3})`; c.fillRect(0, GY + 3 * k, W, H - GY);
  worldT(); Pen.boil = Math.floor(RT * 2.5);
  const P = PLACES[G.place];
  if (G.place === 'town') {
    c.setTransform(DPR * k, 0, 0, DPR * k, 0, GY * DPR); const cam = G.cam; G.cam = 0; drawFar(.95); G.cam = cam; worldT();
    if (G.S.smoke) drawSmoke(G.S.smoke);
    drawLake(clamp((G.cam + G.viewW - X.board + 400) / 400, 0, 1));
    for (const it of ITEMS) if (it.r > 0 && it.x1 > G.cam - 80 && it.x0 < G.cam + G.viewW + 80) it.draw(it.r);
    if (NAMED.tater.r > .5) drawTaterDoor(NAMED.tater.r);
    drawCritters();
  } else P.draw();
  for (const pr of G.props) pr.draw();
  if (G.car && !G.car.front) drawCar(G.car.x, G.car.f, G.car);
  // people. while she holds her breath, the present freezes in pencil
  Pen.boil = Math.floor(RT * (hk > .5 ? 1 : 6));
  if (hk > .02) Pen.tint = hk > .5 ? '#7d7b8a' : null;
  for (const a of ALL()) if (a.on && a.x > G.cam - 80 && a.x < G.cam + G.viewW + 80) { Pen.glow(a.x, 3, 26, 5, .1); drawPerson(a); }
  Pen.tint = null;
  if (G.car && G.car.front) drawCar(G.car.x, G.car.f, G.car);
  // the dark: the page only really exists near her
  screenT();
  { const r0 = T.r0 * k * (1 - hk * .2), r1 = T.r1 * k * (1 - hk * .25), a = T.dark + hk * .12, g = c.createRadialGradient(vsx + 20 * k, GY - 60 * k, r0, vsx + 20 * k, GY - 60 * k, r1); g.addColorStop(0, 'rgba(16,16,19,0)'); g.addColorStop(1, `rgba(16,16,19,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // the breath: everything goes gray and still, and the past comes back in chalk
  if (hk > 0) {
    c.fillStyle = `rgba(38,38,44,${.42 * hk})`; c.fillRect(0, 0, W, H);
    if (G.thump && RT - G.thump < .3) { const q = 1 - (RT - G.thump) / .3; const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,8,12,${.35 * q * hk})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (G.scene && G.holdK > .05) { worldT(); drawTraces(G.scene, G.tt, G.holdK); screenT(); }
  }
  for (const r of G.ripples) { const t = (RT - r.t) / 1.4, rr = (r.out ? 1 - t : t) * Math.max(W, H) * 1.1; c.globalAlpha = (1 - t) * .5; worldT(); screenT(); Pen.line(Pen.arc(SX(r.x), SY(r.y), rr, rr, 0, TAU, 40), { close: true, kind: 'pencil', w: 2, seed: 4, al: (1 - t) * .6 }); c.globalAlpha = 1; }
  // circles round the moments she caught
  for (const cc of G.circles) { worldT(); const t = RT - cc.t, p = clamp(t / .6, 0, 1), latest = cc === G.circles[G.circles.length - 1], al = (G.holding && latest ? 1 : G.holding ? .35 : 1) * (1 - clamp((t - (G.holding ? 3 : 1.2)) / 1, 0, 1)) + (G.holding && !latest ? 0 : 0); Pen.line(Pen.arc(cc.x, cc.y, cc.r * 1.1, cc.r * 1.25, -1.2, -1.2 + TAU * 1.08, 26), { w: 2.6, col: cc.col, seed: 33, p, j: 1.4, al }); screenT(); if (t > .4) Hand.write(c, cc.label, clamp(SX(cc.x), 80, W - 80), clamp(SY(cc.y + cc.r * 1.25) + 26, 60, H - 20), Math.round(LAY.sz * .8), (t - .4) * 30, { align: 'center', col: cc.col, al }); }
  screenT(); Pen.boil = Math.floor(RT * 6);
  for (const s of G.sparks) { const t = RT - s.t, kk = t / s.life; spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - kk * .6), s.col || GLIT[s.c], 1 - kk); }
  if (G.tapMark && RT - G.tapMark.t < .5 && !G.lock) { const t = (RT - G.tapMark.t) / .5; Pen.line(Pen.arc(SX(G.tapMark.x), GY + 2, 10 + t * 10, 3 + t * 3, 0, TAU, 14), { close: true, kind: 'pencil', w: 1.4, seed: 8, al: 1 - t }); }
  drawSpots(); drawSaid(); drawCaps(); drawChoice(); drawHint(); drawHUD(hk);
  if (G.card) drawCard();
  if (G.fade > 0) { c.globalAlpha = G.fade; c.fillStyle = '#18181b'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; if (G.card && G.fade > .5) drawCard(); }
  if (G.book) drawBook();
  drawSoundIcon();
}
function drawSoundIcon() { const L = LAY.snd; ctx.globalAlpha = .5; Hand.write(ctx, Snd.on ? '♪' : '×', L.x, L.y + 8, 24, null, { kind: 'pencil', align: 'center' }); ctx.globalAlpha = 1; }

// glints over things you can touch, so curiosity has somewhere to go
function drawSpots() {
  if (G.lock || G.holding) return; for (const s of G.spots) {
    if ((s.when && !s.when()) || s.noGlint) continue; const P = spotPos(s); if (Math.abs(P.x - G.vi.x) > 230) continue;
    const seen = G.seenSpot && G.seenSpot[s.id], x = SX(P.x), y = SY(P.y - (s.a ? topOf(s.a) * .55 + 14 : (s.ry || 40) * .7)), tw = (RT * 1.3 + (strHash(s.id) % 100) / 37) % 1;
    const big = !seen ? 1 : .55; spark(x, y, (3 + 3 * Math.sin(tw * Math.PI)) * big, seen ? COL.pencil : s.col || COL.chalk, (seen ? .35 : .85) * Math.sin(tw * Math.PI) + .1);
  }
}
function drawSaid() {
  const c = ctx; Pen.boil = Math.floor(RT * 3);
  for (const s of G.said) {
    const t = RT - s.t0, al = clamp(t / .12, 0, 1) * (1 - clamp((t - s.wd - s.hold) / .35, 0, 1)), sz = Math.round(LAY.sz * (s.small ? .7 : .86));
    const a = s.a, ax = s.at ? s.at[0] : a.x, ay = s.at ? s.at[1] : a.y - topOf(a) - 6, col = s.col || (a ? colOf(a) : COL.chalk);
    const lines = Hand.wrap(c, s.text, sz, Math.min(250, W * .7)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx = clamp(SX(ax), w / 2 + 14, W - w / 2 - 14), y0 = clamp(SY(ay) - 12 - (lines.length - 1) * sz * .95, SAFE.t + 70 + sz, H);
    let n = t * 26; const n0 = Math.floor(n);
    if (s.lastN !== n0 && n0 < s.text.length) { s.lastN = n0; murmur(a ? (a.kind || 'town') : 'town', n0); }
    c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 12;
    lines.forEach((ln, i) => { for (let q = 0; q < 2; q++) Hand.write(c, ln, cx, y0 + i * sz * .95, sz, n, { align: 'center', col, al: al * (s.ghost ? .7 : 1) }); n -= ln.length + 1; });
    c.restore();
    if (Math.abs(SX(ax) - cx) < w / 2 && !s.at) Pen.line([SX(ax), y0 + (lines.length - 1) * sz * .95 + 8, SX(ax) + 1, y0 + (lines.length - 1) * sz * .95 + 17], { w: 2, col, seed: 9, j: .3, al });
  }
}
function capXY(i, n) { return [LAY.m, LAY.capTop + i * LAY.rowH * 1.02]; }
function drawCaps() {
  const c = ctx, L = LAY, sz = L.sz, dim = G.choice ? .25 : 1; Pen.boil = Math.floor(RT * 2.5); let row = 0;
  for (const cp of G.caps) {
    const t = RT - cp.t0, life = cp.wd + cp.hold, fadeOld = cp.gone ? 1 - clamp((RT - cp.gone) / .5, 0, 1) : 1, age = clamp((t - life - 5) / 3, 0, 1);
    const al = clamp(t / .15, 0, 1) * fadeOld * (1 - age * .8) * dim * (G.holding ? .5 : 1);
    const lines = Hand.wrap(c, cp.text, sz, L.textW); let n = t / cp.wd * cp.text.length;
    const n0 = Math.floor(n); if (cp.lastN !== n0 && n0 < cp.text.length && n0 % 2 === 0) { cp.lastN = n0; Snd.sfx('scratch'); }
    for (const ln of lines) { const [x, y] = capXY(row++); c.save(); c.shadowColor = 'rgba(22,22,26,.95)'; c.shadowBlur = 10; Hand.write(c, ln, x, y + sz * .8, sz, n, { kind: cp.kind, al: al * (t > life ? .62 : 1), col: cp.kind === 'chalk' ? viCol() : null }); c.restore(); n -= ln.length + 1; }
  }
}
function choiceRows() {
  const L = LAY, sz = Math.round(L.sz * 1.02), rows = []; let y = L.tall ? Math.max(L.choiceY, H - SAFE.b - 40 - G.choice.opts.length * sz * 2.1) : L.choiceY;
  for (let i = 0; i < G.choice.opts.length; i++) { const lines = Hand.wrap(ctx, G.choice.opts[i], sz, L.textW - 36); rows.push({ i, lines, y, h: lines.length * sz * 1.05 + sz * .9 }); y += lines.length * sz * 1.05 + sz * 1.05; }
  return { rows, sz };
}
function choiceAt(sx, sy) { const { rows, sz } = choiceRows(); for (const r of rows) if (sy > r.y - sz * .4 && sy < r.y + r.h - sz * .1 && sx > LAY.m - 20 && sx < LAY.m + LAY.textW + 20) return r.i; return null; }
function drawChoice() {
  const ch = G.choice; if (!ch) return; const c = ctx, t = RT - ch.t0, { rows, sz } = choiceRows(); Pen.boil = Math.floor(RT * 3);
  c.fillStyle = `rgba(20,20,24,${.6 * clamp(t / .3, 0, 1)})`; c.fillRect(0, rows[0].y - sz * 1.2, W, H);
  for (const r of rows) {
    const al = clamp((t - r.i * .18) / .3, 0, 1) * (ch.pick != null && ch.pick !== r.i ? .25 : 1), x = LAY.m, picked = ch.pick === r.i;
    spark(x + 6, r.y + sz * .48, 5 + (picked ? 3 : Math.sin(RT * 3 + r.i) * 1.2), picked ? viCol() : COL.chalk, al);
    r.lines.forEach((ln, j) => { c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 8; Hand.write(c, ln, x + 26, r.y + sz * .78 + j * sz * 1.05, sz, (t - r.i * .18) * 40 - j * 30, { col: picked ? viCol() : COL.chalk, al }); c.restore(); });
    if (picked) Pen.line([x + 24, r.y + sz * 1.0 + (r.lines.length - 1) * sz * 1.05, x + 26 + Hand.width(c, r.lines[r.lines.length - 1], sz) * clamp((RT - ch.picked) / .3, 0, 1), r.y + sz * .95 + (r.lines.length - 1) * sz * 1.05], { w: 2.4, col: viCol(), seed: 3, j: .8 });
  }
}
function drawHint() {
  const h = G.hint; if (!h) return; if (h.done()) { h.gone = h.gone || RT; if (RT - h.gone > .6) { G.hint = null; return; } }
  const al = clamp((RT - h.t0 - (h.delay || .6)) / .8, 0, 1) * (h.gone ? 1 - (RT - h.gone) / .6 : 1) * (.7 + .3 * Math.sin(RT * 2.4));
  const y = LAY.tall ? H - SAFE.b - 26 : H - SAFE.b - 30; Hand.write(ctx, h.text, LAY.tall && G.power ? (W - 90) / 2 + 10 : W / 2, y, Math.round(LAY.sz * .8), null, { kind: 'pencil', align: 'center', al });
}
function drawHUD(hk) {
  const c = ctx;
  // what she's after, in pencil, top left
  if (G.objective && !G.holding) { const t = RT - (G.objT || 0), al = clamp(t / .6, 0, 1) * (t < 4 ? 1 : .55); Hand.write(c, G.objective, LAY.m, SAFE.t + 42, Math.round(LAY.sz * .74), t * 30, { kind: 'pencil', al }); if (t < 1.2) Pen.line([LAY.m, SAFE.t + 48, LAY.m + Hand.width(c, G.objective, Math.round(LAY.sz * .74)) * clamp(t / 1.2, 0, 1), SAFE.t + 47], { kind: 'pencil', w: 1.2, seed: 5, al: .6 }); }
  // the sketchbook
  if (G.notes.length + G.sketches.length) { const B = LAY.book, nw = G.bookNew && RT - G.bookNew < 6; c.save(); c.translate(B.x, B.y); c.rotate(-.08); Pen.k = DPR; Pen.shape([-13, -16, 13, -16, 13, 16, -13, 16], { w: 2.2, seed: 70, fill: COL.dark }); Pen.line([-9, -16, -9, 16], { w: 1.4, seed: 71 }); Pen.line(Pen.heart(2, -2, 5), { close: true, w: 1.6, col: viCol(), seed: 72 }); c.restore(); if (nw) spark(B.x + 14, B.y - 16, 4 + Math.sin(RT * 8) * 2, COL.gold, .9); }
  // the heart: hold it to hold her breath
  if (G.power && !G.choice) {
    const L = LAY.heart, near0 = sceneHere(), pul = near0 && !G.holding ? .5 + .5 * Math.sin(RT * 3.2) : 0, br = G.holding ? G.breath : 1;
    if (near0 && !G.holding) Pen.glow(L.x, L.y, L.r * 2.2, L.r * 2.2, .1 + .1 * pul, '180,160,250');
    const s = L.r * (G.holding ? 1.08 + (G.thump && RT - G.thump < .15 ? .06 : 0) : 1 + pul * .05), ht = Pen.heart(L.x, L.y + s * .05, s * .95);
    Pen.fill(ht, COL.dark, .9); c.save(); Pen.path(c, ht); c.clip(); c.fillStyle = viCol(); c.globalAlpha = .55; c.fillRect(L.x - s, L.y + s * .9 - s * 1.9 * br, s * 2, s * 2); c.globalAlpha = 1; c.restore();
    Pen.hatch(ht, { gap: 3.4, w: 1.4, col: viCol(), seed: 81, al: .7 }); Pen.line(ht, { close: true, w: 2.8, col: viCol(), seed: 82, j: .5 });
    if (!G.holding && (G.heldTotal < 1 || G.hintHeart)) Hand.write(c, 'hold', L.x, L.y + L.r + 20, Math.round(LAY.sz * .7), null, { kind: 'pencil', align: 'center', al: .6 + .3 * Math.sin(RT * 2.5) });
  }
  // while held: the clock, and the strip of time under your finger
  if (hk > .05 && G.scene) {
    const s = G.scene, sz = Math.round(Math.min(W * .1, 46)), al = clamp(hk * 1.5 - .3, 0, 1);
    Hand.write(c, clockStr(G.tt), W / 2, SAFE.t + 30 + sz, sz, null, { align: 'center', al }); Hand.write(c, s.label || 'last night', W / 2, SAFE.t + 30 + sz * 1.6, Math.round(sz * .42), null, { align: 'center', kind: 'pencil', al: al * .8 });
    const y = LAY.tall ? LAY.heart.y - LAY.heart.r - 46 : H - SAFE.b - 40, x0 = LAY.m, x1 = W - LAY.m, k = (G.tt - s.t0) / (s.t1 - s.t0);
    Pen.line([x0, y, x1, y], { kind: 'pencil', w: 1.4, seed: 90, al });
    for (const m of s.moments) { const mx = lerp(x0, x1, (m.t - s.t0) / (s.t1 - s.t0)); if (G.seen[m.id]) spark(mx, y, 5, COL.gold, al); else if (!m.req || m.req.every(r => G.seen[r])) Pen.line([mx, y - 4, mx, y + 4], { kind: 'pencil', w: 1, seed: 91, al: al * .5 }); }
    Pen.line([lerp(x0, x1, k), y - 10, lerp(x0, x1, k), y + 10], { w: 3, col: viCol(), seed: 92, al });
    if (!G.scrubTaught || RT - G.holdStart < 2.5 && G.scrubbed < 40) Hand.write(c, '‹  slide your finger to move through the night  ›', W / 2, y + 30, Math.round(LAY.sz * .62), null, { kind: 'pencil', align: 'center', al: al * .75 });
    if (G.scrubbed > 120) G.scrubTaught = true;
  } else if (hk > .05) { Hand.write(c, 'nothing here remembers anything.', W / 2, SAFE.t + 70, Math.round(LAY.sz * .8), (RT - G.holdStart) * 20, { align: 'center', kind: 'pencil', al: hk * .8 }); }
}
function clockStr(t) { t = ((t % 1440) + 1440) % 1440; let h = Math.floor(t / 60), m = Math.floor(t % 60); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + ap; }
function drawCard() {
  const cd = G.card, t = RT - cd.t0; if (t > cd.dur + .8) { G.card = null; return; } const al = clamp(t / .6, 0, 1) * (1 - clamp((t - cd.dur) / .8, 0, 1)), sz = Math.round(Math.min(W * .1, 52));
  ctx.save(); ctx.shadowColor = 'rgba(18,18,22,1)'; ctx.shadowBlur = 16;
  Hand.write(ctx, cd.text, W / 2, H * .42, sz, t * 22, { align: 'center', al }); if (cd.sub) Hand.write(ctx, cd.sub, W / 2, H * .42 + sz * .9, Math.round(sz * .5), (t - .5) * 22, { align: 'center', kind: 'pencil', al });
  ctx.restore();
}
function drawBook() {
  const c = ctx, t = RT - G.bookOpen, al = clamp(t / .25, 0, 1); c.globalAlpha = .93 * al; c.fillStyle = '#1d1d21'; c.fillRect(0, 0, W, H); c.globalAlpha = al; c.drawImage(paper, 0, 0, W, H); c.globalAlpha = 1;
  const sz = LAY.sz, x = LAY.m, mw = Math.min(W - x * 2, 560); let y = SAFE.t + 70;
  Hand.write(c, 'dear nobody,', x, y, Math.round(sz * 1.3), null, { al }); y += sz * 1.5;
  Hand.write(c, 'things i know', x, y, Math.round(sz * .8), null, { kind: 'pencil', al }); y += sz * 1.2;
  if (!G.notes.length) { Hand.write(c, 'nothing yet.', x, y, sz, null, { kind: 'pencil', al }); y += sz * 1.2; }
  for (const n of G.notes) { spark(x + 6, y - sz * .3, 4, n.col, al); for (const ln of Hand.wrap(c, n.text, sz, mw - 30)) { Hand.write(c, ln, x + 22, y, sz, null, { al }); y += sz * 1.08; } y += sz * .25; }
  if (G.sketches.length) { y += sz * .4; Hand.write(c, 'drawings', x, y, Math.round(sz * .8), null, { kind: 'pencil', al }); y += sz * 1.2; for (const s of G.sketches) { for (const ln of Hand.wrap(c, '· ' + s, sz * .9, mw)) { Hand.write(c, ln, x + 6, y, Math.round(sz * .9), null, { al, kind: 'pencil' }); y += sz; } } }
  Hand.write(c, 'touch anywhere to close', W / 2, H - SAFE.b - 30, Math.round(sz * .7), null, { align: 'center', kind: 'pencil', al: al * (.6 + .3 * Math.sin(RT * 2)) });
  const vk = Math.round(G.violet * 100); Hand.write(c, 'violet: ' + vk + '%', W - LAY.m, SAFE.t + 70, Math.round(sz * .7), null, { align: 'right', col: viCol(), al });
}

// ---------- title ----------
let titleShown = 0;
const TV = Object.assign(mkActor('vi', 0, { born: true }), { kind: 'vi', on: true });
function saved() { try { const s = JSON.parse(localStorage.getItem('dn-ch1') || 'null'); return s && s.act ? s : null; } catch (e) { return null; } }
function save(act) { try { localStorage.setItem('dn-ch1', JSON.stringify({ act, flags: G.flags, notes: G.notes, sketches: G.sketches, seen: G.seen, violet: G.violet, seenSpot: G.seenSpot, heldTotal: G.heldTotal })); } catch (e) { } }
function titleRows() { const sv = saved(), sz = Math.min(W * .17, H * .1, 92), rows = [{ k: 'new', text: sv ? 'start over' : 'touch the page to begin', y: H * .82 }]; if (sv) rows.unshift({ k: 'cont', text: 'carry on: ' + (ACT_NAMES[sv.act] || 'where i was'), y: H * .82 - Math.max(40, sz * .5) }); return rows; }
function titleTap(sx, sy) {
  if (RT - titleShown < .4) return; const rows = titleRows(); let pick = rows[rows.length - 1];
  if (rows.length > 1) { let bd = 1e9; for (const r of rows) { const d = Math.abs(sy - r.y); if (d < bd) { bd = d; pick = r; } } }
  state = 'play'; Snd.sfx('page'); BEAT = null; WAIT = null; BEATQ.length = 0; newState();
  if (pick.k === 'cont') { const sv = saved(); Object.assign(G, { flags: sv.flags || {}, notes: sv.notes || [], sketches: sv.sketches || [], seen: sv.seen || {}, violet: sv.violet || 1, seenSpot: sv.seenSpot || {}, heldTotal: sv.heldTotal || 0 }); startAct(sv.act); }
  else { try { localStorage.removeItem('dn-ch1'); } catch (e) { } startAct(Q.get('act') || 'cold'); }
}
function renderTitle() {
  const c = ctx, cx = W / 2, sz = Math.min(W * .17, H * .1, 92), ty = H * .27; Pen.boil = Math.floor(RT * 3);
  Pen.glow(cx, H * .62, Math.min(W * .7, 340), 230, .13);
  Hand.write(c, 'dear nobody', cx, ty, sz, null, { align: 'center' }); Hand.write(c, 'dear nobody', cx + .6, ty + .4, sz, null, { align: 'center', al: .5 });
  const tw = Hand.width(c, 'dear nobody', sz); Pen.line([cx - tw * .5, ty + sz * .2, cx + tw * .52, ty + sz * .14], { w: 3.4, col: C.vi, seed: 5, j: 1.2 });
  Hand.write(c, 'chapter one: smoke', cx, ty + sz * .8, sz * .4, null, { align: 'center', kind: 'pencil' });
  const k = Math.min(2.1, H / 400), gy = H * .66; c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR); Pen.k = DPR * k;
  Pen.line([-90, 0, 90, 0], { w: 2.4, seed: 3, j: .8 }); stepActor(TV, 1 / 60); TV.gaze = { x: 60 * Math.sin(RT * .3), y: -140 }; drawVi(TV);
  screenT();
  for (const r of titleRows()) Hand.write(c, r.text, cx, r.y, Math.max(20, sz * .34), null, { align: 'center', kind: r.k === 'cont' ? 'chalk' : 'pencil', al: r.k === 'cont' ? .95 : .7 + .3 * Math.sin(RT * 2.2) });
  Hand.write(c, 'sound on. headphones if you have them.', cx, H * .82 + Math.max(30, sz * .42), Math.max(16, sz * .24), null, { align: 'center', col: C.vi, al: .8 });
  drawSoundIcon();
}

// ---------- go ----------
let last = 0; const SPEED = Math.max(1, +(Q.get('speed')) || 1);
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  for (let i = 0; i < SPEED; i++) { RT += dt; if (state === 'play') update(dt); }
  try { render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
addEventListener('resize', resize); resize();
const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
fontsIn.then(() => { Hand.wc.clear(); requestAnimationFrame(frame); }, () => requestAnimationFrame(frame));
