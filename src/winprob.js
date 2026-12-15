// An explainable draft win-probability model.
//
// This is not a trained model and does not claim to be one. It scores each composition from
// champion ratings (engage, frontline, crowd control, poke, scaling, early game), the lane
// matchups in data/champions.js, damage balance and two synergy terms, then maps the score
// difference through a logistic curve. Every number it shows can be traced to a champion
// rating, which is what a coach needs to argue with it. The weights are editorial; the tests
// check the behaviour a coach expects (symmetry, monotonicity, bounded output).
import { matchupScore, ROLES } from "../data/champions.js";
import { lookupChampion, NEUTRAL_PROFILE } from "./registry.js";

export const MODEL = {
  version: "1.0",
  scale: 13,
  weights: {
    lane: 1.0,
    engage: 1.15,
    frontline: 0.95,
    cc: 0.8,
    poke: 0.6,
    scaling: 0.9,
    early: 0.7,
    synergy: 1.0,
    balance: 1.2,
    missingRole: 2.5,
  },
  floor: 0.05,
  ceiling: 0.95,
};

const ROLE_LABELS = { TOP: "top", JNG: "jungle", MID: "mid", BOT: "bot", SUP: "support" };

function profile(picks) {
  const byRole = new Map();
  for (const pick of picks) {
    const champion = lookupChampion(pick.champion);
    if (champion && pick.role && ROLES.includes(pick.role)) {
      // A champion the catalogue does not rate keeps its identity and takes the neutral profile,
      // so the board still shows it and the result reports how many picks were unrated.
      byRole.set(pick.role, champion.unrated ? { ...NEUTRAL_PROFILE, ...champion } : champion);
    }
  }
  const champions = [...byRole.values()];
  const sum = (field) => champions.reduce((total, champion) => total + champion[field], 0);
  const unrated = champions.filter((champion) => champion.unrated).length;
  const ap = champions.filter((champion) => champion.damage === "AP").length;
  const ad = champions.filter((champion) => champion.damage === "AD").length;
  const physical = champions.filter((champion) => champion.damage === "mixed").length;
  return {
    byRole,
    champions,
    engage: sum("engage"),
    frontline: sum("frontline"),
    cc: sum("cc"),
    poke: sum("poke"),
    scaling: sum("scaling"),
    early: sum("early"),
    apShare: champions.length ? (ap + physical * 0.5) / champions.length : 0.5,
    count: champions.length,
    unrated,
  };
}

function damageBalance(profileValue) {
  // A team with no magic damage or no physical damage is easier to itemise against.
  const ap = profileValue.apShare;
  return -Math.abs(ap - 0.45) * 4;
}

function synergy(profileValue) {
  let value = 0;
  // Engage without follow-up damage is a pick without a payoff.
  if (profileValue.engage >= 12 && profileValue.scaling >= 14) {
    value += 1.5;
  }
  // Pure poke with no way to start a fight loses to a hard engage.
  if (profileValue.poke >= 16 && profileValue.engage <= 7) {
    value -= 1.2;
  }
  // A full frontline lets a scaling carry play the game.
  if (profileValue.frontline >= 14 && profileValue.scaling >= 15) {
    value += 1.0;
  }
  return value;
}

/**
 * Score one draft.
 *
 * @param {Array<{role: string, champion: string}>} bluePicks
 * @param {Array<{role: string, champion: string}>} redPicks
 * @returns {object} Both scores, the probability, and the contributions behind it.
 */
export function evaluateDraft(bluePicks = [], redPicks = []) {
  const blue = profile(bluePicks);
  const red = profile(redPicks);
  const contributions = [];
  const add = (label, value) => {
    if (value !== 0) {
      contributions.push({ label, value });
    }
  };

  let lane = 0;
  for (const role of ROLES) {
    const blueChampion = blue.byRole.get(role);
    const redChampion = red.byRole.get(role);
    if (blueChampion && redChampion) {
      const edge = matchupScore(blueChampion.id, redChampion.id);
      lane += edge;
      add(`Lane ${ROLE_LABELS[role]}: ${blueChampion.name} vs ${redChampion.name}`, edge * MODEL.weights.lane);
    }
  }

  // Early in the draft one pick should not swing the number as much as a finished
  // composition does, so the composition terms are scaled by how complete the smaller
  // side is. A side with a champion the other side has not answered yet still gets a
  // small edge from the count term.
  const completion = Math.min(blue.count, red.count) / 5;

  const feature = (field, label, weight = MODEL.weights[field]) => {
    const value = (blue[field] - red[field]) * weight * completion;
    add(label, value);
    return value;
  };

  const score =
    lane * MODEL.weights.lane
    + feature("engage", "Engage")
    + feature("frontline", "Frontline")
    + feature("cc", "Crowd control")
    + feature("poke", "Poke")
    + feature("scaling", "Scaling")
    + feature("early", "Early game")
    + (damageBalance(blue) - damageBalance(red)) * MODEL.weights.balance * completion
    + (synergy(blue) - synergy(red)) * MODEL.weights.synergy * completion
    + (blue.count - red.count) * MODEL.weights.missingRole;

  const margin = score;
  const raw = 1 / (1 + Math.exp(-margin / MODEL.scale));
  const probability = Math.min(MODEL.ceiling, Math.max(MODEL.floor, raw));
  contributions.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  return {
    blue,
    red,
    score,
    probability,
    percent: Math.round(probability * 1000) / 10,
    favorite: probability >= 0.5 ? "blue" : "red",
    contributions: contributions.slice(0, 8),
    unrated: blue.unrated + red.unrated,
    model: { version: MODEL.version, scale: MODEL.scale },
  };
}

/** The winner of a finished draft, by the model, with the biggest reasons. */
export function draftVerdict(bluePicks, redPicks) {
  const result = evaluateDraft(bluePicks, redPicks);
  const side = result.favorite;
  return {
    ...result,
    side,
    text:
      `${side === "blue" ? "Blue" : "Red"} is favoured at ${side === "blue" ? result.percent : Math.round((1 - result.probability) * 1000) / 10}%` +
      (result.contributions.length ? `: ${result.contributions.slice(0, 3).map((item) => item.label).join(", ")}.` : "."),
  };
}

/** The probability change a single pick made, for the live draft panel. */
export function pickImpact(before, after) {
  const delta = Math.round((after.probability - before.probability) * 1000) / 10;
  return {
    delta,
    direction: delta > 0 ? "up" : delta < 0 ? "down" : "flat",
    text: `${delta > 0 ? "+" : ""}${delta} pp`,
  };
}
