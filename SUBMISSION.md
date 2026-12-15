# Devpost submission — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026

Copy each block into the matching field. **Category: 2 (LoL) — Macro Scouting & Draft Management
System.** Everything below is true of the repository as of commit `c995ebf` and later.

---

## Project name

**Draftroom — fearless draft, real GRID scouting and macro prep for LoL coaches**

## Elevator pitch

One console for the four spreadsheets a League coach keeps before a match: a Fearless draft board that
knows the series rules, an opponent scouting report where every rate carries its sample size, and a
macro clock built from objective timings — running on the official GRID feed, with the console saying
plainly which fields that feed does not have.

## Links

- **Code repository:** <https://github.com/jin010511/Draftroom> — MIT at the root, `NOTICE.md` for
  third-party notices
- **Working demo:** <https://jin010511.github.io/Draftroom/> (GitHub Pages; enable it on the repository
  if it 404s — one tap in Settings → Pages)
- **Demo video (1:45, English, public on YouTube):** `<YOUTUBE URL>` — upload sheet, title and
  description in `video/YOUTUBE.md`; the file is `video/draftroom-demo.mp4`
- **Bonus — Best AI-Powered Workflow Story:** `docs/junie/JUNIE-SESSION-2026-12-15.md` (case study of the
  Junie session that shipped `comparePools()` and its tests)

## Category

Category 2 (LoL): Macro Scouting & Draft Management System.

## What it does

Draftroom is a static coaching console with five workspaces.

- **Draft.** The professional 20-step pick/ban order, ten bans and ten picks, role validation, undo,
  game-by-game tabs and Bo3/Bo5. Under Fearless rules every champion picked earlier in the series is
  removed from the pool, so the board a coach prepared for game 1 is still true in game 3. A live win
  probability shows the biggest reasons behind each move — engage, frontline, crowd control, poke,
  scaling, early game — by name, not as a single opaque number. **Load dataset** swaps in a dataset
  converted from the official GRID feed; the champion pool then grows to every champion the dataset
  names, and champions without editorial ratings are marked and counted rather than silently rated.
- **Scout.** Pick and ban rates by champion, by series and by game number, with the denominator on every
  row; side splits; per-player pools (from the feed's roster table); Fearless impact (win rate with vs
  without a champion); a head-to-head pool comparison between our team and the opponent; and "How to
  win" recommendations with an evidence line and a confidence band.
- **Macro.** First blood, first tower, first dragon, first herald and baron medians plotted with every
  observation on a 0–32 minute axis, first-move split, jungle openings, a vision map of ward spots, and
  a first-ten-minutes script. Where the feed has no camp routes or ward placements, the card says so —
  the console never draws a map that nothing supports.
- **Insights.** The whole scouting report as Markdown, to copy, download or print.
- **Method.** Every weight and every rule the numbers use, and what they cannot tell you.

## How we built it

- **Data, two paths.** `tools/make_sample_data.mjs` generates the committed synthetic sample (12 Bo3
  series, 36 games, seeded). `tools/grid_import.mjs` converts the official GRID feed into the same
  dataset shape: picks and bans with the drafting team and order, objective clocks, winners, durations,
  patch and — with `meta/rosters.csv` — the player behind each champion. On 2026-12-15 it was run over
  all 75 LCS 2026 series files: 74 series, 210 games, 12 teams, and every team-game winner was
  cross-checked against GRID's own metadata — 420 of 420 matched. The feed itself is never committed:
  the licence forbids redistribution, so the repository ships the converter, not the data.
- **Draft engine.** `src/draft.js` implements the order, the Fearless pool, role and duplicate
  validation, undo/reset and series export/import as pure functions.
- **Model.** `src/winprob.js` scores compositions from champion ratings, an explicit lane-matchup table,
  damage balance and synergy, scaled by draft completeness and passed through a logistic curve. Every
  contribution is shown; tests check symmetry, monotonicity, determinism and bounds.
- **Scouting.** `src/scout.js` computes every rate from the dataset with its denominator, plus the
  evidence-backed recommendations, the head-to-head comparison and the Markdown report.
- **UI.** No framework and no build step: HTML, CSS and ES modules. The board, pool, tables, timeline
  and ward map are rendered from one state object; the same object tells every panel which dataset is
  loaded.
