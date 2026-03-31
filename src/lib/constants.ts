import type { PrizeTier, SubscriptionPlan } from "@/lib/types";

export const APP_NAME = "Fairway Forward";
export const APP_DESCRIPTION =
  "A modern subscription club where every round supports charities and every month unlocks a life-changing draw.";

export const MINIMUM_CONTRIBUTION_PERCENTAGE = 10;
export const MAX_SCORE = 45;
export const MIN_SCORE = 1;
export const SCORES_REQUIRED_FOR_DRAW = 5;

export const DEFAULT_PRIZE_POOL_PERCENTAGE = 0.5;

export const DEFAULT_PRIZE_ALLOCATIONS: Record<PrizeTier, number> = {
  match_5: 0.6,
  match_4: 0.25,
  match_3: 0.15,
};

export const DEFAULT_COUNTRY_CODE = "IN";
export const DEFAULT_CURRENCY = "GBP";

export const PLAN_CATALOG: SubscriptionPlan[] = [
  {
    id: "plan-monthly",
    slug: "monthly",
    name: "Monthly Impact",
    interval: "monthly",
    amount: 29,
    currency: DEFAULT_CURRENCY,
    description:
      "Flexible monthly access with one monthly entry and a built-in charity contribution.",
  },
  {
    id: "plan-yearly",
    slug: "yearly",
    name: "Yearly Impact",
    interval: "yearly",
    amount: 299,
    currency: DEFAULT_CURRENCY,
    description:
      "Best-value annual membership with continuous monthly participation and a lower monthly equivalent.",
  },
];

export const COUNTRY_OPTIONS = [
  { code: "IN", name: "India" },
  { code: "GB", name: "United Kingdom" },
  { code: "AE", name: "United Arab Emirates" },
];
