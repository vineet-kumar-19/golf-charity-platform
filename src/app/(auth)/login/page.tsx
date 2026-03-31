import Link from "next/link";

import { ConfigBanner } from "@/components/config-banner";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/env";

export default function LoginPage() {
  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="mx-auto max-w-xl glass-panel p-8 sm:p-10">
        {!isSupabaseConfigured ? (
          <div className="mb-6">
            <ConfigBanner
              title="Supabase required for live login"
              description="Connect Supabase to enable real authentication. The rest of the experience remains visible so reviewers can inspect the product shape before wiring credentials."
            />
          </div>
        ) : null}
        <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Member access</p>
        <h1 className="mt-4 text-4xl font-semibold">Sign in to your dashboard</h1>
        <p className="mt-3 text-muted-foreground">
          Review subscription status, maintain your latest five scores, upload claim proof, and manage charity participation.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/signup" className="text-foreground underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
