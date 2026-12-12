# Devpost submission draft — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026

Copy each block into the matching field. Replace the placeholders only after the repo is public and
the video is uploaded. **Category: 2 (LoL) — Macro Scouting & Draft Management System.**

---

## Project name

**Draftroom — fearless draft and macro scouting for LoL coaches**

## Elevator pitch

One console for the three spreadsheets a League coach keeps before a match: a Fearless draft board
that knows the series rules, an opponent scouting report where every rate carries its sample, and a
macro clock that turns objective timings and jungle routes into the first ten minutes.

## Links

- **Code repository:** <https://github.com/jin010511/Draftroom> (MIT at the root)
- **Working demo:** <https://jin010511.github.io/Draftroom/> — until GitHub Pages is switched on, the
  same files are served at <https://raw.githack.com/jin010511/Draftroom/main/index.html>
- **Demo video (≤3 min, YouTube):** `<YOUTUBE URL>` — storyboard and narration in `docs/VIDEO-PLAN.md`
- **Bonus — AI workflow story:** `<JUNIE CLIP OR CASE STUDY URL>` (optional; see `docs/TOOLING.md`)

## Category

Category 2 (LoL): Macro Scouting & Draft Management System.

## What it does

Draftroom is a static coaching console with five workspaces:

- **Draft.** The professional 20-step pick/ban order, ten bans and ten picks, role validation, undo,
  game-by-game tabs and Bo3/Bo5. Under Fearless rules every champion picked earlier in the series is
  removed from the pool, so the board a coach prepared for game 1 is still true in game 3. A live win
  probability shows the biggest reasons behind each move — lane matchups, engage, frontline, scaling,
  damage balance — instead of a single number.
- **Scout.** Pick and ban rates by champion, by series and by game number, with the denominator on
  every row; side splits; per-player champion pools; fearless impact (win rate with vs without a
  champion); and "How to win" recommendations with an evidence line and a confidence band.
- **Macro.** First blood, first tower, first dragon, first herald and baron medians plotted with
  every observation on a 0–32 minute axis, first-move split, jungle openings, a vision map of ward
  spots, and a first-ten-minutes script.
- **Insights.** The whole scouting report as Markdown, to copy, download or print.
- **Method.** Every weight and every rule the numbers use, and what they cannot tell you.

Coaches can draft a full series, see the fearless pool shrink, check what the opponent's repeated
game-1 pick means for their later games, and leave with a report for the team doc.

## How we built it

- **Data.** A seeded generator (`tools/make_sample_data.mjs`) writes 12 best-of-three series across
  three fictional opponents — 36 games with picks, bans, objective timings, jungle openings and ward
  spots. The dataset is synthetic and the page says so; `docs/GRID-IMPORT.md` describes the mapping to
  a real GRID export and what is not yet verified.
- **Draft engine.** `src/draft.js` implements the order, the Fearless pool, role and duplicate
  validation, undo/reset and series export/import as pure functions.
- **Model.** `src/winprob.js` scores compositions from champion ratings, an explicit lane-matchup
  table, damage balance and synergy, scaled by draft completeness and passed through a logistic
  curve. Every contribution is shown; the tests check symmetry, monotonicity, determinism and bounds.
- **Scouting.** `src/scout.js` computes every rate from the dataset with its denominator, plus the
  evidence-backed recommendations and the Markdown report.
- **UI.** No framework and no build step: HTML, CSS and ES modules. The board, pool, tables, timeline
  and ward map are rendered from one state object.

## Challenges

- **Fearless changes what a "tendency" means.** A champion can only be picked once per series, so a
  33% game-level pick rate can be a 100% series-level plan. The scouting view reports both, which
  changed the recommendations: the first ban is chosen from series-level repetition.
- **A win probability that a coach cannot argue with is noise.** The first version produced 82% after
  a single pick. Scaling composition terms by draft completeness and showing named contributions made
  the number move like a draft instead of like a slot machine.
- **Sample-size honesty.** With 12 games per opponent, a 2-game pattern is not a tendency. Every
  recommendation carries its games and a confidence band, and the method page says plainly that the
  model is not trained on outcomes.
- **Fearless bans vs picks.** Bans of a champion picked earlier are legal; only picks are removed.
  The engine now distinguishes the two, which a test caught.

## Accomplishments

- A draft board that stays legal under Fearless rules, across a whole series, with the shrinking pool
  visible.
- Scouting that a coach can audit: every rate, median and route has its denominator and its evidence
  line, and the report exports as Markdown.
- An explainable win model with a breakdown a coach can point at, tested for the behaviour a coach
  expects.
- Verified: 32 Node tests, 9 pytest bundle/HTTP checks, and a headless Chromium pass that drives the
  board and every tab with zero console errors.

## What we learned

A coaching tool earns trust by showing its work. The model was the easy part; the product is the
denominator next to the percentage, the fearless count above the pool, and the sentence that says
"12 games, medium confidence".

## What's next

- Import a real GRID export and compare the model's draft probabilities with actual outcomes.
- Self-scouting: run the same analysis on Cloud9's own games to find predictable patterns.
- Live draft sync from the tournament client, so the board updates itself during a series.
- Player-level comfort weighting, once real rosters and champion pools are available.

## Built with

HTML, CSS, JavaScript (ES modules), JSON, WebStorm and the Junie coding agent (project configuration
and guidelines committed; see the tooling note), Node 22 test runner, Python pytest, GitHub Pages (demo
hosting).

## Required fields

| Field | Value |
| --- | --- |
| Category | Category 2 (LoL) |
| Code repository | <https://github.com/jin010511/Draftroom> — MIT at the root |
| Working project | <https://jin010511.github.io/Draftroom/> (Pages pending) or the raw.githack link above |
| Text description | The "What it does" and "How we built it" blocks |
| Methodology write-up | `docs/METHODOLOGY.md` (paste as-is or link) |
| Tooling explanation | The table in `docs/TOOLING.md` — update "status" with what you actually ran |
| Demo video | `<YOUTUBE URL>` (≤3 min, public) |
| Bonus — Best AI-Powered Workflow Story | `<BONUS URL>` (optional; see `docs/TOOLING.md`) |
| Screenshots | `screenshots/draft.png`, `draft-in-progress.png`, `scout.png`, `macro.png`, `insights.png`, `phone.png` |

## Tooling explanation (fill in after the JetBrains session)

> Draftroom is a WebStorm project: `.idea/` declares the web module and JavaScript level, and the
> `static_server` run configuration serves the site for testing. Junie, guided by
> `.junie/guidelines.md`, **[describe exactly what you asked it to do and what it changed]**. I
> reviewed its diff in the editor before accepting it. **[Name any other JetBrains tool you used, and
> what it did.]**

Do not submit this paragraph before doing the session; `docs/USER-ACTIONS.md` has the ten-minute
checklist.

## Honest notes to keep in the submission

- The match data is **synthetic**. The dataset banner, README, licence and report footer all say so.
- No GRID data was downloaded or parsed; the mapping is documented, not tested against a GRID file.
- The win probability is an explainable composition model, not a trained predictor.
- The `.idea` and `.junie` folders are prepared, but the JetBrains session must actually happen for
  the tooling claim to be true.
