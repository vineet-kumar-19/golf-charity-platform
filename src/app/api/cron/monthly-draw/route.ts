import { NextResponse } from "next/server";

import { simulateDraw } from "@/lib/draw-engine";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createSupabaseAdminClient();
  const drawMonth = new Date().toISOString().slice(0, 7);

  const existing = await supabase
    .from("draws")
    .select("id")
    .eq("draw_month", drawMonth)
    .eq("status", "published")
    .maybeSingle();

  if (existing.data?.id) {
    return NextResponse.json({ ok: true, skipped: true });
  }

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
  const draw = simulateDraw({
    drawId: crypto.randomUUID(),
    drawMonth,
    mode: "algorithmic",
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
    scoresByUser: Object.fromEntries(
      Object.entries(scoresByUser).map(([userId, entries]) => [
        userId,
        (entries ?? []).map((score) => ({
          id: score.id,
          userId: score.user_id,
          score: score.score,
          playedAt: score.played_at,
          createdAt: score.created_at,
        })),
      ]),
    ),
    rolloverFromPrevious: previousDraw.data?.next_rollover_amount ?? 0,
  });

  await supabase.from("draws").insert({
    id: draw.id,
    draw_month: draw.drawMonth,
    mode: draw.mode,
    status: "published",
    winning_numbers: draw.winningNumbers,
    eligible_subscriber_count: draw.eligibleSubscriberCount,
    monthly_equivalent_revenue: draw.monthlyEquivalentRevenue,
    rollover_from_previous: draw.rolloverFromPrevious,
    prize_pool: draw.prizePool,
    prize_breakdown: draw.prizeBreakdown,
    next_rollover_amount: draw.nextRolloverAmount,
    published_at: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, drawId: draw.id });
}
