# Dear Nobody

One Tuesday morning in a diary. Nell (Eleanor), an ordinary, quiet kid in a green hoodie a size too big, writes to "nobody". She's small out loud and funny on the page. You are Nobody.

**How it plays.** You are the ink, and you say hello by drawing: drag your finger anywhere and your gold line stays. Your first drawing wakes up, gets two eyes, and Nell jumps, then decides she drew it and names it. From then on, touch the street and Nell walks there (hold it and she keeps walking). Drag in the air and the page decides what your line is by where you drew it: over her pencil sketch it's her wish, on someone's head they wear it, in the sky over someone it rains, anywhere else it wakes up and follows her. Big drawings shrink to fit. Scrub back and forth over one of your drawings to rub it out.

Now and then a wish shows up in pencil: a sun, curtains, a bridge, a rain cloud that isn't really there yet, twinkling. Rub over it (or trace it) and your ink goes over her pencil until it's real. The street answers, and Nell takes the credit. You never have to; walk on and she shrugs.

Rubbing also brings back what she wrote and rubbed out: at the bus stop, before her wish about Brad, she writes one about Jess and erases it. Rub over the dent it left and the words come back, like a pencil rubbing. She notices.

**How it looks.** Three materials and nothing else:

- **Chalk**: thick, dry, bright. People, and anything real.
- **Pencil**: thin, gray, quiet. The world, Nell's thoughts, and wishes that haven't happened yet.
- **Light**: soft smudges on gray paper. The page only exists near Nell and draws itself as she walks.

One colour per person (Nell sage green, Jess blue, Leo yellow, Brad red, Mrs. Kowalski lavender). Glitter is yours.

Chalk lines are voiced (clips in `vo3/`). Pencil lines are thoughts and stay silent.

## Before merging to main

Bump the `?v=` stamp on every script in `index.html` (the short commit id is fine). Phones keep old scripts otherwise.

## Run it

Voice clips load with `fetch`, so serve the folder:

```sh
python3 -m http.server
```

Then open http://localhost:8000. Arrow keys walk. Space draws the hello for you at the start, and grants the newest wish later (no rubbing needed). Add `?speed=3` to play fast for testing.

## Where things are

- `index.html`, `src/`: the game (take two). `GUIDE.md` says what lives in which file.
- `cast-sheet.html`: everyone standing in a row, for looking at the drawings.
- `vo3/`: recorded voice clips, named by a hash of each line. `data/voice-durations.js` has their lengths.
- `old.html`, `js/`, `data/`: the first build (the toybox walk and lunch), kept playable for reference. `PLAN.md` is the plan written for it; the story and pacing have been open again since take two.
- `IDEAS-FOR-LIGHTER-GAME.md`: loud comedy ideas kept for a separate future game.
