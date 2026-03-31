import { PLAN_CATALOG } from "@/lib/constants";
import type {
  SubscriptionInterval,
  SubscriptionPlan,
  SubscriptionSnapshot,
  SubscriptionStatus,
} from "@/lib/types";

export function normalizeSubscriptionStatus(input?: string | null) {
  const status = input?.toLowerCase() as SubscriptionStatus | undefined;

  if (
    status === "active" ||
    status === "inactive" ||
    status === "renewal_due" ||
    status === "cancelled" ||
    status === "lapsed"
  ) {
    return status;
  }

  return "inactive";
}

export function toMonthlyEquivalentRevenue(
  planOrSubscription:
    | Pick<SubscriptionPlan, "interval" | "amount">
    | Pick<SubscriptionSnapshot, "interval" | "amount">,
) {
  return planOrSubscription.interval === "yearly"
    ? planOrSubscription.amount / 12
    : planOrSubscription.amount;
}

export function resolvePlanByInterval(interval: SubscriptionInterval) {
  return PLAN_CATALOG.find((plan) => plan.interval === interval) ?? PLAN_CATALOG[0];
}
