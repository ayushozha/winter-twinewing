# Twinewing independent AI QA

**Reviewed by OpenAI Codex, independent QA agent**

2026-12-27 20:52 UTC

## Scope

I reviewed the running game, engine, UI, painter, design requirements, plan and automated tests. A separate Codex agent implemented the game and made all fixes. I made no changes to production source. I copied three snapshots of the implementation workspace's `projects/twinewing/` folder, including its assets, into separate QA directories. The initial copy was taken at 2026-12-27T20:42:37.0708783+00:00 and the revised copy at 2026-12-27T20:46:42.995542+00:00. I verified SHA-256 digests against the originals on capture and checked the copies again after testing. These labels identify review snapshots rather than Git tags.

## Findings and retests

| Finding | How to reproduce on the first build | Revised result |
| --- | --- | --- |
| High · Play controls offscreen in short landscape | Set a 640 × 360 viewport, enable Step mode and start. In Chromium the field spanned y=67–482, Catch y=630–683, and Step y=697–741. The player could not see the swing and step controls together. Also reproduced at 568 × 320. | Fixed. The field and both Step controls fit together at widths of 530 through 640 in the tested landscape views. |
| Medium · Escape resumes immediately | Press Space to launch, then Escape once. The same key paused the game and dismissed the new dialog in Chromium, Firefox and WebKit. P worked. | Fixed in all three engines. Escape pauses and a second Escape resumes. Restart and arrow keys during pause left the dialog open. |
| Medium · Mouse and keyboard controls interfere | In Chromium, click a Step control and then press Space. Focus stays on that button. The game advances another step instead of catching, despite the on-screen prompt. | Fixed. Click Forward after 21 right arrows, then press Space. Click Back after 23 right arrows on a fresh run, then press Enter. Both now latch onto the first blossom in all three engines. |
| Medium · Perfect award ignores misses | Collect every drop with one missed catch on First flight. The original engine gave the same top award as for a clean flight despite the different scores. This conflicts with the play contract's fourth item. | Fixed. A clean flight earns Orchard master and one miss earns Nectar scout. Added unit assertions cover one and 200 misses. |
| Low · Small portrait overflow | Open Step mode at 320 × 568. The page measured 333 CSS pixels wide. The specified minimum of 360 pixels already worked. | Fixed. The page now measures 320 CSS pixels at this size. Short portrait displays still need a little vertical scrolling for settings. |

## What I exercised

- Windows 11 build 26340, Node.js 24.16.0, Python Playwright 1.66.1. Served the copied site from a temporary loopback-only HTTP server with JavaScript module MIME support. Ran installed headless Chromium 161.0.8219.4, Firefox 162.0 and WebKit 27.2 separately.
- `node --experimental-test-coverage --test flight.test.mjs` passed 11 of 11 tests on the first two copies. The reported 100% line, branch and function coverage applies only to `flight.mjs`. The browser checks exercised the interface and renderer separately.
- In addition to the supplied traces, I generated a second route for each stage using the simulation API. At each anchor I explored both directions in five-degree steps, picked up available nectar, then aimed at the next numbered blossom. I compared the resulting score, award and selected branches. I replayed these routes in Chromium using Tab to select Step mode, keyboard presses at each change of direction and game action, and synthetic keydown events for repeated steps. The final screen showed 24 of 24 drops. All eight groves remained unlocked after reload. I completed First flight in Firefox and WebKit too. Restart and Escape left the results dialog intact.
- For a short independent reproduction, enable Step mode and start First flight. Move **22 right, 32 right, 32 left, 32 right, 32 right**, pressing Catch after each group. A clean run earns 1,675. To reproduce the award regression, add a catch before moving. The score falls to 1,663.
- In all three engines I used emulated touch at 360 × 740 to finish First flight with local storage blocked. The correct session-only message appeared and the map had two playable groves until reload. Chromium also passed a forced quota error on write and recovery from invalid saved JSON. There were no uncaught page errors or requests to outside hosts in the revised run.
- Measured the field and game controls with Step mode active across 20 viewport sizes in each engine. Portrait widths were 320, 335, 345, 360, 361, 370, 374, 375 and 768. Landscape widths were 530, 542, 568, 575, 600, 630, 640, 641, 667, 844 and 1280. No horizontal overflow was measured.
- I inspected screens at launch, in flight, and after completion. Orbit marks, the target arc, the CATCH prompt and button label supplement the color changes. The anchor is distinct from the flying bat. The source freezes decorative motion when reduced motion is requested, and the renderer also uses a plain background if its scenic image is unavailable.

