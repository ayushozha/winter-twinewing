# Twinewing

## The game

Two small fruit bats share one silk tether. One grips a branch. The other swings around it collecting nectar. Press once when a nearby blossom lights and the bats trade roles. Their goal is to reach the lantern at the far end of the orchard together. The player gets a clear branch-to-branch path and optional harder lines for collecting every drop.

A player should feel a tiny moment of suspense, an immediate response and then the satisfaction of watching the anchored bat take flight. The first successful transfer should be possible within seconds of opening the game. Misses should teach timing instead of forcing a long restart.

## Play contract

1. Show the active anchor, the swinging bat, their visible silk line and the next valid handhold without relying on color alone.
2. Time one press to latch. Tap the play field, use a large transfer control, or press Space or Enter. Inputs must not pass through a pause or results overlay.
3. A successful transfer preserves a legible flight path and reverses the roles of the two bats. A missed press costs time and streak, never a whole run. No damage, purchases, ads or personal data.
4. Collect nectar while swinging. Reaching the lantern always completes a stage. A better collection and fewer missed transfers improve the rating and give a reason to replay.
5. Offer a second, untimed way to play with predictable step controls. It must be possible to finish all courses with this mode using only a keyboard.
6. Include at least six designed groves, eventually offering different anchor distances, branches, direction changes, and a moving timing challenge. The fiction of dawn sets the scene. No real-world time or network services affect the rules.
7. Completion should unlock the next grove, record a personal best locally when storage is available and let players replay any completed grove. If storage is blocked the current session still works.
8. The player can pause, restart a grove, toggle sound effects, and finish with sound disabled. Hide the tab and the action must pause safely.

## Art direction

A paper theater at twilight. Two clearly different ear silhouettes, golden fruit, dark arching limbs, indigo mountains and tiny warm lights. Keep the playable foreground crisp. Parallax and drifting dust use independent motion. Remove decorative motion for reduced-motion preferences. No strobe effects, voice cloning, stock game assets or borrowed characters.

## Acceptance

- The simulation behaves consistently at phone and desktop refresh rates. The same scripted input trace has the same outcome.
- Every level has a reachable exit and a tested route that collects every target. All ratings can be reproduced without fast clicking.
- No sideways page scrolling at 360 px. Controls stay reachable on short landscape screens. Desktop and phone flows include pause, mode switch, reset, win, replay, and the final result.
- No dependency on an external game service. Include a runnable web build, test commands, coverage measurements, known limitations and the results of a separate agent's QA.
- Keep the public history of this implementation. Credit the actual development and review tools. The project is an original entry intended for the [PWR Global Build Challenge](https://pwr.build/challenge/rules).
