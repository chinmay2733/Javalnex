create table public.emails (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid()
    references public.agencies(owner_id) on delete cascade,
  recipient text not null,
  subject text not null,
  body text not null,
  status text not null default 'sending',
  gmail_id text,
  thread_id text,
  created_at timestamptz not null default now(),
  unique (owner_id, recipient)
);
alter table public.emails enable row level security;
revoke all on public.emails from anon, authenticated;
grant select, insert, update, delete on public.emails to authenticated;
create policy "Owner manages emails" on public.emails for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
