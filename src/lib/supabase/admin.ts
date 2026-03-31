import { createClient } from "@supabase/supabase-js";

import { requireSupabaseAdminEnv } from "@/lib/env";

export function createSupabaseAdminClient() {
  const config = requireSupabaseAdminEnv();

  return createClient(config.url, config.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
