# JetBrains tooling

The rules require the project to be built with at least one JetBrains tool (a JetBrains IDE, JetBrains
Air, or the Junie coding agent) and a short statement of which tool did what. This file records what
was configured, what was actually run, and what the submission may therefore claim.

## The session, in one table

| Work | Tool | Status |
| --- | --- | --- |
| Redeemed the hackathon's All Products Pack and AI Ultimate codes | JetBrains Account (`jetbrains.com/store/redeem`) | Done 2026-12-15. Account now shows Toolbox subscription `O44RQGEOBZ` and JetBrains AI Ultimate `C4Z10YFTT8` |
| CLI token for the agent | Junie (`junie.jetbrains.com/cli`) | Done; token held in the vault, read from the environment |
| Agent session that shipped code | **Junie CLI 26.12.1 (4289.3)**, model `gpt-6.1-terra`, session `session-261215-210432-gxv7` | Done. Wrote `comparePools()`, the Scout "Head-to-head pools" panel and its tests; ran the suites; commit `c995ebf` |
| Project configuration the agent reads | `.idea/` + `.junie/guidelines.md` | Committed. WebStorm module, ES2022, a `static_server` run configuration, and guidelines that describe both dataset kinds |
| Identifier and refactor review in an IDE | WebStorm / IntelliJ IDEA on a desktop | **Not used.** The entrant has no computer (iPhone only) |
| Cloud IDE | JetBrains Air (`air.jetbrains.cloud`) | **Not used.** Sign-in succeeds but the account answers `org-forbidden` (no Air seat) |
| Everything else in this repository | This workspace's shell and the Junie-free part of the work | Not a JetBrains claim |

Full record, including the failing first run that proves the redeemed subscription is what made Junie
usable: [`docs/junie/JUNIE-SESSION-2026-12-15.md`](junie/JUNIE-SESSION-2026-12-15.md).

## Honest tooling statement for the submission form

> Draftroom was built and is maintained with **JetBrains Junie** (CLI 26.12.1), authenticated with a
> JetBrains account on which I redeemed the hackathon's All Products Pack and AI Ultimate codes. In a
> recorded session on 2026-12-15 I asked Junie to add a head-to-head pool comparison to the Scout
> workspace; it wrote `comparePools()` in `src/scout.js`, the panel in `src/app.js` and the tests in
> `tests/scout.test.mjs`, then ran `node --test`, `pytest` and the dataset validator until they passed.
> I reviewed the diff before committing it (`c995ebf`). The repository is also set up as a WebStorm
> project — `.idea/` declares the web module, the JavaScript level and a `static_server` run
> configuration, and `.junie/guidelines.md` is the instruction file Junie reads. I do not claim that
> WebStorm's editor was used for the rest of the code: my machine is an iPhone, so the rest was written
> in a hosted workspace, with Junie reviewing and extending it.

## What the evidence contains

- `docs/junie/JUNIE-SESSION-2026-12-15.md` — prompt, session id, models and token usage, the commands
  Junie ran, and the commit it produced.
- `.junie/guidelines.md` — the instructions the agent worked under (committed, as the rules encourage).
- `.idea/` — module, language level, run configuration (committed, as the rules encourage).
- The commit message itself names the session, so `git log` shows which code came from the agent.

## What must not be claimed

- Do not say Junie wrote the draft engine, the scouting maths or the GRID converter; it did not.
- Do not say WebStorm's editor was used — the `.idea` folder alone does not mean that.
- Do not claim an "AI workflow" video exists; the bonus write-up is this file plus the session record.
- Do not use GRID branding or data beyond what the hackathon licence allows (see `NOTICE.md`).
