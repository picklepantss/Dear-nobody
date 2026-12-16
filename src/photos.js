'use strict';
// Each exposure is a diary insert. The JPEG stays in this browser.
const negatives = new WeakMap();
function cameraTab() {
  const x = W - SAFE.r - 115,
    y = SAFE.t + 28;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.095);
  Pen.shape([-15, -8, -8, -8, -6, -13, 5, -13, 8, -8, 15, -8, 15, 10, -15, 10], { fill: '#21203a', col: LIT, w: 2, seed: 167 });
  Pen.line(Pen.oval(0, 1, 5.6, 5.7, 15, 7, 0.08), { w: 1.8, col: LIT, close: true });
  Pen.dot(10, -4, 1.3, COL.chalk);
  ctx.restore();
}
function snap(candid = false) {
  const n = G.night;
  if (book.open || G.paused || state !== 'play' || !G.cleo.born || G.pen || G.margin?.drag) return;
  const count = n.leaves.filter(p => p.key === 'snap').length;
  if (count >= 12) {
    if (candid) return;
    openBook();
    changePage(n.leaves.findLastIndex(p => p.key === 'snap'));
    return;
  }
  turnTo(n.chapter);
  // No HUD or instructional copy in the print.
  render(true);
  const canvas = document.createElement('canvas'),
    c = canvas.getContext('2d');
  const wide = W / H > 1.12;
  canvas.width = wide ? 896 : Math.floor((900 * W) / H);
  canvas.height = wide ? Math.round((896 * H) / W) : 900;
  c.drawImage(cvs, 0, 0, canvas.width, canvas.height);
  const focus = n.water
    ? [0.5, 0.68]
    : [clamp((sx(G.cleo.x) + (G.jess.born ? sx(G.jess.x) : sx(G.cleo.x))) / 2 / W, 0.23, 0.77), clamp(sy(-78) / H, 0.27, 0.73)];
  const p = {
    key: 'snap',
    no: count + 1,
    strokes: [],
    wide,
    focus,
    image: canvas.toDataURL('image/jpeg', 0.84),
    quip: n.water
      ? 'we said just our feet.'
      : n.lookout
        ? 'can i have a copy?'
        : G.cleo.paper
          ? 'for the yearbook.'
          : G.S.wrench && G.cleo.x < 1470
            ? 'he said he meant to.'
            : G.cleo.x > 3500 && G.cleo.x < 3830
              ? 'he was looking at YOU.'
              : G.cleo.x > 1150 && G.cleo.x < 1360
                ? "don't show my dad."
                : 'the one i’m keeping.'
  };
  negatives.set(p, canvas);
  n.leaves.push(p);
  if (candid) {
    p.quip = 'i said look NORMAL. ';
    G.candid = { p, at: RT };
    saveWalk();
    return;
  }
  openBook();
  changePage(n.leaves.length - 1);
  keepPage();
  Snd.sfx('shutter');
}
function negative(p) {
  if (!negatives.has(p)) {
    const img = new Image();
    negatives.set(p, img);
    img.src = p.image;
    img.onload = () => {
      if (book.open && book.page === p) render();
    };
  }
  return negatives.get(p);
}
function printShot(c, p, exporting) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 470, 608);
  c.clip();
  c.fillStyle = '#fff4da';
  c.fillRect(0, 0, 470, 608);
  c.fillStyle = '#829ccd59';
  for (let y = 30; y < 608; y += 38) c.fillRect(0, y, 470, 1);
  c.fillStyle = '#da777956';
  c.fillRect(34, 0, 1.4, 608);
  const dark = '#31273f',
    img = negative(p);
  lettering(c, 'friday    /    ' + String(p.no).padStart(2, '0'), 48, 32, 26, dark);
  lettering(c, 'J + C', 379, 31, 25, PENS[0]);
  function print(x, y, w, h, u, v, k, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.shadowColor = '#34265188';
    c.shadowBlur = 8;
    c.shadowOffsetY = 3;
    c.fillStyle = '#fffef6';
    c.fillRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 23);
    c.shadowBlur = 0;
    c.shadowColor = 'transparent';
    const scale = Math.min(img.width / w, img.height / h) * k;
    const sw = w * scale,
      sh = h * scale;
    if (img.width && img.height)
      c.drawImage(
        img,
        clamp(u * img.width - sw / 2, 0, img.width - sw),
        clamp(v * img.height - sh / 2, 0, img.height - sh),
        sw,
        sh,
        -w / 2,
        -h / 2,
        w,
        h
      );
    tape(c, -44, -h / 2 - 18, 88);
    c.restore();
  }
  if (p.wide) {
    print(241, 158, 387, 202, 0.5, 0.5, 1, -0.037);
    print(248, 369, 374, 185, ...p.focus, 0.47, 0.046);
  } else {
    const w = Math.min(374, Math.max(130, (424 * (img.width || 390)) / (img.height || 844)));
    print(242, 262, w, 424, 0.5, 0.5, 1, -0.04);
  }
  lettering(c, p.caption || (exporting ? '' : 'tap to write here…'), 50, 518, 33, p.caption ? dark : '#816778', 375);
  if (!exporting) inkLine(c, [49, 526, 418, 524], '#af485b80', 1.4);
  c.translate(54, 570);
  c.rotate(-0.03);
  lettering(c, p.quip + '   – j', 0, 0, 29, PENS[1], 374);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 0, 470, 608);
  c.clip();
  for (const stroke of p.strokes) inkLine(c, stroke.xy, CHALK_INK[stroke.ink], 3.8);
  c.restore();
}
const caption = document.getElementById('caption');
function writeCaption() {
  caption.hidden = false;
  caption.value = book.page.caption || '';
  caption.focus();
  caption.select();
}
caption.addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape') {
    caption.value = book.page.caption || '';
    caption.blur();
  }
  if (e.key === 'Enter') caption.blur();
});
caption.addEventListener('input', () => penSound(6, false));
caption.addEventListener('blur', () => {
  if (book.page?.key === 'snap') {
    book.page.caption = caption.value.trim();
    keepPage();
  }
  caption.hidden = true;
  if (book.open) render();
});

