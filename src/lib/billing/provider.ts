import { PLAN_CATALOG } from "@/lib/constants";
import { isStripeConfigured } from "@/lib/env";
import type {
  BillingCheckoutInput,
  BillingProvider,
} from "@/lib/types";

import { createStripeBillingProvider } from "@/lib/billing/stripe";

function createFallbackBillingProvider(): BillingProvider {
  return {
    async createCheckoutSession(input: BillingCheckoutInput) {
      const plan = PLAN_CATALOG.find((entry) => entry.id === input.plan.id);
      const params = new URLSearchParams({
        mode: "demo",
        plan: plan?.slug ?? input.plan.slug,
        charityId: input.charityId,
      });

      return {
        url: `/dashboard?checkout=${params.toString()}`,
      };
    },
    async createBillingPortalSession() {
      return {
        url: "/dashboard?portal=demo",
      };
    },
  };
}

export function getBillingProvider() {
  if (isStripeConfigured) {
    return createStripeBillingProvider();
  }

  return createFallbackBillingProvider();
}
