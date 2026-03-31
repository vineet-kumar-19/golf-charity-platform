import { NextResponse } from "next/server";

import { env, isStripeConfigured } from "@/lib/env";
import { getBillingProvider } from "@/lib/billing/provider";
import { getEmailProvider } from "@/lib/email/provider";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { resolvePlanByInterval } from "@/lib/subscription-utils";
import { signupSchema } from "@/lib/validation";

function getDemoRenewalDate(interval: "monthly" | "yearly") {
  const renewalDate = new Date();

  if (interval === "yearly") {
    renewalDate.setFullYear(renewalDate.getFullYear() + 1);
  } else {
    renewalDate.setMonth(renewalDate.getMonth() + 1);
  }

  return renewalDate.toISOString();
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = signupSchema.parse(body);
    const supabase = createSupabaseAdminClient();

    const { data: createdUser, error: authError } =
      await supabase.auth.admin.createUser({
        email: payload.email,
        password: payload.password,
        email_confirm: true,
        user_metadata: {
          full_name: payload.fullName,
        },
      });

    if (authError || !createdUser.user) {
      throw authError ?? new Error("Unable to create Supabase user.");
    }

    const plan = resolvePlanByInterval(payload.planInterval);
    const usesDemoBilling = !isStripeConfigured;

    const profileInsert = await supabase.from("profiles").upsert({
      id: createdUser.user.id,
      email: payload.email,
      full_name: payload.fullName,
      role: "subscriber",
      selected_charity_id: payload.charityId,
      contribution_percentage: payload.contributionPercentage,
      extra_contribution_percentage: payload.extraContributionPercentage,
      country_code: "IN",
    });

    if (profileInsert.error) {
      throw profileInsert.error;
    }

    const subscriptionInsert = await supabase.from("subscriptions").insert({
      user_id: createdUser.user.id,
      plan_id: plan.id,
      interval: plan.interval,
      status: usesDemoBilling ? "active" : "inactive",
      amount: plan.amount,
      currency: plan.currency,
      renewal_date: usesDemoBilling ? getDemoRenewalDate(plan.interval) : null,
      contribution_percentage: payload.contributionPercentage,
      extra_contribution_percentage: payload.extraContributionPercentage,
    });

    if (subscriptionInsert.error) {
      throw subscriptionInsert.error;
    }

    await supabase.from("subscription_events").insert({
      user_id: createdUser.user.id,
      event_type: usesDemoBilling
        ? "demo.subscription.activated"
        : "signup.subscription.pending",
      payload: {
        planId: plan.id,
        interval: plan.interval,
        charityId: payload.charityId,
        contributionPercentage: payload.contributionPercentage,
        extraContributionPercentage: payload.extraContributionPercentage,
      },
    });

    const checkoutUrl = (
      await getBillingProvider().createCheckoutSession({
        userId: createdUser.user.id,
        email: payload.email,
        plan,
        charityId: payload.charityId,
        contributionPercentage: payload.contributionPercentage,
        extraContributionPercentage: payload.extraContributionPercentage,
        successUrl: `${env.appUrl}/dashboard?checkout=success`,
        cancelUrl: `${env.appUrl}/signup?checkout=cancelled`,
      })
    ).url;

    void getEmailProvider().send({
      to: payload.email,
      subject: "Welcome to Fairway Forward",
      html: usesDemoBilling
        ? `<p>Welcome, ${payload.fullName}. Your membership is active in demo billing mode and your dashboard is ready.</p>`
        : `<p>Welcome, ${payload.fullName}. Your account is ready and your subscription flow has been prepared.</p>`,
      notificationType: usesDemoBilling
        ? "subscription_started"
        : "signup_welcome",
    });

    return NextResponse.json({
      ok: true,
      checkoutUrl,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Unable to create account.",
      },
      { status: 400 },
    );
  }
}
