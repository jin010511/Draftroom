# JetBrains tooling

The rules require the project to be built with at least one JetBrains tool (JetBrains IDE, JetBrains
Air, or the Junie coding agent) and a short statement of which tool did what. This file records the
configuration that is in the repository, what has actually been run, and what an honest tooling
statement can say today.

## Prepared in this repository

| File | What it is for |
| --- | --- |
| `.idea/modules.xml` | Declares the single web module, so the folder opens as a project. |
| `.idea/draftroom.iml` | The module: `WEB_MODULE`, so WebStorm indexes the ES modules and the JSON. |
| `.idea/misc.xml` | JavaScript language level (ES2022) and no framework, so the editor does not look for a bundler. |
| `.idea/jsLibraryMappings.xml` | Maps the project's ES modules to the standard library only. |
| `.idea/runConfigurations/static_server.xml` | A run configuration that serves the folder on port 8080 with `python3 -m http.server`. |
| `.idea/.gitignore` | Keeps the workspace file out of git. |
| `.junie/guidelines.md` | The project rules Junie reads: architecture, what not to touch, and the commands to run before proposing a change. |

The hackathon's submission guidance explicitly encourages committing `.idea` and `.junie` folders as
supporting evidence, which is why they are in the repository rather than ignored.

## What has actually been run — 2026-12-12

| Work | Tool | Status |
| --- | --- | --- |
| Browsing the code, editing `styles.css`, running the suites | shell / no JetBrains tool | Done — **not** a JetBrains claim |
| Junie CLI installed and executed on the project folder | **Junie CLI 26.12.1 (4289.3)**, Linux amd64, official release zip (`sha256 018b8d40…c9a6b`) | Installed; `--version`, `--help` and the onboarding screens ran. A non-interactive run stopped at `Cannot find authorization.` — **no agent task and no diff yet** |
| JetBrains Air in a browser (`air.jetbrains.cloud`) | JetBrains Air (web) | Account sign-in succeeded (JetBrains account `@jin010511`, e-mail confirmation code), then `air.jetbrains.cloud/org-forbidden`: the account has no Air organization seat. **No Air session yet** |
| WebStorm / IntelliJ IDEA locally | — | Not possible: the entrant has no computer (iPhone only) |

The entrant's JetBrains account is the student account (`Educational Pack`, valid to 2027-12-11). The
hackathon's *trial codes* bring one All Products Pack licence and one AI Ultimate code; the AI Ultimate
code cannot be activated on a student licence alone, and the All Products Pack code has not been
redeemed yet.

**Honest statement for the submission (use this until the evidence exists).**

> Draftroom is configured as a WebStorm project: `.idea/` declares the web module and the JavaScript
> level, and the `static_server` run configuration serves the site. Junie reads `.junie/guidelines.md`.
> The code itself was produced in a workspace without a JetBrains IDE, so the tooling work is being
> captured now (Junie CLI on the project folder) and this paragraph will be replaced with what that
> session actually did.

Do not submit a tooling claim that was not performed. A reviewer can tell a committed `.idea` folder
from a screen recording of a real session, and the rules ask which tool did which task.

## How to produce the evidence — three routes, in order of cost

### Route A — Junie CLI on any machine with a browser (works with no IDE install)

1. `curl -fsSL https://junie.jetbrains.com/install.sh | bash` (Linux/macOS) or
   `npm install -g @jetbrains/junie` — needs `unzip` on Linux.
2. `cd <this folder>` and run `junie`. Choose **Continue with JetBrains AI (individual, free tier
   included)**. The browser sign-in has to happen on the *same* machine as the CLI, because the login
   callback returns to `localhost`.
3. Ask one real change, for example: *"Add a `SUP` champion that is missing from the catalogue and fix
   the count assertion in the tests; explain the change before editing."*
4. Accept or reject the diff and keep the session. `/remote` mirrors the session in a browser tab if a
   second screen helps.

### Route B — Air in the browser

`air.jetbrains.cloud` → sign in → open `jin010511/Draftroom` in a cloud environment → run Junie there.
This is the only route that works from a phone, and it needs Air web access for the account (currently
`org-forbidden`; JetBrains is rolling web access out).

### Route C — redeem the hackathon codes, then WebStorm on someone else's computer

Redeem the All Products Pack code from the registration e-mail on the JetBrains account, then redeem the
AI Ultimate code (it needs a non-student licence to activate), install WebStorm, open this folder, run
`static_server`, and record the Junie session.

## What the evidence should contain

- A screenshot of the tool with this project open (project tree + the page served by `static_server`).
- The Junie prompt, its plan, and the diff, either as a screen clip (20–40 s, also usable for the bonus
  "Best AI-Powered Workflow Story") or as a saved session log under `.junie/`.
- One or two sentences in the submission text naming the tool and the task it did.

## What not to say

- Do not claim Junie wrote the draft engine, the model or the dataset.
- Do not claim the `.idea` folder alone means the project was developed in WebStorm.
- Do not use GRID branding or data unless the GRID feed was actually used.
