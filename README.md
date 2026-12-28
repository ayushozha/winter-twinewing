# Twinewing

Two fruit bats, one thread. Swing through eight lantern orchards and carry the nectar home together.

[Open Twinewing](https://winterlabs.srv1165436.hstgr.cloud/twinewing/) · [Watch the 38-second film](https://winterlabs.srv1165436.hstgr.cloud/twinewing/watch.html) · [Read the project notes](projects/twinewing/README.md)

[![Twinewing film poster](projects/twinewing/poster.jpg)](https://winterlabs.srv1165436.hstgr.cloud/twinewing/watch.html)

Built for [PWR Global Build Challenge](https://pwr.build/challenge/rules). OpenAI Codex developed the project and tests at Ayush Ojha’s request. See the [full credits and limitations](projects/twinewing/README.md) for the methods, data and tools used.

## Run locally

Use Node.js 22 or newer and Python 3.12 from the repository root. The browser build uses Node's built-in modules.

```sh
npm test
npm run build
npm start
```

Open [the local app](http://127.0.0.1:8090/twinewing/). The server binds to loopback. The film streams from Winter Labs.

## Browser checks

In a Python virtual environment, run these commands after the build. The test starts its own server for desktop and mobile checks.

```sh
python -m pip install -r test/requirements.txt
python -m playwright install chromium
python test/flows.py twinewing
```

To test the hosted app and film playback, run `python test/flows.py twinewing --url https://winterlabs.srv1165436.hstgr.cloud --video`.

## Source and film

The [application source](projects/twinewing/) matches the [deployed project snapshot](https://github.com/ayushozha/winter-labs-2026/tree/316669e112c658cf459fb9ca6b36b2ff7d0d93c1/projects/twinewing/) byte for byte. The per-project build and test runner are adapted for this repository.

The [Motion Studio composition](https://github.com/ayushozha/winter-labs-2026/tree/316669e112c658cf459fb9ca6b36b2ff7d0d93c1/motion/twinewing) includes the creative brief and render checks. [Download the MP4](https://winterlabs.srv1165436.hstgr.cloud/films/twinewing.mp4). The film’s SHA-256 digest is `1f37fd45aaa48ca89bf5fc7c45574a5da10f60409d063a5482a9c90a4ae638f8`.
