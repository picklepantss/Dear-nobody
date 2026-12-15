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
function coverButtons() {
  const y = H - SAFE.b - Math.max(28, H * 0.079);
  return [
    { x: W * 0.29, y },
    { x: W * 0.71, y }
  ];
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
  const tw = label('dear nobody', 0, 0, sz, COL.chalk, W * 0.85);
  label('dear nobody', 0.65, 0.2, sz, COL.chalk, W * 0.85);
  Pen.line([-tw * 0.49, sz * 0.5, -tw * 0.17, sz * 0.43, tw * 0.22, sz * 0.42, tw * 0.52, sz * 0.46], { col: COL.green, seed: 123, w: 3.4, j: 1 });
  Pen.line([tw * 0.39, sz * 0.52, -tw * 0.26, sz * 0.51], { col: COL.green, seed: 72, w: 1.6 });
  ctx.restore();
  label('friday, just after seven', W / 2, cy + sz * 0.85, Math.min(sz * 0.36, 36), LIT);
  const [a, b] = coverButtons();
  const fs = clamp(W * 0.073, 22, 39);
  linkWord('from the start', a.x, a.y, fs, COL.green, W * 0.37);
  linkWord('skip to pizza', b.x, b.y, fs, COL.blue, W * 0.37);

  if (book.saved) diaryTab('last page');
  if (book.checkpoint) linkWord('continue', W / 2, SAFE.t + 28, 24, LIT, W * 0.3);
  soundTab();
}
function soundTab() {
  const x = SAFE.l + 28,
    y = SAFE.t + 26;
  label('♪', x, y, 29, COL.chalk);
  if (!Snd.on) Pen.line([x - 10, y + 10, x + 10, y - 10], { col: COL.chalk, w: 2.1, seed: 11 });
}
function diaryTab(text = 'diary') {
  const y = SAFE.t + 28,
    x = W - SAFE.r - 39;
  linkWord(text, x - (text === 'diary' ? 0 : 12), y, 24, COL.blue, 86);
}
function promptLayout(p) {
  const width = Math.min((W - 18) / p.options.length, 216);
  const y = H - SAFE.b - Math.max(32, H * 0.063);
  return p.options.map((word, i) => ({ word, x: W / 2 + width * (i - (p.options.length - 1) / 2), y, width }));
}
function drawOptions(p) {
  const cells = promptLayout(p),
    font = clamp(W * 0.065, 22, 34);
  const shade = ctx.createLinearGradient(0, cells[0].y - 94, 0, H);
  shade.addColorStop(0, '#14141800');
  shade.addColorStop(0.57, '#141418df');
  shade.addColorStop(1, '#141418');
  ctx.fillStyle = shade;
  ctx.fillRect(0, cells[0].y - 94, W, H);
  if (p.question) label(p.question, W / 2, cells[0].y - font * 1.68, font * 0.95, COL.chalk);
  cells.forEach(({ word, x, y, width }, i) => {
    linkWord(word, x, y, font, [COL.green, COL.blue, LIT][i], width - 12);
  });
}
function drawPageControls() {
  const n = G.night;
  if (G.cue) drawCue();
  if (n.prompt && !n.active) drawOptions(n.prompt);
  if (n.finished) return;
  if (n.active) {
    if (!n.ride) diaryTab();
    if (!n.order && !n.ride) label('$' + (3.75 + 0.25 * n.change.length).toFixed(2), SAFE.l + 131, SAFE.t + 28, 25, LIT);
    if (n.listening && !n.prompt) drawTapeLabel();
    if (n.race) {
      label(n.race.start ? 'keep tapping to run!' : 'tap to race jess home!', W / 2, H - SAFE.b - 41, LAY.sz, COL.green);
      if (n.race.start) {
        const span = Math.min(230, W * 0.52),
          left = (W - span) / 2,
          y = SAFE.t + H * 0.12;
        Pen.line([left, y, left + span, y], { col: COL.chalk, w: 1.2, al: 0.65, seed: 20 });
        for (const a of [G.jess, G.cleo]) {
          const side = a === G.cleo ? -1 : 1;
          const x = left + span * clamp((a.x - 4930) / 570, 0, 1);
          Pen.dot(x, y + side * 6, 5.2, a === G.cleo ? COL.green : COL.blue);
        }
        Pen.line([left + span, y - 14, left + span, y + 14], { w: 2, seed: 27 });
      }
    }
    if (n.prompt) drawOptions(n.prompt);
    if (n.ride) {
      label('tap to jump the bumps!', W / 2, H - SAFE.b - 40, LAY.sz, COL.chalk);
      for (let i = 0; i < BUMPS.length; i++) {
        const x = W / 2 + (i - 1.5) * 21,
          y = SAFE.t + 30;
        if (n.ride.results[i]) Pen.line([x - 5, y, x - 1, y + 5, x + 7, y - 6], { w: 2.4, seed: 91, col: COL.green });
        else if (i < n.ride.next) Pen.line([x - 5, y, x + 5, y], { w: 2, seed: 27, col: LIT });
        else Pen.line(Pen.oval(x, y, 5, 5, 10, 6, 0.09), { w: 1.6, close: true, col: COL.pencil });
      }
    }
    if (n.tip && RT - n.tip < 6 && !G.lock) label('7:42 pm   /   two for one', W / 2, H * 0.17, LAY.sz, LIT);
  } else if (!G.lock && G.cleo.x < 540 && !G.hint) {
    label('tap a puddle to jump in', W / 2, H - SAFE.b - 32, LAY.sz * 0.78, COL.blue);
  }
}
function pageDown(x, y, id) {
  const n = G.night;
  if (G.cue) {
    activateCue();
    return true;
  }
  if (n.booth) {
    pickFace(x);
    return true;
  }
  if (n.pool) {
    poolDown(x, y);
    return true;
  }
  if (state === 'title' && book.checkpoint && Math.abs(x - W / 2) < Math.min(W * 0.16, 69) && y < SAFE.t + 54) return resumeWalk();
  if (y < SAFE.t + 57 && x > W - 108 - SAFE.r) {
    if (state === 'title' && book.saved) {
      openBook(true);
      return true;
    }
    if (n.active && !n.ride && !n.review) {
      openBook();
      return true;
    }
  }
  if (state === 'title') {
    const onButtons = y > coverButtons()[0].y - 52;
    startWalk(onButtons ? x > W / 2 : URLQ.has('night'));
    return true;
  }
  if (n.ride) {
    cartJump();
    return true;
  }
  if (n.race) {
    sprint();
    return true;
  }
  if (n.listening && !n.prompt && Math.abs(x - W / 2) < 85 && Math.abs(y - (H - SAFE.b - 47)) < 36) {
    flipTape();
    return true;
  }
  if (n.prompt) {
    promptLayout(n.prompt).forEach((cell, i) => {
      if (Math.abs(x - cell.x) <= cell.width / 2 && Math.abs(y - cell.y) < 34) answer(i);
    });
    return true;
  }
  if (n.finished) {
    openBook();
    return true;
  }
  if (G.lock && n.active) return true;
  return playStreet(...toWorld(x, y));
}
function pageKey(code) {
  const n = G.night;
  const index = ['Digit1', 'Digit2', 'Digit3'].indexOf(code);
  if (book.open) {
    if (['KeyB', 'Escape', 'Enter'].includes(code)) closeBook();
    if (code === 'KeyZ') undoInk();
    return true;
  }
  if (state === 'title' && code === 'KeyC' && book.checkpoint) return resumeWalk();
  if (state === 'title' && ['Enter', 'Space', 'Digit1', 'Digit2'].includes(code)) {
    startWalk(index === 1 || URLQ.has('night'));
    return true;
  }
  if (G.cue && ['Space', 'Enter'].includes(code)) {
    activateCue();
    return true;
  }
  if (n.pool) {
    if (code === 'Escape' || code === 'Enter') n.pool = null;
    if (index !== -1) poolNote(index);
    return code !== 'KeyM';
  }
  if (n.race && ['Space', 'ArrowRight', 'KeyD', 'Enter'].includes(code)) {
    sprint();
    KEYS[code] = true;
    return true;
  }
  if (n.listening && code === 'KeyF') {
    flipTape();
    return true;
  }
  if (code === 'KeyB' && !n.ride && !n.booth) {
    if (n.active && !n.review) openBook();
    else if (state === 'title' && book.saved) openBook(true);
    return true;
  }
  if (n.booth) {
    if (code === 'KeyM') return false;
    if (index !== -1) setFace(index);
    if (code === 'Space') setFace((n.booth.choice + 1) % 3);
    return true;
  }
  if (n.prompt) {
    if (index !== -1) answer(index);
    return code !== 'KeyM';
  }
  if (state === 'play' && code === 'Space') {
    if (n.ride) cartJump();
    else hopStreet();
    return true;
  }
  if (state === 'play' && code === 'KeyE') {
    if (!G.lock && n.lou && Math.abs(n.lou.x - G.cleo.x) < 88) return petCat(n.lou.x, -10);
    const x = QUARTERS.find(q => Math.abs(G.cleo.x - q) < 88 && !n.change.includes(q));
    if (x) playStreet(x, 20);
    return true;
  }
  return false;
}

