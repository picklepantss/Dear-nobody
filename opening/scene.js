'use strict';
// the engine for the opening: clocks, camera, your finger, lines, freeze frames, and drawing a frame.
const cvs = document.getElementById('game'), ctx = cvs.getContext('2d'); Pen.c = ctx;
let RT = 0, UT = 0, W = 0, H = 0, DPR = 1, K = 1, GY = 0, LAY = {}, SAFE = { t: 0, b: 0, l: 0, r: 0 }, paper = null, state = 'title', G = null;
const SPEED = Math.max(1, +(new URLSearchParams(location.search).get('speed')) || 1);

// ---------- sound: the take-two synths plus a few cartoon ones, and a peppier loop ----------
function sfx(n) {
  if (!Snd.a || !Snd.on) return; const t = Snd.a.currentTime;
  switch (n) {
    case 'scratch': Snd.tone(1400, .16, 'sawtooth', .03, 180); Snd.noise(.18, .1, 1600, 1.4); Snd.tone(220, .2, 'sawtooth', .025, 1300, t + .17); Snd.noise(.2, .08, 1300, 1.4, t + .17); break;
    case 'boing': Snd.tone(190, .3, 'triangle', .08, 560); break;
    case 'jump': Snd.tone(320, .14, 'square', .018, 760); break;
    case 'land': Snd.noise(.14, .14, 260, 1); break;
    case 'whoosh': Snd.noise(.4, .09, 1300, .7); break;
    case 'bang': Snd.noise(.3, .3, 180, .8); Snd.tone(70, .25, 'sine', .14, 45); break;
    case 'crash': for (let i = 0; i < 6; i++) Snd.noise(.18, .14, 400 + Math.random() * 3000, 1, t + i * .06); Snd.tone(90, .4, 'sine', .12, 40); break;
    case 'tink': Snd.tone(2900, .18, 'sine', .05); break;
    case 'meow': Snd.tone(600, .18, 'sawtooth', .025, 1150); Snd.tone(1150, .3, 'sawtooth', .022, 500, t + .18); break;
    case 'spray': Snd.noise(1.4, .04, 5200, .5, 0, 'highpass'); break;
    case 'skid': Snd.noise(.45, .1, 2600, 3); Snd.tone(900, .35, 'sawtooth', .012, 600); break;
    case 'pop': Snd.tone(500, .1, 'sine', .06, 1100); break;
    case 'tick': Snd.tone(1568, .1, 'sine', .03); break;
    case 'roll': Snd.noise(1.3, .06, 420, 1.2); break;
    case 'glit': [1175, 1568, 1976, 2349].forEach((f, i) => Snd.tone(f, .5, 'sine', .035, 0, t + i * .07)); break;
    case 'page': Snd.noise(.6, .1, 2600, .4, 0, 'highpass'); break;
    case 'step': Snd.noise(.05, .025, 260 + Math.random() * 80, 1.4); break;
    case 'gulp': Snd.tone(420, .12, 'sine', .05, 160); break;
  }
}
const VOICES = { tater: [560, 'square', .014, 900], pig: [330, 'square', .012, 380], oka: [150, 'triangle', .05, 170], gus: [260, 'sawtooth', .012, 420], vi: [900, 'sine', .018, 1000] };
function blip(who) { const v = VOICES[who]; if (!v || !Snd.a || !Snd.on) return; const f = v[0] * (.85 + Math.random() * .35); Snd.tone(f, .06, v[1], v[2], f * (v[3] / v[0])); }
Object.assign(Music, { bpm: 104, vol: .05, prog: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], pat: [0, 2, 1, 2, 0, 2, 1, 2], rest: [] });
Music.note = function (s, t) {
  const ch = this.prog[Math.floor(s / 8) % this.prog.length], i = s % 8, hz = m => 440 * Math.pow(2, (m - 69) / 12), v = this.vol * this.duck;
  Snd.pluck(hz(ch[this.pat[i]] + (i === 3 || i === 7 ? 12 : 0)), t + Math.random() * .01, v * (i % 2 ? .6 : 1));
  if (i === 0 || i === 4) Snd.pluck(hz(ch[0] - 12), t, v * 1.2, 1.4);
  if (i % 2) Snd.noise(.03, .012 * this.duck, 8000, 1, t, 'highpass');
};

// ---------- layout ----------
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); W = innerWidth; H = innerHeight; cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
  const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0 };
  const tall = H > W * 1.1; K = tall ? clamp(Math.min(W / 215, H / 400), 1.1, 3) : clamp(H / 400, 1, 3); const ground = Math.round(H * (tall ? .63 : .7)); GY = ground - 62 * K; // world y -62 (her middle) sits on GY, so in a normal shot the ground lands at 60%
  const sz = clamp(Math.round(tall ? W * .07 : H * .046), 21, 36), m = Math.max(20, Math.round(W * .07)) + SAFE.l;
  LAY = { tall, sz, m, capW: Math.min(W - m * 2, 640), capTop: ground + (tall ? 26 : 18), rowH: Math.round(sz * 1.1) };
  paper = makePaper(W, H, DPR); Hand.wc.clear();
}

