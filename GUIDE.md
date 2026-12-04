# Dear Nobody: code guide

One canvas, plain JavaScript, no build step, no libraries. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/voice-durations.js` | `VO_DUR`: how long every recorded clip is | add a line when you add a clip |
| `src/chalk.js` | colours, the paper, the pen (`Pen.line`, `Pen.shape`, `Pen.hatch`, `Pen.glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds, the guitar loop, voice clip loading and playing | sounds, music, voice |
| `src/cast.js` | how Vi, Jess, Leo and Brad are drawn, their faces (`FACES`) and walk | a character's look or expression |
| `src/world.js` | where things are on the street (`X`), houses, trees, lamps, Mrs. Kowalski, birds, and the drawings of each wish | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `PENCIL`), the wishes (`mkGhosts`, `GRANT`), and each beat of the morning in order | the story, the lines, the pacing |
| `src/doodle.js` | your own gold line: drawing in the air, and what a drawing becomes (traced, worn, weather, creature) | anything you draw that isn't rubbing |
| `src/main.js` | the frame loop, camera, touch and keys, drawing a frame, title and end pages | controls, layout, screens |

## How the pieces work

- **Units.** Everything on the street is drawn in "units": Vi is about 100 tall, her feet at y 0, up is negative. `K` converts units to screen pixels.
- **The pen.** `Pen.line(points, { w, col, kind: 'chalk' | 'pencil', seed, p })`. `p` (0 to 1) is how much of the line is drawn so far; that is how the world and the wishes draw themselves in. Lines are rebuilt a few times a second with new wobble (`Pen.boil`).
- **The world draws itself.** Each street item in `buildWorld` has a reveal value that rises once Vi is within `REACH`. The dark around her is one gradient in `render`; granting the sun pushes it back.
- **Beats.** A beat is a generator function in `story.js`. It runs top to bottom and `yield`s whenever it waits: `yield narr(T.kow)` (Vi says a line), `yield say(jess, 'eyeliner')`, `yield secs(1)`, `yield until(() => ...)`. One beat runs at a time, in order.
- **Triggers.** `mkTriggers` lists where each beat starts. A trigger's `stop` is where Vi stops by herself until the beat lets go (`G.stopX = null`). Stops are short and nothing waits on a hidden timer.
- **Wishes.** `offer('sun', text)` shows a pencil wish. Touching it calls `grant`, which draws it in and runs `GRANT.sun`. A wish you walk away from retracts once it scrolls off the page.
- **Voice.** Vi's lines are keyed by `voKey(words)`, everyone else by `voKey('who:words')`, same as the first build. Change the words and the clip no longer matches, so the line goes silent until it is recorded again. All lines used today have clips.
- **Layout.** On a tall phone Vi's writing sits under the street and the sky stays free. On a wide screen it sits top left.

## Adding a stop to the walk

1. Put a place in `X` (`world.js`) and draw what stands there with `item(...)` in `buildWorld`.
2. Add its lines to `T` / `TC` / `PENCIL` (`story.js`).
3. If it has a wish: add it to `mkGhosts` (where it is, how it is drawn, what the end page says) and its answer to `GRANT`.
4. Write the beat as a generator and add it to `mkTriggers`.

## The bus stop, done by hand (Dec 2026)

