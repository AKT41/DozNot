-- DozNot Journey Logs & Modal Abandonment Tracking Migration
-- KESIN KVKK KURALI:
-- smoke_events tablosu yalnizca anonim oturum kimligi (ephemeral sessionStorage ID),
-- olay adi, sayfa yolu, bolum/hedef adi ve kalma suresi tutar.
-- E-posta, kilo, doz, ilac fiyati veya IP adresi ASLA tutulmaz.

alter table public.smoke_events
  add column if not exists session_id text null,
  add column if not exists target text null,
  add column if not exists duration_sec int null
    check (duration_sec is null or (duration_sec >= 0 and duration_sec <= 86400));

alter table public.smoke_events
  drop constraint if exists smoke_events_event_name_check;

alter table public.smoke_events
  add constraint smoke_events_event_name_check
  check (event_name in (
    'page_view',
    'section_view',
    'cta_click',
    'preview_tab_click',
    'calculator_used',
    'plan_click_annual',
    'plan_click_monthly',
    'modal_abandoned',
    'waitlist_submitted',
    'page_exit'
  ));

create index if not exists smoke_events_session_id_created_at_idx
  on public.smoke_events (session_id, created_at desc);
