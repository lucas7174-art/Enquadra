-- =====================================================================
-- Enquadra · Etapa 2 · Clientes e ensaios
-- Cole tudo no Supabase > SQL Editor e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- ---------- Clientes ----------
create table if not exists public.clientes (
  id            uuid primary key default gen_random_uuid(),
  fotografo_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome          text not null check (char_length(trim(nome)) between 2 and 120),
  email         text check (email is null or (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  whatsapp      text check (whatsapp is null or whatsapp ~ '^\+55[1-9][0-9][0-9]{8,9}$'),
  cpf           text check (cpf is null or cpf ~ '^[0-9]{11}$'),
  instagram     text check (instagram is null or instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  observacoes   text check (observacoes is null or char_length(observacoes) <= 2000),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, fotografo_id)
);

create index if not exists clientes_fotografo_nome on public.clientes (fotografo_id, nome);

drop trigger if exists clientes_atualizado_em on public.clientes;
create trigger clientes_atualizado_em
  before update on public.clientes
  for each row execute function public.tocar_atualizado_em();

-- ---------- Ensaios ----------
create table if not exists public.ensaios (
  id             uuid primary key default gen_random_uuid(),
  fotografo_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cliente_id     uuid not null,
  titulo         text not null check (char_length(trim(titulo)) between 2 and 120),
  data           date not null,
  hora           time,
  local          text check (local is null or char_length(local) <= 200),
  valor_centavos bigint not null default 0 check (valor_centavos between 0 and 100000000),
  status         text not null default 'agendado' check (status in ('agendado', 'entregue')),
  observacoes    text check (observacoes is null or char_length(observacoes) <= 2000),
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  -- o cliente precisa ser do MESMO fotógrafo (impede misturar dados de contas)
  foreign key (cliente_id, fotografo_id)
    references public.clientes (id, fotografo_id) on delete cascade
);

create index if not exists ensaios_fotografo_data on public.ensaios (fotografo_id, data);
create index if not exists ensaios_cliente on public.ensaios (cliente_id);

drop trigger if exists ensaios_atualizado_em on public.ensaios;
create trigger ensaios_atualizado_em
  before update on public.ensaios
  for each row execute function public.tocar_atualizado_em();

-- Status possíveis: só "agendado" e "entregue".
-- (Se este SQL já tinha sido rodado com "realizado", os ensaios assim voltam para "agendado".)
update public.ensaios set status = 'agendado' where status not in ('agendado', 'entregue');
alter table public.ensaios drop constraint if exists ensaios_status_check;
alter table public.ensaios add constraint ensaios_status_check check (status in ('agendado', 'entregue'));

-- ---------- Segurança por linha (RLS) ----------
alter table public.clientes enable row level security;
alter table public.ensaios  enable row level security;

drop policy if exists "clientes: dono gerencia" on public.clientes;
create policy "clientes: dono gerencia"
  on public.clientes for all
  to authenticated
  using ((select auth.uid()) = fotografo_id)
  with check ((select auth.uid()) = fotografo_id);

drop policy if exists "ensaios: dono gerencia" on public.ensaios;
create policy "ensaios: dono gerencia"
  on public.ensaios for all
  to authenticated
  using ((select auth.uid()) = fotografo_id)
  with check ((select auth.uid()) = fotografo_id);

revoke all on public.clientes, public.ensaios from anon;
revoke all on public.clientes, public.ensaios from authenticated;
grant select, insert, delete on public.clientes, public.ensaios to authenticated;
grant update (nome, email, whatsapp, cpf, instagram, observacoes) on public.clientes to authenticated;
grant update (cliente_id, titulo, data, hora, local, valor_centavos, status, observacoes) on public.ensaios to authenticated;
