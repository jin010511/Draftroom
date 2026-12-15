// Scouting analysis over the sample dataset: pick and ban tendencies by game number, player
// pools, fearless effects, side preference, objective timing, pathing and vision. Every
// figure carries the number of games behind it, because a 60% pick rate over five games is
// not the same claim as 60% over thirty.
import { championById, championName } from "../data/champions.js";

function clockToSeconds(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || ""));
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
}

function clock(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Every game this team played, flattened, with the team's own side and picks. */
export function teamGames(dataset, teamId) {
  const games = [];
  for (const series of dataset.series) {
    if (series.teamId !== teamId) continue;
    for (const game of series.games) {
      games.push({
        seriesId: series.id,
        date: series.date,
        patch: game.patch,
        gameNumber: game.gameNumber,
        side: game.side,
        result: game.result,
        win: game.result === "win",
        picks: game.picks,
        bans: game.bans,
        objectives: game.objectives,
        junglePath: game.junglePath || [],
        wards: game.wards || [],
        durationSec: clockToSeconds(game.duration),
      });
    }
  }
  return games;
}

export function teamById(dataset, teamId) {
  return dataset.teams.find((team) => team.id === teamId) || null;
}

function rate(part, whole) {
  return whole ? Math.round((part / whole) * 1000) / 10 : 0;
}

/**
 * Pick or ban counts for a team, optionally restricted to one game number.
 *
 * @param {object} dataset
 * @param {string} teamId
 * @param {{kind?: "pick"|"ban", gameNumber?: number}} options
 */
export function championRates(dataset, teamId, options = {}) {
  const kind = options.kind === "ban" ? "ban" : "pick";
  const games = teamGames(dataset, teamId).filter(
    (game) => options.gameNumber === undefined || game.gameNumber === options.gameNumber,
  );
  const counts = new Map();
  const allSeries = new Set(dataset.series.filter((series) => series.teamId === teamId).map((series) => series.id));
  for (const game of games) {
    const entries = kind === "pick" ? game.picks : game.bans;
    for (const entry of entries) {
      const current = counts.get(entry.champion) || {
        champion: entry.champion,
        name: entry.championName || championName(entry.champion),
        count: 0,
        wins: 0,
        roles: new Set(),
        players: new Set(),
        series: new Set(),
      };
      current.count += 1;
      current.series.add(game.seriesId);
      if (kind === "pick") {
        if (game.win) current.wins += 1;
        current.roles.add(entry.role);
        current.players.add(entry.playerName);
      }
      counts.set(entry.champion, current);
    }
  }
  return [...counts.values()]
    .map((entry) => ({
      champion: entry.champion,
      name: entry.name,
      count: entry.count,
      games: games.length,
      rate: rate(entry.count, games.length),
      wins: entry.wins,
      winRate: kind === "pick" ? rate(entry.wins, entry.count) : null,
      roles: [...entry.roles],
      players: [...entry.players],
      series: entry.series.size,
      seriesTotal: allSeries.size,
      seriesRate: rate(entry.series.size, allSeries.size),
    }))
    .sort((a, b) => b.count - a.count || (a.name || "").localeCompare(b.name || ""));
}

/** Compare the picked champions of two teams, keeping each team's sample size. */
export function comparePools(dataset, teamId, otherTeamId) {
  const teams = [teamId, otherTeamId].map((id) => ({
    games: teamGames(dataset, id).length,
    picks: new Map(championRates(dataset, id).map((entry) => [entry.champion, entry])),
    bans: new Map(championRates(dataset, id, { kind: "ban" }).map((entry) => [entry.champion, entry.count])),
  }));
  const champions = new Set(teams.flatMap((team) => [...team.picks.keys()]));
  const rows = [];
  for (const champion of champions) {
    const name = teams[0].picks.get(champion)?.name || teams[1].picks.get(champion)?.name;
    if (!name) continue;
    const sides = teams.map((team) => {
      const pick = team.picks.get(champion);
      return { picks: pick?.count || 0, games: team.games, rate: pick?.rate || 0, bans: team.bans.get(champion) || 0 };
    });
    rows.push({ champion, name, our: sides[0], their: sides[1], delta: sides[0].rate - sides[1].rate });
  }
  return rows.sort((a, b) =>
    Math.round(Math.abs(b.delta) * 10) - Math.round(Math.abs(a.delta) * 10) ||
    b.our.picks + b.their.picks - a.our.picks - a.their.picks,
  );
}

/** Everything a coach wants about one opponent, in one object. */
export function scoutTeam(dataset, teamId) {
  const team = teamById(dataset, teamId);
  if (!team) {
    return null;
  }
  const games = teamGames(dataset, teamId);
  const wins = games.filter((game) => game.win).length;
  const byGameNumber = {};
  for (const number of [1, 2, 3, 4, 5]) {
    const subset = games.filter((game) => game.gameNumber === number);
    byGameNumber[number] = {
      games: subset.length,
      wins: subset.filter((game) => game.win).length,
      picks: championRates(dataset, teamId, { gameNumber: number }).slice(0, 5),
      bans: championRates(dataset, teamId, { kind: "ban", gameNumber: number }).slice(0, 5),
    };
  }
  const blueGames = games.filter((game) => game.side === "blue");
  const redGames = games.filter((game) => game.side === "red");
  return {
    team,
    games: games.length,
    wins,
    losses: games.length - wins,
    winRate: rate(wins, games.length),
    picks: championRates(dataset, teamId),
    bans: championRates(dataset, teamId, { kind: "ban" }),
    byGameNumber,
    sides: {
      blue: { games: blueGames.length, wins: blueGames.filter((game) => game.win).length, winRate: rate(blueGames.filter((game) => game.win).length, blueGames.length) },
      red: { games: redGames.length, wins: redGames.filter((game) => game.win).length, winRate: rate(redGames.filter((game) => game.win).length, redGames.length) },
    },
    players: playerPools(dataset, teamId),
    fearless: fearlessImpact(dataset, teamId),
    objectives: objectiveProfile(dataset, teamId, games),
    pathing: pathingProfile(dataset, teamId, games),
    vision: wardProfile(dataset, teamId, games),
  };
}

/** Each player's most-played champions, with sample sizes. */
export function playerPools(dataset, teamId) {
  const team = teamById(dataset, teamId);
  const games = teamGames(dataset, teamId);
  const pools = new Map();
  for (const game of games) {
    for (const pick of game.picks) {
      const key = pick.player;
      if (!pools.has(key)) {
        pools.set(key, { playerId: pick.player, name: pick.playerName, role: pick.role, games: games.length, picks: new Map(), wins: 0 });
      }
      const entry = pools.get(key);
      const champion = entry.picks.get(pick.champion) || {
        champion: pick.champion,
        name: pick.championName || championName(pick.champion),
        count: 0,
        wins: 0,
      };
      champion.count += 1;
      if (game.win) champion.wins += 1;
      entry.picks.set(pick.champion, champion);
      if (game.win) entry.wins += 1;
    }
  }
  return [...pools.values()].map((entry) => ({
    playerId: entry.playerId,
    name: entry.name,
    role: entry.role,
    games: entry.games,
    picks: [...entry.picks.values()]
      .map((champion) => ({ ...champion, winRate: rate(champion.wins, champion.count) }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    role: entry.role,
    roster: team?.players?.find((player) => player.id === entry.playerId)?.role || entry.role,
  }));
}

/**
 * How much the team depends on its signature picks, and what fearless does to that.
 *
 * For each champion picked at least twice: win rate with it, win rate without it, and the
 * change, with the games behind each number.
 */
export function fearlessImpact(dataset, teamId) {
  const games = teamGames(dataset, teamId);
  const picks = championRates(dataset, teamId).filter((entry) => entry.count >= 2);
  return picks.slice(0, 8).map((entry) => {
    const withChampion = games.filter((game) => game.picks.some((pick) => pick.champion === entry.champion));
    const without = games.filter((game) => !game.picks.some((pick) => pick.champion === entry.champion));
    const withWins = withChampion.filter((game) => game.win).length;
    const withoutWins = without.filter((game) => game.win).length;
    return {
      champion: entry.champion,
      name: entry.name,
      picked: withChampion.length,
      winRateWith: rate(withWins, withChampion.length),
      gamesWithout: without.length,
      winRateWithout: rate(withoutWins, without.length),
      delta: Math.round((rate(withWins, withChampion.length) - rate(withoutWins, without.length)) * 10) / 10,
      firstPickRate: rate(
        withChampion.filter((game) => game.gameNumber === 1).length,
        Math.max(1, games.filter((game) => game.gameNumber === 1).length),
      ),
    };
  });
}

/** When the team takes its first objectives, as medians with ranges. */
export function objectiveProfile(dataset, teamId, games = teamGames(dataset, teamId)) {
  const times = (getter) => games.map(getter).map(clockToSeconds).filter((value) => value !== null);
  const firstDragon = games.map((game) => clockToSeconds(game.objectives.firstDragon?.time)).filter(Boolean);
  const barons = games.flatMap((game) => game.objectives.barons || []).map(clockToSeconds).filter(Boolean);
  const moveCounts = { dragon: 0, herald: 0, tower: 0 };
  for (const game of games) {
    if (game.objectives.firstMove && moveCounts[game.objectives.firstMove] !== undefined) {
      moveCounts[game.objectives.firstMove] += 1;
    }
  }
  return {
    games: games.length,
    firstBlood: { median: clock(median(times((game) => game.objectives.firstBlood))), values: times((game) => game.objectives.firstBlood) },
    firstTower: { median: clock(median(times((game) => game.objectives.firstTower))), values: times((game) => game.objectives.firstTower) },
    firstDragon: {
      median: clock(median(firstDragon)),
      values: firstDragon,
      types: games.reduce((counts, game) => {
        const type = game.objectives.firstDragon?.type;
        if (type) counts[type] = (counts[type] || 0) + 1;
        return counts;
      }, {}),
    },
    herald: { median: clock(median(times((game) => game.objectives.heralds?.[0]))), values: times((game) => game.objectives.heralds?.[0]) },
    baron: { median: clock(median(barons)), values: barons, gamesWithBaron: barons.length },
    firstMove: Object.entries(moveCounts)
      .filter(([, count]) => count > 0)
      .map(([move, count]) => ({ move, count, rate: rate(count, games.length) })),
    duration: { median: clock(median(games.map((game) => game.durationSec).filter(Boolean))), values: games.map((game) => game.durationSec).filter(Boolean) },
  };
}

/** The jungler's first camps and where the first gank tends to land. */
export function pathingProfile(dataset, teamId, games = teamGames(dataset, teamId)) {
  const entries = new Map();
  let withRoutes = 0;
  for (const game of games) {
    if (!game.junglePath?.length) continue;
    withRoutes += 1;
    const key = game.junglePath.map((step) => step.camp).slice(0, 3).join(" → ");
    const current = entries.get(key) || { route: key, count: 0, firstCamp: game.junglePath[0]?.camp || "", games: 0 };
    current.count += 1;
    entries.set(key, current);
  }
  for (const entry of entries.values()) {
    entry.games = withRoutes;
    entry.rate = rate(entry.count, withRoutes);
  }
  return [...entries.values()].sort((a, b) => b.count - a.count);
}

/** Where the team wards in the first 20 minutes. */
export function wardProfile(dataset, teamId, games = teamGames(dataset, teamId)) {
  const spots = new Map();
  for (const game of games) {
    const seen = new Set();
    for (const ward of game.wards) {
      const current = spots.get(ward.spot) || { spot: ward.spot, count: 0, gamesWithSpot: 0, minutes: [] };
      current.count += 1;
      current.minutes.push(ward.minute);
      if (!seen.has(ward.spot)) {
        current.gamesWithSpot += 1;
        seen.add(ward.spot);
      }
      spots.set(ward.spot, current);
    }
  }
  return [...spots.values()]
    .map((entry) => ({
      spot: entry.spot,
      wards: entry.count,
      games: games.length,
      gamesWithSpot: entry.gamesWithSpot,
      rate: rate(entry.gamesWithSpot, games.length),
      medianMinute: median(entry.minutes),
    }))
    .sort((a, b) => b.rate - a.rate || a.spot.localeCompare(b.spot));
}

/** Evidence-backed recommendations for the next series against this team. */
export function recommendations(dataset, teamId, ourSide = "blue") {
  const scout = scoutTeam(dataset, teamId);
  if (!scout) return [];
  const out = [];
  const top = scout.picks[0];
  if (top && top.count >= 3) {
    out.push({
      id: "ban-first",
      title: `Ban ${top.name} first`,
      detail: `${scout.team.name} picked ${top.name} in ${top.series} of ${top.seriesTotal} series (${top.seriesRate}%) and ${top.count} of ${top.games} games, winning ${top.winRate}% of the games they had it. Fearless lets them use it once per series, so it is also their most reliable first-game plan.`,
      evidence: `${top.series}/${top.seriesTotal} series, ${top.count}/${top.games} games, ${top.winRate}% win rate with it`,
      confidence: top.games >= 10 ? "high" : "medium",
    });
  }
  const first = scout.byGameNumber[1];
  const firstPick = first?.picks?.[0];
  if (firstPick && first.games >= 3 && firstPick.rate >= 50) {
    out.push({
      id: "game1",
      title: `Expect ${firstPick.name} in game 1`,
      detail: `In ${firstPick.count} of ${first.games} opening games they took ${firstPick.name}. If you leave it up, plan the answer before the draft starts; under fearless rules they lose it for later games once it is picked.`,
      evidence: `${firstPick.count}/${first.games} game 1s`,
      confidence: first.games >= 6 ? "high" : "medium",
    });
  }
  const blue = scout.sides.blue;
  const red = scout.sides.red;
  if (blue.games >= 3 && red.games >= 3 && Math.abs(blue.winRate - red.winRate) >= 20) {
    const stronger = blue.winRate > red.winRate ? "blue" : "red";
    const weaker = stronger === "blue" ? "red" : "blue";
    out.push({
      id: "side",
      title: `Make them play ${weaker} side`,
      detail: `They win ${stronger === "blue" ? blue.winRate : red.winRate}% on ${stronger} (${stronger === "blue" ? blue.games : red.games} games) but ${weaker === "blue" ? blue.winRate : red.winRate}% on ${weaker} (${weaker === "blue" ? blue.games : red.games} games). With side choice, take ${stronger} so they have to play ${weaker}.`,
      evidence: `n=${blue.games + red.games} games by side`,
      confidence: "medium",
    });
  }
  const objective = scout.objectives;
  const dragonSeconds = objective.firstDragon.values.length ? median(objective.firstDragon.values) : null;
  if (dragonSeconds !== null) {
    out.push({
      id: "objectives",
      title: `Contest the first dragon around ${objective.firstDragon.median}`,
      detail: `Their first dragon lands at ${objective.firstDragon.median} (median over ${objective.firstDragon.values.length} games).${objective.firstMove.length ? ` They move to ${objective.firstMove[0]?.move || "objectives"} first ${objective.firstMove[0]?.rate || 0}% of the time.` : ""} Set your first recall and ward timing for that clock.`,
      evidence: `${objective.firstDragon.values.length} first dragons, median ${objective.firstDragon.median}`,
      confidence: objective.firstDragon.values.length >= 8 ? "high" : "medium",
    });
  }
  const path = scout.pathing[0];
  if (path && path.route && path.count >= 2) {
    out.push({
      id: "pathing",
      title: `Ward for a ${path.firstCamp} start`,
      detail: `${path.route} in ${path.count} of ${path.games} games (${path.rate}%). Put the first ward on that side's river entrance and expect the first gank on ${path.firstCamp === "bot-start" ? "the bot lane" : path.firstCamp === "top-start" ? "the top lane" : "the side opposite the start"}.`,
      evidence: `${path.count}/${path.games} games on this route`,
      confidence: path.games >= 8 ? "high" : "medium",
    });
  }
  const weakestGame = [2, 3].map((number) => scout.byGameNumber[number]).filter((entry) => entry && entry.games >= 2);
  const worst = weakestGame.sort((a, b) => a.wins / Math.max(1, a.games) - b.wins / Math.max(1, b.games))[0];
  if (worst && worst.games >= 2) {
    out.push({
      id: "late-series",
      title: `Push the series long`,
      detail: `In game ${weakestGame.length ? (worst === scout.byGameNumber[2] ? 2 : 3) : 2} they are ${worst.wins}–${worst.games - worst.wins}. Their champion pool shrinks under fearless rules; the longer the series, the thinner it gets.`,
      evidence: `${worst.wins}/${worst.games} wins in that game`,
      confidence: "low",
    });
  }
  if (ourSide === "red") {
    out.push({
      id: "red-side",
      title: "Use the red-side counter pick",
      detail: "You are on red: save the final pick for the lane where their pool is narrowest, and ban the champion they have picked most rather than the one that scares you most.",
      evidence: "draft order: red has the last pick",
      confidence: "high",
    });
  }
  return out;
}

/** A Markdown scouting report, for the clipboard or a coach's doc. */
export function scoutingReport(dataset, teamId, ourSide = "blue") {
  const scout = scoutTeam(dataset, teamId);
  if (!scout) return "";
  const lines = [];
  lines.push(`# Scouting report — ${scout.team.name}${scout.team.region ? ` (${scout.team.region})` : ""}`);
  lines.push("");
  lines.push(`Games: ${scout.games} games, ${scout.wins}–${scout.losses} (${scout.winRate}%), patches ${[...new Set(dataset.series.filter((series) => series.teamId === teamId).map((series) => series.patch))].join(", ")}.`);
  lines.push("");
  lines.push("## Repeated picks");
  for (const entry of scout.picks.slice(0, 6)) {
    const players = entry.players.filter(Boolean);
    lines.push(`- **${entry.name}** — ${entry.series}/${entry.seriesTotal} series, ${entry.count}/${entry.games} games (${entry.rate}%), ${entry.winRate}% win rate${players.length ? `, ${players.join(", ")}` : ""}`);
  }
  lines.push("");
  lines.push("## Bans they make");
  for (const entry of scout.bans.slice(0, 5)) {
    lines.push(`- ${entry.name} — ${entry.count}/${entry.games} games (${entry.rate}%)`);
  }
  lines.push("");
  lines.push("## By game number");
  for (const number of [1, 2, 3]) {
    const entry = scout.byGameNumber[number];
    if (!entry || !entry.games) continue;
    lines.push(`- Game ${number}: ${entry.wins}/${entry.games} wins; first picks ${entry.picks.slice(0, 3).map((pick) => pick.name).join(", ") || "—"}`);
  }
  lines.push("");
  lines.push("## Fearless effect");
  for (const entry of scout.fearless.slice(0, 4)) {
    lines.push(`- ${entry.name}: ${entry.winRateWith}% with it (${entry.picked} games) vs ${entry.winRateWithout}% without (${entry.gamesWithout} games), ${entry.delta > 0 ? "+" : ""}${entry.delta} pp`);
  }
  lines.push("");
  lines.push("## Objectives and pathing");
  lines.push(`- First dragon: ${scout.objectives.firstDragon.median} (median, ${scout.objectives.firstDragon.values.length} games)`);
  lines.push(`- First herald: ${scout.objectives.herald.median}; first baron: ${scout.objectives.baron.median}`);
  lines.push(`- First move: ${scout.objectives.firstMove.length ? scout.objectives.firstMove.map((entry) => `${entry.move} ${entry.rate}%`).join(", ") : "not in this feed"}`);
  lines.push(`- Jungle route: ${scout.pathing[0]?.route ? `${scout.pathing[0].route} (${scout.pathing[0].rate}%)` : "not in this feed"}`);
  lines.push("");
  lines.push("## How to win");
  for (const item of recommendations(dataset, teamId, ourSide)) {
    lines.push(`- **${item.title}** — ${item.detail} _Evidence: ${item.evidence}._`);
  }
  lines.push("");
  lines.push(
    dataset.meta?.dataset === "grid"
      ? `_Source: ${dataset.meta.source}. ${dataset.meta.series} series, ${dataset.meta.games} games. Lane roles, jungle routes and ward spots are not published in the feed._`
      : "_All figures come from the synthetic sample dataset in `data/sample_matches.json`. No GRID or Riot API data is used._",
  );
  return lines.join("\n");
}

export { championById };
