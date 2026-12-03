'use strict';
// the frame loop, the camera, your finger, and putting it all on the page.
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d'); Pen.c = ctx;
let W = 0, H = 0, DPR = 1, K = 1, GY = 0, RT = 0, paper = null, state = 'title', LAY = {}, SAFE = { t: 0, b: 0, l: 0, r: 0 };
let G = null;
const GLIT = [COL.chalk, COL.pink, COL.chalk, COL.blue, COL.gold, COL.chalk, COL.lav];

// the eraser has its own sound: soft rubber on paper
{ const base = Snd.sfx.bind(Snd); Snd.sfx = n => { if (n !== 'erase') return base(n); if (!Snd.a || !Snd.on) return; const t = Snd.a.currentTime; for (let i = 0; i < 6; i++) Snd.noise(.09, .05, 700 + Math.random() * 500, 1.1, t + i * .07); }; }

const CARRY = { sun: true }; // what chapter one hands on
function newGame(ch) {
  ch = ch || 1; const two = ch === 2, three = ch === 3; rvStopAll();
  G = { ch, carry: CARRY, vi: mkActor('vi', two ? X2.start : 0), tater: mkActor('tater', two ? X2.start - 56 : X.tater + 10, { f: two ? 1 : -1, pose: 'cam', face: 'grin' }), gus: mkActor('gus', two ? X2.tree + 104 : X.gusStart, { f: -1, face: 'grin', onBoard: !two }),
    cam: 0, viewW: W / K, S: { sun: 0, bridge: 0, pennyP: 1, pennyBob: 0, pennyHappy: false, redoOut: 0, redoIn: 0, hk: 0, hkT: 0 }, did: [], said: [], target: null, stopX: null, lock: true, worldOn: false, worldAl: 0, light: two ? 1 : 0,
    offered: 0, granted: 0, rubbed: 0, er: {}, pencil: two ? .62 : 1, pencilT: two ? .62 : 1, minX: two ? X2.start - 120 : -170, maxX: two ? X2.stopEnd : X.end,
    trail: [], sparks: [], drops: [], crumbs: [], smudges: [], hint: null, endT: 0, ptr: null, frozen: 0 };
  D.rows = []; D.y = 0; D.wipe = -9; Q.length = 0; cur = null; if (three) { G.light = .5; G.minX = X3.start - 60; G.maxX = X3.end; return start3(); }
  G.ghosts = two ? {} : mkGhosts(); G.triggers = two ? mkTriggers2() : mkTriggers(); if (two) buildWorld2(); else buildWorld(); D.rows = []; D.y = 0; D.wipe = -9; Q.length = 0; cur = null;
  if (two) { const v = G.vi, t = G.tater, g = G.gus; G.er = mkErasables(); v.born = t.born = g.born = true; v.p = t.p = g.p = 1; t.follow = true; G.S.gus2 = 'swing'; g.face = 'worry'; G.cam = v.x - G.viewW * .34; run(opening2); }
  else { G.cam = -G.viewW * .5; run(opening); }
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0 };
  const tall = H > W * 1.15; K = clamp(Math.min(W / 250, H / 440), .7, 2.4); GY = Math.round(H * (tall ? .58 : .76));
  const sz = clamp(Math.round(Math.min(W * .07, H * .045)), 20, 32), m = Math.max(22, Math.round(W * (tall ? .07 : .08))) + SAFE.l;
  // on a tall phone the writing sits under the street, like a caption, and the whole sky stays free. on a wide screen it sits top left.
  LAY = { tall, sz, m, textW: Math.min(W - m * 2, 620), top: tall ? GY + Math.round(30 * K) : SAFE.t + Math.max(54, Math.round(H * .1)), rowH: Math.round(sz * 1.08), maxRows: tall ? 5 : 4 };
  LAY.skyY = tall ? clamp((GY - SAFE.t) / K - 70, 170, 290) : clamp((GY - 60) / K - 60, 150, 250);
  paper = makePaper(W, H, DPR); Hand.wc.clear(); if (G) G.viewW = W / K;
}

