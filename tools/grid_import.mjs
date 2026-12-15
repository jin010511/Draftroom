// Convert official GRID esports series feeds into a Draftroom dataset.
//
//   zstd -dc lol/events_2964593_grid.jsonl.zst > /tmp/one.jsonl
//   node tools/grid_import.mjs --in /tmp/one.jsonl --out /tmp/dataset.json
//   node tools/grid_import.mjs --in /tmp/*.jsonl --our-team "Cloud9 Kia" --out /tmp/lcs.json
//
// The GRID data is licensed for building a hackathon project only and must not be committed.
// Write the output outside this repository and load it in the app with "Load dataset" on the
// Draft workspace. Nothing here redistributes the feed.
//
// What the feed publishes and this script reads: series teams and format, every game's draft
// order (picks and bans with the drafting team), objective timings, the winner and the
// duration. What it does not publish: lane roles, jungle camp routes and ward placements. Those
// fields are left empty and the app says so instead of inventing them.

import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import process from "node:process";
import readline from "node:readline";

const DRAGON_TYPES = [
  ["Chemtech", "chemtech"],
  ["Cloud", "cloud"],
  ["Hextech", "hextech"],
  ["Infernal", "infernal"],
  ["Mountain", "mountain"],
  ["Ocean", "ocean"],
];

const OBJECTIVE_TYPES = {
  "player-completed-slayDragon": "dragon",
  "player-completed-slayChemtechDrake": "dragon",
  "player-completed-slayCloudDrake": "dragon",
  "player-completed-slayHextechDrake": "dragon",
  "player-completed-slayInfernalDrake": "dragon",
  "player-completed-slayMountainDrake": "dragon",
  "player-completed-slayOceanDrake": "dragon",
  "player-completed-slayRiftHerald": "herald",
  "player-completed-slayVoidGrub": "grub",
  "player-completed-slayBaron": "baron",
  "player-destroyed-tower": "tower",
  "player-completed-destroyTower": "tower",
};

