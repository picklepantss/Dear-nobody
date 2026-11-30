'use strict';
// the frame loop, the camera, your finger, and putting it all on the page.
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d'); Pen.c = ctx;
let W = 0, H = 0, DPR = 1, K = 1, GY = 0, RT = 0, paper = null, state = 'title', LAY = {}, SAFE = { t: 0, b: 0, l: 0, r: 0 };
let G = null;
const GLIT = [COL.chalk, COL.pink, COL.chalk, COL.blue, COL.gold, COL.chalk, COL.lav];

// TEMPORARY, while musab picks vi's colour: the little heart top right cycles through the options. #violet, #teal... start on one
const VI_COLS = [['pink', '#f08fb0'], ['violet', '#a78bfa'], ['teal', '#5cc8bf'], ['mustard', '#e8c24a'], ['red', '#f2705f'], ['mustard hoodie', '#e8c24a', 'hoodie'], ['red hoodie', '#f2705f', 'hoodie']];
let viCol = Math.max(0, VI_COLS.findIndex(c => c[0].replace(' ', '-') === location.hash.slice(1)));
function setViCol(i) { // vi owns her colour: whoever it would clash with moves over
  viCol = (i + VI_COLS.length) % VI_COLS.length; const o = VI_COLS[viCol], n = o[0].split(' ')[0]; COL.pink = o[1]; VI.outfit = o[2] || 'tee';
  COL.lav = n === 'violet' ? '#f08fb0' : '#b7a6ee'; COL.leo = n === 'mustard' ? '#5cc8bf' : COL.gold; COL.brad = n === 'red' ? '#c9935a' : COL.red; GLIT[1] = COL.pink; GLIT[6] = COL.lav;
}
function newGame() {
  G = { vi: mkActor('vi', 0), jess: mkActor('jess', X.corner, { f: -1, pose: 'phone', face: 'soft' }), leo: mkActor('leo', X.leoStart, { f: -1, face: 'grin', onBoard: true }), brad: mkActor('brad', X.brad, { f: 1, pose: 'comb', face: 'smug' }),
    cam: 0, viewW: W / K, S: { sun: 0, shades: 0, curtain: 0, bridge: 0, cloud: 0 }, did: [], said: [], target: null, stopX: null, lock: true, worldOn: false, worldAl: 0, light: 0,
    offered: 0, granted: 0, trail: [], sparks: [], drops: [], hint: null, ask: 0, answered: false, endT: 0, ptr: null };
  G.cam = -G.viewW * .5; G.ghosts = mkGhosts(); G.triggers = mkTriggers(); buildWorld(); D.rows = []; D.y = 0; Q.length = 0; cur = null; voStopAll();
  run(opening);
}

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0 };
  const tall = H > W * 1.15; K = clamp(Math.min(W / 250, H / 440), .7, 2.4); GY = Math.round(H * (tall ? .6 : .76));
  const sz = clamp(Math.round(Math.min(W * .078, H * .05)), 22, 36), m = Math.max(22, Math.round(W * (tall ? .07 : .08))) + SAFE.l;
  // on a tall phone her writing sits under the street, like a caption, and the whole sky stays free. on a wide screen it sits top left.
  LAY = { tall, sz, m, textW: Math.min(W - m * 2, 620), top: tall ? GY + Math.round(34 * K) : SAFE.t + Math.max(54, Math.round(H * .1)), rowH: Math.round(sz * 1.08), maxRows: 4 };
  LAY.skyY = tall ? clamp((GY - SAFE.t) / K - 70, 170, 290) : clamp((GY - 60) / K - 60, 150, 250); // how high the sun sits, in street units
  paper = makePaper(W, H, DPR); Hand.wc.clear(); if (G) G.viewW = W / K;
}

