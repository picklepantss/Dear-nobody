# Dear Nobody

One evening, in chalk. Cleo walks to her best friend Jess's house, the way she does most evenings. Slice of life: nothing big happens, and that's the point.

**Scene one (built).** Low sun, first stars, the lamps coming on. Cleo strolls and introduces herself, dry and short. You walk her. At Jess's house, Jess's dad, Mr. Pickett, is in the open garage fixing an old bike, and yells hello. Cleo yells for Jess. Jess pops up at her window, shouts "i'm coming!", and you hear her come down through the house, window by window. The door flies open and she comes out in socks with her sneakers in her hand, and puts them on hopping about, talking the whole time. They say bye to her dad and walk off, and argue about whose story this is, until a passing car's wind does something about it. A wet flyer sends the girls looking for pizza.

**Pizza walk** starts just after the flyer. Scrounge up a quarter, ride a cart through the parking lot, pull the photo booth curtain, order from Cleo's crush, share a mixtape, copy Jess's splashes at the pool, and race home. Detours are optional. Choose **start walking** to play from the original opening.

**How it plays.** Touch the street and Cleo walks there (hold and she keeps walking). Arrow keys work too. Tap a puddle to jump in it, or tap a shiny quarter to pick it up.

- Use 1, 2 or 3 for the on-screen options, faces and pool notes. Enter leaves the pool.
- Space jumps or boosts the final sprint. E picks up a nearby quarter. F flips the cassette. M toggles sound.
- Open **diary** or press B on the pizza walk. Draw with a finger or mouse, cycle ink, add and drag stickers, and save the page as a PNG. The most recently opened page is stored locally in this browser when storage is available. Starting a new diary replaces the last page. The diary saves memories, not game progress.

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