function printPosition() {
  const k = Math.min(W / 405, H / 650, 1.08),
    age = RT - G.candid.at;
  return { x: SAFE.l + 65 * k, y: SAFE.t + 66 + 70 * k, k, age };
}
function drawCandid() {
  if (!G.candid) return;
  const { x, y, k, age } = printPosition();
  if (age > 4) {
    G.candid = null;
    return;
  }
  const img = negative(G.candid.p);
  const appear = ease(clamp(age / 0.4, 0, 1)) * ease(clamp((4 - age) / 0.55, 0, 1));
  ctx.save();
  ctx.translate(x - 160 * (1 - appear), y);
  ctx.scale(k, k);
  ctx.rotate(-0.13);
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#161328';
  ctx.fillStyle = '#fff8e4';
  ctx.fillRect(-48, -64, 96, 129);
  ctx.shadowBlur = 0;
  const scale = Math.min(img.width / 86, img.height / 95);
  const [u, v] = G.candid.p.focus;
  ctx.drawImage(
    img,
    clamp(img.width * u - 43 * scale, 0, img.width - 86 * scale),
    clamp(img.height * v - 47.5 * scale, 0, img.height - 95 * scale),
    86 * scale,
    95 * scale,
    -43,
    -59,
    86,
    95
  );
  lettering(ctx, 'write on me', -40, 56, 21, PENS[1], 79);
  ctx.restore();
}
function tapCandid(x, y) {
  if (!G.candid || RT - G.candid.at > 4) return false;
  const q = printPosition();
  if (Math.abs(q.x - x) > q.k * 58 || Math.abs(q.y - y) > q.k * 78) return false;
  openBook();
  changePage(book.pages.indexOf(G.candid.p));
  G.candid = null;
  return true;
}
