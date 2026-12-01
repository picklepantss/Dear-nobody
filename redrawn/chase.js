'use strict';
// chapter three: under the page. the chase.
// this is the part you PLAY. birdie runs by herself. you have her pencil and your eraser.
//   drag a finger on the page  -> you draw a chalk line. she can walk on it. it costs pencil.
//   rub a scribble            -> it goes.
//   behind her, the page is being wiped clean. if the wipe reaches her, she is rubbed out,
//   and drawn again at the last flag. ("again." is what the hand says. it is also how you lose.)
// birdie is careful: she stops at an edge or a wall and waits for you. the danger is never a hidden
// jump, it is always the clock coming up behind her.

const C3 = { x0: 20000, run: 52, wipe: 36, lead: 250, inkLen: 300, step: 15 };
// the ground, in pieces. y is how high the piece is (up is negative). anything not listed is a hole.
const PLAT = [
  [19700, 20300, 0], [20350, 20800, 0], [20880, 21250, 0], [21250, 21500, -46], [21500, 21900, 0],
  [22010, 22400, 0], [22250, 22400, -74, 1], // an upper shelf: optional, a pencil stub lives up there
  [22480, 22700, -40], [22700, 23100, 0], [23340, 23800, 0]
];
const WALLS = [20610, 21395, 22130, 22215, 22905];
const STUBS = [[21110, -52], [21700, -52], [22330, -126], [22800, -52], [23040, -52]];
const FLAGS = [20000, 20890, 21510, 22705];
const END3 = 23560;
const DRAFTS = [[20470, 'draft 2'], [21060, 'draft 4. the lake was a car park?'], [21640, 'draft 6'], [22560, 'draft 9. gus was never that tall.'], [22960, 'draft 10']];

function start3() {
  const S = G.S, v = G.vi; S.strokes = []; S.ink = 1; S.wipeX = C3.x0 - 600; S.wipeOn = false; S.flag = 0; S.dead = 0; S.deaths = 0; S.t0 = RT; S.done = 0; S.cur = null; S.got = {}; S.taught = 0;
  v.born = true; v.p = 1; v.x = C3.x0; v.y = 0; v.f = 1; v.vy = 0; G.lock = true; G.worldOn = true; G.worldAl = 1;
  G.er = {}; WALLS.forEach((wx, i) => { G.er['w' + i] = { state: 'on', k: 0, rub: 0, r: 42, need: 190, pos: () => [wx, -52], did: null, t0: RT, wall: wx }; });
  run(intro3);
}
function* intro3() {
  const S = G.S; S.hold = true; yield secs(.8);
  yield narr('i took her pencil. the page opened up under me.');
  yield narr('this is where she keeps the drafts. all eleven tries at tonight.', { gap: .2 });
  S.hold = false; G.hint = { text: 'drag your finger across the hole. draw her a bridge.', done: () => G.vi.x > 20360 };
  yield until(() => G.vi.x > 20360); fresh();
  yield narr('you draw. i run. good system.', { gap: 0 });
  G.hint = { text: 'rub the scribble out of her way.', done: () => G.er.w0.state === 'gone' };
  yield until(() => G.vi.x > 20790); fresh();
  S.wipeOn = true; S.wipeX = G.vi.x - 330; Snd.sfx('erase'); G.vi.face = 'wide';
  yield narr('something is wiping the page clean behind me. GO.', { gap: 0 });
  G.hint = { text: 'the pencil runs out. the little stubs fill it up.', after: RT + 5, done: () => G.vi.x > 21300 };
  yield until(() => G.vi.x > 21180); fresh(); G.vi.face = 'flat'; yield narr('a wall. draw me a ramp.', { gap: 0 });
  yield until(() => G.vi.x > 22020); fresh(); yield narr('two scribbles. she really did not want anyone down here.', { gap: 0 });
  yield until(() => G.vi.x > 22720); fresh(); yield narr('nearly through. save some pencil. i can see a big one.', { gap: 0 });
  yield until(() => S.done);
  fresh(); S.wipeOn = false; G.vi.face = 'soft';
  yield narr('and there it was. draft eleven. the lake.'); yield narr("it's empty. she never drew anyone in it.", { gap: 1.2 });
  G.endT = RT; Snd.sfx('page');
}

