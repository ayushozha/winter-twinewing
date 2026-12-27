# Development plan

## 1. Specify interactions

Write the play contract first. Record the intended controls and the difference between timed and step modes. Choose a normalized world grid so hit windows are stable across displays.

## 2. Model the swinging pair

Build one deterministic simulation module and a small set of course definitions. Store anchor index, current angle, direction, swing radius, collected fruit, transfer count, misses and play phase. Derive world-space position and the nearest reachable handhold at each fixed update. A transfer puts the newly active bat near the previous branch and excludes immediate accidental returns. Unit-test misses, unique pickups, handoffs, levels and results before adding the renderer.

Enumerate the discrete positions offered by precision mode. Search possible paths and save at least one reproducible full-collection trace for each grove, including branches. Treat a dead end or invisible window as a level defect.

## 3. Build the browser game

Layer original drawing routines over the simulation. Keep the main input on a single action. Use native buttons for menus and alternate controls. Route all pointer, touch and keyboard actions through the same transition rules. Render at bounded device resolution. Implement optional sound effects using Web Audio, with no music or network requests.

## 4. Measure and review

Use Node's test runner for simulation tests and an instrumented coverage run. Exercise the loaded game directly in Chromium at mobile and desktop sizes, testing storage failure and hidden-tab handling. Document exactly which modules each measurement covers. Ask a separate OpenAI Codex agent to inspect the implemented source, test a real build and report reproducible findings. Apply fixes and rerun the affected checks before publishing final QA evidence.

## 5. Release

Record an original Motion Studio walkthrough of the working game. Publish source, tests, coverage and findings through reviewed pull requests. Verify deployed assets against the final repository and rerun the browser flow on the hosted version. Keep the release record separate from the organizer's entry receipt.
