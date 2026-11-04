-- Calendario de comunicación: todo el estado de la app en una fila (jsonb).
-- Correr una vez en el SQL Editor del Supabase corporativo. Es idempotente.

create table if not exists public.calendario_estado (
  id text primary key,
  datos jsonb,
  version integer not null default 0,
  actualizado_por text,
  actualizado_at timestamptz not null default now()
);

-- Sin policies: solo la service_role (que usa el servidor de la app) puede leer y escribir.
alter table public.calendario_estado enable row level security;

insert into public.calendario_estado (id, datos, version)
values ('principal', null, 0)
on conflict (id) do nothing;
