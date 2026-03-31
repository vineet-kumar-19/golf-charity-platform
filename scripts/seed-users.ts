import "dotenv/config";

import { env } from "../src/lib/env";
import { charityDirectory } from "../src/lib/demo-data";
import { PLAN_CATALOG } from "../src/lib/constants";
import { createSupabaseAdminClient } from "../src/lib/supabase/admin";

async function upsertUser(input: {
  email: string;
  password: string;
  fullName: string;
  role: "admin" | "subscriber";
  charityId: string;
}) {
  const supabase = createSupabaseAdminClient();
  const created = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      full_name: input.fullName,
    },
  });

  if (created.error || !created.data.user) {
    throw created.error ?? new Error(`Unable to create ${input.email}`);
  }

  await supabase.from("profiles").upsert({
    id: created.data.user.id,
    email: input.email,
    full_name: input.fullName,
    role: input.role,
    selected_charity_id: input.charityId,
    contribution_percentage: 14,
    extra_contribution_percentage: 4,
    country_code: "IN",
  });

  await supabase.from("subscriptions").upsert({
    user_id: created.data.user.id,
    plan_id: PLAN_CATALOG[0].id,
    interval: PLAN_CATALOG[0].interval,
    status: "active",
    amount: PLAN_CATALOG[0].amount,
    currency: PLAN_CATALOG[0].currency,
    contribution_percentage: 14,
    extra_contribution_percentage: 4,
    renewal_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
  });

  await supabase.from("score_entries").upsert(
    [36, 31, 22, 13, 8].map((score, index) => ({
      user_id: created.data.user.id,
      score,
      played_at: new Date(
        Date.now() - index * 1000 * 60 * 60 * 24 * 7,
      ).toISOString().slice(0, 10),
    })),
  );

  return created.data.user.id;
}

async function main() {
  const charityId = charityDirectory[0].id;

  console.log("Seeding sample users...");
  const adminId = await upsertUser({
    email: "admin@fairwayforward.test",
    password: env.adminSeedPassword,
    fullName: "Fairway Admin",
    role: "admin",
    charityId,
  });
  const memberId = await upsertUser({
    email: "member@fairwayforward.test",
    password: env.subscriberSeedPassword,
    fullName: "Fairway Member",
    role: "subscriber",
    charityId,
  });

  console.log("Admin user:", adminId);
  console.log("Subscriber user:", memberId);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