// Live camera. The strip gets the same pixels the player saw at the shutter.
const EXPRESSIONS = ['smile', 'deadpan', 'goofy'];
function startBooth() {
  const film = document.createElement('canvas');
  film.width = 512;
  film.height = 384;
  G.night.review = null;
  G.night.photos = [];
  G.night.booth = {
    film,
    at: RT + 3.4,
    choice: 0,
    cleo: mkActor('cleo', -22, { born: true, face: 'smile', pose: 'wave' }),
    jess: mkActor('jess', 21, { born: true, f: -1, face: 'smile', pose: 'slouch' })
  };
  Snd.sfx('swish');
}
function pickFace(x) {
  const cells = promptLayout({ options: EXPRESSIONS });
  const i = cells.findIndex(cell => Math.abs(cell.x - x) <= cell.width / 2);
  if (i !== -1) setFace(i);
}
function setFace(i) {
  const b = G.night.booth;
  b.choice = i;
  pose(b.cleo, ['wave', 'small', 'laugh'][i], { face: ['grin', 'dead', 'effort'][i] });
  Snd.sfx('flick');
}
function stepBooth(dt) {
  const n = G.night,
    b = n.booth;
  if (n.photos.length === 4) {
    if (RT - b.flash > 1) n.booth = null;
    return;
  }
  stepActor(b.cleo, dt);
  stepActor(b.jess, dt);
  if (!b.prank && b.at - RT < 0.65) {
    b.prank = true;
    const i = n.photos.length;
    pose(b.jess, ['proud', 'tease', 'ruffle', 'lip'][i], { face: ['happy', 'effort', 'panic', 'laugh'][i] });
  }
  if (RT >= b.at) {
    expose(b);
    n.photos.push(b.film.toDataURL('image/jpeg', 0.89));
    b.flash = RT;
    b.at = RT + 2.65;
    b.prank = false;
    Snd.sfx('shutter');
    pose(b.jess, 'slouch', { face: 'smile' });
  }
}
function expose(b) {
  const c = b.film.getContext('2d');
  const old = { c: Pen.c, base: Pen.base, baseInv: Pen.baseInv, k: Pen.k, fade: Pen.fade };
  c.setTransform(4, 0, 0, 4, 256, 498);
  Object.assign(Pen, { c, base: c.getTransform(), baseInv: c.getTransform().inverse(), k: 4, fade: 1 });
  c.fillStyle = '#32303b';
  c.fillRect(-64, -125, 128, 97);
  for (let i = -60; i < 64; i += 12) PL([i, -125, i + 2, -82, i, -24], 1, { w: 4, col: COL.blue, seed: i, al: 0.18 });
  Pen.glow(0, -76, 68, 54, 0.25, COL.warm);
  drawActor(b.jess);
  drawActor(b.cleo);
  Object.assign(Pen, old);
}
function renderBooth() {
  const n = G.night,
    b = n.booth;
  if (n.photos.length < 4) expose(b);
  const w = Math.min(W * 0.85, H * 0.64, 610),
    h = 0.75 * w,
    y = H * 0.44 - h / 2;
  const left = (W - w) / 2;
  Pen.shape(boxPath(left - 8, y - 8, w + 16, h + 16), { fill: COL.chalk, seed: 33 });
  ctx.drawImage(b.film, left, y, w, h);
  label('star arcade   /   ' + Math.min(n.photos.length + 1, 4) + ' of 4', W / 2, y - 42, clamp(W * 0.075, 22, 35), LIT);
  if (n.photos.length < 4) label(String(Math.min(3, Math.ceil(b.at - RT))), left + w - 26, y + 31, 39, COL.chalk);
  drawOptions({ question: 'pick a face', options: EXPRESSIONS });
  const choice = promptLayout({ options: EXPRESSIONS })[b.choice];
  Pen.dot(choice.x, choice.y + 24, 3, COL.chalk);
  if (RT - b.flash < 0.25) {
    ctx.fillStyle = 'rgba(255,247,220,' + 0.85 * (1 - (RT - b.flash) / 0.25) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}
