'use strict';
// chapter three: sunset. under the page.
// birdie has the pencil now, so the new thing you can do is DRAW: drag a finger across a hole and that line is the bridge.
// the place is where the grown-up keeps her eleven crossed-out tries at tonight. halfway through she starts wiping them clean.

const X3 = { start: 20000, tall: 20520, drafts: 21092, safe: 22050, lake: 22270, door: 22256, end: 22232 };
const HOLES = [[20260, 20322], [20760, 20850], [21480, 21596], [21900, 21990]];
const WALL3 = [21330, 21760];
const FLAG3 = [20000, 21010, 21640];
const LABELS = [[20090, 'try 2'], [20420, 'try 4. (the lake was never a car park.)'], [20900, 'try 7'], [21380, 'try 9'], [21800, 'try 10']];
HEADTOP.d1 = 100; HEADTOP.d2 = 112; HEADTOP.tg = 188; WHO_COL.d1 = COL.pencil; WHO_COL.d2 = COL.pencil; WHO_COL.tg = COL.pencil;
GRANT.cam = function* () { }; GRANT.door = function* () { };

function start3() {
  const S = G.S, v = G.vi, t = G.tater, g = G.gus; ITEMS.length = 0;
  S.holes = HOLES.map(h => ({ x0: h[0], x1: h[1], st: null })); S.doodles = []; S.wipeX = X3.start - 900; S.wipeOn = false; S.flag = 0; S.dead = 0; S.deaths = 0; S.stolen = RT - 9; S.lens = 0; S.door = 0;
  S.d1 = mkActor('vi', X3.drafts, { born: true, f: -1, face: 'annoyed' }); S.d1.id = 'd1'; S.d2 = mkActor('vi', X3.drafts + 52, { born: true, f: -1, face: 'sad' }); S.d2.id = 'd2'; S.tg = mkActor('gus', X3.tall, { born: true, f: -1, face: 'grin' }); S.tg.id = 'tg';
  v.born = t.born = g.born = true; v.p = t.p = g.p = 1; v.x = X3.start; t.x = v.x - 56; g.x = v.x - 112; t.follow = g.follow = true; g.onBoard = true; S.gus2 = 'join'; t.pose = 'cam'; G.cam = v.x - G.viewW * .34; G.worldOn = true;
  G.er = { tall: { state: 'off', k: 0, rub: 0, r: 46, need: 200, pos: () => [X3.tall, -110], did: 'the tall gus. gus said thank you.' } };
  WALL3.forEach((wx, i) => { G.er['w' + i] = { state: 'on', k: 0, rub: 0, r: 44, need: 170, pos: () => [wx, -56], did: null, t0: RT, wall: wx }; });
  G.ghosts = {
    cam: { state: 'off', r: 46, pos: () => [G.tater.x + 16 * G.tater.f, -86], draw: null, did: 'looked at tonight through the camcorder.' },
    door: { state: 'off', r: 60, pos: () => [X3.door, -52], draw: (kind, p) => drawDoor(kind, p), did: 'drew a door to tonight.' }
  };
  G.triggers = [
    { x: 20150, run: holeBeat, stop: 20252 }, { x: 20400, run: tallBeat, stop: 20474 }, { x: 20910, run: draftBeat, stop: 21010 },
    { x: X3.safe, run: safeBeat }, { x: X3.end - 70, run: lakeBeat, stop: X3.end }
  ];
  run(opening3);
}

