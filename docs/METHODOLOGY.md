# Methodology

This is the write-up the hackathon asks for: the approach, how the tool solves the category's
problem, and what the numbers mean.

## The problem, as a coach meets it

Before a match, a Cloud9 coach has to answer four questions quickly:

1. What does this opponent do that repeats — picks, bans, side preference, game-1 plans?
2. What happens to that plan under Fearless, when their champion pool shrinks each game?
3. How do we run the draft so that we come out ahead, and what is our answer if they take the thing
   we expect?
4. What is their early game going to look like, so our first ten minutes are prepared?

Spreadsheets answer these slowly and inconsistently. A draft board answers question 3 but knows
nothing about the opponent. Draftroom puts the board and the scouting in one place, with the sample
size next to every claim.

## Approach

### 1. One dataset, one shape

Two datasets share one shape, and the console says which one is loaded.

- `data/sample_matches.json` — the committed sample. Each game has: series id, game number, patch,
  side, five picks with role and player, five bans, objective timings, a jungle opening and ward
  spots. The seeded generator (`tools/make_sample_data.mjs`) writes it, so the demo is repeatable and
  every number in the UI can be recomputed by hand from the file.
- A dataset converted from the official GRID feed by `tools/grid_import.mjs` — the same game record,
  filled from what the feed publishes (picks, bans, objective clocks, winner, duration, patch, and the
  player behind each champion when the roster table is supplied). Fields the feed does not publish are
  left empty, and every view that would have shown them says so.

The converter is not a black box: `docs/GRID-IMPORT.md` lists each field's source event, and the run
recorded there matched GRID's own `meta/games.csv` on 420 of 420 team-game winners.

### 2. The draft engine owns the rules

`src/draft.js` implements the professional 20-step order (six bans, six picks, four bans, four
picks) and the Fearless pool: champions picked in earlier games of the series are unavailable later.
It validates role eligibility, duplicate champions and role coverage, and refuses illegal input with a
reason instead of throwing. Undo, reset, game switching, Bo3/Bo5 and export/import all work on the
same state object.

### 3. Scouting is counts with denominators

`src/scout.js` never reports a rate without the games behind it. Pick and ban rates are computed per
champion, per game number and per series (a Fearless series can only use a champion once, so
series-level rates matter as much as game-level ones). Side splits, player pools and fearless impact
(win rate with vs without a champion) follow the same rule.

Recommendations are templates over measured facts, not model output:

| Recommendation | Rule |
| --- | --- |
| Ban first | the champion with the highest pick count, at least 3 games |
| Expect in game 1 | a champion in at least half of the opponent's opening games |
| Make them play X side | a side win-rate gap of at least 20 points, with at least 3 games per side |
| Contest the first dragon | median first-dragon time, with the number of dragons observed |
| Ward for a route | the most frequent three-camp opening, with its rate |
| Push the series long | the opponent's weakest game 2 or 3, with its record |

Each recommendation carries an evidence string and a confidence band (`high` for wide samples,
`medium`, `low`), so a coach can see when the tool is guessing.

### 4. Win probability is explainable by construction

`src/winprob.js` scores each composition:

- **Lane matchups** from the explicit pair table in `data/champions.js` (25 pairs).
- **Composition terms**: engage, frontline, crowd control, poke, scaling, early game, summed from
  champion ratings.
- **Damage balance**: a composition with almost no magic or no physical damage is easier to itemise.
- **Synergy**: engage with follow-up damage, frontline with a scaling carry, and the poke-without-
  engage penalty.
- **Completeness**: composition terms are scaled by how complete the smaller side is, so one pick
  early in the draft does not swing the number like a finished composition.

The score difference goes through a logistic curve (scale 13, clamped to 5–95%). The Draft tab shows
the eight largest contributions with their names, so the number is always arguable. The tests check
symmetry (swapping sides mirrors the probability), monotonicity (adding a champion moves the number
that way), determinism and bounds.

What it is not: a trained model, a prediction of a real match, or an estimate of player form. It has
no patch data, no player ratings and no opponent tendency input yet.

### 5. Macro is a clock, not a paragraph

The Macro tab plots every observation of first blood, first tower, first dragon, first herald and
baron on a shared 0–32 minute axis, so a coach sees the spread rather than one average. The vision
map sizes each ward spot by how often it appears, and the first-ten-minutes script is derived from
those numbers with the evidence in the line.

## How this helps Cloud9 before a match

A ten-minute preparation loop:

1. Pick the opponent in **Scout**; read the three highest-confidence recommendations.
2. Open **Draft**, set the series format and side, and draft the opponent's expected game-1 plan
   against your answer. The win-probability breakdown shows which part of your composition is doing
   the work.
3. Start game 2; the Fearless pool is already applied, so the champions they used are gone and the
   pool shows what is left.
4. In **Macro**, check the first-dragon and first-herald clocks and the jungle opening; adjust the
   first recall and ward timing.
5. Export the report from **Insights** into the team's doc.

## Validation performed

- 44 Node tests over the draft engine, the win model, the scouting maths, the dataset and the GRID
  converter.
- 9 pytest checks over the bundle, the dataset shape and a real HTTP serve.
- A headless Chromium pass that drives the page (bans, a pick with a role, each tab) with zero console
  errors, and a second pass that loads the converted 74-series GRID dataset, scouts an opponent,
  drafts an unrated champion and exports a series — again with zero console errors, at 1440 px and
  390 px (no horizontal overflow).
- The GRID conversion was cross-checked against the feed's own metadata: winners 420/420, five picks
  and five bans in every game, patch counts consistent.

Not performed: a comparison of the model's probabilities against real match outcomes. The GRID path now
makes that possible, and it is the first thing a follow-up should do; the model still has no trained
parameters and says so in the Method tab.