// ---------- where she can stand ----------
function strokeY(st, x) { const p = st.pts; for (let i = 0; i < p.length - 2; i += 2) { const xa = p[i], xb = p[i + 2]; if ((x >= xa && x <= xb) || (x >= xb && x <= xa)) { const dx = xb - xa; if (Math.abs(dx) < .5) continue; const t = (x - xa) / dx; return lerp(p[i + 1], p[i + 3], t); } } return null; }
// the best footing at x for someone whose feet are at y: the highest thing she can step up onto, else the nearest thing below
function footing(x, y) {
  let up = null, down = null; const take = sy => { if (sy >= y - C3.step) { if (sy <= y + 4) { if (up == null || sy < up) up = sy; } else if (down == null || sy < down) down = sy; } };
  for (const p of PLAT) if (x >= p[0] && x <= p[1]) take(p[2]);
  for (const st of G.S.strokes) { const sy = strokeY(st, x); if (sy != null) take(sy); }
  return up != null ? up : down;
}
const solidAbove = (x, y) => PLAT.some(p => !p[3] && x >= p[0] && x <= p[1] && p[2] < y - C3.step); // a cliff face in the way
const wallAt = (x0, x1) => { for (const id in G.er) { const e = G.er[id]; if (e.wall && e.state !== 'gone' && e.wall - 12 > x0 - 1 && e.wall - 12 <= x1) return true; } return false; };

function update3(dt) {
  const S = G.S, v = G.vi;
  S.ink = Math.min(1, S.ink + dt * .028);
  if (S.dead) { // rubbed out. drawn again at the last flag
    v.p = Math.max(0, 1 - (RT - S.dead) / .5);
    if (RT - S.dead > 1.5) { const fx = FLAGS[S.flag]; v.x = fx; v.y = footing(fx, 0) || 0; v.vy = 0; v.p = 1; G.drawVi = 0; S.dead = 0; S.strokes = S.strokes.filter(st => st.x1 > fx + 40); S.ink = Math.max(S.ink, .7); S.wipeX = fx - (S.wipeOn ? 300 : 600); Snd.sfx('draw'); G.cam = v.x - G.viewW * .3; v.face = 'annoyed'; S.redrawn = RT; }
    return;
  }
  if (S.redrawn && RT - S.redrawn > 1.2) { v.face = 'flat'; S.redrawn = 0; }
  // run
  let moving = false;
  if (!S.hold && !S.done) {
    const nx = v.x + C3.run * dt, f = footing(nx, v.y), grounded = footing(v.x, v.y) != null && Math.abs(footing(v.x, v.y) - v.y) < 5;
    const blocked = wallAt(v.x, nx + 4) || solidAbove(nx + 6, v.y) || (grounded && f == null);
    if (!blocked) { v.x = nx; moving = true; }
    S.stuck = blocked ? (S.stuck || RT) : 0;
  }
  // feet
  const f = footing(v.x, v.y);
  if (f == null) { v.vy += 620 * dt; v.y += v.vy * dt; if (v.y > 260) die3(); }
  else if (f > v.y + 4) { v.vy += 620 * dt; v.y = Math.min(f, v.y + v.vy * dt); if (v.y >= f) { v.vy = 0; kick(v, -.18); } }
  else { v.y = approach(v.y, f, dt * 160); v.vy = 0; }
  if (moving && !v.moving) kick(v, -.05); v.moving = moving; v.vx = moving ? C3.run : 0; v.f = 1;
  if (moving) { const st = Math.floor(v.ph / Math.PI); if (st !== v.st) { v.st = st; if (Snd.a && Snd.on) Snd.noise(.05, .028, 240 + Math.random() * 80, 1.4); } }
  v.face = S.redrawn ? 'annoyed' : S.wipeOn && v.x - S.wipeX < 110 ? 'worry' : S.stuck && RT - S.stuck > .4 ? 'wide' : v.face === 'worry' || v.face === 'wide' ? 'flat' : v.face;
  // stubs and flags
  STUBS.forEach((s, i) => { if (!S.got[i] && Math.abs(s[0] - v.x) < 16 && Math.abs(s[1] - (v.y - 50)) < 46) { S.got[i] = RT; S.ink = Math.min(1, S.ink + .5); Snd.sfx('glit'); burst(sx(s[0]), sy(s[1]), 10); } });
  for (let i = S.flag + 1; i < FLAGS.length; i++) if (v.x >= FLAGS[i]) { S.flag = i; S.flagT = RT; Snd.sfx('tick'); }
  if (!S.done && v.x >= END3) { S.done = RT; Snd.sfx('glit'); }
  // the wipe. it never falls too far behind, so it is always a threat
  if (S.wipeOn) { S.wipeX = Math.max(S.wipeX + C3.wipe * dt, v.x - C3.lead - 90); if (Math.floor(RT * 3) !== S.wt) { S.wt = Math.floor(RT * 3); if (S.wipeX > G.cam - 30) Snd.sfx('scratch'); } if (S.wipeX >= v.x - 6) die3(); }
  S.strokes = S.strokes.filter(st => st.x1 > S.wipeX - 40);
}
function die3() { const S = G.S, v = G.vi; if (S.dead) return; S.dead = RT; S.deaths++; S.cur = null; rub(v.x, v.y - 50, 60, 22); Snd.sfx('erase'); fresh(); hand('(again.)'); }

