// The fearless draft engine. It owns the pick/ban order, the shrinking champion pool across
// a series, and the validation that stops an illegal draft, so the UI and the analysis use
// one set of rules.
import { ROLES } from "../data/champions.js";
import { lookupChampion } from "./registry.js";

/** The professional draft order: 6 bans, 6 picks, 4 bans, 4 picks. */
export const DRAFT_ORDER = [
  { type: "ban", side: "blue" },
  { type: "ban", side: "red" },
  { type: "ban", side: "blue" },
  { type: "ban", side: "red" },
  { type: "ban", side: "blue" },
  { type: "ban", side: "red" },
  { type: "pick", side: "blue" },
  { type: "pick", side: "red" },
  { type: "pick", side: "red" },
  { type: "pick", side: "blue" },
  { type: "pick", side: "blue" },
  { type: "pick", side: "red" },
  { type: "ban", side: "red" },
  { type: "ban", side: "blue" },
  { type: "ban", side: "red" },
  { type: "ban", side: "blue" },
  { type: "pick", side: "red" },
  { type: "pick", side: "blue" },
  { type: "pick", side: "blue" },
  { type: "pick", side: "red" },
];

export const PICKS_PER_SIDE = 5;
export const BANS_PER_SIDE = 5;

let seriesCounter = 0;

/** A new series; every game starts empty and keeps its own actions in order. */
export function createSeries(options = {}) {
  seriesCounter += 1;
  const length = options.length === 5 ? 5 : 3;
  const ourSide = options.ourSide === "red" ? "red" : "blue";
  return {
    id: options.id || `series-${seriesCounter}`,
    name: options.name || "New series",
    opponent: options.opponent || "",
    format: `Bo${length}`,
    length,
    ourSide,
    games: [createGame(1)],
    current: 0,
  };
}

export function createGame(number) {
  return { number, actions: [], complete: false };
}

export function currentGame(series) {
  return series.games[series.current];
}

/** Champions picked in earlier games of this series: unavailable under fearless rules. */
export function fearlessUsed(series, gameIndex = series.current) {
  const used = new Set();
  for (let index = 0; index < gameIndex; index += 1) {
    for (const action of series.games[index].actions) {
      if (action.type === "pick") {
        used.add(action.champion);
      }
    }
  }
  return used;
}

/** What the current game has already taken. */
export function gameUsed(game) {
  return new Set(game.actions.map((action) => action.champion));
}

/** True when a champion may still be picked in the current game. */
export function isAvailable(series, championId) {
  const game = currentGame(series);
  return !fearlessUsed(series).has(championId) && !gameUsed(game).has(championId);
}

/** True when a champion may still be banned: Fearless removes picks, not bans. */
export function isBannable(series, championId) {
  return !gameUsed(currentGame(series)).has(championId);
}

/** The next action the draft expects, or null when the game is complete. */
export function expectedAction(series) {
  const game = currentGame(series);
  return game.complete ? null : DRAFT_ORDER[game.actions.length] || null;
}

/** Roles a side has already filled in this game. */
export function filledRoles(game, side) {
  return new Set(
    game.actions.filter((action) => action.type === "pick" && action.side === side).map((action) => action.role),
  );
}

/**
 * Assign a champion to the next step.
 *
 * @param {object} series The series.
 * @param {string} championId The champion.
 * @param {string|null} role The role, required for a pick.
 * @returns {{ok: boolean, reason?: string, field?: string, action?: object}}
 */
export function assign(series, championId, role = null) {
  const game = currentGame(series);
  const expected = expectedAction(series);
  if (!expected) {
    return { ok: false, reason: "This game's draft is complete.", field: "draft" };
  }
  const champion = lookupChampion(championId);
  if (!champion) {
    return { ok: false, reason: "Choose a champion from the list.", field: "champion" };
  }
  if (expected.type === "pick" && fearlessUsed(series).has(championId)) {
    return {
      ok: false,
      reason: `${champion.name} was picked earlier in this series and is unavailable under fearless rules.`,
      field: "champion",
    };
  }
  if (gameUsed(game).has(championId)) {
    return { ok: false, reason: `${champion.name} is already banned or picked in this game.`, field: "champion" };
  }
  let chosenRole = null;
  if (expected.type === "pick") {
    if (!role || !ROLES.includes(role)) {
      return { ok: false, reason: "Choose a role for this pick.", field: "role" };
    }
    if (!champion.roles.includes(role)) {
      return { ok: false, reason: `${champion.name} cannot play ${role}.`, field: "role" };
    }
    if (filledRoles(game, expected.side).has(role)) {
      return { ok: false, reason: `${expected.side} already has a ${role} pick.`, field: "role" };
    }
    chosenRole = role;
  }
  const action = {
    type: expected.type,
    side: expected.side,
    champion: championId,
    role: chosenRole,
    order: game.actions.length + 1,
  };
  game.actions.push(action);
  game.complete = game.actions.length === DRAFT_ORDER.length;
  return { ok: true, action };
}

