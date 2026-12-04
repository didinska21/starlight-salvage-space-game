# STARLIGHT SALVAGE — 9 star systems, 24 planets, 6 derelict stations, 12 upgrades, 5 survey contracts, 40+ discoveries

[![Bounty](https://make.fun/api/bounties/best-space-exploration-game-20261204-1200/badge.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/api/bounties/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/api/bounties/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

The lights went quiet. The stories did not.

Pilot the survey skiff **Kestrel** into the Lantern Sector. Drift past ringed oceans, scan the dark for derelicts, recover forgotten artefacts, and decide how far your fuel and the mission window can take you. Complete all five survey contracts to earn **SECTOR CHARTED**.

An original, complete space exploration game for the [make.fun space exploration bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200). All art is generated with Canvas 2D; all sound is synthesised with WebAudio.

## Play locally

Requires a current desktop browser and Node 22.18+ or Node 24. There are no packages to install and no build step.

```sh
node serve.ts
```

Open **localhost:8080** in your browser. The game runs offline from its own files through this local static server: no remote assets, external fonts, analytics, accounts, or network services. Keep the folder to play without an internet connection. Best recovered salvage is stored in the browser when local storage is available.

## How to play

1. Press **Space** or click to launch. Use thrust to move; momentum continues when you release it. Hold **Shift** to stabilise before an approach.
2. Emit a **Space / E** scan. Its expanding wave reveals hidden stations, supply caches and anomalies only when it reaches them. Planets are visible from arrival.
3. Fly close to a planet or a resolved signal and press **F**. A recovery tether or survey takes a few seconds. Every unique find adds its name, system, value and story to the recorder.
4. Open **M** to plan a route. Each fold consumes the fuel and mission time shown by the chart. Press **J / Enter** to travel one connected hop. Farther systems pay higher survey values and contain rarer finds.
5. Recover station salvage, refuel, repair and install equipment. Keep enough fuel for your next service stop. Five completed contracts finish the expedition; an empty hull or an expired clock ends it.

## Controls

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Thrust in any direction | WASD / arrows | Hold in the space view to thrust toward the pointer |
| Brake | Shift | BRAKE button; thrust again to release |
| Scan | Space / E | SCAN button |
| Dock, salvage, survey | F | DOCK / SURVEY button |
| Star map | M | STAR MAP button; click a star to plot |
| Select map destination | Left / Right, or 1–9 | Click any of the nine stars |
| Jump one hop | J; Enter on the map | JUMP button on the map |
| Workshop | U | WORKSHOP button; click equipment to buy |
| Select / buy equipment | Left / Right, Enter | Click an equipment card |
| Refuel / repair near a station | T / H | Workshop service buttons |
| Full discovery log | L | DISCOVERIES button; filter and page through entries |
| Rescue when fuel is empty | Q | RESCUE button |
| Pause / resume | P / Escape; Space to resume | PAUSE / RESUME buttons |
| Restart | R; Space after the expedition | Start / restart button |
| Sound | V | SOUND button |

Planning panels pause the flight clock. Switching away from the browser tab also pauses the game. All screens offer mouse actions alongside keyboard controls.

## The Lantern Sector

Exactly **9 named star systems**, connected by **15 plotted routes**: Lumen Reach, Cinder Veil, Pale Meridian, Viridian Drift, Glasswake, Ember Crown, Hollow Choir, Blue Expanse and Last Lantern.

Exactly **24 named planets** have distinct surface types, colours, positions and persistent survey records. Exactly **6 named derelict stations** supply recoverable cargo and service access. The authored catalogue contains **48 distinct discoveries**, including rare relics, archives, minerals, biosignatures, anomalies and caches. Every catalogue item has an actual recoverable site; nothing in the count is a placeholder.

Fuel drains with thrust, active scans and interstellar folds. Asteroids damage and deflect the skiff. Periodic solar flares give advance warning; approach a planet or a resolved station to shelter. A rescue tender costs up to 100 salvage and 65 seconds; an underfunded rescue also costs 18 hull. Finds can restore fuel or hull, extend mission time, or reveal another hidden signal, changing the next worthwhile destination.

Salvage is both your score and your equipment budget. Contracts track lifetime recovered salvage independently of spending. Rank advances from **Rookie** to **Surveyor** to **Master Salvager**.

## Contracts & upgrades

Each of the five contracts is a real checklist. Progress survives travel, repairs and spending; every completed checklist pays its bonus immediately.

| Contract | Checklist | Bonus |
| --- | --- | --- |
| First Light | Chart 3 systems; survey 2 planets | 140 salvage |
| Ghosts of Industry | Salvage 2 derelicts; recover 500 salvage | 200 salvage |
| An Echo, Answered | Recover 2 relics; reveal 6 hidden signals | 260 salvage |
| Beyond the Beacons | Chart 6 systems; survey 6 planets | 320 salvage |
| The Last Lantern | Reach Last Lantern; catalogue 15 finds | 450 salvage |

The station workshop sells exactly twelve one-time installations. Buy with salvage near any scanned derelict; an installation changes the corresponding simulation values immediately.

| Upgrade | Cost | Effect |
| --- | --- | --- |
| Vector Thrusters | 160 | 30% more thrust |
| Slipstream Drive | 220 | 25% greater maximum speed |
| Auxiliary Bladder | 140 | 55 extra fuel capacity; fills tanks |
| Ion Recycler | 180 | 35% less fuel spent on thrust |
| Longwave Array | 180 | 45% greater scan radius |
| Rapid Pulse Core | 130 | 45% shorter scan cooldown |
| Ceramic Bulkheads | 170 | 45 extra maximum hull; repairs hull |
| Flare Shroud | 190 | 70% less solar flare damage |
| Matter Reclaimer | 240 | 30% more salvage from finds |
| Tractor Lattice | 150 | 65 extra docking and survey range |
| Fold Navigator | 210 | 30% less jump fuel |
| Chronometer Link | 200 | 180 extra mission seconds |

Station service also fills the tanks for 24 salvage or restores 35 hull for 32. The **Matter Reclaimer** helps finance deeper travel; the **Flare Shroud** makes exposed approaches safer; the **Fold Navigator** changes the fuel budget displayed by the route planner.

## Screenshots

These are real 1280 × 720 Canvas renders, reached by a deterministic pilot using the same flight, scan and salvage rules as a player. The query strings in `shots.json` reproduce them. Screenshot mode paints twice before exposing `window.__shotReady`.

| Scene | Reproduce | Render |
| --- | --- | --- |
| Aurelia approach: drift, engine burn, asteroids and active scan | `?shot=cover&seed=7` | [1-cover.jpg](screenshots/1-cover.jpg) |
| Nine-system sector chart with a plotted route | `?shot=map&seed=7` | [2-map.jpg](screenshots/2-map.jpg) |
| Recovery tether attached to Peregrine Relay | `?shot=station&seed=11` | [3-station.jpg](screenshots/3-station.jpg) |
| A rare relic recovered and catalogued | `?shot=relic&seed=3` | [4-relic.jpg](screenshots/4-relic.jpg) |

![Kestrel approaching the ringed ocean world Aurelia](screenshots/1-cover.jpg)

## Source map

| File | One job |
| --- | --- |
| `game/src/config.js` | All authored systems, planets, stations, discoveries, upgrades, contracts and simulation tuning |
| `game/src/random.js` | Seeded mulberry32 generator |
| `game/src/world.js` | State, route planning, resources, hazards, salvage, contracts, equipment and outcomes |
| `game/src/ship.js` | Inertial integration, docking geometry and damage |
| `game/src/scan.js` | Expanding sensor pulses and hidden-site revelation |
| `game/src/log.js` | Newest-first recorder, running totals and clock formatting |
| `game/src/render.js` | All procedural art and cockpit drawing |
| `game/src/input.js` | Keyboard and pointer action queues |
| `game/src/sound.js` | Generated cockpit beeps |
| `game/src/shots.js` | Real-rule deterministic screenshot flights |
| `game/src/main.js` | Boot, screen transitions, fixed 1/60-second loop, persistence and screenshot readiness |

The logical field is always **1280 × 720**, centred and scaled to the window. The fixed simulation step keeps physics independent of rendering speed. Optional `?seed=N` fixes the sector's procedural details.

## Package the entry

```sh
MAKEFUN_OUTPUT_DIR=out1 node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
cmp out1/dossier.json out2/dossier.json
```

`main.ts` retains the starter's packaging logic. It copies `game/` and `screenshots/` and writes the canonical dossier using the unmodified `vendor/makefun-game.ts`. The game itself uses browser and Node standard facilities only.

Original game, art, fiction and code. MIT licensed; see [LICENSE](LICENSE).
