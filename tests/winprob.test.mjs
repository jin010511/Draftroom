// Win-probability model checks: symmetry, monotonicity, bounds and the explanations.
import assert from "node:assert/strict";
import test from "node:test";
import { draftVerdict, evaluateDraft, MODEL, pickImpact } from "../src/winprob.js";

const BLUE = [
  { role: "TOP", champion: "ksante" },
  { role: "JNG", champion: "sejuani" },
  { role: "MID", champion: "azir" },
  { role: "BOT", champion: "jinx" },
  { role: "SUP", champion: "nautilus" },
];
const RED = [
  { role: "TOP", champion: "gwen" },
  { role: "JNG", champion: "lillia" },
  { role: "MID", champion: "syndra" },
  { role: "BOT", champion: "xayah" },
  { role: "SUP", champion: "lulu" },
];

test("an empty draft sits at even odds", () => {
  const result = evaluateDraft([], []);
  assert.equal(result.percent, 50);
  assert.equal(result.favorite, "blue");
});

test("swapping sides mirrors the probability", () => {
  const forward = evaluateDraft(BLUE, RED);
  const backward = evaluateDraft(RED, BLUE);
  assert.ok(Math.abs(forward.probability + backward.probability - 1) < 0.001);
  assert.equal(forward.favorite === "blue", backward.favorite === "red");
});

test("the output stays inside the model's bounds", () => {
  const stacked = evaluateDraft(BLUE, []);
  assert.ok(stacked.probability <= MODEL.ceiling);
  assert.ok(stacked.probability >= MODEL.floor);
  const many = evaluateDraft(
    [...BLUE, { role: "TOP", champion: "ornn" }, { role: "JNG", champion: "maokai" }],
    [],
  );
  assert.ok(many.probability <= MODEL.ceiling);
});

test("adding a champion to one side moves the number that side's way", () => {
  const before = evaluateDraft([BLUE[0]], [RED[0]]);
  const after = evaluateDraft([BLUE[0], BLUE[1]], [RED[0]]);
  assert.ok(after.probability > before.probability, `${before.percent} → ${after.percent}`);
  const redAdds = evaluateDraft([BLUE[0], BLUE[1]], [RED[0], RED[1]]);
  assert.ok(redAdds.probability < after.probability);
});

test("the result is deterministic", () => {
  const first = evaluateDraft(BLUE, RED);
  const second = evaluateDraft(BLUE, RED);
  assert.deepEqual(first, second);
});

test("the breakdown explains the number with named contributions", () => {
  const result = evaluateDraft(BLUE, RED);
  assert.ok(result.contributions.length >= 4);
  for (const item of result.contributions) {
    assert.equal(typeof item.label, "string");
    assert.equal(typeof item.value, "number");
    assert.ok(item.label.length > 0);
  }
  const top = result.contributions[0];
  assert.ok(Math.abs(top.value) >= Math.abs(result.contributions.at(-1).value));
});

test("a finished draft gets a verdict in words", () => {
  const verdict = draftVerdict(BLUE, RED);
  assert.match(verdict.text, /(Blue|Red) is favoured at \d/);
  assert.ok(["blue", "red"].includes(verdict.side));
});

test("a pick's impact is reported in percentage points", () => {
  const before = evaluateDraft([BLUE[0]], [RED[0]]);
  const after = evaluateDraft([BLUE[0], BLUE[1]], [RED[0]]);
  const impact = pickImpact(before, after);
  assert.ok(impact.delta > 0);
  assert.match(impact.text, /^\+\d+(\.\d)? pp$/);
  assert.equal(impact.direction, "up");
});

test("a missing role costs the incomplete side", () => {
  const four = evaluateDraft(BLUE.slice(0, 4), RED);
  const five = evaluateDraft(BLUE, RED);
  assert.ok(five.probability > four.probability);
});
