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

  linkWord('open diary', W / 2, H - SAFE.b - Math.max(33, H * 0.079), clamp(W * 0.094, 28, 46), COL.green);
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
  if (G.margin) drawMargin();
  diaryTab('diary');
}
function pageDown(x, y, id) {
  const n = G.night;
  if (state === 'title') {
    if (book.checkpoint && Math.abs(x - W / 2) < Math.min(W * 0.15, 68) && y < SAFE.t + 56) return resumeWalk();
    if (book.saved && x > W - 112 - SAFE.r && y < SAFE.t + 56) openBook(true);
    else startWalk(URLQ.has('night'));
    return true;
  }
  if (x > W - 95 - SAFE.r && y < SAFE.t + 56) {
    openBook();
    return true;
  }
  if (G.margin) {
    marginDown(x, y, id);
    return true;
  }
  if (n.water) {
    waterDown(x, y, id);
    return true;
  }
  if (G.cue) {
    activateCue();
    return true;
  }
  if (G.lock) return true;
  return playStreet(...toWorld(x, y));
}
function pageKey(code) {
  const n = G.night;
  if (book.open) {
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
      if (code === 'Space') {
        const l = paperLayout();
        bookDown(l.x + 65 * l.k, l.y + 142 * l.k, -1);
        bookMove(l.x + (book.page.width + 59) * l.k, l.y + 137 * l.k, -1);
        bookUp(-1);
      }
    }
    return true;
  }
  if (state === 'title') {
    if (code === 'KeyC' && book.checkpoint) return resumeWalk();
    if (code === 'KeyB' && book.saved) openBook(true);
    else if (code === 'Enter' || code === 'Space') startWalk(URLQ.has('night'));
    return code !== 'KeyM';
  }
  if (code === 'KeyB') {
    openBook();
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
  if (code === 'Space') {
    hopStreet();
    return true;
  }
  if (code === 'KeyE' && !G.lock && n.lou && Math.abs(n.lou.x - G.cleo.x) < 90) return petCat(n.lou.x, -10);
  return false;
}
