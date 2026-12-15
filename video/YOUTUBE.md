# YouTube upload sheet — Draftroom demo

The cut is `video/draftroom-demo.mp4`: **1:45**, 1280×720, H.264/AAC, English narration and burned-in
English captions (`video/subtitles.srt` is the same text as a sidecar file).

## Title (pick one)

1. `Draftroom — Fearless draft, real GRID scouting and macro prep in one console | Cloud9 x JetBrains 2026`
2. `Draftroom: a Fearless Draft console that runs on the official GRID feed`

## Description

```
Draftroom is a coaching console for League of Legends: a Fearless draft board, an opponent scouting
report where every rate carries its denominator, and a macro clock that turns objective timings into
the first ten minutes. It runs as a static site — no server, no accounts, no build step.

Submitted to Cloud9 x JetBrains: Sky's The Limit Hackathon 2026, Category 2 (LoL): Macro Scouting &
Draft Management System.

What the video shows
0:00 A coach's week is four spreadsheets, and Fearless Draft breaks one of them by game 3
0:12 The draft board: the 20-step order, the Fearless pool, role validation, and a win number whose
     reasons are named (engage, frontline, scaling)
0:36 Loading a dataset converted from the official GRID feed — 74 LCS 2026 series, 210 games — and
     scouting a real opponent: Jarvan IV in 8 of 43 games, with the sample size next to the rate
0:52 The Fearless record: what a ban is worth in percentage points, and a head-to-head pool table
1:03 The macro view: objective medians on a 0–32 minute axis. The GRID feed has no ward or camp data,
     so those panels say so instead of drawing an unsupported map
1:15 What is verified: 44 engine tests, 9 bundle checks, and every converted game's winner matched
     against GRID's own metadata (420 of 420)
1:25 Part of the build was written by Junie, JetBrains' coding agent, in a recorded session

Code, methodology and the converter: https://github.com/jin010511/Draftroom

Honest notes
- The repository ships a synthetic, seeded sample dataset. The GRID data is licensed for the hackathon
  only and is not redistributed; the repo ships tools/grid_import.mjs, which converts a feed you are
  licensed to use into the same dataset shape.
- The win probability is an explainable composition model, not a trained predictor. Weights are
  editorial and shown in the app; the tests check symmetry and monotonicity, not accuracy.
- Lane roles, jungle camp routes and ward placements are not published in the GRID LoL feed, so the
  console leaves them empty and says so.

Licence: MIT. Music: generated for this video (no third-party track). League of Legends and Riot Games
are trademarks of Riot Games, Inc.; this project is not endorsed by Riot Games and contains no Riot
artwork.
```

## Tags

`league of legends, esports, coaching tool, fearless draft, GRID, Cloud9, JetBrains, Junie, scouting,
draft analysis, hackathon`

## Upload checklist

- [ ] Visibility **Public** (the rules require a public YouTube link), video length 1:45.
- [ ] Subtitles: upload `video/subtitles.srt` as English (the same text is burned in, so YouTube's
      auto-captions can stay off).
- [ ] Thumbnail: a frame from 0:36 (the Scout workspace on GRID data) or 0:22 (the board mid-draft).
- [ ] Not made for kids, no paid promotion.
- [ ] Under "Altered content": no synthetic media of real people; the voice is an AI narrator — say
      so if YouTube asks.
- [ ] Copy the watch URL into the Devpost submission's "Demo video" field, and into `SUBMISSION.md`.

## Licence of the media in this folder

- Narration: generated for this video with an AI voice, no third-party performance.
- Music: generated instrumental bed (`video/bgm.mp3`), no third-party track.
- Screen footage: recorded from this project's own build by `tools/demo_capture.py`.
