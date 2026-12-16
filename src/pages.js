'use strict';
// The cover is a live shot on the same street as the rest of the game.
function prepareCover() {
  state = 'title';
  Music.bpm = 60;
  newGame();
  G.worldAl = 1;
  G.view = { at: 2069 };
  G.lamp.t = -8;
  for (const it of ITEMS) {
    const middle = it.x0 > 1800 && it.x0 < 2350;
    it.r = middle && it.z > 50 ? 0 : 1;
  }
  G.cleo = mkActor('cleo', 2039, { born: true, face: 'smile', pose: 'look' });
  G.jess = mkActor('jess', 2099, { born: true, face: 'grin', pose: 'talk', f: -1 });
  G.cleo.gaze = { who: G.jess };
  G.jess.gaze = { who: G.cleo };
  camNow();
}
function stepCover() {
  for (const a of [G.cleo, G.jess]) stepActor(a, Math.min(FDT, 0.05));
}
function enterFromCover() {
  const { leaves, marks } = G.night;
  const sketch = G.sketch;
  startWalk(URLQ.has('night'));
  Object.assign(G.night, { leaves, marks, cruise: true });
  G.sketch = sketch;
}
function startWalk(late) {
  state = 'play';
  Music.start();
  Music.duck = 1;
  Snd.sfx('page');
  newGame();
  if (late) {
    skipTo('story');
    for (const t of G.triggers) if (t.x <= X.plant) t.fired = true;
    G.target = null;
    G.cleo.x = 1850;
    G.jess.x = 1811;
    for (const it of ITEMS) if (it.x0 < 2050) it.r = 1;
    run(pizzaWalk);
    camNow();
  }
}
function label(text, x, y, size, col = COL.chalk, max = W - 28) {
  const sz = Math.min(size, (size * max) / Math.max(1, Hand.width(ctx, text, size)));
  ctx.save();
  ctx.shadowColor = '#17171c';
  ctx.shadowBlur = 6;
  Hand.write(ctx, text, x, y + sz * 0.28, sz, null, { col, align: 'center' });
  ctx.restore();
  return Hand.width(ctx, text, sz);
}
function linkWord(text, x, y, sz, col, max) {
  const w = label(text, x, y, sz, col, max);
  Pen.line([x - w * 0.5, y + sz * 0.52, x + w * 0.48, y + sz * 0.46], { w: 1.7, col, seed: 28, al: 0.83 });
}
function renderTitle() {
  const sz = Math.min(W * 0.185, H * 0.145, 130);
  const cy = H * 0.204;
  const shade = ctx.createLinearGradient(0, 0, 0, H * 0.52);
  shade.addColorStop(0, 'rgba(19,19,26,0)');
  shade.addColorStop(0.61, 'rgba(19,19,26,.31)');
  shade.addColorStop(1, 'rgba(19,19,26,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H * 0.52);
  ctx.save();
  ctx.translate(W / 2, cy);
  ctx.rotate(-0.047);
  Pen.glow(0, 0, sz * 3, sz * 1.2, 0.8, '17,19,45');
  const tw = label('dear nobody', 0, 0, sz, COL.chalk, W * 0.85);
  label('dear nobody', 0.65, 0.2, sz, COL.chalk, W * 0.85);
  Pen.line([-tw * 0.49, sz * 0.5, -tw * 0.17, sz * 0.43, tw * 0.22, sz * 0.42, tw * 0.52, sz * 0.46], { col: COL.green, seed: 123, w: 3.4, j: 1 });
  Pen.line([tw * 0.39, sz * 0.52, -tw * 0.26, sz * 0.51], { col: COL.green, seed: 72, w: 1.6 });
  const mark = Math.min(sz * 0.19, (W - tw) * 0.19);
  for (const side of [-1, 1]) {
    const x = (tw * 0.5 + mark) * side,
      y = -sz * 0.29;
    Pen.line(
      [
        x,
        y - mark,
        x + 0.2 * mark,
        y - 0.19 * mark,
        x + 0.8 * mark,
        y,
        x + 0.2 * mark,
        y + 0.13 * mark,
        x,
        y + mark,
        x - 0.2 * mark,
        y + 0.16 * mark,
        x - 0.76 * mark,
        y,
        x - 0.2 * mark,
        y - 0.19 * mark
      ],
      { w: 2.1, close: true, col: LIT, seed: side + 2 }
    );
    Pen.dot(x - mark * 0.94, y - mark * 0.92, 1.7, LIT);
  }
  ctx.restore();
  label('friday, just after seven', W / 2, cy + sz * 0.85, Math.min(sz * 0.36, 36), LIT);

  const p = G.night.leaves[0];
  const teaser = p?.reply || (G.sketch ? 'now draw on me. i dare you.  – j' : 'draw in the sky. i’ll finish it.  – j');
  const ty = H - SAFE.b - Math.max(75, H * 0.145);
  label(teaser, W / 2, ty, clamp(W * 0.07, 21, 32), COL.blue, W * 0.9);
  linkWord('start walking →', W / 2, H - SAFE.b - Math.max(33, H * 0.079), clamp(W * 0.094, 28, 46), COL.green);
  if (book.saved) diaryTab('last night');
  if (book.checkpoint) linkWord('continue', W / 2, SAFE.t + 28, 24, LIT, W * 0.3);
  soundTab();
}
function soundTab() {
  const x = SAFE.l + 28,
    y = SAFE.t + 26;
  label('♪', x, y, 34, COL.chalk);
  if (!Snd.on) Pen.line([x - 10, y + 10, x + 10, y - 10], { col: COL.chalk, w: 2.1, seed: 11 });
}
function diaryTab(text = 'diary') {
  const y = SAFE.t + 28,
    x = W - SAFE.r - 39;
  linkWord(text, x - (text === 'diary' ? 0 : 12), y, 27, COL.blue, 89);
}
function drawPageControls() {
  if (G.cue) drawCue();
  drawCandid();
  if (G.night.lookout) {
    if (G.night.stay) linkWord('head home →', W / 2, H - SAFE.b - 34, 30, COL.green);
    if (skyPages().length && !G.played) label('tap a drawing to hear it', W / 2, H - SAFE.b - (G.night.stay ? 78 : 34), 24, COL.blue);
  } else if (!G.cue && !G.margin && !G.curfew) {
    if (!G.lock) linkWord(G.night.cruise ? 'stop' : 'walk →', W - SAFE.r - 47, H - SAFE.b - 30, 26, COL.green, 78);
    else if (canFlip()) linkWord('skip »', W - SAFE.r - 46, H - SAFE.b - 30, 23, COL.pencil, 74);
  }
  if (G.night.earbuds) drawBuds();
  if (nearWater()) linkWord('slip through the gate', W / 2, H - SAFE.b - (W < 560 ? 62 : 30), 26, COL.blue);
  if (G.margin) drawMargin();
  diaryTab('diary');
}
function tyStart() {
  return H - SAFE.b - Math.max(62, H * 0.11);
}
function pageDown(x, y, id) {
  const n = G.night;
  if (state === 'title') {
    if (book.checkpoint && Math.abs(x - W / 2) < Math.min(W * 0.15, 68) && y < SAFE.t + 56) return resumeWalk();
    if (book.saved && x > W - 112 - SAFE.r && y < SAFE.t + 56) openBook(true);
    else if (y > tyStart() || !penDown(x, y, id)) enterFromCover();
    return true;
  }
  if (x > W - SAFE.r - 139 && x <= W - SAFE.r - 95 && y < SAFE.t + 56) {
    snap();
    return true;
  }
  if (x > W - 95 - SAFE.r && y < SAFE.t + 56) {
    openBook();
    return true;
  }
  if (G.margin) {
    marginDown(x, y, id);
    if (G.margin.drag || G.margin.p.cross) return true;
  }
  if (n.water) {
    waterDown(x, y, id);
    return true;
  }
  if (n.lookout && y > H - SAFE.b - 72) {
    if (n.stay) n.stay = false;
    return true;
  }
  if (n.earbuds && y > H - SAFE.b - 64) {
    n.passBuds = true;
    return true;
  }
  if (!G.margin && !G.cue && x > W - SAFE.r - 97 && y > H - SAFE.b - 59) {
    if (!G.lock) toggleWalk();
    else flipScene();
    return true;
  }
  if (tapCandid(x, y)) return true;
  if (penDown(x, y, id)) return true;
  if (G.cue) {
    activateCue();
    return true;
  }
  if (!G.lock && poolTap(x, y)) return true;
  if (G.lock) return true;
  if (playStreet(...toWorld(x, y))) return true;
  n.cruise = false;
  return false;
}
function pageKey(code) {
  const n = G.night;
  if (G.pen || G.margin?.drag) return true;
  if (book.open) {
    if (book.page.key === 'snap' && code === 'KeyT') {
      writeCaption();
      return true;
    }
    if (['Escape', 'KeyB', 'Enter'].includes(code)) closeBook();
    else if (!book.drag) {
      if (code === 'KeyZ') undoInk();
      if (code === 'KeyE') book.rub = !book.rub;
      if (code === 'KeyR') {
        book.read = !book.read;
        book.scroll = 0;
      }
      if (code === 'KeyS') savePNG();
      if (code === 'ArrowLeft' || code === 'ArrowRight') changePage(book.index + (code === 'ArrowLeft' ? -1 : 1));
      if (code === 'ArrowDown' || code === 'ArrowUp')
        book.scroll = clamp(book.scroll + (code === 'ArrowUp' ? -1 : 1) * H * 0.55, 0, paperLayout().overflow);
      if (code === 'Space' && book.page.key !== 'snap') {
        const l = paperLayout();
        bookDown(l.x + 65 * l.k, l.y + 142 * l.k, -1);
        bookMove(l.x + ((book.page.width || 275) + 59) * l.k, l.y + 137 * l.k, -1);
        bookUp(-1);
      }
    }
    return true;
  }
  if (state === 'title') {
    if (code === 'KeyC' && book.checkpoint) return resumeWalk();
    if (code === 'KeyB' && book.saved) openBook(true);
    else if (code === 'Enter' || code === 'Space') enterFromCover();
    return code !== 'KeyM';
  }
  if (code === 'KeyC') {
    snap();
    return true;
  }
  if (code === 'KeyB') {
    openBook();
    return true;
  }
  if (G.curfew && code === 'Space') {
    rewriteRule();
    return true;
  }
  if (G.margin && code === 'Space') {
    const { x, y } = marginLayout();
    marginDown(x, y, -1);
    marginUp(-1);
    return true;
  }
  if (n.water) {
    if (code === 'Enter' || code === 'Escape') n.water = null;
    return code !== 'KeyM';
  }
  if (G.cue && ['Enter', 'Space'].includes(code)) {
    activateCue();
    return true;
  }
  if (n.earbuds && code === 'Space') {
    connectStreet(defaultWire());
    return true;
  }
  if (n.earbuds && code === 'Enter') {
    n.passBuds = true;
    return true;
  }
  if (n.stay && code === 'Enter') {
    n.stay = false;
    return true;
  }
  if (code === 'KeyF') {
    flipScene();
    return true;
  }
  if (code === 'Enter' && !G.lock) {
    toggleWalk();
    return true;
  }
  if (code === 'KeyE' && nearWater()) {
    enterPool();
    return true;
  }
  if (code === 'Space') {
    hopStreet();
    return true;
  }
  if (code === 'KeyE' && !G.lock && n.lou && Math.abs(n.lou.x - G.cleo.x) < 90) return petCat(n.lou.x, -10);
  return false;
}

function toggleWalk() {
  G.night.cruise = !G.night.cruise;
  G.target = G.ptr = null;
  G.night.aim = null;
}
function canFlip() {
  return G.lock && !G.night.lookout && !G.night.water && !G.night.finished && !G.night.earbuds && !G.margin && !G.cue && !G.curfew && G.cleo.born;
}
function flipScene() {
  if (!canFlip()) return;
  // Turn through the current piece of acting, stopping at the next invitation.
  const sound = Snd.on;
  Snd.on = false;
  voStopAll();
  try {
    for (let i = 0; i < 60 * 45 && canFlip() && !book.open; i++) {
      RT += 1 / 60;
      update(1 / 60);
    }
  } finally {
    Snd.on = sound;
  }
  Snd.sfx('page');
}
