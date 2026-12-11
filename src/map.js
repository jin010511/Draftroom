// Map coordinates for the ward and pathing views, on a 0-100 grid where (0,0) is the
// blue-side top-left corner. Purely a drawing aid for the sample data.
export const MAP_SPOTS = {
  "blue-buff": { x: 26, y: 66, label: "Blue buff" },
  "gromp": { x: 18, y: 78, label: "Gromp" },
  "wolves": { x: 34, y: 46, label: "Wolves" },
  "raptors": { x: 42, y: 38, label: "Raptors" },
  "red-buff": { x: 30, y: 26, label: "Red buff" },
  "enemy-red": { x: 70, y: 74, label: "Enemy red" },
  "river-top": { x: 30, y: 18, label: "Top river" },
  "tri-top": { x: 18, y: 26, label: "Top tri-brush" },
  "river-mid": { x: 50, y: 50, label: "Mid river" },
  "river-bot": { x: 44, y: 78, label: "Bot river" },
  "tri-bot": { x: 26, y: 74, label: "Bot tri-brush" },
  "dragon-pit": { x: 62, y: 74, label: "Dragon pit" },
  "herald-pit": { x: 38, y: 22, label: "Herald pit" },
  "baron-pit": { x: 36, y: 20, label: "Baron pit" },
};

export const CAMP_ORDER = ["blue-buff", "gromp", "wolves", "raptors", "red-buff"];

/** A short early-game plan from the scouting numbers, with the evidence for each line. */
export function earlyGameScript(scout) {
  if (!scout) return [];
  const script = [];
  const path = scout.pathing[0];
  if (path) {
    script.push({
      minute: "01:20",
      action: `Ward the ${path.firstCamp.replace("-", " ")} river entrance`,
      why: `${path.route} in ${path.rate}% of games (${path.count}/${path.games}).`,
    });
  }
  const blood = scout.objectives.firstBlood;
  if (blood.median !== "—") {
    script.push({
      minute: blood.median,
      action: "Expect first blood around now; play the lane with the weaker level 2",
      why: `Median first blood ${blood.median} over ${blood.values.length} games.`,
    });
  }
  const dragon = scout.objectives.firstDragon;
  if (dragon.median !== "—") {
    script.push({
      minute: dragon.median,
      action: "Be in the river with vision before their first dragon",
      why: `First dragon median ${dragon.median}, ${dragon.values.length} games.`,
    });
  }
  const move = scout.objectives.firstMove[0];
  if (move) {
    script.push({
      minute: "09:00",
      action: `Trade ${move.move === "dragon" ? "herald" : "dragon"} if they commit first`,
      why: `They move to ${move.move} first ${move.rate}% of the time.`,
    });
  }
  const baron = scout.objectives.baron;
  if (baron.median !== "—") {
    script.push({
      minute: baron.median,
      action: "Have the baron pit warded and a side lane pushed",
      why: `Baron median ${baron.median}, ${baron.gamesWithBaron} of ${scout.games} games.`,
    });
  }
  return script.sort((a, b) => a.minute.localeCompare(b.minute));
}
