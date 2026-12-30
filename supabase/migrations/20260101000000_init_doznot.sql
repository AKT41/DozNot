-- DozNot Faz 1 Initial Schema
-- KESIN KVKK KURALI:
-- Bu semada kilo, doz gecmisi, yan etki, BMI gibi hicbir saglik verisi sutunu yoktur.
-- Yalnizca bekleme listesi (eposta + opsiyonel urun/platform tercihi), anonim smoke test olaylari
-- ve herkese acik Turkiye referans eczane fiyatlari tutulur.

create extension if not exists pgcrypto;

-- 1. Bekleme Listesi (Waitlist)
create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  drug text null check (drug is null or drug in ('mounjaro', 'ozempic', 'wegovy', 'diger')),
  platform text null check (platform is null or platform in ('ios', 'android')),
  selected_plan text not null default 'waitlist_only'
    check (selected_plan in ('annual_founder', 'monthly_flex', 'waitlist_only')),
  utm_source text null,
  utm_campaign text null,
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_signups_email_lower_idx
  on public.waitlist_signups (lower(email));

create index if not exists waitlist_signups_created_at_idx
  on public.waitlist_signups (created_at desc);

create index if not exists waitlist_signups_selected_plan_idx
  on public.waitlist_signups (selected_plan);

-- 2. Anonim Smoke Test Olaylari (PII ve saglik verisi icermez)
create table if not exists public.smoke_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null
    check (event_name in ('cta_click', 'plan_click_annual', 'plan_click_monthly', 'calculator_used')),
  path text null,
  utm_source text null,
  utm_campaign text null,
  created_at timestamptz not null default now()
);

create index if not exists smoke_events_event_name_idx
  on public.smoke_events (event_name);

create index if not exists smoke_events_created_at_idx
  on public.smoke_events (created_at desc);

-- 3. Turkiye GLP-1 Referans Eczane Fiyatlari
create table if not exists public.reference_prices (
  id text primary key,
  brand text not null,
  label text not null,
  form_type text not null check (form_type in ('pen', 'vial_4pack')),
  doses_per_box int not null default 4 check (doses_per_box > 0),
  price_try numeric(10, 2) not null check (price_try > 0),
  sgk_coverage_try numeric(10, 2) not null default 0 check (sgk_coverage_try >= 0),
  notes text null,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

-- Varsayilan Turkiye Referans Fiyatlari Seed (8 doz eksiksiz)
insert into public.reference_prices (id, brand, label, form_type, doses_per_box, price_try, sgk_coverage_try, notes, sort_order)
values
  ('ozempic-pen', 'Ozempic', 'Ozempic 0,25 / 0,5 / 1 mg (1 kalem, 4 doz)', 'pen', 4, 10643.48, 0.00, '1 kullanıma hazır kalem, haftalık 4 doz. SGK kapsamı dışındadır.', 1),
  ('wegovy-low', 'Wegovy', 'Wegovy 0,25 / 0,5 / 1 mg (1 kalem, 4 doz)', 'pen', 4, 10643.48, 0.00, 'Başlangıç ve ara doz kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 2),
  ('wegovy-1-7', 'Wegovy', 'Wegovy 1,7 mg (1 kalem, 4 doz)', 'pen', 4, 14950.00, 0.00, '1,7 mg ara doz kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 3),
  ('wegovy-2-4', 'Wegovy', 'Wegovy 2,4 mg idame (1 kalem, 4 doz)', 'pen', 4, 15990.00, 0.00, '2,4 mg idame kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 4),
  ('mounjaro-2-5', 'Mounjaro', 'Mounjaro 2,5 mg (4 flakon)', 'vial_4pack', 4, 12294.55, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 5),
  ('mounjaro-5', 'Mounjaro', 'Mounjaro 5 mg (4 flakon)', 'vial_4pack', 4, 16031.91, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 6),
  ('mounjaro-7-5-10', 'Mounjaro', 'Mounjaro 7,5 / 10 mg (4 flakon)', 'vial_4pack', 4, 21637.94, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 7),
  ('mounjaro-12-5-15', 'Mounjaro', 'Mounjaro 12,5 / 15 mg (4 flakon)', 'vial_4pack', 4, 27244.00, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 8)
on conflict (id) do update set
  brand = excluded.brand,
  label = excluded.label,
  form_type = excluded.form_type,
  doses_per_box = excluded.doses_per_box,
  price_try = excluded.price_try,
  sgk_coverage_try = excluded.sgk_coverage_try,
  notes = excluded.notes,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 4. Row Level Security (RLS)
alter table public.waitlist_signups enable row level security;
alter table public.smoke_events enable row level security;
alter table public.reference_prices enable row level security;

-- Yalnizca referans eczane fiyatlari herkese acik okunabilir.
drop policy if exists "reference_prices_public_read" on public.reference_prices;
create policy "reference_prices_public_read"
  on public.reference_prices
  for select
  to anon, authenticated
  using (true);

-- waitlist_signups ve smoke_events icin anon/authenticated erisim politikasi BILINCLI olarak tanimlanmamistir.
-- Tum okuma/yazma islemleri yalnizca Next.js sunucu tarafinda SUPABASE_SERVICE_ROLE_KEY ile yapilir.
revoke all on public.waitlist_signups from anon, authenticated;
revoke all on public.smoke_events from anon, authenticated;
grant select on public.reference_prices to anon, authenticated;
