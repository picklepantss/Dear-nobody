# Dear Nobody

Cleo walks to her best friend Jess’s house on a rainy Friday in July. It’s just after seven. They have three dollars and seventy-five cents between them and they’re supposed to be home by nine.

**From the start** follows Cleo down the block. Tap to call Jess up at her window and to peel the flyer off Cleo’s face. Both moments play out on their own if you’d rather watch.

**Skip to pizza** starts just after the flyer. Look for quarters, ride a shopping cart downhill, pull the photo booth curtain, order from Cleo’s crush, share a mixtape, copy Jess’s splashes at the pool and race home. There’s a cat under the light by the pizza place. The detours are optional.

## How to play

- Tap the street to walk to a spot or hold to keep going. The arrow keys and A/D work too. Hold Shift to hurry. Tap a puddle to splash Jess.
- Press 1 or 2 on the cover to start. Tap the handwritten choices or press 1, 2 or 3. These keys also change your expression in the booth and play pool notes. Enter leaves the pool.
- Space jumps, answers a cue or boosts the final sprint. E picks up a nearby quarter or pets Lou. F flips the cassette. M toggles sound.
- Tap the pause bars or press P. During the opening you can jump ahead to pizza. H returns to the cover from pause.
- Open **diary** or press B on the pizza walk. Draw with a finger or mouse, cycle ink, add and drag stickers, then save the page as a PNG. Close with B or the last button on the page.

**Continue** on the cover (C) resumes the pizza walk from a saved spot on the pavement. If you leave during a scene it can replay from your last stop. Starting a new pizza walk replaces the checkpoint. **Last page** (B) keeps the previous finished diary until you finish another walk. Saves stay in this browser when local storage is available.

**How it looks.** A chalkboard, just after dark: the street drawn in chalk lines on the dark board, never coloured in, with stars and a chalk moon overhead. The only warm colour is the light from windows, porches, the garage and the street lamps. The street is seen from the pavement: front yards, paths and porches, the houses set back behind them. Further back is smaller, higher and fainter, and slides by slower as you walk. One colour per person: Cleo sage green, Jess blue, Mr. Pickett red.

The opening has recorded voices. The new dialogue appears as handwriting at reading speed. The Latin subset of Nanum Pen Script is bundled under the SIL Open Font License in `data/font/OFL.txt`.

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
