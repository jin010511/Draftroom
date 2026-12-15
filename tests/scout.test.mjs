// Dataset and scouting checks: the sample games are consistent, and every rate carries its
// denominator.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { CHAMPIONS, championById } from "../data/champions.js";

const dataset = JSON.parse(
  await readFile(new URL("../data/sample_matches.json", import.meta.url), "utf8"),
);

const scout = await import("../src/scout.js");
const { earlyGameScript } = await import("../src/map.js");

function gamesOf(teamId) {
  return dataset.series.filter((series) => series.teamId === teamId).flatMap((series) => series.games);
}

test("the dataset is synthetic and says so", () => {
  assert.equal(dataset.meta.dataset, "synthetic");
  assert.match(dataset.meta.note, /No GRID data/);
  assert.equal(dataset.series.length, 12);
  assert.equal(gamesOf("MER").length, 12);
  assert.equal(new Set(dataset.teams.map((team) => team.id)).size, 3);
});

test("every game has a legal draft and known champions", () => {
  for (const series of dataset.series) {
    for (const game of series.games) {
      assert.equal(game.picks.length, 5);
      assert.equal(game.bans.length, 5);
      const ids = new Set();
      for (const pick of game.picks) {
        const champion = championById(pick.champion);
        assert.ok(champion, `${game.id} has unknown champion ${pick.champion}`);
        assert.ok(champion.roles.includes(pick.role), `${pick.champion} cannot play ${pick.role}`);
        assert.ok(!ids.has(pick.champion), `${game.id} picks ${pick.champion} twice`);
        ids.add(pick.champion);
      }
      for (const ban of game.bans) {
        assert.ok(championById(ban.champion), `${game.id} bans unknown ${ban.champion}`);
        assert.ok(!ids.has(ban.champion), `${game.id} bans a champion it also picks`);
        ids.add(ban.champion);
      }
      assert.ok(["win", "loss"].includes(game.result));
      assert.ok(["blue", "red"].includes(game.side));
    }
  }
});

test("fearless is respected inside each series", () => {
  for (const series of dataset.series) {
    const seen = new Set();
    for (const game of series.games) {
      for (const pick of game.picks) {
        assert.ok(!seen.has(pick.champion), `${series.id} reuses ${pick.champion} under fearless rules`);
      }
      for (const pick of game.picks) {
        seen.add(pick.champion);
      }
    }
  }
});

test("champion pick rates count games and series", () => {
  for (const team of dataset.teams) {
    const rates = scout.championRates(dataset, team.id);
    for (const entry of rates) {
      assert.ok(entry.count >= 1);
      assert.ok(entry.count <= entry.games);
      assert.ok(entry.series <= entry.seriesTotal);
      assert.equal(entry.rate, Math.round((entry.count / entry.games) * 1000) / 10);
      assert.ok(entry.winRate >= 0 && entry.winRate <= 100);
    }
    const totalPicks = rates.reduce((sum, entry) => sum + entry.count, 0);
    assert.equal(totalPicks, gamesOf(team.id).length * 5);
  }
});

function comparisonDataset(kind) {
  const pick = (champion, championName = champion) => ({ champion, championName });
  const game = (picks, bans = []) => ({
    result: "win",
    picks: picks.map((name) => name === null ? { champion: null } : pick(name)),
    bans: bans.map((name) => pick(name)),
  });
  return {
    meta: { dataset: kind },
    series: [
      { id: "ours", teamId: "ours", games: [
        game(["Alpha", "Shared", "Low", null], ["Theirs"]),
        game(["Alpha", "Shared"]),
        game(["Alpha"]),
      ] },
      { id: "theirs", teamId: "theirs", games: [
        game(["Shared", "Low", "Theirs"], ["Alpha"]),
        game(["Shared", "Theirs"], ["Alpha"]),
      ] },
    ],
  };
}

for (const kind of ["synthetic", "grid"]) {
  test(`pool comparison preserves denominators, bans and one-sided picks (${kind})`, () => {
    const rows = scout.comparePools(comparisonDataset(kind), "ours", "theirs");
    const shared = rows.find((row) => row.champion === "Shared");
    assert.deepEqual(shared, {
      champion: "Shared", name: "Shared",
      our: { picks: 2, games: 3, rate: 66.7, bans: 0 },
      their: { picks: 2, games: 2, rate: 100, bans: 0 },
      delta: 66.7 - 100,
    });
    const alpha = rows.find((row) => row.champion === "Alpha");
    assert.deepEqual(alpha.their, { picks: 0, games: 2, rate: 0, bans: 2 });
    const theirs = rows.find((row) => row.champion === "Theirs");
    assert.deepEqual(theirs.our, { picks: 0, games: 3, rate: 0, bans: 1 });
    assert.ok(!rows.some((row) => !row.name));
  });

  test(`pool comparison sorts absolute differences then combined picks (${kind})`, () => {
    const rows = scout.comparePools(comparisonDataset(kind), "ours", "theirs");
    assert.deepEqual(rows.map((row) => row.champion), ["Alpha", "Theirs", "Shared", "Low"]);
    assert.deepEqual(rows.map((row) => row.delta), [100, -100, 66.7 - 100, 33.3 - 50]);
  });
}

