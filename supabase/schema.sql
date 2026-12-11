-- Chispa · tabla de sincronización (una fila por usuario)
create table if not exists public.chispa_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.chispa_state enable row level security;

drop policy if exists "chispa_select_own" on public.chispa_state;
drop policy if exists "chispa_insert_own" on public.chispa_state;
drop policy if exists "chispa_update_own" on public.chispa_state;
drop policy if exists "chispa_delete_own" on public.chispa_state;

create policy "chispa_select_own" on public.chispa_state for select to authenticated using (auth.uid() = user_id);
create policy "chispa_insert_own" on public.chispa_state for insert to authenticated with check (auth.uid() = user_id);
create policy "chispa_update_own" on public.chispa_state for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "chispa_delete_own" on public.chispa_state for delete to authenticated using (auth.uid() = user_id);

-- Permisos para usuarios con sesión (necesario en proyectos nuevos de Supabase)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.chispa_state to authenticated;
