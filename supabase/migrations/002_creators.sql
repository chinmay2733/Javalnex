create table public.creators (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references public.agencies(owner_id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  handle text,
  niche text,
  followers integer check (followers >= 0),
  created_at timestamptz not null default now()
);

alter table public.creators enable row level security;
revoke all on public.creators from anon, authenticated;
grant select, insert, delete on public.creators to authenticated;

create policy "Owner manages creators"
  on public.creators for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