function slug(name) {
  return String(name)
    .normalize("NFKD")
    .replace(/['’.]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "")
    .toLowerCase();
}

function clockText(seconds) {
  if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return null;
  const whole = Math.max(0, Math.round(seconds));
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
}

/** "PT37M26.014S" → 2246 */
export function isoDurationToSeconds(value) {
  if (!value) return null;
  const match = /^PT(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(String(value));
  if (!match) return null;
  return Math.round(Number(match[1] || 0) * 60 + Number(match[2] || 0));
}

function dragonType(text) {
  for (const [needle, id] of DRAGON_TYPES) {
    if (text.includes(needle)) return id;
  }
  return "dragon";
}

/**
 * Read one GRID series feed.
 *
 * @param {AsyncIterable<string>} lines JSON Lines, one envelope per line
 * @returns {Promise<{id:string, format:string|null, startedAt:string|null, event:string|null, teams:object[], games:object[]}>}
 */
export async function parseFeed(lines) {
  let state = null;
  let event = null;
  let gameIndex = -1;
  const objectives = [];
  let anchor = { seconds: 0, at: null };
  let pauseFrom = null;
  let pausedTotal = 0;
  let seriesId = null;

  const elapsed = (occurredAt) => {
    if (!anchor.at) return anchor.seconds || 0;
    let seconds = anchor.seconds + (Date.parse(occurredAt) - Date.parse(anchor.at)) / 1000;
    if (pauseFrom !== null) seconds -= (Date.parse(occurredAt) - pauseFrom) / 1000;
    return Math.max(0, seconds);
  };

  for await (const line of lines) {
    const text = line.trim();
    if (!text) continue;
    let envelope;
    try {
      envelope = JSON.parse(text);
    } catch {
      continue;
    }
    seriesId = seriesId || String(envelope.seriesId || "");
    for (const ev of envelope.events || []) {
      const type = ev.type || "";
      if (ev.seriesState) state = ev.seriesState;
      const actorState = ev.actor?.state || {};

      if (type === "tournament-started-series") {
        event = ev.actor?.state?.name || event;
      }
      if (type === "series-paused-game") {
        pauseFrom = pauseFrom ?? Date.parse(envelope.occurredAt);
      } else if (type === "series-resumed-game") {
        if (pauseFrom !== null) {
          pausedTotal += (Date.parse(envelope.occurredAt) - pauseFrom) / 1000;
          pauseFrom = null;
        }
      }
      if (type === "series-started-game") {
        const games = userGames(state);
        gameIndex = games.length - 1;
        const game = games[gameIndex];
        anchor = { seconds: 0, at: game?.startedAt || envelope.occurredAt };
        pausedTotal = 0;
        pauseFrom = null;
        continue;
      }
      const seconds = actorState.clock?.currentSeconds;
      if (typeof seconds === "number") anchor = { seconds, at: envelope.occurredAt };

      const kind = OBJECTIVE_TYPES[type];
      const teamId = actorState.teamId || (ev.actor?.type === "team" ? ev.actor.id : null);
      if (kind) {
        objectives.push({
          gameIndex,
          kind,
          teamId,
          seconds: elapsed(envelope.occurredAt),
          detail: `${type} ${ev.target?.id || ""}`,
        });
      } else if (type === "player-killed-player") {
        const firstKill = actorState.game?.firstKill || actorState.series?.firstKill;
        if (firstKill) objectives.push({ gameIndex, kind: "firstBlood", teamId, seconds: elapsed(envelope.occurredAt) });
      }
    }
  }

  if (!state) return { id: seriesId, games: [], teams: [] };
  const teams = (state.teams || []).map((team) => ({ id: String(team.id), name: team.name }));
  const games = userGames(state).map((game, index) => {
    const actions = (game.draftActions || []).map((action) => ({
      type: action.type,
      teamId: String(action.drafter?.id || ""),
      name: action.draftable?.name || "",
    }));
    const own = objectives.filter((entry) => entry.gameIndex === index);
    return {
      index,
      gridId: game.id || null,
      patch: game.titleVersion?.name || null,
      startedAt: game.startedAt || null,
      durationSeconds: isoDurationToSeconds(game.duration),
      sides: (game.teams || []).map((team) => ({ id: String(team.id), side: team.side || null, won: Boolean(team.won) })),
      actions,
      objectives: own,
      winnerTeamId: String((game.teams || []).find((team) => team.won)?.id || "") || null,
    };
  });
  return {
    id: seriesId || String(state.id || ""),
    format: state.format || null,
    startedAt: state.startedAt || null,
    event,
    teams,
    games,
  };
}

/**
 * Player names for each pick, from the feed's roster table (`meta/rosters.csv`).
 * GRID publishes who played which champion in each game there, but not the lane role.
 */
export async function loadRosters(path) {
  const map = new Map();
  let header = null;
  const reader = readline.createInterface({ input: createReadStream(path, "utf8"), crlfDelay: Infinity });
  for await (const line of reader) {
    const cells = line.split(",");
    if (!header) {
      header = cells;
      continue;
    }
    const row = Object.fromEntries(header.map((name, index) => [name, cells[index]]));
    if (row.title && row.title !== "lol") continue;
    map.set(`${row.series_id}:${row.game_id}:${row.team_id}:${row.character_name}`, {
      playerId: row.player_id,
      playerName: row.player_name,
    });
  }
  return map;
}

/** GRID keeps the draft and the played games in the same list; only played games have teams or a duration. */
function userGames(state) {
  if (!state?.games) return [];
  return state.games.filter((game) => game.teams || game.duration || game.started);
}

function times(objectives, kind) {
  const sorted = objectives
    .filter((entry) => entry.kind === kind && entry.seconds !== null)
    .map((entry) => ({ text: clockText(entry.seconds), seconds: entry.seconds, teamId: entry.teamId }))
    .sort((a, b) => a.seconds - b.seconds);
  // The feed reports one dragon twice: as slayDragon and as slay<Type>Drake. Keep the first.
  const unique = [];
  for (const entry of sorted) {
    if (unique.some((seen) => Math.abs(seen.seconds - entry.seconds) < 4)) continue;
    unique.push(entry);
  }
  return unique;
}

/** One Draftroom series record per team in the feed, so either side can be scouted. */
export function toDatasetSeries(parsed, rosters = null) {
  const records = [];
  for (const team of parsed.teams) {
    const opponent = parsed.teams.find((entry) => entry.id !== team.id);
    if (!opponent) continue;
    const games = parsed.games.map((game, index) => {
      const own = game.actions.filter((action) => action.teamId === team.id);
      const picks = own.filter((action) => action.type === "pick");
      const bans = own.filter((action) => action.type === "ban");
      if (!picks.length) return null;
      const side = game.sides.find((entry) => entry.id === team.id)?.side || null;
      const firstBlood = times(game.objectives, "firstBlood")[0] || null;
      const firstTower = times(game.objectives, "tower")[0] || null;
      const dragons = times(game.objectives, "dragon");
      const heralds = times(game.objectives, "herald");
      const grubs = times(game.objectives, "grub");
      const barons = times(game.objectives, "baron");
      const dragonTypes = game.objectives
        .filter((entry) => entry.kind === "dragon")
        .map((entry) => dragonType(entry.detail || ""))
        .filter((type) => type !== "dragon");
      const playerOf = (championName) =>
        rosters?.get(`${parsed.id}:${game.gridId}:${team.id}:${championName}`) || { playerId: null, playerName: null };
      return {
        seriesId: `${parsed.id}-${team.id}`,
        gameNumber: index + 1,
        patch: game.patch,
        side,
        picks: picks.map((action) => {
          const player = playerOf(action.name);
          return {
            role: null,
            champion: slug(action.name),
            championName: action.name,
            player: player.playerId,
            playerName: player.playerName,
          };
        }),
        bans: bans.map((action, order) => ({ champion: slug(action.name), championName: action.name, order: order + 1 })),
        objectives: {
          firstBlood: firstBlood?.text || null,
          firstTower: firstTower?.text || null,
          firstDragon: dragons.length ? { time: dragons[0].text, type: dragonTypes[0] || "dragon" } : null,
          dragons: dragons.map((entry) => entry.text),
          heralds: heralds.map((entry) => entry.text),
          grubs: grubs.map((entry) => entry.text),
          barons: barons.map((entry) => entry.text),
          firstMove: null,
        },
        junglePath: [],
        wards: [],
        result: game.winnerTeamId === team.id ? "win" : game.winnerTeamId ? "loss" : null,
        duration: clockText(game.durationSeconds),
        id: `${parsed.id}-${team.id}-G${index + 1}`,
      };
    }).filter(Boolean);
    if (!games.length) continue;
    records.push({
      id: `${parsed.id}-${team.id}`,
      gridSeriesId: parsed.id,
      teamId: team.id,
      opponentId: opponent.id,
      date: (parsed.startedAt || "").slice(0, 10) || null,
      patch: games[0]?.patch || null,
      format: parsed.format === "best-of-5" ? "Bo5" : parsed.format === "best-of-3" ? "Bo3" : parsed.format || "Bo1",
      event: parsed.event || null,
      games,
    });
  }
  return records;
}

/** Assemble the dataset object the app loads. */
export function buildDataset({ parsedSeries, ourTeamName, ourTeamId, label, rosters = null }) {
  const teamsById = new Map();
  const seriesRecords = [];
  for (const parsed of parsedSeries) {
    for (const team of parsed.teams || []) {
      const current = teamsById.get(team.id) || { id: team.id, name: team.name, region: null, players: [], seriesCount: 0 };
      teamsById.set(team.id, current);
    }
    for (const record of toDatasetSeries(parsed, rosters)) {
      seriesRecords.push(record);
      const team = teamsById.get(record.teamId);
      if (team) team.seriesCount += 1;
    }
  }
  const teams = [...teamsById.values()];
  const ours =
    teams.find((team) => (ourTeamId && team.id === ourTeamId) || (ourTeamName && team.name === ourTeamName)) || teams[0];
  const games = seriesRecords.reduce((total, record) => total + record.games.length, 0);
  const seriesCount = new Set(seriesRecords.map((record) => record.gridSeriesId)).size;
  const playedGames = new Set(seriesRecords.map((record) => `${record.gridSeriesId}:${record.games.length}`));
  const distinctGames = [...playedGames].reduce((total, key) => total + Number(key.split(":")[1]), 0);
  return {
    meta: {
      dataset: "grid",
      label: label || "GRID esports data",
      generator: "tools/grid_import.mjs",
      source: "Official GRID series feeds (Sky's The Limit 2026 hackathon data), converted locally",
      series: seriesCount,
      games: distinctGames,
      teamGames: games,
      teams: teams.length,
      note:
        "Converted from the official GRID feed licensed for this hackathon. The feed is not redistributed: this " +
        "file is generated on the analyst's machine and is not in the repository. Lane roles, jungle camp routes " +
        "and ward placements are not published in the feed, so those fields are empty and the console says so.",
      generatedAt: new Date().toISOString(),
    },
    ourTeam: { id: ours?.id || "ours", name: ours?.name || ourTeamName || "Our team", region: null, players: [] },
    teams: teams.filter((team) => team.id !== ours?.id).map((team) => ({ id: team.id, name: team.name, region: null, players: [] })),
    series: seriesRecords,
  };
}

async function* linesFromFile(path) {
  if (path.endsWith(".zst")) {
    const child = spawn("zstd", ["-dc", path], { stdio: ["ignore", "pipe", "inherit"] });
    const reader = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
    yield* reader;
    return;
  }
  const reader = readline.createInterface({ input: createReadStream(path, "utf8"), crlfDelay: Infinity });
  yield* reader;
}

async function* linesFromStdin() {
  const reader = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  yield* reader;
}

function argument(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
}

/** `--in` takes any number of files or directories; a directory is read for .jsonl and .jsonl.zst. */
async function expandInputs(paths) {
  const files = [];
  for (const path of paths) {
    try {
      const stat = await readFile(path).then(() => "file").catch(() => null);
      if (stat === "file") {
        files.push(path);
        continue;
      }
      const { readdir } = await import("node:fs/promises");
      const entries = await readdir(path);
      const names = new Set(entries);
      for (const entry of entries) {
        if (entry.endsWith(".jsonl")) files.push(`${path.replace(/\/$/, "")}/${entry}`);
        else if (entry.endsWith(".jsonl.zst") && !names.has(entry.replace(/\.zst$/, ""))) {
          files.push(`${path.replace(/\/$/, "")}/${entry}`);
        }
      }
    } catch {
      console.error(`skipped ${path}: cannot read`);
    }
  }
  return files;
}

async function main() {
  const raw = [];
  for (let index = 2; index < process.argv.length; index += 1) {
    if (process.argv[index] === "--in") {
      index += 1;
      while (index < process.argv.length && !process.argv[index].startsWith("--")) {
        raw.push(process.argv[index]);
        index += 1;
      }
      index -= 1;
    }
  }
  const out = argument("--out");
  if (!out) {
    console.error('usage: node tools/grid_import.mjs --in <files…> --out <dataset.json> [--our-team "Cloud9 Kia"] [--label "LCS 2026"]');
    return 2;
  }
  const ourTeamName = argument("--our-team");
  const ourTeamId = argument("--our-team-id");
  const label = argument("--label");
  const meta = argument("--meta");
  const rosters = meta ? await loadRosters(`${meta.replace(/\/$/, "")}/rosters.csv`).catch(() => null) : null;
  const files = raw.length ? await expandInputs(raw) : [];
  const parsedSeries = [];
  if (!files.length) {
    const parsed = await parseFeed(linesFromStdin());
    if (parsed.games?.length) parsedSeries.push(parsed);
  } else {
    for (const file of files) {
      const parsed = await parseFeed(linesFromFile(file));
      if (parsed.games?.length) parsedSeries.push(parsed);
      else console.error(`skipped ${file}: no played games`);
    }
  }
  if (!parsedSeries.length) {
    console.error("no series parsed");
    return 1;
  }
  const dataset = buildDataset({ parsedSeries, ourTeamName, ourTeamId, label, rosters });
  await writeFile(out, `${JSON.stringify(dataset, null, 2)}\n`, "utf8");
  console.log(
    `wrote ${out}: ${dataset.meta.series} series, ${dataset.meta.games} games, ${dataset.meta.teams} teams`,
  );
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then((code) => process.exit(code));
}
