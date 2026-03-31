create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('visitor', 'subscriber', 'admin');
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_interval') then
    create type public.subscription_interval as enum ('monthly', 'yearly');
  end if;

  if not exists (select 1 from pg_type where typname = 'subscription_status') then
    create type public.subscription_status as enum ('active', 'inactive', 'renewal_due', 'cancelled', 'lapsed');
  end if;

  if not exists (select 1 from pg_type where typname = 'draw_mode') then
    create type public.draw_mode as enum ('random', 'algorithmic');
  end if;

  if not exists (select 1 from pg_type where typname = 'draw_status') then
    create type public.draw_status as enum ('draft', 'simulated', 'published', 'archived');
  end if;

  if not exists (select 1 from pg_type where typname = 'prize_tier') then
    create type public.prize_tier as enum ('match_5', 'match_4', 'match_3');
  end if;

  if not exists (select 1 from pg_type where typname = 'claim_status') then
    create type public.claim_status as enum ('pending', 'approved', 'rejected');
  end if;

  if not exists (select 1 from pg_type where typname = 'payout_status') then
    create type public.payout_status as enum ('pending', 'paid');
  end if;
end $$;

create table if not exists public.countries (
  code text primary key,
  name text not null,
  currency text not null default 'GBP',
  created_at timestamptz not null default now()
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  country_code text references public.countries(code),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists public.charities (
  id text primary key,
  slug text not null unique,
  name text not null,
  summary text not null,
  mission text not null,
  impact_metric text not null,
  default_contribution_percentage numeric(5,2) not null check (default_contribution_percentage >= 10 and default_contribution_percentage <= 100),
  country_code text not null references public.countries(code),
  category text not null,
  featured boolean not null default false,
  spotlight_quote text not null,
  hero_gradient text not null,
  image_hint text not null,
  logo_letter text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id text primary key,
  slug text not null unique,
  name text not null,
  interval public.subscription_interval not null,
  amount numeric(10,2) not null check (amount > 0),
  currency text not null default 'GBP',
  stripe_price_id text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.app_role not null default 'subscriber',
  selected_charity_id text references public.charities(id),
  contribution_percentage numeric(5,2) not null default 10 check (contribution_percentage >= 10 and contribution_percentage <= 100),
  extra_contribution_percentage numeric(5,2) not null default 0 check (extra_contribution_percentage >= 0 and extra_contribution_percentage <= 100),
  country_code text references public.countries(code) default 'IN',
  total_entries integer not null default 0,
  total_wins integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  interval public.subscription_interval not null,
  status public.subscription_status not null default 'inactive',
  amount numeric(10,2) not null check (amount > 0),
  currency text not null default 'GBP',
  renewal_date timestamptz,
  contribution_percentage numeric(5,2) not null check (contribution_percentage >= 10 and contribution_percentage <= 100),
  extra_contribution_percentage numeric(5,2) not null default 0 check (extra_contribution_percentage >= 0 and extra_contribution_percentage <= 100),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscription_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.score_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null check (score between 1 and 45),
  played_at date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.draws (
  id uuid primary key default gen_random_uuid(),
  draw_month text not null,
  mode public.draw_mode not null,
  status public.draw_status not null default 'draft',
  winning_numbers integer[] not null default '{}'::integer[],
  eligible_subscriber_count integer not null default 0,
  monthly_equivalent_revenue numeric(12,2) not null default 0,
  rollover_from_previous numeric(12,2) not null default 0,
  prize_pool numeric(12,2) not null default 0,
  prize_breakdown jsonb not null default '[]'::jsonb,
  next_rollover_amount numeric(12,2) not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (draw_month, status)
);

create table if not exists public.draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score_snapshot integer[] not null,
  matched_count integer not null default 0,
  tier public.prize_tier,
  created_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

create table if not exists public.winner_claims (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  tier public.prize_tier not null,
  status public.claim_status not null default 'pending',
  proof_url text,
  note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.winner_claims(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(12,2) not null default 0,
  currency text not null default 'GBP',
  status public.payout_status not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  notification_type text not null,
  destination text not null,
  payload jsonb not null default '{}'::jsonb,
  delivered boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.profiles(id) on delete set null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create unique index if not exists subscriptions_one_active_per_user_idx
  on public.subscriptions(user_id)
  where status in ('active', 'renewal_due');

create index if not exists subscriptions_user_status_idx
  on public.subscriptions(user_id, status);

create index if not exists score_entries_user_played_at_idx
  on public.score_entries(user_id, played_at desc);

create index if not exists draw_entries_draw_user_idx
  on public.draw_entries(draw_id, user_id);

create index if not exists winner_claims_draw_status_idx
  on public.winner_claims(draw_id, status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.trim_latest_scores()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.score_entries
  where id in (
    select id
    from public.score_entries
    where user_id = new.user_id
    order by played_at desc, created_at desc
    offset 5
  );

  return new;
end;
$$;

drop trigger if exists charities_set_updated_at on public.charities;
create trigger charities_set_updated_at
before update on public.charities
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute function public.set_updated_at();

drop trigger if exists score_entries_set_updated_at on public.score_entries;
create trigger score_entries_set_updated_at
before update on public.score_entries
for each row execute function public.set_updated_at();

drop trigger if exists trim_latest_scores_trigger on public.score_entries;
create trigger trim_latest_scores_trigger
after insert or update on public.score_entries
for each row execute function public.trim_latest_scores();

create or replace view public.public_charities as
select
  id,
  slug,
  name,
  summary,
  mission,
  impact_metric,
  default_contribution_percentage,
  country_code,
  category,
  featured,
  spotlight_quote,
  hero_gradient,
  image_hint,
  logo_letter
from public.charities
where is_active = true;

alter table public.countries enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.charities enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.subscription_events enable row level security;
alter table public.score_entries enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winner_claims enable row level security;
alter table public.payouts enable row level security;
alter table public.notification_logs enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "countries are public" on public.countries;
create policy "countries are public" on public.countries
for select using (true);

drop policy if exists "charities are public" on public.charities;
create policy "charities are public" on public.charities
for select using (is_active = true or public.is_admin());

drop policy if exists "admins manage charities" on public.charities;
create policy "admins manage charities" on public.charities
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "plans are public" on public.subscription_plans;
create policy "plans are public" on public.subscription_plans
for select using (is_active = true or public.is_admin());

drop policy if exists "users read own profile" on public.profiles;
create policy "users read own profile" on public.profiles
for select using (auth.uid() = id or public.is_admin());

drop policy if exists "users update own profile" on public.profiles;
create policy "users update own profile" on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

drop policy if exists "admins insert profiles" on public.profiles;
create policy "admins insert profiles" on public.profiles
for insert with check (public.is_admin());

drop policy if exists "users read own subscriptions" on public.subscriptions;
create policy "users read own subscriptions" on public.subscriptions
for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins manage subscriptions" on public.subscriptions;
create policy "admins manage subscriptions" on public.subscriptions
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "users read own score entries" on public.score_entries;
create policy "users read own score entries" on public.score_entries
for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "users manage own score entries" on public.score_entries;
create policy "users manage own score entries" on public.score_entries
for all using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "published draws are public" on public.draws;
create policy "published draws are public" on public.draws
for select using (status = 'published' or public.is_admin());

drop policy if exists "admins manage draws" on public.draws;
create policy "admins manage draws" on public.draws
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "users read own draw entries" on public.draw_entries;
create policy "users read own draw entries" on public.draw_entries
for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins manage draw entries" on public.draw_entries;
create policy "admins manage draw entries" on public.draw_entries
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "users read own claims" on public.winner_claims;
create policy "users read own claims" on public.winner_claims
for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "users insert own claims" on public.winner_claims;
create policy "users insert own claims" on public.winner_claims
for insert with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins manage claims" on public.winner_claims;
create policy "admins manage claims" on public.winner_claims
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "users read own payouts" on public.payouts;
create policy "users read own payouts" on public.payouts
for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "admins manage payouts" on public.payouts;
create policy "admins manage payouts" on public.payouts
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins manage notifications" on public.notification_logs;
create policy "admins manage notifications" on public.notification_logs
for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins manage audits" on public.audit_logs;
create policy "admins manage audits" on public.audit_logs
for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('winner-proofs', 'winner-proofs', false)
on conflict (id) do nothing;

drop policy if exists "users upload winner proofs" on storage.objects;
create policy "users upload winner proofs" on storage.objects
for insert to authenticated
with check (bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "users read own winner proofs" on storage.objects;
create policy "users read own winner proofs" on storage.objects
for select to authenticated
using (bucket_id = 'winner-proofs' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));

drop policy if exists "admins manage winner proofs" on storage.objects;
create policy "admins manage winner proofs" on storage.objects
for all to authenticated
using (bucket_id = 'winner-proofs' and public.is_admin())
with check (bucket_id = 'winner-proofs' and public.is_admin());
