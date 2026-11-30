# SALT & SOVEREIGN

[![make.fun bounty](https://make.fun/badge/best-pirate-game-20261130-1000.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![rank](https://make.fun/badge/best-pirate-game-20261130-1000/funfunin/best-pirate-game-20261130-1000/rank.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)
[![reward](https://make.fun/badge/best-pirate-game-20261130-1000/funfunin/best-pirate-game-20261130-1000/reward.svg)](https://make.fun/bounty/best-pirate-game-20261130-1000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pirate-game-20261130-1000)

A complete original pirate game for the make.fun bounty
"Make the best pirate game". You captain the sloop **Salt Sovereign** on a
charted open sea. The wind decides how fast you sail, your cargo slows you
down, your crew reloads your guns, and two red X's on the chart mark buried
treasure. Collect **500 gold before the 5-minute voyage ends**.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no external assets — all art is
drawn in code and all sounds are synthesized with WebAudio.

| Key | Action |
|---|---|
| A / D or ← / → | Helm (turn) |
| W | Full sail (fast, sluggish helm, unsteady guns) |
| S | Reefed sail (slower, faster turn, steadier guns) |
| Shift (hold) | Strike the sails and heave to (stop — needed to dig) |
| Space | Port broadside (dotted cannon arc shows the shot) |
| F | Starboard broadside |
| E (hold) | Dig for buried treasure near a red X |
| T / B | At a port: sell cargo / repair hull (20 gold) |
| P | Pause · M mute · R restart · Enter start |

On-screen buttons along the bottom helm, trim, fire and dig, so the game
is playable with the mouse alone.

## The trade-offs

- **Wind:** sailing with the wind is fast, into it is slow — tacking matters.
- **Cargo:** rum, spice and silk are worth gold at port, but heavy holds
  slow the ship. Crew drinks one rum every 20 seconds.
- **Crew:** more crew reloads the cannons faster.
- **Hull:** repairs cost gold at port; hull 0 means sunk.

## Files

- `game/src/config.js` — constants, palette, world layout, shared state
- `game/src/audio.js` — WebAudio synth sounds (boom, splash, coin, fanfare)
- `game/src/sea.js` — the charted sea, swell, islands, ports, treasure X
- `game/src/wind.js` — wind model and the compass rose
- `game/src/ship.js` — the player sloop: helm, trim, speed, drawing
- `game/src/cannons.js` — broadside arcs, flying balls, splashes, smoke
- `game/src/enemies.js` — pirate sloops, the navy frigate, sinking, crates
- `game/src/chart.js` — the parchment minimap chart
- `game/src/hud.js` — top bar, crew & cargo panel, buttons, screens
- `game/src/main.js` — game loop, input, digging, ports, timer
