// The champion catalogue used by Draftroom's sample scouting data.
//
// Champion names are Riot Games' property and are used here only to identify champions in
// an analysis tool. No Riot artwork, logo or other asset is used, and this project is not
// endorsed by Riot Games. The ratings below are this project's own editorial sample values
// for an explainable model, not Riot data or official stats.
export const ROLES = ["TOP", "JNG", "MID", "BOT", "SUP"];

const CHAMPION_ROWS = [
  // id, name, roles, damage, scaling, engage, frontline, cc, poke, early
  ["aatrox", "Aatrox", ["TOP"], "AD", 3, 3, 3, 3, 2, 3],
  ["gnar", "Gnar", ["TOP"], "AD", 3, 3, 2, 4, 3, 2],
  ["jax", "Jax", ["TOP", "JNG"], "mixed", 4, 2, 2, 2, 1, 2],
  ["ksante", "K'Sante", ["TOP"], "AD", 4, 5, 5, 5, 2, 1],
  ["renekton", "Renekton", ["TOP"], "AD", 1, 2, 3, 3, 2, 5],
  ["rumble", "Rumble", ["TOP"], "AP", 3, 3, 1, 2, 4, 3],
  ["gragas", "Gragas", ["TOP", "JNG"], "AP", 3, 4, 3, 4, 3, 2],
  ["ornn", "Ornn", ["TOP"], "mixed", 4, 5, 5, 5, 2, 1],
  ["gwen", "Gwen", ["TOP"], "AP", 5, 1, 1, 1, 1, 2],
  ["sejuani", "Sejuani", ["JNG"], "AP", 3, 5, 4, 5, 1, 2],
  ["vi", "Vi", ["JNG"], "AD", 2, 4, 3, 3, 3, 3],
  ["jarvan", "Jarvan IV", ["JNG"], "AD", 2, 4, 3, 4, 2, 4],
  ["nidalee", "Nidalee", ["JNG"], "AP", 3, 1, 1, 1, 4, 4],
  ["lillia", "Lillia", ["JNG"], "AP", 5, 3, 2, 2, 3, 1],
  ["maokai", "Maokai", ["JNG", "SUP"], "AP", 2, 5, 5, 5, 4, 2],
  ["wukong", "Wukong", ["JNG"], "AD", 2, 4, 4, 4, 2, 3],
  ["xin", "Xin Zhao", ["JNG"], "AD", 2, 3, 3, 3, 2, 5],
  ["ivern", "Ivern", ["JNG"], "AP", 3, 2, 1, 1, 3, 2],
  ["azir", "Azir", ["MID"], "AP", 5, 2, 2, 2, 5, 1],
  ["orianna", "Orianna", ["MID"], "AP", 4, 3, 2, 1, 4, 2],
  ["syndra", "Syndra", ["MID"], "AP", 4, 1, 1, 1, 5, 2],
  ["ahri", "Ahri", ["MID"], "AP", 3, 2, 2, 2, 3, 3],
  ["sylas", "Sylas", ["MID"], "AP", 4, 3, 3, 3, 2, 2],
  ["taliyah", "Taliyah", ["MID"], "AP", 3, 3, 2, 2, 4, 3],
  ["hwei", "Hwei", ["MID"], "AP", 4, 2, 1, 1, 5, 2],
  ["yone", "Yone", ["MID"], "mixed", 5, 3, 2, 2, 2, 2],
  ["corki", "Corki", ["MID", "BOT"], "mixed", 4, 1, 1, 1, 4, 3],
  ["ryze", "Ryze", ["MID"], "AP", 4, 2, 2, 2, 3, 1],
  ["jinx", "Jinx", ["BOT"], "AD", 5, 1, 1, 1, 2, 1],
  ["aphelios", "Aphelios", ["BOT"], "AD", 5, 1, 1, 1, 2, 1],
  ["varus", "Varus", ["BOT"], "mixed", 4, 2, 1, 1, 4, 3],
  ["ashe", "Ashe", ["BOT"], "AD", 3, 3, 1, 1, 3, 3],
  ["kaisa", "Kai'Sa", ["BOT"], "mixed", 4, 3, 1, 2, 2, 2],
  ["xayah", "Xayah", ["BOT"], "AD", 4, 1, 1, 2, 3, 3],
  ["kalista", "Kalista", ["BOT"], "AD", 3, 2, 1, 1, 2, 5],
  ["ezreal", "Ezreal", ["BOT"], "mixed", 4, 1, 1, 2, 5, 3],
  ["sivir", "Sivir", ["BOT"], "AD", 4, 1, 1, 2, 3, 2],
  ["rakan", "Rakan", ["SUP"], "AP", 0, 5, 2, 3, 3, 2],
  ["nautilus", "Nautilus", ["SUP"], "AP", 2, 5, 4, 5, 2, 3],
  ["alistar", "Alistar", ["SUP"], "AP", 2, 5, 5, 5, 2, 3],
  ["lulu", "Lulu", ["SUP"], "AP", 3, 2, 1, 1, 3, 3],
  ["renata", "Renata Glasc", ["SUP"], "AP", 3, 3, 2, 2, 3, 2],
  ["rell", "Rell", ["SUP"], "AP", 2, 5, 4, 4, 2, 3],
  ["braum", "Braum", ["SUP"], "AP", 3, 3, 4, 5, 1, 3],
  ["karma", "Karma", ["SUP", "MID"], "AP", 2, 2, 1, 1, 4, 4],
  ["milio", "Milio", ["SUP"], "AP", 3, 1, 1, 1, 3, 3],
];

