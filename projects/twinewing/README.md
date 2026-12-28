# Twinewing

[Play Twinewing](https://winterlabs.srv1165436.hstgr.cloud/twinewing/) · [Watch the 38-second film](https://winterlabs.srv1165436.hstgr.cloud/twinewing/watch.html) · [PWR challenge rules](https://pwr.build/challenge/rules)

Two fruit bats share a silk thread. One holds on to a branch while the other swings past a blossom. Catch at the right moment to trade places. A short path to the lantern might leave nectar behind.

## Play

- Press **Take flight** or tap the orchard. Watch for the gold ring and the words **Catch now!**. Press Space, Enter, the catch button or the playfield to catch.
- Cross a drop on your orbit to collect it automatically. There are three in each of eight groves. A miss costs twelve points and breaks the streak. Keep swinging and try again.
- **Step mode** stops the clock. Left and right arrows or Back and Step move the free bat five degrees in either direction. It works from the starting screen or mid-flight. The same handholds, fruit and scores apply in both modes.
- P or Escape pauses. R restarts. On a pause screen press Escape or choose Resume flight. Groves offers unlocked courses. Sound effects start off.
- Reaching the lantern opens the next grove. Earn Lantern keeper with no drops, Nectar scout with one or more and Orchard master with all three and no missed catches. A clean route through the first grove earns 1,675 points.

## Run and test

The browser app has no server dependencies. From the repository root, use a local static server.

```sh
python -m http.server 8060 --bind 127.0.0.1 --directory projects
```

Open [localhost](http://127.0.0.1:8060/twinewing/). JavaScript modules require HTTP. The published build uses the same game files.

With a recent Node release, run the simulation tests and collect coverage from the repository root.

```sh
node --test --experimental-test-coverage --test-coverage-include=projects/twinewing/flight.mjs projects/twinewing/flight.test.mjs
```

For desktop and narrow-screen browser checks, install dependencies in a virtual environment and run the production build.

```sh
npm run build
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py twinewing
```

## How it works

`flight.mjs` stores the current handhold, angle, direction, residual time and collected drops. It advances one degree at a time, including every intermediate degree of each five-degree step. Each target moves with the current orbit. A transfer requires both an angular match and a reachable tether length. When two targets are active, the smaller angular difference wins. The next bat starts along the line back to the previous branch.

`paint.mjs` draws the flight path, branch hints, lanterns, wings, pickup effects and both bat characters using Canvas. `orchard.mjs` handles real-time play, discrete controls, dialogs, visibility changes and local records. Only best scores and drop counts use local storage. If the browser blocks it, the current session keeps its unlocks.

The demonstration replays actual inputs through the same simulation and drawing modules. Its first and fourth groves show a complete run and a shortcut. Its closing sequence shows the last catches in the eighth grove. It uses a separate camera, scoring labels and explanatory titles.

## Development record

- [Product requirements](design/REQUIREMENTS.md) and [development plan](design/PLAN.md)
- [Simulation tests](flight.test.mjs), [browser checks](../../test/flow_twinewing.py) and [coverage report](design/COVERAGE.md)
- [Separate agent review](design/QA.md) and [implementation history](https://github.com/ayushozha/winter-twinewing/issues/1)
- [Design](https://github.com/ayushozha/winter-twinewing/pull/2), [simulation](https://github.com/ayushozha/winter-twinewing/pull/3) and [top rating correction](https://github.com/ayushozha/winter-twinewing/pull/4)

## Limits

This is a timing game with authored routes and a geometric tether. It approximates the transfer between anchors. The moving bat snaps into the new arc, with a short transition when decorative motion is enabled. A hidden page pauses play. A very slow foreground device can make real-time swings harder, and Step mode avoids that timing pressure. There is no cloud backup, multiplayer or leaderboard. The canvas still relies on sight for spatial cues. The text prompts and step controls help with timing, but the experience has not been evaluated with screen-reader users. Automated browser checks cannot establish how enjoyable it is for a particular player.

## Credits

Ayush Ojha commissioned the original game for the PWR Global Build Challenge. OpenAI Codex created the concept, wrote the plan, produced the source code and tests, and prepared the documentation and video composition. A separate Codex agent performed an independent QA review. The initial review identified control, rating and layout defects. The development agent made the fixes.

OpenAI ImageGen created the original static orchard background. Bat characters, plants, light effects and lanterns are drawn by the project code. Inter is bundled under its [SIL Open Font License](assets/OFL-inter.txt). The game synthesizes optional nonmusical effects in Web Audio. [Motion Studio](https://github.com/sarupurisailalith/motion-studio) rendered the original gameplay short with synchronized sound effects.
