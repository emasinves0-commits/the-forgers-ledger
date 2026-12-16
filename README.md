# THE FORGER'S LEDGER — prove Marta Vane's 12 forged paintings of Port Sable: every difference you circle burns 4 seconds off the claim clock, and she repaints one remaining forgery smaller, worth double crowns

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/emasinves0-commits/the-forgers-ledger/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/emasinves0-commits/the-forgers-ledger/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Port Sable Mutual insured twelve paintings by Ines Halden. Marta Vane forged
every one — and altered each copy in a handful of places. You are the adjuster.

**Circle every difference** between Plate A (the original) and Plate B (Marta's
forgery), clicking either plate. But proof is not free: each find lets Marta
**burn 4 seconds** off the claim clock and **repaint one remaining forgery
smaller** — harder to circle, worth double crowns. Finding is how you win and
how the case gets harder; that tension is the whole game.

- **12 cases**, 7 to 12 forgeries each, across 6 hand-painted scenes of Port
  Sable: harbour, market square, bakery street, station, observatory, and the
  lighthouse in weather. Later cases revisit scenes with more forgeries and
  less clock.
- Differences are designed, not pasted: a tower clock set to another hour,
  pears repriced 3d → 2d, a passenger painted out of the carriage, the
  crescent moon turned around, MT. HALDEN renamed MT. VANE.
- **Ledger economy**: circles pay crowns by subtlety, clean streaks multiply
  value up to ×4, hints cost crowns and the price rises every time Marta
  touches up, wrong circles raise suspicion (5 lapses the claim) and cost
  25 crowns and 5 seconds.
- Magnifying glass on hover, pencil-circle markers with a stamp and ink burst,
  floating crown values, a claim-clock bar, Marta taunting from the dock, and
  every circle entered in the ledger. Repainted forgeries glint with wet paint
  — smaller and worth double, but fair to hunt. Every plate gets a varnish
  pass: brush strokes, light fall, gilt inner frame. All sound is synthesized; no assets, no
  network, no build step.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Click either plate to circle a difference · `H` hint · `P` pause · `R` restart
case · `Enter` next case.

## Structure

- `game/index.html` + `game/style.css` — the claim file: masthead, HUD, plates, ledger
- `game/src/scenes.js` — the six Port Sable paintings, drawn twice (original / forgery)
- `game/src/differences.js` — every forgery: where it sits, its circle, its ledger name
- `game/src/cases.js` — the twelve cases, Marta's taunts, the final grade
- `game/src/main.js` — the hunt: circle, burn, repaint, suspicion, hints
- `game/src/render.js` — markers, hint ring, magnifier, floating values
- `game/src/hud.js` — counter, clock, queue, ledger
- `game/src/audio.js` — synthesized pencil, stamp, burning page
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
- `serve.ts` — local static server · `shots.json` — screenshot staging
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
