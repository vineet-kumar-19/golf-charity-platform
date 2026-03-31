const trim = (value?: string | null) => value?.trim() || undefined;
const isEnabled = (value?: string | null) =>
  value?.trim().toLowerCase() === "true";

export const env = {
  appUrl: trim(process.env.NEXT_PUBLIC_APP_URL) ?? "http://localhost:3000",
  supabaseUrl: trim(process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: trim(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  supabaseServiceRoleKey: trim(process.env.SUPABASE_SERVICE_ROLE_KEY),
  enableStripeBilling: isEnabled(process.env.ENABLE_STRIPE_BILLING),
  stripeSecretKey: trim(process.env.STRIPE_SECRET_KEY),
  stripeWebhookSecret: trim(process.env.STRIPE_WEBHOOK_SECRET),
  stripeMonthlyPriceId: trim(process.env.STRIPE_PRICE_MONTHLY),
  stripeYearlyPriceId: trim(process.env.STRIPE_PRICE_YEARLY),
  resendApiKey: trim(process.env.RESEND_API_KEY),
  resendFromEmail: trim(process.env.RESEND_FROM_EMAIL),
  adminSeedPassword:
    trim(process.env.SEED_ADMIN_PASSWORD) ?? "Admin123!ChangeMe",
  subscriberSeedPassword:
    trim(process.env.SEED_SUBSCRIBER_PASSWORD) ?? "Member123!ChangeMe",
  algorithmicDrawSalt:
    trim(process.env.DRAW_ALGORITHM_SALT) ?? "golf-charity-v1",
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && env.supabaseAnonKey,
);

export const isSupabaseAdminConfigured = Boolean(
  isSupabaseConfigured && env.supabaseServiceRoleKey,
);

export const isStripeConfigured = Boolean(
  env.enableStripeBilling &&
    env.stripeSecretKey &&
    env.stripeMonthlyPriceId &&
    env.stripeYearlyPriceId &&
    env.appUrl,
);

export const isResendConfigured = Boolean(
  env.resendApiKey && env.resendFromEmail,
);

export function requireSupabaseEnv() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return {
    url: env.supabaseUrl!,
    anonKey: env.supabaseAnonKey!,
  };
}

export function requireSupabaseAdminEnv() {
  const base = requireSupabaseEnv();

  if (!env.supabaseServiceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for admin setup and signup automation.",
    );
  }

  return {
    ...base,
    serviceRoleKey: env.supabaseServiceRoleKey,
  };
}

export function requireStripeEnv() {
  if (!env.enableStripeBilling) {
    throw new Error(
      "Stripe billing is disabled. Set ENABLE_STRIPE_BILLING=true to enable it.",
    );
  }

  if (!env.stripeSecretKey) {
    throw new Error("STRIPE_SECRET_KEY is missing.");
  }

  if (!env.stripeMonthlyPriceId || !env.stripeYearlyPriceId) {
    throw new Error(
      "Stripe price ids are missing. Set STRIPE_PRICE_MONTHLY and STRIPE_PRICE_YEARLY.",
    );
  }

  return {
    secretKey: env.stripeSecretKey,
    monthlyPriceId: env.stripeMonthlyPriceId,
    yearlyPriceId: env.stripeYearlyPriceId,
  };
}
