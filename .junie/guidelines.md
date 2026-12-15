# Draftroom — project guidelines for Junie

Read this before changing anything. This project is a static coaching console for League of Legends;
there is no framework, no bundler and no server.

## Architecture

- `index.html` is the shell: five tab panels and their containers. Do not add a library or a CDN
  link; the page must run with no network.
- `src/app.js` owns rendering and events. One `state` object holds the dataset, the active series, the
  tab, the pool filters and the last pick impact. Every render function reads from it.
- `src/draft.js` is the fearless draft engine. It is pure: no DOM, no fetch. The pick/ban order, the
  Fearless pool, role validation and series flow live here and nowhere else.
- `src/scout.js` computes every scouting number from the dataset. Every rate must keep its
  denominator (`count`, `games`) so the UI can show it.
- `src/winprob.js` is the explainable model. Weights live in `MODEL`; contributions must stay named.
- `src/registry.js` resolves champions: the 46-champion catalogue plus any champion a loaded dataset
  introduces. A champion the catalogue does not rate is marked `unrated` and takes the neutral
  profile in the model; never give it invented ratings.
- `src/map.js` holds map coordinates and the first-ten-minutes script.
- `data/champions.js` is the champion catalogue and the lane-matchup table.
- `data/sample_matches.json` is generated. Never hand-edit it; change
  `tools/make_sample_data.mjs` and regenerate.
- `tools/grid_import.mjs` converts the official GRID feed into the same dataset shape. Its output is
  never committed: the GRID licence forbids redistribution.

## Two kinds of dataset

- `dataset.meta.dataset === "synthetic"`: the committed sample (`data/sample_matches.json`).
- `dataset.meta.dataset === "grid"`: converted from the GRID feed. It has picks, bans, objective
  clocks, durations and, when the converter was given the roster table, player names. It does **not**
  have lane roles, jungle camp routes or ward placements.

Every panel must work with both. When a field is missing, say it is missing; never print `null`,
never show a 0% that is really "no data", and never invent a value. The panels that already do this:
the Macro tab's jungle and vision cards, the Scout tab's player pools, the banner (`renderDatasetBanner`).

## Rules

- Keep the sentence that says where the numbers came from (synthetic sample or GRID feed).
- No Riot artwork, logos or assets. Champion names are identifiers only.
- Do not add a dependency without a written reason; the bundle must stay dependency-free.
- Keep the MIT licence and the Riot notice in `LICENSE`/`NOTICE.md`.
- Accessibility: interactive elements are real buttons or form controls, tables use `th scope="col"`,
  the tabs keep `role="tab"` and `aria-selected`.

## Before proposing a change

Run all of these and paste the result:

```shell
node --test "tests/*.test.mjs"
python3 -m pytest tests/test_static.py -q
node tools/validate_dataset.mjs data/sample_matches.json
```

If a change edits the dataset generator, regenerate first:

```shell
node tools/make_sample_data.mjs
```

## Where things go

- A new scouting metric: compute it in `src/scout.js`, show it in the Scout or Macro render function,
  and add a test in `tests/scout.test.mjs`.
- A new model term: add it to `MODEL.weights`, to `evaluateDraft`, to the Method tab text, and to the
  symmetry and monotonicity tests.
- A new draft rule: change `src/draft.js` and `tests/draft.test.mjs` together; never special-case a
  rule in `src/app.js`.
- A new converter field: change `tools/grid_import.mjs` and `tests/grid_import.test.mjs` together.
