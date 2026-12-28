# Twinewing coverage

## Instrumented scope

Node v24.16.0 ran eleven simulation tests on the source below. All eleven passed. Instrumentation covers the rules in `flight.mjs`. Rendering, audio and browser controls are outside these percentages. Their behavior is exercised through the separate browser flow and independent review.

| Module | Lines | Branches | Functions |
| --- | ---: | ---: | ---: |
| flight.mjs | 100.00% | 100.00% | 100.00% |

The tests include all eight courses in timed and manual play, every optional fork, all three drops in every grove, drift bounds, invalid saves, timing and catch edges, missed catches and rating tiers. The full-input traces are in `flight.test.mjs`.

## Reproduce

Run from the repository root.

```sh
node --test --experimental-test-coverage --test-coverage-include=projects/twinewing/flight.mjs projects/twinewing/flight.test.mjs
```

## Captured test result

```text
✔ angles around the seam, points in all quadrants and invalid level numbers (1.5651ms)
✔ all eight orchards are winnable with every pickup in real time and precision mode (76.8569ms)
✔ a keyboard-only trace solves every course without a timer or aim assist (4.9549ms)
✔ all four side routes shorten the flight (6.6291ms)
✔ even the largest branch drift leaves the orbit and fruit in frame (6.4341ms)
✔ consistent pickups with different refresh rates and very large deltas (5.1503ms)
✔ manual steps, pause and mode changes do not accumulate time (0.3357ms)
✔ a miss breaks the streak without changing the branch or losing nectar (0.1182ms)
✔ the catch window includes its edge and gives priority to the closest target (0.3057ms)
✔ a cleared game stays cleared and each rating is reachable (0.951ms)
✔ save data tolerates invalid JSON, missing arrays and unexpected values (4.5423ms)
ℹ tests 11
ℹ suites 0
ℹ pass 11
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 720.9222
ℹ start of coverage report
ℹ -------------------------------------------------------------
ℹ file         | line % | branch % | funcs % | uncovered lines
ℹ -------------------------------------------------------------
ℹ projects     |        |          |         |
ℹ  twinewing   |        |          |         |
ℹ   flight.mjs | 100.00 |   100.00 |  100.00 |
ℹ -------------------------------------------------------------
ℹ all files    | 100.00 |   100.00 |  100.00 |
ℹ -------------------------------------------------------------
ℹ end of coverage report
```

Browser checks are reported separately in [the review](QA.md). Full structural coverage of this module cannot establish the absence of defects.
