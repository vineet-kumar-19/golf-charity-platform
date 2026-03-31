import {
  deleteScoreAction,
  openBillingPortalAction,
  saveScoreAction,
  submitClaimAction,
} from "@/lib/actions/member";
import { requireUser } from "@/lib/auth/guards";
import { WorkspaceShell } from "@/components/workspace-shell";
import { ConfigBanner } from "@/components/config-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { demoDashboardData, drawSpotlight } from "@/lib/demo-data";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { getDashboardData } from "@/lib/server/data";
import Link from "next/link";

export default async function DashboardPage() {
  const isLive = isSupabaseConfigured;
  const usesDemoBilling = !isStripeConfigured;
  const data = isLive
    ? await (async () => {
        const { user } = await requireUser();
        return getDashboardData(user.id);
      })()
    : demoDashboardData;

  return (
    <WorkspaceShell
      section="dashboard"
      title="Subscriber dashboard"
      description="Track your subscription, keep your last five scores current, and watch how your participation converts into entries and payouts."
    >
      {!isLive ? (
        <div className="mb-6">
          <ConfigBanner
            title="Demo workspace mode"
            description="This dashboard is rendering seeded data until Supabase auth is connected."
          />
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-5">
          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
                  Subscription status
                </p>
                <h1 className="mt-3 text-4xl font-semibold capitalize">
                  {data.subscription?.status ?? "inactive"}
                </h1>
              </div>
              <Badge className="rounded-full px-3 py-1 capitalize">
                {data.subscription?.interval ?? "monthly"} plan
              </Badge>
            </div>
            <p className="mt-4 text-muted-foreground">
              Renewal date: {data.subscription?.renewalDate ?? "Pending checkout"}
            </p>
            {isLive && usesDemoBilling ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Demo billing is enabled for this deployment, so membership changes stay inside the app instead of opening Stripe.
              </p>
            ) : null}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <form action={isLive ? openBillingPortalAction : undefined}>
                <Button type="submit" className="rounded-full" disabled={!isLive}>
                  {usesDemoBilling ? "Open billing overview" : "Open billing portal"}
                </Button>
              </form>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/charities">Review charities</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
                  Score management
                </p>
                <h2 className="mt-3 text-3xl font-semibold">Latest 5 Stableford rounds</h2>
              </div>
              <Badge variant="secondary" className="rounded-full px-3 py-1">
                Reverse chronological
              </Badge>
            </div>

            <form action={isLive ? saveScoreAction : undefined} className="mt-6">
              <FieldGroup className="md:grid md:grid-cols-[1fr_1fr_auto] md:items-end">
                <Field>
                  <FieldLabel htmlFor="score">Score</FieldLabel>
                  <Input id="score" name="score" type="number" min={1} max={45} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="playedAt">Date played</FieldLabel>
                  <Input id="playedAt" name="playedAt" type="date" required />
                  <FieldDescription>
                    Adding a sixth score automatically removes the oldest record.
                  </FieldDescription>
                </Field>
                <Button type="submit" className="rounded-full" disabled={!isLive}>
                  Save score
                </Button>
              </FieldGroup>
            </form>

            <div className="mt-6 overflow-hidden rounded-3xl border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.scores.map((score) => (
                    <TableRow key={score.id}>
                      <TableCell>{score.playedAt}</TableCell>
                      <TableCell>{score.score}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          <form action={isLive ? saveScoreAction : undefined} className="flex flex-wrap gap-2">
                            <input type="hidden" name="scoreId" value={score.id} />
                            <Input name="score" type="number" min={1} max={45} defaultValue={score.score} className="w-20" />
                            <Input name="playedAt" type="date" defaultValue={score.playedAt} className="w-40" />
                            <Button type="submit" variant="outline" disabled={!isLive}>
                              Update
                            </Button>
                          </form>
                          <form action={isLive ? deleteScoreAction : undefined}>
                            <input type="hidden" name="scoreId" value={score.id} />
                            <Button type="submit" variant="ghost" disabled={!isLive}>
                              Delete
                            </Button>
                          </form>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
              Charity settings
            </p>
            <h2 className="mt-3 text-3xl font-semibold">{data.profile.charityName ?? "No charity selected"}</h2>
            <p className="mt-3 text-muted-foreground">
              Base contribution {data.profile.contributionPercentage}% · Extra contribution{" "}
              {data.profile.extraContributionPercentage}%
            </p>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
              Participation summary
            </p>
            <h2 className="mt-3 text-3xl font-semibold">
              {data.participation.eligibleForNextDraw ? "Eligible for next draw" : "Add scores to qualify"}
            </h2>
            <p className="mt-3 text-muted-foreground">
              Current numbers: {data.participation.currentNumbers.join(" - ") || "Pending"}
            </p>
            <Separator className="my-6" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">Next draw month</p>
                <p className="mt-2 text-2xl font-semibold">{data.participation.drawMonth}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total entries</p>
                <p className="mt-2 text-2xl font-semibold">{data.participation.totalEntries}</p>
              </div>
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">
              Winnings overview
            </p>
            <h2 className="mt-3 text-3xl font-semibold">
              {data.winnings.totalWon.toFixed(2)} {data.subscription?.currency ?? "GBP"}
            </h2>
            <p className="mt-3 text-muted-foreground">
              Pending payouts: {data.winnings.pendingPayouts.toFixed(2)} {data.subscription?.currency ?? "GBP"}
            </p>
            <Separator className="my-6" />
            <form action={isLive ? submitClaimAction : undefined} className="space-y-4">
              <input type="hidden" name="drawId" value={drawSpotlight.id} />
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="tier">Claim tier</FieldLabel>
                  <select
                    id="tier"
                    name="tier"
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    defaultValue="match_4"
                  >
                    <option value="match_5">5-number match</option>
                    <option value="match_4">4-number match</option>
                    <option value="match_3">3-number match</option>
                  </select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="proof">Proof screenshot</FieldLabel>
                  <Input id="proof" name="proof" type="file" accept="image/*" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="proofUrl">Proof URL fallback</FieldLabel>
                  <Input id="proofUrl" name="proofUrl" type="url" placeholder="https://..." />
                </Field>
                <Field>
                  <FieldLabel htmlFor="note">Claim note</FieldLabel>
                  <Input id="note" name="note" placeholder="Add any context for admin review" />
                </Field>
              </FieldGroup>
              <Button type="submit" className="rounded-full" disabled={!isLive}>
                Submit winner proof
              </Button>
            </form>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
