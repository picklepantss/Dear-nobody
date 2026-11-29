# Dear Nobody Walk: guide

A side-scrolling diary game about one Tuesday. Vi walks to school, then the page turns to lunch; the player is "Nobody", glitter ink that can hop into drawn things or draw on the page. Everything is one canvas, plain JavaScript, no build step, no libraries.

**What to build, and in what order, is decided in [`PLAN.md`](PLAN.md): the Finish Plan, the one official design guide.** This file only says how the code works. Its "Plan vs build" list says where the code differs from the plan. `DESIGN-NOTES.md` holds the lessons behind the plan; if they ever disagree, `PLAN.md` wins.

Read this first, then open only the file you need.

## How to run

- Open `index.html` in a browser. Voice clips load with `fetch`, so for sound serve the folder instead of double-clicking: `python3 -m http.server` in this folder, then open http://localhost:8000.
- Playable online copy: https://claude.ai/artifact/JVogZZt66ShrRLeiBh551P (has a "see v36" link to the version before the expressiveness pass).

## Files, in load order

All scripts are classic `<script>` tags sharing one global scope, loaded in this order by `index.html`. Order matters only for code that runs at load time; everything inside functions can call anything.

| file | lines | what lives there | open it when you want to change... |
|---|---|---|---|
| `js/core.js` | ~670 | the Pen (wobbly lines, line boil), handwriting, synth sounds and music, doodles, platforms, background doodles | how lines/handwriting look, sound effects, music |
| `js/people.js` | ~320 | the diary screen layout, one procedural body for everyone, held items, speech bubbles, little effects | body proportions, bubbles, effects |
| `data/voice-durations.js` | 1 | `VO_DUR`: length in seconds of every recorded clip | (generated; update when you add clips) |
| `js/cast.js` | ~820 | how each person is drawn: Vi, Jess, Leo, Brad, Mrs. Kowalski, Mom; faces, eyes, brows, mouths, heads | a character's look or faces |
| `js/street.js` | ~190 | street layout (`GAPS`, `SX()`), Kowalski's yard, Princess the dog, gnome, puddles, the bus | where things stand on the street, props |
| `js/story.js` | ~320 | `STOPS` (the gates Vi waits at), `WISHES`, `HECKLE`, and `STORY`: every scene of the morning | the story, scripted lines, scene order |
| `js/engine.js` | ~2,150 | walking, voice playback, narration queue, the speech director, how people think, the world rules (wet, mad, smitten...), drawing recognition, the toybox (you are Nobody), the walk pad | game rules and systems (rarely needed for story edits) |
| `js/atmosphere.js` | ~70 | v38: the sky and depth behind the street (sun, far skyline with lit windows, slow clouds, a plane, the school tower on the horizon) | the background mood |
| `data/moods.js` | ~35 | `DEF_MOOD`, `LINE_MOOD`, `LISTEN`: which face/pose each line gets and how listeners react | a character's mood on a line |
| `js/expression.js` | ~115 | v37 expressiveness: mood faces, held poses, head tilts, bigger reactions, Jess's tell | how moods look |
| `js/main.js` | ~140 | frame loop, title screen, ending, input wiring | title/ending, controls |
| `js/look.js` | ~170 | v40 look pass: keyline, gaits, bodies, far town, sun, laptop cast page | the overall look |
| `js/lunch.js` | ~360 | v41/v42: the day goes on. the morning ends in a page turn to the cafeteria, the lunch stop, its room and light, the hard cut, the ending page | the lunch scene, or adding the next stop |
| `data/lines.md` | | every scripted line found in the code, who says it, its audio file, whether it's recorded | checking or rewriting dialogue |

## Common jobs

- **Change or add a line of dialogue:** find it in `data/lines.md` (it says which file), edit it in `js/story.js`. Its voice clip is `vo3/<voKey>.mp3`, where the key is a hash of the words (see `voKey` in `js/engine.js`; cast lines hash `"<id>:<line>"`). Changing the words means recording a new clip, otherwise the line falls back to babble. Add the new clip's duration to `data/voice-durations.js`.
- **Give a line a mood:** add it to `LINE_MOOD` in `data/moods.js` (lowercase, exact text).
- **Tweak a character's look:** their `drawXxx2` function in `js/cast.js` (Vi is `drawVi`).
- **Move a prop or a stop:** `js/street.js` for positions, `STOPS` in `js/story.js` for gates.

## v42 (2026-11-29): lunch matched to the Finish Plan

`PLAN.md` is now the official guide. The Nov 29 outline ("Dear Nobody Walk: the rest of the day": mixtape, detention, skate spot) is superseded, so v41's pieces of it are gone. Lunch now follows the plan's page 3: cafeteria chaos, then a hard cut toward the bathroom.