// ---------- the beats ----------
function* opening3() {
  const v = G.vi, t = G.tater, g = G.gus; G.lock = true; yield secs(1);
  yield narr('i took her pencil, and the page tore open. all three of us fell through.');
  t.pose = 'idle'; t.face = 'wide'; yield say(t, 'where ARE we?');
  yield narr('under the page. she tried to draw tonight eleven times. this is where the tries end up.', { gap: .2 });
  yield say(g, 'why is everything crossed out?'); t.pose = 'cam'; t.face = 'grin'; yield say(t, 'nobody talk. this is the best footage of my career.');
  G.lock = false; fresh(); G.hint = { text: 'touch the ground. she walks there.', done: () => G.vi.x > X3.start + 60 };
}
function* holeBeat() {
  const v = G.vi, t = G.tater, S = G.S; fresh(); yield until(() => v.x > 20240);
  yield narr('a hole in the page. but i have her pencil now. and you have a finger.', { gap: 0 });
  G.hint = { text: 'drag your finger across the hole. that line is the bridge.', done: () => !!S.holes[0].st };
  yield until(() => S.holes[0].st); G.stopX = null; yield secs(.5);
  t.face = 'wide'; yield say(t, 'did you just DRAW that?'); v.face = 'smug'; yield say(v, 'apparently i can do that now.'); v.face = 'flat'; t.face = 'grin';
}
function* tallBeat() {
  const g = G.gus, S = G.S, tg = S.tg; fresh(); yield until(() => G.vi.x > 20462); yield narr('try four. the lake is a car park. and gus is...', { gap: 0 });
  yield say(tg, 'sup.'); g.face = 'wide'; yield say(g, 'why is he TALLER than me.'); G.er.tall.state = 'on'; G.er.tall.t0 = RT;
  yield say(tg, 'she remembered you taller, little man.'); g.face = 'annoyed'; yield say(g, 'i am regular sized.'); g.face = 'grin'; G.stopX = null; G.hint = { text: 'rub him out. or leave him. up to you.', done: () => G.er.tall.state !== 'on' || G.vi.x > 20640 };
}
function* draftBeat() {
  const v = G.vi, t = G.tater, g = G.gus, S = G.S, a = S.d1, b = S.d2; fresh(); G.er.tall.state = G.er.tall.state === 'on' ? 'off' : G.er.tall.state;
  yield until(() => v.x > 20990); v.face = 'wide';
  yield narr('and those two are... me. older tries at me.');
  yield say(a, 'oh look. a new one.'); yield say(b, "she'll cross you out too.");
  v.face = 'annoyed'; yield say(v, 'why? what did you two do wrong?');
  yield say(a, 'nothing. we just never get to the lake.'); yield say(b, 'we get to the end of the street. then we turn around.');
  v.face = 'worry'; yield say(v, "i wouldn't do that. tater is waiting for me."); yield secs(.3); yield say(a, "that's what i said.");
  yield secs(.8); Snd.sfx('erase'); t.face = 'wide'; t.pose = 'idle'; t.f = -1; yield say(t, 'birdie. the floor behind us is disappearing.');
  S.wipeOn = true; S.wipeX = v.x - 380; fresh(); v.face = 'wide'; G.stopX = null;
  narr('she is wiping the old tries clean. she wants her pencil back. GO.'); G.hint = { text: 'keep ahead of it. draw. rub. go.', after: RT + 3, done: () => v.x > 21420 };
}
function* safeBeat() { const S = G.S; S.wipeOn = false; S.safe = RT; G.vi.face = 'flat'; G.tater.pose = 'cam'; G.tater.face = 'grin'; fresh(); yield narr("it stopped. it won't wipe this one. this one she kept."); if (G.gus.follow) yield say(G.gus, 'i ran. on purpose. first time ever.'); }
function* lakeBeat() {
  const v = G.vi, t = G.tater, g = G.gus, S = G.S; fresh(); yield until(() => v.x >= X3.end - 8); v.f = 1; S.near = true;
  yield narr('try eleven. tonight. the lake.'); yield narr('every lantern is there. and not one single person.', { gap: .6 });
  t.f = 1; yield say(t, 'hold on. i need a shot of this.');
  G.ghosts.cam.state = 'offer'; G.ghosts.cam.t0 = RT; G.hint = { text: "touch tater's camcorder. look through it.", after: RT + 1.5, done: () => G.ghosts.cam.state !== 'offer' };
  yield until(() => G.ghosts.cam.state === 'done'); S.lens = RT; Snd.sfx('psst'); Music.duck = .25; fresh(); yield secs(1.6);
  yield narr("through the camcorder it isn't a drawing. it's tonight. the real one.");
  v.face = 'worry'; yield narr('the dock. the lanterns. and tater, on her own. waiting.', { gap: .8 });
  t.pose = 'idle'; t.face = 'worry'; yield say(t, "why am i on my own? where are you?"); yield say(v, '...late. i must just be late.');
  yield say(t, 'you are never late. you are early to everything. it is so annoying.'); yield secs(.8);
  fresh(); v.face = 'flat'; yield narr("she can't draw tonight because she doesn't know what it looked like."); yield narr('so i am going to go and see it myself.', { gap: .3 });
  S.lensOff = RT; G.ghosts.door.state = 'offer'; G.ghosts.door.t0 = RT; G.hint = { text: 'touch the door. birdie draws it in.', after: RT + 1.5, done: () => G.ghosts.door.state !== 'offer' };
  yield until(() => G.ghosts.door.state === 'done'); S.door = RT; Snd.sfx('draw'); yield secs(2);
  if (g.follow) yield say(g, 'you can just DRAW doors now?'); v.front = true; v.face = 'smug'; yield say(v, 'watch me.'); yield secs(1.4);
  G.endT = RT; Snd.sfx('page');
}

