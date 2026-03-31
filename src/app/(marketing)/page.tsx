import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

import { ConfigBanner } from "@/components/config-banner";
import { Reveal } from "@/components/marketing/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { isSupabaseConfigured } from "@/lib/env";
import {
  getFeaturedCharity,
  getPlanCatalog,
  getPublicCharities,
  getPublishedDrawSpotlight,
} from "@/lib/server/data";
import { marketingNarrative, marketingStats } from "@/lib/demo-data";

export default async function HomePage() {
  const [featuredCharity, charities, drawSpotlight, plans] = await Promise.all([
    getFeaturedCharity(),
    getPublicCharities(),
    getPublishedDrawSpotlight(),
    Promise.resolve(getPlanCatalog()),
  ]);

  return (
    <div className="pb-24">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(181,84,63,0.18),transparent_32%),radial-gradient(circle_at_80%_20%,rgba(36,106,115,0.22),transparent_30%),linear-gradient(135deg,#f7efe8_0%,#fff8f3_55%,#e7d7c8_100%)]" />
        <div className="page-shell relative py-16 sm:py-24 lg:py-32">
          {!isSupabaseConfigured ? (
            <div className="mb-8 max-w-3xl">
              <ConfigBanner
                title="Demo content mode"
                description="The landing page is live with seeded charities and draw examples. Connect Supabase to enable live auth and data. Stripe is optional because this build supports a demo billing flow."
              />
            </div>
          ) : null}

          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <Reveal className="space-y-8">
              <Badge variant="secondary" className="rounded-full px-4 py-1.5">
                Charitable impact. Monthly draw. Premium membership.
              </Badge>
              <div className="space-y-5">
                <p className="max-w-sm text-sm uppercase tracking-[0.3em] text-muted-foreground">
                  {marketingNarrative.name}
                </p>
                <h1 className="max-w-3xl text-5xl leading-none font-semibold sm:text-6xl lg:text-7xl">
                  {marketingNarrative.heroTitle}
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
                  {marketingNarrative.heroBody}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 rounded-full px-6">
                  <Link href="/signup">
                    Join the club
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-12 rounded-full px-6">
                  <Link href="/charities">Explore charities</Link>
                </Button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {marketingStats.map((stat, index) => (
                  <Reveal key={stat.label} delay={index * 0.05} className="glass-panel p-4">
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="mt-3 text-2xl font-semibold">{stat.value}</p>
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="glass-panel noise-mask relative overflow-hidden p-6 sm:p-8">
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-accent/20 blur-3xl" />
              <div className="absolute bottom-0 left-0 h-36 w-36 rounded-full bg-primary/15 blur-3xl" />
              <div className="relative grid gap-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                      Charity spotlight
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold">{featuredCharity.name}</h2>
                  </div>
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground">
                    {featuredCharity.logoLetter}
                  </div>
                </div>
                <div className={`rounded-4xl bg-gradient-to-br ${featuredCharity.heroGradient} p-8 text-white`}>
                  <p className="max-w-sm text-sm uppercase tracking-[0.28em] text-white/75">
                    {featuredCharity.category}
                  </p>
                  <p className="mt-4 max-w-lg text-3xl leading-tight font-semibold">
                    {featuredCharity.impactMetric}
                  </p>
                  <p className="mt-5 max-w-xl text-white/82">{featuredCharity.summary}</p>
                </div>
                <blockquote className="rounded-3xl border border-white/60 bg-white/70 p-5 text-base leading-7 text-foreground/90">
                  &ldquo;{featuredCharity.spotlightQuote}&rdquo;
                </blockquote>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl border border-border/70 bg-white/70 p-5">
                    <p className="text-sm text-muted-foreground">Latest published draw</p>
                    <p className="mt-3 text-2xl font-semibold">
                      {drawSpotlight.drawMonth.replace("-", " / ")}
                    </p>
                    <p className="mt-2 text-muted-foreground">
                      Winning numbers: {drawSpotlight.winningNumbers.join(" - ")}
                    </p>
                  </div>
                  <div className="rounded-3xl border border-border/70 bg-white/70 p-5">
                    <p className="text-sm text-muted-foreground">Active charity options</p>
                    <p className="mt-3 text-2xl font-semibold">{charities.length}</p>
                    <p className="mt-2 text-muted-foreground">
                      Members can filter by cause, country, and featured status.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="page-shell py-16 sm:py-24">
        <Reveal className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
              How membership works
            </p>
            <h2 className="text-4xl font-semibold sm:text-5xl">
              A simple loop: contribute, track, enter, reward.
            </h2>
          </div>
          <div className="grid gap-4">
            {marketingNarrative.monthlyMechanics.map((step, index) => (
              <div key={step} className="glass-panel flex gap-4 p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {index + 1}
                </div>
                <p className="leading-7 text-foreground/85">{step}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="page-shell py-8 sm:py-12">
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 0.08} className="glass-panel p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">
                    {plan.interval}
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold">{plan.name}</h3>
                </div>
                <Badge variant="secondary" className="rounded-full px-3 py-1">
                  {plan.currency}
                </Badge>
              </div>
              <p className="mt-8 text-5xl font-semibold">{plan.amount}</p>
              <p className="mt-2 text-muted-foreground">{plan.description}</p>
              <Separator className="my-6" />
              <Button asChild className="w-full rounded-full">
                <Link href="/signup">Choose {plan.name}</Link>
              </Button>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="page-shell py-16 sm:py-24">
        <div className="glass-panel grid gap-10 p-8 lg:grid-cols-[0.8fr_1.2fr] lg:p-12">
          <Reveal className="space-y-4">
            <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
              Built for trust
            </p>
            <h2 className="text-4xl font-semibold sm:text-5xl">
              Transparent draw logic with clear winner verification.
            </h2>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-white p-5">
              <HeartHandshake className="text-accent" />
              <p className="mt-4 text-lg font-medium">Impact-led signup</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Members choose their charity and set their contribution percentage before they ever think about a prize.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-5">
              <Sparkles className="text-primary" />
              <p className="mt-4 text-lg font-medium">Simulation before publish</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Admins can preview the draw, analyze winners, and confirm the rollover amount before anything goes live.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-5">
              <ShieldCheck className="text-chart-3" />
              <p className="mt-4 text-lg font-medium">Proof and payout workflow</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Every win runs through claim upload, admin review, and payout tracking with audit-friendly statuses.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
