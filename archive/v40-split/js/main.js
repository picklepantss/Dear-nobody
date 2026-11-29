'use strict';
// the frame loop, title, ending, input wiring
// ---------- frame, title, end, input ----------
const grain = (() => { const g = document.createElement('canvas'); g.width = g.height = 160; const x = g.getContext('2d'), r = mulberry32(9); for (let i = 0; i < 900; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(150,140,190,.03)'; x.fillRect(r() * 160, r() * 160, 1 + r() * 1.5, 1 + r() * 1.5); } return ctx.createPattern(g, 'repeat'); })();
// the paper: black diary paper with tooth, faint mottling and fibres. made once.
const PAPERTEX = (() => {
  const g = document.createElement('canvas'), k = 2; g.width = 400 * k; g.height = 680 * k; const x = g.getContext('2d'), r = mulberry32(31);
  x.fillStyle = PAPER; x.fillRect(0, 0, g.width, g.height);
  for (let i = 0; i < 46; i++) { const cx = r() * g.width, cy = r() * g.height, rr = (60 + r() * 220) * k, gr = x.createRadialGradient(cx, cy, 0, cx, cy, rr), lt = r() < .5; gr.addColorStop(0, lt ? 'rgba(190,180,215,0.035)' : 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 2600; i++) { const cx = r() * g.width, cy = r() * g.height, a = r() * TAU, l = (2 + r() * 7) * k; x.strokeStyle = r() < .6 ? 'rgba(200,190,225,0.045)' : 'rgba(0,0,0,0.25)'; x.lineWidth = .6 * k; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < .5 ? 'rgba(220,210,240,0.05)' : 'rgba(0,0,0,0.22)'; x.fillRect(r() * g.width, r() * g.height, k * (.5 + r()), k * (.5 + r())); }
  return g;
})();
// where the gel pen skipped: specks and little dry streaks punched out of the ink layer
const SKIP = (() => {
  const g = document.createElement('canvas'); g.width = g.height = 256; const x = g.getContext('2d'), r = mulberry32(5);
  for (let i = 0; i < 2200; i++) { x.globalAlpha = .2 + r() * .8; x.fillStyle = '#000'; x.fillRect(r() * 256, r() * 256, .6 + r() * 1.4, .6 + r() * 1.2); }
  for (let i = 0; i < 260; i++) { x.globalAlpha = .35 + r() * .5; x.strokeStyle = '#000'; x.lineWidth = .7 + r() * .8; const cx = r() * 256, cy = r() * 256, a = -.35 + r() * .7, l = 3 + r() * 8; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); }
  return g;
})();
let SKIP_PAT = null;
function inkBegin() { // start drawing ink onto the transparent layer, with the page transform
  if (inkC.width !== cvs.width || inkC.height !== cvs.height) { inkC.width = cvs.width; inkC.height = cvs.height; inkX.__pp = null; }
  inkX.setTransform(1, 0, 0, 1, 0, 0); inkX.clearRect(0, 0, inkC.width, inkC.height);
  const L = LAY; inkX.setTransform(DPR * L.s, 0, 0, DPR * L.s, DPR * L.x, DPR * L.y);
  inkX.save(); inkX.beginPath(); inkX.rect(0, 0, PW, PH); inkX.clip();
  ctx = inkX; Pen.c = inkX;
}
function inkSkip(ox, y0, y1) { // punch the skips out of what's on the ink layer (optionally just a band of rows)
  if (!SKIP_PAT) SKIP_PAT = inkX.createPattern(SKIP, 'repeat');
  const m = inkX.getTransform(), sh = ((ox || 0) % 256 + 256) % 256, a = y0 == null ? 0 : Math.max(0, Math.floor(y0)), b = y1 == null ? inkC.height : Math.min(inkC.height, Math.ceil(y1));
  inkX.setTransform(1, 0, 0, 1, -sh, 0); inkX.globalCompositeOperation = 'destination-out'; inkX.globalAlpha = .62;
  inkX.fillStyle = SKIP_PAT; inkX.fillRect(0, a, inkC.width + 256, b - a);
  inkX.globalCompositeOperation = 'source-over'; inkX.globalAlpha = 1; inkX.setTransform(m);
}
function inkEnd(unclipped) { // lay the ink onto the page
  if (!unclipped) inkX.restore(); ctx = ctxMain; Pen.c = ctxMain;
  const m = ctxMain.getTransform(); ctxMain.setTransform(1, 0, 0, 1, 0, 0); ctxMain.drawImage(inkC, 0, 0); ctxMain.setTransform(m);
}
function layout() { const top = SAFE.t + 6, bot = SAFE.b + 6, availH = H - top - bot, s = Math.min((W - 8) / PW, availH / PH); return { s, x: (W - PW * s) / 2, y: top + (availH - PH * s) / 2 }; }
function screenPaper() { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); const k = Math.max(W / 400, H / 680); ctx.drawImage(PAPERTEX, (W - 400 * k) / 2, (H - 680 * k) / 2, 400 * k, 680 * k); ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H); }
function snapshot(kind) { if (!snapC) snapC = document.createElement('canvas'); snapC.width = cvs.width; snapC.height = cvs.height; snapC.getContext('2d').drawImage(cvs, 0, 0); turn = { t: RT, kind }; if (kind === 'turn') Snd.sfx('page'); }
function drawTurn() {
  const k = (RT - turn.t) / (turn.kind === 'fade' ? 1.2 : .9); if (k >= 1) { turn = null; return; }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (turn.kind === 'fade') { ctx.globalAlpha = 1 - k * k; ctx.drawImage(snapC, 0, 0, W, H); ctx.globalAlpha = 1; return; }
  const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, fold = W * (1 - e), lw = (W - fold) * .45 * (1 - e * .4);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, fold, H); ctx.clip(); ctx.drawImage(snapC, 0, 0, W, H); ctx.restore();
  const lg = ctx.createLinearGradient(fold, 0, fold + lw, 0); lg.addColorStop(0, '#101016'); lg.addColorStop(1, '#22222c');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(fold, 0); ctx.quadraticCurveTo(fold + lw * 1.08, H * .5, fold + lw, H); ctx.lineTo(fold, H); ctx.closePath(); ctx.fill();
}
function centered(uw, uh) { const u = Math.min(W / uw, H / uh); ctx.setTransform(DPR * u, 0, 0, DPR * u, W * DPR / 2, H * DPR / 2); return u; }
const titleVi = mkActor('vi', -14, 70, { sit: 'floor', headphones: true, scale: 1.45 });
function renderTitle() {
  screenPaper(); centered(460, 720); const t = RT; boil('text');
  Hand.write(ctx, 'dear nobody', 0, -230, 40, null, { face: FACE.scrawl, align: 'center', wob: .7, seed: 1 });
  Pen.begin(31, 1).line(-140, -212, 140, -216, 3); Pen.draw(1, RED, 2);
  Hand.write(ctx, 'the walk to school', 0, -166, 32, null, { align: 'center', seed: 2 }); Hand.write(ctx, 'version 40', 0, 318, 15, null, { align: 'center', col: DIM, seed: 3 });
  titleVi.blinkT = (t % 3.7) < .13 ? -1 : 1; titleVi.fid = (t % 9) > 7.2 ? 1 : 0; drawChar(titleVi);
  boil('env'); Pen.begin(33, .7).line(-150, 72, 150, 70, 2); Pen.draw(1, DIM, 1.4);
  Hand.write(ctx, 'sound on. she talks.', 0, 190, 21, null, { align: 'center', col: VIRED, seed: 5 });
  Hand.write(ctx, touchMode ? 'tap to open the diary' : 'press space to open the diary', 0, 236, 30, null, { align: 'center', alpha: .55 + .45 * Math.sin(t * 3.2), seed: 6 });
  if (!fontsReady) Hand.write(ctx, '(sharpening pencils...)', 0, 290, 18, null, { align: 'center', col: DIM });
}
function renderEnd() {
  screenPaper(); centered(440, 720); const el = RT - endT; boil('text');
  Hand.write(ctx, 'things that were not my fault:', -190, -262, 25, null, { wob: .6, seed: 7 });
  Pen.begin(41, 1).line(-192, -250, 120, -253, 3); Pen.draw(1, RED, 1.8);
  let y = -205; endInfo.forEach((s, i) => { const n = Math.floor(Math.max(0, el - .5 - i * .7) * 40), blank = /_{4}/.test(s); if (n > 0) { if (blank) { const m = /^\d+\. /.exec(s)[0]; Hand.write(ctx, m, -190, y, 22, n, { seed: 800 + i, col: DIM }); Pen.begin(820 + i, .7).line(-160, y + 3, 40, y + 2, 2); Pen.draw(clamp(n / 20, 0, 1), '#8b8799', 1.6, 1); } else Hand.write(ctx, s, -190, y, 22, n, { seed: 800 + i, col: s[0] === '(' ? DIM : INK }); } y += blank ? 30 : 34; });
  if (el > 1.5 + endInfo.length * .7) Hand.write(ctx, touchMode ? 'tap to walk it again' : 'press space to walk it again', 0, 300, 24, null, { align: 'center', alpha: .55 + .45 * Math.sin(RT * 3), seed: 850 });
}
function finish(list) { endInfo = list; snapshot('fade'); state = 'end'; endT = RT; Music.set(SONGS.gEnd); Music.duck = 1; ambLevel(.012); }
function startGame() {
  S = { mem: new Set(), n: {}, row: null, stopT0: {}, stopLeft: {}, wishes: {}, askN: {} }; A = {}; lines = []; said = []; things = []; kept = []; phrases = []; crumbs = []; items = []; nq = []; npen = null; nwait = .8; voStop(); voLoad(); timers = []; cur = null; ptrs = {}; walkDir = 0; cam = 0; S.t0 = RT; SPK.cur = null; SPK.q = []; SPK.endT = -9; padRelease(); PAD.kx = PAD.ky = 0; PAD.armed = true;
  initToybox(); STORY.init(); snapshot('turn'); state = 'play'; Music.set(SONGS.gHome); Music.duck = MUSIC_BASE;
}
const bMute = document.getElementById('bMute');
function resize() { W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2); cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR); const s = getComputedStyle(document.getElementById('safe')); SAFE = { t: parseFloat(s.paddingTop) || 0, r: 0, b: parseFloat(s.paddingBottom) || 0, l: 0 }; }
function setMute(off) { Snd.setOn(!off); if (off) voStop(); bMute.textContent = off ? '×' : '♪'; bMute.setAttribute('aria-pressed', String(!off)); bMute.classList.toggle('on', off); try { localStorage.setItem('dear-nobody-mute', off ? '1' : '0'); } catch (e) { } }
function toPage(e) { const r = cvs.getBoundingClientRect(), L = LAY || layout(); return { x: (e.clientX - r.left - L.x) / L.s, y: (e.clientY - r.top - L.y) / L.s }; }
function toWorld(p) { return { x: p.x / Z + cam, y: (p.y - GY) / Z + GROUND }; }
cvs.addEventListener('pointerdown', e => {
  Snd.wake(); if (e.pointerType === 'touch') touchMode = true; cvs.focus({ preventScroll: true });
  if (turn && RT - turn.t < .4) return;
  if (state === 'title') { startGame(); return; }
  if (state === 'end') { if (RT - endT > 2) startGame(); return; }
  try { cvs.setPointerCapture(e.pointerId); } catch (_) { }
  const p = toPage(e), w = toWorld(p);
  if (inPad(p)) { if (PAD.id == null) padPress(e.pointerId, p); ptrs[e.pointerId] = { pad: true }; return; } // the pad: walking only, never drawing
  NB.lastInput = RT;
  const c = NB.in && NB.in.alive() && (NB.in.drag || NB.in.press) && hitN(NB.in, p) < 1.7 ? NB.in : null; // a drag that starts on what you are moves it
  ptrs[e.pointerId] = { sx: e.clientX, sy: e.clientY, p: w, sp: p, lp: p, drawing: false, pts: null, ctl: c, t0: RT, ground: !c && w.y > GROUND - 3, wx: w.x };
  if (c && c.press) c.press(w, p);
});
cvs.addEventListener('pointermove', e => {
  const q = ptrs[e.pointerId]; if (!q || state !== 'play') return;
  const p = toPage(e), w = toWorld(p);
  if (q.pad) { if (PAD.id === e.pointerId) padMove(p); return; }
  q.wx = w.x; if (q.ground && !q.drawing && (q.walk || RT - q.t0 > .22)) { holdWalk(q); return; } // v22: press and hold the street: she follows your finger
  if (!q.drawing && !q.dragging && Math.hypot(e.clientX - q.sx, e.clientY - q.sy) > 8) {
    if (q.ctl && q.ctl.drag && q.ctl.alive()) { q.dragging = true; if (q.ctl.grab) q.ctl.grab(q.p, q.sp); }
    else { q.drawing = true; q.pts = [q.p.x, q.p.y]; cur = q.pts; }
  }
  if (q.dragging) { if (q.ctl.alive()) q.ctl.drag({ dx: p.x - q.lp.x, dy: p.y - q.lp.y, w, p }); q.lp = p; NB.lastInput = RT; return; }
  if (q.drawing) { const n = q.pts.length; if (Math.hypot(w.x - q.pts[n - 2], w.y - q.pts[n - 1]) > 3 && n < 900) { q.pts.push(w.x, w.y); if (Math.random() < .3) Snd.noise(.03, .02, 4200, 2); } cur = q.pts; }
});
const endPtr = e => {
  const q = ptrs[e.pointerId]; if (!q) return; delete ptrs[e.pointerId];
  if (q.pad) { if (PAD.id === e.pointerId) padRelease(); return; }
  if (state !== 'play') return;
  if (q.dragging) { if (q.ctl.release) q.ctl.release(); return; }
  if (q.walk) return; // v22: that was a held walk, not a tap
  if (q.ctl && q.ctl.unpress) q.ctl.unpress();
  if (q.drawing) { if (cur === q.pts) cur = null; if (!viSwipe(q)) interpret(q.pts); } else if (!q.ctl || !q.ctl.press || RT - q.t0 < .5) tapAt(q.p.x, q.p.y, q.sp); // a long press on the puddle was a hold, not a tap
};
cvs.addEventListener('pointerup', endPtr); ['touchend', 'click', 'pointerup'].forEach(t => window.addEventListener(t, () => Snd.wake(), { passive: true })); document.addEventListener('visibilitychange', () => { if (!document.hidden) Snd.wake(); }); // v26 cvs.addEventListener('pointercancel', e => { const q = ptrs[e.pointerId]; delete ptrs[e.pointerId]; if (q && q.pad && PAD.id === e.pointerId) padRelease(); if (!q || q.pad) return; if (q.dragging && q.ctl.release) q.ctl.release(); else if (q.ctl && q.ctl.unpress) q.ctl.unpress(); if (q.pts === cur) cur = null; });
addEventListener('keydown', e => {
  if (e.code === 'KeyM') { setMute(Snd.on); return; }
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  touchMode = false;
  if (state === 'title' && (e.code === 'Space' || e.code === 'Enter')) { startGame(); return; }
  if (state === 'end' && (e.code === 'Space' || e.code === 'Enter') && RT - endT > 2) { startGame(); return; }
  holdKeys[e.code] = true;
  if (state === 'play' && (e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) viJump();
  const d = /^Digit([1-3])$/.exec(e.code); if (d) { const open = phrases.filter(p => !p.done && RT >= p.t0); if (open[+d[1] - 1]) open[+d[1] - 1].pick(); }
});
addEventListener('keyup', e => { holdKeys[e.code] = false; });
addEventListener('blur', () => { holdKeys = {}; padRelease(); for (const id in ptrs) { const q = ptrs[id]; if (q.dragging && q.ctl.release) q.ctl.release(); else if (q.ctl && q.ctl.unpress) q.ctl.unpress(); } ptrs = {}; walkDir = 0; });
bMute.addEventListener('click', () => { Snd.wake(); setMute(Snd.on); cvs.focus({ preventScroll: true }); });
addEventListener('resize', resize);
let last = now();
function frame() { const t = now(), dt = Math.min(.05, t - last); last = t; RT += dt; update(dt); render(); requestAnimationFrame(frame); }
(function boot() {
  try { if (localStorage.getItem('dear-nobody-mute') === '1') setMute(true); } catch (e) { }
  resize(); Music.set(SONGS.gTitle);
  const fl = document.fonts ? Promise.all([document.fonts.load('30px "Nanum Pen Script"'), document.fonts.load('20px "Rock Salt"')]) : Promise.resolve();
  Promise.race([fl, new Promise(r => setTimeout(r, 3000))]).then(() => { fontsReady = true; Hand.wc.clear(); }).catch(() => { fontsReady = true; });
  requestAnimationFrame(frame);
})();
