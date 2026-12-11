// Builds data/sample_matches.json, the synthetic scouting dataset Draftroom ships with.
//
//   node tools/make_sample_data.mjs
//
// The data is generated, not collected: no GRID account, no Riot API, no ladder scrape.
// The generator is seeded, so the same command always writes the same file, and every
// tendency the tool reports can be traced back to these games.
import { writeFile } from "node:fs/promises";
import { CHAMPIONS, championById, championsForRole, ROLES } from "../data/champions.js";

const SEED = 20260115;
const PATCHES = ["26.1", "26.1", "26.2", "26.2"];

/** A small deterministic random generator (LCG), so the dataset is repeatable. */
function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

/** FNV-1a, so each game can draw from its own stream instead of one long sequence. */
function hashSeed(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

const OUR_TEAM = {
  id: "C9",
  name: "C9 (sample)",
  region: "LCS",
  note: "The analyst's own team in this demo. The roster here is fictional.",
  players: [
    { id: "orion", name: "Orion", role: "TOP" },
    { id: "kestrel", name: "Kestrel", role: "JNG" },
    { id: "june", name: "June", role: "MID" },
    { id: "sol", name: "Sol", role: "BOT" },
    { id: "moss", name: "Moss", role: "SUP" },
  ],
};

const TEAMS = [
  {
    id: "MER",
    name: "Meridian Foxes",
    region: "LCK",
    strength: 0.58,
    bluePreference: 0.62,
    style: "early-dragon",
    pathing: "bot-start",
    signature: {
      TOP: ["ksante", "renekton"],
      JNG: ["sejuani", "vi"],
      MID: ["azir", "syndra"],
      BOT: ["jinx", "aphelios"],
      SUP: ["nautilus", "rakan"],
    },
    banPriority: ["orianna", "vi", "ksante", "rakan"],
    wardSpots: ["river-bot", "tri-bot", "blue-buff", "dragon-pit", "river-mid", "river-top", "raptors"],
    players: [
      { id: "hanul", name: "Hanul", role: "TOP" },
      { id: "rook", name: "Rook", role: "JNG" },
      { id: "verse", name: "Verse", role: "MID" },
      { id: "lumen", name: "Lumen", role: "BOT" },
      { id: "pivot", name: "Pivot", role: "SUP" },
    ],
  },
  {
    id: "NWV",
    name: "Northwind Vipers",
    region: "LEC",
    strength: 0.46,
    bluePreference: 0.48,
    style: "herald-priority",
    pathing: "top-start",
    signature: {
      TOP: ["gragas", "ornn"],
      JNG: ["maokai", "jarvan"],
      MID: ["hwei", "taliyah"],
      BOT: ["varus", "ashe"],
      SUP: ["renata", "braum"],
    },
    banPriority: ["azir", "jinx", "sejuani", "lulu"],
    wardSpots: ["river-top", "tri-top", "red-buff", "herald-pit", "river-mid", "baron-pit", "river-bot"],
    players: [
      { id: "berg", name: "Berg", role: "TOP" },
      { id: "frost", name: "Frost", role: "JNG" },
      { id: "nils", name: "Nils", role: "MID" },
      { id: "aster", name: "Aster", role: "BOT" },
      { id: "wren", name: "Wren", role: "SUP" },
    ],
  },
  {
    id: "HBK",
    name: "Harbor Kings",
    region: "LCS",
    strength: 0.52,
    bluePreference: 0.55,
    style: "scaling",
    pathing: "full-clear",
    signature: {
      TOP: ["gwen", "jax"],
      JNG: ["lillia", "ivern"],
      MID: ["yone", "ryze"],
      BOT: ["xayah", "kaisa"],
      SUP: ["lulu", "milio"],
    },
    banPriority: ["renekton", "vi", "syndra", "nautilus"],
    wardSpots: ["river-bot", "blue-buff", "red-buff", "baron-pit", "river-top", "dragon-pit", "wolves"],
    players: [
      { id: "mako", name: "Mako", role: "TOP" },
      { id: "dune", name: "Dune", role: "JNG" },
      { id: "cruz", name: "Cruz", role: "MID" },
      { id: "iris", name: "Iris", role: "BOT" },
      { id: "sable", name: "Sable", role: "SUP" },
    ],
  },
];

// The same callout on the other side of the map. A team that plays red wards red's
// equivalent spot, so the sample covers both halves of the map instead of only blue's.
const MIRROR_SPOT = {
  "blue-buff": "red-buff",
  "red-buff": "blue-buff",
  "gromp": "enemy-red",
  "enemy-red": "gromp",
  "river-top": "river-bot",
  "river-bot": "river-top",
  "tri-top": "tri-bot",
  "tri-bot": "tri-top",
  "dragon-pit": "herald-pit",
  "herald-pit": "dragon-pit",
  "baron-pit": "dragon-pit",
  "river-mid": "river-mid",
  "raptors": "raptors",
  "wolves": "wolves",
};

const PATH_ROUTES = {
  "bot-start": ["blue-buff", "gromp", "wolves", "raptors"],
  "top-start": ["red-buff", "raptors", "wolves", "blue-buff"],
  "full-clear": ["blue-buff", "gromp", "raptors", "wolves"],
  invade: ["enemy-red", "raptors", "wolves", "gromp"],
};

function weightedPick(random, entries) {
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) {
      return entry.value;
    }
  }
  return entries[entries.length - 1].value;
}

