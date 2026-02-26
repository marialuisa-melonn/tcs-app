-- Tabla sellers para TCS Score
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query

create table if not exists sellers (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  cell       text,
  country    text,
  scores     jsonb       not null default '{}',
  created_at timestamptz not null default now()
);

-- Índices útiles para filtrar por célula y país
create index if not exists sellers_cell_idx    on sellers (cell);
create index if not exists sellers_country_idx on sellers (country);

-- Row Level Security (ajusta según necesites auth o acceso público)
alter table sellers enable row level security;

-- Política temporal: acceso total sin autenticación
-- Reemplaza esto con políticas basadas en auth.uid() si agregas login
create policy "allow_all" on sellers
  for all
  using (true)
  with check (true);
