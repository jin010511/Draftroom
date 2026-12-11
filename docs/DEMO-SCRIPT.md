# Demo script — up to three minutes, public on YouTube

The rules ask for a public video of up to three minutes showing the project working and explaining
its features, data representation or gameplay loop. The optional bonus prize accepts a short
"how AI and JetBrains tools accelerated the build" clip as well.

## Before you record

1. Open the folder in WebStorm (the `.idea` project is committed) and start the `static_server` run
   configuration, or run `python3 -m http.server 8080` in a terminal.
2. Open <http://127.0.0.1:8080/> at 1500×950, zoom 100%.
3. Have `data/sample_matches.json` open in a second tab if you want to show that the numbers come
   from a file.
4. Screen-record at 1080p, microphone on, tab audio off.

## Shot list (2:45)

| Time | On screen | Say |
| --- | --- | --- |
| 0:00–0:15 | Draft tab, series controls | "This is Draftroom — a fearless draft and scouting console for League of Legends coaches. Static site, no server, and every number in it comes from a dataset you can open." |
| 0:15–0:40 | Click six bans, then pick K'Sante for blue top | "The draft board follows the pro order: six bans, six picks, four bans, four picks. Picks need a role, and the engine refuses a champion that cannot play it." |
| 0:40–1:05 | The win bar and "Why the number moved" | "The win probability is not a black box. Open the breakdown: lane matchups, engage, frontline, scaling, damage balance — each line is a champion rating you can argue with." |
| 1:05–1:30 | Click **Next game** after finishing G1, point at the fearless count | "Under Fearless, every champion picked in game 1 is gone for the rest of the series. The pool updates, and the board shows how many champions are unavailable." |
| 1:30–2:05 | **Scout** tab | "Now the opponent: Meridian Foxes. Their most repeated pick appears in four of four series — under Fearless that is once per series, so it is their game-1 plan. Every rate shows its denominator, and each recommendation has an evidence line and a confidence band." |
| 2:05–2:25 | **Macro** tab | "First dragon at 05:54 median, first move dragon 66% of the time, jungle opening in 58% of games. The script at the bottom turns those numbers into the first ten minutes." |
| 2:25–2:40 | **Insights** tab, copy the report | "The whole thing exports as Markdown for the team's doc." |
| 2:40–2:50 | WebStorm window | "Built with WebStorm and Junie: the project config and the agent guidelines are in the repo, and the run configuration starts this server." |

## Optional bonus clip (20–40 seconds)

Record the Junie prompt from `docs/TOOLING.md`: a real request, the proposed diff, your accept or
reject, and one sentence on what it saved. Do not claim work the agent did not do.

## After recording

- Upload to YouTube as Public, title "Draftroom — Fearless draft & macro scouting for LoL coaches".
- Put the repo URL and the live demo URL in the description.
- Choose **Category 2 (LoL)** on Devpost, paste the description and methodology, add the screenshots
  from `screenshots/`, and attach the bonus link if you made the clip.
