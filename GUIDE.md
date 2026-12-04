# Dear Nobody: code guide

The girl is called Nell. In the code she is still `vi` (`G.vi`, `drawVi`, `T.vi`) from before her name changed; her colour is still `COL.pink`, now sage green.

One canvas, plain JavaScript, no build step, no libraries. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/voice-durations.js` | `VO_DUR`: how long every recorded clip is | add a line when you add a clip |
| `src/chalk.js` | colours, the paper, the pen (`Pen.line`, `Pen.shape`, `Pen.hatch`, `Pen.glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds, the guitar loop, voice clip loading and playing | sounds, music, voice |
| `src/cast.js` | how Vi, Jess, Leo and Brad are drawn, their faces (`FACES`) and walk | a character's look or expression |
| `src/world.js` | where things are on the street (`X`), houses, trees, lamps, Mrs. Kowalski (and her wave), birds, the puddle, the bus, the can | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `PENCIL`), her thoughts (`THINK`, `REACT`), and each beat of the morning in order | the story, the lines, the pacing |
| `src/doodle.js` | your own gold line: drawing in the air, and what a drawing becomes (worn, weather, creature) | anything you draw that isn't rubbing |
| `src/main.js` | the frame loop, camera, touch and keys, drawing a frame, title and end pages | controls, layout, screens |

## How the pieces work

- **Units.** Everything on the street is drawn in "units": Vi is about 100 tall, her feet at y 0, up is negative. `K` converts units to screen pixels.
- **The pen.** `Pen.line(points, { w, col, kind: 'chalk' | 'pencil', seed, p })`. `p` (0 to 1) is how much of the line is drawn so far; that is how the world and the wishes draw themselves in. Lines are rebuilt a few times a second with new wobble (`Pen.boil`).
- **The world draws itself.** Each street item in `buildWorld` has a reveal value that rises once Vi is within `REACH`. The dark around her is one gradient in `render`, driven by `G.light`, which is her mood (`G.mood`, see below).
- **Beats.** A beat is a generator function in `story.js`. It runs top to bottom and `yield`s whenever it waits: `yield narr(T.kow)` (Vi says a line), `yield say(jess, 'inside')`, `yield secs(1)`, `yield until(() => ...)`. One beat runs at a time, in order.
- **Triggers.** `mkTriggers` lists where each beat starts. A trigger's `stop` is where Vi stops by herself until the beat lets go (`G.stopX = null`). Stops are short and nothing waits on a hidden timer.
- **Thoughts.** `think('kow', text)` is what she's thinking about now (`G.th`, one at a time). Every finished drawing is offered to `heard` (from `penEnd`): if `THINK[id].near(...)` says it's near, `answer` runs `REACT[id]`. Leo's answer only sets `S.warned`; his beat does the rest.
- **Voice.** Vi's lines are keyed by `voKey(words)`, everyone else by `voKey('who:words')`, same as the first build. Change the words and the clip no longer matches, so the line goes silent until it is recorded again. All lines used today have clips.
- **Layout.** On a tall phone Vi's writing sits under the street and the sky stays free. On a wide screen it sits top left.

## Adding a stop to the walk

1. Put a place in `X` (`world.js`) and draw what stands there with `item(...)` in `buildWorld`.
2. Add its lines to `T` / `TC` / `PENCIL` (`story.js`).
3. If she thinks about it: add it to `THINK` (`near`, `at` for space, `did` for the end page) and what she does to `REACT`. Keep it real: the street reacts to her, never to the ink.
4. Write the beat as a generator and add it to `mkTriggers`.

## The bus stop, done by hand (Dec 2026)

