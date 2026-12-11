// Draft engine checks: order, fearless pool, validation, undo and series flow.
import assert from "node:assert/strict";
import test from "node:test";
import {
  assign,
  bansOf,
  createSeries,
  currentGame,
  DRAFT_ORDER,
  expectedAction,
  fearlessUsed,
  filledRoles,
  fromSummary,
  isAvailable,
  nextGame,
  picksOf,
  resetGame,
  selectGame,
  seriesSummary,
  undo,
} from "../src/draft.js";

// A legal set of picks and bans for each game of a series. Each game uses champions the
// earlier games did not pick, because Fearless removes them.
const GAME_PLANS = [
  {
    blue: [["ksante", "TOP"], ["sejuani", "JNG"], ["azir", "MID"], ["jinx", "BOT"], ["nautilus", "SUP"]],
    red: [["gwen", "TOP"], ["lillia", "JNG"], ["syndra", "MID"], ["xayah", "BOT"], ["lulu", "SUP"]],
    bans: ["ornn", "maokai", "hwei", "varus", "renata", "braum", "aatrox", "vi", "yone", "ezreal"],
  },
  {
    blue: [["renekton", "TOP"], ["jarvan", "JNG"], ["orianna", "MID"], ["ashe", "BOT"], ["rakan", "SUP"]],
    red: [["jax", "TOP"], ["wukong", "JNG"], ["taliyah", "MID"], ["kaisa", "BOT"], ["milio", "SUP"]],
    bans: ["gragas", "ivern", "ryze", "kalista", "karma", "rumble", "xin", "corki", "sivir", "rell"],
  },
  {
    blue: [["gnar", "TOP"], ["xin", "JNG"], ["yone", "MID"], ["ezreal", "BOT"], ["renata", "SUP"]],
    red: [["aatrox", "TOP"], ["nidalee", "JNG"], ["sylas", "MID"], ["sivir", "BOT"], ["braum", "SUP"]],
    bans: ["ksante", "sejuani", "azir", "jinx", "nautilus", "gwen", "lillia", "syndra", "xayah", "lulu"],
  },
];

/** Play out one whole game with a legal draft for that game number. */
function playGame(series, planIndex = series.current) {
  const plan = GAME_PLANS[planIndex % GAME_PLANS.length];
  let banIndex = 0;
  let blueIndex = 0;
  let redIndex = 0;
  while (expectedAction(series)) {
    const step = expectedAction(series);
    let result;
    if (step.type === "ban") {
      const ban = plan.bans[banIndex];
      banIndex += 1;
      result = assign(series, ban);
    } else if (step.side === "blue") {
      const [champion, role] = plan.blue[blueIndex];
      blueIndex += 1;
      result = assign(series, champion, role);
    } else {
      const [champion, role] = plan.red[redIndex];
      redIndex += 1;
      result = assign(series, champion, role);
    }
    assert.ok(result.ok, result.reason);
  }
  return series;
}

test("the draft order is the professional 20-step order", () => {
  assert.equal(DRAFT_ORDER.length, 20);
  assert.equal(DRAFT_ORDER.filter((step) => step.type === "ban").length, 10);
  assert.equal(DRAFT_ORDER.filter((step) => step.type === "pick" && step.side === "blue").length, 5);
  assert.equal(DRAFT_ORDER.filter((step) => step.type === "pick" && step.side === "red").length, 5);
  assert.deepEqual(DRAFT_ORDER.slice(0, 2).map((step) => step.type), ["ban", "ban"]);
});

test("a game fills five picks and five bans per side", () => {
  const series = playGame(createSeries({ length: 3 }));
  const game = currentGame(series);
  assert.equal(game.complete, true);
  assert.equal(expectedAction(series), null);
  assert.equal(picksOf(game, "blue").length, 5);
  assert.equal(picksOf(game, "red").length, 5);
  assert.equal(bansOf(game, "blue").length, 5);
  assert.equal(bansOf(game, "red").length, 5);
  assert.deepEqual([...filledRoles(game, "blue")].sort(), ["BOT", "JNG", "MID", "SUP", "TOP"]);
});

