"use client";

import { createBrowserClient } from "@supabase/ssr";

import { requireSupabaseEnv } from "@/lib/env";

export function createSupabaseBrowserClient() {
  const config = requireSupabaseEnv();

  return createBrowserClient(config.url, config.anonKey);
}