// ---------- your finger ----------
function draw3Start(wx, wy) { const S = G.S; if (S.ink <= .01 || S.dead) { S.dry = RT; return; } S.cur = { pts: [wx, wy], x0: wx, x1: wx, len: 0 }; S.strokes.push(S.cur); if (S.strokes.length > 14) S.strokes.shift(); Snd.sfx('scratch'); }
function draw3Move(wx, wy) {
  const S = G.S, st = S.cur; if (!st) return; const n = st.pts.length, d = Math.hypot(wx - st.pts[n - 2], wy - st.pts[n - 1]); if (d < 5) return;
  const cost = d / C3.inkLen; if (S.ink < cost) { S.cur = null; S.dry = RT; Snd.sfx('tick'); return; }
  S.ink -= cost; st.pts.push(wx, wy); st.len += d; st.x0 = Math.min(st.x0, wx); st.x1 = Math.max(st.x1, wx); if (Math.floor(st.len / 22) !== st.sn) { st.sn = Math.floor(st.len / 22); Snd.sfx('scratch'); }
}

// ---------- drawing it ----------
function draw3World() {
  const S = G.S, c = Pen.c, a0 = G.cam - 40, a1 = G.cam + G.viewW + 40;
  // the old drafts, behind everything: tilted, crossed out, labelled
  DRAFTS.forEach((d, i) => { const x = d[0]; if (x < a0 - 260 || x > a1 + 60) return; c.save(); c.translate(x, -4); c.rotate((i % 2 ? .07 : -.06)); Pen.boil = 1;
    if (i % 3 === 0) house(0, 150, 100, 46, .55, { door: 20, win: [[84, 80, 34, 30, 0]] }); else if (i % 3 === 1) { PL([0, -30, 190, -32], .6, { w: 1.2, seed: 9100 + i }); for (let k = 0; k < 4; k++) PL([20 + k * 44, -30, 20 + k * 44, -64, 52 + k * 44, -64], .6, { w: 1, seed: 9110 + k }); } else { tree(60, 150, 50, .5, 9120 + i); tree(140, 110, 38, .5, 9130 + i); }
    PL([-10, -6, 170, -128], .7, { w: 1.6, seed: 9140 + i, j: 1.4, al: .6 }); PL([170, -8, -6, -124], .7, { w: 1.6, seed: 9150 + i, j: 1.4, al: .6 });
    Hand.write(c, d[1], 4, -140, 12, null, { kind: 'pencil', al: .6 }); c.restore(); });
  Pen.boil = Math.floor(RT * 2.5);
  // the ground, and the torn edges of the holes
  for (const p of PLAT) { if (p[1] < a0 || p[0] > a1) continue; const y = p[2];
    Pen.line([p[0], y, p[1], y], { w: p[3] ? 2 : 2.6, seed: p[0] | 0, j: .9, al: .95 });
    if (p[3]) { PL([p[0], y, p[0] + 6, y + 9], 1, { w: 1, seed: p[0] + 5, al: .6 }); PL([p[1], y, p[1] - 6, y + 9], 1, { w: 1, seed: p[0] + 6, al: .6 }); continue; }
    for (const ex of [p[0], p[1]]) { const other = PLAT.find(q => q !== p && !q[3] && Math.abs((ex === p[0] ? q[1] : q[0]) - ex) < 2); const yb = other ? other[2] : y + 150; if (other && other[2] <= y) continue; const s = ex === p[0] ? 1 : -1; Pen.line([ex, y, ex + s * 2, lerp(y, yb, .3), ex - s * 2, lerp(y, yb, .65), ex + s, yb], { w: other ? 2.4 : 1.6, seed: (ex | 0) + 9, j: 1.1, al: other ? .9 : .55 }); }
  }
  // flags: where she gets drawn again
  FLAGS.forEach((fx, i) => { if (!i || fx < a0 || fx > a1) return; const on = S.flag >= i, k = on && S.flagT ? Math.sin(clamp((RT - S.flagT) * 4, 0, Math.PI)) * 4 : 0; PL([fx, 0, fx, -64 - k], 1, { w: 1.4, seed: fx }); Pen.line([fx, -64 - k, fx + 20, -57 - k, fx, -50 - k], { w: on ? 2.4 : 1.2, kind: on ? 'chalk' : 'pencil', col: on ? COL.pink : null, seed: fx + 1, j: .3 }); });
  // pencil stubs
  STUBS.forEach((s, i) => { if (S.got[i] || s[0] < a0 || s[0] > a1) return; const y = s[1] + Math.sin(RT * 2.4 + i) * 3; Pen.glow(s[0], y, 22, 22, .16, '236,233,246'); c.save(); c.translate(s[0], y); c.rotate(-.5); Pen.line([-9, -3, 7, -3, 12, 0, 7, 3, -9, 3], { close: true, w: 1.8, seed: 9300 + i, j: .2 }); Pen.line([-9, -3, -13, -3, -13, 3, -9, 3], { w: 1.8, col: COL.lav, seed: 9310 + i, j: .2 }); c.restore(); });
  // the scribbles in her way
  for (const id in G.er) { const e = G.er[id]; if (!e.wall || e.state === 'gone') continue; const x = e.wall; if (x < a0 || x > a1) continue; const al = 1 - e.k * .85;
    for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 9; i++) pts.push(x + (i % 2 ? 15 : -15) + Math.sin(i * 2.3 + k) * 5, -2 - i * 12.5 + k * 2); Pen.line(pts, { kind: 'pencil', w: 2.6, seed: 9400 + (x | 0) + k * 5, j: 1.3, al }); } }
  // the lake at the end: draft eleven, nobody in it
  if (END3 - 200 < a1) { const lx = END3 + 40; PL([lx, -30, lx + 190, -32], 1, { w: 1.4, seed: 9500 }); for (let i = 0; i < 4; i++) PL([lx + 14 + i * 9, -20 + i * 5, lx + 170 - i * 14, -19 + i * 5], 1, { w: 1, seed: 9510 + i, al: .6 }); for (let i = 0; i < 6; i++) { const ox = lx + 20 + i * 30, oy = -100 - (i % 3) * 26 - Math.sin(RT * .8 + i) * 3; PL(Pen.oval(ox, oy, 6, 7, 9, 9520 + i, .1), 1, { close: true, w: 1.2, seed: 9520 + i }); } }
}
function draw3Front() { // her lines, in chalk. drawn after the people so a bridge reads as a thing
  const S = G.S; Pen.boil = Math.floor(RT * 5);
  for (const st of S.strokes) if (st.pts.length >= 4) Pen.line(st.pts, { w: 3.6, seed: (st.pts[0] | 0) + 3, j: .5, al: st === S.cur ? .8 : 1 });
}
function draw3Wipe() { // screen space: the page behind her, wiped back to blank paper
  const S = G.S, c = ctx; if (!S.wipeOn && S.wipeX < G.cam - 100) return; const wx = sx(S.wipeX); if (wx < -40) return;
  c.save(); c.beginPath(); c.rect(0, 0, wx, H); c.clip(); c.drawImage(paper, 0, 0, W, H); c.restore();
  Pen.glow(wx, GY - 80 * K, 46 * K, 330 * K, .16, '225,222,240'); Pen.boil = Math.floor(RT * 9);
  for (let i = 0; i < 16; i++) { const r = mulberry(hashN(Pen.boil * 31 + i)), y = r() * H, L = (14 + r() * 26) * K; Pen.line([wx - L * .3, y, wx + L, y - L * .5], { kind: 'pencil', w: 2.2, seed: i, still: true, al: .5 * r() + .2 }); }
  const dng = clamp(1 - (G.vi.x - S.wipeX) / 150, 0, 1); if (dng > 0) { c.fillStyle = `rgba(240,143,176,${.07 * dng * (.6 + .4 * Math.sin(RT * 10))})`; c.fillRect(0, 0, W, H); }
}
function draw3Hud() {
  const S = G.S, c = ctx; if (S.dry && RT - S.dry < .9) Hand.write(c, 'no pencil left. wait, or grab a stub.', W / 2, SAFE.t + 70, Math.round(LAY.sz * .72), null, { kind: 'pencil', align: 'center', al: 1 - (RT - S.dry) / .9 });
  if (S.stuck && RT - S.stuck > .5 && !S.dead && !S.hold) { const v = G.vi; Hand.write(c, '!', sx(v.x) + 4, sy(v.y - HEADTOP.vi - 8), LAY.sz * 1.1, null, { align: 'center', col: COL.pink, al: .6 + .4 * Math.sin(RT * 9) }); }
}
function end3Rows(row, sz, t) {
  const S = G.S, secsRun = Math.round((S.done - S.t0)); row('under the page.', {}, 0); row('rubbed out ' + S.deaths + (S.deaths === 1 ? ' time.' : ' times.') + ' drawn again every time.', {}, 1.4, sz * .86);
  row('this is a test of the chase. the real chapter will be longer, with tater and gus in it.', { kind: 'pencil' }, 3, sz * .8); return 5;
}