// ---------- the ground, the holes, the bridges you draw ----------
function strokeY3(pts, x) { for (let i = 0; i < pts.length - 2; i += 2) { const xa = pts[i], xb = pts[i + 2]; if ((x >= xa && x <= xb) || (x >= xb && x <= xa)) { const dx = xb - xa; if (Math.abs(dx) < .5) continue; return lerp(pts[i + 1], pts[i + 3], (x - xa) / dx); } } return 0; }
function ground3(x) { for (const h of G.S.holes) if (h.st && x > h.x0 && x < h.x1) { const e = Math.min(1, (x - h.x0) / 14, (h.x1 - x) / 14); return clamp(strokeY3(h.st, x), -42, 12) * e; } return 0; }
function holeNear(wx) { const v = G.vi; for (const h of G.S.holes) if (!h.st && wx > h.x0 - 50 && wx < h.x1 + 50 && v.x > h.x0 - 150 && v.x < h.x1) return h; return null; }
function draw3Start(wx, wy) { G.S.cur = { pts: [wx, wy], x0: wx, x1: wx }; Snd.sfx('scratch'); }
function draw3Move(wx, wy) { const st = G.S.cur; if (!st) return; const n = st.pts.length; if (Math.hypot(wx - st.pts[n - 2], wy - st.pts[n - 1]) < 5) return; st.pts.push(wx, wy); st.x0 = Math.min(st.x0, wx); st.x1 = Math.max(st.x1, wx); if (n % 8 === 0) Snd.sfx('scratch'); }
function draw3End() {
  const S = G.S, st = S.cur; S.cur = null; if (!st || st.pts.length < 6) return;
  for (const h of S.holes) if (!h.st && st.x0 <= h.x0 + 8 && st.x1 >= h.x1 - 8) { h.st = st.pts; h.t = RT; if (!S.bridged) { S.bridged = true; G.did.push('drew bridges with a stolen pencil.'); } Snd.sfx('glit'); burst(sx((h.x0 + h.x1) / 2), sy(-6), 12); return; }
  st.t = RT; S.doodles.push(st); // not a bridge. a doodle. it fades
}
function update3(dt) {
  const S = G.S, v = G.vi, t = G.tater, g = G.gus;
  // how far she can go: the first hole with no bridge, or scribble still standing
  let lim = X3.end; for (const h of S.holes) if (!h.st && h.x0 - 8 >= v.x - 4) lim = Math.min(lim, h.x0 - 8); for (const id in G.er) { const e = G.er[id]; if (e.wall && e.state !== 'gone' && e.wall - 18 >= v.x - 4) lim = Math.min(lim, e.wall - 18); } G.maxX = lim;
  S.doodles = S.doodles.filter(d => RT - d.t < 2.5);
  if (S.dead) { for (const a of [v, t, g]) a.p = Math.max(0, 1 - (RT - S.dead) / .5);
    if (RT - S.dead > 1.6) { const fx = FLAG3[S.flag]; v.x = fx; t.x = fx - 56; g.x = fx - 112; for (const a of [v, t, g]) a.p = 1; S.dead = 0; S.wipeX = fx - 430; G.lock = false; G.target = null; G.cam = fx - G.viewW * .34; Snd.sfx('draw'); v.face = 'annoyed'; g.face = 'grin'; say(g, S.deaths % 2 ? 'i got rubbed out. it tickles.' : 'again? AGAIN.'); }
    return; }
  for (let i = S.flag + 1; i < FLAG3.length; i++) if (v.x >= FLAG3[i]) S.flag = i;
  if (S.wipeOn) { S.wipeX = Math.max(S.wipeX + 34 * dt, v.x - 400); if (Math.floor(RT * 3) !== S.wt) { S.wt = Math.floor(RT * 3); Snd.sfx('scratch'); }
    const back = Math.min(v.x, g.follow ? g.x : v.x) - 8; v.face = S.wipeX > back - 90 ? 'worry' : 'flat';
    if (S.wipeX >= back) { S.dead = RT; S.deaths++; G.lock = true; G.target = null; rub(g.x, -60, 60, 22); Snd.sfx('erase'); fresh(); hand('(again.)'); } }
}

