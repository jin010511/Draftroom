# Demo video plan — 2:40, English, four blocks

> **As produced (2026-12-15):** `video/draftroom-demo.mp4`, **1:45**, 1280×720, H.264/AAC, English
> narration (AI voice) with burned-in English captions. It follows the four blocks below, with two
> changes forced by what the build now does: the middle block loads a dataset converted from the
> official GRID feed and scouts a real LCS 2026 opponent, and the verification block quotes 44 Node
> tests, 9 bundle checks and the 420/420 metadata cross-check instead of the older 32/9 numbers.
> `video/build_video.py` holds the exact timeline, `tools/demo_capture.py` re-records the clips, and
> `video/YOUTUBE.md` has the upload sheet. The storyboard below is the original plan and stays as the
> record of it.


Production plan for the Devpost demo video (max 3 minutes, public on YouTube). It follows the
seven production rules in `contest-board/VIDEO-GUIDELINES.md` and replaces the shot-by-shot notes in
`docs/DEMO-SCRIPT.md` where they differ. Every number below is what the app itself shows; nothing is
rounded up or invented.

- **Runtime:** 2:40 target (hard cap 3:00).
- **Language:** native engineering English — on-screen labels, subtitles and narration.
- **Sync:** subtitle and scene change within 0.5 s of each other; the narration timings below account
  for breath pauses, so the voice does not run ahead of the screen.
- **Numbers on screen:** never more than two emphasised figures at a time; everything else is set
  small and grey.

## The four blocks

| Block | Time | Purpose |
| --- | --- | --- |
| ① Opening | 0:00–0:12 | Title 3 s, then the real problem and the real UI by 0:10 |
| ② Core demo | 0:12–1:22 | The board, the fearless pool, the win model, scouting, macro clock |
| ③ Verification and limits | 1:22–2:18 | Test counts, reproducibility, and what the tool cannot do |
| ④ Outro | 2:18–2:40 | One sentence, one URL, no more than 4 s static |

## ① Opening — 0:00–0:12

**0:00–0:03 — title (static, 3 s exactly).**
On off-white (`#F5F6F8`), the wordmark and one line: `DRAFTROOM — a coach's console for Fearless Draft`.
No slow fade, no particle background.

**0:03–0:10 — the problem, over live UI.**
Screen: the Draft tab already loaded, six bans on the board, nothing typed by hand.
Subtitle: `A coach keeps four spreadsheets before a match. Fearless Draft breaks the second one by game 3.`
Emphasis: none yet — the subtitle carries the message.

**0:10–0:12 — the claim.**
Screen: cursor lands on the win-probability bar.
Subtitle: `Draftroom puts them on one board that knows the series rules.`

## ② Core demo — 0:12–1:22

**0:12–0:30 — the fearless board.**
Actions: ban three champions, then pick Sejuani into Jungle (role prompt → `Jungle`).
Screen shows: step counter `Step 7 of 20`, the blue ban row filling, `Sejuani locked in at Jungle`.
Subtitle at 0:22: `Twenty-step pick/ban order. Every champion picked is gone for the rest of the series.`
Key figure (one only): `1/5 picks` → `Sejuani`.

**0:30–0:46 — the win model, and why it moved.**
Actions: open `Why the number moved`.
Screen shows: `Blue Ban` → `Red Pick`, `C9 (sample) (blue) 54.8%`, `Last pick +4.8 pp`.
Subtitle at 0:36: `Every move reprices the draft, and the reason is on screen — not a black box.`
Key figure (one only): `54.8%`.
Narration cue: say "fifty-four point eight" once, slowly; do not repeat the number.

**0:46–1:02 — scouting with denominators.**
Actions: Scout tab. Hover the "Most repeated picks" table, then "Bans they make".
Screen shows: `12 games · 9–3 · 75% win rate`, `Jinx 3/12 · 25%`, `Orianna 6/12 · 50%`.
Subtitle at 0:52: `Every rate carries its sample, because twelve games is not a tendency.`
Key figure (one only): `3/12`.

**1:02–1:22 — macro clock.**
Actions: Macro tab; let the objective clock and ward map sit for six seconds.
Screen shows: first blood `03:57`, first dragon `06:12`, herald `09:12`, baron `22:42`,
`blue-buff → gromp → wolves 58.3%`.
Subtitle at 1:08: `Objective medians and jungle openings become the first ten minutes.`
Key figure (one only): `06:12`.

## ③ Verification and limits — 1:22–2:18

**1:22–1:38 — what is verified.**
Screen: terminal, tests running.
Numbers spoken and shown: `32 Node tests`, `9 pytest checks`, `0 console errors` on a headless Chromium
pass that drives the board and every tab.
Subtitle: `The engine, the model and the scouting maths are covered by tests, and the page is rendered
in a real browser before it ships.`

**1:38–1:58 — what the data is.**
Screen: the dataset banner in the page, then `docs/GRID-IMPORT.md` scrolled to the mapping table.
Subtitle: `The dataset is synthetic and seeded — 12 best-of-three series, 36 games. No GRID data, no Riot
API data. The GRID mapping is documented, not tested against a real export.`

