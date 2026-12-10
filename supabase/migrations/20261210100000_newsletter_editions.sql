-- Boletín manual: ediciones enviadas desde /dashboard/admin/boletin.
-- Reutiliza sala_newsletter_subscribers (ya existente) y le agrega `status`
-- para poder marcar rebotes y quejas sin perder el historial de bajas.

create table if not exists sala_newsletter_editions (
  id uuid primary key default gen_random_uuid(),
  number integer not null unique check (number > 0),
  subject text not null check (char_length(subject) between 1 and 200),
  preheader text,
  intro text,
  html text,
  text text,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'sending', 'sent')),
  sent_at timestamptz,
  recipients_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists sala_newsletter_editions_sent_at_idx
  on sala_newsletter_editions (sent_at desc);

-- Sin políticas para anon/authenticated: solo el service role (servidor) lee y
-- escribe. El archivo público /boletin lee con el cliente de servicio y solo
-- devuelve ediciones con status = 'sent'.
alter table sala_newsletter_editions enable row level security;

alter table sala_newsletter_subscribers
  add column if not exists status text not null default 'active'
  check (status in ('active', 'unsubscribed', 'bounced'));

-- Quien ya se había dado de baja queda marcado como tal.
update sala_newsletter_subscribers
   set status = 'unsubscribed'
 where unsubscribed_at is not null and status = 'active';

create index if not exists sala_newsletter_subscribers_status_idx
  on sala_newsletter_subscribers (status);