- **Tooling.** The head-to-head feature was written in a JetBrains **Junie** CLI session (26.12.1,
  model `gpt-6.1-terra`, session `session-261215-210432-gxv7`) after redeeming the hackathon's All
  Products Pack and AI Ultimate codes on the entrant's JetBrains account; Junie ran the suites itself.
  The prompt, token usage, commands and commit are in `docs/junie/JUNIE-SESSION-2026-12-15.md`.

## Challenges

- **Fearless changes what a "tendency" means.** A champion can only be picked once per series, so a 33%
  game-level pick rate can be a 100% series-level plan. The scouting view reports both, which changed
  the recommendations: the first ban is chosen from series-level repetition.
- **A win probability a coach cannot argue with is noise.** The first version produced 82% after a
  single pick. Scaling composition terms by draft completeness and naming each contribution made the
  number move like a draft instead of a slot machine.
- **Real data breaks honest panels.** Loading the GRID feed exposed panels that printed a number they
  had no right to: "100% of games on this jungle route" on a feed with no camp data, "they move to
  dragon first 0% of the time" with no first-move field, "null" player names. Each is now an explicit
  "not in this feed", and the fixes are recorded in `docs/SELF-REVIEW-R2.md`.
- **Sample-size honesty.** Every recommendation carries its games and a confidence band, and the method
  page says plainly that the model is not trained on outcomes.

## Accomplishments

- A draft board that stays legal under Fearless rules across a whole series, with the shrinking pool
  visible and the champion pool following whichever dataset is loaded.
- Scouting a coach can audit: every rate, median and route has its denominator and its evidence line,
  and the report exports as Markdown. On real LCS 2026 data: Sentinels' Jarvan IV in 8 of 43 games, the
  Fearless delta in percentage points, and a head-to-head table.
- A converter that turns the official GRID feed into the console's dataset and matches GRID's own
  result metadata on 420 of 420 team-games.
- Verified: 44 Node tests, 9 pytest bundle/HTTP checks, a headless Chromium pass that drives the board
  and every tab with zero console errors, and a 390 px layout with zero horizontal overflow.

## What we learned

A coaching tool earns trust by showing its work — and by admitting what it does not have. The model was
the easy part; the product is the denominator next to the percentage, the fearless count above the pool,
the sentence that says "12 games, medium confidence", and the panel that says "camp routes are not
published in this feed".

## What's next

- Self-scouting: run the same analysis on Cloud9's own games to find predictable patterns.
- Editorial ratings for the LCS champion pool, so imported drafts are rated rather than neutral.
- A browser-only import for `.jsonl.zst` (vendored zstd decoder) so a coach does not need Node.
- Live draft sync from the tournament client, so the board updates itself during a series.
- Player-level comfort weighting once rosters and champion pools are stable.

## Built with

HTML, CSS, JavaScript (ES modules), JSON, Node 22 (tests, dataset generator, GRID converter), Python
(pytest, Playwright capture), JetBrains Junie CLI 26.12.1, and the hackathon's official GRID data
(converted locally, not redistributed).

## Required fields

| Field | Value |
| --- | --- |
| Category | Category 2 (LoL) |
| Code repository | <https://github.com/jin010511/Draftroom> — MIT at the root |
| Working project | <https://jin010511.github.io/Draftroom/> |
| Text description | The "What it does" and "How we built it" blocks above |
| Methodology write-up | `docs/METHODOLOGY.md` |
| Tooling explanation | `docs/TOOLING.md` (the "Honest tooling statement" paragraph) |
| Demo video | `<YOUTUBE URL>` (`video/draftroom-demo.mp4`, 1:45) |
| Bonus — Best AI-Powered Workflow Story | `docs/junie/JUNIE-SESSION-2026-12-15.md` |
| Screenshots | `screenshots/draft.png`, `draft-in-progress.png`, `scout.png`, `scout-grid.png`, `macro.png`, `insights.png`, `phone.png` |

## Honest notes to keep in the submission

- The committed dataset is **synthetic**; the GRID path is real data converted on the entrant's machine,
  and the repository does not contain any GRID data.
- The win probability is an explainable composition model, not a trained predictor; unrated champions
  are counted, not hidden.
- Lane roles, jungle camp routes and ward placements are not in the GRID LoL feed, and the console says
  so wherever they would have been shown.
- JetBrains tools: Junie CLI did real work on this repository (session recorded); WebStorm's editor was
  not used, because the entrant's machine is an iPhone.