test("fearless removes a champion picked in an earlier game", () => {
  const series = playGame(createSeries({ length: 3 }));
  const result = nextGame(series);
  assert.ok(result.ok, result.reason);
  assert.equal(series.current, 1);
  assert.ok(fearlessUsed(series).has("ksante"));
  assert.equal(isAvailable(series, "ksante"), false);
  // Bans stay open to any champion, so run the ban phase before testing the pick.
  for (let i = 0; i < 6; i += 1) {
    assert.ok(assign(series, GAME_PLANS[2].bans[i]).ok);
  }
  const refused = assign(series, "ksante", "TOP");
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /fearless/i);
});

test("illegal picks are refused without changing the game", () => {
  const series = createSeries({ length: 3 });
  const plan = GAME_PLANS[0];
  for (let i = 0; i < 6; i += 1) {
    assert.ok(assign(series, plan.bans[i]).ok);
  }
  const before = currentGame(series).actions.length;

  const noRole = assign(series, "ksante");
  assert.equal(noRole.ok, false);
  assert.equal(noRole.field, "role");

  const wrongRole = assign(series, "ksante", "BOT");
  assert.equal(wrongRole.ok, false);
  assert.equal(wrongRole.field, "role");

  assert.ok(assign(series, "ksante", "TOP").ok);
  const duplicate = assign(series, "ksante", "JNG");
  assert.equal(duplicate.ok, false);
  assert.match(duplicate.reason, /already/);

  // The next two steps are red picks, so a second red TOP is the refusal to check.
  assert.ok(assign(series, "gwen", "TOP").ok);
  const secondTop = assign(series, "renekton", "TOP");
  assert.equal(secondTop.ok, false);
  assert.match(secondTop.reason, /already has a TOP/);

  assert.equal(currentGame(series).actions.length, before + 2);
});

test("undo removes one action and reopens the step", () => {
  const series = createSeries({ length: 3 });
  assert.ok(assign(series, "ornn").ok);
  assert.equal(currentGame(series).actions.length, 1);
  const undone = undo(series);
  assert.ok(undone.ok);
  assert.equal(currentGame(series).actions.length, 0);
  assert.equal(expectedAction(series).type, "ban");
  assert.equal(undo(series).ok, false);
});

test("a series runs to its format and stops", () => {
  const series = playGame(createSeries({ length: 3 }), 0);
  assert.ok(nextGame(series).ok);
  playGame(series, 1);
  assert.ok(nextGame(series).ok);
  playGame(series, 2);
  const refused = nextGame(series);
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /last game/);
  assert.equal(series.games.length, 3);
});

test("a game cannot advance before it is complete", () => {
  const series = createSeries({ length: 3 });
  const refused = nextGame(series);
  assert.equal(refused.ok, false);
  assert.match(refused.reason, /Finish/);
});

test("reset clears one game and keeps the earlier ones", () => {
  const series = playGame(createSeries({ length: 3 }), 0);
  assert.ok(nextGame(series).ok);
  assert.ok(assign(series, "gragas").ok);
  resetGame(series);
  assert.equal(currentGame(series).actions.length, 0);
  assert.equal(series.games[0].complete, true);
  assert.ok(fearlessUsed(series).has("ksante"));
});

test("selectGame reviews an earlier game", () => {
  const series = playGame(createSeries({ length: 3 }), 0);
  nextGame(series);
  assert.equal(selectGame(series, 0).ok, true);
  assert.equal(series.current, 0);
  assert.equal(selectGame(series, 9).ok, false);
});

test("a series exports and imports with the same picks", () => {
  const series = playGame(createSeries({ length: 3, ourSide: "red", opponent: "MER" }), 0);
  const summary = seriesSummary(series);
  assert.equal(summary.games[0].blue.picks.length, 5);
  const restored = fromSummary(JSON.parse(JSON.stringify(summary)));
  const again = seriesSummary(restored);
  assert.deepEqual(
    again.games[0].blue.picks.map((pick) => pick.champion).sort(),
    summary.games[0].blue.picks.map((pick) => pick.champion).sort(),
  );
  assert.deepEqual(again.games[0].red.bans.sort(), summary.games[0].red.bans.sort());
});

test("a bad import is rejected", () => {
  assert.throws(() => fromSummary({ nope: true }), /not a Draftroom series/);
});
