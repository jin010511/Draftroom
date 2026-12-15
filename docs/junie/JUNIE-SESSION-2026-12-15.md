# JetBrains Junie session — 2026-12-15

This is the tooling record the rules ask for: which JetBrains tool was used, what it did, and what the
entrant had to set up for it. Everything below was run on 2026-12-15 against this repository.

## Setup, in order

1. **Codes from the hackathon registration.** The registration e-mail
   (`Cloud9 x JetBrains Hackathon - Welcome & AI Credits`, received 2026-12-15 02:36 KST at
   `jin010511@naver.com`) carried one All Products Pack code and one AI Ultimate code.
2. **Redeemed on the entrant's own JetBrains account** at `jetbrains.com/store/redeem` — All Products
   Pack first, then JetBrains AI Ultimate, because the AI subscription needs an IDE licence to activate.
   The account (`진규 김`, Educational Pack valid through 2027-12-11) now shows both:
   Toolbox subscription `O44RQGEOBZ`, JetBrains AI Ultimate `C4Z10YFTT8`.
3. **Junie CLI token** generated at `junie.jetbrains.com/cli` after signing in with the GitHub account
   `@jin010511`. The token was captured straight into the vault (never typed or printed), and the CLI
   reads it from the environment.
4. **First run without the subscription** failed exactly as expected, which is the evidence that the
   redeemed codes are what made the tool usable:

   ```
   Authorization failed. Check the credentials.
   {"type":"NO_LICENSE","message":"No active JetBrains AI subscription found.
   To use Junie, you need an active JetBrains AI or JetBrains AI Pro subscription."}
   ```

5. After the redemption, `junie -a "$JUNIE_AUTH_TOKEN" --trust-project -p . --task …` authenticated and
   ran (`Authenticated successfully`).

## What Junie built

**Session:** `session-261215-210432-gxv7`, Junie 26.12.1 (4289.3), Linux amd64, project
`contest-board/projects/cloud9-jetbrains-2026`, lifecycle `COMPLETED`.
**Task name:** "Add Head-to-Head Pool Comparisons to Scout".
**Models:** `gpt-6.1-terra` (main agent, 48 input / 534,847 cached / 8,429 output tokens) and `gpt-6-luna`.
**Commit:** `c995ebf` — "Head-to-head pool comparison in Scout (written in a Junie session)".

The prompt asked for five things, with the project's own rules attached (`.junie/guidelines.md` tells
the agent the two dataset kinds, the no-dependency rule and the commands to run). Junie:

1. added `comparePools(dataset, teamId, otherTeamId)` to `src/scout.js`, reusing `teamGames()` and
   `championRates()` so every rate keeps its denominator;
2. added the "Head-to-head pools" panel to the Scout workspace in `src/app.js`, with a no-games hint;
3. handled the GRID dataset (a champion one side never picked appears with 0 / 0%);
4. wrote the tests in `tests/scout.test.mjs`, and a cross-check in `tests/grid_import.test.mjs` that
   runs the new function against a converted feed fixture;
5. ran the suites itself and iterated until they were green.

Its commands, from the session log:

```
node --test "tests/*.test.mjs"                 → 44 pass
python3 -m pytest tests/test_static.py -q      → 9 passed
node tools/validate_dataset.mjs data/sample_matches.json → 12 series, 36 games, 180 picks, 3 teams
node --test tests/scout.test.mjs               → pass
```

It also wrote a throwaway DOM smoke test to check the panel's three states (no-games hint, 8-row table,
positive and negative styling) before reporting.

## What the human did, and what Junie did not

- The **GRID converter** (`tools/grid_import.mjs`), the dataset loader, the honesty fixes in the Scout
  and Macro panels and the registry for unrated champions were written in this workspace before the
  Junie session; Junie read them through `.junie/guidelines.md` and built on them.
- The diff was **reviewed line by line before committing**: the sort comparator, the `null`-name
  guard, and the fact that it changed a grid-import test were all checked, and the 44/9 test runs were
  re-run here before the commit.
- Junie did not touch `data/sample_matches.json`, did not add a dependency, and did not change the
  draft engine, as instructed.

## What is still missing for the optional bonus

The "Best AI-Powered Workflow Story" prize accepts a short case study, a video, or a write-up file in
the repository. The material for it is in this folder: the failing first run, the session id and model
usage, the commit, and the test output. A 40-second clip of the session (`/remote` in the Junie CLI
mirrors it in a browser tab) is not recorded yet, and the submission should not claim one exists.
