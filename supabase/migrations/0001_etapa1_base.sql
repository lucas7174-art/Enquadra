-- =====================================================================
-- Enquadra · Etapa 1 · Base: perfis dos fotógrafos e logos
-- Cole tudo no Supabase > SQL Editor e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- ---------- Tabela de perfis (1 por fotógrafo) ----------
create table if not exists public.perfis (
  id            uuid primary key references auth.users (id) on delete cascade,
  nome          text not null default ''
                check (char_length(nome) <= 80),
  whatsapp      text
                check (whatsapp is null or whatsapp ~ '^\+55[1-9][0-9][0-9]{8,9}$'),
  logo_path     text
                check (logo_path is null or logo_path like id::text || '/%'),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

comment on table public.perfis is 'Perfil público de cada fotógrafo (nome, WhatsApp, logo).';

-- Atualiza "atualizado_em" sozinho a cada alteração
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists perfis_atualizado_em on public.perfis;
create trigger perfis_atualizado_em
  before update on public.perfis
  for each row execute function public.tocar_atualizado_em();

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome)
  values (
    new.id,
    left(coalesce(trim(new.raw_user_meta_data ->> 'nome'), ''), 80)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- Perfis de quem se cadastrou antes deste SQL existir
insert into public.perfis (id, nome)
select u.id, left(coalesce(trim(u.raw_user_meta_data ->> 'nome'), ''), 80)
from auth.users u
on conflict (id) do nothing;

-- ---------- Segurança por linha (RLS) ----------
alter table public.perfis enable row level security;

drop policy if exists "perfis: dono le" on public.perfis;
create policy "perfis: dono le"
  on public.perfis for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "perfis: dono atualiza" on public.perfis;
create policy "perfis: dono atualiza"
  on public.perfis for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sem políticas de insert/delete: o perfil nasce pelo gatilho acima
-- e é apagado junto com a conta (on delete cascade).

-- Ninguém de fora (anon) acessa a tabela.
-- O fotógrafo logado só pode alterar nome, WhatsApp e logo.
revoke all on public.perfis from anon;
revoke insert, update, delete, truncate on public.perfis from authenticated;
grant select on public.perfis to authenticated;
grant update (nome, whatsapp, logo_path) on public.perfis to authenticated;

-- ---------- Armazenamento das logos ----------
-- Bucket público: a logo aparece nas páginas que o cliente final abre.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Cada fotógrafo só mexe na própria pasta: logos/<id-do-fotografo>/...
drop policy if exists "logos: dono le" on storage.objects;
create policy "logos: dono le"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "logos: dono envia" on storage.objects;
create policy "logos: dono envia"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "logos: dono atualiza" on storage.objects;
create policy "logos: dono atualiza"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "logos: dono apaga" on storage.objects;
create policy "logos: dono apaga"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'logos' and (storage.foldername(name))[1] = (select auth.uid())::text);