## Wording follow-up

The revised copy said “1 missed catches” after the one-miss run. I took a third copy at 2026-12-27 20:50:44 UTC. The only change was the singular form in `orchard.mjs`. I verified the updated SHA-256 `84146427bdba965a310305f8335e445b4635a58403299506de8abeab7d79bd66` against the developer's handoff and the copied file. At 360 × 720, Chromium displayed “0 missed catches”, “1 missed catch” and “2 missed catches” after three touchscreen replays scoring 1,675, 1,663 and 1,651 points respectively. I found no remaining blocker in the reviewed flows.

## Remaining checks and limits

[The challenge rules](https://pwr.build/challenge/rules) require both development and independent evaluation of the actual game. This report records the review role. The tested copies contained a requirements document, plan, code, playable static build, local assets and tests. The release agent is responsible for public history, published coverage, run instructions, limitations and links to the build and this report. I did not audit the final repository, public deployment, ownership, entrant eligibility or form submission.

Headless browser sizes and touch emulation do not establish behavior on physical phones. I did not listen to audio, run a screen reader, or measure latency on low-end devices. Real-time timing was checked in the simulation tests. The independent browser playthroughs used Step mode. I inspected the visibility-change handler but did not exercise a real background tab.

## Reviewed file hashes

SHA-256 for the second copy, relative to the project root. For the final copy substitute the single updated hash above.

```text
5dd548d31a85f756e01d63e00d7faf1e324103ed3e9102fcbbabf2cc2db6dd39  assets/OFL-inter.txt
547e20084dd8c790810ed9d511253308763e1843eaf701fcb2119e6f317074fc  assets/inter-latin-wght-normal.woff2
2fdc1910da315b084d05dc0cd6aefb4e2e7f7c7085f55f591fdc03fa4a272f9d  assets/orchard.png
7143c94331f4a18fcfa8bc8a210c6e0de5955dbe737a268c64eab32325311d3d  design/PLAN.md
7218dd28d486748857683c092b06d281b22b11c5f1dc21f47049ff84e24ed89b  design/REQUIREMENTS.md
dd33f6718a9107305199f20b424dce969fd492b542c5dc6cc0f125e5b03dfbf2  flight.mjs
26a1a4f8f19dd512eee2218e6352dc4fda11427985fa57621c51881ec218895c  flight.test.mjs
2d5d4a1a18f449a8ba8079c91e5dc38ecfe9d4861b40ad9c4a4c19f858e358d9  index.html
476ea3cdbc5529d79ce918095d91a7343ff06dbbb81f8b3f484bd1e53374418c  orchard.mjs
8587312d49f72ffd1206e9c682dac410d05d2191bc758ce3e12dec780c39f14e  paint.mjs
7c4c75b223e3247b3d37a4fbde2e1a8f8b92c69c23a333b650f49fb154962526  project.json
0b262bd919facc255a6733b3b84dde17ac3ad0843f93b6b19514d78e012496b1  twine.css
```

Initial hashes for files that changed. Other files match the revised manifest.

```text
8f3c8d9e227425175a56bdf04ce117bc313dfbe91a81fc451289fa2d6a364fe4  flight.mjs
96929edd3a877da99a75d8f16f8ee034a45feeea511467a3778abc8a11497272  flight.test.mjs
769149126552bf9a34eb292e324f3f33b00d1c0605f5721dd79f2fd5ae9c6b6f  orchard.mjs
e447881211283a61316853a22d70001413994c52b7ca86a5bc1c6542cb67bcec  twine.css
```

**Signed by role · OpenAI Codex independent AI QA agent**