- **No mixtape.** The two mixtape lines in the morning (story.js, x 2470) and the `fakeCheck` hook are removed. At lunch the tape recorder, "track twelve" and the playback are removed too.
- **No detention.** `detention()` is now `blame()`: the lunch lady comes over, "you. the one in black." / "...me?" / "you know what." / "i genuinely did not know what." No detention, no call to Mom.
- **Jess leaves first** (`jessGoes()`): "i'll be right back." She walks out the EXIT door and leaves her tray. Then the door glints and you walk Vi out after her.
- **The hard cut** (`hardCut`, `renderCut`): no fade, music and room sound stop at once. A silent page with one door marked GIRLS and a flickering tube light, then "(to be continued.)". Tap after 2.5 seconds, or wait 7, and the list page follows. This is where the build stops: the bathroom scene itself is not built.
- **The list** ends with "whatever the lunch lady thinks i did." and "(to be continued.)".
- Both lunch paths (answer Brad, or let him dump his tray) reach the cut and the list, checked at phone (390×844) and laptop (1440×900) size with no console errors.
- Changed and new lines are text only. They are listed in `data/lines.md`, "v42".
- v41 backup: `archive/v41-split/`.

## v41 (2026-11-29): lunch, the first stop after the gate

*Superseded in part by v42: the mixtape, the tape recorder and the detention ending below are removed.* The story outline was the Claude Doc "Dear Nobody Walk: the rest of the day" (now superseded by `PLAN.md`). This version built its first new stop and nothing else.

- **The want.** In the morning (story.js, x 2470) Vi says she's making Jess a mixtape for Saturday and track twelve has to be Jess laughing, a real one. After that, Jess's first laugh gets a pencil "(fake.)".
- **The page turn.** The morning no longer ends on the list page. `finish()` is wrapped in `js/lunch.js`: the first time it's called, the page turns to lunch (`startLunch`). The list page comes after lunch, with the morning's items and lunch's together.
- **The room.** `CAF` holds every position. Flat white tube light (one flickers and buzzes), windows onto the drizzle, a clock stuck on 12:04, the counter with the lunch lady behind it, a back table of people who aren't in this story. No birds or wind indoors (`S.indoor`).
- **The stop.** Vi walks past Brad's table (he says something about what you did to him this morning, `BRAD_REMEMBERS`), sits with Leo and Jess, puts the recorder on the table. Jess fake-laughs. Brad gets up with his tray and walks over slowly; the wish "i wish brad would just... leave us alone." opens (`WISHES.lunch`).
- **Three answers (and the rest).** A heart on Brad: he falls for the lunch lady ("...extra pudding?"). Hop into the ketchup and tap: SPLURT. Scribble him out: his tray drops. Sun, rain, lightning and the fly also work. Any answer: Jess laughs, Vi records it, plays it back, and it's the fake one.
- **The funny failure.** Do nothing and Brad dumps his tray on Vi. Jess laughs for real, the big one with the snort, and the recorder was off.
- **Either way:** the lunch lady gives Vi detention and calls her mom (if Mrs. Kowalski already did, Vi says "get in line."). Vi walks out the EXIT door and the list page shows "(to be continued: detention, 3 p.m.)".
- **Play lunch directly:** open `index.html#lunch`.
- New lines are written but not recorded: the list is at the bottom of `data/lines.md`.
- Small engine edits: `WORLD` is now `let` (each place sets its own width), the street's wind and birds are skipped indoors, the lunch lady has a babble voice.
- v40 backup: `archive/v40-split/`.

## v40 (2026-11-29): look pass

All in `js/look.js` (loaded last, after main.js), except small edits in engine.js. Each part can be turned off in `LOOK40`.

- Keyline: every person gets a thin paper-coloured edge so crowds separate.
- Bodies: Brad bigger and broader, Leo lankier, Jess shorter with a bigger face (`LK2`, `LOOK`).
- Faces: bigger eyes and brows (`FACEK`).
- Walks: each person has a gait (`GAIT`: stride, lift, knee, tempo, bob, sway).
- Far town: pencil hatching instead of flat blocks; peach sun with drawn rays.
- Laptops: the empty side becomes a facing page, "the cast", filling in as you meet people (`drawCastPage`).
- engine.js: hints and asides bigger and brighter, header doodles readable, corrections always gel red, asides stack under faces.
- v39 backup: `archive/v39-split/`.

## v39 (2026-11-29): top 3 art fixes

- Leo's accent is lime (`ACC.lime`, `--lime`), so he no longer melts into Vi's violet. Mrs. Kowalski keeps lavender.
- Speech words sit above everyone's hair with a small tail (`headTop`, `headsUnder`, `HAIRUP` in `js/engine.js`, used by `drawSaid`). Pencil asides (`drawNotes`) slide under faces instead of across them.
- Camera zoom `Z` went from 1.45 to 1.65 so people are bigger on phones.
- v38 files are kept in `archive/v38-split/`. Art review and screenshots: `art-review/`.

## Things to know

- **Stops are gates.** Vi stops at Jess, Mrs. Kowalski, the puddle and the bus until that stop's goal is done (`done()` in `STOPS`), or until its `patience` runs out and you tap again. At Mrs. Kowalski's the goal is a wish (drawing something for her), so holding "walk" alone waits there.
- Voice clips: `vo3/` is used by the game. `vo2/` holds older clips nothing loads.
- `index.html` here is the split version. The old single-file versions are in `archive/` (they expect `vo3/` next to them, so copy them up a level to run).
