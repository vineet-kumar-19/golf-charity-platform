import assert from "node:assert/strict";
import test from "node:test";

import {
  normalizeSubscriptionStatus,
  toMonthlyEquivalentRevenue,
} from "@/lib/subscription-utils";

test("normalizes known statuses and defaults unknown values", () => {
  assert.equal(normalizeSubscriptionStatus("active"), "active");
  assert.equal(normalizeSubscriptionStatus("past_due"), "inactive");
});

test("converts yearly plans to monthly equivalent revenue", () => {
  assert.equal(
    toMonthlyEquivalentRevenue({
      interval: "yearly",
      amount: 300,
    }),
    25,
  );

  assert.equal(
    toMonthlyEquivalentRevenue({
      interval: "monthly",
      amount: 29,
    }),
    29,
  );
});
