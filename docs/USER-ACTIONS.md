# What the entrant still has to do

Status 2026-12-15 22:00 KST. Deadline: **2027-01-13 04:00 KST** (Jan 12, 2027, 11:00 am PST). Judging
2027-01-27 → 02-03 PST, winners around 2027-02-08.

Everything below is either a phone tap or a form only the entrant can submit. Nothing here needs a
computer.

## 1. Enable GitHub Pages — 2 minutes, phone

`github.com/jin010511/Draftroom` → **Settings** → **Pages** → Source *Deploy from a branch* → Branch
`main`, folder `/ (root)` → **Save**.

Then open <https://jin010511.github.io/Draftroom/> on the phone, tap all five tabs, and confirm the
sample dataset loads. Until this is done the link returns 404, and the submission has no working-project
URL.

## 2. Upload the demo video to YouTube — 5 minutes, phone

File: `contest-board/projects/cloud9-jetbrains-2026/video/draftroom-demo.mp4` (1:45, 4.7 MB).

- Title, description, tags and the full checklist: `video/YOUTUBE.md`
- Visibility **Public** (the rules require a public link), not "for kids"
- Optional: upload `video/subtitles.srt` as English captions (the video already has them burned in)

Send the watch URL back so it can be pasted into Devpost and `SUBMISSION.md`.

## 3. Finish the Devpost submission — 10 minutes, phone (reCAPTCHA needed)

Open the existing draft on Devpost (project draft `1346234`) or start the form again if it expired:

| Field | Value |
| --- | --- |
| Category | Category 2 (LoL) — Macro Scouting & Draft Management System |
| Project name | Draftroom — fearless draft, real GRID scouting and macro prep for LoL coaches |
| Elevator pitch / description | `SUBMISSION.md` → "Elevator pitch", "What it does", "How we built it" |
| Code repository | <https://github.com/jin010511/Draftroom> |
| Working project | <https://jin010511.github.io/Draftroom/> (after step 1) |
| Demo video | the YouTube URL from step 2 |
| Methodology write-up | `docs/METHODOLOGY.md` (paste, or link to the repo) |
| Tooling explanation | `docs/TOOLING.md` → "Honest tooling statement for the submission form" |
| Bonus (optional) | <https://github.com/jin010511/Draftroom/blob/main/docs/junie/JUNIE-SESSION-2026-12-15.md> |
| Screenshots | `screenshots/draft.png`, `draft-in-progress.png`, `scout.png`, `scout-grid.png`, `macro.png`, `insights.png`, `phone.png` |

Devpost shows a reCAPTCHA on "Create project"/submit — that is the entrant's to tap. After submitting,
keep the receipt screen (submission number) and send it back.

## 4. Decide on the optional bonus

The "Best AI-Powered Workflow Story" ($1,000) accepts a written case study. The file
`docs/junie/JUNIE-SESSION-2026-12-15.md` is ready to submit as a repo link. If a 40-second clip of the
Junie session is wanted instead, that needs a computer with the Junie CLI signed in — say so and the
clip will be recorded next time one is available.

## 5. Not required, but it is what would close the last points

- Editorial ratings for the LCS champions the catalogue does not cover (imported picks currently count as
  a neutral profile). Roughly two days; after the deadline is fine.
- One real coach trying it against a real opponent and reporting a wrong number. That feedback is worth
  more than any further feature.

## About the data (read before writing the description)

The committed dataset is synthetic, and the banners say so. The GRID conversion is real but the data is
**not in the repository** — the licence forbids redistribution, and `.gitignore` blocks it. Do not paste a
converted dataset, a screenshot of raw feed rows, or a link to one, into the submission or a public post.
