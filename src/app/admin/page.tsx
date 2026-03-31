import {
  adminDeleteScoreAction,
  adminSaveScoreAction,
  publishDrawAction,
  reviewClaimAction,
  saveCharityAction,
  simulateDrawAction,
  updatePayoutAction,
  updateSubscriptionStatusAction,
} from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth/guards";
import { WorkspaceShell } from "@/components/workspace-shell";
import { ConfigBanner } from "@/components/config-banner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { demoAdminData } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/env";
import { getAdminDashboardData } from "@/lib/server/data";

export default async function AdminPage() {
  const isLive = isSupabaseConfigured;
  const data = isLive
    ? await (async () => {
        await requireAdmin();
        return getAdminDashboardData();
      })()
    : demoAdminData;

  return (
    <WorkspaceShell
      section="admin"
      title="Admin control room"
      description="Manage members, charities, monthly draws, claim reviews, payouts, and operational reporting from one place."
    >
      {!isLive ? (
        <div className="mb-6">
          <ConfigBanner
            title="Demo admin mode"
            description="Admin screens are rendering seeded analytics and examples. Connect Supabase to activate RBAC, persistence, and live draw workflows."
          />
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-4xl border border-border/70 bg-white/70 p-5">
          <p className="text-sm text-muted-foreground">Total users</p>
          <p className="mt-3 text-4xl font-semibold">{data.analytics.totalUsers}</p>
        </div>
        <div className="rounded-4xl border border-border/70 bg-white/70 p-5">
          <p className="text-sm text-muted-foreground">Active subscribers</p>
          <p className="mt-3 text-4xl font-semibold">{data.analytics.activeSubscribers}</p>
        </div>
        <div className="rounded-4xl border border-border/70 bg-white/70 p-5">
          <p className="text-sm text-muted-foreground">Prize pool</p>
          <p className="mt-3 text-4xl font-semibold">{data.analytics.totalPrizePool}</p>
        </div>
        <div className="rounded-4xl border border-border/70 bg-white/70 p-5">
          <p className="text-sm text-muted-foreground">Pending claims</p>
          <p className="mt-3 text-4xl font-semibold">{data.analytics.pendingClaims}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Draw lab</p>
            <h2 className="mt-3 text-3xl font-semibold">Simulate and publish monthly draws</h2>
            <form action={isLive ? simulateDrawAction : undefined} className="mt-6">
              <FieldGroup className="md:grid md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
                <Field>
                  <FieldLabel htmlFor="drawMonth">Draw month</FieldLabel>
                  <Input id="drawMonth" name="drawMonth" defaultValue={new Date().toISOString().slice(0, 7)} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mode">Mode</FieldLabel>
                  <select id="mode" name="mode" className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" defaultValue="algorithmic">
                    <option value="algorithmic">Algorithmic</option>
                    <option value="random">Random</option>
                  </select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="seed">Seed</FieldLabel>
                  <Input id="seed" name="seed" placeholder="April-2026-preview" />
                  <FieldDescription>Use a seed for reproducible preview and publish parity.</FieldDescription>
                </Field>
                <Button type="submit" className="rounded-full" disabled={!isLive}>Run simulation</Button>
              </FieldGroup>
            </form>

            <div className="mt-6 space-y-4">
              {data.draws.map((draw) => (
                <div key={draw.id} className="rounded-3xl border border-border/70 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">{draw.drawMonth}</p>
                      <p className="mt-2 text-2xl font-semibold capitalize">{draw.status}</p>
                    </div>
                    <form action={isLive ? publishDrawAction : undefined}>
                      <input type="hidden" name="drawId" value={draw.id} />
                      <Button type="submit" variant="outline" className="rounded-full" disabled={!isLive}>
                        Publish draw
                      </Button>
                    </form>
                  </div>
                  <p className="mt-4 text-muted-foreground">
                    Winning numbers: {draw.winningNumbers.join(" - ")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Charity CRUD</p>
            <h2 className="mt-3 text-3xl font-semibold">Create or update a spotlight charity</h2>
            <form action={isLive ? saveCharityAction : undefined} className="mt-6">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input id="name" name="name" defaultValue={data.charities[0]?.name} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="slug">Slug</FieldLabel>
                  <Input id="slug" name="slug" defaultValue={data.charities[0]?.slug} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="summary">Summary</FieldLabel>
                  <Textarea id="summary" name="summary" defaultValue={data.charities[0]?.summary} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mission">Mission</FieldLabel>
                  <Textarea id="mission" name="mission" defaultValue={data.charities[0]?.mission} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="impactMetric">Impact metric</FieldLabel>
                  <Input id="impactMetric" name="impactMetric" defaultValue={data.charities[0]?.impactMetric} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="contributionPercentage">Default contribution</FieldLabel>
                  <Input id="contributionPercentage" name="contributionPercentage" type="number" defaultValue={data.charities[0]?.contributionPercentage} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="countryCode">Country code</FieldLabel>
                  <Input id="countryCode" name="countryCode" defaultValue={data.charities[0]?.countryCode} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="category">Category</FieldLabel>
                  <Input id="category" name="category" defaultValue={data.charities[0]?.category} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="spotlightQuote">Spotlight quote</FieldLabel>
                  <Input id="spotlightQuote" name="spotlightQuote" defaultValue={data.charities[0]?.spotlightQuote} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="heroGradient">Hero gradient classes</FieldLabel>
                  <Input id="heroGradient" name="heroGradient" defaultValue={data.charities[0]?.heroGradient} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="imageHint">Image hint</FieldLabel>
                  <Input id="imageHint" name="imageHint" defaultValue={data.charities[0]?.imageHint} required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="logoLetter">Logo letter</FieldLabel>
                  <Input id="logoLetter" name="logoLetter" defaultValue={data.charities[0]?.logoLetter} required />
                </Field>
                <Field orientation="horizontal">
                  <Checkbox id="featured" name="featured" defaultChecked={data.charities[0]?.featured} />
                  <div>
                    <FieldLabel htmlFor="featured">Featured charity</FieldLabel>
                    <FieldDescription>Featured charities are promoted on the landing page and directory.</FieldDescription>
                  </div>
                </Field>
              </FieldGroup>
              <Button type="submit" className="mt-6 rounded-full" disabled={!isLive}>
                Save charity
              </Button>
            </form>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Claims and payouts</p>
            <div className="mt-5 space-y-4">
              {data.claims.map((claim) => (
                <div key={claim.id} className="rounded-3xl border border-border/70 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">{claim.userId}</p>
                      <p className="mt-2 text-xl font-semibold capitalize">
                        {claim.status} · {claim.tier.replace("_", "-")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <form action={isLive ? reviewClaimAction : undefined}>
                        <input type="hidden" name="claimId" value={claim.id} />
                        <input type="hidden" name="status" value="approved" />
                        <Button type="submit" variant="outline" disabled={!isLive}>Approve</Button>
                      </form>
                      <form action={isLive ? reviewClaimAction : undefined}>
                        <input type="hidden" name="claimId" value={claim.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <Button type="submit" variant="ghost" disabled={!isLive}>Reject</Button>
                      </form>
                    </div>
                  </div>
                  {claim.note ? <p className="mt-4 text-muted-foreground">{claim.note}</p> : null}
                </div>
              ))}

              {data.subscriptions[0] ? (
                <form action={isLive ? updatePayoutAction : undefined} className="rounded-3xl border border-border/70 bg-white p-5">
                  <p className="text-sm text-muted-foreground">Demo payout status control</p>
                  <div className="mt-4 flex gap-2">
                    <Input name="payoutId" defaultValue={data.claims[0]?.id ?? ""} />
                    <select name="status" className="flex h-10 rounded-lg border border-input bg-background px-3 text-sm">
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                    <Button type="submit" variant="outline" disabled={!isLive}>Update payout</Button>
                  </div>
                </form>
              ) : null}
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Users and subscriptions</p>
            <div className="mt-5 space-y-4">
              {data.users.map((user) => (
                <div key={user.id} className="rounded-3xl border border-border/70 bg-white p-5">
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <p className="mt-2 text-xl font-semibold">{user.fullName}</p>
                  <p className="mt-1 text-sm capitalize text-muted-foreground">{user.role}</p>
                </div>
              ))}

              {data.subscriptions.map((subscription) => (
                <form key={subscription.id} action={isLive ? updateSubscriptionStatusAction : undefined} className="rounded-3xl border border-border/70 bg-white p-5">
                  <input type="hidden" name="subscriptionId" value={subscription.id} />
                  <p className="text-sm text-muted-foreground">{subscription.id}</p>
                  <div className="mt-4 flex gap-2">
                    <select name="status" defaultValue={subscription.status} className="flex h-10 rounded-lg border border-input bg-background px-3 text-sm">
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="renewal_due">Renewal due</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="lapsed">Lapsed</option>
                    </select>
                    <Button type="submit" variant="outline" disabled={!isLive}>Save status</Button>
                  </div>
                </form>
              ))}
            </div>
          </div>

          <div className="rounded-4xl border border-border/70 bg-white/70 p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-muted-foreground">Recent score edits</p>
            <div className="mt-5 space-y-4">
              {data.recentScores.map((score) => (
                <div key={score.id} className="rounded-3xl border border-border/70 bg-white p-5">
                  <form action={isLive ? adminSaveScoreAction : undefined} className="flex flex-wrap gap-2">
                    <input type="hidden" name="scoreId" value={score.id} />
                    <input type="hidden" name="userId" value={score.userId} />
                    <Input name="score" type="number" min={1} max={45} defaultValue={score.score} className="w-24" />
                    <Input name="playedAt" type="date" defaultValue={score.playedAt} className="w-40" />
                    <Button type="submit" variant="outline" disabled={!isLive}>Update</Button>
                  </form>
                  <form action={isLive ? adminDeleteScoreAction : undefined} className="mt-3">
                    <input type="hidden" name="scoreId" value={score.id} />
                    <Button type="submit" variant="ghost" disabled={!isLive}>Delete score</Button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
