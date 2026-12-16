# Dear Nobody

It's a rainy Friday in July. Cleo's writing down what happened on the walk to get pizza. Jess has a different memory of it and a blue pen.

## How to play

Tap **open diary** or press Enter. Draw on Jess and give her a second to answer. When you're ready, tap **go on**.

- Hold the street to walk, tap a puddle or tap Jess. The arrow keys and A/D walk too. Shift hurries, Space hops and E pets Lou when he's close.
- Cross out an underlined sentence on a scrap of paper with a finger, mouse or Space. Leave it alone to let Cleo tell her version.
- Tap **diary** or press B during the walk. Change ink, draw, rub out a line or try erasing Jess's handwriting. Use the arrows for older pages, E to toggle the eraser, Z to undo, S to save a PNG and Enter to return. On a small landscape screen, zoom in with R and scroll in the left margin.
- At the pool, run a finger through the water. At the bus stop, draw from one earbud to the other. Try different pens.
- Tap the music note or press M on the street for sound. Press P to pause. From pause, 2 skips ahead to the flyer during the opening and H returns to the cover.

**Continue** on the cover (C) resumes the walk from a saved spot on the pavement after the flyer. If you leave during a scene it can replay from your last stop. **Last night** (B) keeps the previous finished diary until you finish another walk. Saves stay in this browser when local storage is available. The shared notebook uses separate storage from the earlier single-page game.

The opening has recorded voices. The later dialogue appears as handwriting at reading speed. The Latin subset of Nanum Pen Script is bundled under the SIL Open Font License in `data/font/OFL.txt`.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html`. Phones keep old scripts otherwise.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Add `?speed=3` to play fast. `?manual` stops the clock for scripted tests (`adv(seconds)` steps it, `skipTo('house' | 'yell' | 'run' | 'door' | 'bye' | 'story')` jumps).

For an offline copy, run `python3 tools/pack.py /tmp/Dear-Nobody.html` and open the resulting file in a browser. To exercise both routes, run `python3 tools/test-evening.py http://localhost:8000/` with Playwright for Python and Chromium installed.

## Where things are

- `index.html`, `src/`: the game. `GUIDE.md` says what lives in which file.
- `vo4/`, `data/vo4-durations.js`: the voice clips and their lengths. `tools/`: the script that generates them.
- `cast-sheet.html`: Cleo, Jess and Mr. Pickett in a few poses.
- `CLAUDE.md`: what the game should feel like, who the people are, where things stand, and how to test and ship.
- The first build of Dear Nobody is no longer in the tree. Commit `36c5794` is the last one that has it.
