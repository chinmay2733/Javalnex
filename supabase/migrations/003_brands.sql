create table public.brands (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references public.agencies(owner_id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  niche text not null,
  contact_email text,
  created_at timestamptz not null default now()
);

alter table public.brands enable row level security;
revoke all on public.brands from anon, authenticated;
grant select, insert, delete on public.brands to authenticated;

create policy "Owner manages brands"
  on public.brands for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
