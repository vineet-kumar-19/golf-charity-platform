import { NextResponse } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createSupabaseAdminClient();
  const today = new Date();
  const renewalDueDate = new Date(today);
  renewalDueDate.setDate(today.getDate() + 5);

  await supabase
    .from("subscriptions")
    .update({ status: "renewal_due" })
    .eq("status", "active")
    .lte("renewal_date", renewalDueDate.toISOString())
    .gte("renewal_date", today.toISOString());

  await supabase
    .from("subscriptions")
    .update({ status: "lapsed" })
    .in("status", ["active", "renewal_due"])
    .lt("renewal_date", today.toISOString());

  return NextResponse.json({ ok: true });
}
