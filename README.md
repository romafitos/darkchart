# DARKCHART: the map is the score

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/romafitos/darkchart/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/romafitos/darkchart/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

**48 sectors, 24 worlds, 12 relics, 8 hazards, 6 drive modes, 3 endings.**

A survey ship crosses a dark chart. Every ping charts a sector — and wakes
something. Unmapped space pays double, so the map itself is the score: ping,
jump, land the rover, log the discovery, then fly home to a beacon and file
the chart before the ship is lost and the unfiled log goes with it.

## The loop

1. **Ping** — spend energy to reveal the sectors around the ship. Each ping
   raises noise; at noise 3 the nearest sleeping hazard wakes up.
2. **Jump** — pick a sector and see the full price before you commit: fuel,
   earth-time, payout multiplier, and risk, printed on one panel.
3. **Land** — fly the ship down, drive the rover to the site, hold to sample.
   Ice refuels, ocean recharges, crystal pays, lava patches the hull.
4. **File** — return to a beacon and file the chart. Filed discoveries bank;
   unfiled ones die with the ship.
5. **Relics** — twelve relics hide on twelve worlds. Each pair unlocks a drive
   mode that changes the next move: fold jumps, wide lantern pings, ghost
   runs, a tether home, siphon sampling.

## Endings

- **Cartographer** — chart and file all 48 sectors before year 150.
- **Pilgrim** — file at the Far Beacon with 6 relics filed.
- **Magnate** — file 1,000 credits before year 150.

Lose the hull and the run ends lost in the dark. Run out of fuel away from a
beacon and you are stranded. Reach year 150 with an unfinished chart and the
clock wins.

## Play

Open `game/index.html` in desktop Chrome. No network, no assets, no build
step — plain canvas, seeded universe, WebAudio synth. Keyboard and mouse.

- Arrows / WASD — thrust and turn the ship, drive the rover.
- `P` — ping. `J` — jump planner. `Enter` — commit jump / land.
- `1–6` — switch drive mode. `F` — file chart at a beacon. `M` — mute.
- `G` — route advisor. `H` — help overlay. `T` — tether home (TETHER mode).

## Counts (all verified in code)

48 sectors · 24 worlds (6 kinds × 4) · 12 relics · 8 hazards ·
6 drive modes · 3 endings · 3 beacons. The galaxy builder throws on any
count mismatch, so the title line, the HUD and the log can never disagree.

## Build

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the grader output and writes the dossier. Run it twice from another
folder; the output is byte-identical both times.

Built for the make.fun bounty "Make the best space exploration game".
