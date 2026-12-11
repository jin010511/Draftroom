# JetBrains tooling

The rules require the project to be built with at least one JetBrains tool (a JetBrains IDE,
JetBrains Air, or the Junie coding agent) and ask for a short explanation of which tool did what.
This file records that, and separates what is prepared in the repository from what the entrant still
has to do on their own machine.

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

## Which tool did what — the plan, and what is true today

| Work | JetBrains tool | Status |
| --- | --- | --- |
| Open the project, index the ES modules and JSON | WebStorm (or IntelliJ IDEA Ultimate) | Configured, not yet opened here |
| Keep JavaScript level and module resolution consistent | WebStorm inspections | Configured |
| Serve the site for the demo | Run configuration `static_server` | Configured |
| Draft the scouting rules and the model with an agent | Junie, with `.junie/guidelines.md` | Guidelines written; no Junie session recorded yet |
| Review changes side by side with the code | JetBrains Air | Not used yet |

**Honest statement.** This project was built in a workspace without WebStorm, JetBrains Air or Junie,
so no JetBrains session exists yet. The configuration and the Junie guidelines are ready so that the
tooling story can be produced in about ten minutes before submission, which is exactly what the
entrant checklist in `docs/USER-ACTIONS.md` describes. Do not submit a tooling claim that was not
actually done: the rules ask which tools you used, and a reviewer can tell the difference between a
committed `.idea` folder and a screen recording of a real session.

## The ten-minute evidence session

1. Register on Devpost and claim the JetBrains trial codes from the registration email (one All
   Products Pack, one AI Ultimate; 5 business days, while supplies last; student licences are not
   valid).
2. Install WebStorm, activate the All Products Pack code, and open this folder. Wait for indexing.
3. Run `static_server` from the run configuration and open <http://127.0.0.1:8080/>.
4. Open `.junie/guidelines.md` in the editor, then ask Junie for one real change, for example:
   *"Add a `SUP` champion to the pool that is missing from the catalogue and update the tests if the
   count assertion breaks; explain the change before editing."*
5. Accept or reject the change; keep the diff view visible.
6. Record 20–40 seconds of screen: the project tree, the run configuration starting the server, a
   Junie prompt and its diff. This clip can be the bonus "Best AI-Powered Workflow Story" entry.
7. Screenshot the WebStorm window with the project open for the submission gallery, and note in the
   submission text which tool did which task.

## What not to say

- Do not claim Junie wrote the draft engine, the model or the dataset unless it did.
- Do not claim the `.idea` folder alone means the project was developed in WebStorm.
- Do not use GRID branding or data unless the GRID feed was actually used.
