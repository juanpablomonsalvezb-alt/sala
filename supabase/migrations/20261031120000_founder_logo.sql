-- Logo de la startup en el portal de fundadores (URL pública del bucket media).
alter table sala_founder_startups
  add column if not exists logo_url text check (char_length(logo_url) <= 500);

grant update (logo_url) on sala_founder_startups to authenticated;