- **Opening** (`opening` in `story.js`): after "dear nobody." the game asks you to draw (`G.helloAsk`, hint "you are nobody. draw something."). The first real stroke, anywhere, is the hello: `penEnd` makes it a creature whatever it lies on and stores it in `G.hello`. A plain tap only sparkles (`helloTap`), Vi glances, and the hint becomes "drag your finger. draw anything.". Space/Enter draws a small wobbly loop next to her for you (`autoLoop`). When it wakes she jumps, writes `HELLO.weird`, `HELLO.drew`, then its name (the opening writes it, `c.line`), then `HELLO.how` / `HELLO.make` (she thinks in pencil; you could draw back). The street draws in and walking unlocks as she starts "i'm vi..." (about 14s from your drawing at normal speed). From the hello on you can draw; `G.lock` only stops walking. Before the street is drawn, everything above her feet is air.
- **What she rubbed out** (`ERASED`, `rubErased`, `drawErased`). At the bus stop she writes `ERASED.bus`, erases it (`eraseT`), then writes the Brad thought. The dent stays. Rubbing over it (pointer mode `erase`) lays down slanted lead strokes on a small canvas (`G.erased.cv`), with the letters cut out so they show dark. Enough rubbing sets `G.S.read` and runs `foundIt` in the side lane (`side`, for reactions that must not wait behind a beat). It pays back twice: "(don't tell jess.)" after "is this you?", and a line on the end page.
- **Toys** (`stepToys`): the can starts at Jess's corner, Vi kicks it along, you can roll it (only a roll by you counts against Brad). Birds on the wire can be dragged and flown.
- **Replay**: on the end page, "(or just the bus stop.)" calls `toBusStop()`.
- New lines are handwriting only; they have no voice clips yet.

## Your line stays (doodle.js, Dec 2026)

- **Where a touch starts decides it** (`down` in `main.js`). Special touches first, as before: the rubbed-out line, the can, a bird, one of your own drawings (mode `own`, below). Then: on the ground strip or below (world y > -20) it walks her, and a tap on a person there pokes. Holding a finger there keeps her walking toward it: `update` re-derives `G.target` from the finger every frame (still stopped by `G.stopX` and `G.lock`); letting go after a hold stops her, a tap walks her to the spot. Above that is the air: a tap still walks her (or pokes the person you tapped, on release); once it moves more than 12px it is a drawing (mode `draw`: `penStart` / `penMove` / `penEnd`). On a tall phone the diary sits under the street, so drawing can't start there.
- **While you draw**: the line is gold chalk (`COL.gold`, only ever you), with a few gold sparks and a soft `Snd.noise` scratch every few pixels, higher when faster. Only Nell's `gaze` follows the tip: nobody else can see it.
- **On release** `penEnd` first asks `heard` whether it's near what she's thinking about (see "The one rule"). Then it decides what it was, by where it is, never by its shape. First match wins. Shorter than 25 units: it just fades.
  1. **Worn**: its middle is on somebody's head (`HEADC`, `HEADTOP`). Stored in their facing space and drawn inside the same transform as `begin` in `cast.js`, so it turns, hops and squashes with them. The wearer has no idea. Nell glances and writes her guess (`DOODLE.worn`); on herself she gives a small start.
  3. **Weather**: its middle is high in the sky (y < -150) and somebody stands under it. It rains blue from its lowest points for 6 seconds, then stays as a quiet doodle. Nobody gets wet: the first time it's over somebody, Nell glances and writes a line (`rainSeen`, `DOODLE.rain`).
  3. **Creature**: anything else. After .8s it wakes, shrinks to pet size if it's big, gets two dot eyes, lands (or floats, if drawn high) and follows her: one just ahead, one just behind, one further ahead (a wide one a little further off). At most three; a fourth makes the oldest hop and fade. The first time each wakes she names it in pencil (`DOODLE.names`) and it goes on the end page (`G.did`, the first three only).
