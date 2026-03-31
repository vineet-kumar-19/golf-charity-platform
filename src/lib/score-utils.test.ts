import assert from "node:assert/strict";
import test from "node:test";

import { clampToLatestScores, isEligibleForDraw } from "@/lib/score-utils";

test("keeps the latest five scores in reverse chronological order", () => {
  const scores = [
    { score: 10, playedAt: "2026-03-01" },
    { score: 20, playedAt: "2026-03-02" },
    { score: 30, playedAt: "2026-03-03" },
    { score: 40, playedAt: "2026-03-04" },
    { score: 41, playedAt: "2026-03-05" },
    { score: 42, playedAt: "2026-03-06" },
  ];

  assert.deepEqual(clampToLatestScores(scores).map((entry) => entry.score), [
    42, 41, 40, 30, 20,
  ]);
});

test("only marks users eligible once five valid scores are present", () => {
  assert.equal(
    isEligibleForDraw([
      { score: 10 },
      { score: 20 },
      { score: 30 },
      { score: 40 },
      { score: 45 },
    ]),
    true,
  );

  assert.equal(
    isEligibleForDraw([
      { score: 10 },
      { score: 20 },
      { score: 30 },
    ]),
    false,
  );
});
