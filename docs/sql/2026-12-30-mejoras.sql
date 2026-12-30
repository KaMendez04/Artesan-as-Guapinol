-- Mejoras de la app (30 dic 2026). Se puede ejecutar mas de una vez.
-- Donde: Supabase > SQL Editor > pegar todo > Run.
-- Solo AGREGA cosas: no borra ni cambia datos existentes.

-- 1) Lugares: poder ocultar un lugar sin perder el historial de ventas.
alter table public."Place"
  add column if not exists activo boolean not null default true;

-- 2) Pedidos: telefono del cliente y adelanto.
alter table public."Pedidos"
  add column if not exists telefono_cliente text,
  add column if not exists adelanto numeric check (adelanto >= 0);

-- 3) Numero de WhatsApp del catalogo (una sola fila).
create table if not exists public."StoreSettings" (
  id smallint primary key default 1 check (id = 1),
  whatsapp_phone text not null
);
alter table public."StoreSettings" enable row level security;
revoke all on table public."StoreSettings" from anon;
grant select, insert, update on table public."StoreSettings" to authenticated;

drop policy if exists "store_settings_authenticated" on public."StoreSettings";
create policy "store_settings_authenticated" on public."StoreSettings"
  for all to authenticated using (true) with check (true);

-- El catalogo publico solo puede leer el numero, nada mas.
create or replace function public.get_store_whatsapp_phone()
returns text
language sql stable security definer set search_path = ''
as $$ select whatsapp_phone from public."StoreSettings" where id = 1 $$;
grant execute on function public.get_store_whatsapp_phone() to anon, authenticated;

-- 4) Foto de portada del catalogo publico.
alter table public."StoreSettings"
  add column if not exists banner_url text,
  alter column whatsapp_phone drop not null;

create or replace function public.get_store_banner_url()
returns text
language sql stable security definer set search_path = ''
as $$ select banner_url from public."StoreSettings" where id = 1 $$;
grant execute on function public.get_store_banner_url() to anon, authenticated;

notify pgrst, 'reload schema';