/** A champion for a role, favouring the team's signature picks, never a used champion. */
function chooseChampion(random, team, role, used, gameNumber) {
  const signature = team.signature[role] || [];
  const pool = championsForRole(role).filter((champion) => !used.has(champion.id));
  const entries = pool.map((champion) => {
    let weight = 1;
    const rank = signature.indexOf(champion.id);
    if (rank === 0) {
      weight = gameNumber === 1 ? 7 : 4;
    } else if (rank === 1) {
      weight = gameNumber === 1 ? 4 : 3;
    }
    return { value: champion.id, weight };
  });
  // Keep the generator honest when every signature pick is already gone.
  return entries.length ? weightedPick(random, entries) : pool[0]?.id || "ahri";
}

function chooseBan(random, team, used, gameNumber) {
  const entries = CHAMPIONS.filter((champion) => !used.has(champion.id)).map((champion) => {
    const rank = team.banPriority.indexOf(champion.id);
    let weight = 1;
    if (rank >= 0) {
      weight = rank === 0 ? 8 : rank === 1 ? 5 : 3;
    }
    if (gameNumber > 1 && rank >= 0) {
      weight += 1;
    }
    return { value: champion.id, weight };
  });
  return weightedPick(random, entries);
}

function minutes(random, low, high) {
  return Math.round((low + random() * (high - low)) * 10) / 10;
}

