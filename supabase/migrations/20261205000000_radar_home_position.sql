-- Rondas elegidas a mano para la portada (1 a 4). NULL = no elegida; los
-- cupos libres se completan según sort_order.
alter table sala_radar_deals
  add column if not exists home_position smallint
  check (home_position between 1 and 4);
