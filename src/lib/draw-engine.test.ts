import assert from "node:assert/strict";
import test from "node:test";

import {
  calculatePrizeBreakdown,
  generateWinningNumbers,
  matchTier,
  simulateDraw,
} from "@/lib/draw-engine";

test("creates stable algorithmic draws for the same seed", () => {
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

test("maps match counts into prize tiers", () => {
  assert.equal(matchTier(5), "match_5");
  assert.equal(matchTier(4), "match_4");
  assert.equal(matchTier(3), "match_3");
  assert.equal(matchTier(2), null);
});

test("rolls over the five-match allocation when there are no jackpot winners", () => {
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

test("simulates prize pool and splits winners equally", () => {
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
});
