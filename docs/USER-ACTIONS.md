# What the entrant still has to do

Status on 2026-12-12. Deadline: **2027-01-13 04:00 KST** (Jan 12, 2027, 11:00 am PST).

## Done

- Registered on Devpost (`cloud9.devpost.com`, "Join Hackathon") with the GitHub account `@jin010511`.
- Devpost project draft `1346234` created: name and elevator pitch in, steps 1–2 of 5 saved.
- Repository public and pushed: <https://github.com/jin010511/Draftroom> (MIT at the root, `.idea/` and
  `.junie/` committed as supporting evidence, commit e-mail `jin010511@users.noreply.github.com`).
- Light console theme applied (rule 2 of `contest-board/VIDEO-GUIDELINES.md`), Node 32/32 and pytest 9/9
  green, screenshots re-captured on the new theme.

## 1. One tap: enable GitHub Pages (2 minutes, phone is fine)

`github.com/jin010511/Draftroom` → **Settings** → **Pages** → Source: *Deploy from a branch* →
Branch `main`, folder `/ (root)` → **Save**. The demo then lives at
<https://jin010511.github.io/Draftroom/>.

Until that is done the same files are live at
<https://raw.githack.com/jin010511/Draftroom/main/index.html>. Check the deployed page the way a judge
will: open it on a phone, click all five tabs, confirm the dataset loads.

## 2. Produce the JetBrains tooling evidence (routes in `docs/TOOLING.md`)

The rules require the project to be built with at least one JetBrains tool and a sentence saying which
tool did what. What exists today: the `.idea/` project configuration, `.junie/guidelines.md`, and a Junie
CLI install that has not been authenticated yet.

- **Route A (no IDE needed):** on any Linux/macOS/Windows machine with a browser, install the Junie CLI,
  run `junie` in this folder, sign in with the JetBrains account (student account, `202300224@…`), ask
  for one real change, keep the diff.
- **Route B (phone only):** `air.jetbrains.cloud` → sign in → open this repository in a cloud
  environment. Today it answers `org-forbidden` (Air web access is rolling out).
- Then update `docs/TOOLING.md`'s statement to what actually happened and capture the screenshot or clip.

## 3. Record the demo video (≤3 minutes, public on YouTube)

Follow `docs/VIDEO-PLAN.md`: four blocks, English narration with timecodes, at most two emphasised
figures per scene, subtitles within 0.5 s of the cut. Paste the narration table into a TTS tool and
keep the breath marks. Before uploading, check every on-screen number against the running build.

## 4. Finish the Devpost submission

Steps 3–5 of the draft. Step 3 (Project details) needs the demo video URL before it can be saved; the
About and "Built with" blocks come from `SUBMISSION.md`.

- Category: **Category 2 (LoL) — Macro Scouting & Draft Management System**.
- Code repository: <https://github.com/jin010511/Draftroom>.
- Working project: the Pages URL from step 1.
- Text description: the "What it does" / "How we built it" blocks of `SUBMISSION.md`.
- Methodology write-up: `docs/METHODOLOGY.md`.
- Tooling explanation: from `docs/TOOLING.md`, after step 2.
- Demo video URL, then screenshots `screenshots/draft.png`, `draft-in-progress.png`, `scout.png`,
  `macro.png`, `insights.png`, `phone.png`.
- Optional bonus: the Junie clip or a short case study.

## 5. About the data (read before writing the description)

The dataset is synthetic and the page says so in the banner, the README, the licence and the report
footer. Keep that statement in the submission. If you import a real GRID export,
`docs/GRID-IMPORT.md` describes the mapping; say which patch and which sample, and refresh the
screenshots and the video so they match.
