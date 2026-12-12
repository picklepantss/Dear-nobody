# Dear Nobody

One night in 1999, in chalk. Cleo walks along her street from her house to her best friend Jess's. Meet Mr. Pickett, call up to Jess, then take the receipt next door for a game of knock-and-run. See `STORY.md` for the rest of the night.

**How it plays.** Tap or click the street and Cleo walks there (hold and she keeps walking). Tap a thing with a gold chalk mark and she goes to it. Arrow keys and Enter work too. Tap or press Enter at the receipt, to knock, and again to run. Wait to see what happens if you get caught.

**How it looks.** A chalkboard just after dark: the street drawn in chalk lines on the dark board, stars and a chalk moon overhead. The only warm colour is the light from windows, porches, the garage and the street lamps. Further back is smaller, higher and fainter, and slides by slower as you walk. One colour per person: Cleo sage green, Jess blue, Mr. Pickett red.

Every line is written for now; nothing waits on a sound.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html`. Phones keep old scripts otherwise.

## Run it

```sh
python3 -m http.server 8811
```

Then open http://localhost:8811. Add `?speed=3` to play fast. `?manual` stops the clock for scripted tests (`adv(seconds)` steps it, `skipTo('walk' | 'arrive')` jumps, `walkInfo()` reports).

## Where things are

- `index.html`, `src/`: the game. `GUIDE.md` says what lives in which file.
- `vo4/`, `data/vo4-durations.js`: voice clips and their lengths (none at the moment). `tools/`: the script that generates them.
- `cast-sheet.html`: Cleo, Jess and Mr. Pickett in a few poses.
- `CLAUDE.md`: what the game should feel like, who the people are, and how to test and ship.