// ---------- the hand: where its pencil tip is ----------
function handIn() { const S = G.S; return G.ch === 2 ? ease(S.hk) : S.hand ? ease(clamp((RT - S.hand) / 2.2, 0, 1)) * (S.handOut ? 1 - ease(clamp((RT - S.handOut) / 1.2, 0, 1)) : 1) : 0; }
function handLean() { return .3 + Math.sin(RT * .5) * .02; }
function handTip2() {
  const S = G.S, v = G.vi, cx = (X2.scr0 + X2.scr1) / 2, k = handIn(); let x, y;
  if (S.tug) { x = v.x + 21 + Math.sin(RT * 23) * 2.5; y = v.y - v.hop - 79 + Math.cos(RT * 19) * 2; return [x, y]; }
  if (S.stolen) { x = v.x + 40; y = -150; }
  else if (S.lunge) { const q = ease(clamp((RT - S.lunge) / .6, 0, 1)); x = lerp(cx + 30, v.x + 60, q); y = lerp(-260, -150, q); }
  else if (S.handUp) { x = cx + 50; y = -250; }
  else { const t = RT - S.hand; x = cx + Math.sin(t * 5.2) * 62; y = -168 + Math.sin(t * 13) * 40; }
  return [x, y - (1 - k) * 560];
}
function handTip() {
  if (G.ch === 2) return handTip2();
  const S = G.S, bx = X.edge + 30, by = -30, k = handIn();
  if (S.prolog) { const d = S.drawing ? clamp((RT - S.drawing) / 2.2, 0, 1) : 0, wob = S.drawing && d < 1 ? 1 : .15; return [(S.drawing ? 14 : 46) + Math.sin(RT * 9) * 9 * wob, (S.drawing ? -8 - d * 92 : -46) + Math.sin(RT * 13) * 6 * wob - (1 - k) * 520]; }
  let x = bx, y = by;
  if (S.handStill) { const q = clamp((RT - S.handStill) / 1.2, 0, 1); x = bx + 14 * q; y = by - 24 * q; }
  else if (S.scribT) { const t = RT - S.scribT; x = bx - 40 + ((t * 1.6) % 2 < 1 ? (t * 1.6) % 1 : 1 - (t * 1.6) % 1) * 170; y = by - 30 + Math.sin(t * 15) * 40; }
  else if (S.lakeT) { const t = RT - S.lakeT; x = bx + Math.sin(t * 1.3) * 80; y = by + 4 + Math.sin(t * 3.1) * 14 - 40 * clamp(t / 3 - .5, 0, 1); }
  return [x, y - (1 - k) * 520];
}

// ---------- input: one gesture, one meaning, decided by where the touch starts ----------
const toWorld = (sx, sy) => [G.cam + sx / K, (sy - GY) / K];
function ghostAt(wx, wy) { let best = null, bd = 1; for (const id in G.ghosts) { const g = G.ghosts[id]; if (g.state !== 'offer') continue; const P = g.pos(), d = Math.hypot(wx - P[0], wy - P[1]) / g.r; if (d < bd) { bd = d; best = id; } } return best; }
function erAt(wx, wy) { let best = null, bd = 1; for (const id in G.er) { const e = G.er[id]; if (e.state !== 'on') continue; const P = e.pos(), d = Math.hypot(wx - P[0], wy - P[1]) / (e.r * 1.25); if (d < bd) { bd = d; best = id; } } return best; }
function personAt(wx, wy) { for (const id of ['gus', 'tater', 'vi']) { const a = G[id]; if (a.born && a.p >= 1 && Math.abs(wx - a.x) < 20 && wy < 6 && wy > -HEADTOP[id]) return a; } return null; }
function down(sx, sy, id) {
  Snd.wake();
  if (sx < 56 + SAFE.l && sy < 56 + SAFE.t) { Snd.setOn(!Snd.on); return; }
  if (state === 'title') { state = 'play'; Music.start(); Snd.sfx('page'); newGame(location.hash === '#3' ? 3 : location.hash === '#2' ? 2 : sy > H * .9 ? (sx > W / 2 ? 3 : 2) : 1); return; }
  if (state === 'end') { if (RT - G.endShown > 3) { state = 'play'; Music.duck = 1; Snd.sfx('page'); if (G.ch === 1) CARRY.sun = G.ghosts.sun.state === 'done'; newGame(G.ch === 1 ? 2 : 3); } return; }
  const [wx, wy] = toWorld(sx, sy), gid = ghostAt(wx, wy);
  if (gid) { grant(gid, [sx, sy]); return; }
  const eid = erAt(wx, wy); if (eid) { G.ptr = { id, sx, sy, mode: 'erase', er: eid, moved: 0, last: 0 }; return; }
  if (G.ch === 3 && !G.lock && wy > -110 && wy < 90 && holeNear(wx)) { G.ptr = { id, sx, sy, mode: 'draw', moved: 0 }; draw3Start(wx, wy); return; }
  const a = personAt(wx, wy); if (a) { poke(a); return; }
  const sky = wy < -150;
  G.ptr = { id, sx, sy, x0: sx, y0: sy, mode: sky ? 'sky' : 'walk', t0: RT, moved: 0 };
  if (!sky && !G.lock) G.target = wx;
}
function move(sx, sy, id) {
  const p = G && G.ptr; if (!p || p.id !== id) return; const d = Math.hypot(sx - p.sx, sy - p.sy); p.moved += d;
  if (p.mode === 'erase') { // rubbing something out. it goes a little at a time, and stays as gone as you got it
    const e = G.er[p.er]; if (e.state === 'on') { e.rub += d; e.k = Math.min(1, e.rub / e.need); if (p.moved - p.last > 26) { p.last = p.moved; const w = toWorld(sx, sy); rub(w[0], w[1], 22, 3); } if (e.k >= 1) erased(p.er); }
  }
  else if (p.mode === 'draw') { const w = toWorld(sx, sy); draw3Move(w[0], w[1]); }
  else if (p.mode === 'sky') { if (p.moved > 10 && d > 1.5) { const n = Math.ceil(d / 7); for (let i = 1; i <= n; i++) G.trail.push({ x: lerp(p.sx, sx, i / n), y: lerp(p.sy, sy, i / n), t: RT, c: (G.trail.length) % GLIT.length }); if (G.trail.length % 9 === 0) Snd.sfx('tick'); if (!G.frozen) G.vi.gaze = { sx, sy, until: RT + 2.5 }; } }
  else if (!G.lock) G.target = toWorld(sx, sy)[0];
  p.sx = sx; p.sy = sy;
}
function up(id) { const p = G && G.ptr; if (!p || p.id !== id) return; if (p.mode === 'draw') draw3End(); if (p.mode === 'sky' && p.moved <= 10 && !G.lock) G.target = toWorld(p.sx, p.sy)[0]; G.ptr = null; }
cvs.addEventListener('pointerdown', e => { e.preventDefault(); cvs.setPointerCapture && cvs.setPointerCapture(e.pointerId); down(e.clientX, e.clientY, e.pointerId); });
cvs.addEventListener('pointermove', e => move(e.clientX, e.clientY, e.pointerId));
cvs.addEventListener('pointerup', e => up(e.pointerId)); cvs.addEventListener('pointercancel', e => up(e.pointerId));
cvs.addEventListener('contextmenu', e => e.preventDefault());
const KEYS = {};
addEventListener('keydown', e => {
  if (e.repeat) return; KEYS[e.code] = true; Snd.wake();
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    if (state !== 'play') { down(W / 2, H / 2, -1); return; }
    let best = null, bd = -1; for (const id in G.ghosts) { const g = G.ghosts[id]; if (g.state === 'offer' && g.t0 > bd) { bd = g.t0; best = id; } } // the newest wish
    if (best) { const P = G.ghosts[best].pos(); grant(best, [(P[0] - G.cam) * K, GY + P[1] * K]); }
    else if (G.ch === 3 && G.S.holes.some(h => !h.st && Math.abs(h.x0 - 8 - G.vi.x) < 30)) { const h = G.S.holes.find(h => !h.st && Math.abs(h.x0 - 8 - G.vi.x) < 30); draw3Start(h.x0 - 10, -2); draw3Move((h.x0 + h.x1) / 2, -9); draw3Move(h.x1 + 10, -2); draw3End(); }
    else { let eb = null, et = -1; for (const id in G.er) { const e = G.er[id]; if (e.state === 'on' && e.t0 > et) { et = e.t0; eb = id; } } if (eb) erased(eb); } // keys: space rubs out the newest thing
  }
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => { KEYS[e.code] = false; if (G && /Arrow|Key[AD]/.test(e.code)) G.target = null; });

