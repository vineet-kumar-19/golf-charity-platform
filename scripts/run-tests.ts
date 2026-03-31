import assert from "node:assert/strict";

import {
  calculatePrizeBreakdown,
  generateWinningNumbers,
  matchTier,
  simulateDraw,
} from "../src/lib/draw-engine";
import { clampToLatestScores, isEligibleForDraw } from "../src/lib/score-utils";
import {
  normalizeSubscriptionStatus,
  toMonthlyEquivalentRevenue,
} from "../src/lib/subscription-utils";

function run(name: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    console.error(`FAIL ${name}`);
    throw error;
  }
}

run("score trimming keeps the latest five entries", () => {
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

run("draw eligibility requires five valid scores", () => {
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
  assert.equal(isEligibleForDraw([{ score: 10 }, { score: 20 }]), false);
});

run("subscription status normalization is stable", () => {
  assert.equal(normalizeSubscriptionStatus("active"), "active");
  assert.equal(normalizeSubscriptionStatus("unknown"), "inactive");
  assert.equal(
    toMonthlyEquivalentRevenue({
      interval: "yearly",
      amount: 300,
    }),
    25,
  );
});

run("algorithmic draws are deterministic", () => {
  const first = generateWinningNumbers({
    mode: "algorithmic",
    drawMonth: "2026-04",
    seed: "alpha",
  });
  const second = generateWinningNumbers({
    mode: "algorithmic",
    drawMonth: "2026-04",
    seed: "alpha",
  });

  assert.deepEqual(first, second);
});

run("jackpot allocation rolls over when there is no five-match winner", () => {
  const payout = calculatePrizeBreakdown({
    prizePool: 1000,
    entries: [
      {
        userId: "user-1",
        scores: [1, 2, 3, 4, 5],
        matchedCount: 4,
        winningNumbers: [1, 2, 3, 4, 10],
        tier: "match_4",
      },
    ],
  });

  assert.equal(payout.rolloverAmount, 600);
});

run("simulated draws produce a breakdown", () => {
  const draw = simulateDraw({
    drawId: "draw-1",
    drawMonth: "2026-04",
    mode: "algorithmic",
    seed: "beta",
    subscriptions: [
      {
        id: "user-1",
        planId: "plan-monthly",
        interval: "monthly",
        status: "active",
        amount: 30,
        currency: "GBP",
        renewalDate: null,
        contributionPercentage: 10,
        extraContributionPercentage: 0,
      },
      {
        id: "user-2",
        planId: "plan-monthly",
        interval: "monthly",
        status: "active",
        amount: 30,
        currency: "GBP",
        renewalDate: null,
        contributionPercentage: 10,
        extraContributionPercentage: 0,
      },
    ],
    scoresByUser: {
      "user-1": [
        { id: "1", userId: "user-1", score: 1, playedAt: "2026-03-01" },
        { id: "2", userId: "user-1", score: 2, playedAt: "2026-03-02" },
        { id: "3", userId: "user-1", score: 3, playedAt: "2026-03-03" },
        { id: "4", userId: "user-1", score: 4, playedAt: "2026-03-04" },
        { id: "5", userId: "user-1", score: 5, playedAt: "2026-03-05" },
      ],
      "user-2": [
        { id: "6", userId: "user-2", score: 6, playedAt: "2026-03-01" },
        { id: "7", userId: "user-2", score: 7, playedAt: "2026-03-02" },
        { id: "8", userId: "user-2", score: 8, playedAt: "2026-03-03" },
        { id: "9", userId: "user-2", score: 9, playedAt: "2026-03-04" },
        { id: "10", userId: "user-2", score: 10, playedAt: "2026-03-05" },
      ],
    },
    rolloverFromPrevious: 100,
  });

  assert.equal(draw.prizePool, 130);
  assert.equal(draw.prizeBreakdown.length, 3);
  assert.equal(matchTier(2), null);
});
