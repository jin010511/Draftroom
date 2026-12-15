# Twelve ideas, scored — Cloud9 x JetBrains: Sky's The Limit Hackathon 2026

Written on 2026-12-15 for the record: the rules were re-read from Devpost, twelve ideas were scored
against the five official criteria, and one was kept. The application was already under way from
2026-12-11, so this file records the decision honestly — including the ideas that were dropped after
the first one had been built.

## 1. The rules, as they actually read

| Item | What Devpost says (read 2026-12-15) |
| --- | --- |
| Deadline | 2027-01-12 23:00 PST = **2027-01-13 04:00 KST** |
| Judging | 2027-01-27 → 02-03 PST, winners around **2027-02-08** |
| Registration | 3,467 participants at the time of reading |
| Category 2 | "Macro Scouting & Draft Management System" — eliminate spreadsheet chaos, elevate macro strategy, accelerate pre-match prep. Blueprints offered: an Automated Macro Scouting Tool or a Modular Draft Organizer supporting Fearless Draft. GRID data optional. |
| Required | Working project link, public repository with an open-source licence at the root, demo video ≤3 min on YouTube, methodology write-up, tooling explanation |
| Tooling | Must use **at least one JetBrains tool** (IDE, Air, or Junie). `.idea`/`.junie` folders are encouraged as evidence. Stage one is a pass/fail on "reasonably applies the required JetBrains tools". |
| Judging criteria | Five, **equally weighted**: Technological Implementation, Design, Potential Impact, Quality of the Idea, Presentation |
| Prizes | Best of Category $6,000 + GDC ticket/travel + JetBrains + GRID subscriptions; runner-up $2,000; bonus "Best AI-Powered Workflow Story" $1,000 |
| Language | All materials in English |
| Data | GRID feed is licensed for the hackathon only; **committing it is redistribution** |

## 2. What won last year (the bar to clear)

The 2025 edition drew 2,293 registrations and 180 submissions (JetBrains blog, 2026-04-16). The
category winners that matter here:

- **C9 StratOS** (Category 1, Daniel Torres) — an assistant-coach HQ: summarised match data goes to
  Gemini, which writes a coaching report per map. Verdict: the value is the report, the model is a
  summariser.
- **Spector** (Category 2, David Weatherall) — one-click pick/ban analysis, agent and role stats,
  ability usage, common defender/attacker locations. This is the closest neighbour to Draftroom:
  a scouting report generator across VALORANT and League.
- **Cloud9 Draft Assistant** (Category 3, James Landry) — an AI draft predictor trained on pro play,
  modelling likely picks and bans.
- **Junie's Arcade** (Category 4) — event mini-game.

Two lessons from the winners' list and the 180-project title set: **draft prediction was crowded**
(Auto predictor, Synapse, DraftOracle, DRAFT Support, VetoBrain, Team Intuition Engine, AXIOM), and
the projects that stood out did one thing a coach could hold in their hands — a report, a board, a
game loop — rather than "an AI that talks about the draft".

## 3. The twelve ideas

Each idea was scored 0–100 on the five axes the QUALITY-STANDARD asks for, then projected onto the
official criteria (Tech / Design / Impact / Idea / Presentation, 20 each). "Dup risk" is the chance a
judge has already seen it this year.

