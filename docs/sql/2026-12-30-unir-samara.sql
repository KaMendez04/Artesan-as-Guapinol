-- Une el lugar "Samara" (sin tilde) con "Sámara": pasa sus ventas y borra el repetido.
-- Donde: Supabase > SQL Editor > pegar todo > Run. Se puede ejecutar mas de una vez.
-- No cambia montos ni fechas de las ventas. Si algo falla, no se aplica nada.

do $$
declare
  correcto  public."Place"."idPlace"%type;
  repetido  public."Place"."idPlace"%type;
  movidas   integer;
begin
  select "idPlace" into correcto from public."Place" where trim(name) = 'Sámara' order by "idPlace" limit 1;
  select "idPlace" into repetido from public."Place" where trim(name) = 'Samara' order by "idPlace" limit 1;

  if correcto is null then
    raise exception 'No existe el lugar "Sámara". No se cambio nada.';
  end if;
  if repetido is null then
    raise notice 'No hay ningun "Samara" repetido. No hay nada que hacer.';
    return;
  end if;

  update public."Sale" set "idPlace" = correcto where "idPlace" = repetido;
  get diagnostics movidas = row_count;

  delete from public."Place" where "idPlace" = repetido;

  raise notice 'Listo: % venta(s) pasaron a "Sámara".', movidas;
end $$;

-- Comprobacion: debe salir solo "Sámara", con 43 ventas (42 + 1 al 30 dic 2026).
select p."idPlace", p.name, count(s."idSale") as ventas
from public."Place" p
left join public."Sale" s on s."idPlace" = p."idPlace"
where trim(p.name) in ('Samara', 'Sámara')
group by p."idPlace", p.name;
