insert into public.countries (code, name, currency)
values
  ('IN', 'India', 'GBP'),
  ('GB', 'United Kingdom', 'GBP'),
  ('AE', 'United Arab Emirates', 'AED')
on conflict (code) do update set
  name = excluded.name,
  currency = excluded.currency;

insert into public.subscription_plans (id, slug, name, interval, amount, currency)
values
  ('plan-monthly', 'monthly', 'Monthly Impact', 'monthly', 29, 'GBP'),
  ('plan-yearly', 'yearly', 'Yearly Impact', 'yearly', 299, 'GBP')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  interval = excluded.interval,
  amount = excluded.amount,
  currency = excluded.currency;

insert into public.charities (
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
  logo_letter,
  is_active
)
values
  (
    'charity-rainline',
    'rainline-foundation',
    'Rainline Foundation',
    'Funds clean-water access and resilient infrastructure in drought-prone communities.',
    'Rainline Foundation helps villages build dependable water access with filtration, recharge wells, and women''s leadership programs.',
    '18,400 people reached with fresh-water projects',
    18,
    'IN',
    'Water Access',
    true,
    'Every new member helps us unlock practical, visible change in places that rarely receive consistent funding.',
    'from-[#12343b] via-[#246a73] to-[#f0f4f1]',
    'Water-led impact',
    'R',
    true
  ),
  (
    'charity-brightpath',
    'brightpath-youth',
    'Brightpath Youth',
    'Supports coaching, scholarships, and mental health care for young athletes and students.',
    'Brightpath Youth pairs academic grants with performance mentoring to keep young people in education and sport.',
    '1,260 scholarship months funded last year',
    14,
    'GB',
    'Youth Mobility',
    false,
    'Small, reliable contributions are more powerful than one-off campaigns because they let us plan boldly.',
    'from-[#3d315b] via-[#5f4bb6] to-[#f8efe7]',
    'Youth and growth',
    'B',
    true
  ),
  (
    'charity-skyharbor',
    'skyharbor-health',
    'Skyharbor Health',
    'Delivers mobile clinics and emergency care support in underserved regions.',
    'Skyharbor Health equips local response teams with telemedicine, diagnostics, and reliable delivery chains.',
    '92 mobile clinic days delivered this quarter',
    12,
    'AE',
    'Health Access',
    false,
    'Predictable funding means medicine arrives before a crisis becomes a tragedy.',
    'from-[#241623] via-[#5e4352] to-[#f7efe8]',
    'Care and logistics',
    'S',
    true
  )
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  summary = excluded.summary,
  mission = excluded.mission,
  impact_metric = excluded.impact_metric,
  default_contribution_percentage = excluded.default_contribution_percentage,
  country_code = excluded.country_code,
  category = excluded.category,
  featured = excluded.featured,
  spotlight_quote = excluded.spotlight_quote,
  hero_gradient = excluded.hero_gradient,
  image_hint = excluded.image_hint,
  logo_letter = excluded.logo_letter,
  is_active = excluded.is_active;