/** Remove the last action of the current game. */
export function undo(series) {
  const game = currentGame(series);
  if (!game.actions.length) {
    return { ok: false, reason: "Nothing to undo in this game." };
  }
  const action = game.actions.pop();
  game.complete = false;
  return { ok: true, action };
}

/** Clear the current game and start it again, keeping earlier games. */
export function resetGame(series) {
  series.games[series.current] = createGame(series.games[series.current].number);
  return series.games[series.current];
}

/** Start the next game, if this one is complete and the series has room. */
export function nextGame(series) {
  const game = currentGame(series);
  if (!game.complete) {
    return { ok: false, reason: "Finish this game's draft first." };
  }
  if (series.current + 1 >= series.length) {
    return { ok: false, reason: `This is the last game of the ${series.format}.` };
  }
  series.games.push(createGame(game.number + 1));
  series.current = series.games.length - 1;
  return { ok: true, game: currentGame(series) };
}

/** Select an existing game, for reviewing an earlier draft. */
export function selectGame(series, index) {
  if (index < 0 || index >= series.games.length) {
    return { ok: false, reason: "No such game in this series." };
  }
  series.current = index;
  return { ok: true, game: series.games[index] };
}

/** Picks for one side, with the champion objects. */
export function picksOf(game, side) {
  return game.actions
    .filter((action) => action.type === "pick" && action.side === side)
    .map((action) => ({ ...action, championData: lookupChampion(action.champion) }));
}

/** Bans for one side, with the champion objects. */
export function bansOf(game, side) {
  return game.actions
    .filter((action) => action.type === "ban" && action.side === side)
    .map((action) => ({ ...action, championData: lookupChampion(action.champion) }));
}

/** A compact view of the series for the analysis and the export. */
export function seriesSummary(series) {
  return {
    id: series.id,
    name: series.name,
    opponent: series.opponent,
    format: series.format,
    ourSide: series.ourSide,
    current: series.current,
    games: series.games.map((game) => ({
      number: game.number,
      complete: game.complete,
      blue: {
        picks: picksOf(game, "blue").map((pick) => ({ role: pick.role, champion: pick.champion })),
        bans: bansOf(game, "blue").map((ban) => ban.champion),
      },
      red: {
        picks: picksOf(game, "red").map((pick) => ({ role: pick.role, champion: pick.champion })),
        bans: bansOf(game, "red").map((ban) => ban.champion),
      },
    })),
  };
}

/** Validate an imported series object and return a usable one. */
export function fromSummary(summary) {
  if (!summary || !Array.isArray(summary.games)) {
    throw new Error("That file is not a Draftroom series.");
  }
  const series = createSeries({
    id: summary.id,
    name: summary.name,
    opponent: summary.opponent,
    length: summary.format === "Bo5" ? 5 : 3,
    ourSide: summary.ourSide,
  });
  series.games = summary.games.map((game, index) => {
    const actions = [];
    const push = (type, side, champion, role = null) => {
      if (champion) {
        actions.push({ type, side, champion, role, order: actions.length + 1 });
      }
    };
    // Rebuild in draft order from the per-side lists, which is enough to review a draft.
    const blueBans = game.blue?.bans || [];
    const redBans = game.red?.bans || [];
    const bluePicks = game.blue?.picks || [];
    const redPicks = game.red?.picks || [];
    for (let i = 0; i < Math.max(blueBans.length, redBans.length); i += 1) {
      push("ban", "blue", blueBans[i]);
      push("ban", "red", redBans[i]);
    }
    for (let i = 0; i < Math.max(bluePicks.length, redPicks.length); i += 1) {
      push("pick", "blue", bluePicks[i]?.champion, bluePicks[i]?.role || "TOP");
      push("pick", "red", redPicks[i]?.champion, redPicks[i]?.role || "TOP");
    }
    return { number: game.number || index + 1, actions, complete: actions.length === DRAFT_ORDER.length };
  });
  series.current = Math.min(summary.current || 0, series.games.length - 1);
  return series;
}