// ---------- the scene's state ----------
function newGame() {
  RT = 0; buildWorld();
  G = {
    vi: mkActor('vi', X.viDoor + 15, { born: false }), tater: mkActor('tater', WIN.x0 + 26, { born: false, f: -1 }), pig: mkActor('pig', X.hedge1 + 4, { born: false, f: -1, pose: 'rock', sink: 80 }),
    oka: mkActor('oka', X.oka, { born: true, f: -1, face: 'soft', waterTo: 400, arch: 0 }), gus: mkActor('gus', 900, { born: false, f: -1, mode: 'ride', board: true, face: 'grin' }),
    cam: { x: X.viDoor + 40, y: -60, z: 1, shake: 0 }, shot: { x: X.viDoor + 40, y: -60, z: 1.05 }, follow: false,
    door1: 0, door2: 0, win: 0, shake1: 0, shake2: 0, catGone: false, noteTaken: false,
    lines: [], cap: null, pops: [], puffs: [], drops: [], pebble: null, cat: null, board: null, spots: [], hint: null, freeze: null, note: null, doodles: [],
    free: false, stopAt: 9999, hold: false, burst: 0, tapped: false, words: 0, wordPop: -9, counter: false, trig: 0, amb: 0, ended: false, flash: -9, dark: 1
  };
  for (const a of ['vi', 'tater', 'pig', 'oka', 'gus']) G[a].p = 1;
  G.cast = [G.pig, G.oka, G.gus, G.tater, G.vi];
  cur = null; waitOn = null; run(storyIntro);
}

// ---------- the story runner. a beat is a generator; it yields what it waits for ----------
let cur = null, waitOn = null;
function run(gen) { cur = gen(); waitOn = null; next(); }
function next() { if (!cur) return; const r = cur.next(); if (r.done) { cur = null; waitOn = null; return; } waitOn = r.value || null; }
const secs = n => ({ t: UT + n / SPEED });
const until = fn => ({ fn });
function waitDone(w) {
  if (!w) return true;
  if (w.t != null) return UT >= w.t;
  if (w.fn) return w.fn();
  if (w.line) { const L = w.line, typed = UT - L.t0 >= L.typeDur; if (G.tapped) { G.tapped = false; if (!typed) { L.t0 = UT - L.typeDur; return false; } return true; } return typed && UT - L.t0 >= L.typeDur + L.read; }
  if (w.tap) { if (G.tapped) { G.tapped = false; return UT - w.t0 > .35; } return w.auto ? UT - w.t0 > w.auto : false; }
  return true;
}
function stepStory() { let n = 0; while (cur && waitDone(waitOn) && n++ < 20) { if (waitOn && waitOn.line) waitOn.line.doneT = UT; if (waitOn && waitOn.after) waitOn.after(); next(); } }

// ---------- lines ----------
// narr: vi to us, big, under the street. say: someone out loud, over their head. vi's out loud is tiny.
function mkLine(o) { const len = o.text.length, cps = o.cps || 42; const L = Object.assign({ t0: UT, typeDur: len / cps / SPEED, read: (.7 + len * .035) / SPEED, doneT: null }, o); return L; }
function narr(text, o) { if (G.cap && G.cap.doneT == null) G.cap.doneT = UT; G.cap = mkLine(Object.assign({ text, kind: 'narr' }, o || {})); return { line: G.cap }; }
function say(a, text, o) {
  o = o || {}; G.lines = G.lines.filter(l => l.a !== a);
  const L = mkLine(Object.assign({ text, a, kind: 'say', cps: a.id === 'tater' ? 52 : a.id === 'oka' ? 30 : 42 }, o)); G.lines.push(L);
  a.talkT = RT; a.talkDur = L.typeDur * SPEED + .1; kick(a, /[A-Z]{2}/.test(text) ? .22 : .09);
  if (o.nowait) { L.doneLater = UT + L.typeDur + L.read; return null; }
  return { line: L };
}
function vi(text) { G.words += text.split(' ').filter(s => /[a-z]/i.test(s)).length; G.wordPop = UT; sfx('tick'); return say(G.vi, text, { tiny: true, cps: 22 }); }
function freeze(a, label, o) { G.freeze = { a, label, t0: UT, col: C[a.id] || COL.chalk }; sfx('scratch'); Music.duck = .25; return { tap: 1, t0: UT, auto: 4.2 / SPEED, after: () => { G.freeze = null; Music.duck = 1; } }; }
function pop(text, x, y, o) { G.pops.push(Object.assign({ text, x, y, t0: UT, col: COL.chalk, sz: 1.5, life: 1.3, rot: (Math.random() - .5) * .3 }, o || {})); }
function puff(x, y, n, s) { for (let i = 0; i < (n || 5); i++) G.puffs.push({ x: x + (Math.random() - .5) * 20, y: y - Math.random() * 6, vx: (Math.random() - .5) * 70, vy: -10 - Math.random() * 30, r: (s || 6) * (.6 + Math.random() * .8), t0: RT, seed: (Math.random() * 999) | 0 }); }
function shake(n) { G.cam.shake = Math.max(G.cam.shake, n); }
function jump(a, h) { a.jv = Math.sqrt(2 * 900 * h); a.air = true; kick(a, .28); }
function walkTo(a, x, sp) { a.tx = x; a.sp = sp || 70; return until(() => a.tx == null); }
function shotOn(x, y, z) { G.follow = false; G.shot = { x, y, z }; }
function faceShot(a, z) { z = z || 1.9; const S = K * z, hy = a.y - 80; shotOn(a.x + 6 * a.f, hy - (H * .36 - GY) / S, z); }
function followVi(z) { G.follow = true; G.shot.z = z || 1; }
function hint(text, done) { G.hint = { text, done, t0: UT }; }
function spot(x, y, r, fn) { const s = { x, y, r, fn, t0: UT }; G.spots.push(s); return s; }

