'use strict';
// One notebook leaf in fixed paper coordinates, so ink follows the page across devices and sizes.
const DIARY_KEY = 'dear-nobody.friday.v1';
const book = { open: false, ink: 0, images: [], saved: null };
const INKS = ['#334868', '#ad4656', '#497554'];
try {
  const saved = JSON.parse(localStorage.getItem(DIARY_KEY));
  if (saved && Array.isArray(saved.strokes) && Array.isArray(saved.photos)) book.saved = saved;
} catch {
  /* Private browsing can disable storage. */
}

function pageRecord(n) {
  const record = {};
  for (const key of [
    'cat',
    'treat',
    'wet',
    'change',
    'rode',
    'hits',
    'cleared',
    'photos',
    'order',
    'pizza',
    'future',
    'finished',
    'track',
    'swam',
    'song',
    'won',
    'strokes',
    'stickers',
    'shoe'
  ])
    record[key] = n[key];
  return record;
}
function keepPage() {
  const record = pageRecord(book.page);
  if (!book.old && !book.page.finished) {
    // Keep the finished page on the cover during a replay.
    if (book.checkpoint) {
      book.checkpoint.page.stickers = record.stickers;
      book.checkpoint.page.strokes = record.strokes;
      try {
        localStorage.setItem(WALK_KEY, JSON.stringify(book.checkpoint));
      } catch {
        book.noStorage = true;
      }
    }
    if (book.saved?.finished) return;
  }
  book.saved = record;
  try {
    localStorage.setItem(DIARY_KEY, JSON.stringify(record));
  } catch {
    book.noStorage = true;
  }
}
function openBook(old = false) {
  book.open = true;
  book.old = old;
  book.page = old ? book.saved : G.night;
  book.images = book.page.photos.map(loadPrint);
  if (!old) saveWalk();
  G.ptr = null;
  if (!G.lock) G.target = null;
  book.drag = null;
  Snd.sfx('page');
  keepPage();
}
function closeBook() {
  keepPage();
  book.open = false;
  book.drag = null;
  Snd.sfx('page');
  if (book.page.finished && !book.old) prepareCover();
}
function paperLayout() {
  const w = 480,
    h = 620;
  const k = Math.min((W - 26) / w, (H - SAFE.t - SAFE.b - 131) / h, 1.38);
  return { k, x: (W - w * k) / 2, y: SAFE.t + 49 + (H - SAFE.t - SAFE.b - 120 - h * k) / 2 };
}
function bookTools() {
  const width = Math.min(113, (W - 12) / 5);
  return ['ink', 'undo', 'sticker', 'save png', book.old ? 'close' : book.page.finished ? 'cover' : 'back'].map((text, i) => ({
    text,
    x: W / 2 + (i - 2) * width,
    y: H - SAFE.b - 34,
    width
  }));
}
function renderBook() {
  const { x, y, k } = paperLayout();
  label(book.noStorage ? 'storage full  /  save your page as a png' : 'draw on the page  ·  drag stickers', W / 2, SAFE.t + 25, 25, COL.chalk);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.shadowColor = '#101015';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#62695b';
  ctx.fillRect(-5, 0, 487, 626);
  ctx.shadowBlur = 0;
  drawLeafPage(ctx);
  ctx.restore();
  bookTools().forEach((a, i) => {
    linkWord(
      a.text,
      a.x,
      a.y,
      clamp(W * 0.063, 20, 29),
      i === 0 ? [COL.blue, '#ed9a99', COL.green][book.ink] : i === 4 ? COL.green : COL.chalk,
      a.width - 9
    );
  });
}
function drawLeafPage(c) {
  const n = book.page;
  c.save();
  c.beginPath();
  c.rect(0, 0, 480, 620);
  c.clip();
  c.fillStyle = '#f6efd9';
  c.fillRect(0, 0, 480, 620);
  const r = mulberry(7495);
  for (let i = 0; i < 1800; i++) {
    c.fillStyle = i % 2 ? '#a7773720' : '#ffffff80';
    c.fillRect(r() * 480, r() * 620, r() * 2, 0.8);
  }
  c.fillStyle = '#718db74a';
  for (let y = 101; y < 620; y += 31) c.fillRect(0, y, 480, 1);
  c.fillStyle = '#c770685c';
  c.fillRect(40, 0, 1.5, 620);
  for (let y = 49; y < 620; y += 75) {
    c.fillStyle = '#3b3632';
    c.beginPath();
    c.arc(17, y, 5.6, 0, TAU);
    c.fill();
  }
  function write(text, x, y, size, col = '#383746', width = 435 - x) {
    c.fillStyle = col;
    c.font = size + 'px ' + HAND;
    c.textBaseline = 'alphabetic';
    c.fillText(text, x, y, width);
  }
  write('dear nobody,', 54, 65, 48);
  write('friday', 346, 42, 28, INKS[1], 112);
  write(n.finished ? '9:16 pm' : 'july 14', 350, 66, 22, INKS[0], 100);
  const lines = [
    n.finished ? 'nothing really happened today.' : 'we went for a walk.',
    n.wet > 1 ? 'both pairs of socks. soaked.' : n.wet ? 'got jess in a puddle.' : 'it rained the whole way.',
    n.rode ? (n.hits ? 'the cart had one bad wheel.' : 'flew over all four bumps!') : 'jess still walks on her heels.',
    n.change.length
      ? 'found ' + n.change.length + (n.change.length === 1 ? ' quarter.' : ' quarters.')
      : n.shoe
        ? 'she had money in her shoe.'
        : 'we’re a quarter short.',
    { wave: 'i waved at him.', duck: 'i tried to hide. he saw.', jess: 'jess nearly told him.' }[n.order] || '...pizza?',
    n.pizza ? (n.treat ? 'one soda. two straws.' : 'kept the napkin.') : '',
    ['fridays, even when we’re 30.', 'we’re going to be neighbors.', 'we waited out the rain.'][n.future] || ''
  ];
  if (n.finished) lines.push('i hope we do it again tomorrow.');
  if (n.track || n.swam)
    write(
      [n.track ? 'mixtape ' + (n.track === 1 ? 'A' : 'B') : '', n.song ? 'our pool song' : n.swam ? 'pool after dark' : '']
        .filter(Boolean)
        .join('  +  '),
      54,
      373,
      24,
      INKS[2],
      238
    );
  lines.forEach((line, i) => write(line, 53, 127 + 31 * i, 26, '#39384a', 262));
  c.save();
  c.translate(116, 469);
  c.rotate(-0.135);
  c.fillStyle = '#fffcf0';
  c.fillRect(-45, -48, 154, 107);
  c.strokeStyle = '#ad4656';
  c.lineWidth = 1.3;
  c.strokeRect(-39, -42, 142, 95);
  write("LOU'S", -31, -12, 31, INKS[1], 114);
  write('2 for 1', -31, 23, 42, INKS[1], 110);
  write('two slices   $4', -30, 45, 19, INKS[0], 124);
  tape(c, -15, -56, 85);
  c.restore();
  if (book.images.length) {
    c.save();
    c.translate(324, 95);
    c.rotate(0.046);
    c.shadowColor = '#4a423865';
    c.shadowBlur = 5;
    c.shadowOffsetY = 3;
    c.fillStyle = '#fffef4';
    c.fillRect(0, 0, 137, 425);
    c.shadowBlur = 0;
    c.shadowColor = 'transparent';
    book.images.forEach((img, i) => {
      if (img.complete && img.naturalWidth) c.drawImage(img, 7, 7 + i * 97, 123, 92);
    });
    write('star arcade', 17, 415, 24, INKS[0], 118);
    tape(c, 21, -10, 98);
    c.restore();
  } else {
    c.save();
    c.translate(362, 231);
    c.rotate(0.11);
    sticker(c, { x: 14, y: -19, kind: 2 }, 2.1);
    write('our story.', -39, 52, 27, INKS[0], 121);
    c.restore();
  }
  if (n.pizza) {
    c.save();
    c.translate(261, 461);
    c.rotate(0.12);
    c.fillStyle = '#fffef1';
    c.fillRect(-40, -52, 81, 90);
    sticker(c, { x: 0, y: -6, kind: 0 }, 0.97);
    c.restore();
  }
  write(
    n.won ? 'i let you win.  - jess' : n.wet > 1 ? 'you started it.  - jess' : n.rode ? 'my turn to push.  - jess' : 'our diary.  - jess',
    132,
    572,
    32,
    INKS[0],
    303
  );
  if (n.cat) {
    c.save();
    c.translate(73, 548);
    c.rotate(-0.34);
    c.fillStyle = INKS[0];
    for (const [x, y, r] of [
      [0, 4, 8],
      [-11, -4, 3],
      [-5, -10, 3],
      [3, -11, 3],
      [10, -6, 3]
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    write('lou', -12, 33, 20, INKS[0], 42);
    c.restore();
  }
  for (const s of n.stickers) sticker(c, s, 1);
  c.lineWidth = 2.8;
  c.lineJoin = c.lineCap = 'round';
  for (const s of n.strokes) {
    c.strokeStyle = INKS[s.ink];
    c.beginPath();
    c.moveTo(s.xy[0], s.xy[1]);
    c.lineTo(s.xy[0] + 0.1, s.xy[1]);
    for (let i = 2; i < s.xy.length; i += 2) c.lineTo(s.xy[i], s.xy[i + 1]);
    c.stroke();
  }
  c.restore();
}
function tape(c, x, y, w) {
  c.fillStyle = '#e2c28491';
  c.fillRect(x, y, w, 20);
  c.fillStyle = '#fffaed66';
  for (let dx = 1; dx < w; dx += 7) c.fillRect(x + dx, y, 2, 20);
}
function sticker(c, s, k) {
  c.save();
  c.translate(s.x, s.y);
  c.scale(k, k);
  c.rotate(-0.16);
  c.beginPath();
  if (s.kind === 0) {
    c.moveTo(0, 17);
    c.bezierCurveTo(-43, -6, -12, -28, 0, -10);
    c.bezierCurveTo(13, -30, 40, -10, 0, 17);
  } else if (s.kind === 1) {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        r = i % 2 ? 10 : 23;
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
  } else {
    c.moveTo(-21, -15);
    c.quadraticCurveTo(0, -26, 20, -17);
    c.lineTo(6, 22);
  }
  c.closePath();
  c.lineJoin = 'round';
  c.lineWidth = 8;
  c.strokeStyle = '#fffef8';
  c.stroke();
  c.fillStyle = ['#e28b87', '#93b4bf', '#f2c76a'][s.kind];
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#604249';
  c.stroke();
  if (s.kind === 2)
    for (const [x, y] of [
      [-8, -10],
      [9, -6],
      [3, 5]
    ]) {
      c.fillStyle = INKS[1];
      c.beginPath();
      c.arc(x, y, 3, 0, TAU);
      c.fill();
    }
  c.restore();
}
function savePNG() {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 1860;
  const c = canvas.getContext('2d');
  c.scale(3, 3);
  drawLeafPage(c);
  const link = document.createElement('a');
  link.download = 'dear-nobody-friday.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
function undoInk() {
  const n = book.page;
  if ((n.strokes.at(-1)?.order ?? -1) > (n.stickers.at(-1)?.order ?? -1)) n.strokes.pop();
  else n.stickers.pop();
  keepPage();
}
function paperPoint(x, y) {
  const l = paperLayout();
  return [Math.round((x - l.x) / l.k), Math.round((y - l.y) / l.k)];
}
function bookDown(x, y, id) {
  if (book.drag) return;
  const n = book.page;
  const i = bookTools().findIndex(t => Math.abs(t.x - x) < t.width / 2 && Math.abs(t.y - y) < 29);
  if (i !== -1) {
    if (i === 0) book.ink = (book.ink + 1) % INKS.length;
    if (i === 1) undoInk();
    if (i === 2) {
      const j = n.stickers.length;
      n.stickers.push({ x: 90 + (j % 5) * 46, y: 395, kind: j % 3, order: j + n.strokes.length });
      keepPage();
    }
    if (i === 3) savePNG();
    if (i === 4) closeBook();
    return;
  }
  const [a, b] = paperPoint(x, y);
  if (a < 0 || a > 480 || b < 0 || b > 620) return;
  const s = n.stickers.findLast(s => Math.hypot(a - s.x, b - s.y) < 28);
  if (s) book.drag = { id, s };
  else {
    const stroke = { ink: book.ink, xy: [a, b], order: n.stickers.length + n.strokes.length };
    n.strokes.push(stroke);
    book.drag = { id, stroke };
    Snd.sfx('scratch');
  }
}
function bookMove(x, y, id) {
  const d = book.drag;
  if (!d || d.id !== id) return;
  const [a, b] = paperPoint(x, y);
  if (d.s) {
    d.s.x = clamp(a, 22, 458);
    d.s.y = clamp(b, 22, 598);
  } else {
    const xy = d.stroke.xy;
    if (Math.hypot(xy.at(-2) - a, xy.at(-1) - b) > 1.5) xy.push(a, b);
  }
}
function bookUp(id) {
  if (book.drag && book.drag.id === id) {
    book.drag = null;
    keepPage();
  }
}