export const CHAMPIONS = CHAMPION_ROWS.map((row) => {
  const [id, name, roles, damage, scaling, engage, frontline, cc, poke, early] = row;
  return { id, name, roles, damage, scaling, engage, frontline, cc, poke, early };
});

const CHAMPION_BY_ID = new Map(CHAMPIONS.map((champion) => [champion.id, champion]));

export function championById(id) {
  return CHAMPION_BY_ID.get(id) || null;
}

export function championName(id) {
  return CHAMPION_BY_ID.get(id)?.name || id;
}

export function championsForRole(role) {
  return CHAMPIONS.filter((champion) => champion.roles.includes(role));
}

// A small, explicit lane-matchup table for the explainable model. Positive means the first
// champion is favoured in that lane; the values are editorial estimates for the sample.
const MATCHUP_ROWS = [
  ["renekton", "gnar", 2],
  ["ksante", "jax", 2],
  ["gnar", "ksante", 1],
  ["jax", "aatrox", 1],
  ["ornn", "gwen", 2],
  ["gwen", "ksante", 2],
  ["sejuani", "nidalee", 1],
  ["vi", "lillia", 2],
  ["jarvan", "ivern", 2],
  ["maokai", "nidalee", 1],
  ["syndra", "azir", 2],
  ["azir", "orianna", 1],
  ["ahri", "syndra", 1],
  ["hwei", "ryze", 2],
  ["yone", "azir", 1],
  ["corki", "syndra", 1],
  ["jinx", "xayah", 1],
  ["aphelios", "jinx", 1],
  ["kalista", "ezreal", 1],
  ["ashe", "kaisa", 1],
  ["nautilus", "lulu", 2],
  ["rakan", "braum", 1],
  ["alistar", "renata", 1],
  ["rell", "nautilus", 1],
  ["karma", "milio", 1],
];

const MATCHUPS = new Map();
for (const [first, second, value] of MATCHUP_ROWS) {
  MATCHUPS.set(`${first}|${second}`, value);
  MATCHUPS.set(`${second}|${first}`, -value);
}

/** The lane advantage of `first` over `second`, or 0 when the pair is unlisted. */
export function matchupScore(first, second) {
  return MATCHUPS.get(`${first}|${second}`) || 0;
}

export const MATCHUP_PAIRS = MATCHUP_ROWS.length;
