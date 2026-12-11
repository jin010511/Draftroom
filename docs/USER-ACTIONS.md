# What the entrant still has to do

Everything in this repository was built and verified in this workspace, with one exception: the
JetBrains tool session. The rules require at least one JetBrains tool, and only you can claim the
trial code and run it. These steps are ordered by the deadline (2027-01-13 04:00 KST).

## 1. Claim the JetBrains codes (do this first)

- Register for the hackathon on Devpost (`https://cloud9.devpost.com/`) — the "Join Hackathon"
  button.
- The registration email with **one All Products Pack code and one AI Ultimate code** arrives within
  **5 business days** (while supplies last). Student licences are **not** valid for this.
- Activate the All Products Pack code in your JetBrains account, then sign in to WebStorm.

## 2. Run the project in WebStorm (about 10 minutes)

1. Install WebStorm (or IntelliJ IDEA Ultimate) and sign in.
2. Open this folder as a project. Wait for indexing; `.idea/` already declares the module.
3. Run the `static_server` configuration (or `python3 -m http.server 8080`) and open
   <http://127.0.0.1:8080/>.
4. Ask Junie one real change using `.junie/guidelines.md` as the project rules. Review its diff in
   the editor. Keep the session.
5. Capture, for the submission:
   - a screenshot of WebStorm with the project tree and this page running,
   - a 20–40 second screen clip of the Junie prompt and diff (this is the optional bonus entry),
   - one or two sentences in the submission text: which tool did what. Do not claim more than you
     did — `docs/TOOLING.md` has a truthful template.

## 3. Publish a demo link

The rules ask for a working demo link for a website entry.

- Easiest: **GitHub Pages** — create a public repository, push this folder (MIT licence included),
  enable Pages, and use `https://<user>.github.io/<repo>/`.
- Any static host works (Cloudflare Pages, Netlify, Vercel). No build step, no environment variables.
- Do not commit `node_modules`; there are none.
- Check the deployed page the way a judge will: open it on a phone, click through all five tabs, and
  confirm the dataset loads (`data/sample_matches.json`).

## 4. Record the video (up to 3 minutes)

Follow `docs/DEMO-SCRIPT.md`. Public on YouTube, link in the submission. Show the board, the win
breakdown, the fearless pool across games, the scouting evidence and the macro clock.

## 5. Submit on Devpost

- Category: **Category 2 (LoL) — Macro Scouting & Draft Management System**.
- Code repository URL (public, MIT licence at the root — already there).
- Working demo URL.
- Text description: use the "What it does" block in `SUBMISSION.md`.
- Methodology write-up: `docs/METHODOLOGY.md` (paste it).
- Tooling explanation: the table in `docs/TOOLING.md` — update it with what you actually did.
- Demo video URL.
- Optional bonus: the Junie clip or a short case study.
- Screenshots: `screenshots/draft.png`, `scout.png`, `macro.png`, `insights.png`, `phone.png`.

## 6. About the data (read before writing the description)

The dataset is synthetic and the repository says so on the page, in the README, in the licence and in
the report footer. Keep that statement in the submission. If you have access to a real GRID export,
`docs/GRID-IMPORT.md` describes the mapping; if you import real data, say which patch and which
sample, and refresh the screenshots and the video so they match.