// ---------- drawing it ----------
function drawDoor(kind, p) { const x = X3.door, pen = kind === 'pencil', d = [x - 22, 0, x - 22, -96, x - 12, -108, x + 12, -108, x + 22, -96, x + 22, 0]; if (!pen) { Pen.fill(d, '#d9d2c0', .22 * p); Pen.glow(x, -50, 80, 90, .2 * p, '246,238,214'); } Pen.line(d, { kind, w: pen ? 1.3 : 3.2, seed: 9601, p }); Pen.dot(x + 13, -48, pen ? 1.2 : 2.2, pen ? COL.pencil : COL.chalk, p); }
function drawDraftBirdie(a, col, sc) { const c = Pen.c, keep = COL.pink; COL.pink = col; a.id = 'vi'; c.save(); c.translate(a.x, 0); c.scale(sc, sc); c.translate(-a.x, 0); c.globalAlpha = .8; drawVi(a); c.restore(); a.id = a === G.S.d1 ? 'd1' : 'd2'; COL.pink = keep; c.globalAlpha = 1; PL([a.x - 26, -8, a.x + 24, -118 * sc], 1, { w: 1.5, seed: 9700 + (a.x | 0), j: 1.3, al: .55 }); PL([a.x + 26, -10, a.x - 22, -116 * sc], 1, { w: 1.5, seed: 9710 + (a.x | 0), j: 1.3, al: .55 }); }
function draw3World() {
  const S = G.S, c = Pen.c, a0 = G.cam - 60, a1 = G.cam + G.viewW + 60; Pen.boil = 1;
  // the old tries: tilted, crossed out, labelled in her writing
  LABELS.forEach((d, i) => { const x = d[0]; if (x < a0 - 240 || x > a1) return; c.save(); c.translate(x, -4); c.rotate(i % 2 ? .06 : -.05);
    if (i === 1) { PL([0, -30, 200, -32], .6, { w: 1.2, seed: 9100 }); for (let k = 0; k < 4; k++) PL([16 + k * 46, -30, 16 + k * 46, -66, 50 + k * 46, -66], .6, { w: 1, seed: 9110 + k }); Hand.write(c, 'P', 150, -90, 26, null, { kind: 'pencil', al: .5 }); }
    else if (i % 2 === 0) house(0, 150, 100, 46, .55, { door: 20, win: [[84, 80, 34, 30, 0]] }); else { tree(60, 150, 50, .5, 9120 + i); tree(150, 110, 38, .5, 9130 + i); }
    PL([-10, -6, 180, -128], .7, { w: 1.6, seed: 9140 + i, j: 1.4, al: .5 }); PL([180, -8, -6, -124], .7, { w: 1.6, seed: 9150 + i, j: 1.4, al: .5 });
    Hand.write(c, d[1], 4, -142, 12, null, { kind: 'pencil', al: .65 }); c.restore(); });
  Pen.boil = Math.floor(RT * 2.5);
  // the ground between the holes
  let x = X3.start - 400; const segs = []; for (const h of S.holes) { segs.push([x, h.x0]); x = h.x1; } segs.push([x, X3.lake + 300]);
  for (const s of segs) for (let q = s[0]; q < s[1]; q += 120) { const e = Math.min(s[1], q + 120); if (e < a0 || q > a1) continue; Pen.line([q, 0, e, 0], { w: 2.5, seed: q | 0, j: .9, al: .92 }); }
  for (const h of S.holes) { if (h.x1 < a0 || h.x0 > a1) continue; for (const ex of [h.x0, h.x1]) { const s = ex === h.x0 ? 1 : -1; PL([ex, 0, ex + s * 5, 14, ex - s * 2, 30, ex + s * 6, 52, ex + s * 2, 80], 1, { w: 1.3, seed: (ex | 0) + 9, j: 1.1, al: .6 }); }
    Pen.fill([h.x0, 2, h.x1, 2, h.x1, 150, h.x0, 150], '#141416', .8);
    if (!h.st && G.vi.x > h.x0 - 150) { const n = 7; for (let i = 0; i < n; i++) { const xa = lerp(h.x0, h.x1, i / n), xb = lerp(h.x0, h.x1, (i + .5) / n); PL([xa, -3, xb, -3], 1, { w: 1, seed: 9800 + i, al: .35 + .25 * Math.sin(RT * 4 - i) }); } } }
  // tall gus, and the older birdies
  if (er('tall') < 1 && Math.abs(X3.tall - G.cam - 100) < 500) { const a = S.tg; c.save(); c.translate(a.x, 0); c.scale(1, 1.5); c.translate(-a.x, 0); c.globalAlpha = .8 * (1 - er('tall')); a.id = 'gus'; a.p = 1; drawLeo(a); a.id = 'tg'; c.restore(); c.globalAlpha = 1; }
  if (X3.drafts > a0 - 100 && X3.drafts < a1 + 60) { drawDraftBirdie(S.d1, COL.gold, .92); drawDraftBirdie(S.d2, COL.blue, 1.12); }
  for (const id in G.er) { const e = G.er[id]; if (!e.wall || e.state === 'gone') continue; const wx = e.wall; if (wx < a0 || wx > a1) continue; for (let k = 0; k < 4; k++) { const pts = []; for (let i = 0; i <= 9; i++) pts.push(wx + (i % 2 ? 15 : -15) + Math.sin(i * 2.3 + k) * 5, -2 - i * 12.5 + k * 2); Pen.line(pts, { kind: 'pencil', w: 2.6, seed: 9400 + (wx | 0) + k * 5, j: 1.3, al: 1 - e.k * .85 }); } }
  FLAG3.forEach((fx, i) => { if (!i || fx < a0 || fx > a1) return; const on = S.flag >= i; PL([fx, 0, fx, -64], 1, { w: 1.4, seed: fx }); Pen.line([fx, -64, fx + 20, -57, fx, -50], { w: on ? 2.4 : 1.2, kind: on ? 'chalk' : 'pencil', col: on ? COL.pink : null, seed: fx + 1, j: .3 }); });
  // try eleven: the lake. through the camcorder it is the real one
  if (X3.lake - 100 < a1) { const lx = X3.lake, L = S.lens ? clamp((RT - S.lens) / 1.2, 0, 1) * (S.lensOff ? 1 - clamp((RT - S.lensOff) / 1.2, 0, 1) * .55 : 1) : 0;
    PL([lx - 16, -30, lx + 132, -32], 1, { w: 1.4, seed: 9500 }); for (let i = 0; i < 4; i++) Pen.line([lx + i * 7, -22 + i * 5, lx + 122 - i * 10, -21 + i * 5], { kind: L > .5 ? 'chalk' : 'pencil', col: L > .5 ? COL.blue : null, w: 1, seed: 9510 + i, al: .6 });
    PL([lx + 20, -30, lx + 20, -40, lx + 84, -41, lx + 84, -30], 1, { w: 1.4, seed: 9530 }); // the dock
    for (let i = 0; i < 7; i++) { const ox = lx + 2 + i * 19 + (i % 2) * 5, oy = -96 - (i % 3) * 28 - Math.sin(RT * .8 + i) * 3; if (L > 0) Pen.glow(ox, oy, 20, 20, .34 * L, '246,238,214'); Pen.line(Pen.oval(ox, oy, 6, 7, 9, 9520 + i, .1), { kind: L > .5 ? 'chalk' : 'pencil', col: L > .5 ? COL.gold : null, close: true, w: L > .5 ? 1.8 : 1.2, seed: 9520 + i }); }
    if (L > 0) { const m = S.mini || (S.mini = mkActor('tater', 0, { born: true, f: -1, face: 'sad', pose: 'idle' })); m.x = lx + 56; m.y = -41; m.p = 1; c.save(); c.globalAlpha = L; c.translate(m.x, m.y); c.scale(.62, .62); c.translate(-m.x, -m.y); const k0 = Pen.k; Pen.k = k0 * .62; drawTater(m); Pen.k = k0; c.restore(); c.globalAlpha = 1; Pen.glow(lx + 72, -50, 16, 16, .4 * L, '246,238,214'); Pen.line(Pen.oval(lx + 72, -50, 4, 5, 8, 9540, .1), { close: true, w: 1.6, col: COL.gold, seed: 9540, al: L }); }
    if (S.door) drawDoor('chalk', clamp((RT - S.door) / 1.4, 0, 1)); }
}
function draw3Front() { const S = G.S; Pen.boil = Math.floor(RT * 5); for (const h of S.holes) if (h.st) Pen.line(h.st, { w: 3.8, seed: (h.x0 | 0) + 3, j: .5 }); for (const d of S.doodles) Pen.line(d.pts, { w: 3, seed: (d.pts[0] | 0) + 3, j: .5, al: 1 - (RT - d.t) / 2.5 }); if (S.cur && S.cur.pts.length >= 4) Pen.line(S.cur.pts, { w: 3.6, seed: 5, j: .5, al: .85 }); }
function draw3Wipe() { // screen space: behind them the page is wiped back to blank paper
  const S = G.S, c = ctx, wx = sx(S.wipeX); if (wx < -40) return;
  c.save(); c.beginPath(); c.rect(0, 0, wx, H); c.clip(); c.drawImage(paper, 0, 0, W, H); c.restore();
  Pen.glow(wx, GY - 80 * K, 46 * K, 330 * K, .16, '225,222,240'); Pen.boil = Math.floor(RT * 9);
  if (S.wipeOn) for (let i = 0; i < 16; i++) { const r = mulberry(hashN(Pen.boil * 31 + i)), y = r() * H, L = (14 + r() * 26) * K; Pen.line([wx - L * .3, y, wx + L, y - L * .5], { kind: 'pencil', w: 2.2, seed: i, still: true, al: .5 * r() + .2 }); }
}
function draw3Lens() { // the camcorder's frame around everything
  const S = G.S, c = ctx; if (!S.lens) return; const L = clamp((RT - S.lens) / .6, 0, 1) * (S.lensOff ? 1 - clamp((RT - S.lensOff) / 1, 0, 1) : 1); if (L <= 0) return;
  const m = 22, t0 = SAFE.t + 62, b0 = GY + 18 * K, q = 34; Pen.boil = Math.floor(RT * 2);
  for (const [x, y, dx, dy] of [[m, t0, 1, 1], [W - m, t0, -1, 1], [m, b0, 1, -1], [W - m, b0, -1, -1]]) Pen.line([x + dx * q, y, x, y, x, y + dy * q], { w: 2.6, seed: 9900 + x + y, j: .3, al: L });
  if (Math.sin(RT * 4.2) > -.2) Pen.dot(m + 16, t0 + 22, 5, COL.red, L); Hand.write(c, 'REC   9:47 PM', m + 30, t0 + 30, Math.round(LAY.sz * .8), null, { col: COL.red, al: L });
}

QUICK.tall = () => { const g = G.gus; g.face = 'grin'; say(g, 'thank you. he was freaking me out.'); };
