'use strict';
// Only save a walk on the pavement. An interrupted scene restarts at its approach.
const WALK_KEY = 'dear-nobody.walk.v1';
try {
  const save = JSON.parse(localStorage.getItem(WALK_KEY));
  if (Array.isArray(save?.passed) && Array.isArray(save.page?.change) && Array.isArray(save.page?.photos) && save.x >= 1830 && save.x < 4930)
    book.checkpoint = save;
} catch {}

function saveWalk() {
  const n = G.night;
  if (!n.active || n.finished || G.lock || G.cleo.x >= 4930 || n.ride || n.booth || n.pool || n.race) return;
  const checkpoint = {
    x: Math.max(1830, G.cleo.x),
    page: pageRecord(n),
    passed: G.triggers.filter(t => t.fired).map(t => t.x),
    cart: n.cartX,
    tape: n.listening
  };
  book.checkpoint = checkpoint;
  try {
    localStorage.setItem(WALK_KEY, JSON.stringify(checkpoint));
  } catch {
    book.noStorage = true;
  }
}
function clearWalk() {
  book.checkpoint = null;
  try {
    localStorage.removeItem(WALK_KEY);
  } catch {}
}
function resumeWalk() {
  const save = book.checkpoint;
  state = 'play';
  Music.start();
  newGame();
  skipTo('story');
  for (const t of G.triggers) t.fired = save.passed.includes(t.x);
  for (const it of ITEMS) if (it.x0 < save.x + REACH) it.r = 1;
  G.cleo.x = save.x;
  G.jess.x = save.x - 42;
  Object.assign(G.night, structuredClone(save.page), { active: true, cartX: save.cart });
  if (save.tape) setTape(save.tape);
  walkOn('hold to walk  →');
  camNow();
  Snd.sfx('page');
  return true;
}
function pauseGame() {
  if (G.paused) return;
  G.ptr = null;
  if (!G.lock) G.target = null;
  for (const key in KEYS) KEYS[key] = false;
  saveWalk();
  G.paused = true;
  if (Snd.a?.state === 'running') Snd.a.suspend().catch(() => {});
}
function resumeGame() {
  G.paused = false;
  Snd.wake();
  last = performance.now();
}
function backToCover() {
  resumeGame();
  prepareCover();
}
function skipOpening() {
  resumeGame();
  startWalk(true);
}
function pauseMark() {
  if (state !== 'play') return;
  soundTab();
  for (const x of [74, 81]) Pen.line([x + SAFE.l, 20 + SAFE.t, x + SAFE.l, 33 + SAFE.t], { w: 3, seed: 34, al: 0.9 });
}
function pauseChoices() {
  const options = [['resume', resumeGame]];
  if (!G.night.active) options.push(['jump to pizza walk', skipOpening]);
  options.push(['back to cover', backToCover]);
  const dy = Math.min(58, (H - SAFE.t - SAFE.b) * 0.128);
  return options.map(([name, fn], i) => ({ name, fn, y: SAFE.t + (H - SAFE.t - SAFE.b) * 0.57 + dy * i }));
}
function pauseDown(x, y) {
  if (Math.abs(x - W / 2) > 140) return;
  const action = pauseChoices().find(a => Math.abs(a.y - y) < 21);
  if (action) action.fn();
}
function drawPause() {
  const n = G.night,
    h = H - SAFE.t - SAFE.b,
    sz = clamp(h * 0.049, 20, 31),
    x = W / 2;
  const tips = n.booth
    ? ['tap a face before the flash', 'or use 1, 2, 3']
    : n.pool
      ? ['repeat the blue splashes', 'tap the water or use 1, 2, 3']
      : n.race
        ? ['tap in quick bursts to run', 'or press space repeatedly']
        : n.ride
          ? ['jump just before each bump', 'tap anywhere or press space']
          : ['hold the street or use the arrows', 'tap puddles or jump with space', 'choose by tapping or pressing 1, 2, 3'];
  label('intermission', x, SAFE.t + h * 0.115, sz * 1.65, LIT);
  tips.forEach((tip, i) => label(tip, x, SAFE.t + h * (0.255 + i * 0.085), sz, COL.chalk));
  pauseChoices().forEach(({ name, y }, i) => linkWord(name, x, y, sz * 1.1, i === 0 ? COL.green : COL.blue));
  if (n.active)
    label(book.noStorage ? 'saving unavailable' : 'continue from your last stop on the cover', x, H - SAFE.b - h * 0.08, sz * 0.78, COL.pencil);
}
// Small actions are invitations. The scene keeps going if the player is just watching.
function* invite(text, point, seconds) {
  const cue = (G.cue = { text, point, until: RT + seconds });
  yield until(() => cue.hit || RT >= cue.until);
  G.cue = null;
}
function activateCue() {
  G.cue.hit = true;
  Snd.sfx('flick');
}
function drawCue() {
  const q = G.cue.point(),
    r = K * (29 + Math.sin(RT * 5) * 2);
  Pen.line(Pen.oval(sx(q.x), sy(q.y), r, r, 24, 59, 0.04), { w: 2, seed: 16, col: LIT, al: 0.86, close: true });
  label(G.cue.text, W / 2, H - SAFE.b - 37, LAY.sz * 0.87, LIT);
}
function loadPrint(url) {
  const image = new Image();
  image.src = url;
  return image;
}
function renderStrip() {
  const n = G.night;
  const w = Math.min((W - 48) * 0.5, (H - SAFE.b - SAFE.t - 207) * 0.61, 292);
  const h = w * 0.75;
  const x = W / 2,
    y = (H - SAFE.b - 67 + SAFE.t) / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#fbf0d8';
  ctx.shadowBlur = 18;
  ctx.shadowColor = '#121214';
  ctx.fillRect(-w - 11, -h - 11, w * 2 + 22, h * 2 + 22);
  ctx.shadowBlur = 0;
  n.review.forEach((img, i) => {
    if (img.naturalWidth) ctx.drawImage(img, (i % 2) * (w + 6) - w - 3, Math.floor(i / 2) * (h + 6) - h - 3, w, h);
  });
  tape(ctx, -48, -h - 20, 96);
  ctx.restore();
  label('star arcade', x, y - h - 47, Math.min(36, H * 0.068), LIT);
  drawOptions(n.prompt);
  pauseMark();
}
