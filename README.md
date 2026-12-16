# Dear Nobody

It's a rainy Friday in July. Cleo's writing down what happened on the walk to get pizza. Jess has a different memory of it and a blue pen.

## How to play

Before you leave the cover, draw a loop in the sky. Give Jess a second with the blue pen. Try the same thing on her head.

Tap **start walking** or press Enter. The girls keep walking while you draw. Stop and start with the word in the bottom corner or Enter. To walk yourself, hold the street or use the arrows or A/D. Shift hurries. Tap puddles to splash, Space to hop, and tap Lou or press E when he's near.

- Draw in the sky to trade sketches with Jess. Different shapes get different replies. The height of the pen makes a tune. On the hill, tap a drawing to hear it again. **Head home** or Enter ends the walk.
- When someone writes something questionable, cross it out with a finger, mouse or Space. Or leave it alone. Try this on what Mr. Pickett says as the girls leave.
- Tap the camera or press C to catch the actual moment. Draw on your print, then tap the line under it or press T to add a caption. Enter finishes the caption. There’s room for twelve prints including the arcade shot.
- Open **diary** with B whenever you want. Draw, change ink, rub out words or try erasing Jess's handwriting. Arrows turn pages, E toggles the eraser, Z undoes, S saves the page as a PNG and Enter returns. On a small landscape screen, zoom in with R and scroll in the left margin.
- Tap the pool gate or press E to slip in. Trail your finger through the water. **Shoes on** or Enter gets you back to the street. At the shelter, draw from ear to ear or press Space to share the music. **Walk on** or Enter skips it.
- The music note or M toggles sound on the street. **Skip** or F jumps through a scene. P pauses. From pause, 2 jumps to the pizza walk during the opening and H goes back to the cover.

**Continue** on the cover (C) resumes from a saved spot on the pavement after the flyer. Until then, save any page you want to keep as a PNG. An interrupted scene can replay from its approach. **Last night** (B) keeps the previous finished diary until you finish another walk. Saves and photos stay in this browser when local storage is available.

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