- **Shrink to fit** (`FIT`, `fitted`, `fitPts`). Your points are kept exactly in `d.src`; what's drawn is scaled about the drawing's own middle, over .4s with a little pop. A creature ends up at most 46 units across, a worn drawing 44, weather 130 wide. Small drawings stay their own size. A creature lives around its middle (`x`, `y`); ask `box(c)` and `eyes(c)` for its size now.
- **Rubbing your own drawing out** (`ownAt`, `ownStart`, `ownMove`, `ownUp`, `rubOut`). A drag that starts on a creature, worn drawing or weather is watched: if it leaves (less than 75% of its path inside the drawing's box plus 12 units) it is replayed as a new drawing; if it stays and its path passes 2.5x the box's diagonal, the drawing is rubbed out. It smudges and fades as you rub (`d.rub`, `smudge`), the `erase` sound plays, and a named creature gets her goodbye line (`DOODLE.bye`, via `later`). Let go halfway after scrubbing back and forth and it comes back; a small drag that stayed on it without scrubbing is a drawing on top. A tap is what it always was: a creature squeaks, a worn drawing pokes whoever wears it, weather walks her.
- **Her lines about it** are in `DOODLE` (handwriting only, no voice). They are written with `note` (never queued, at most one every 3s) or, for names and goodbyes, with `later` (the `side` lane, once the page is quiet, given up after a while). `hush` is what quiet means: no beat running, no voice, not the rubbed-out line being written, rubbed or found, not the ending.
- **State** lives in `G.dd` (made on first use, gone with `newGame`). The player's points are kept as drawn (thinned to 2.5 units apart); `Pen.line` gives them the usual wobble.

## The first minute (Dec 2026)

- **Jess's phone buzzes three times** (`buzzAgain` in `story.js`, plus `buzzBeat`). Right after she joins at the corner: the buzz and her face only, Vi doesn't notice yet. At `X.buzz`: the voiced line, as before. After Leo joins: Vi writes `PENCIL.again`. The two new ones run in the `side` lane, wait for a quiet page, and are skipped rather than talk over a beat; `buzzBeat` waits for a buzz still showing. None of them stop her walking.
- **New lines** (handwriting only, no voice): `HELLO.drew`, `PENCIL.again`, and the two hints in `opening` / `helloTap`.

## The one rule (Dec 2026)

Only Nell can see the ink. Everyone else lives an ordinary Tuesday. Nothing you draw changes the street; it changes her, and she changes the day in small, real ways. The pencil wishes (sun, curtains, bridge, sunglasses, rain cloud), `rubWish`, `GRANT`, the moustache and the rain that soaked Brad were cut; they're in git history.

- **Thoughts** (`THINK`, `think`, `unthink`, `answer`, `REACT`, `stepThoughts` in `story.js`). One at a time, in `G.th`: `sky` after the wet sock, `birds`, `kow`, `leo` at the puddle, `brad` at the bus stop. A new one replaces the old. `heard(B, cx, cy, pts)` runs on every finished drawing. What counts as near:
  - sky: the drawing's middle is in the sky (y < -150).
  - birds: any point within 30 of a bird.
  - kow: the drawing overlaps her window, give or take 25.
  - leo: the middle within 75 of the puddle and low; or, checked every frame, an awake creature of yours standing in the puddle (within 48). Gerald at Nell's heel doesn't count.
  - brad: on him, over him (the drawing spans his x) or within 45 beside him. Only new drawings count: a creature that just walks past him with her doesn't.
  - the can is still a real can: rolled under Brad while she's thinking about him, `answer('brad', at, 'can')` runs `REACT.can`, and he trips.
- **What she does** (`REACT`): sky, she writes `PENCIL.sunned`; birds, a snort and `PENCIL.birded`; kow, she waves (`pose = 'up'`, `face = 'smile'`), `S.kowWave` makes Mrs. Kowalski wave back in `drawKow`, then `PENCIL.waved`; leo, inside `leoBeat`: she says `T.leoP` out loud, Leo `TC.huh`, `S.dodge` makes him hop the puddle (`update`), `TC.sup`, `PENCIL.words`; brad, she laughs (`T.ha`), covers her mouth (`wide`, blush, `pose = 'up'`), `TC.funny`, Jess `TC.jlaugh`, `T.laughed`, the bus. Walking past the window without drawing: "fine. stare." (`SKIP.kow`). Leo falls in, Brad's skip, unchanged.
- **Light is her mood** (`mood(d)`, `G.mood`, 0 to 1). `G.light` follows it slowly in `update` and the dark in `render` follows `G.light`. Up: sun +.18, birds +.12, wave +.15, Leo +.15, laugh +.2, can +.12, each new creature named +.04. Down: the stare -.1, Leo falling -.08, Brad's jab -.06.
- **End page**: "things that happened today. not my fault:" then `G.did` (each thought's `did`, the creatures), then "(i think somebody's keeping me company.)".
- **Hint**: "draw something for her." once, at the sky, gone as soon as you draw. Space draws a little loop at `THINK[id].at()`.
- **Pokes** still make people answer (a tap on a person, or on a hat they wear). That's you touching them, not ink they can see; worth a look under a thumb.
- New lines (handwriting only, no voice): `PENCIL.leo`, `PENCIL.sunned`, `PENCIL.birded`, `PENCIL.waved`, `PENCIL.words`, `T.leoP`, `T.ha`, `T.laughed`, `TC.huh`, `TC.funny`, `TC.jlaugh`, new `HELLO.how` / `HELLO.make`, `DOODLE.worn.jess`, `DOODLE.rain.jess`, each `THINK[id].did`, the hint, and the end page header and closing line.
