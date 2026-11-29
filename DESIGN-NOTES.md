# Design notes: lessons from earlier sessions

> **The official guide is [`PLAN.md`](PLAN.md)** (the Finish Plan). These notes are the lessons it grew from and are folded into it. Where the two disagree, `PLAN.md` wins. For example, the plan's controls are "point at the ground and she walks there", with pointing vs a thumb pad still to be settled by playing; the "one controller" note below describes what the build does today. Its "Plan vs build" list tracks the gaps.

musab's notes from the earlier Fable sessions (shared 2026-11-28). "Status" says how far the build got at v37 (lunch was added in v41/v42).

## Story and structure

- **One ordinary day that snowballs.** Small mischief in the morning grows into real drama by night, then a quiet resolution. Nothing gets fully fixed, but the friends are okay. *Status: only the morning exists; it ends at the school gate.*
- **A secret at the heart of it.** Jess is moving away and can't say it. The player finds out early (her phone reads "did you tell her yet?"), the hero finds out last, and badly. *Status: the phone text and Jess's hidden sadness are in; the reveal isn't built.*
- **"The day remembers."** What you did in the morning comes back later: a nickname, a grudge, a mess still on the street. Night is the morning street walked backwards with your chaos still there. *Status: not built (no night yet).*
- **Stops, not one long road.** A few places, each run the same way: arrive, small goal, play, reaction, move on. Pacing comes from structure, not speed limits or timers. *Status: done (`STOPS`).*

## Play

- **Three answers to every problem,** and failing is as funny as succeeding. *Status: partly (e.g. the puddle: build a bridge, let it happen, or Leo rolls over it). Not checked for every stop.*
- **A world that runs on simple rules.** Things can be wet, startled, asleep, smitten, fallen or mad. Puddles, noise and tripping set off chain reactions, and the hero gets blamed for what you did. *Status: done (the rules in `js/engine.js`).*
- **One controller.** Tap to walk, double-tap to run, tap things to use them. No joystick, no buttons. *Status: done. Tap the street to walk, double-tap to run, press and hold to have her follow your finger (the margin pad was removed in v22; arrow keys still work).*

## Feel and pacing

- **Every place has its own music and light,** and the camera settles when you arrive. *Status: partly (bus stop light and music, several songs).*
- **Sit spots.** Once per area you can sit, a song plays, and nothing happens until you choose to leave. The headphone moment on the curb ("i'm gonna miss this." / "miss what? it's tuesday.") was the best beat. *Status: in (curb headphone moment).*
- **Loud results.** Every success gets a written sound word ("SPLOOSH"), a small screen shake, a camera look and friends reacting. *Status: in.*
- **Quiet after big beats.** Let silence sit; walks between places are mostly footsteps.

## Aliveness and characters

- **Everyone is in the middle of their own life.** Idle habits; the friend yells "COMING!" from the window, runs out with one shoe on and toast in her mouth. *Status: in.*
- **Faces.** Comic-panel close-ups on big reactions, eyes look first and the head follows, blinks, lip sync, staged reactions (blank beat, double take, full face). *Status: in; v37 added held moods per line.*
- **Hidden sadness.** Jess's face drops when the hero isn't looking and snaps back when she turns. Small, and it hits hard. *Status: in; v37 made it more visible.*
- **People are drawn the way the hero feels about them.** Best friend with care, the jerk badly on purpose, strangers as scribbles with shoes. *Status: in.*
- **Her captions on the world.** Pencil notes like "(the bus stop. where mornings go to die.)" and "(brad. drawn accurately.)". Cheap, funny, pure voice.

## Art rules

- **Ink colour has a meaning:** one colour for what happened, one for thoughts, one for her own corrections.
- **Silhouettes first,** so each character reads as a blob on a phone.
- **People bright, backdrop dim,** and one slow thing moving in every empty frame.
- **Weak spot to fix:** the environment never carried atmosphere. The top 60% of the screen was empty black with little depth. *Status: v38 added a far skyline, sun, slow clouds, a passing plane and the school tower on the horizon (`js/atmosphere.js`). Per-place light/weather is still open.*

## Technical lessons

- **One clock and one queue.** Only one line plays at a time; handwriting speed follows the voice clip's length. *Status: done (narration queue + speech director).*
- **Touch always wins.** Never freeze the player for a line or an animation.
- **Nothing runs on a hidden timer.** Scenes move when you arrive or when you're clearly done.
- **Voice is essential.** Unvoiced dialogue felt dead. Record voice only after the writing is final.
- **Finish one slice completely before building the rest.** The game lagged because the foundation kept changing and no scene was ever finished.
