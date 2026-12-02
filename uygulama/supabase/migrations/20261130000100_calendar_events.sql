create table public.calendar_events (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 128),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  primary key (owner_id, id)
);

alter table public.calendar_events enable row level security;

revoke all on table public.calendar_events from public, anon, authenticated;
grant select, insert, delete on table public.calendar_events to authenticated;
grant update (payload) on table public.calendar_events to authenticated;

create policy "Owners manage their calendar events"
  on public.calendar_events
  for all
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