// ---------- little effects ----------
function burst(sx, sy, n) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU, v = 30 + Math.random() * 130; G.sparks.push({ x: sx, y: sy, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 40, t: RT, life: .7 + Math.random() * .7, c: i % GLIT.length, s: 2 + Math.random() * 4 }); } }
function splash(wx, n) { for (let i = 0; i < n; i++) G.drops.push({ x: wx + (Math.random() - .5) * 50, y: 0, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 230, t: RT }); }
function spark(x, y, s, col, al) { const c = ctx; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.globalAlpha = 1; }

// ---------- one step of the world ----------
const groundAt = x => G.ch === 3 ? ground3(x) : G.S.bridge >= 1 && Math.abs(x - X.puddle) < 56 ? -15 * Math.cos((x - X.puddle) / 56 * Math.PI / 2) : 0;
function follow(a, gap, dt) {
  const v = G.vi, want = v.x - gap, dx = want - a.x, far = Math.abs(dx);
  if (far > (a.moving ? 3 : 16)) { const sp = far > 110 ? 112 : far > 40 ? 78 : 56; a.vx = Math.sign(dx) * sp; a.x += a.vx * dt; a.f = Math.sign(dx); a.moving = true; }
  else { a.moving = false; a.vx = 0; if (!talking(a)) a.f = v.x >= a.x ? 1 : -1; }
}
function update(dt) {
  const v = G.vi, S = G.S;
  if (G.drawVi) v.p = clamp((RT - G.drawVi) / 2.2, 0, 1);
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0); if (kd && !G.lock) G.target = v.x + kd * 80;
  let moving = false;
  if (G.target != null && !G.lock) {
    let tx = clamp(G.target, G.minX, G.maxX); const blocked = G.stopX != null && tx > G.stopX; if (blocked) tx = Math.max(v.x, G.stopX);
    const dx = tx - v.x;
    if (Math.abs(dx) > 2.5) { const sp = Math.abs(G.target - v.x) > 190 ? 92 : 64; v.vx = Math.sign(dx) * sp; v.x += v.vx * dt; v.f = Math.sign(dx); moving = true; v.front = false; }
    else if (!blocked && !G.ptr && !kd) G.target = null;
  }
  if (moving && !v.moving) kick(v, -.05); v.moving = moving; if (!moving) v.vx = 0;
  if (moving) { const st = Math.floor(v.ph / Math.PI); if (st !== v.st) { v.st = st; if (Snd.a && Snd.on) Snd.noise(.05, .028, 240 + Math.random() * 80, 1.4); if (S.bridge < 1 && Math.abs(v.x - X.puddle) < 44) { splash(v.x, 4); Snd.sfx('tick'); } } }
  const t = G.tater, l = G.gus, fz = !!G.frozen;
  if (G.ch === 1 && !t.born && v.x > X.tater - REACH - 40) { t.born = true; t.p = 0; } if (t.born && t.p < 1) t.p = Math.min(1, t.p + dt / 1.3);
  if (!fz) {
    if (t.follow) follow(t, S.seats ? -44 : S.near ? 34 : 56, dt); else if (t.born && !talking(t)) t.f = v.x < t.x ? -1 : 1;
    if (l.born) {
      if (S.gus === 'far') { l.x -= 26 * dt; l.vx = -26; l.moving = true; }
      else if (S.gus === 'go') { l.x -= 118 * dt; l.vx = -118; l.moving = true; }
      else if (S.gus === 'fell') { l.moving = false; l.hop = Math.max(0, l.hop - dt * 50); }
      else if (S.gus2 === 'swing') { const P = swingAt(); l.x = P[0]; l.y = P[1] + 42; l.tilt = -P[2] * .8; l.moving = false; }
      else if (S.gus2 === 'drop' || S.gus2 === 'landed' || S.gus2 === 'climb') l.moving = false;
      else if (l.follow) follow(l, S.seats ? 30 : S.near ? 68 : t.follow ? 112 : 58, dt);
      else l.moving = false;
    }
  }
  for (const a of [v, t, l]) {
    if (!a.born) continue; if (fz && a !== v) continue; if (!(a === l && (S.gus2 === 'swing' || S.gus2 === 'drop'))) a.y = groundAt(a.x); a.hop = Math.max(0, a.hop - dt * 30);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    if (a !== v && !a.gaze) a.gaze = { x: v.x, y: -80 };
    if (a.gaze && a.gaze.sx != null) { const w = toWorld(a.gaze.sx, a.gaze.sy); a.gaze.x = w[0]; a.gaze.y = w[1]; }
    stepActor(a, dt);
  }
  if (S.tug) v.hop = 30 + Math.sin(RT * 9) * 5;
  S.hk = approach(S.hk, S.hkT, dt * (S.lunge && !S.stolen ? 2.6 : 1.1)); G.pencil = approach(G.pencil, G.pencilT, dt * .12);
  if (v.front) { v.lookX = approach(v.lookX, 0, dt * 6); v.lookY = approach(v.lookY, .1, dt * 6); }
  if (S.pennyBounce) S.pennyBob = Math.max(0, Math.sin(clamp((RT - S.pennyBounce) * 5, 0, Math.PI * 3)) * 4 * (1 - clamp((RT - S.pennyBounce) / 2, 0, 1)));
  stepTriggers(); stepStory(); if (G.ch === 1) stepGhosts(dt); if (G.ch === 3) update3(dt);
  if (G.worldOn) { G.worldAl = Math.min(1, G.worldAl + dt / 2.5); stepWorld(dt); }
  G.light = approach(G.light, G.ch === 3 ? (S.lens && !S.lensOff ? .2 : .5) : G.ch === 2 ? 1 - .72 * (S.duskT ? clamp((RT - S.duskT) / 7, 0, 1) : 0) : S.sun, dt * .5);
  // camera: she sits a little left of the middle, so you see where she's going. at the end it leans toward the hand
  const lead = LAY.tall ? .34 : .4, endLean = S.hand && G.ch === 1 && !S.prolog ? clamp((RT - S.hand) / 2, 0, 1) * (LAY.tall ? 70 : 40) : 0;
  const want = G.ch === 3 && S.near ? v.x - G.viewW * .3 : G.ch === 2 ? (S.duskT && v.x > X2.stopEnd - 30 ? X2.scr1 + 8 - G.viewW : v.x - G.viewW * (v.f > 0 ? lead : 1 - lead - .08)) : S.hand && !S.prolog ? lerp(v.x - G.viewW * lead, v.x - G.viewW * .24, endLean ? 1 : 0) : v.x - G.viewW * (v.f > 0 ? lead : 1 - lead - .08); G.cam += (want - G.cam) * Math.min(1, dt * (G.worldOn ? 2 : 6));
  G.trail = G.trail.filter(q => RT - q.t < 3.4); G.sparks = G.sparks.filter(s => RT - s.t < s.life); G.drops = G.drops.filter(d => RT - d.t < 1.1);
  G.crumbs = G.crumbs.filter(q => RT - q.t < 5); G.smudges = G.smudges.filter(q => RT - q.t < 6);
  D.rows = D.rows.filter(r => r.fade == null || RT - r.fade < .7); G.said = G.said.filter(s => RT - s.t0 < s.dur + .4);
  if (G.endT && RT - G.endT > .2 && state === 'play') { state = 'end'; G.endShown = RT; }
}

