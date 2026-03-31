"use server";

import { revalidatePath } from "next/cache";

import {
  charitySchema,
  claimReviewSchema,
  drawSimulationSchema,
  payoutSchema,
  scoreEntrySchema,
} from "@/lib/validation";
import { requireAdmin } from "@/lib/auth/guards";
import { simulateDraw } from "@/lib/draw-engine";

export async function saveCharityAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = charitySchema.parse({
    id: formData.get("id"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    mission: formData.get("mission"),
    impactMetric: formData.get("impactMetric"),
    contributionPercentage: formData.get("contributionPercentage"),
    countryCode: formData.get("countryCode"),
    category: formData.get("category"),
    featured: formData.get("featured") === "on",
    spotlightQuote: formData.get("spotlightQuote"),
    heroGradient: formData.get("heroGradient"),
    imageHint: formData.get("imageHint"),
    logoLetter: formData.get("logoLetter"),
  });

  await supabase.from("charities").upsert({
    id: parsed.id,
    slug: parsed.slug,
    name: parsed.name,
    summary: parsed.summary,
    mission: parsed.mission,
    impact_metric: parsed.impactMetric,
    default_contribution_percentage: parsed.contributionPercentage,
    country_code: parsed.countryCode,
    category: parsed.category,
    featured: parsed.featured,
    spotlight_quote: parsed.spotlightQuote,
    hero_gradient: parsed.heroGradient,
    image_hint: parsed.imageHint,
    logo_letter: parsed.logoLetter,
    is_active: true,
  });

  revalidatePath("/admin");
}

export async function simulateDrawAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = drawSimulationSchema.parse({
    drawMonth: formData.get("drawMonth"),
    mode: formData.get("mode"),
    seed: formData.get("seed"),
  });

  const [{ data: subscriptions }, { data: scores }, previousDraw] = await Promise.all([
    supabase.from("subscriptions").select("*").eq("status", "active"),
    supabase.from("score_entries").select("*"),
    supabase
      .from("draws")
      .select("*")
      .eq("status", "published")
      .order("draw_month", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const scoresByUser = Object.groupBy(scores ?? [], (score) => score.user_id);
  const simulated = simulateDraw({
    drawId: crypto.randomUUID(),
    drawMonth: parsed.drawMonth,
    mode: parsed.mode,
    seed: parsed.seed,
    subscriptions:
      subscriptions?.map((subscription) => ({
        id: subscription.user_id,
        planId: subscription.plan_id,
        interval: subscription.interval,
        status: subscription.status,
        amount: subscription.amount,
        currency: subscription.currency,
        renewalDate: subscription.renewal_date,
        contributionPercentage: subscription.contribution_percentage,
        extraContributionPercentage: subscription.extra_contribution_percentage,
      })) ?? [],
    scoresByUser:
      Object.fromEntries(
        Object.entries(scoresByUser).map(([userId, userScores]) => [
          userId,
          (userScores ?? []).map((score) => ({
            id: score.id,
            userId: score.user_id,
            score: score.score,
            playedAt: score.played_at,
            createdAt: score.created_at,
          })),
        ]),
      ) ?? {},
    rolloverFromPrevious: previousDraw.data?.next_rollover_amount ?? 0,
  });

  await supabase.from("draws").upsert({
    id: simulated.id,
    draw_month: simulated.drawMonth,
    mode: simulated.mode,
    status: "simulated",
    winning_numbers: simulated.winningNumbers,
    eligible_subscriber_count: simulated.eligibleSubscriberCount,
    monthly_equivalent_revenue: simulated.monthlyEquivalentRevenue,
    rollover_from_previous: simulated.rolloverFromPrevious,
    prize_pool: simulated.prizePool,
    prize_breakdown: simulated.prizeBreakdown,
    next_rollover_amount: simulated.nextRolloverAmount,
  });

  revalidatePath("/admin");
}

export async function publishDrawAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const drawId = String(formData.get("drawId") ?? "");

  if (!drawId) {
    return;
  }

  await supabase
    .from("draws")
    .update({
      status: "published",
      published_at: new Date().toISOString(),
    })
    .eq("id", drawId);

  revalidatePath("/admin");
}

export async function reviewClaimAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = claimReviewSchema.parse({
    claimId: formData.get("claimId"),
    status: formData.get("status"),
  });

  await supabase
    .from("winner_claims")
    .update({
      status: parsed.status,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", parsed.claimId);

  revalidatePath("/admin");
}

export async function updatePayoutAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = payoutSchema.parse({
    payoutId: formData.get("payoutId"),
    status: formData.get("status"),
  });

  await supabase
    .from("payouts")
    .update({
      status: parsed.status,
      paid_at: parsed.status === "paid" ? new Date().toISOString() : null,
    })
    .eq("id", parsed.payoutId);

  revalidatePath("/admin");
}

export async function updateSubscriptionStatusAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  const status = String(formData.get("status") ?? "inactive");

  if (!subscriptionId) {
    return;
  }

  await supabase
    .from("subscriptions")
    .update({
      status,
    })
    .eq("id", subscriptionId);

  revalidatePath("/admin");
}

export async function adminSaveScoreAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const scoreId = String(formData.get("scoreId") ?? "");
  const userId = String(formData.get("userId") ?? "");
  const parsed = scoreEntrySchema.parse({
    score: formData.get("score"),
    playedAt: formData.get("playedAt"),
  });

  if (!scoreId || !userId) {
    return;
  }

  await supabase
    .from("score_entries")
    .update({
      score: parsed.score,
      played_at: parsed.playedAt,
    })
    .eq("id", scoreId)
    .eq("user_id", userId);

  revalidatePath("/admin");
}

export async function adminDeleteScoreAction(formData: FormData) {
  const { supabase } = await requireAdmin();
  const scoreId = String(formData.get("scoreId") ?? "");

  if (!scoreId) {
    return;
  }

  await supabase.from("score_entries").delete().eq("id", scoreId);
  revalidatePath("/admin");
}
