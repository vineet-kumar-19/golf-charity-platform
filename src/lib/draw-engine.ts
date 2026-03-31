import { createHash, randomInt } from "node:crypto";

import {
  DEFAULT_PRIZE_ALLOCATIONS,
  DEFAULT_PRIZE_POOL_PERCENTAGE,
  MAX_SCORE,
  MIN_SCORE,
} from "@/lib/constants";
import { env } from "@/lib/env";
import {
  clampToLatestScores,
  ensureScoreWithinRange,
  isEligibleForDraw,
} from "@/lib/score-utils";
import { toMonthlyEquivalentRevenue } from "@/lib/subscription-utils";
import type {
  DrawEntrySnapshot,
  DrawMode,
  DrawPrizeBreakdown,
  DrawSummary,
  PrizeTier,
  ScoreEntry,
  SubscriptionSnapshot,
} from "@/lib/types";

export function sanitizeWinningNumbers(numbers: number[]) {
  const unique = [...new Set(numbers)].sort((left, right) => left - right);

  if (unique.length !== 5) {
    throw new Error("A draw must contain exactly 5 unique numbers.");
  }

  unique.forEach(ensureScoreWithinRange);
  return unique;
}

function randomNumbers() {
  const set = new Set<number>();

  while (set.size < 5) {
    set.add(randomInt(MIN_SCORE, MAX_SCORE + 1));
  }

  return [...set].sort((left, right) => left - right);
}

function deterministicNumbers(seed: string) {
  const set = new Set<number>();
  let index = 0;

  while (set.size < 5) {
    const hash = createHash("sha256")
      .update(`${env.algorithmicDrawSalt}:${seed}:${index}`)
      .digest("hex");
    const slice = Number.parseInt(hash.slice(0, 8), 16);
    const value = (slice % MAX_SCORE) + 1;

    if (value >= MIN_SCORE && value <= MAX_SCORE) {
      set.add(value);
    }

    index += 1;
  }

  return [...set].sort((left, right) => left - right);
}

export function generateWinningNumbers(input: {
  mode: DrawMode;
  drawMonth: string;
  seed?: string | null;
}) {
  if (input.mode === "random") {
    return randomNumbers();
  }

  return deterministicNumbers(`${input.drawMonth}:${input.seed ?? "default"}`);
}

export function matchTier(matchCount: number): PrizeTier | null {
  if (matchCount === 5) return "match_5";
  if (matchCount === 4) return "match_4";
  if (matchCount === 3) return "match_3";

  return null;
}

export function buildEntrySnapshot(
  userId: string,
  scores: ScoreEntry[],
  winningNumbers: number[],
) {
  const latestScores = clampToLatestScores(scores).map(({ score }) => score);
  const matchCount = latestScores.filter((score) =>
    winningNumbers.includes(score),
  ).length;

  return {
    userId,
    scores: latestScores,
    matchedCount: matchCount,
    winningNumbers,
    tier: matchTier(matchCount),
  } satisfies DrawEntrySnapshot;
}

export function calculatePrizePool(input: {
  activeSubscriptions: Array<Pick<SubscriptionSnapshot, "interval" | "amount">>;
  rolloverFromPrevious?: number;
  prizePoolPercentage?: number;
}) {
  const monthlyEquivalentRevenue = input.activeSubscriptions.reduce(
    (total, subscription) => total + toMonthlyEquivalentRevenue(subscription),
    0,
  );
  const rollover = input.rolloverFromPrevious ?? 0;
  const prizePool =
    monthlyEquivalentRevenue *
      (input.prizePoolPercentage ?? DEFAULT_PRIZE_POOL_PERCENTAGE) +
    rollover;

  return {
    monthlyEquivalentRevenue,
    rollover,
    prizePool,
  };
}

export function calculatePrizeBreakdown(input: {
  prizePool: number;
  entries: DrawEntrySnapshot[];
}) {
  const tiers: PrizeTier[] = ["match_5", "match_4", "match_3"];
  const breakdown: DrawPrizeBreakdown[] = tiers.map((tier) => {
    const winners = input.entries.filter((entry) => entry.tier === tier);
    const allocation = Number(
      (input.prizePool * DEFAULT_PRIZE_ALLOCATIONS[tier]).toFixed(2),
    );
    const prizePerWinner =
      winners.length > 0 ? Number((allocation / winners.length).toFixed(2)) : 0;

    return {
      tier,
      allocation,
      winnerCount: winners.length,
      prizePerWinner,
    };
  });

  const fiveMatch = breakdown.find((entry) => entry.tier === "match_5");
  const rolloverAmount =
    fiveMatch && fiveMatch.winnerCount === 0 ? fiveMatch.allocation : 0;

  return {
    breakdown,
    rolloverAmount,
  };
}

export function simulateDraw(input: {
  drawId: string;
  drawMonth: string;
  mode: DrawMode;
  seed?: string | null;
  subscriptions: SubscriptionSnapshot[];
  scoresByUser: Record<string, ScoreEntry[]>;
  rolloverFromPrevious?: number;
}) {
  const winningNumbers = generateWinningNumbers({
    mode: input.mode,
    drawMonth: input.drawMonth,
    seed: input.seed,
  });

  const eligibleSubscriptions = input.subscriptions.filter(
    (subscription) =>
      subscription.status === "active" &&
      isEligibleForDraw(input.scoresByUser[subscription.id] ?? []),
  );

  const entries = eligibleSubscriptions.map((subscription) =>
    buildEntrySnapshot(
      subscription.id,
      input.scoresByUser[subscription.id] ?? [],
      winningNumbers,
    ),
  );

  const prizePool = calculatePrizePool({
    activeSubscriptions: eligibleSubscriptions,
    rolloverFromPrevious: input.rolloverFromPrevious,
  });
  const payout = calculatePrizeBreakdown({
    prizePool: prizePool.prizePool,
    entries,
  });

  return {
    id: input.drawId,
    drawMonth: input.drawMonth,
    mode: input.mode,
    status: "simulated",
    winningNumbers,
    eligibleSubscriberCount: eligibleSubscriptions.length,
    monthlyEquivalentRevenue: Number(
      prizePool.monthlyEquivalentRevenue.toFixed(2),
    ),
    rolloverFromPrevious: Number(prizePool.rollover.toFixed(2)),
    prizePool: Number(prizePool.prizePool.toFixed(2)),
    prizeBreakdown: payout.breakdown,
    entries,
    nextRolloverAmount: Number(payout.rolloverAmount.toFixed(2)),
  } satisfies DrawSummary & { nextRolloverAmount: number };
}