// ---------- drawing a frame ----------
const sx = wx => (wx - G.cam) * K, sy = wy => GY + wy * K;
function worldT() { ctx.setTransform(DPR * K, 0, 0, DPR * K, -G.cam * K * DPR, GY * DPR); Pen.k = DPR * K; }
function screenT() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); Pen.k = DPR; }
function render() {
  const c = ctx; screenT(); c.drawImage(paper, 0, 0, W, H);
  if (state === 'title') return renderTitle();
  const v = G.vi, S = G.S, vsx = sx(v.x), wa = G.worldAl;
  Pen.glow(vsx + 60 * K, GY - 30 * K, Math.max(W * .8, 420 * K), 200 * K, (.1 + .07 * G.light) * wa, '214,214,240');
  c.fillStyle = `rgba(12,12,15,${.3 * wa})`; c.fillRect(0, GY + 3 * K, W, H - GY);
  worldT(); Pen.boil = Math.floor(RT * 2.5);
  if (S.sun > 0) { const P = G.ghosts.sun.pos(); drawSun('chalk', S.sun, P[0], P[1]); }
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, GY * DPR); if (G.ch !== 3) drawFar(wa * .95); worldT();
  for (const it of ITEMS) if (it.r > 0 && it.x1 > G.cam - 60 && it.x0 < G.cam + G.viewW + 60) it.draw(it.r);
  if (G.ch === 3) draw3World(); else if (G.ch === 2) drawCh2();
  else {
    if (NAMED.penny.r > 0) drawPenny(NAMED.penny.r);
    if (NAMED.redo.r > 0) drawRedo(NAMED.redo.r);
    if (NAMED.puddle.r > 0) { drawPuddle(NAMED.puddle.r); if (S.bridge > 0) drawBridge('chalk', S.bridge); }
  }
  if (S.lakeT) drawLake(clamp((RT - S.lakeT) / 3.2, 0, 1), S.scribT ? clamp((RT - S.scribT) / 2.4, 0, 1) : 0);
  Pen.glow(v.x, 3, 74, 10, .12 * v.p);
  // people. when the day stops, everyone but birdie stops boiling too
  for (const a of [G.gus, G.tater]) { Pen.boil = G.frozen ? 1 : Math.floor(RT * 6); drawActor(a); if (a === G.gus && G.ch === 2) drawTire(); }
  Pen.boil = Math.floor(RT * 6); drawActor(G.vi); if (G.ch === 3) draw3Front();
  if (S.stolen) { const q = ease(clamp((RT - S.stolen) / .7, 0, 1)); drawBigPencil(lerp(v.x + 21, v.x + 20, q), lerp(-79 - v.hop, 0, q), lerp(.3, .16, q) + Math.sin(RT * 1.3) * .012); }
  for (const d of G.drops) { const t = RT - d.t, x = d.x + d.vx * t, y = d.y + d.vy * t + 420 * t * t; if (y < 4) Pen.line([x, y, x - d.vx * .02, y - d.vy * .02 - 3], { w: 1.8, col: COL.blue, seed: 1, j: .2, al: 1 - t / 1.1 }); }
  Pen.boil = Math.floor(RT * 4); drawRubbings();
  // the dark: the page only really exists near her. the sun pushes it back
  screenT();
  { const r0 = lerp(120, 230, G.light) * K, r1 = lerp(470, 900, G.light) * K, a = lerp(.7, .4, G.light), g = c.createRadialGradient(vsx + 30 * K, GY - 60 * K, r0, vsx + 30 * K, GY - 60 * K, r1); g.addColorStop(0, 'rgba(16,16,19,0)'); g.addColorStop(1, `rgba(16,16,19,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (G.ch === 3) { draw3Wipe(); draw3Lens(); screenT(); }
  // the hand is above the dark: it isn't in the day, it's drawing it
  worldT(); Pen.boil = Math.floor(RT * 3);
  if (S.hand) { const P = handTip(), k = handIn(); if (S.wristGlow) { const w = wristPos(P[0], P[1], handLean()); Pen.glow(w[0], w[1], 60, 50, .18 * clamp((RT - S.wristGlow) / 1, 0, 1), '200,180,250'); } drawHand(P[0], P[1], G.ch === 2 ? Math.min(1, k * 1.5) * (S.stolen ? 1 - clamp((RT - S.stolen) / 1.2, 0, 1) : 1) : k, handLean(), !!S.stolen); }
  if (S.eraserShown && G.ghosts.eraser.state !== 'offer' && !S.eraserGot) { const P = G.ghosts.eraser.pos(); drawEraser('pencil', clamp((RT - S.eraserShown) / 1.2, 0, 1), P[0], P[1]); }
  // wishes: pencil, and twinkling
  Pen.boil = Math.floor(RT * 4);
  for (const id in G.ghosts) {
    const g = G.ghosts[id]; if (g.state !== 'offer') continue; const P = g.pos(), a = clamp((RT - g.t0) / .8, 0, 1);
    if (g.draw) g.draw(id === 'eraser' ? 'chalk' : 'pencil', id === 'eraser' ? 1 : a, P);
    screenT(); const px = sx(P[0]), py = sy(P[1]), R = g.r * K * .8;
    for (let i = 0; i < 6; i++) { const ph = Math.floor(RT * 1.6 + i * .37), r = mulberry(hashN(ph * 31 + i * 7 + strHash(id))), tw = (RT * 1.6 + i * .37) % 1; spark(px + (r() - .5) * 2 * R, py + (r() - .5) * 1.6 * R, (3 + r() * 5) * Math.sin(tw * Math.PI), GLIT[(ph + i) % GLIT.length], a * Math.sin(tw * Math.PI)); }
    worldT();
  }
  // things you can rub out twinkle pink, like eraser dust
  screenT();
  for (const id in G.er) { const e = G.er[id]; if (e.state !== 'on') continue; const P = e.pos(), px = sx(P[0]), py = sy(P[1]), R = e.r * K * .7, a = clamp((RT - e.t0) / .6, 0, 1) * (1 - e.k * .6);
    for (let i = 0; i < 4; i++) { const ph = Math.floor(RT * 1.4 + i * .41), r = mulberry(hashN(ph * 37 + i * 11 + strHash(id))), tw = (RT * 1.4 + i * .41) % 1; spark(px + (r() - .5) * 2 * R, py + (r() - .5) * 1.5 * R, (2.5 + r() * 4) * Math.sin(tw * Math.PI), i % 2 ? COL.lav : COL.chalk, a * Math.sin(tw * Math.PI)); } }
  if (G.ptr && G.ptr.mode === 'erase') { c.save(); c.translate(G.ptr.sx, G.ptr.sy - 26); c.scale(K * .8, K * .8); Pen.k = DPR * K * .8; drawEraser('chalk', 1, Math.sin(RT * 30) * 2, 0, -.5); c.restore(); Pen.k = DPR; }
  if (G.ch === 2) drawSpeech(); drawPencilClock();
  screenT(); Pen.boil = Math.floor(RT * 6);
  // the eraser, once you take it, comes to you
  if (S.eraserGot) { const k = ease(clamp((RT - S.eraserGot) / 1.4, 0, 1)), f = S.eraserFrom, tx = W * .5, ty = LAY.tall ? GY - 110 * K : H * .45, x = lerp(f[0], tx, k), y = lerp(f[1], ty, k) - Math.sin(k * Math.PI) * 60, fade = 1 - clamp((RT - S.eraserGot - 2.6) / .8, 0, 1);
    if (fade > 0) { c.save(); c.translate(x, y); c.scale(K * (1 + k * .6), K * (1 + k * .6)); c.globalAlpha = fade; Pen.k = DPR * K * (1 + k * .6); drawEraser('chalk', 1, 0, 0, -.18 + k * .3); c.restore(); Pen.k = DPR; c.globalAlpha = 1; } }
  for (const t of G.trail) { const k = (RT - t.t) / 3.4, tw = .6 + .4 * Math.sin(RT * 9 + t.x * .3); spark(t.x, t.y, (3.4 + (t.c % 3) * 1.8) * (1 - k * .5), GLIT[t.c], (1 - k) * tw); }
  for (const s of G.sparks) { const t = RT - s.t, k = t / s.life; spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - k * .6), GLIT[s.c], 1 - k); }
  drawSaid(); drawDiary(); drawHint();
  c.globalAlpha = .5; Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' }); c.globalAlpha = 1;
  if (state === 'end') renderEnd();
}
// the clock: her pencil, top right. every redraw wears it down. when birdie has it, it isn't up there any more
function drawPencilClock() {
  const S = G.S; if (S.stolen || (G.ch === 1 && !G.worldOn)) return; const c = ctx, L = (26 + 96 * G.pencil) * Math.min(1, W / 390), x1 = W - 18 - SAFE.r, y = 30 + SAFE.t, x0 = x1 - L, al = .7;
  Pen.boil = Math.floor(RT * 2); Pen.line([x0 + 9, y - 3.5, x1 - 9, y - 3.5], { kind: 'pencil', w: 1.2, seed: 8801, al }); Pen.line([x0 + 9, y + 3.5, x1 - 9, y + 3.5], { kind: 'pencil', w: 1.2, seed: 8802, al });
  Pen.line([x0 + 9, y - 3.5, x0, y, x0 + 9, y + 3.5], { kind: 'pencil', w: 1.2, seed: 8803, al }); Pen.dot(x0 + 1.5, y, 1.3, COL.pencil, al);
  Pen.line([x1 - 9, y - 4, x1, y - 4, x1, y + 4, x1 - 9, y + 4, x1 - 9, y - 4], { w: 1.6, col: COL.lav, seed: 8804, j: .2, al: .8 });
}
function drawDiary() {
  const c = ctx, L = LAY; Pen.boil = Math.floor(RT * 2.5);
  for (const r of D.rows) {
    const fade = r.fade == null ? 1 : 1 - clamp((RT - r.fade) / .3, 0, 1), n = (RT - r.t0) / r.dur * r.len, sz = r.kind === 'pencil' ? L.sz * .84 : L.sz;
    let done = 0;
    r.lines.forEach((ln, i) => {
      const y = L.top + (r.y + i) * L.rowH + sz * .8, nn = clamp(n - done, 0, 1e9);
      c.save(); c.shadowColor = 'rgba(24,24,28,.95)'; c.shadowBlur = 10;
      Hand.write(c, ln, L.m, y, sz, nn, { kind: r.kind, al: fade * (r.kind === 'pencil' ? .95 : 1) });
      c.restore();
      if (r.granted && i === r.lines.length - 1) { const w = Hand.width(c, ln, sz), k = clamp((RT - r.granted) / .5, 0, 1); for (let q = 0; q < 7; q++) spark(L.m + w * k * (q + .5) / 7, y + 7 + Math.sin(q * 2.1) * 2, 3.2, GLIT[q % GLIT.length], fade * (.6 + .4 * Math.sin(RT * 7 + q))); }
      done += Hand.len(ln) + 1;
    });
    if (n > 0 && n < r.len && Math.floor(n) !== r.lastN) { r.lastN = Math.floor(n); if (r.lastN % 2 === 0) Snd.sfx('scratch'); }
  }
}
function drawSaid() {
  const c = ctx; Pen.boil = Math.floor(RT * 3);
  for (const s of G.said) {
    const a = s.a, t = RT - s.t0, er = s.erasing ? clamp((RT - s.erasing) / .8, 0, 1) : 0, al = clamp(t / .15, 0, 1) * (1 - clamp((t - s.dur) / .4, 0, 1)) * (1 - er), sz = Math.round(LAY.sz * .86);
    if (al <= 0) continue;
    const ax = s.at ? s.at[0] : a.x, ay = s.at ? s.at[1] : a.y - HEADTOP[a.id] - 4, col = s.col || WHO_COL[a.id];
    const lines = Hand.wrap(c, s.text, sz, Math.min(250, W - 40)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx = clamp(sx(ax), w / 2 + 14, W - w / 2 - 14), y0 = Math.max(SAFE.t + sz * 1.6, sy(ay) - 12 - (lines.length - 1) * sz * .95), n = (t * 30);
    c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 12;
    let done = 0; lines.forEach((ln, i) => { for (let q = 0; q < 2; q++) Hand.write(c, ln, cx + (er ? (Math.random() - .5) * 6 * er : 0), y0 + i * sz * .95, sz, clamp(n - done, 0, 1e9), { align: 'center', col, al }); done += Hand.len(ln) + 1; });
    c.restore();
    if (Math.abs(sx(ax) - cx) < w / 2) Pen.line([sx(ax), y0 + (lines.length - 1) * sz * .95 + 8, sx(ax) + 1, y0 + (lines.length - 1) * sz * .95 + 17], { w: 2, col, seed: 9, j: .3, al });
  }
}
function drawHint() {
  const h = G.hint; if (!h) return; if (h.done()) { h.gone = h.gone || RT; if (RT - h.gone > .6) { G.hint = null; return; } }
  if (h.after && RT < h.after) return; const t0 = h.shown = h.shown || RT, al = clamp((RT - t0) / .8, 0, 1) * (h.gone ? 1 - (RT - h.gone) / .6 : 1) * (.75 + .25 * Math.sin(RT * 2.4));
  Hand.write(ctx, h.text, W / 2, LAY.tall ? H - SAFE.b - 26 : Math.min(H - SAFE.b - 22, GY + 70 * K), Math.round(LAY.sz * .74), null, { kind: 'pencil', align: 'center', al });
}
function renderTitle() {
  const c = ctx, cx = W / 2, sz = Math.min(W * .15, H * .1, 92), ty = H * .27; Pen.boil = Math.floor(RT * 3);
  Pen.glow(cx, H * .6, Math.min(W * .7, 340), 230, .13);
  Hand.write(c, 'the redrawn day', cx, ty, sz, null, { align: 'center' }); Hand.write(c, 'the redrawn day', cx + .6, ty + .4, sz, null, { align: 'center', al: .5 });
  // "redrawn" was drawn once already, and rubbed out: a ghost of it sits just under
  Hand.write(c, 'the redrawn day', cx + 3, ty + 5, sz, null, { align: 'center', kind: 'pencil', al: .13 });
  Hand.write(c, 'the last day of summer. again.', cx, ty + sz * .8, sz * .4, null, { align: 'center', kind: 'pencil' });
  const k = Math.min(2.1, H / 400), gy = H * .7; c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR); Pen.k = DPR * k;
  Pen.line([-90, 0, 90, 0], { w: 2.4, seed: 3, j: .8 }); TV.blinkT -= 1 / 60; if (TV.blinkT < -.12) TV.blinkT = 2 + Math.random() * 3; drawVi(TV);
  screenT();
  Hand.write(c, 'touch the page to open it', cx, H * .85, Math.max(22, sz * .4), null, { align: 'center', kind: 'pencil', al: .7 + .3 * Math.sin(RT * 2.2) });
  Hand.write(c, 'chapter one. about five minutes.', cx, H * .85 + Math.max(26, sz * .44), Math.max(17, sz * .3), null, { align: 'center', col: COL.pink, al: .85 });
  Hand.write(c, 'skip to:   chapter two      chapter three', cx, H * .955, Math.max(16, sz * .26), null, { align: 'center', kind: 'pencil', al: .6 });
}
const TV = mkActor('vi', 0, { born: true });
function renderEnd() {
  const c = ctx, k = clamp((RT - G.endShown) / 1.2, 0, 1), L = LAY; c.globalAlpha = k; c.drawImage(paper, 0, 0, W, H); c.globalAlpha = 1; if (k < 1) return;
  const t = RT - G.endShown - 1.2, sz = L.sz, x = L.m + (W > 760 ? W * .18 : 0); let y = SAFE.t + Math.max(60, H * .1); Pen.boil = Math.floor(RT * 2.5);
  const row = (s, o, t0, size) => { const n = (t - t0) * 22; for (const ln of Hand.wrap(c, s, size || sz, Math.min(W - x - L.m, 560))) { if (n > 0) Hand.write(c, ln, x, y, size || sz, n, o); y += (size || sz) * 1.12; } };
  const two = G.ch >= 2, three = G.ch === 3;
  row(three ? 'the last day of summer. sunset.' : two ? 'the last day of summer. afternoon.' : 'the last day of summer. morning.', {}, 0); y += sz * .3;
  const did = G.did.length ? G.did : [two ? 'nothing. the slow way.' : 'nothing. not yet.'];
  row(three ? 'what we did under the page:' : two ? 'what got rubbed out:' : 'what got redrawn:', { kind: 'pencil' }, 1.2, sz * .84);
  if (!two) row('· mrs. pennywhistle, happier. (that one was me.)', {}, 2, sz * .82);
  did.forEach((d, i) => row('· ' + d, {}, 2.8 + i * .8, sz * .82));
  y += sz * .4; const t2 = 3.6 + did.length * .8;
  if (three) { row('tater waits at the lake tonight. alone.', {}, t2, sz * .86); row("she can't draw it. so i'm going to go and look.", {}, t2 + 2, sz * .86); }
  else if (two) { row('the tape says 9:47 pm. tater, waiting. for me.', {}, t2, sz * .86); row("i have the pencil now. i'm going to find out why.", {}, t2 + 2, sz * .86); }
  else { row("(tonight is next. i've drawn it eleven times.)", { kind: 'pencil' }, t2, sz * .84); row('(the eraser is yours now.)', { kind: 'pencil' }, t2 + 2, sz * .84);
    if (t > t2 + 2.6) { c.save(); c.translate(x + 40, y + sz * 1.1); c.scale(K, K); Pen.k = DPR * K; drawEraser('chalk', clamp((t - t2 - 2.6) / 1, 0, 1), 0, 0, -.2); c.restore(); Pen.k = DPR; } }
  y = Math.max(y + sz * 2.6, H * .78);
  if (t > t2 + 4) { Hand.write(c, three ? 'next: chapter four. the tape.' : two ? 'next: chapter three. under the page.' : 'next: chapter two. the last day list.', x, y, sz * .9, (t - t2 - 4) * 22, {}); Hand.write(c, three ? 'touch the page to play chapter three again.' : two ? 'touch the page to turn it.' : 'touch the page to turn it.', x, y + sz * 1.1, sz * .7, null, { kind: 'pencil', al: (.55 + .3 * Math.sin(RT * 2.2)) * clamp(t - t2 - 6, 0, 1) }); }
}

// ---------- go ----------
let last = 0; const SPEED = Math.max(1, +(new URLSearchParams(location.search).get('speed')) || 1); // ?speed=4 plays fast, for testing
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  for (let i = 0; i < SPEED; i++) { RT += dt; if (state !== 'title') update(dt); }
  render(); requestAnimationFrame(frame);
}
addEventListener('resize', resize); resize();
const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
fontsIn.then(() => { Hand.wc.clear(); requestAnimationFrame(frame); }, () => requestAnimationFrame(frame));
