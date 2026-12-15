# Using the official GRID feed with Draftroom

The hackathon's data repository
([`cloud9esports/stl-hackathon-2026-grid-starter`](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter))
publishes every LoL series as one compressed JSON Lines file. `tools/grid_import.mjs` turns those files
into the dataset shape this console loads, so the Scout, Macro and Insights workspaces run on real
matches instead of the sample.

**The data never goes into this repository.** The GRID licence allows it "only for building your
hackathon project, during the hackathon", and committing it — or any decompressed or extracted copy —
is redistribution. The converter writes its output wherever you point it, and `.gitignore` blocks the
extensions involved.

## What the feed has, and what it does not

| Field | In the feed? | How Draftroom uses it |
| --- | --- | --- |
| Picks and bans, with the drafting team, in order | Yes (`seriesState.games[].draftActions`) | Draft history, pick/ban rates, Fearless effect, game-1 repetition |
| Objective timings (first blood, dragon, herald, voidgrubs, baron, towers) | Yes, from events plus the game clock | Macro clock, first-ten-minutes script |
| Game result, duration, patch | Yes | Win rates, patch labels on the report |
| Player who played each champion | Yes, via `meta/rosters.csv` (`--meta`) | Player pools |
| Lane role | **No** | Shown as "—"; the console does not guess |
| Jungle camp routes | **No** | Macro card says "Camp routes are not published in the GRID feed" |
| Ward placements | **No** | Vision card says the same; the sample dataset shows the panel when the data exists |

That last row matters more than a feature: a scouting tool that invents a jungle route is worse than one
that says it does not have it.

## Convert

```shell
# 1. Get the feed (pick one)
git clone --filter=blob:none --sparse https://github.com/cloud9esports/stl-hackathon-2026-grid-starter.git
cd stl-hackathon-2026-grid-starter && git sparse-checkout set lol meta
#    …or download individual files from the repository's lol/ folder

# 2. Decompress the series you want (Python 3.14+, or `zstd -dc` on Linux/macOS)
python3 - <<'PY'
import zstandard, io, pathlib
for src in pathlib.Path("lol").glob("events_*_grid.jsonl.zst"):
    with zstandard.open(src, "rt", encoding="utf-8") as f, open(src.with_suffix(""), "w", encoding="utf-8") as out:
        for line in f:
            out.write(line)
PY

# 3. Convert them
node tools/grid_import.mjs --in lol --meta meta --our-team "Cloud9 Kia" --label "LCS 2026 (GRID)" \
  --out ~/draftroom-lcs2026.json
```

```text
wrote /home/you/draftroom-lcs2026.json: 74 series, 210 games, 12 teams
```

`--in` also takes a single file, a glob's worth of files, or stdin:

```shell
zstd -dc lol/events_2964593_grid.jsonl.zst | node tools/grid_import.mjs --out /tmp/one.json
```

## Load it

Open the console, click **Load dataset** on the Draft workspace, and pick the JSON the converter wrote.
The banner, the footer and the brand line switch to the dataset's own label, the opponent list becomes
the real teams, and the draft pool grows to every champion the dataset names. Champions the 46-champion
catalogue has no editorial rating for are marked `unrated`; the win panel counts them ("2 picks use a
champion the catalogue does not rate") instead of pretending the model knows them.

## What was verified on 2026-12-15

Converted all 75 LCS 2026 series files in the starter repository (74 parsed; one has no played games),
210 games, 12 teams, then cross-checked the output against GRID's own `meta/games.csv`:

| Check | Result |
| --- | --- |
| Winner of every team-game matches the metadata | **420 / 420**, 0 mismatches |
| Every game has 5 picks and 5 bans per side | 0 exceptions |
| Patch counts per game match the metadata (×2 perspectives) | 16.2: 16→32, 16.17: 45→90, … all match |
| Durations parse (`PT37M26.014S` → `37:26`) | min 22:17, max 50:54 across the set |
| First blood present | 418 of 420 team-games (two games have no first-blood event) |

The checks are reproducible: the same script over the same starter repository produces the same
numbers, because the feed is static.

## Limits, stated plainly

- **One style of feed.** The converter expects GRID's LoL envelope (`seriesState`, `draftActions`,
  player/team events). VAL feeds have different events and are not handled.
- **Pauses.** Objective clocks are reconstructed from wall time between event timestamps, corrected for
  `series-paused-game` / `series-resumed-game` events. Long pauses leave a second or two of drift.
- **Roster table optional.** Without `--meta`/`meta/rosters.csv` the picks have no player names, and the
  Player pools panel says why.
- **No ratings for new champions.** The model treats them as a neutral profile; it does not learn from
  the feed.
- **Aggregates only in git.** If a coach wants to share a converted dataset, that is redistribution of
  GRID data and is not covered by the licence.
