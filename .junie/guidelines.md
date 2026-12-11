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
- `src/map.js` holds map coordinates and the first-ten-minutes script.
- `data/champions.js` is the champion catalogue and the lane-matchup table.
- `data/sample_matches.json` is generated. Never hand-edit it; change
  `tools/make_sample_data.mjs` and regenerate.

## Rules

- The dataset is synthetic. Do not present it as real data, and keep the sentence that says so.
- No Riot artwork, logos or assets. Champion names are identifiers only.
- Do not add a dependency without a written reason; the bundle must stay dependency-free.
- Keep the MIT licence and the Riot notice in `LICENSE`.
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
