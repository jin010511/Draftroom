# Using a real dataset (GRID or your own export)

Draftroom ships with a synthetic dataset. This page describes how to put a real one in its place,
what the tool needs, and what is **not** verified in this repository.

## What is verified, and what is not

- The schema below is the one the app reads; `tools/validate_dataset.mjs` checks it, and
  `data/sample_matches.json` passes.
- This workspace had **no GRID account and no GRID export**, so no GRID file was parsed and no
  mapping was tested against GRID's real column names. The mapping is described, not proven.

If you get access to the GRID official esports data feed (the hackathon offers a subscription to
winners and a starter repository), keep that statement honest in the submission: say which feed,
which patch and which sample you used.

## The shape the app needs

```json
{
  "meta": {
    "dataset": "synthetic",           // or omit and add "source" for real data
    "source": "GRID …",                // required when the data is real
    "generator": "…",
    "seed": 0,
    "patch": "26.2",
    "note": "…",
    "champions": 46,
    "roles": ["TOP", "JNG", "MID", "BOT", "SUP"]
  },
  "ourTeam": { "id": "C9", "name": "…", "players": [{ "id": "…", "name": "…", "role": "TOP" }] },
  "teams": [{ "id": "MER", "name": "…", "region": "LCK", "players": [ … five players … ] }],
  "series": [
    {
      "id": "MER-S1",
      "teamId": "MER",
      "opponentId": "C9",
      "date": "2026-10-04",
      "patch": "26.1",
      "format": "Bo3",
      "games": [
        {
          "id": "MER-S1-G1",
          "gameNumber": 1,
          "patch": "26.1",
          "side": "blue",                 // the side the scouted team played
          "picks": [
            { "role": "TOP", "champion": "ksante", "player": "hanul", "playerName": "Hanul" }
          ],
          "bans": [{ "champion": "orianna", "order": 1 }],
          "objectives": {
            "firstBlood": "05:12",
            "firstTower": "11:40",
            "firstDragon": { "time": "05:58", "type": "infernal" },
            "dragons": ["05:58", "11:20", "17:40"],
            "heralds": ["09:48"],
            "barons": ["24:10"],
            "firstMove": "dragon"          // dragon | herald | tower
          },
          "junglePath": [
            { "order": 1, "camp": "blue-buff", "time": "01:45" }
          ],
          "wards": [{ "spot": "river-bot", "minute": 6 }],
          "result": "win",
          "duration": "31:20"
        }
      ]
    }
  ]
}
```

Rules the validator enforces:

- five picks and five bans per game, each champion once in the game;
- each pick has a role from `TOP, JNG, MID, BOT, SUP`, and the team has exactly one player per role;
- the player exists on that team's roster;
- no champion is picked twice inside one series (Fearless);
- timings are `MM:SS`, `side` is `blue`/`red`, `result` is `win`/`loss`.

## Mapping a GRID export

GRID's official feed is event-level: a game has a series id, teams with sides, pick/ban events and
telemetry events (kills, objectives, positions, ability casts). A converter needs four joins:

| Draftroom field | GRID source, in practice |
| --- | --- |
| `series.id`, `games[].gameNumber` | the series and game identifiers in the series/matches table |
| `side` | the scouting team's side in that game |
| `picks[].champion`, `role`, `player` | the pick events, joined to the series' player list and to the team's role assignment for that game |
| `bans[]` | the ban events, in draft order |
| `objectives.firstBlood`, `firstTower`, `firstDragon`, `heralds`, `barons` | the first event of each type; GRID gives objective kills and tower kills with timestamps |
| `objectives.firstMove` | whichever of dragon, herald or first tower happened first |
| `junglePath` | the jungler's first four camp clears from monster-kill events (GRID exposes monster types and timestamps) |
| `wards` | ward placement events in the first 20 minutes, snapped to the camp regions in `src/map.js` |

Two known gaps, which the tool already displays as sample-quality limits:

- GRID gives the caster's position and time, not the ability's landing point. Ability heatmaps are
  therefore not part of this version.
- Patch and roster changes across a season need a filter, or a series from two patches will look like
  one tendency.

## Steps

1. Convert the feed into the JSON above (a small script in your own toolchain is fine; keep it out of
   the published bundle if it needs credentials).
2. `node tools/validate_dataset.mjs my-export.json` — fix every reported problem.
3. Replace `data/sample_matches.json` (keep a copy) and set `meta.source`, `meta.patch` and
   `meta.games`.
4. Update the page's dataset banner and the README, because they currently say "synthetic". A judge
   must never be told generated data is real, or the other way round.
5. Re-run `node --test "tests/*.test.mjs"` — the dataset tests read the file and will check the new
   one against the same rules (the seed assertion in `tests/scout.test.mjs` is sample-specific; change
   it with the dataset).
6. Refresh the screenshots and record the video with the real data.
