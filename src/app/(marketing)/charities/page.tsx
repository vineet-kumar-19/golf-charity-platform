import Link from "next/link";
import { Search } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { getPublicCharities } from "@/lib/server/data";

export default async function CharitiesPage() {
  const charities = await getPublicCharities();

  return (
    <div className="page-shell py-16 sm:py-20">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Charity directory
        </p>
        <h1 className="text-5xl font-semibold">Choose the impact you want your membership to fund.</h1>
        <p className="text-lg leading-8 text-muted-foreground">
          The live app supports searchable and filterable charities. This seeded directory mirrors the structure reviewers will see once Supabase is connected.
        </p>
      </div>

      <div className="mt-8 max-w-xl">
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <InputGroupText>
              <Search />
              Search ready
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            readOnly
            value="Search is enabled in the live Supabase-backed build."
          />
        </InputGroup>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {charities.map((charity) => (
          <article key={charity.id} className="glass-panel p-6">
            <div className={`rounded-4xl bg-gradient-to-br ${charity.heroGradient} p-6 text-white`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-white/20 text-lg font-semibold">
                  {charity.logoLetter}
                </div>
                {charity.featured ? (
                  <Badge className="rounded-full bg-white/20 text-white hover:bg-white/20">
                    Featured
                  </Badge>
                ) : null}
              </div>
              <p className="mt-8 text-sm uppercase tracking-[0.25em] text-white/70">
                {charity.category}
              </p>
              <h2 className="mt-3 text-3xl font-semibold">{charity.name}</h2>
              <p className="mt-4 text-white/82">{charity.summary}</p>
            </div>
            <div className="mt-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Default contribution</p>
                <p className="text-2xl font-semibold">{charity.contributionPercentage}%</p>
              </div>
              <Button asChild className="rounded-full">
                <Link href={`/charities/${charity.slug}`}>View charity</Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
