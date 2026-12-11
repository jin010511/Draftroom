// Validate a Draftroom dataset before using it in place of the sample.
//
//   node tools/validate_dataset.mjs data/sample_matches.json
//   node tools/validate_dataset.mjs my-grid-export.json     # same schema
//
// It checks the shape the page and the analysis rely on, prints a summary, and exits non-zero
// when something is missing. It does not convert GRID's own exports; docs/GRID-IMPORT.md
// describes that mapping.
import { readFile } from "node:fs/promises";
import { championById } from "../data/champions.js";

const ROLES = ["TOP", "JNG", "MID", "BOT", "SUP"];

function fail(errors, message) {
  errors.push(message);
}

function checkGame(game, seriesId, errors) {
  if (!game || typeof game !== "object") {
    fail(errors, `${seriesId}: a game is not an object`);
    return;
  }
  if (!Number.isInteger(game.gameNumber) || game.gameNumber < 1 || game.gameNumber > 5) {
    fail(errors, `${seriesId}: gameNumber must be 1-5`);
  }
  if (!["blue", "red"].includes(game.side)) {
    fail(errors, `${seriesId} G${game.gameNumber}: side must be blue or red`);
  }
  if (!["win", "loss"].includes(game.result)) {
    fail(errors, `${seriesId} G${game.gameNumber}: result must be win or loss, seen ${game.result}`);
  }
  if (!Array.isArray(game.picks) || game.picks.length !== 5) {
    fail(errors, `${seriesId} G${game.gameNumber}: needs five picks`);
  } else {
    const roles = new Set();
    const champions = new Set();
    for (const pick of game.picks) {
      if (!ROLES.includes(pick.role)) fail(errors, `${seriesId} G${game.gameNumber}: bad role ${pick.role}`);
      if (roles.has(pick.role)) fail(errors, `${seriesId} G${game.gameNumber}: role ${pick.role} picked twice`);
      roles.add(pick.role);
      if (!championById(pick.champion)) fail(errors, `${seriesId} G${game.gameNumber}: unknown champion ${pick.champion}`);
      if (champions.has(pick.champion)) fail(errors, `${seriesId} G${game.gameNumber}: ${pick.champion} picked twice`);
      champions.add(pick.champion);
      if (!pick.player) fail(errors, `${seriesId} G${game.gameNumber}: a pick has no player`);
    }
  }
  if (!Array.isArray(game.bans) || game.bans.length !== 5) {
    fail(errors, `${seriesId} G${game.gameNumber}: needs five bans`);
  }
  const objectives = game.objectives || {};
  for (const key of ["firstBlood", "firstTower"]) {
    if (!/^\d{2}:\d{2}$/.test(String(objectives[key] || ""))) {
      fail(errors, `${seriesId} G${game.gameNumber}: objectives.${key} must be MM:SS`);
    }
  }
  if (!/^\d{2}:\d{2}$/.test(String(objectives.firstDragon?.time || ""))) {
    fail(errors, `${seriesId} G${game.gameNumber}: objectives.firstDragon.time must be MM:SS`);
  }
  if (!Array.isArray(game.junglePath) || !game.junglePath.length) {
    fail(errors, `${seriesId} G${game.gameNumber}: junglePath is empty`);
  }
  if (!Array.isArray(game.wards) || !game.wards.length) {
    fail(errors, `${seriesId} G${game.gameNumber}: wards is empty`);
  }
}

const path = process.argv[2];
if (!path) {
  console.error("usage: node tools/validate_dataset.mjs <dataset.json>");
  process.exit(2);
}

const dataset = JSON.parse(await readFile(path, "utf8"));
const errors = [];
if (!dataset.meta || dataset.meta.dataset !== "synthetic") {
  // A real dataset is allowed, but its description must say where it came from.
  if (!dataset.meta?.source) {
    fail(errors, "meta must be {dataset:'synthetic'} or carry meta.source for a real dataset");
  }
}
if (!Array.isArray(dataset.teams) || !dataset.teams.length) fail(errors, "teams is empty");
if (!Array.isArray(dataset.series) || !dataset.series.length) fail(errors, "series is empty");

const teams = new Map();
for (const team of dataset.teams || []) {
  if (!team.id || !team.name) fail(errors, "a team has no id or name");
  const players = new Set();
  for (const player of team.players || []) {
    if (!player.id || !player.name) fail(errors, `${team.id}: a player has no id or name`);
    if (!ROLES.includes(player.role)) fail(errors, `${team.id}: player ${player.id} has role ${player.role}`);
    players.add(player.id);
  }
  if (players.size !== 5) fail(errors, `${team.id}: needs five players, has ${players.size}`);
  teams.set(team.id, { team, players });
}

let games = 0;
for (const series of dataset.series || []) {
  if (!series.id) fail(errors, "a series has no id");
  if (!teams.has(series.teamId)) fail(errors, `${series.id}: unknown team ${series.teamId}`);
  if (!Array.isArray(series.games) || !series.games.length) {
    fail(errors, `${series.id}: has no games`);
    continue;
  }
  const seen = new Set();
  for (const game of series.games) {
    games += 1;
    checkGame(game, series.id, errors);
    for (const pick of game.picks || []) {
      const roster = teams.get(series.teamId)?.players;
      if (roster && pick.player && !roster.has(pick.player)) {
        fail(errors, `${series.id} G${game.gameNumber}: ${pick.player} is not on ${series.teamId}`);
      }
      if (seen.has(pick.champion)) {
        fail(errors, `${series.id}: ${pick.champion} is picked twice in the series (fearless)`);
      }
      seen.add(pick.champion);
    }
  }
}

if (errors.length) {
  console.error(`${errors.length} problem(s) in ${path}:`);
  for (const error of errors.slice(0, 40)) console.error(` - ${error}`);
  process.exit(1);
}
const picks = (dataset.series || []).flatMap((series) => series.games.flatMap((game) => game.picks));
console.log(`OK ${path}: ${dataset.series.length} series, ${games} games, ${picks.length} picks, ${teams.size} teams`);