| # | Idea (one line) | Feas. | Orig. | Market | Soc. | Tech | Tech/Des/Imp/Idea/Pres (proj.) | Dup risk |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I01 | **Fearless draft board + audited scouting + macro clock** (built: Draftroom) | 95 | 85 | 90 | 70 | 92 | 18/18/17/16/15 = **84** | Medium-low |
| I02 | AI draft predictor (recommend next pick from data) | 80 | 45 | 85 | 55 | 85 | 17/15/16/10/15 = 73 | Very high |
| I03 | Post-series review: "why we lost game 2" from event logs | 75 | 75 | 75 | 50 | 80 | 17/15/16/15/15 = 78 | Medium |
| I04 | Opponent ban-plan generator (simulated series, minimax over pool) | 85 | 80 | 80 | 45 | 85 | 18/15/15/15/15 = 78 | Medium (Synapse-like) |
| I05 | Player comfort model: pool overlap vs champion win rates | 80 | 60 | 80 | 50 | 75 | 15/15/16/12/15 = 73 | High |
| I06 | Macro-vs-macro timeline compare (our game plan vs theirs) | 70 | 85 | 70 | 45 | 80 | 16/16/15/16/15 = 78 | Low |
| I07 | Live draft sync from the tournament client | 35 | 90 | 95 | 50 | 60 | 12/12/17/18/12 = 71 | Low but **not feasible alone** |
| I08 | Patch-aware tier list with evidence from GRID results | 85 | 40 | 75 | 40 | 75 | 15/15/15/10/15 = 70 | Very high |
| I09 | Coach's weekly prep planner (calendar + report queue) | 80 | 55 | 65 | 45 | 70 | 14/16/13/11/15 = 69 | Medium |
| I10 | Ward-map heatmap from GRID positions | 55 | 70 | 80 | 45 | 75 | 16/16/16/14/14 = 76 | Medium; ward data not in LoL feed |
| I11 | Voice assistant for coaches ("who bans Jarvan?") | 60 | 50 | 60 | 40 | 65 | 13/13/13/11/14 = 64 | High (chatbot) |
| I12 | Fan-facing draft quiz game | 90 | 35 | 40 | 60 | 60 | 12/14/8/9/15 = 58 | High (belongs to Cat 3) |

### Axis notes for the top four

- **I01 (built)** — Feasibility 95: static site, no server, phone-first, works offline; the whole
  coaching workflow (draft → scout → macro → report) lives in one state object. Originality 85: the
  Fearless pool is a *state machine over a series*, not a filter — the board knows that a champion
  picked in game 1 cannot come back in game 3, and every number in the scout panel carries its
  denominator. Market 90: LCS/LCK coaches already keep exactly these three spreadsheets. Social 70:
  it also helps amateur and collegiate teams who have no analyst.
- **I02** — the crowd. 2025's winners and titles show at least seven prediction tools; a sixth
  predictor with no training data is a demo of a model, not a product.
- **I03** — strong idea, but the GRID LoL feed carries no vision/position-derived context cheaply
  enough to explain *why* a team lost, and "why we lost" without that is a win-rate table.
- **I07** — the honest killer: live sync needs the tournament client. Not buildable by one person
  with a phone, and the rules require a working demo.

## 4. What was dropped and why

| Dropped | Reason |
| --- | --- |
| I02, I04, I05, I08 | Crowded: 2025's gallery is full of draft predictors and tier lists; judges compare against those directly. |
| I07 | Not feasible for a solo entrant without the live client; would be a mock-up, and the rules require the demo to show the project working. |
| I10 | The LoL GRID feed publishes no ward events, so the heatmap would be invented or VAL-only. |
| I11 | A chat-bot wrapper is explicitly the shape the brief warns against. |
| I12 | Category 3 prize, not Category 2; and "Fun in 5 seconds" was already won by Ascend. |
| I03, I06, I09 | Kept as the roadmap: each is a real extension of I01 and none is needed to win the category. |

## 5. The decision, and what "winning" requires

**I01 — Draftroom** is the entry. It is the only idea that scores high on all five axes at once, it
is genuinely feasible for one person on a phone, and its differentiator against Spector and the draft
predictors is *auditability*: every rate shows its denominator, every model term is named, and the
console says which parts of a feed it does not have.

To win it needs, in the judges' terms:

1. **Technological Implementation** — not "built with AI", but a real JetBrains tool doing real work,
   with the session recorded. (Done on 2026-12-15: the GRID converter and the head-to-head panel were
   built with Junie CLI; see `docs/TOOLING.md` and `docs/junie/`.)
2. **Design** — a coherent console, not a proof of concept: five workspaces, one state, phone layout.
3. **Potential Impact** — the tool must run on the feed a real coach has. It now converts the official
   GRID feed (`tools/grid_import.mjs`), and the licence rules out shipping that data, so the repository
   ships the converter and a reproducible command instead.
4. **Quality of the Idea** — the Fearless series state, the audited denominators, the honest gaps.
5. **Presentation** — a ≤3-minute video that opens with the board doing something a spreadsheet cannot.
