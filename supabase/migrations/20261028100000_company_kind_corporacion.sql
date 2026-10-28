-- Dos categorías nuevas para "Mencionados en este artículo": "banco"
-- (bancos tradicionales — Bank of America, BBVA) y "corporacion" (el
-- resto de empresas grandes/establecidas que no son banco ni startup ni
-- fondo VC — Meta, Amazon). Antes el check constraint solo permitía
-- ('startup', 'fondo_vc'). No se llamó "empresa" a la categoría general —
-- una startup también es técnicamente una empresa, no distinguía nada.
alter table sala_companies drop constraint if exists sala_companies_kind_check;
alter table sala_companies add constraint sala_companies_kind_check
  check (kind in ('startup', 'fondo_vc', 'corporacion', 'banco'));
