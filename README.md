[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/InfoScout-X/ember-banner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/InfoScout-X/ember-banner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# Ember Banner Tactics

A complete, original turn-based tactics game in the browser: three chapters,
five heroes, one banner that must not fall. Static files, no build step, no
network — open `game/index.html` (or serve it with `node serve.ts`) and play.

![Mid-battle: move range, strike targets, turn order and combat forecast](screenshots/2-play.jpg)

## How to play

Units act **one at a time in speed order** — the turn queue at the top right
shows who acts next. On your hero's turn:

1. Click a **blue tile** to move (terrain costs movement; forests and hills cost 2).
2. Click a **red foe** to strike, a **green ally** to mend (cleric), or press **Wait**.
3. **Undo** takes back a move before you commit. The forecast line shows
   damage, hit chance and the enemy counterattack before you strike.

Keyboard: arrows/WASD + Enter, Tab cycles targets, Space waits, U undo,
H help, M mute. Mouse and keyboard both fully work.

## The squad

| Hero | Class | Trait |
|---|---|---|
| Mira | Banner Captain | Adjacent allies +1 ATK. If she falls, you lose. |
| Tomas | Lancer | Charge: +2 ATK after moving 3+ tiles. |
| Sera | Longbow | Range 2–3; cannot counter up close. |
| Ivo | Pyre Mage | Cinder splash: foes beside the target take 2. |
| Ana | Dawn Cleric | Mend an ally for 11 HP at range 1–2. |

Foes include fast raiders, armoured brutes, hexers, marksmen and, in the
final chapter, Warlord Kael — who enrages below half HP.

## Terrain & chapters

Ashwood (+1 DEF, 15% evade), Cinder Hill (+1 DEF/ATK), Banner Fort
(+2 DEF, heals 4/round), Glasswater and Basalt Walls block movement,
Stone Fords cross the river. Three hand-built maps — The Ford of Ashes,
Ashwood Ambush, The Banner Fort — with heroes resting (+8 HP) between
chapters. Easy / Normal / Hard difficulties.

Enemy AI scores every reachable tile × target pair (damage, kills, terrain,
incoming danger, healing), so raiders hunt your back line and brutes hold
good ground. All art is drawn in code on canvas; all sound is synthesized
with WebAudio. No assets, no libraries.

## Development

- `game/src/engine.js` — pure battle rules (no DOM): movement, combat,
  initiative, AI. Shared by the game, screenshot staging and tests.
- `game/src/render.js` — canvas art and UI. `game/src/main.js` — input,
  animation, flow. `game/src/audio.js` — synthesized SFX.
- `node tests/sim.mjs` — autopilot plays 210 battles headlessly and asserts
  every one terminates (no softlocks), plus movement/forecast checks.
- `?shot=start|play|end&seed=1` stages the three screenshots by playing the
  real rules forward deterministically.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` builds the make.fun dossier.

MIT licensed — see `LICENSE`.
