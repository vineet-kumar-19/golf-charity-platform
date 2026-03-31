"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { env, isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { getBillingProvider } from "@/lib/billing/provider";
import { requireUser } from "@/lib/auth/guards";
import { scoreEntrySchema } from "@/lib/validation";

async function trimScores(userId: string) {
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("score_entries")
    .select("id")
    .eq("user_id", userId)
    .order("played_at", { ascending: false })
    .order("created_at", { ascending: false });

  const overflow = (data ?? []).slice(5);

  if (overflow.length > 0) {
    await supabase
      .from("score_entries")
      .delete()
      .in(
        "id",
        overflow.map((entry) => entry.id),
      );
  }
}

export async function saveScoreAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const scoreId = String(formData.get("scoreId") ?? "");
  const parsed = scoreEntrySchema.parse({
    score: formData.get("score"),
    playedAt: formData.get("playedAt"),
  });

  if (scoreId) {
    await supabase
      .from("score_entries")
      .update({
        score: parsed.score,
        played_at: parsed.playedAt,
      })
      .eq("id", scoreId)
      .eq("user_id", user.id);
  } else {
    await supabase.from("score_entries").insert({
      user_id: user.id,
      score: parsed.score,
      played_at: parsed.playedAt,
    });
  }

  await trimScores(user.id);
  revalidatePath("/dashboard");
}

export async function deleteScoreAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const scoreId = String(formData.get("scoreId") ?? "");

  if (!scoreId) {
    return;
  }

  await supabase.from("score_entries").delete().eq("id", scoreId).eq("user_id", user.id);
  revalidatePath("/dashboard");
}

export async function submitClaimAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const drawId = String(formData.get("drawId") ?? "");
  const tier = String(formData.get("tier") ?? "match_3");
  const note = String(formData.get("note") ?? "");
  const file = formData.get("proof") as File | null;
  let proofUrl = String(formData.get("proofUrl") ?? "") || null;

  if (isSupabaseConfigured && file && file.size > 0) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const extension = file.name.split(".").pop() || "png";
    const filePath = `${user.id}/${randomUUID()}.${extension}`;
    const { data } = await supabase.storage
      .from("winner-proofs")
      .upload(filePath, bytes, {
        contentType: file.type || "image/png",
        upsert: false,
      });

    if (data?.path) {
      proofUrl = data.path;
    }
  }

  await supabase.from("winner_claims").insert({
    draw_id: drawId,
    user_id: user.id,
    tier,
    note,
    proof_url: proofUrl,
    status: "pending",
    submitted_at: new Date().toISOString(),
  });

  revalidatePath("/dashboard");
}

export async function openBillingPortalAction() {
  const { supabase, user } = await requireUser();
  const returnUrl = `${env.appUrl}/dashboard`;

  if (!isStripeConfigured) {
    const session = await getBillingProvider().createBillingPortalSession({
      customerId: "demo",
      returnUrl,
    });

    redirect(session.url);
  }

  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data?.stripe_customer_id) {
    redirect("/dashboard?portal=unavailable");
  }

  const session = await getBillingProvider().createBillingPortalSession({
    customerId: data.stripe_customer_id,
    returnUrl,
  });

  redirect(session.url);
}
