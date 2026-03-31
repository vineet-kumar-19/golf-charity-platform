import { SignupForm } from "@/components/auth/signup-form";
import { ConfigBanner } from "@/components/config-banner";
import { getPlanCatalog, getPublicCharities } from "@/lib/server/data";
import { isSupabaseAdminConfigured } from "@/lib/env";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ charity?: string }>;
}) {
  const [charities, plans, params] = await Promise.all([
    getPublicCharities(),
    Promise.resolve(getPlanCatalog()),
    searchParams,
  ]);

  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="mx-auto max-w-3xl glass-panel p-8 sm:p-10">
        {!isSupabaseAdminConfigured ? (
          <div className="mb-6">
            <ConfigBanner
              title="Admin signup setup required"
              description="This onboarding flow uses the Supabase service role to create seed-friendly accounts and start checkout. Add the environment variables from the README to activate live signup."
            />
          </div>
        ) : null}
        <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Membership onboarding</p>
        <h1 className="mt-4 text-4xl font-semibold">Create your account and choose your cause.</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Signup captures your preferred charity, contribution percentage, and plan in one flow so the checkout session is ready immediately after account creation.
        </p>
        <div className="mt-8">
          <SignupForm
            charities={charities}
            plans={plans}
            initialCharityId={params.charity}
          />
        </div>
      </div>
    </div>
  );
}
