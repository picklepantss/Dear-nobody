'use strict';
// Only save a walk on the pavement. An interrupted scene restarts at its approach.
const WALK_KEY = 'dear-nobody.pencil.v2';
try {
  const save = JSON.parse(localStorage.getItem(WALK_KEY));
  if (Array.isArray(save?.pages) && Array.isArray(save.passed) && save.x >= 1830 && save.x < 5640) book.checkpoint = save;
} catch {}
function saveWalk() {
  const n = G.night;
  if (!n.active || n.finished) return;
  // Edits made mid-scene belong to the last safe position on this same walk.
  if (G.lock || G.cleo.x >= 5640) {
    if (book.checkpoint?.pages === n.leaves) persistWalk();
    return;
  }
  book.checkpoint = {
    x: Math.max(1830, G.cleo.x),
    passed: G.triggers.filter(t => t.fired).map(t => t.x),
    pages: n.leaves,
    marks: n.marks,
    chapter: n.chapter,
    cat: n.cat,
    wet: n.wet,
    confessed: n.confessed,
    soaked: n.soaked,
    ordered: n.ordered
  };
  persistWalk();
}
function persistWalk() {
  try {
    localStorage.setItem(WALK_KEY, JSON.stringify(book.checkpoint));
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
  const s = book.checkpoint;
  state = 'play';
  Music.start();
  newGame();
  skipTo('story');
  for (const t of G.triggers) t.fired = t.x <= s.x || s.passed.includes(t.x);
  for (const it of ITEMS) if (it.x0 < s.x + REACH) it.r = 1;
  G.cleo.x = s.x;
  G.jess.x = s.x - 43;
  Object.assign(G.night, {
    active: true,
    leaves: s.pages,
    marks: s.marks,
    chapter: s.chapter,
    cat: s.cat,
    wet: s.wet,
    confessed: s.confessed,
    soaked: s.soaked,
    ordered: s.ordered ?? s.x > 3650,
    cruise: true
  });
  syncSong(s.pages.find(p => p.key === 'bus'));
  if (s.x > 4970) G.S.rain = 0;
  walkOn();
  camNow();
  Snd.sfx('page');
  return true;
}
function pauseGame() {
  if (G.paused) return;
  cancelPen();
  G.ptr = null;
  if (G.margin) G.margin.drag = null;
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
  const { leaves, marks, cruise } = G.night;
  resumeGame();
  startWalk(true);
  Object.assign(G.night, { leaves, marks, cruise });
}
function pauseMark() {
  if (state !== 'play') return;
  soundTab();
  for (const x of [74, 81]) Pen.line([x + SAFE.l, 20 + SAFE.t, x + SAFE.l, 33 + SAFE.t], { w: 3, seed: 34, al: 0.9 });
}
function pauseChoices() {
  const options = [['resume', resumeGame]];
  if (!G.night.active) options.push(['skip to the flyer', skipOpening]);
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
  const tips = ['walk or stop with enter', 'draw in the sky or on a face', 'diary • B      skip ahead • F'];
  label('intermission', x, SAFE.t + h * 0.115, sz * 1.65, LIT);
  tips.forEach((tip, i) => label(tip, x, SAFE.t + h * (0.255 + i * 0.085), sz, COL.chalk));
  pauseChoices().forEach(({ name, y }, i) => linkWord(name, x, y, sz * 1.1, i === 0 ? COL.green : COL.blue));
  if (n.active && book.checkpoint)
    label(book.noStorage ? 'saving unavailable' : 'your walk is saved on the cover', x, H - SAFE.b - h * 0.08, sz * 0.78, COL.pencil);
}
// Small actions are invitations. The scene keeps going if the player is just watching.
function* invite(text, point, seconds) {
  const cue = (G.cue = { text, point, until: RT + seconds });
  yield until(() => cue.hit || (RT >= cue.until && !G.pen));
  G.cue = null;
}
function activateCue(xy) {
  if (xy && !G.cleo.paper) G.cueTrail = { xy, at: RT };
  G.cue.hit = true;
  Snd.sfx('flick');
}
function drawCue() {
  const q = G.cue.point(),
    r = K * (29 + Math.sin(RT * 5) * 2);
  Pen.line(Pen.oval(sx(q.x), sy(q.y), r, r, 24, 59, 0.04), { w: 2, seed: 16, col: LIT, al: 0.86, close: true });
  label(G.cue.text, W / 2, H - SAFE.b - 37, LAY.sz * 0.87, LIT);
}