// ---------- input: one gesture, one meaning, decided by where the touch starts ----------
const toWorld = (sx, sy) => [G.cam + sx / K, (sy - GY) / K];
function ghostAt(wx, wy) { let best = null, bd = 1; for (const id in G.ghosts) { const g = G.ghosts[id]; if (g.state !== 'offer') continue; const P = g.pos(), d = Math.hypot(wx - P[0], wy - P[1]) / g.r; if (d < bd) { bd = d; best = id; } } return best; }
function personAt(wx, wy) { for (const id of ['brad', 'leo', 'jess', 'vi']) { const a = G[id]; if (a.born && a.p >= 1 && Math.abs(wx - a.x) < 20 && wy < 6 && wy > -HEADTOP[id]) return a; } return null; }
function down(sx, sy, id) {
  Snd.wake();
  if (sx > W - 130 - SAFE.r && sy < 56 + SAFE.t) { setViCol(viCol + 1); Snd.sfx('tick'); return; }
  if (sx < 56 + SAFE.l && sy < 56 + SAFE.t) { Snd.setOn(!Snd.on); if (!Snd.on) voStopAll(); return; }
  if (state === 'title') { state = 'play'; Music.start(); Snd.sfx('page'); newGame(); return; }
  if (state === 'end') { if (RT - G.endShown > 1.2) { state = 'play'; Snd.sfx('page'); newGame(); } return; }
  const [wx, wy] = toWorld(sx, sy), gid = ghostAt(wx, wy);
  if (gid) { grant(gid, [sx, sy]); return; }
  if (G.ask && !G.answered) { G.answered = true; Snd.sfx('glit'); burst(sx, sy, 26); G.vi.gaze = { sx, sy, until: RT + 6 }; return; }
  const a = personAt(wx, wy); if (a) { poke(a); return; }
  const sky = wy < -150;
  G.ptr = { id, sx, sy, x0: sx, y0: sy, mode: sky ? 'sky' : 'walk', t0: RT, moved: 0 };
  if (!sky && !G.lock) G.target = wx;
}
function move(sx, sy, id) {
  const p = G && G.ptr; if (!p || p.id !== id) return; const d = Math.hypot(sx - p.sx, sy - p.sy); p.moved += d;
  if (p.mode === 'sky') { if (p.moved > 10 && d > 1.5) { const n = Math.ceil(d / 7); for (let i = 1; i <= n; i++) G.trail.push({ x: lerp(p.sx, sx, i / n), y: lerp(p.sy, sy, i / n), t: RT, c: (G.trail.length) % GLIT.length }); if (G.trail.length % 9 === 0) Snd.sfx('tick'); G.vi.gaze = { sx, sy, until: RT + 2.5 }; } }
  else if (!G.lock) G.target = toWorld(sx, sy)[0];
  p.sx = sx; p.sy = sy;
}
function up(id) { const p = G && G.ptr; if (!p || p.id !== id) return; if (p.mode === 'sky' && p.moved <= 10 && !G.lock) G.target = toWorld(p.sx, p.sy)[0]; G.ptr = null; }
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
    if (G.ask && !G.answered) { down(W / 2, H * .4, -1); return; }
    let best = null, bd = -1; for (const id in G.ghosts) { const g = G.ghosts[id]; if (g.state === 'offer' && g.t0 > bd) { bd = g.t0; best = id; } } // the newest wish
    if (best) { const P = G.ghosts[best].pos(); grant(best, [(P[0] - G.cam) * K, GY + P[1] * K]); }
  }
  if (e.code === 'KeyM') Snd.setOn(!Snd.on);
});
addEventListener('keyup', e => { KEYS[e.code] = false; if (G && /Arrow|Key[AD]/.test(e.code)) G.target = null; });

// ---------- little effects ----------
function burst(sx, sy, n) { for (let i = 0; i < n; i++) { const g = Math.random() * TAU, v = 30 + Math.random() * 130; G.sparks.push({ x: sx, y: sy, vx: Math.cos(g) * v, vy: Math.sin(g) * v - 40, t: RT, life: .7 + Math.random() * .7, c: i % GLIT.length, s: 2 + Math.random() * 4 }); } }
function splash(wx, n) { for (let i = 0; i < n; i++) G.drops.push({ x: wx + (Math.random() - .5) * 50, y: 0, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 230, t: RT }); }
function spark(x, y, s, col, al) { const c = ctx; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.globalAlpha = 1; }

