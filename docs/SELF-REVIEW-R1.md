# Self-review R1 — 2026-12-15 21:00 KST (the state the project was in when this run started)

Scored against the five official criteria, each 20 points. Five perspectives are scored
independently; where two perspectives would agree for the same reason, the deduction is still
recorded twice only when the reason is genuinely different.

## Score

| Criterion (20) | Technical | Investor | Designer | Judge | User | Mean |
| --- | --- | --- | --- | --- | --- | --- |
| Technological implementation | 15 | 14 | 13 | 14 | 14 | **14.0** |
| Design | 15 | 16 | 15 | 15 | 14 | **15.0** |
| Potential impact | 12 | 13 | 12 | 12 | 13 | **12.4** |
| Quality of the idea | 15 | 15 | 15 | 15 | 15 | **15.0** |
| Presentation | 6 | 7 | 6 | 6 | 6 | **6.2** |
| **Total** | 63 | 65 | 61 | 62 | 62 | **62.6 / 100** |

## What the evidence showed

- `node --test "tests/*.test.mjs"` → 32 pass; `pytest tests/test_static.py` → 9 pass; a headless
  Chromium pass of all five tabs → no console errors. Real, but the tests covered only the sample
  dataset.
- The repository is public with `.idea/` and `.junie/` committed, but `docs/TOOLING.md` admits in
  writing: "no agent task and no diff yet" and "no Air session yet". **The rules' stage one is a
  pass/fail on the JetBrains tool, so this is a disqualification risk, not a gap.**
- The only live demo link was `raw.githack.com`, which now serves an interstitial ad page before the
  app ("One more step… Open the page"). GitHub Pages returns 404. A judge clicking the working-project
  link sees a third-party warning, not the product.
- `LICENSE` detects as **"Other"** on GitHub because a Riot notice is appended after the MIT text, so
  the licence is not visible in the About section the rules point at.
- No video of any kind. Presentation is 20% of the score and the submission form cannot be completed
  without a public YouTube link.
- Data is synthetic, with an honest banner. `docs/GRID-IMPORT.md` says the mapping is "documented, not
  tested against a GRID file".

## Deductions, with the reason

1. **Technological implementation −6** — the JetBrains tool is claimed but not performed; the GRID
   feed, which the category is built around, is never touched.
2. **Design −5** — five workspaces are coherent, yet a coach cannot load their own data, and every
   panel silently assumes the sample's shape (jungle routes, wards, roles).
3. **Potential impact −7.6** — a real coach faces a synthetic opponent named "Meridian Foxes". The
   numbers are honest but not about anyone.
4. **Quality of the idea −5** — the Fearless state machine is genuinely different from last year's
   winners, but "scouting report + draft board" is the category default; nothing in the build yet
   proves it runs on real pro matches.
5. **Presentation −13.8** — no video, no working demo link.

## Top 3 reasons this submission would be eliminated

| # | Reason | Fix planned in R2 |
| --- | --- | --- |
| 1 | Stage-one tooling check: no JetBrains tool was actually used | Run a real Junie CLI session on this repository, commit the session record, and have Junie write a shipped feature |
| 2 | Presentation: no video, and the "working project" link shows an interstitial | Record a ≤3 min video from the running app; get GitHub Pages enabled; keep a plain-HTML fallback |
| 3 | Potential impact: synthetic data only | Build `tools/grid_import.mjs`, convert the official LCS 2026 feed, and prove it against GRID's own `meta/games.csv` |
