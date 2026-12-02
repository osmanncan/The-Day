begin;

alter table public.calendar_events
  add column revision uuid not null default gen_random_uuid(),
  add column deleted boolean not null default false;

create function public.can_sync_calendar()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and not coalesce(jsonb_path_exists(auth.jwt(), '$.amr[*] ? (@.method == "recovery")'), false)
    and exists (
      select 1 from auth.sessions as s
      where s.user_id = auth.uid()
        and s.id::text = auth.jwt() ->> 'session_id'
        and (s.not_after is null or s.not_after > now())
    );
$$;

revoke all on function public.can_sync_calendar() from public, anon, authenticated;
grant execute on function public.can_sync_calendar() to authenticated;
revoke insert, update (payload), delete on public.calendar_events from authenticated;
drop policy "Owners manage their calendar events" on public.calendar_events;
create policy "Accounts read their calendar" on public.calendar_events
  for select to authenticated
  using ((select auth.uid()) = owner_id and (select public.can_sync_calendar()));

create function public.read_calendar_events(target_owner uuid, after_id text)
returns table (id text, revision uuid, payload jsonb)
language plpgsql stable
set search_path = ''
as $$
begin
  if target_owner is null or target_owner is distinct from auth.uid() or not public.can_sync_calendar() then
    raise exception 'Active owner session required' using errcode = '42501';
  end if;
  return query select e.id, e.revision, e.payload from public.calendar_events as e
    where e.owner_id = target_owner and not e.deleted and (after_id is null or e.id > after_id)
    order by e.id limit 250;
end;
$$;

revoke all on function public.read_calendar_events(uuid, text) from public, anon, authenticated;
grant execute on function public.read_calendar_events(uuid, text) to authenticated;

create function public.sync_calendar_changes(target_owner uuid, changes jsonb, import_only boolean)
returns boolean
language plpgsql security definer
set search_path = ''
as $$
declare
  change record;
  existing public.calendar_events%rowtype;
begin
  if target_owner is null or target_owner is distinct from auth.uid() or not public.can_sync_calendar() then
    raise exception 'Active owner session required' using errcode = '42501';
  end if;
  if import_only is null or jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes) not between 1 and 100 then
    raise exception 'Invalid changes' using errcode = '22023';
  end if;
  if (select count(distinct x.id) from jsonb_to_recordset(changes) as x(id text)) <> jsonb_array_length(changes) then
    raise exception 'Duplicate or missing event ID' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(target_owner::text, 0));

  for change in select * from jsonb_to_recordset(changes) as x(id text, base uuid, revision uuid, event jsonb)
  loop
    if change.revision is null or char_length(change.id) not between 1 and 128
      or (import_only and change.event is null)
      or (change.event is not null and (jsonb_typeof(change.event) <> 'object'
        or change.event ->> 'id' is distinct from change.id or pg_column_size(change.event) > 65536)) then
      raise exception 'Invalid event change' using errcode = '22023';
    end if;

    select * into existing from public.calendar_events where owner_id = target_owner and id = change.id;
    if not import_only and change.event is not null
      and (coalesce(existing.deleted, false) or (existing.revision is distinct from change.base and existing.revision is distinct from change.revision)) then
      return false;
    end if;
  end loop;

  for change in select * from jsonb_to_recordset(changes) as x(id text, revision uuid, event jsonb)
  loop
    insert into public.calendar_events as existing_row (owner_id, id, revision, payload, deleted)
      values (target_owner, change.id, change.revision, coalesce(change.event, '{}'::jsonb), change.event is null)
    on conflict (owner_id, id) do update set
      revision = excluded.revision, payload = excluded.payload, deleted = excluded.deleted
    where not import_only and not existing_row.deleted and existing_row.revision <> excluded.revision;
  end loop;
  return true;
end;
$$;

revoke all on function public.sync_calendar_changes(uuid, jsonb, boolean) from public, anon, authenticated;
grant execute on function public.sync_calendar_changes(uuid, jsonb, boolean) to authenticated;

commit;
