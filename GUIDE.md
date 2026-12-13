# Dear Nobody: code guide

A side-scrolling diary game about one Tuesday, in white ink on black paper. Vi walks to school, then the page turns to lunch. The player is "Nobody", glitter ink that can hop into drawn things or draw on the page. It's one canvas in plain JavaScript, with no build step and no libraries.

**[`PLAN.md`](PLAN.md) decides what gets built and in what order.** This file only says how the code works. Read it, then open only the file you need.

## How to run

- Voice clips load with `fetch`, so serve the folder: `python3 -m http.server`, then open http://localhost:8000. Opening `index.html` directly works too, but without voices.
- Add `#lunch` to the URL to start at lunch. Add `#loud` to start with the old v43 look (the "look" button or Q switches it while playing).
- Playable online copy: https://claude.ai/artifact/JVogZZt66ShrRLeiBh551P

## Files, in load order

All scripts are classic `<script>` tags that share one global scope, loaded in this order by `index.html`. Order matters only for code that runs at load time. Later files wrap earlier functions by reassigning them (for example `lunch.js` wraps `finish`, `startGame` and `render`).

| file | lines | what lives there | open it to change... |
|---|---|---|---|
| `js/core.js` | ~330 | the Pen (wobbly lines, line boil), handwriting, synth sounds and music, doodle shapes | how lines and handwriting look, sounds, music |
| `js/people.js` | ~280 | the diary screen layout, one procedural body for everyone, held items | body proportions, held things |
| `data/voice-durations.js` | 1 | `VO_DUR`: length in seconds of every recorded clip (generated) | add a line when you add a clip |
| `js/cast.js` | ~820 | how each person is drawn: faces, eyes, brows, mouths, heads | a character's look |
| `js/street.js` | ~190 | street layout (`GAPS`, `SX()`), Mrs. Kowalski's yard, Princess the dog, puddles, the bus | where things stand, props |
| `js/story.js` | ~320 | `STOPS` (the gates Vi waits at), `WISHES`, `HECKLE`, and `STORY`: every scene of the morning | the morning's story and lines |
| `js/engine.js` | ~2,110 | walking, voice playback, the narration queue, the speech director, how people think, the world rules (wet, mad, smitten...), doodle recognition, becoming things | game rules and systems |
| `js/atmosphere.js` | ~60 | the sky and depth behind the street | the background mood |
| `data/moods.js` | ~35 | `DEF_MOOD`, `LINE_MOOD`, `LISTEN`: which face each line gets and how listeners react | a character's mood on a line |
| `js/expression.js` | ~115 | mood faces, held poses, head tilts, Jess's tell | how moods look |
| `js/main.js` | ~140 | frame loop, title screen, the list page, input wiring | title, list page, controls |
| `js/look.js` | ~160 | keyline, gaits, bodies, far town, sun, the "cast" page on wide screens (each part can be switched off in `LOOK40`) | the overall look |
| `js/lunch.js` | ~370 | the page turn to lunch, the cafeteria and its people, the hard cut toward the bathroom, the lunch list | lunch, or adding the next page |
| `js/quiet.js` | ~230 | the new look for the morning street (v44-v45, on by default): softer swelling world lines, a suburb of dark houses, trees, fences and telephone poles against a warm glow, a warmer black page, bolder faces and a thicker paper edge around people. The "look: new/old" button or Q switches it; `#loud` starts with it off | the street's backdrop, palette, or dropping the new look |
| `data/lines.md` | | every scripted line, who says it, its clip, whether it's recorded | checking or rewriting dialogue |

## Common jobs

- **Change or add a line of dialogue:** find it in `data/lines.md` (it says which file). Its clip is `vo3/<voKey>.mp3`, where the key is a hash of the words (`voKey` in `js/engine.js`; cast lines hash `"<id>:<line>"`). Changing the words means a new recording, or the line falls back to babble. Add the new clip's length to `data/voice-durations.js`.
- **Give a line a mood:** add it to `LINE_MOOD` in `data/moods.js` (lowercase, exact text).
- **Tweak a character's look:** their `drawXxx2` function in `js/cast.js` (Vi is `drawVi`).
- **Move a prop or a stop:** `js/street.js` for positions, `STOPS` in `js/story.js` for gates.

## Things to know

- **Stops are gates.** Vi stops at Jess, Mrs. Kowalski, the puddle and the bus until that stop's goal is done (`done()` in `STOPS`), or until its `patience` runs out and you tap again.
- **Lunch swaps the story.** `startLunch` in `js/lunch.js` copies the `LUNCH` methods over `STORY` and swaps habits, the room and the far background. `startGame` puts the morning back.
- **The lunch ending** is `blame()`, then `jessGoes()`, then `end()`. `finish()` then shows the silent hard cut (`hardCut`, `renderCut`) before the list page. The bathroom itself isn't built.
- **Which Vi:** `VI_LOOK` in `js/cast.js`. The default `'old'` is the round Vi with the pink clip and the heart (drawn by `drawChar2` and `HEADS.vi`), musab's pick on Nov 29. `'new'` is the tall Vi with the stripe (`drawVi`). Add `#vi-new` to the URL to see the tall one. `CHALKW` sets how thick people's chalk outlines are.
- **Controls today:** tap the street to walk, double-tap to run, press and hold to have her follow your finger. Arrow keys and space work for testing.
- **Voice:** only clips listed in `VO_DUR` are loaded, from `vo3/`. Some clips match lines that are put together while playing, so don't delete a clip because you can't find its words in the code.
- **Lessons from earlier builds** (all are in `PLAN.md` too): one clock and one line at a time; your finger always wins; nothing runs on a hidden timer; record voice only after the writing is final; finish one slice completely before building the next.
- Older versions are in the git history: v41 is commit `423f55c`, and v36 to v40 are in its `archive/` folder.