// ---------- one step of the world ----------
const groundAt = x => G.S.bridge >= 1 && Math.abs(x - X.puddle) < 56 ? -15 * Math.cos((x - X.puddle) / 56 * Math.PI / 2) : 0;
function follow(a, gap, dt) {
  const v = G.vi, want = v.x - gap, dx = want - a.x, far = Math.abs(dx); // set places: always a step behind her
  if (far > (a.moving ? 3 : 16)) { const sp = far > 110 ? 112 : far > 40 ? 78 : 56; a.vx = Math.sign(dx) * sp; a.x += a.vx * dt; a.f = Math.sign(dx); a.moving = true; }
  else { a.moving = false; a.vx = 0; if (!talking(a)) a.f = v.x >= a.x ? 1 : -1; }
}
function update(dt) {
  const v = G.vi, S = G.S;
  if (G.drawVi) v.p = clamp((RT - G.drawVi) / 2.2, 0, 1);
  // keys walk her too
  const kd = (KEYS.ArrowRight || KEYS.KeyD ? 1 : 0) - (KEYS.ArrowLeft || KEYS.KeyA ? 1 : 0); if (kd && !G.lock) G.target = v.x + kd * 80;
  // vi
  let moving = false;
  if (G.target != null && !G.lock) {
    let tx = clamp(G.target, -170, X.edge - 70); const blocked = G.stopX != null && tx > G.stopX; if (blocked) tx = Math.max(v.x, G.stopX);
    const dx = tx - v.x;
    if (Math.abs(dx) > 2.5) { const sp = Math.abs(G.target - v.x) > 190 ? 92 : 64; v.vx = Math.sign(dx) * sp; v.x += v.vx * dt; v.f = Math.sign(dx); moving = true; v.front = false; }
    else if (!blocked && !G.ptr && !kd) G.target = null;
  }
  if (moving && !v.moving) kick(v, -.05); v.moving = moving; if (!moving) v.vx = 0;
  if (moving) { const st = Math.floor(v.ph / Math.PI); if (st !== v.st) { v.st = st; if (Snd.a && Snd.on) Snd.noise(.05, .028, 240 + Math.random() * 80, 1.4); if (S.bridge < 1 && Math.abs(v.x - X.puddle) < 44) { splash(v.x, 4); Snd.sfx('tick'); } } }
  // the others
  const j = G.jess, l = G.leo, b = G.brad;
  if (!j.born && v.x > X.corner - REACH - 40) { j.born = true; j.p = 0; } if (j.born && j.p < 1) j.p = Math.min(1, j.p + dt / 1.3);
  if (!b.born && !S.bradDone && v.x > X.brad - REACH - 60) { b.born = true; b.p = 0; } if (b.born && b.p < 1) b.p = Math.min(1, b.p + dt / 1.3);
  if (j.follow) follow(j, 56, dt); else if (j.born) j.f = v.x < j.x ? -1 : 1;
  if (l.born) {
    if (S.leo === 'far') { l.x -= 26 * dt; l.vx = -26; l.moving = true; }
    else if (S.leo === 'go') { l.x -= 118 * dt; l.vx = -118; l.moving = true; }
    else if (S.leo === 'fell') { l.moving = false; l.hop = Math.max(0, l.hop - dt * 50); }
    else if (l.follow) follow(l, j.follow ? 112 : 58, dt);
    else { l.moving = false; }
  }
  if (b.born && !talking(b) && b.pose === 'idle') b.f = v.x < b.x ? -1 : 1;
  for (const a of [v, j, l, b]) {
    if (!a.born) continue; a.y = groundAt(a.x); a.hop = Math.max(0, a.hop - dt * 30);
    if (a.gaze && a.gaze.until && RT > a.gaze.until) a.gaze = null;
    if (a !== v && !a.gaze) a.gaze = { x: v.x, y: -80 };
    if (a.gaze && a.gaze.sx != null) { const w = toWorld(a.gaze.sx, a.gaze.sy); a.gaze.x = w[0]; a.gaze.y = w[1]; }
    stepActor(a, dt);
  }
  if (v.front) { v.lookX = approach(v.lookX, 0, dt * 6); }
  stepTriggers(); stepStory(); stepGhosts(dt);
  if (G.worldOn) { G.worldAl = Math.min(1, G.worldAl + dt / 2.5); stepWorld(dt); }
  G.light = approach(G.light, S.sun, dt * .5);
  // camera: she sits a little left of the middle, so you see where she's going
  const lead = LAY.tall ? .36 : .4, want = v.x - G.viewW * (v.f > 0 ? lead : 1 - lead - .08); G.cam += (want - G.cam) * Math.min(1, dt * (G.worldOn ? 2 : 6));
  // bits
  G.trail = G.trail.filter(t => RT - t.t < 3.4); G.sparks = G.sparks.filter(s => RT - s.t < s.life); G.drops = G.drops.filter(d => RT - d.t < 1.1);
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
  // the low light behind everything: cool, never yellow
  Pen.glow(vsx + 60 * K, GY - 30 * K, Math.max(W * .8, 420 * K), 200 * K, (.1 + .07 * G.light) * wa, '214,214,240');
  c.fillStyle = `rgba(12,12,15,${.3 * wa})`; c.fillRect(0, GY + 3 * K, W, H - GY);
  // the sun, once it's real
  worldT(); Pen.boil = Math.floor(RT * 2.5);
  if (S.sun > 0) { const P = G.ghosts.sun.pos(); drawSun('chalk', S.sun, P[0], P[1]); }
  c.setTransform(DPR * K, 0, 0, DPR * K, 0, GY * DPR); drawFar(wa * .95); worldT();
  for (const it of ITEMS) if (it.r > 0 && it.x1 > G.cam - 60 && it.x0 < G.cam + G.viewW + 60) it.draw(it.r);
  const kr = NAMED.kow.r; if (kr > 0) { drawKow(kr); if (S.curtain > 0) drawCurtains('chalk', S.curtain); }
  if (NAMED.wire.r > 0) drawBirds(NAMED.wire.r);
  if (NAMED.puddle.r > 0) { drawPuddle(NAMED.puddle.r); if (S.bridge > 0) drawBridge('chalk', S.bridge); }
  // a soft pool of light where she stands
  Pen.glow(v.x, 3, 74, 10, .12 * v.p);
  // people
  Pen.boil = Math.floor(RT * 6);
  for (const a of [G.brad, G.leo, G.jess, G.vi]) drawActor(a);
  for (const d of G.drops) { const t = RT - d.t, x = d.x + d.vx * t, y = d.y + d.vy * t + 420 * t * t; if (y < 4) Pen.line([x, y, x - d.vx * .02, y - d.vy * .02 - 3], { w: 1.8, col: COL.blue, seed: 1, j: .2, al: 1 - t / 1.1 }); }
  if (S.cloud > 0 && !S.cloudGone) { const P = G.ghosts.cloud.pos(); drawCloud('chalk', S.cloud, P[0], P[1], S.raining); }
  if (S.bus) drawBus(S.bus.x);
  // the dark: the page only really exists near her. granting the sun pushes it back
  screenT();
  { const r0 = lerp(120, 230, G.light) * K, r1 = lerp(470, 900, G.light) * K, a = lerp(.7, .4, G.light), g = c.createRadialGradient(vsx + 30 * K, GY - 60 * K, r0, vsx + 30 * K, GY - 60 * K, r1); g.addColorStop(0, 'rgba(16,16,19,0)'); g.addColorStop(1, `rgba(16,16,19,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // wishes: pencil, and twinkling
  worldT(); Pen.boil = Math.floor(RT * 4);
  for (const id in G.ghosts) {
    const g = G.ghosts[id]; if (g.state !== 'offer') continue; const P = g.pos(), a = clamp((RT - g.t0) / .8, 0, 1);
    if (g.draw) g.draw('pencil', a, P);
    screenT(); const px = sx(P[0]), py = sy(P[1]), R = g.r * K * .8;
    for (let i = 0; i < 6; i++) { const ph = Math.floor(RT * 1.6 + i * .37), r = mulberry(hashN(ph * 31 + i * 7 + strHash(id))), tw = (RT * 1.6 + i * .37) % 1; spark(px + (r() - .5) * 2 * R, py + (r() - .5) * 1.6 * R, (3 + r() * 5) * Math.sin(tw * Math.PI), GLIT[(ph + i) % GLIT.length], a * Math.sin(tw * Math.PI)); }
    worldT();
  }
  screenT(); Pen.boil = Math.floor(RT * 6);
  // your marks: glitter that fades
  for (const t of G.trail) { const k = (RT - t.t) / 3.4, tw = .6 + .4 * Math.sin(RT * 9 + t.x * .3); spark(t.x, t.y, (3.4 + (t.c % 3) * 1.8) * (1 - k * .5), GLIT[t.c], (1 - k) * tw); }
  for (const s of G.sparks) { const t = RT - s.t, k = t / s.life; spark(s.x + s.vx * t, s.y + s.vy * t + 90 * t * t, s.s * (1 - k * .6), GLIT[s.c], 1 - k); }
  drawSaid(); drawDiary(); drawHint();
  c.globalAlpha = .5; Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' }); c.globalAlpha = 1;
  drawColPick();
  if (state === 'end') renderEnd();
}
function drawDiary() {
  const c = ctx, L = LAY; Pen.boil = Math.floor(RT * 2.5);
  for (const r of D.rows) {
    const fade = r.fade == null ? 1 : 1 - clamp((RT - r.fade) / .3, 0, 1), n = (RT - r.t0) / r.dur * r.len, sz = r.kind === 'pencil' ? L.sz * .84 : L.sz;
    let done = 0;
    r.lines.forEach((ln, i) => {
      const y = L.top + (r.y + i) * L.rowH + sz * .8, nn = clamp(n - done, 0, 1e9);
      c.save(); c.shadowColor = 'rgba(24,24,28,.95)'; c.shadowBlur = 10;
      Hand.write(c, ln, L.m, y, sz, nn, { kind: r.kind, al: fade * (r.kind === 'pencil' ? .95 : 1), strike: r.strikeT ? clamp((RT - r.strikeT) / .5, 0, 1) : (r.strike === 0 ? 0 : 1) });
      c.restore();
      if (r.granted && i === r.lines.length - 1) { const w = Hand.width(c, ln, sz), k = clamp((RT - r.granted) / .5, 0, 1); for (let q = 0; q < 7; q++) spark(L.m + w * k * (q + .5) / 7, y + 7 + Math.sin(q * 2.1) * 2, 3.2, GLIT[q % GLIT.length], fade * (.6 + .4 * Math.sin(RT * 7 + q))); }
      done += Hand.len(ln) + 1;
    });
    if (!r.voiced && n < r.len && Math.floor(n) !== r.lastN) { r.lastN = Math.floor(n); if (r.lastN % 2 === 0) Snd.sfx('scratch'); }
  }
}
function drawSaid() {
  const c = ctx; Pen.boil = Math.floor(RT * 3);
  for (const s of G.said) {
    const a = s.a, t = RT - s.t0, al = clamp(t / .15, 0, 1) * (1 - clamp((t - s.dur) / .4, 0, 1)), sz = Math.round(LAY.sz * .82);
    const ax = s.at ? s.at[0] : a.x, ay = s.at ? s.at[1] : a.y - HEADTOP[a.id] - 4, col = s.col || { vi: COL.pink, jess: COL.blue, leo: COL.leo, brad: COL.brad }[a.id];
    const lines = Hand.wrap(c, s.text, sz, Math.min(230, W - 40)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    const cx = clamp(sx(ax), w / 2 + 14, W - w / 2 - 14), y0 = sy(ay) - 12 - (lines.length - 1) * sz * .95;
    c.save(); c.shadowColor = 'rgba(20,20,24,1)'; c.shadowBlur = 12;
    lines.forEach((ln, i) => { for (let q = 0; q < 2; q++) Hand.write(c, ln, cx, y0 + i * sz * .95, sz, null, { align: 'center', col, al }); });
    c.restore();
    if (Math.abs(sx(ax) - cx) < w / 2) Pen.line([sx(ax), y0 + (lines.length - 1) * sz * .95 + 8, sx(ax) + 1, y0 + (lines.length - 1) * sz * .95 + 17], { w: 2, col, seed: 9, j: .3, al });
  }
}
function drawHint() {
  const h = G.hint; if (!h) return; if (h.done()) { h.gone = h.gone || RT; if (RT - h.gone > .6) { G.hint = null; return; } }
  if (h.after && RT < h.after) return; const t0 = h.shown = h.shown || RT, al = clamp((RT - t0) / .8, 0, 1) * (h.gone ? 1 - (RT - h.gone) / .6 : 1) * (.75 + .25 * Math.sin(RT * 2.4));
  Hand.write(ctx, h.text, W / 2, LAY.tall ? H - SAFE.b - 30 : Math.min(H - SAFE.b - 22, GY + 70 * K), Math.round(LAY.sz * .74), null, { kind: 'pencil', align: 'center', al });
}
function drawColPick() { const c = ctx, x = W - 26 - SAFE.r, y = 28 + SAFE.t, h = Pen.heart(x, y, 9); Pen.hatch(h, { gap: 2.4, w: 1.8, col: COL.pink, seed: 4 }); Pen.line(h, { close: true, w: 2.2, col: COL.pink, seed: 5, j: .3 }); Hand.write(c, VI_COLS[viCol][0], x - 16, y + 6, 20, null, { kind: 'pencil', align: 'right', al: .8 }); }
function renderTitle() {
  const c = ctx, cx = W / 2, sz = Math.min(W * .17, H * .11, 96), ty = H * .3; Pen.boil = Math.floor(RT * 3);
  Pen.glow(cx, H * .6, Math.min(W * .7, 340), 230, .13);
  Hand.write(c, 'dear nobody', cx, ty, sz, null, { align: 'center' }); Hand.write(c, 'dear nobody', cx + .6, ty + .4, sz, null, { align: 'center', al: .5 });
  const tw = Hand.width(c, 'dear nobody', sz); Pen.line([cx - tw * .5, ty + sz * .2, cx + tw * .52, ty + sz * .14], { w: 3.4, col: COL.pink, seed: 5, j: 1.2 });
  Hand.write(c, 'one tuesday', cx, ty + sz * .78, sz * .42, null, { align: 'center', kind: 'pencil' });
  const k = Math.min(2.1, H / 400), gy = H * .72; c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR); Pen.k = DPR * k;
  Pen.line([-90, 0, 90, 0], { w: 2.4, seed: 3, j: .8 }); TV.blinkT -= 1 / 60; if (TV.blinkT < -.12) TV.blinkT = 2 + Math.random() * 3; drawVi(TV);
  screenT();
  drawColPick();
  Hand.write(c, 'touch the page to open it', cx, H * .86, Math.max(22, sz * .36), null, { align: 'center', kind: 'pencil', al: .7 + .3 * Math.sin(RT * 2.2) });
  Hand.write(c, 'sound on. she talks.', cx, H * .86 + Math.max(26, sz * .42), Math.max(18, sz * .28), null, { align: 'center', col: COL.pink, al: .85 });
}
const TV = mkActor('vi', 0, { born: true });
function renderEnd() {
  const c = ctx, k = clamp((RT - G.endShown) / 1.2, 0, 1), L = LAY; c.globalAlpha = k; c.drawImage(paper, 0, 0, W, H); c.globalAlpha = 1; if (k < 1) return;
  const t = RT - G.endShown - 1.2, sz = L.sz, x = L.m + (W > 760 ? W * .18 : 0); let y = L.top + sz; Pen.boil = Math.floor(RT * 2.5);
  const row = (s, o, t0, size) => { const n = (t - t0) * 24; if (n > 0) { for (const ln of Hand.wrap(c, s, size || sz, Math.min(W - x - L.m, 560))) { Hand.write(c, ln, x, y, size || sz, n, o); y += (size || sz) * 1.12; } } else y += (size || sz) * 1.12; };
  row('tuesday. before school.', {}, 0); y += sz * .3;
  if (G.did.length) { row('things i did today. with my mind:', { kind: 'pencil' }, 1.1, sz * .82); G.did.forEach((d, i) => row('· ' + d, {}, 2 + i * .9, sz * .86)); y += sz * .3; row('(i think it was my mind.)', { kind: 'pencil' }, 2.4 + G.did.length * .9, sz * .82); }
  else { row('nothing happened. as usual.', { kind: 'pencil' }, 1.1, sz * .82); row('(i left some wishes in pencil. nobody touched them.)', { kind: 'pencil' }, 2.3, sz * .82); }
  y = Math.max(y + sz, H * .8); const tt = 4.5 + G.did.length * .9;
  if (t > tt) { Hand.write(c, 'next page: school. not drawn yet.', x, y, sz * .74, null, { kind: 'pencil', al: .8 }); Hand.write(c, 'touch the page to read this one again.', x, y + sz, sz * .74, null, { kind: 'pencil', al: .55 + .3 * Math.sin(RT * 2.2) }); }
}

// ---------- go ----------
let last = 0; const SPEED = Math.max(1, +(new URLSearchParams(location.search).get('speed')) || 1); // ?speed=4 plays fast, for testing
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  for (let i = 0; i < SPEED; i++) { RT += dt; if (state !== 'title') update(dt); }
  render(); requestAnimationFrame(frame);
}
addEventListener('resize', resize); resize(); setViCol(viCol);
const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
fontsIn.then(() => { Hand.wc.clear(); requestAnimationFrame(frame); }, () => requestAnimationFrame(frame));
