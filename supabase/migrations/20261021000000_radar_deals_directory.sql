-- Enriquece sala_radar_deals para alimentar el directorio público /radar,
-- además del ticker de 4 tarjetas que ya muestra la home. Todo nullable:
-- las filas existentes (y el flujo de alta actual) siguen funcionando igual.
alter table sala_radar_deals
  add column sector text,
  add column description text,
  add column website_url text,
  add column logo_url text;
