import { cache } from "react";

import { PLAN_CATALOG } from "@/lib/constants";
import {
  charityDirectory,
  demoAdminData,
  demoDashboardData,
  drawSpotlight,
  featuredCharity,
} from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/env";
import { clampToLatestScores, isEligibleForDraw } from "@/lib/score-utils";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeSubscriptionStatus } from "@/lib/subscription-utils";
import type {
  AdminDashboardData,
  Charity,
  DashboardData,
  DrawSummary,
  ScoreEntry,
  SubscriptionSnapshot,
} from "@/lib/types";

function withFallback<T>(value: T, fallback: T) {
  return value ?? fallback;
}

export const getPublicCharities = cache(async () => {
  if (!isSupabaseConfigured) {
    return charityDirectory;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("charities")
    .select("*")
    .eq("is_active", true)
    .order("featured", { ascending: false })
    .order("name");

  if (!data?.length) {
    return charityDirectory;
  }

  return data.map(
    (charity) =>
      ({
        id: charity.id,
        slug: charity.slug,
        name: charity.name,
        summary: charity.summary,
        mission: charity.mission,
        impactMetric: charity.impact_metric,
        contributionPercentage: charity.default_contribution_percentage,
        countryCode: charity.country_code,
        category: charity.category,
        featured: charity.featured,
        spotlightQuote: charity.spotlight_quote,
        heroGradient: charity.hero_gradient,
        imageHint: charity.image_hint,
        logoLetter: charity.logo_letter,
      }) satisfies Charity,
  );
});

export const getFeaturedCharity = cache(async () => {
  const charities = await getPublicCharities();
  return charities.find((charity) => charity.featured) ?? featuredCharity;
});

export const getCharityBySlug = cache(async (slug: string) => {
  const charities = await getPublicCharities();
  return charities.find((charity) => charity.slug === slug) ?? null;
});

export const getPublishedDrawSpotlight = cache(async () => {
  if (!isSupabaseConfigured) {
    return drawSpotlight;
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("draws")
    .select("*")
    .eq("status", "published")
    .order("draw_month", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) {
    return drawSpotlight;
  }

  return {
    id: data.id,
    drawMonth: data.draw_month,
    mode: data.mode,
    status: data.status,
    winningNumbers: data.winning_numbers ?? [],
    eligibleSubscriberCount: data.eligible_subscriber_count ?? 0,
    monthlyEquivalentRevenue: data.monthly_equivalent_revenue ?? 0,
    rolloverFromPrevious: data.rollover_from_previous ?? 0,
    prizePool: data.prize_pool ?? 0,
    prizeBreakdown: data.prize_breakdown ?? [],
    entries: [],
  } satisfies DrawSummary;
});

async function getDashboardSubscription(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    planId: data.plan_id,
    interval: data.interval,
    status: normalizeSubscriptionStatus(data.status),
    amount: data.amount,
    currency: data.currency,
    renewalDate: data.renewal_date,
    contributionPercentage: data.contribution_percentage,
    extraContributionPercentage: data.extra_contribution_percentage,
    stripeCustomerId: data.stripe_customer_id,
    stripeSubscriptionId: data.stripe_subscription_id,
  } satisfies SubscriptionSnapshot;
}

async function getDashboardScores(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("score_entries")
    .select("*")
    .eq("user_id", userId)
    .order("played_at", { ascending: false });

  return (data ?? []).map(
    (score) =>
      ({
        id: score.id,
        userId: score.user_id,
        score: score.score,
        playedAt: score.played_at,
        createdAt: score.created_at,
      }) satisfies ScoreEntry,
  );
}

export async function getDashboardData(userId: string) {
  if (!isSupabaseConfigured) {
    return demoDashboardData;
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: profile }, subscription, scores] = await Promise.all([
    supabase.from("profiles").select("*, charities(name)").eq("id", userId).single(),
    getDashboardSubscription(userId),
    getDashboardScores(userId),
  ]);

  const latestScores = clampToLatestScores(scores);
  const payouts =
    (
      await supabase
        .from("payouts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
    ).data ?? [];

  return {
    profile: {
      id: profile?.id ?? demoDashboardData.profile.id,
      email: profile?.email ?? demoDashboardData.profile.email,
      fullName: profile?.full_name ?? demoDashboardData.profile.fullName,
      role: profile?.role ?? demoDashboardData.profile.role,
      charityId: profile?.selected_charity_id ?? null,
      charityName: profile?.charities?.name ?? null,
      contributionPercentage:
        profile?.contribution_percentage ??
        demoDashboardData.profile.contributionPercentage,
      extraContributionPercentage:
        profile?.extra_contribution_percentage ??
        demoDashboardData.profile.extraContributionPercentage,
    },
    subscription,
    scores: latestScores,
    participation: {
      eligibleForNextDraw:
        Boolean(subscription?.status === "active") && isEligibleForDraw(latestScores),
      drawMonth: new Date().toISOString().slice(0, 7),
      lastPublishedDrawMonth: drawSpotlight.drawMonth,
      currentNumbers: latestScores.map((score) => score.score),
      totalEntries: withFallback(profile?.total_entries, 0),
      totalWins: withFallback(profile?.total_wins, 0),
    },
    winnings: {
      totalWon: payouts.reduce((total, payout) => total + (payout.amount ?? 0), 0),
      pendingPayouts: payouts
        .filter((payout) => payout.status === "pending")
        .reduce((total, payout) => total + (payout.amount ?? 0), 0),
      lastWinTier: null,
      payouts: payouts.map((payout) => ({
        id: payout.id,
        claimId: payout.claim_id,
        amount: payout.amount,
        currency: payout.currency,
        status: payout.status,
        paidAt: payout.paid_at,
      })),
    },
  } satisfies DashboardData;
}

export async function getAdminDashboardData() {
  if (!isSupabaseConfigured) {
    return demoAdminData;
  }

  const supabase = await createSupabaseServerClient();
  const [
    { count: totalUsers },
    { count: activeSubscribers },
    { data: claims },
    { data: draws },
    { data: profiles },
    charities,
  ] = await Promise.all([
    supabase.from("profiles").select("*", { head: true, count: "exact" }),
    supabase
      .from("subscriptions")
      .select("*", { head: true, count: "exact" })
      .eq("status", "active"),
    supabase.from("winner_claims").select("*").order("submitted_at", { ascending: false }),
    supabase.from("draws").select("*").order("draw_month", { ascending: false }).limit(8),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(20),
    getPublicCharities(),
  ]);

  const revenue = draws?.reduce(
    (total, draw) => total + (draw.monthly_equivalent_revenue ?? 0),
    0,
  );
  const prizePool = draws?.reduce((total, draw) => total + (draw.prize_pool ?? 0), 0);

  return {
    analytics: {
      totalUsers: totalUsers ?? 0,
      activeSubscribers: activeSubscribers ?? 0,
      monthlyEquivalentRevenue: revenue ?? 0,
      totalPrizePool: prizePool ?? 0,
      totalCharityContributions: Math.round((revenue ?? 0) * 0.18),
      drawsPublished: draws?.length ?? 0,
      pendingClaims: claims?.filter((claim) => claim.status === "pending").length ?? 0,
    },
    charities,
    subscriptions: [],
    draws:
      draws?.map(
        (draw) =>
          ({
            id: draw.id,
            drawMonth: draw.draw_month,
            mode: draw.mode,
            status: draw.status,
            winningNumbers: draw.winning_numbers ?? [],
            eligibleSubscriberCount: draw.eligible_subscriber_count ?? 0,
            monthlyEquivalentRevenue: draw.monthly_equivalent_revenue ?? 0,
            rolloverFromPrevious: draw.rollover_from_previous ?? 0,
            prizePool: draw.prize_pool ?? 0,
            prizeBreakdown: draw.prize_breakdown ?? [],
            entries: [],
          }) satisfies DrawSummary,
      ) ?? [],
    claims:
      claims?.map((claim) => ({
        id: claim.id,
        drawId: claim.draw_id,
        userId: claim.user_id,
        tier: claim.tier,
        status: claim.status,
        proofUrl: claim.proof_url,
        note: claim.note,
        submittedAt: claim.submitted_at,
      })) ?? [],
    recentScores:
      (
        await supabase
          .from("score_entries")
          .select("*")
          .order("played_at", { ascending: false })
          .limit(20)
      ).data?.map((score) => ({
        id: score.id,
        userId: score.user_id,
        score: score.score,
        playedAt: score.played_at,
        createdAt: score.created_at,
      })) ?? [],
    users:
      profiles?.map((profile) => ({
        id: profile.id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role,
        subscriptionStatus: null,
      })) ?? [],
  } satisfies AdminDashboardData;
}

export function getPlanCatalog() {
  return PLAN_CATALOG;
}