// ---------- input ----------
const wx = sx0 => G.cam.x + (sx0 - W / 2) / (K * G.cam.z), wy = sy0 => G.cam.y + (sy0 - GY) / (K * G.cam.z);
function down(px, py, id) {
  Snd.wake();
  if (px < 56 + SAFE.l && py < 56 + SAFE.t) { Snd.setOn(!Snd.on); return; }
  if (state === 'title') { state = 'play'; Music.start(); sfx('page'); newGame(); return; }
  if (state === 'end') { if (UT - G.endT > 2) { state = 'play'; sfx('page'); newGame(); } return; }
  const x = wx(px), y = wy(py);
  for (const s of G.spots) if (Math.hypot(x - s.x, y - s.y) < s.r + 14) { G.spots = G.spots.filter(q => q !== s); s.fn(); return; }
  if (G.free) {
    for (const a of G.cast) if (a.born && a !== G.vi && Math.abs(x - a.x) < 24 && y < 8 && y > -TOP[a.id] - a.hop && UT - (a.pokeT || -9) > 1.2) { a.pokeT = UT; poke(a); break; }
    G.hold = true; G.burst = UT + .9; G.tapped = false; return;
  }
  G.tapped = true;
}
function up() { G && (G.hold = false); }
cvs.addEventListener('pointerdown', e => { e.preventDefault(); down(e.clientX, e.clientY, e.pointerId); });
cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up); cvs.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.repeat) return; Snd.wake();
  if (e.code === 'KeyM') { Snd.setOn(!Snd.on); return; }
  if (state !== 'play') { down(W / 2, H / 2, -1); return; }
  if (e.code === 'ArrowRight' || e.code === 'KeyD') { if (G.free) G.hold = true; else G.tapped = true; return; }
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (G.spots.length) { const s = G.spots[0]; G.spots.shift(); s.fn(); } else if (G.free) G.burst = UT + .9; else G.tapped = true; }
});
addEventListener('keyup', e => { if (G && /Arrow|KeyD/.test(e.code)) G.hold = false; });
const POKES = {
  pig: ["no refunds.", "rocks are final sale.", "i don't know you."],
  oka: ["hm.", "lovely morning, violet.", "the lawn and i are fine, thank you."],
  gus: ["i'm fine!", "this was the plan.", "basically."],
  tater: ["WHAT. hi.", "you poked me! friendship!", "boop back."]
};
function poke(a) { const L = POKES[a.id]; if (!L) return; a.pk = (a.pk || 0) + 1; kick(a, -.2); jump(a, 8); sfx('boing'); say(a, L[a.pk % L.length], { nowait: true }); }

