import Stripe from "stripe";

import { requireStripeEnv } from "@/lib/env";
import type {
  BillingCheckoutInput,
  BillingPortalInput,
  BillingProvider,
} from "@/lib/types";

let stripeClient: Stripe | null = null;

function getStripeClient() {
  if (!stripeClient) {
    const { secretKey } = requireStripeEnv();
    stripeClient = new Stripe(secretKey, {
      apiVersion: "2026-03-25.dahlia",
    });
  }

  return stripeClient;
}

export function createStripeBillingProvider(): BillingProvider {
  return {
    async createCheckoutSession(input: BillingCheckoutInput) {
      const config = requireStripeEnv();
      const stripe = getStripeClient();
      const priceId =
        input.plan.interval === "yearly"
          ? config.yearlyPriceId
          : config.monthlyPriceId;

      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer_email: input.email,
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: input.successUrl,
        cancel_url: input.cancelUrl,
        metadata: {
          userId: input.userId,
          charityId: input.charityId,
          contributionPercentage: String(input.contributionPercentage),
          extraContributionPercentage: String(
            input.extraContributionPercentage,
          ),
          planId: input.plan.id,
        },
      });

      if (!session.url) {
        throw new Error("Stripe did not return a checkout url.");
      }

      return { url: session.url };
    },
    async createBillingPortalSession(input: BillingPortalInput) {
      const stripe = getStripeClient();
      const session = await stripe.billingPortal.sessions.create({
        customer: input.customerId,
        return_url: input.returnUrl,
      });

      return { url: session.url };
    },
  };
}

export { getStripeClient };
