import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/types";

export async function requireUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function getCurrentProfileRole(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  return (data?.role as AppRole | undefined) ?? "visitor";
}

export async function requireAdmin() {
  const { supabase, user } = await requireUser();
  const role = await getCurrentProfileRole(user.id);

  if (role !== "admin") {
    redirect("/dashboard");
  }

  return { supabase, user, role };
}

export async function requireActiveSubscription() {
  const { supabase, user } = await requireUser();
  const { data } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!data || data.status !== "active") {
    redirect("/dashboard?subscription=required");
  }

  return { supabase, user, subscription: data };
}
