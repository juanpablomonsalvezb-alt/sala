-- Fecha en que la ronda se hizo pública (la que se ve en el Radar).
-- Las rondas anteriores se rellenan con su fecha de carga.
alter table sala_radar_deals
  add column if not exists announced_on date;

update sala_radar_deals
  set announced_on = created_at::date
  where announced_on is null;