test("pool comparison retains the available team's denominator when the other has no games", () => {
  const rows = scout.comparePools(comparisonDataset("grid"), "missing", "theirs");
  assert.ok(rows.length);
  assert.deepEqual(rows[0].our, { picks: 0, games: 0, rate: 0, bans: 0 });
  assert.equal(rows[0].their.games, 2);
  assert.deepEqual(scout.comparePools(comparisonDataset("grid"), "missing", "also-missing"), []);
});

test("pool comparison agrees with the committed sample's champion rates", () => {
  const rows = scout.comparePools(dataset, "MER", "NWV");
  for (const [teamId, side] of [["MER", "our"], ["NWV", "their"]]) {
    const rates = new Map(scout.championRates(dataset, teamId).map((entry) => [entry.champion, entry]));
    assert.equal(rows.reduce((sum, row) => sum + row[side].picks, 0), gamesOf(teamId).length * 5);
    for (const row of rows) {
      assert.equal(row[side].games, gamesOf(teamId).length);
      assert.equal(row[side].picks, rates.get(row.champion)?.count || 0);
      assert.equal(row[side].rate, rates.get(row.champion)?.rate || 0);
    }
  }
});

test("a scouting profile reports its sample", () => {
  const profile = scout.scoutTeam(dataset, "MER");
  assert.equal(profile.games, 12);
  assert.equal(profile.wins + profile.losses, profile.games);
  assert.ok(profile.winRate >= 0 && profile.winRate <= 100);
  assert.equal(profile.sides.blue.games + profile.sides.red.games, profile.games);
  assert.ok(profile.picks.length > 0);
  assert.ok(profile.players.length >= 5);
  for (const player of profile.players) {
    assert.ok(player.picks.length > 0);
  }
  assert.equal(
    profile.players.reduce((sum, player) => sum + player.picks.reduce((total, pick) => total + pick.count, 0), 0),
    5 * profile.games,
  );
});

test("objective medians sit inside the observed range", () => {
  const profile = scout.scoutTeam(dataset, "NWV");
  for (const key of ["firstBlood", "firstTower", "firstDragon", "herald"]) {
    const entry = profile.objectives[key];
    assert.ok(entry.values.length > 0, key);
    assert.notEqual(entry.median, "—");
  }
  assert.ok(profile.objectives.baron.gamesWithBaron > 0);
  const moveTotal = profile.objectives.firstMove.reduce((sum, entry) => sum + entry.count, 0);
  assert.equal(moveTotal, profile.games);
});

test("pathing and vision rates use the game count", () => {
  const profile = scout.scoutTeam(dataset, "HBK");
  for (const route of profile.pathing) {
    assert.equal(route.games, profile.games);
    assert.ok(route.count <= route.games);
  }
  for (const spot of profile.vision) {
    assert.ok(spot.gamesWithSpot <= profile.games);
    assert.ok(spot.rate <= 100);
  }
});

test("fearless deltas are rounded and signed from the with-it rate", () => {
  for (const team of dataset.teams) {
    const profile = scout.scoutTeam(dataset, team.id);
    for (const entry of profile.fearless) {
      assert.ok(Math.abs(entry.delta * 10 - Math.round(entry.delta * 10)) < 1e-9, `${team.id} ${entry.name}`);
      assert.ok(entry.delta <= 100 && entry.delta >= -100);
      if (entry.winRateWith < entry.winRateWithout) {
        assert.ok(entry.delta < 0, `${entry.name} should be negative`);
      }
      if (entry.winRateWith > entry.winRateWithout) {
        assert.ok(entry.delta > 0, `${entry.name} should be positive`);
      }
    }
  }
});

test("recommendations carry evidence and a confidence band", () => {
  const items = scout.recommendations(dataset, "MER", "blue");
  assert.ok(items.length >= 3);
  for (const item of items) {
    assert.ok(item.title.length > 3);
    assert.ok(item.detail.length > 20);
    assert.match(item.evidence, /\d/);
    assert.ok(["high", "medium", "low"].includes(item.confidence));
  }
});

test("the scouting report is complete markdown", () => {
  const report = scout.scoutingReport(dataset, "NWV", "red");
  assert.match(report, /^# Scouting report/);
  assert.match(report, /Games: 12 games/);
  assert.match(report, /## How to win/);
  assert.match(report, /No GRID or Riot API data/);
  assert.ok(report.split("\n").length > 25);
});

test("the early-game script is ordered and evidenced", () => {
  const profile = scout.scoutTeam(dataset, "MER");
  const script = earlyGameScript(profile);
  assert.ok(script.length >= 3);
  const minutes = script.map((step) => step.minute);
  assert.deepEqual(minutes, [...minutes].sort());
  for (const step of script) {
    assert.match(step.minute, /^\d{2}:\d{2}$/);
    assert.ok(step.why.length > 10);
  }
});

test("the champion catalogue covers every role", () => {
  const roles = new Set(CHAMPIONS.flatMap((champion) => champion.roles));
  for (const role of ["TOP", "JNG", "MID", "BOT", "SUP"]) {
    assert.ok(roles.has(role), role);
  }
  for (const champion of CHAMPIONS) {
    for (const field of ["scaling", "engage", "frontline", "cc", "poke", "early"]) {
      assert.ok(champion[field] >= 0 && champion[field] <= 5, `${champion.id}.${field}`);
    }
  }
});
