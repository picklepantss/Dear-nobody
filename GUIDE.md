# Dear Nobody: code guide

The girl is Cleo. In the code she is `vi` (`G.vi`, `drawVi`) from an older name; her colour is `COL.pink`, which is sage green. Jess is `jess` (`COL.blue`). Jess's dad, Mr. Pickett, is `dad` (`COL.dad`, red).

One canvas, plain JavaScript, no build step, no libraries, no image files. The scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`.

| file | what lives there | open it to change... |
|---|---|---|
| `data/voice-durations.js` | `VO_DUR`: how long every recorded clip is | add a line when you add a clip |
| `src/chalk.js` | colours (`COL`), the paper, the pen (`Pen.line`, `shape`, `hatch`, `fill`, `glow`), handwriting (`Hand`) | how chalk, pencil and paper look |
| `src/sound.js` | small synth sounds (`Snd.sfx`), the guitar loop, voice clips | sounds, music, voice |
| `src/cast.js` | the three people: poses (`RIG`, `POSES`), how they move, faces (`FACES`), how each is drawn | a pose, a face, a character's look |
| `src/world.js` | where things are (`X`, `HOUSE`), the evening sky, lamps, Jess's house and windows, the garage and the bike, the mailbox | the street, or a prop |
| `src/story.js` | every line (`T`, `TC`, `FX`) and each beat of the evening in order | the story, the lines, the timing |
| `src/doodle.js` | your gold line and what a drawing becomes (worn, rain, creature), and rubbing it out | anything you draw |
| `src/main.js` | the frame loop, camera (`VIEW`), touch and keys, drawing a frame, title and end pages | controls, layout, screens |

## How the pieces work

- **Units.** The street is drawn in units: Cleo is about 100 tall, feet at y 0, up is negative. `K` turns units into screen pixels; `KB` is the base, the camera's `G.zoom` multiplies it.
- **Poses, not drawings.** A body is a few numbers (`RIG`: lean, head tilt, crouch, where the hands and feet are). `pose(a, 'name', { k, z })` sets where they're going and a spring per number takes them there, so they overshoot and settle. `k` is stiffness (bigger is snappier), `z` damping (smaller is bouncier). `nudge(a, {...})` changes a few numbers and keeps the rest. Heads are slower than hands (`QUICK`), so a move leads with the hands.
- **Squash and hops.** `jump(a, v)` is a real hop with gravity; landing squashes (`kick`). `glide(a, x, dur, ease)` moves someone along the street with an ease from `EASE`.
- **Things that trail.** `trail(a, key, ...)` is a spring in screen space for hair, drawstrings, the rag and a shoe held by the heel. `rope(...)` is a dangling lace that drags on the ground. Both remember where they were, so they lag behind when someone moves.
- **Never still.** Everyone breathes, blinks and shifts weight. `autoGaze` (main.js) makes people look at whoever is talking. Mr. Pickett's work loop (`dadWork`) has its own rhythm: tighten, tighten, pause, wipe his brow.
- **Beats.** A beat is a generator in `story.js`. It runs top to bottom and `yield`s whenever it waits: `yield narr(T.job)` (Cleo writes a line), `yield say(G.jess, 'here')` (out loud, over their head), `yield secs(1)`, `yield until(() => ...)`. One beat runs at a time. `side(gen)` runs something alongside; `act(a, gen)` gives one person their own loop.
- **Triggers.** `mkTriggers` says where each beat starts. A trigger's `stop` is where Cleo stops by herself until the beat lets go (`G.stopX = null`).
- **Every wait ends.** A line without a recorded clip is written out at reading speed. A clip that never reports its end is stopped by a timer (`voPlay`). Nothing waits on sound.
- **Voice.** Cleo's lines are keyed by `voKey(words)`, everyone else's by `voKey('who:words')`. None of the evening's lines are recorded yet.
- **Camera.** `G.view` is `null` (follow Cleo), `VIEW.garage`, `VIEW.house` or `VIEW.bye`: a part of the street to fit on screen. On a phone the house view makes sure the bedroom window is in shot.
- **Layout.** On a tall phone Cleo's writing sits under the street. On a wide screen it sits top left.

## The evening, in order

1. `opening`: title, then the street at dusk. `strollLooks` has her look around as she walks.
2. `jobBeat`, `lampBeat` (the lamp turns on as she passes, `stepWorld`), `crackBeat` (she hops the crack, `stepStreet`; a pebble gets kicked), `houseBeat`.
3. `garageBeat`: Mr. Pickett straightens up, waves the wrench, "CLEOPATRA!".
4. `yellBeat`: she cups her hands. Jess pops up at the bedroom window, "i'm coming!", gone.
5. `runBeat`: Jess passes the landing and downstairs windows (`j.inside`, drawn inside `drawJessHouse`), thumps written where they happen (`noise`), then a quiet beat.
6. `doorBeat`: the door, socks, two sneakers, the mailbox, the shoulder. The shoes are `j.shoes.B` / `j.shoes.F`: `st` is `'hand'` or `'foot'`, `on` how far on (0 to 1), `crush` the trodden heel.
7. `byeBeat`: bye to the dad, who answers without looking and drops the wrench. Then you walk them off; `jessHeel` has her stop to fix her heel. `ending` writes "anyway. that's jess." and "(to be continued.)", then the end page asks "again?".

## Your line (doodle.js)

- **Where a touch starts decides it** (`down` in `main.js`). One of your drawings: you're handling it. On the ground strip or below (world y > -20): it walks her, a tap on a person pokes them. Above that is air: a tap still walks her, a drag draws.
- **On release** `penEnd` decides what it was by where it is. Shorter than 25 units, it fades. On somebody's head (`headAt`), they wear it: it's kept in their head space (`a.headM`) and moves with them. High in the sky (y < -150) over somebody, it rains. Anything else wakes up as a creature and follows her; she names it (`DOODLE.names`). At most three; a fourth makes the oldest go.
- **Shrink to fit** (`FIT`): creatures 46 across at most, hats 44, rain 130 wide.
- **Rubbing out**: scrub back and forth over one of yours. A named creature gets a goodbye line.
- Her lines about it are in `DOODLE`, written only when the page is quiet (`hush`).

## Testing

`?manual` stops the clock: `adv(seconds)` steps and draws, `skipTo('house' | 'yell' | 'run' | 'door' | 'bye')` jumps to a moment. `?speed=3` plays fast. `cast-sheet.html` shows everyone in a few poses.
