// Champions the loaded dataset knows about but the catalogue does not rate.
//
// The sample dataset uses the 46-champion catalogue in data/champions.js, which is what the
// composition model has editorial ratings for. A real dataset (for example one converted from
// the GRID feed) names champions the catalogue has never seen. They are still draftable — a
// coach must be able to ban what the opponent actually picks — but the model has no rating for
// them, so they are marked `unrated` and the panel says how many picks that affects.
import { CHAMPIONS, championById as catalogueChampion, ROLES } from "../data/champions.js";

const extra = new Map();

/** Neutral profile used for a champion without editorial ratings. Every field is the midpoint. */
export const NEUTRAL_PROFILE = { damage: "mixed", scaling: 3, engage: 3, frontline: 3, cc: 3, poke: 3, early: 3 };

/** Register champions a dataset introduced. Ids already in the catalogue are left alone. */
export function registerChampions(list = []) {
  extra.clear();
  for (const champion of list) {
    if (!champion?.id || catalogueChampion(champion.id)) continue;
    extra.set(champion.id, {
      id: champion.id,
      name: champion.name || champion.id,
      roles: champion.roles?.length ? champion.roles : [...ROLES],
      unrated: true,
    });
  }
  return extra.size;
}

/** The catalogue plus whatever the dataset added. */
export function allChampions() {
  return [...CHAMPIONS, ...extra.values()];
}

/** One champion, from the catalogue or the dataset. */
export function lookupChampion(id) {
  return catalogueChampion(id) || extra.get(id) || null;
}

export function extraChampionCount() {
  return extra.size;
}
