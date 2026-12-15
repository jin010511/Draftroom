# Draftroom

A coaching console for League of Legends: a **Fearless draft organiser**, an **opponent scouting
report**, a **live draft win probability** and a **macro view** in one static site. Built for
Cloud9 x JetBrains: Sky's The Limit Hackathon 2026, **Category 2 (LoL) — Macro Scouting & Draft
Management System**.

- **Live demo:** <https://jin010511.github.io/Draftroom/>
- **Demo video (1:45, English):** `video/draftroom-demo.mp4` — upload sheet in `video/YOUTUBE.md`
- **Methodology:** [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) · **Tooling:** [`docs/TOOLING.md`](docs/TOOLING.md)

## Two kinds of data, and the tool says which one you are looking at

| Dataset | Where it comes from | What it contains |
| --- | --- | --- |
| **Sample** (committed) | `tools/make_sample_data.mjs`, seed `20260115` | 12 best-of-three series, 36 games, three fictional opponents — every number is synthetic |
| **GRID** (converted locally) | `tools/grid_import.mjs` over the official hackathon feed | Real picks, bans, objective clocks, results and, with the roster table, player names. 74 LCS 2026 series / 210 games in the run recorded in `docs/GRID-IMPORT.md` |

The GRID feed is licensed for the hackathon only and **is not redistributed here** (see `NOTICE.md`;
`.gitignore` blocks `*.zst`, `*.jsonl` and the starter folder). The converter reads a feed you are
licensed to use and writes the dataset outside the repository; the console loads it with **Load
dataset**. When a field is missing from a feed — lane roles, jungle camp routes, ward spots — the panel
says so instead of printing a zero.

## Why

A coach's week is spreadsheets: one tab for the opponent's pick/ban history, one for first-objective
timings, one for jungle routes, one for the draft. Fearless Draft made the middle of that worse — the
champion pool changes every game, so the sheet prepared before the series is half wrong by game 3.
Draftroom puts those sheets on one board that knows the Fearless rules, and puts the evidence next to
every claim so a coach can argue with it before a player does.

## What it does

| Workspace | What a coach gets |
| --- | --- |
| **Draft** | The professional 20-step pick/ban order, 10 bans and 10 picks, a Fearless pool that removes every champion picked earlier in the series, role validation, undo, game-by-game tabs, Bo3/Bo5, export/import of the series, **Load dataset**, and a live win probability with the reasons behind each move |
| **Scout** | Pick and ban rates by champion, by series and by game number, each with its denominator; side splits; per-player pools; Fearless impact (win rate with and without a champion); a **head-to-head pool comparison**; "How to win" recommendations with an evidence line and a confidence band |
| **Macro** | First blood / tower / dragon / herald / baron medians with every observation on a 0–32 minute axis, first-move split, jungle openings, a vision map, and a first-ten-minutes script — or an explicit "not in this feed" where the data does not reach |
| **Insights** | The whole scouting report as Markdown, to copy, download or print |
| **Method** | Exactly how each number is produced, and what it cannot tell you |

## Run it

No build step and no dependencies. Any static server:

```shell
python3 -m http.server 8080
# open http://127.0.0.1:8080/
```

(`file://` will not work: the page fetches its dataset, which browsers block for local files.)

On a phone the layout stacks; the draft board, pool and scout tables all remain usable (checked at
390×844 with zero horizontal overflow).

## Bring your own matches

```shell
node tools/grid_import.mjs --in <series files | folder> --meta <meta folder> \
  --our-team "Cloud9 Kia" --label "LCS 2026 (GRID)" --out ~/draftroom-lcs2026.json
```

Then open the console and press **Load dataset**. The mapping, the decompression step, the licence
rules and the verification numbers are in [`docs/GRID-IMPORT.md`](docs/GRID-IMPORT.md).

## Tests and checks

```shell
node --test "tests/*.test.mjs"                # 44 tests: draft engine, win model, scouting, GRID converter
python3 -m pytest tests/test_static.py -q     # 9 checks: bundle, dataset and HTTP behaviour
node tools/validate_dataset.mjs data/sample_matches.json
python3 tools/screenshots.py                  # drives every tab in Chromium, fails on a console error
python3 tools/demo_capture.py --grid <dataset.json>   # records the demo clips
python3 video/build_video.py                  # cuts video/draftroom-demo.mp4
```

Status on 2026-12-15: 44 Node tests pass, 9 pytest checks pass, the dataset validates (12 series, 36
games, 180 picks, 3 teams), a headless Chromium pass over all five tabs reports no console errors, and
the converted 74-series GRID dataset loads with 0 console errors at both 1440 px and 390 px.

## JetBrains tooling

The project is set up as a WebStorm/Junie project (`.idea/`, `.junie/guidelines.md`) and part of it was
built with **JetBrains Junie CLI 26.12.1** in a recorded session: `comparePools()`, the Scout
head-to-head panel and its tests (commit `c995ebf`). The prompt, session id, models, commands and test
output are in [`docs/junie/JUNIE-SESSION-2026-12-15.md`](docs/junie/JUNIE-SESSION-2026-12-15.md), and
`docs/TOOLING.md` states exactly what may and may not be claimed.

## Layout

```
index.html, styles.css        the console shell and the tab panels
src/app.js                    rendering and events; one source of truth for the series
src/draft.js                  fearless draft engine (order, pool, validation)
src/scout.js                  pick/ban rates, fearless impact, objectives, pathing, vision, report
src/winprob.js                explainable composition model
src/registry.js               catalogue + champions a loaded dataset introduces (marked unrated)
src/map.js                    map coordinates and the first-ten-minutes script
data/champions.js             champion catalogue, ratings and lane matchups
data/sample_matches.json      generated sample dataset
tools/make_sample_data.mjs    the seeded generator
tools/grid_import.mjs         GRID feed → dataset converter
tools/validate_dataset.mjs    dataset shape checks
tools/screenshots.py          Chromium render + submission screenshots
tools/demo_capture.py         scripted demo clips with a visible cursor
video/                        narration, clips, cards, captions and the finished MP4
docs/                         methodology, GRID mapping, tooling, self-reviews, ideas, video plan
tests/                        Node and pytest suites
```

## Limits, stated plainly

- **The sample dataset is synthetic.** Its banner, the README, the licence and the report footer all say
  so. The GRID path is real data, converted locally.
- **The win probability is a communication tool**, not a trained predictor. Weights are editorial, the
  model is shown in the Method tab, and the tests check symmetry and monotonicity rather than accuracy
  on real matches. Champions without editorial ratings count as a neutral profile, and the panel says
  how many picks that affects.
- **Fearless interpretation.** This tool treats previously *picked* champions as unavailable, which is
  the common Fearless rule; league-specific variants (for example ban carry-over) are not modelled.
- **Lane roles are not in the GRID feed.** Imported picks show "—" for the role; the board's role
  validation applies to drafts made in the console.
- **No accounts, no server.** Series and imports live in the browser tab only, except what the visitor
  exports.

## Licence

MIT — see `LICENSE`. Third-party notices (Riot Games trademarks, GRID data licence, generated media)
are in `NOTICE.md`. League of Legends and Riot Games are trademarks of Riot Games, Inc.; this project
is not endorsed by Riot Games.
