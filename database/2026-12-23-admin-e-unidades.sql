-- Login do painel administrativo e cadastro de unidades.
-- Rode no SQL Editor do Supabase ANTES de publicar esta versão do site.
-- Pode ser executado mais de uma vez: não sobrescreve senha nem unidades já salvas.

begin;

-- 1. Usuários do admin (a senha é guardada somente como hash bcrypt)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  password_hash text not null,
  must_change_password boolean not null default true,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sessões (guarda apenas o hash do token que fica no cookie)
create table if not exists public.admin_sessions (
  token_hash text primary key,
  user_id uuid not null references public.admin_users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_user_id_idx on public.admin_sessions (user_id);

-- 3. Unidades
create table if not exists public.unidades (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  city text not null,
  uf text not null check (uf ~ '^[A-Z]{2}$'),
  type text not null default 'Filial',
  status text not null default 'Ativo',
  date text,
  text text,
  region text,
  representant text,
  role text,
  address text,
  operation text,
  mail text,
  phone text,
  wpp text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- RLS sem políticas: a chave pública (anon) do Supabase não lê nem altera nada
-- aqui. O site acessa estas tabelas pelo servidor, via DATABASE_URL.
alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.unidades enable row level security;

-- 4. Primeiro acesso: senha provisória, com troca obrigatória no primeiro login
insert into public.admin_users (email, password_hash)
values ('informatica@somosempilhadeiras.com.br', '$2b$12$wJQthl82/onxa63mlGlyiODcpcMbNuVaOh1EVLDxThRIKqjYr6yBm')
on conflict (email) do nothing;

-- 5. Unidades que já estavam no site
insert into public.unidades
  (slug, city, uf, type, status, date, text, region, representant, role, address, operation, mail, phone, wpp, latitude, longitude, position)
values
  ('go', 'Goiânia', 'GO', 'Matriz', 'Operação Total', '2023', 'Nossa casa, onde tudo começou. Sede administrativa e operacional.', 'Estado de GO', 'Khryss Mylla', 'Comercial', 'Av. Caiapó, 1190 - Santa Genoveva, Goiânia - GO, 74672-400', 'Seg a Sex, 07h às 17h', 'comercial@somosempilhadeiras.com.br', '(62) 9 9183-4188', '5562991834188', -16.679, -49.255, 1),
  ('df', 'Brasília', 'DF', 'Filial', 'Ativo', '2024', 'Atendendo o coração do Brasil com agilidade e precisão logística.', 'Distrito Federal', 'Maike Jhonny', 'Consultor de Negócios', 'Scia Q 14 Conjunto 1, 1,  - Brasília/DF - CEP: 71250-010', 'Seg a Sex, 07h às 17h', 'comercial@somosempilhadeiras.com.br', '(61) 9 9337-9261', '5561993379261', -15.793, -47.887, 2),
  ('to', 'Palmas', 'TO', 'Filial', 'Ativo', '2025', 'Expandindo horizontes no norte, apoiando o agronegócio.', 'Estado de TO', 'Alexandra Barbosa', 'Consultora de Negócios', 'RUA 11 C-01 LT 05, JARDIM AURENY IV, 77.060-017', 'Seg a Sex, 07h às 17h', 'comercial@somosempilhadeiras.com.br', '(63) 9 9297-2396', '5563992972396', -10.183, -48.327, 3),
  ('ba', 'Luís Eduardo Magalhães', 'BA', 'Filial', 'Ativo', '2024', 'Energia e força para o nordeste, com frota especializada.', 'Oeste da BA', 'Cristiane Rodrigues', 'Consultora de Negócios', 'Av. Luís Eduardo Magalhães, QD 02 - LT 26, LEM - BA', 'Seg a Sex, 08h às 18h', 'comercial@somosempilhadeiras.com.br', '77 9 8166-0577', '5577981660577', -12.095, -45.796, 4),
  ('pe', 'Recife', 'PE', 'Base de Apoio', 'Ativo', '2025', 'Nova base estratégica para o litoral e indústrias da região.', 'Estado de PE', 'Alan Santana', 'Gerente Regional', 'Estrada de Curcurana 572, Barra de Jangada, Jaboatão dos Guararapes PE, 54490-064.', 'Seg a Sex, 07h às 17h', 'comercial@somosempilhadeiras.com.br', '(81) 9 9258-6532', '5581992586532', -8.047, -34.877, 5)
on conflict (slug) do nothing;

commit;
