import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

import { env, isStripeConfigured, requireStripeEnv } from "@/lib/env";
import { getEmailProvider } from "@/lib/email/provider";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizeSubscriptionStatus } from "@/lib/subscription-utils";

function mapStripeStatus(status?: string | null) {
  switch (status) {
    case "active":
      return "active";
    case "trialing":
      return "active";
    case "past_due":
      return "renewal_due";
    case "unpaid":
      return "lapsed";
    case "canceled":
      return "cancelled";
    default:
      return normalizeSubscriptionStatus(status);
  }
}

export async function POST(request: Request) {
  try {
    if (!isStripeConfigured) {
      return NextResponse.json(
        { error: "Stripe billing is disabled for this deployment." },
        { status: 503 },
      );
    }

    const signature = (await headers()).get("stripe-signature");

    if (!signature || !env.stripeWebhookSecret) {
      return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
    }

    const stripe = new Stripe(requireStripeEnv().secretKey, {
      apiVersion: "2026-03-25.dahlia",
    });
    const body = await request.text();
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.stripeWebhookSecret,
    );

    const supabase = createSupabaseAdminClient();

    if (
      event.type === "checkout.session.completed" &&
      event.data.object.mode === "subscription"
    ) {
      const session = event.data.object;
      const metadata = session.metadata ?? {};
      const userId = metadata.userId;

      if (userId) {
        await supabase
          .from("subscriptions")
          .update({
            status: "active",
            stripe_customer_id: session.customer,
            stripe_subscription_id: session.subscription,
          })
          .eq("user_id", userId);

        await supabase.from("subscription_events").insert({
          user_id: userId,
          event_type: event.type,
          payload: session,
        });

        const { data: profile } = await supabase
          .from("profiles")
          .select("email, full_name")
          .eq("id", userId)
          .single();

        if (profile?.email) {
          void getEmailProvider().send({
            to: profile.email,
            subject: "Your membership is live",
            html: `<p>Hi ${profile.full_name ?? "member"}, your subscription is active and your dashboard is ready.</p>`,
            notificationType: "subscription_started",
          });
        }
      }
    }

    if (event.type.startsWith("customer.subscription.")) {
      const subscription = event.data.object as Stripe.Subscription;
      const status = mapStripeStatus(subscription.status);
      const renewalDate = subscription.items.data[0]?.current_period_end
        ? new Date(
            subscription.items.data[0].current_period_end * 1000,
          ).toISOString()
        : null;

      await supabase
        .from("subscriptions")
        .update({
          status,
          renewal_date: renewalDate,
          stripe_customer_id: subscription.customer,
          stripe_subscription_id: subscription.id,
          amount: (subscription.items.data[0]?.price?.unit_amount ?? 0) / 100,
          currency: subscription.currency?.toUpperCase() ?? "GBP",
        })
        .eq("stripe_subscription_id", subscription.id);

      await supabase.from("subscription_events").insert({
        event_type: event.type,
        payload: subscription,
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Webhook processing failed.",
      },
      { status: 400 },
    );
  }
}
