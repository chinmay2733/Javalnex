create table public.agencies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid()
    references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  website text,
  niche text,
  target_brands text,
  created_at timestamptz not null default now()
);

alter table public.agencies enable row level security;

revoke all on public.agencies from anon, authenticated;
grant select, insert, update on public.agencies to authenticated;

create policy "Owner can view agency"
  on public.agencies for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "Owner can create agency"
  on public.agencies for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "Owner can update agency"
  on public.agencies for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
