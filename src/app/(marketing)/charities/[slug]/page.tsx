import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getCharityBySlug } from "@/lib/server/data";
import Link from "next/link";

export default async function CharityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const charity = await getCharityBySlug(slug);

  if (!charity) {
    notFound();
  }

  return (
    <div className="page-shell py-16 sm:py-20">
      <div className={`rounded-[2rem] bg-gradient-to-br ${charity.heroGradient} p-8 text-white sm:p-12`}>
        <p className="text-sm uppercase tracking-[0.3em] text-white/70">{charity.category}</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-semibold sm:text-6xl">{charity.name}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-white/82">{charity.summary}</p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="glass-panel p-6">
          <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
            Why members choose this cause
          </p>
          <blockquote className="mt-5 text-2xl leading-tight font-medium text-foreground/85">
            &ldquo;{charity.spotlightQuote}&rdquo;
          </blockquote>
          <div className="mt-8 rounded-3xl bg-white p-5">
            <p className="text-sm text-muted-foreground">Impact metric</p>
            <p className="mt-3 text-3xl font-semibold">{charity.impactMetric}</p>
          </div>
          <div className="mt-4 rounded-3xl bg-white p-5">
            <p className="text-sm text-muted-foreground">Default contribution</p>
            <p className="mt-3 text-3xl font-semibold">{charity.contributionPercentage}%</p>
          </div>
        </div>

        <div className="glass-panel p-6 sm:p-8">
          <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Mission</p>
          <p className="mt-5 text-lg leading-8 text-foreground/86">{charity.mission}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="rounded-full">
              <Link href={`/signup?charity=${charity.id}`}>Choose this charity</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/charities">Back to directory</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
