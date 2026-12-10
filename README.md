# Dear Nobody

One night, in chalk. Cleo walks to her best friend Jess's house. They sit on the kerb with nothing to do, and the girl from their class who lives next door climbs out of her window with a backpack. They follow her along the street, hiding behind bins and parked cars when she looks back, into the woods and up to an old observatory, where she has built a machine.

**Part one (built, rough after the opening).** Jess's house, the kerb, Natalie at her window, the following, the wood, watching her through the observatory window, caught, let in, the ring opening onto the same hilltop long ago, and through it. "(part one.)"

**How it plays.** Touch the street and Cleo walks there (hold and she keeps walking). Arrow keys, or the chalk stick on a touch screen, work too; up and down walk her up a lawn. Tap someone and they react. At the observatory window, hold to look.

**How it looks.** A chalkboard, just after dark: the street drawn in chalk lines on the dark board, never coloured in, with stars and a chalk moon overhead. The only warm colour is the light from windows, porches, the garage and the street lamps. The street is seen from the pavement: front yards, paths and porches, the houses set back behind them. Further back is smaller, higher and fainter, and slides by slower as you walk. One colour per person: Cleo sage green, Jess blue, Mr. Pickett red, Natalie dusty pink.

The opening is voiced; everything after it is written only for now. A line without a clip is written out at reading speed; nothing waits on a sound.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html`. Phones keep old scripts otherwise.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Add `?speed=3` to play fast. `?manual` stops the clock for scripted tests (`adv(seconds)` steps it, `skipTo('house' | 'yell' | 'door' | 'window' | 'follow' | 'quiet' | 'trees' | 'obs' | 'caught' | 'inside' | 'ring')` jumps).

## Where things are

- `index.html`, `src/`: the game. `GUIDE.md` says what lives in which file.
- `vo4/`, `data/vo4-durations.js`: the voice clips and their lengths. `tools/`: the script that generates them.
- `cast-sheet.html`: Cleo, Jess, Mr. Pickett and Natalie in a few poses.
- `CLAUDE.md`: what the game should feel like, who the people are, where things stand, and how to test and ship.
- The first build of Dear Nobody is no longer in the tree. Commit `36c5794` is the last one that has it.
