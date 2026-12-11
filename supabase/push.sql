-- Chispa · avisos con la app cerrada. Pega esto en SQL Editor y ejecuta (una sola vez).
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.chispa_push (
  user_id uuid primary key references auth.users(id) on delete cascade,
  sub jsonb not null,
  tz text not null default 'UTC',
  rem jsonb not null default '{}'::jsonb,
  plan_dows int[] not null default '{}',
  sent jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.chispa_push enable row level security;
drop policy if exists "chispa_push_own" on public.chispa_push;
create policy "chispa_push_own" on public.chispa_push for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.chispa_push to authenticated;

-- llaves de cifrado de los avisos (solo las lee la función del servidor)
create table if not exists public.chispa_vapid (id int primary key, pub text not null, priv text not null);
alter table public.chispa_vapid enable row level security;
revoke all on public.chispa_vapid from anon, authenticated;

-- cada minuto, la función revisa qué avisos tocan
select cron.unschedule('chispa-push-tick') where exists (select 1 from cron.job where jobname = 'chispa-push-tick');
select cron.schedule('chispa-push-tick', '* * * * *', $$
  select net.http_post(
    url := 'https://iohrpgfqoqdxircrewfr.supabase.co/functions/v1/chispa-push',
    headers := '{"Content-Type":"application/json","apikey":"sb_publishable_Nr9B14NGDSPVctM8a6u7_g_zUjDo0Kp"}'::jsonb,
    body := '{"action":"tick"}'::jsonb
  );
$$);

-- permisos para la función del servidor (necesario en proyectos nuevos de Supabase)
grant usage on schema public to service_role;
grant all on public.chispa_vapid, public.chispa_push, public.chispa_state to service_role;
