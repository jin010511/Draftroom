# Self-review R2 — 2026-12-15 21:40 KST (after the GRID converter and the Junie session)

Same rubric. This round looks only at what changed since R1, and at what a judge would see if the
submission were sent tonight.

## Score

| Criterion (20) | Technical | Investor | Designer | Judge | User | Mean |
| --- | --- | --- | --- | --- | --- | --- |
| Technological implementation | 18 | 17 | 17 | 18 | 17 | **17.4** |
| Design | 17 | 17 | 16 | 17 | 16 | **16.6** |
| Potential impact | 17 | 16 | 15 | 16 | 17 | **16.2** |
| Quality of the idea | 16 | 16 | 16 | 17 | 16 | **16.2** |
| Presentation | 8 | 8 | 8 | 8 | 8 | **8.0** |
| **Total** | 76 | 74 | 72 | 76 | 74 | **74.4 / 100** |

## What changed, and what proves it

### A real JetBrains tool, doing real work (technical implementation 14.0 → 17.4)

- A JetBrains AI Ultimate subscription and All Products Pack licence were redeemed from the
  hackathon's registration e-mail on the entrant's own JetBrains account, which made Junie usable at
  all ("No active JetBrains AI subscription" before, verified in the CLI log).
- A **Junie CLI session** (Junie 26.12.1, model `gpt-6.1-terra`, session
  `session-261215-210432-gxv7`) implemented a shipped feature: `comparePools()` in `src/scout.js`, a
  head-to-head table in the Scout workspace, and tests. Its own runs: 44 Node tests, 9 pytest checks,
  dataset validator OK. Commit `c995ebf`. The session record is in `docs/junie/`.
- The tool now **applies** to files the entrant can point at: `.idea/` (WebStorm module, ES2022,
  `static_server` run configuration), `.junie/guidelines.md` (rewritten so the agent knows the two
  dataset kinds), and the session log.

### The official feed, converted and cross-checked (potential impact 12.4 → 16.2)

- `tools/grid_import.mjs` converts a GRID series feed into the console's dataset: picks and bans with
  the drafting team, objective clocks, winner, duration, patch, and — with `--meta` — the player who
  played each champion from `meta/rosters.csv`.
- Run on **all 75 LCS 2026 series files** of the official starter repository: 74 series, **210 games**,
  12 teams. One file was skipped because it has no played games.
- Verification against GRID's own metadata: **420 / 420 team-game results match** `meta/games.csv`
  (0 mismatches); every game has exactly 5 picks and 5 bans; patch counts match the metadata
  (×2, once per perspective).
- The data itself is **not** in the repository: `.gitignore` blocks `*.zst`, `*.jsonl` and the starter
  folder, and the licence's "no redistribution" rule is repeated in the README, the converter and the
  banner.

### Honesty under a real dataset (design 15.0 → 16.6)

Loading the converted feed exposed a class of bug the synthetic data could not: panels that had no
right to a number still printed one. Fixed in this round:

| Wrong output | Now |
| --- | --- |
| "Ward for a start … 43 of 43 games (100%)" on a feed with no jungle data | no recommendation; the Macro card says "Camp routes are not published in the GRID feed" |
| "they move to dragon first 0% of the time" | sentence omitted when the feed has no first-move field |
| "Player pools: null null" | real player names from the roster table, or one line explaining why they are missing |
| "Sentinels (null)" region | region dropped when the dataset has none |
| Draft pool of 46 champions against a 125-champion league | the pool grows to every champion the dataset names, marked `unrated`, and the win panel counts the unrated picks ("1 pick uses a champion the catalogue does not rate") |
| Footer "sample data only" after loading GRID data | footer and banner follow the loaded dataset |

Measured after the fixes: 44 Node tests + 9 pytest pass; a Chromium pass loads the 74-series feed,
shows 11 opponents, scouts Sentinels over 43 games, exports a series, and reports **0 console errors**;
390 px layout has **0 px horizontal overflow**.

## Deductions that remain

1. **Presentation −12** — still no video. This is the whole gap; everything else is now in place.
2. **Design −3.4** — the draft pool gains champions from the dataset but has no editorial ratings for
   them, so the win number treats them as neutral. Stated in the panel, but a rating set for the LCS
   champion pool would be better.
3. **Potential impact −3.8** — the console converts the feed but a coach still has to run a command;
   a browser-only "drop a `.jsonl.zst`" path would be friendlier. (The zstd decoder is not vendored,
   which is why the converter is a Node script.)
4. **Quality of the idea −3.8** — the head-to-head panel is new and useful, but the idea still reads as
   "best executed version of a common idea" rather than a brand-new one. That is a deliberate
   trade: the category rewards execution.

## Top 3 reasons this submission would still lose

| # | Reason | Fix planned in R3 |
| --- | --- | --- |
| 1 | No demo video → presentation scores ~8/20 and the form cannot be submitted | Record and cut a ≤3 min video with English narration from the running app |
| 2 | Working-project link is still an interstitial; Pages is 404 | Give the entrant the one-tap Pages step, and verify the deployed page |
| 3 | Judges cannot repeat the GRID run without reading a doc | Put the exact three commands in the README and on the Method tab, and show the conversion in the video |
