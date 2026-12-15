# Self-review R3 — 2026-12-15 22:00 KST (after the demo video)

Same rubric, five perspectives, each 20 points. This is the round that decides whether the entry is
submitted as it stands.

## Score

| Criterion (20) | Technical | Investor | Designer | Judge | User | Mean |
| --- | --- | --- | --- | --- | --- | --- |
| Technological implementation | 19 | 18 | 18 | 19 | 18 | **18.4** |
| Design | 18 | 18 | 17 | 18 | 17 | **17.6** |
| Potential impact | 18 | 17 | 16 | 17 | 18 | **17.2** |
| Quality of the idea | 17 | 16 | 16 | 17 | 16 | **16.4** |
| Presentation | 17 | 17 | 17 | 18 | 16 | **17.0** |
| **Total** | 89 | 86 | 84 | 89 | 85 | **86.6 / 100** |

History: R1 62.6 → R2 74.4 → **R3 86.6**.

## Why each score moved

- **Technical 17.4 → 18.4.** A JetBrains tool did shipped work (`c995ebf`, session record in
  `docs/junie/`), and the GRID converter is a second, independent non-trivial implementation with its own
  test file. The missing point: no IDE-editing evidence beyond `.idea/`, because the machine is a phone.
- **Design 16.6 → 17.6.** The console now follows the loaded dataset everywhere — banner, brand line,
  footer, opponent list, champion pool, and the three panels that used to print a number they had no
  data for. The point lost: an imported pick has no lane role, so the board's role slots show "—".
- **Impact 16.2 → 17.2.** The scouting numbers in the video and the screenshots are about real LCS 2026
  teams, cross-checked 420/420 against GRID's metadata. Still short of a coach having used it.
- **Idea 16.2 → 16.4.** Marginal: the head-to-head pool table is new value, but the core idea is the
  best-executed version of a familiar one, and the judges have seen seven draft tools this year.
- **Presentation 8.0 → 17.0.** `video/draftroom-demo.mp4`: 1:45, 1280×720, English narration, burned-in
  English captions, real screen recordings with a visible cursor, four blocks, real GRID data in the
  middle. The gap: the public link is a YouTube upload the entrant must make, and the "working demo" URL
  is still GitHub Pages waiting for one settings tap.

## Deductions that remain, with the reason

1. **Presentation −3.0** — the video exists but is not yet on YouTube, and `jin010511.github.io/Draftroom`
   still returns 404 until Pages is enabled. Until then a judge cannot watch or click.
2. **Design −2.4** — roles are absent from the GRID feed, so imported picks sit in a role-less list. A
   coach can draft in the console (roles are enforced there) but cannot compare an imported pick's role
   against the opponent's.
3. **Potential impact −2.8** — no coach has used it, and there is no evidence from an actual prep week;
   the honest substitute is the GRID run and the denominators, which is what the video shows.
4. **Quality of the idea −3.6** — the fearless state machine and the auditability are real
   differentiators, but the category's centre of gravity is crowded.
5. **Technical −1.6** — one recorded Junie session, not a week of agent-assisted development; the claim
   in `docs/TOOLING.md` is deliberately narrower than "built with AI".

## Reaching 95 honestly

The remaining ~8 points are not writing tasks; they are things only time and other people produce:

| Gap | What closes it | Owner |
| --- | --- | --- |
| Live demo 404 | Settings → Pages → Deploy from branch `main` / root | entrant (2 minutes, phone) |
| Video not public | YouTube upload with `video/YOUTUBE.md` | entrant (5 minutes, phone) |
| No coach has used it | one LCS/collegiate coach tries a real opponent and reports a wrong number | outside the entrant's control before the deadline |
| Imported picks have no rating | editorial ratings for the ~125 LCS champions | ~2 days of work, after the deadline |
| Idea originality | not fixable by effort; the execution is the argument | — |

Scoring 95 by tuning the rubric would be inventing a number. 86.6 with the four gaps named is the
honest reading, and every gap above is listed in `docs/USER-ACTIONS.md` with the person who can close it.

## Final pre-submission checklist

- [x] Repository public, MIT at the root (`LICENSE` is plain MIT; notices moved to `NOTICE.md`)
- [x] No GRID data in git (`git ls-files` has no `.zst`/`.jsonl`; `.gitignore` blocks them)
- [x] 44 Node tests + 9 pytest checks pass; dataset validator OK
- [x] Chromium pass over five tabs with zero console errors at 1440 px; 390 px has no horizontal overflow
- [x] Video cut to 1:45 with English captions; upload sheet with title and description ready
- [x] Screenshots for both datasets in `screenshots/`
- [x] Tooling claim matches what was run (`docs/TOOLING.md`)
- [ ] GitHub Pages enabled (entrant)
- [ ] Video uploaded to YouTube (entrant)
- [ ] Devpost form filled; reCAPTCHA completed (entrant)
