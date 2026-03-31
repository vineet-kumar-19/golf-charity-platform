# Fairway Forward

Fairway Forward is a production-oriented Next.js 16 full-stack application for the Golf Charity Subscription Platform challenge. It ships a modern public site, subscriber dashboard, admin console, Supabase schema, seeded content, and deployment scaffolding for Vercel + Supabase, with Stripe support behind a feature flag and a built-in demo billing mode for review environments.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Supabase Auth, Postgres, Storage, and RLS
- Demo billing mode by default, with optional Stripe Billing support
- Resend email adapter with safe log fallback
- Vitest for domain logic verification

## What’s Included

- Impact-first landing page with charity spotlight and draw explainer
- Charity directory and charity detail pages
- Secure login and signup flow with charity selection and plan choice
- Subscriber dashboard with subscription state, score management, participation summary, and claim submission
- Admin dashboard with analytics, charity CRUD, draw simulation/publish controls, subscription edits, claim review, payout updates, and score correction tools
- Supabase SQL migration with relations, constraints, indexes, RLS, and storage policies
- Seed SQL for countries, plans, and charities
- Sample user seeding script for admin + subscriber accounts
- Stripe webhook route and cron endpoints for draw/subscription maintenance

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file and fill the values:

```bash
cp .env.example .env.local
```

3. Create a new Supabase project and run:

- `supabase/migrations/202603310001_initial.sql`
- `supabase/seed.sql`

4. Choose a billing mode:

- Recommended for this challenge submission without Stripe: leave `ENABLE_STRIPE_BILLING=false`
- Optional later: create a Stripe test product with two recurring prices and then set `ENABLE_STRIPE_BILLING=true`

5. If you enable Stripe, place the ids into:

- `STRIPE_PRICE_MONTHLY`
- `STRIPE_PRICE_YEARLY`

6. Optionally configure Resend:

- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`

7. Start the app:

```bash
npm run dev
```

## Sample Credentials

Run the user seed script after Supabase and the SQL schema are ready:

```bash
npm run seed:users
```

Default credentials:

- Admin email: `admin@fairwayforward.test`
- Admin password: value from `SEED_ADMIN_PASSWORD`
- Subscriber email: `member@fairwayforward.test`
- Subscriber password: value from `SEED_SUBSCRIBER_PASSWORD`

## Useful Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run seed:users
```

## Billing Modes

- Demo billing mode:
  - Keep `ENABLE_STRIPE_BILLING=false`
  - Signup immediately creates an active subscription record
  - Dashboard billing actions stay inside the app
  - This is the recommended setup for the hiring submission if Stripe is unavailable

- Stripe billing mode:
  - Set `ENABLE_STRIPE_BILLING=true`
  - Webhook endpoint: `/api/stripe/webhook`
  - Recommended local forwarding:

```bash
stripe listen --forward-to http://localhost:3000/api/stripe/webhook
```

- Stripe events handled:
  - `checkout.session.completed`
  - `customer.subscription.created`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`

## Scheduled Routes

- `/api/cron/reconcile-subscriptions`
  - Marks subscriptions as `renewal_due` or `lapsed` based on renewal date.
- `/api/cron/monthly-draw`
  - Publishes the current month’s algorithmic draw if one is not already published.

`vercel.json` includes cron definitions suitable for deployment.

## Deployment Notes

1. Create a new Vercel project from this repo.
2. Add the same environment variables used locally.
3. Set the app URL in `NEXT_PUBLIC_APP_URL`.
4. Leave Vercel's `Output Directory` setting empty so it uses the default Next.js `.next` build output.
5. Keep `ENABLE_STRIPE_BILLING=false` for the current demo billing deployment.
6. In Supabase Auth, configure:
   - site URL
   - redirect URLs
7. If you enable Stripe later, point the webhook to:
   - `https://your-domain.vercel.app/api/stripe/webhook`

## Assumptions

- v1 is single-country in the UI, but the schema is country-aware.
- Charity contributions are percentage-based with a 10% minimum.
- Monthly draw matching is order-independent across the user’s current five scores.
- Proof submission supports file upload to Supabase Storage when configured, with a URL fallback for manual review.
- Teams, corporate accounts, and campaigns are prepared at the schema level but not exposed in v1 screens.

## Reviewer Notes

- Without Supabase env vars, the app renders seeded demo content in read-only mode so the product surface stays reviewable.
- With Supabase configured, the app runs live auth, persistence, draw operations, claims, and admin workflows.
- With `ENABLE_STRIPE_BILLING=false`, the app uses the built-in demo billing path for subscriptions.
- With `ENABLE_STRIPE_BILLING=true`, the same flow upgrades to Stripe Checkout and webhook-driven subscription sync.

## Final Deployment Steps

1. Push this project to a new GitHub repository.
2. Import that repository into a new Vercel project.
3. Add the production environment variables from [`.env.example`](/D:/project/.env.example), keeping `ENABLE_STRIPE_BILLING=false`.
4. Deploy once to get the Vercel URL.
5. Update `NEXT_PUBLIC_APP_URL` in Vercel to that production URL and redeploy.
6. In Supabase Auth, set:
   - Site URL: your Vercel production URL
   - Redirect URL: your Vercel production URL
7. Run the seed user script against production if you want reviewer credentials:

```bash
npm run seed:users
```

8. Verify:
   - signup creates a real Supabase user
   - the new member lands in an active demo subscription
   - dashboard score entry works
   - admin login works
   - cron routes are present in Vercel