// ---------- one step ----------
function stepActors(dt) {
  const v = G.vi;
  // her walk: hold anywhere (or tap for a few steps) while she's free
  if (G.free) {
    const want = G.hold || UT < G.burst;
    if (want && v.x < G.stopAt) { if (!v.moving) kick(v, -.06); v.vx = 72; v.x = Math.min(G.stopAt, v.x + 72 * dt); v.f = 1; v.moving = true; }
    else { v.moving = false; v.vx = 0; }
  }
  for (const a of G.cast) {
    if (a.tx != null) { const dx = a.tx - a.x; if (Math.abs(dx) < 2) { a.x = a.tx; a.tx = null; a.moving = false; a.vx = 0; if (a.skid) { a.skid = false; } } else { a.vx = Math.sign(dx) * a.sp; a.x += Math.sign(dx) * Math.min(Math.abs(dx), a.sp * dt); a.f = a.back ? -Math.sign(dx) : Math.sign(dx); a.moving = true; } }
    else if (!(G.free && a === v) && !a.carried) { a.moving = false; }
    if (a.air) { a.hop += a.jv * dt; a.jv -= 900 * dt; if (a.hop <= 0) { a.hop = 0; a.air = false; kick(a, -.3); if (a.landFx) a.landFx(); } }
    if (a.moving && a.born) { const st = Math.floor(a.ph / Math.PI); if (st !== a.st) { a.st = st; if (a === v) sfx('step'); } }
    if (a.sinkTo != null) a.sink = approach(a.sink, a.sinkTo, dt * 320);
    if (a.spinV) a.spin += a.spinV * dt;
    if (a.gazeAt) a.gaze = a.gazeAt(); else if (a !== v && a.born) a.gaze = { x: v.x, y: -70 };
    stepActor(a, dt);
  }
  const t = G.tater; if (G.walkTalk) { t.x = approach(t.x, v.x + 58, dt * 60); t.f = -1; }
  const o = G.oka; if (o.water && !o.hoseBack) { o.arch = approach(o.arch, v.x > 230 && v.x < 560 ? 1 : 0, dt * 1.2); o.waterTo = lerp(400, 250, o.arch); }
  if (v.toUs) { v.gaze = null; v.lookX = approach(v.lookX, 0, dt * 8); v.lookY = approach(v.lookY, 0, dt * 8); }
}
function update(dt) {
  const v = G.vi;
  if (!G.freeze) RT += dt;
  UT += dt;
  if (!G.freeze) {
    stepActors(dt);
    stepWorld(dt, v.born ? v.x : X.viDoor);
    // bits that fly
    const P = G.pebble; if (P) { P.t += dt; if (P.t >= P.T) { G.pebble = null; P.done(); } }
    const k = G.cat; if (k) { k.vy += 700 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += k.vr * dt; if (k.y >= 0 && k.vy > 0) { k.y = 0; k.vy = 0; k.vx = 0; k.rot = 0; k.air = false; if (!k.landed) { k.landed = true; puff(k.x, 0, 4); sfx('land'); } } if (k.walk) { k.x -= 60 * dt; k.f = -1; } }
    const b = G.board; if (b) { b.x += b.vx * dt; b.rot += b.vr * dt; if (b.y < 0 || b.vy < 0) { b.vy += 900 * dt; b.y = Math.min(0, b.y + b.vy * dt); if (b.y === 0) { b.vy = 0; b.vr = 0; b.rot = 0; } } if (b.stopX != null && b.x <= b.stopX) { b.x = b.stopX; b.vx = 0; } }
    G.shake1 = Math.max(0, G.shake1 - dt * 3); G.shake2 = Math.max(0, G.shake2 - dt * 1.2);
    // ambient lines and the next stop
    stepTriggers();
  }
  stepStory();
  // camera
  const cam = G.cam, sh = G.shot;
  if (G.follow) { const t = G.tater, two = t.born && t.withVi; sh.x = two ? (v.x + t.x) / 2 + 10 : v.x + 40; sh.y = -62; }
  const ease = G.freeze ? 0 : Math.min(1, dt * (G.snap ? 12 : 3.2));
  cam.x += (sh.x - cam.x) * ease; cam.y += (sh.y - cam.y) * ease; cam.z += (sh.z - cam.z) * ease; cam.shake = Math.max(0, cam.shake - dt * 30);
  G.lines = G.lines.filter(l => (l.doneT == null || UT - l.doneT < .35) && (l.doneLater == null || UT < l.doneLater + .35));
  G.pops = G.pops.filter(p => UT - p.t0 < p.life); G.puffs = G.puffs.filter(p => RT - p.t0 < .9); G.drops = G.drops.filter(d => RT - d.t0 < 1);
}

