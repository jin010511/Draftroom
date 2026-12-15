// The GRID converter is tested on a hand-written feed that keeps the parts of the GRID envelope
// the converter reads: seriesState, draftActions, objective events and the game clock.
import assert from "node:assert/strict";
import test from "node:test";

import { comparePools } from "../src/scout.js";
import { buildDataset, isoDurationToSeconds, parseFeed, toDatasetSeries } from "../tools/grid_import.mjs";

const BLUE = { id: "100", name: "Blue Five" };
const RED = { id: "200", name: "Red Five" };

function seriesState({ finished = false } = {}) {
  return {
    id: "9001",
    format: "best-of-3",
    startedAt: "2026-03-01T18:00:00.000Z",
    teams: [BLUE, RED],
    games: [
      {
        id: "g1",
        started: true,
        finished,
        startedAt: "2026-03-01T18:05:00.000Z",
        titleVersion: { name: "16.4" },
        duration: "PT28M30S",
        teams: [
          { id: BLUE.id, side: "blue", won: true },
          { id: RED.id, side: "red", won: false },
        ],
        draftActions: [
          { type: "ban", drafter: { id: RED.id }, draftable: { name: "Bard" } },
          { type: "ban", drafter: { id: BLUE.id }, draftable: { name: "Orianna" } },
          ...["Ahri", "Jinx", "Rell", "Vi", "K'Sante", "Nautilus", "Sejuani", "Gnar", "Azir", "Corki"].map((name, index) => ({
            type: "pick",
            drafter: { id: index % 2 ? RED.id : BLUE.id },
            draftable: { name },
          })),
        ],
      },
    ],
  };
}

function envelope(occurredAt, events, state = seriesState()) {
  return JSON.stringify({
    id: `env-${occurredAt}`,
    seriesId: "9001",
    occurredAt,
    events: events.map((event) => ({ seriesState: state, ...event })),
  });
}

function feedLines() {
  return [
    envelope("2026-03-01T18:05:00.000Z", [
      { type: "series-started-game", actor: { type: "series", state: seriesState() } },
      { type: "game-set-gameClock", actor: { type: "game", state: { id: "g1", clock: { currentSeconds: 0 } } } },
    ]),
    envelope("2026-03-01T18:13:30.000Z", [{ type: "player-killed-player", actor: { type: "player", state: { teamId: BLUE.id, game: { firstKill: true } } } }]),
    // One dragon is reported twice by GRID: as slayDragon and as slayMountainDrake.
    envelope("2026-03-01T18:19:30.000Z", [{ type: "player-completed-slayDragon", actor: { type: "player", state: { teamId: BLUE.id, clock: { currentSeconds: 870 } } } }]),
    envelope("2026-03-01T18:19:31.000Z", [{ type: "player-completed-slayMountainDrake", actor: { type: "player", state: { teamId: BLUE.id, clock: { currentSeconds: 871 } } } }]),
    envelope("2026-03-01T18:25:00.000Z", [{ type: "player-destroyed-tower", actor: { type: "player", state: { teamId: BLUE.id, clock: { currentSeconds: 1200 } } }, target: { id: "red-turret-top-1" } }]),
    envelope("2026-03-01T18:33:30.000Z", [{ type: "team-won-game", actor: { type: "team", id: BLUE.id, state: { id: BLUE.id } } }], seriesState({ finished: true })),
  ];
}

async function* fromArray(lines) {
  for (const line of lines) yield line;
}

test("iso durations become seconds", () => {
  assert.equal(isoDurationToSeconds("PT28M30S"), 1710);
  assert.equal(isoDurationToSeconds("PT37M26.014S"), 2246);
  assert.equal(isoDurationToSeconds(null), null);
});

