# makefun-spot-diff-1215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/theo1603/makefun-spot-diff-1215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/theo1603/makefun-spot-diff-1215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Double Berth

A spot-the-difference voyage in six scenes for desktop Chrome. Each scene is
painted twice on canvas — an original and a quietly changed twin, side by
side: a fishing harbour at dawn, a morning market, tea under the apple tree,
a night fair, a snowbound alpine village, and a hilltop observatory at
midnight. Find every difference (7 in the harbour, 10 at the observatory)
before the clock runs out.

## How to play

- **Mouse click** on either picture to mark a difference — or steer the
  magnifier with **WASD / arrow keys** (Shift for speed, Tab to swap panels)
  and press **Enter**.
- The HUD counts the **differences left to find**, with a pip for each one;
  found spots get a green ring and check on both pictures.
- **Wrong clicks** cost 4 seconds, 75 points and one of four mistake crosses.
  Clicking an already-found spot is free.
- **H / Hint button** rings one hiding spot in amber (3 per scene, −50).
- Finds in quick succession build a **combo multiplier**; clearing a scene
  banks +5 per second left and earns up to **3 stars**. Scenes unlock in
  order and progress is saved between visits.
- **P** pause · **R** restart · **M** mute. Sound is synthesized live with
  WebAudio — no audio files, no network, all art drawn in code.

## Run it

Static files, no build step, no dependencies. With Node 22+:

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Then open <http://localhost:8080> in a desktop browser. Any static file
server pointed at `game/` works too.

To produce the make.fun hand-in (copies `game/` and `screenshots/` and
writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically via `?shot=play|market|fair|complete`
(see `shots.json`). MIT licensed; every scene is original canvas art.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