// ---------- drawing ----------
let S = 1;
const sx = x => W / 2 + (x - G.cam.x) * S, sy = y => GY + (y - G.cam.y) * S;
function worldT() { S = K * G.cam.z; const j = G.cam.shake, ox = j ? (Math.random() - .5) * j : 0, oy = j ? (Math.random() - .5) * j : 0; ctx.setTransform(DPR * S, 0, 0, DPR * S, (W / 2 - G.cam.x * S + ox) * DPR, (GY - G.cam.y * S + oy) * DPR); Pen.k = DPR * S; }
function screenT() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); Pen.k = DPR; }
function render() {
  const c = ctx; screenT(); c.drawImage(paper, 0, 0, W, H);
  if (state === 'title') return renderTitle();
  const v = G.vi; S = K * G.cam.z;
  // morning: a big soft light from the sun's side
  Pen.glow(W * .8, GY - H * .35, Math.max(W, H) * .9, Math.max(W, H) * .6, .1, '246,238,222');
  // far hills and the fair's wheel, slower than the street
  { const par = .3; S = K * G.cam.z; c.setTransform(DPR * S, 0, 0, DPR * S, (W / 2 - G.cam.x * par * S) * DPR, (GY - G.cam.y * S) * DPR); Pen.k = DPR * S; Pen.boil = Math.floor(UT * 2.5); drawSun(G.cam.x * par + 110, -250, 1); drawFar(G.cam, S, .95); }
  worldT(); Pen.boil = Math.floor(UT * 2.5);
  for (const it of ITEMS) if (it.r > 0) it.draw(it.r);
  // water from the hose
  drawWater(G.oka);
  Pen.boil = Math.floor(RT * 6);
  // people behind the hedges, then the hedges, then everyone else
  if (G.pig.born) drawClipped(G.pig, X.hedge1 - 60, X.hedge1 + 60, 0);
  if (G.gus.born && G.gus.mode === 'stuck') drawGus(G.gus);
  Pen.boil = Math.floor(UT * 2.5); for (const it of FRONT) if (it.r > 0) it.draw(it.r); Pen.boil = Math.floor(RT * 6);
  Pen.glow(v.x, 3, 80, 10, .14);
  if (G.board) drawBoard(G.board);
  for (const a of [G.oka, G.gus, G.tater, G.vi]) {
    if (!a.born || (a === G.gus && a.mode === 'stuck')) continue;
    if (a === G.tater && a.inWin) { c.save(); c.beginPath(); c.rect(WIN.x0 - 60, -600, WIN.x1 - WIN.x0 + 120, 600 + WIN.y1); c.clip(); DRAW2.tater(a); c.restore(); continue; }
    DRAW2[a.id](a);
  }
  if (G.cat) drawCat(G.cat);
  if (G.pebble) { const P = G.pebble, t = P.t / P.T, x = lerp(P.x0, P.x1, t), y = lerp(P.y0, P.y1, t) - Math.sin(t * Math.PI) * 40; Pen.dot(x, y, 2.4); }
  // speed lines
  for (const a of G.cast) if (a.born && a.zip && a.moving) for (let i = 0; i < 5; i++) { const y = -20 - i * 18 - a.hop, L = 30 + (i % 2) * 20, x0 = a.x - a.f * (20 + i * 3); Pen.line([x0, y, x0 - a.f * L, y], { kind: 'pencil', w: 1.3, seed: 300 + i + Pen.boil, al: .8 }); }
  for (const p of G.puffs) { const t = (RT - p.t0) / .9, pts = Pen.oval(p.x + p.vx * t, p.y + p.vy * t, p.r * (1 + t), p.r * (1 + t) * .8, 9, p.seed, .3); Pen.line(pts, { close: true, w: 1.6, seed: p.seed, al: 1 - t, j: .5 }); }
  for (const d of G.drops) { const t = RT - d.t0, x = d.x + d.vx * t, y = d.y + d.vy * t + 500 * t * t; if (y < 2) Pen.dot(x, y, 1.3, C.water, 1 - t); }
  // pencil doodles (vi's theories)
  for (const d of G.doodles) { const t = clamp((UT - d.t0) / .3, 0, 1); c.save(); c.translate(d.x, d.y); c.rotate(d.rot); c.scale(.6 + .4 * ease(t), .6 + .4 * ease(t)); Pen.line(Pen.oval(0, -3, d.w, 9, 12, d.seed, .12), { kind: 'pencil', close: true, w: 1.2, seed: d.seed, al: t }); Hand.write(c, d.text, 0, 1, 11, null, { kind: 'pencil', align: 'center', al: t }); c.restore(); }
  // the light lives around her
  screenT();
  { const vx = sx(v.born ? v.x : X.viDoor), vy = sy(-60), r0 = 150 * S, r1 = Math.max(W, H) * .95, g = c.createRadialGradient(vx, vy, r0, vx, vy, r1); g.addColorStop(0, 'rgba(16,16,19,0)'); g.addColorStop(1, 'rgba(16,16,19,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // twinkling things you can touch
  for (const s of G.spots) { const px = sx(s.x), py = sy(s.y), R = s.r * S; for (let i = 0; i < 6; i++) { const ph = Math.floor(UT * 1.6 + i * .37), r = mulberry(hashN(ph * 31 + i * 7)), tw = (UT * 1.6 + i * .37) % 1; spark(px + (r() - .5) * 2 * R, py + (r() - .5) * 1.6 * R, (3 + r() * 5) * Math.sin(tw * Math.PI), [COL.chalk, C.vi, C.tater][i % 3], Math.sin(tw * Math.PI)); } }
  Pen.boil = Math.floor(UT * 6);
  for (const p of G.pops) drawPop(p);
  drawLines(); drawCaption(); drawCounter(); drawHint();
  if (G.freeze) drawFreeze();
  if (G.note) drawNote();
  if (UT - G.flash < .25) { c.fillStyle = `rgba(240,236,228,${.25 * (1 - (UT - G.flash) / .25)})`; c.fillRect(0, 0, W, H); }
  c.globalAlpha = .5; Hand.write(c, Snd.on ? '♪' : '×', 20 + SAFE.l, 34 + SAFE.t, 24, null, { kind: 'pencil' }); c.globalAlpha = 1;
  if (state === 'end') renderEnd();
}
function drawClipped(a, x0, x1, yb) { const c = ctx; c.save(); c.beginPath(); c.rect(x0, -400, x1 - x0, 400 + yb); c.clip(); c.translate(0, a.sink || 0); DRAW2[a.id](a); c.restore(); }
function drawBoard(b) { const c = ctx; c.save(); c.translate(b.x, b.y - 4); c.rotate(b.rot); Pen.line([-17, -1, 17, -1, 21, -4], { w: 3, seed: 51, j: .3 }); Pen.shape(Pen.oval(-11, 2, 2.6, 2.6, 7, 52), { w: 1.8, seed: 52, j: .2 }); Pen.shape(Pen.oval(11, 2, 2.6, 2.6, 7, 53), { w: 1.8, seed: 53, j: .2 }); c.restore(); }
function spark(x, y, s, col, al) { const c = ctx; if (al <= 0) return; c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.globalAlpha = 1; }
function drawWater(a) {
  if (!a.water) return; const n = okaNozzle(a), x0 = a.x + a.f * n[0], y0 = n[1], g = 500, vy = a.hoseBack ? -150 : -120 - a.arch * 260;
  const T = (-vy + Math.sqrt(vy * vy + 2 * g * -y0)) / g, tx = a.hoseBack ? X.hedge2 + 4 : a.waterTo, vx = (tx - x0) / T, pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24 * T; pts.push(x0 + vx * t, y0 + vy * t + .5 * g * t * t); }
  Pen.line(pts, { w: 1.4, col: C.water, seed: 600, j: .4, al: .8 });
  for (let i = 0; i < 14; i++) { const k = ((i / 14) + RT * 1.6) % 1, t = k * T; Pen.dot(x0 + vx * t + Math.sin(i * 7) * 1.5, y0 + vy * t + .5 * g * t * t, 1.4, C.water, .9); }
  if (Math.random() < .5) G.drops.push({ x: tx, y: 0, vx: (Math.random() - .5) * 90, vy: -60 - Math.random() * 90, t0: RT });
}
function drawPop(p) {
  const c = ctx, t = UT - p.t0, k = t < .14 ? lerp(1.9, .9, t / .14) : t < .24 ? lerp(.9, 1, (t - .14) / .1) : 1, al = 1 - clamp((t - p.life + .3) / .3, 0, 1), sz = LAY.sz * p.sz;
  c.save(); c.translate(sx(p.x) + (t < .3 ? (Math.random() - .5) * 4 : 0), sy(p.y)); c.rotate(p.rot); c.scale(k, k); c.shadowColor = 'rgba(16,16,19,.9)'; c.shadowBlur = 10;
  Hand.write(c, p.text, 0, 0, sz, null, { align: 'center', col: p.col, al }); Hand.write(c, p.text, 1, .5, sz, null, { align: 'center', col: p.col, al: al * .6 }); c.restore();
}
function drawLines() {
  const c = ctx; Pen.boil = Math.floor(UT * 3);
  for (const L of G.lines) {
    const a = L.a, t = UT - L.t0, n = clamp(t / L.typeDur, 0, 1) * L.text.length, fade = L.doneT != null ? 1 - clamp((UT - L.doneT - .1) / .25, 0, 1) : L.doneLater != null ? 1 - clamp((UT - L.doneLater) / .35, 0, 1) : 1;
    if (Math.floor(n) !== L.lastN && n < L.text.length) { if (Math.floor(n) % 2 === 0 && L.text[Math.floor(n)] !== ' ') blip(a.id); L.lastN = Math.floor(n); }
    const loud = L.text === L.text.toUpperCase() && /[A-Z]/.test(L.text), sz = Math.round(LAY.sz * (L.tiny ? .62 : loud ? 1.05 : .82)), col = C[a.id] || COL.chalk;
    const lines = Hand.wrap(c, L.text, sz, Math.min(W * .62, 300)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
    let ax = a.x, ay = (L.at ? L.at[1] : a.y - (TOP[a.id] || 100) - a.hop + (a.sink || 0)); if (L.at) ax = L.at[0];
    if (a === G.gus && a.mode === 'stuck') { ax = a.x + 30; ay = -110; }
    const cx = clamp(sx(ax), w / 2 + 16, W - w / 2 - 16), y0 = clamp(sy(ay) - 22 - (lines.length - 1) * sz, SAFE.t + 70 + sz, H), jig = loud ? 1.5 : 0;
    c.save(); c.shadowColor = 'rgba(16,16,19,1)'; c.shadowBlur = 16;
    let done = 0; lines.forEach((ln, i) => { const nn = clamp(n - done, 0, 1e9); for (let q = 0; q < 2; q++) Hand.write(c, ln, cx + (Math.random() - .5) * jig, y0 + i * sz + (Math.random() - .5) * jig, sz, nn, { align: 'center', col, al: fade }); done += ln.length + 1; });
    c.restore();
    if (L.tiny && t < 2.5 && G.words < 3) { c.globalAlpha = fade * .6; Hand.write(c, '(out loud. very quietly)', cx, y0 - sz * 1.05, Math.round(sz * .8), null, { align: 'center', kind: 'pencil' }); c.globalAlpha = 1; }
  }
}
function drawCaption() {
  const L = G.cap; if (!L) return; const c = ctx, t = UT - L.t0, fade = L.doneT != null ? 1 - clamp((UT - L.doneT - .05) / .25, 0, 1) : 1; if (fade <= 0) { G.cap = null; return; }
  const n = clamp(t / L.typeDur, 0, 1) * L.text.length; if (Math.floor(n) !== L.lastN && n < L.text.length) { L.lastN = Math.floor(n); if (L.lastN % 2 === 0) Snd.a && Snd.on && Snd.noise(.035, .02, 3600 + Math.random() * 1500, 2.2); }
  const sz = LAY.sz * (L.big || 1), lines = Hand.wrap(c, L.text, sz, LAY.capW), x = LAY.tall ? LAY.m : Math.max(LAY.m, W / 2 - LAY.capW / 2); let y = Math.max(LAY.capTop + sz, Math.min(H - SAFE.b - 40 - lines.length * LAY.rowH, LAY.capTop + sz));
  // a dark smudge behind the words so they read over anything
  const g = c.createLinearGradient(0, y - sz * 1.4, 0, y + lines.length * LAY.rowH); g.addColorStop(0, 'rgba(18,18,21,0)'); g.addColorStop(.3, `rgba(18,18,21,${.55 * fade})`); g.addColorStop(1, `rgba(18,18,21,${.55 * fade})`); c.fillStyle = g; c.fillRect(0, y - sz * 1.4, W, lines.length * LAY.rowH + sz * 2);
  let done = 0; c.save(); c.shadowColor = 'rgba(16,16,19,.95)'; c.shadowBlur = 10;
  for (const ln of lines) { Hand.write(c, ln, x, y, sz, clamp(n - done, 0, 1e9), { al: fade, col: L.col }); done += ln.length + 1; y += LAY.rowH; }
  c.restore();
  if (n >= L.text.length && !G.free) { const tt = UT - L.t0 - L.typeDur; if (tt > .8) { c.globalAlpha = fade * clamp((tt - .8) * 2, 0, .45); Hand.write(c, '▸', x + LAY.capW - 10, y - LAY.rowH * .2, sz * .7, null, { kind: 'pencil' }); c.globalAlpha = 1; } }
}
function drawCounter() {
  if (!G.counter) return; const c = ctx, t = UT - G.wordPop, k = t < .3 ? 1 + .5 * Math.sin(t / .3 * Math.PI) : 1, sz = Math.round(LAY.sz * .62), x = W - 18 - SAFE.r, y = 34 + SAFE.t;
  c.save(); c.globalAlpha = clamp((UT - G.counter) / .5, 0, 1);
  Hand.write(c, 'said out loud today:', x - sz * 2.1, y, sz * .9, null, { kind: 'pencil', align: 'right' });
  c.translate(x - sz * .9, y); c.scale(k, k); Hand.write(c, G.words + '/9', 0, 0, sz * 1.15, null, { col: C.vi, align: 'center' }); c.restore();
}
function drawHint() {
  const h = G.hint; if (!h) return; if (h.done && h.done()) { G.hint = null; return; } const al = clamp((UT - h.t0 - (h.delay || .6)) / .6, 0, 1) * (.6 + .4 * Math.sin(UT * 3));
  if (al <= 0) return; ctx.save(); ctx.shadowColor = 'rgba(16,16,19,1)'; ctx.shadowBlur = 8; Hand.write(ctx, h.text, W / 2, H - SAFE.b - 26, Math.round(LAY.sz * .8), null, { kind: 'pencil', align: 'center', al }); ctx.restore();
}
function drawFreeze() {
  const F = G.freeze, c = ctx, t = UT - F.t0, a = F.a, col = F.col;
  // the frame stops, goes a touch paler, and someone circles the person in chalk
  c.fillStyle = 'rgba(200,196,214,.07)'; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(12,12,15,.35)'; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6);
  const top = TOP[a.id] || 100, cx = sx(a.x), cy = sy(a.y - top * .55 - (a.inWin ? 0 : 0)), rx = 34 * S, ry = top * .62 * S;
  Pen.boil = 1; Pen.line(Pen.oval(cx, cy, rx, ry, 26, 321, .12).concat(Pen.oval(cx, cy, rx * 1.05, ry * 1.03, 8, 322, .1).slice(0, 6)), { w: 4, col, seed: 323, p: clamp(t / .35, 0, 1), j: 1.4 });
  const sz = Math.round(LAY.sz * 1.02), lines = Hand.wrap(c, F.label, sz, Math.min(W - 40, 560)); let w = 0; for (const ln of lines) w = Math.max(w, Hand.width(c, ln, sz));
  const above = cy - ry > SAFE.t + 120 + lines.length * sz, lx = clamp(cx, w / 2 + 18, W - w / 2 - 18), ly = above ? cy - ry - 36 - (lines.length - 1) * sz * 1.05 : SAFE.t + 80;
  const n = clamp((t - .25) * 40, 0, 1e9); let done = 0;
  c.save(); c.shadowColor = 'rgba(16,16,19,1)'; c.shadowBlur = 12;
  lines.forEach((ln, i) => { Hand.write(c, ln, lx, ly + i * sz * 1.05, sz, clamp(n - done, 0, 1e9), { align: 'center', col: i === 0 ? col : COL.chalk }); done += ln.length + 1; });
  c.restore();
  const by = ly + (lines.length - 1) * sz * 1.05 + 12; if (t > .3) Pen.line([lx, by, lerp(lx, cx, .6), lerp(by, cy - ry, .6) - 6, cx + 4, cy - ry - 4], { w: 2.6, col, seed: 324, p: clamp((t - .3) / .3, 0, 1), j: .8 });
}
function drawNote() {
  const N = G.note, c = ctx, t = UT - N.t0, k = ease(clamp(t / .45, 0, 1)), w = Math.min(W - 40, 420), h = Math.min(H * .55, 440), x = W / 2 - w / 2, y = H * .44 - h / 2 + (1 - k) * 60;
  c.fillStyle = `rgba(12,12,15,${.55 * k})`; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = k; c.translate(W / 2, y + h / 2); c.rotate(-.025 + (1 - k) * .2); c.translate(-W / 2, -(y + h / 2));
  Pen.boil = Math.floor(UT * 2); Pen.shape([x, y, x + w, y - 4, x + w + 3, y + h, x - 2, y + h + 3], { kind: 'pencil', w: 1.6, seed: 801, fill: '#d6d2c6', fal: k });
  Pen.line([x + w * .5, y - 2, x + w * .5 + 2, y + h + 1], { kind: 'pencil', w: .8, seed: 802, al: .35 }); // the fold
  const sz = Math.round(clamp(w * .075, 20, 30)), ink = '#46434f'; let yy = y + sz * 1.6, n = Math.max(0, (t - .5) * 22);
  for (const para of N.text) { const ls = Hand.wrap(c, para, sz, w - sz * 2); for (const ln of ls) { Hand.write(c, ln, x + sz, yy, sz, n, { col: ink, kind: 'pencil' }); n -= ln.length + 1; yy += sz * 1.18; } yy += sz * .35; }
  c.restore();
  if (N.typedAt == null && n > 0) N.typedAt = UT;
}
function renderTitle() {
  const c = ctx, cx = W / 2, sz = Math.min(W * .17, H * .11, 100), ty = H * .27; Pen.boil = Math.floor(UT * 3);
  Pen.glow(cx, H * .62, Math.min(W * .8, 380), 240, .15, '246,238,222');
  Hand.write(c, 'dear nobody', cx, ty, sz, null, { align: 'center' }); Hand.write(c, 'dear nobody', cx + .6, ty + .4, sz, null, { align: 'center', al: .5 });
  const tw = Hand.width(c, 'dear nobody', sz); Pen.line([cx - tw * .5, ty + sz * .2, cx + tw * .52, ty + sz * .14], { w: 3.4, col: C.vi, seed: 5, j: 1.2 });
  Hand.write(c, 'episode one: the summer\'s end fair', cx, ty + sz * .8, sz * .34, null, { align: 'center', kind: 'pencil' });
  const k = Math.min(2.3, H / 380), gy = H * .7; c.setTransform(DPR * k, 0, 0, DPR * k, cx * DPR, gy * DPR); Pen.k = DPR * k;
  Pen.line([-100, 0, 100, 0], { w: 2.4, seed: 3, j: .8 }); TV.blinkT -= 1 / 60; if (TV.blinkT < -.12) TV.blinkT = 2 + Math.random() * 3;
  TV.x = -28; TV.f = 1; drawVi2(TV); TT.x = 30; TT.f = -1; drawTater(TT);
  screenT();
  Hand.write(c, 'touch to start', cx, H * .84, Math.max(22, sz * .36), null, { align: 'center', kind: 'pencil', al: .7 + .3 * Math.sin(UT * 2.4) });
  Hand.write(c, 'sound on', cx, H * .84 + Math.max(26, sz * .4), Math.max(17, sz * .26), null, { align: 'center', col: C.vi, al: .85 });
}
const TV = mkActor('vi', 0, { born: true, p: 1 }), TT = mkActor('tater', 0, { born: true, p: 1, face: 'grin', pose: 'jazz' });
function renderEnd() {
  const c = ctx, t = UT - G.endT, k = clamp(t / 1, 0, 1); c.globalAlpha = k; c.drawImage(paper, 0, 0, W, H); c.globalAlpha = 1; if (k < 1) return;
  const cx = W / 2, sz = Math.min(W * .16, H * .1, 96), ty = H * .32, s2 = Math.max(20, LAY.sz * .9); Pen.boil = Math.floor(UT * 3);
  const pk = t < 1.25 ? lerp(1.6, 1, ease(clamp((t - 1) / .25, 0, 1))) : 1;
  Pen.glow(cx, ty, W * .6, 160, .1, '246,238,222');
  c.save(); c.translate(cx, ty); c.scale(pk, pk); Hand.write(c, 'dear nobody', 0, 0, sz, null, { align: 'center' }); Hand.write(c, 'dear nobody', .6, .4, sz, null, { align: 'center', al: .5 }); const tw = Hand.width(c, 'dear nobody', sz); Pen.line([-tw * .5, sz * .2, tw * .52, sz * .14], { w: 3.4, col: C.vi, seed: 5, j: 1.2, p: clamp((t - 1.2) / .4, 0, 1) }); c.restore();
  const row = (s, y, t0, o) => { const n = (t - t0) * 26; if (n > 0) Hand.write(c, s, cx, y, (o && o.sz) || s2, n, Object.assign({ align: 'center' }, o || {})); };
  row('episode one', ty + sz * .85, 1.5, { kind: 'pencil' });
  row('said out loud today: ' + G.words + ' words.', ty + sz * .85 + s2 * 2.2, 2.3, { col: C.vi });
  row('tonight: a whole song?', ty + sz * .85 + s2 * 3.3, 3.4, { kind: 'pencil' });
  row('next: the fair. (and the goat.)', H * .78, 4.6, {});
  if (t > 5.5) Hand.write(c, 'touch to watch again', cx, H * .78 + s2 * 1.6, s2 * .8, null, { align: 'center', kind: 'pencil', al: .55 + .3 * Math.sin(UT * 2.2) });
}

// ---------- go ----------
let last = 0;
function frame(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  for (let i = 0; i < SPEED; i++) { if (state === 'title') { UT += dt; RT += dt; } else update(dt); }
  render(); requestAnimationFrame(frame);
}
addEventListener('resize', resize); resize();
const fontsIn = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('30px "Nanum Pen Script"'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
fontsIn.then(() => { Hand.wc.clear(); requestAnimationFrame(frame); }, () => requestAnimationFrame(frame));
