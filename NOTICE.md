# Notices

The MIT licence in `LICENSE` covers this project's own code. This file carries the third-party notices
that must not sit inside a standard licence text, so that GitHub (and any licence scanner) reads
`LICENSE` as plain MIT.

## League of Legends and Riot Games

League of Legends and Riot Games are trademarks or registered trademarks of Riot Games, Inc. Draftroom
is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone
officially involved in producing or managing League of Legends.

Champion names are used only to identify champions inside an analysis tool. This repository contains no
Riot artwork, logos, audio or other assets. Team and player names in the synthetic sample dataset are
fictional.

## Hackathon data from GRID

The hackathon's official esports data is published by GRID and licensed **only for building a project
for Cloud9 x JetBrains: Sky's The Limit Hackathon 2026, during the hackathon**. It is proprietary: no
redistribution and no commercial use.

Consequences for this repository:

- No GRID data file, decompressed copy, extract or database is committed. `.gitignore` blocks
  `*.zst`, `*.jsonl`, `*.parquet`, `*.duckdb`, `*.sqlite` and the starter folder, and
  `tools/grid_import.mjs` writes its output outside the project.
- What is committed is code that reads a feed the entrant is licensed to use, plus this project's own
  aggregate results and screenshots.
- The converted dataset used in the demo video (`74 LCS 2026 series, 210 games`) stays on the
  entrant's machine; the video shows its output, not the data itself.

## Fonts and generated media

- The demo video's narration and music bed were generated for this video with AI tools; no third-party
  performance or track is used. See `video/YOUTUBE.md`.
- The page uses no web font: it renders with the system font stack.

## JetBrains and Cloud9

JetBrains, Junie, IntelliJ IDEA, WebStorm and JetBrains AI are trademarks of JetBrains s.r.o. Cloud9 is
a trademark of Cloud9 Esports, Inc. This project uses their tools and names to describe what it is and
is not sponsored or endorsed by either company beyond the hackathon itself.