- **Opening** (`opening` in `story.js`): after "dear nobody." the game waits for one touch (`G.helloAsk` / `G.hello`), then Vi explains pencil wishes (`HELLO`).
- **One verb: rubbing.** Every pencil wish is inked in by rubbing over it (`rubWish` in `story.js`, pointer mode `ink` in `main.js`). Each wish has `need`, how much rubbing it takes. The ink shows as you go: the chalk drawing is drawn over the pencil up to `g.ink`. A plain tap marks it a little and shows the hint "rub it in." once. Space still grants instantly.
- **What she rubbed out** (`ERASED`, `rubErased`, `drawErased`). At the bus stop she writes `ERASED.bus`, erases it (`eraseT`), then writes the Brad wish. The dent stays. Rubbing over it (pointer mode `erase`) lays down slanted lead strokes on a small canvas (`G.erased.cv`), with the letters cut out so they show dark. Enough rubbing sets `G.S.read` and runs `foundIt` in the side lane (`side`, for reactions that must not wait behind a beat). It pays back twice: "(don't tell jess.)" after "is this you?", and a line on the end page.
- **Brad has two answers** (`BRADWAYS`): the cloud (rub it) or the can (a toy: roll it under his foot). `settleBrad` closes the other once one is chosen. The fly, the headphones and the dragged word were cut in Dec 2026 to keep one verb; they're in git history. The headphones (being kind) may come back at lunch.
- **Toys** (`stepToys`): the can starts at Jess's corner, Vi kicks it along, you can roll it (only a roll by you counts against Brad). Birds on the wire can be dragged and flown once they have their sunglasses.
- **Brad has a third answer** (Dec 2026): scribble over his mouth (`scrib` in `BRADWAYS` / `GRANT`, granted from `doodle.js`). "mmf.", she calls it a moustache, the bus comes.
- **Replay**: on the end page, "(or just the bus stop.)" calls `toBusStop()`.
- New lines are handwriting only; they have no voice clips yet.

## Your line stays (doodle.js, Dec 2026)

- **Where a touch starts decides it** (`down` in `main.js`). Special touches first, as before: the rubbed-out line, a pencil wish (rubbing, mode `ink`, unchanged), the can, a bird, a creature (tap: it hops and squeaks). Then: on the ground strip or below (world y > -20) it walks her, and a tap on a person there pokes. Above that is the air: a tap still walks her (or pokes the person you tapped, on release); once it moves more than 12px it is a drawing (mode `draw`: `penStart` / `penMove` / `penEnd`). On a tall phone the diary sits under the street, so drawing can't start there.
- **While you draw**: the line is gold chalk (`COL.gold`, only ever you), with a few gold sparks and a soft `Snd.noise` scratch every few pixels, higher when faster. Everyone's `gaze` follows the tip.
- **On release** `penEnd` decides what it was, by where it is, never by its shape. First match wins. Shorter than 25 units: it just fades.
  1. **Traced**: 55% or more of it lies over an offered pencil wish. It's fed through `rubWish` a segment at a time, so it inks the wish exactly like rubbing, then fades.
  2. **Worn**: its middle is on somebody's head (`HEADC`, `HEADTOP`). Stored in their facing space and drawn inside the same transform as `begin` in `cast.js`, so it turns, hops and squashes with them. On Brad, over his mouth, while his wish is offered: grants `scrib`. Anyone else reacts (a hop, a line they already have, her pencil guess).
  3. **Weather**: its middle is high in the sky (y < -150) and somebody stands under it. It rains blue from its lowest points for 6 seconds, then stays as a quiet doodle. Whoever is under it gets `wet`. Over Brad while his wish is offered it grants `cloud` (with `S.cloudGone` set, so her chalk cloud isn't drawn: yours is the cloud).
  4. **Creature**: anything else. After .8s it gets two dot eyes, lands (or floats, if drawn high) and follows her: one just ahead, one just behind, one further ahead. At most three; a fourth makes the oldest hop and fade. The first time each wakes she names it in pencil (`DOODLE.names`) and it goes on the end page (`G.did`, the first three only).
- **Her lines about it** are in `DOODLE` (handwriting only, no voice). They are written with `note` (never queued, at most one every 3s) or, for names, from the `side` lane once the page is quiet. `hush` is what quiet means: no beat running, no voice, not the rubbed-out line being written, rubbed or found, not the ending.
- **State** lives in `G.dd` (made on first use, gone with `newGame`). The player's points are kept as drawn (thinned to 2.5 units apart); `Pen.line` gives them the usual wobble.
