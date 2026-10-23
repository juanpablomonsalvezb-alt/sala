-- Encuadre de la portada: punto de foco en porcentaje (0-100) para que
-- object-fit: cover no corte la parte importante de la imagen.
-- Defaults = comportamiento previo (centro horizontal, borde superior).
alter table sala_posts
  add column if not exists cover_focus_x int not null default 50
    check (cover_focus_x between 0 and 100),
  add column if not exists cover_focus_y int not null default 0
    check (cover_focus_y between 0 and 100);