function clock(value) {
  const total = Math.round(value * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function buildGame(seedText, team, series, gameNumber, used) {
  // A fresh stream per game: one long stream makes values at the same offset in every game
  // nearly identical, which is how a sample ends up 12/12 on one tendency.
  const random = makeRandom(hashSeed(`${SEED}:${seedText}`));
  const side = random() < team.bluePreference ? "blue" : "red";
  const picks = [];
  const bans = [];
  const taken = new Set(used);
  for (const role of ROLES) {
    const champion = chooseChampion(random, team, role, taken, gameNumber);
    taken.add(champion);
    const player = team.players.find((entry) => entry.role === role);
    picks.push({ role, champion, player: player.id, playerName: player.name });
  }
  for (let i = 0; i < 5; i += 1) {
    const champion = chooseBan(random, team, taken, gameNumber);
    taken.add(champion);
    bans.push({ champion, order: i + 1 });
  }
  const earlyBias = team.style === "early-dragon" ? -0.6 : team.style === "herald-priority" ? 0.4 : 0;
  const objectives = {
    firstBlood: clock(minutes(random, 2.2, 6.4)),
    firstTower: clock(minutes(random, 8.5, 14.5)),
    firstDragon: { time: clock(minutes(random, 4.6, 7.8) + earlyBias), type: random() < 0.5 ? "infernal" : "mountain" },
    dragons: [clock(minutes(random, 4.6, 7.8)), clock(minutes(random, 11, 14)), clock(minutes(random, 17, 21))],
    heralds: [clock(minutes(random, 8.4, 11.2) + earlyBias * 0.5)],
    barons: random() < 0.85 ? [clock(minutes(random, 20.5, 27.5))] : [],
    firstMove: (() => {
      const preferred = team.style === "herald-priority" ? "herald" : team.style === "early-dragon" ? "dragon" : "tower";
      const others = ["dragon", "herald", "tower"].filter((move) => move !== preferred);
      return random() < 0.55 ? preferred : others[Math.floor(random() * others.length)];
    })(),
  };
  // Teams mostly run their scripted opening, but not every game: a route that appears in
  // every game would make the scouting line useless.
  const alternativeRoutes = ["bot-start", "top-start", "full-clear"].filter((route) => route !== team.pathing);
  const routeName = random() < 0.66 ? team.pathing : alternativeRoutes[Math.floor(random() * alternativeRoutes.length)];
  const path = PATH_ROUTES[routeName].map((camp, index) => ({
    order: index + 1,
    camp,
    time: clock(minutes(random, 1.4 + index * 0.9, 2.1 + index * 0.9)),
  }));
  const wards = [];
  for (let i = 0; i < 8; i += 1) {
    const chosen = team.wardSpots[Math.floor(random() * team.wardSpots.length)];
    const spot = side === "red" ? MIRROR_SPOT[chosen] || chosen : chosen;
    wards.push({ spot, minute: Math.round(minutes(random, 1, 20)) });
  }
  const winChance = 0.5 + (team.strength - 0.5) + (side === "blue" ? 0.03 : -0.03) - (gameNumber - 1) * 0.02;
  const won = random() < winChance;
  return {
    seriesId: series.id,
    gameNumber,
    patch: series.patch,
    side,
    picks,
    bans,
    objectives,
    junglePath: path,
    wards,
    result: won ? "win" : "loss",
    duration: clock(minutes(random, 27, 39)),
  };
}

function buildDataset() {
  const random = makeRandom(SEED);
  const seriesList = [];
  let seriesNumber = 0;
  for (const team of TEAMS) {
    for (let index = 0; index < 4; index += 1) {
      seriesNumber += 1;
      const series = {
        id: `${team.id}-S${index + 1}`,
        teamId: team.id,
        opponentId: OUR_TEAM.id,
        date: `2026-${String(10 + (index % 3)).padStart(2, "0")}-${String(4 + index * 5 + seriesNumber).padStart(2, "0")}`,
        patch: PATCHES[(index + seriesNumber) % PATCHES.length],
        format: "Bo3",
        games: [],
      };
      const used = new Set();
      for (let gameNumber = 1; gameNumber <= 3; gameNumber += 1) {
        const game = buildGame(`${team.id}:${series.id}:G${gameNumber}`, team, series, gameNumber, used);
        game.id = `${series.id}-G${gameNumber}`;
        series.games.push(game);
        // Fearless: every champion picked in this game is gone for the rest of the series.
        for (const pick of game.picks) {
          used.add(pick.champion);
        }
      }
      seriesList.push(series);
    }
  }
  return {
    meta: {
      dataset: "synthetic",
      generator: "tools/make_sample_data.mjs",
      seed: SEED,
      generatedFor: "Cloud9 x JetBrains: Sky's The Limit Hackathon 2026, Category 2 (LoL)",
      patch: "26.2",
      note:
        "Every game here was generated, not collected. No GRID data, Riot API data or ladder data is used. Team and player names are fictional.",
      champions: CHAMPIONS.length,
      roles: ROLES,
    },
    ourTeam: OUR_TEAM,
    teams: TEAMS.map(({ signature, banPriority, wardSpots, ...rest }) => rest),
    series: seriesList,
  };
}

const dataset = buildDataset();
const target = new URL("../data/sample_matches.json", import.meta.url);
await writeFile(target, `${JSON.stringify(dataset, null, 2)}\n`, "utf8");
const games = dataset.series.reduce((sum, series) => sum + series.games.length, 0);
const used = new Set(dataset.series.flatMap((series) => series.games.flatMap((game) => game.picks.map((pick) => pick.champion))));
const unknown = [...used].filter((id) => !championById(id));
if (unknown.length) {
  throw new Error(`The generator used unknown champions: ${unknown.join(", ")}`);
}
console.log(`wrote data/sample_matches.json: ${dataset.series.length} series, ${games} games, ${used.size} champions picked`);
