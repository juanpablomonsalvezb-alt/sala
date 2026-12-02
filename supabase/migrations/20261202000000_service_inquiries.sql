-- Solicitudes de /servicios y reservas de /radar-report.
-- RLS activo y sin políticas: solo el servidor (service role) escribe y lee,
-- así nadie puede saltarse la validación ni el límite de envíos vía la API.
create table if not exists sala_service_inquiries (
  id uuid primary key default gen_random_uuid(),
  service text not null check (service in (
    'white-label', 'radar-trimestral', 'workshops', 'report-individual', 'report-institucional'
  )),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  organization text not null check (char_length(organization) between 2 and 160),
  role text not null default '' check (char_length(role) <= 120),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);

alter table sala_service_inquiries enable row level security;