test("the feed gives games, draft order, objectives and the winner", async () => {
  const parsed = await parseFeed(fromArray(feedLines()));
  assert.equal(parsed.id, "9001");
  assert.equal(parsed.format, "best-of-3");
  assert.equal(parsed.teams.length, 2);
  assert.equal(parsed.games.length, 1);
  const game = parsed.games[0];
  assert.equal(game.patch, "16.4");
  assert.equal(game.durationSeconds, 1710);
  assert.equal(game.winnerTeamId, BLUE.id);
  assert.equal(game.actions.filter((action) => action.type === "ban").length, 2);
  assert.equal(game.actions.filter((action) => action.type === "pick").length, 10);
  const dragons = game.objectives.filter((entry) => entry.kind === "dragon");
  assert.equal(dragons.length, 2, "the raw feed reports one dragon twice");
  const firstBlood = game.objectives.find((entry) => entry.kind === "firstBlood");
  assert.equal(firstBlood.seconds, 510);
});

test("each side gets its own series record with its own picks", async () => {
  const parsed = await parseFeed(fromArray(feedLines()));
  const records = toDatasetSeries(parsed);
  assert.equal(records.length, 2);
  const blue = records.find((record) => record.teamId === BLUE.id);
  const red = records.find((record) => record.teamId === RED.id);
  assert.equal(blue.games[0].side, "blue");
  assert.equal(red.games[0].side, "red");
  assert.equal(blue.games[0].picks.length, 5);
  assert.equal(red.games[0].picks.length, 5);
  assert.equal(blue.games[0].result, "win");
  assert.equal(red.games[0].result, "loss");
  assert.equal(blue.games[0].duration, "28:30");
  assert.deepEqual(
    blue.games[0].objectives.dragons,
    ["14:30"],
    "the duplicate dragon is removed and the rest of the list stays ordered",
  );
  assert.equal(blue.games[0].objectives.firstDragon.type, "mountain");
  assert.equal(blue.games[0].picks[0].champion, "ahri", "champion ids are slugs of the real names");
  assert.equal(blue.games[0].picks[0].championName, "Ahri");
  assert.equal(red.games[0].bans[0].championName, "Bard");
});

test("rosters attach the player who played each champion", async () => {
  const parsed = await parseFeed(fromArray(feedLines()));
  const rosters = new Map([
    [`9001:g1:${BLUE.id}:Ahri`, { playerId: "1", playerName: "MidGuy" }],
  ]);
  const records = toDatasetSeries(parsed, rosters);
  const blue = records.find((record) => record.teamId === BLUE.id);
  const ahri = blue.games[0].picks.find((pick) => pick.champion === "ahri");
  assert.equal(ahri.playerName, "MidGuy");
  const rell = blue.games[0].picks.find((pick) => pick.champion === "rell");
  assert.equal(rell.playerName, null, "a pick with no roster row keeps a null player");
});

test("the dataset counts series and games once, not once per side", async () => {
  const parsed = await parseFeed(fromArray(feedLines()));
  const dataset = buildDataset({ parsedSeries: [parsed], ourTeamName: "Blue Five", label: "test feed" });
  assert.equal(dataset.meta.dataset, "grid");
  assert.equal(dataset.meta.series, 1);
  assert.equal(dataset.meta.games, 1);
  assert.equal(dataset.ourTeam.id, BLUE.id);
  assert.deepEqual(dataset.teams.map((team) => team.id), [RED.id]);
  assert.match(dataset.meta.note, /not redistributed/);
  const pools = comparePools(dataset, BLUE.id, RED.id);
  assert.equal(pools.length, 10);
  assert.deepEqual(pools.find((row) => row.name === "Ahri"), {
    champion: "ahri", name: "Ahri",
    our: { picks: 1, games: 1, rate: 100, bans: 0 },
    their: { picks: 0, games: 1, rate: 0, bans: 0 },
    delta: 100,
  });
  assert.equal(pools.find((row) => row.name === "Jinx").their.picks, 1);
});

test("a feed with no played games yields nothing to import", async () => {
  const parsed = await parseFeed(fromArray([envelope("2026-03-01T17:00:00.000Z", [{ type: "grid-started-feed" }], { id: "9001", teams: [BLUE, RED], games: [] })]));
  assert.equal(parsed.games.length, 0);
  assert.equal(toDatasetSeries(parsed).length, 0);
});
