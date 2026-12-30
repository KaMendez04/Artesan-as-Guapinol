-- SEGURIDAD: hoy cualquiera con la clave publica (viene dentro de la pagina web)
-- puede leer ventas y compras SIN iniciar sesion. Esto lo cierra.
-- Donde: Supabase > SQL Editor > pegar todo > Run.
-- No borra datos y no afecta a quienes inician sesion.

-- Privado: nadie sin sesion.
revoke all on table
  public."Sale",
  public."SaleLine",
  public."SaleCategory",
  public."Compras",
  public."Pedidos",
  public."Place"
from anon;

-- Catalogo publico: se puede ver, no modificar.
revoke insert, update, delete, truncate on table
  public."Category",
  public."Product",
  public."CatalogShare"
from anon;

-- Para volver atras si algo fallara:
--   grant select on table public."Sale" to anon;   (y asi con cada tabla)