**1:58–2:18 — what the model cannot do.**
Screen: the Method tab.
Subtitle: `The win probability is an explainable composition model, not a trained predictor. Weights are
editorial; the tests check symmetry and monotonicity, not accuracy on real matches.`
Subtitle 2: `Fearless is modelled as "picked champions are unavailable" — ban carry-over variants are not
modelled.`

## ④ Outro — 2:18–2:40

**2:18–2:24 — one sentence.**
Screen: full board, winning state.
Subtitle: `Draftroom — draft, scouting and macro in one offline console.`
Narration: one line, no music swell.

**2:24–2:28 — the URL (static, 4 s).**
`jin010511.github.io/Draftroom` — or the live link used in the submission.

**2:28–2:40 — credits and licence.**
`MIT licence · sample dataset · not endorsed by Riot Games` — 4 s, then cut to black. No second title card.

## Narration script (paste into TTSMaker / Firefly with these pauses)

Punctuation is deliberate: commas are short breaths, full stops are 0.4 s pauses, `—` is a 0.2 s beat.

| Time | Line |
| --- | --- |
| 0:03 | "A League coach keeps four spreadsheets before a match: pick and ban history, objective timings, jungle routes, and the draft itself." |
| 0:09 | "Fearless Draft breaks the second one by game three — the pool shrinks every game." |
| 0:14 | "Draftroom puts those sheets on one board that knows the series rules." |
| 0:22 | "Twenty steps, ten bans, ten picks. Every champion picked is gone for the rest of the series." |
| 0:31 | "Each move reprices the draft — and the reason is on screen, not hidden in a model." |
| 0:38 | "After one pick, blue is at fifty-four point eight percent — plus four point eight, and here is why." |
| 0:47 | "The scouting report keeps the denominator next to every rate." |
| 0:53 | "Jinx, three of twelve games — not a tendency yet, and the tool says so." |
| 1:03 | "The macro clock turns objective medians and jungle openings into the first ten minutes." |
| 1:10 | "First dragon, six twelve — median over twelve games." |
| 1:23 | "Thirty-two engine tests. Nine checks on the bundle and the data. Zero console errors in a real browser." |
| 1:39 | "The dataset is synthetic and seeded — twelve series, thirty-six games. No GRID data, no Riot API data." |
| 1:52 | "The GRID import path is documented, not yet tested against a real export." |
| 1:59 | "The win percentage is an explainable composition model — not a trained predictor." |
| 2:10 | "Fearless is modelled as picked champions becoming unavailable; ban carry-over variants are not." |
| 2:19 | "Draftroom — draft, scouting and macro, in one offline console." |

## Shot list (capture order)

1. Title card (built in the editor, 3 s).
2. `screenshots/draft.png` state, then the three bans and the Sejuani pick — record the board region
   only, so the cursor never leaves the panel.
3. `Why the number moved` open, 4 s held.
4. Scout tab, slow scroll from "Most repeated picks" to "Fearless effect".
5. Macro tab, hold on the objective clock; then the ward map, 3 s.
6. Terminal: `node --test "tests/*.test.mjs"` and `python3 -m pytest tests/test_static.py -q`, trimmed
   to the summary lines.
7. Dataset banner and `docs/GRID-IMPORT.md`.
8. Method tab.
9. Outro card with the URL.

## Production rules applied

| Rule | How this plan meets it |
| --- | --- |
| 1. First 10 seconds | Title 3 s, problem by 0:06, real UI at 0:03; no static stretch longer than 4 s anywhere |
| 2. Light theme, three-state colour | The console was restyled to off-white surfaces with `#06AED4` point colour and `#D92D20` / `#F79009` / `#12B76A` alerts; each alert colour has a darkened `-ink` variant for text contrast |
| 3. Density and 0.5 s sync | At most two emphasised figures per scene; subtitle and cut within 0.5 s (timings above are cut-to-subtitle) |
| 4. English localisation | UI, subtitles and narration in engineering English; narration script split per timecode for TTS with breath marks |
| 5. Free assets | Narration via TTSMaker (free tier) or Adobe Firefly; music from a CC0 library (e.g. Free Music Archive CC0) with the licence written in the description; no stock footage needed — every shot is the real product |
| 6. Winning-pattern reference, own evidence | Problem first, then one workflow, then proof; the evidence is this project's own dataset, tests and denominators |
| 7. Four blocks | ① 0:00–0:12, ② 0:12–1:22, ③ 1:22–2:18, ④ 2:18–2:40 |

## Before uploading

- [ ] Numbers on screen match the running build (`data/sample_matches.json`, seed `20260115`).
- [ ] No claim that Junie wrote code it did not write; see `docs/TOOLING.md` for the honest status.
- [ ] YouTube: public, ≤3:00, title `Draftroom — Fearless draft and macro scouting for LoL coaches`.
- [ ] Description: MIT licence, synthetic dataset, Riot/League trademarks disclaimer, music licence.
