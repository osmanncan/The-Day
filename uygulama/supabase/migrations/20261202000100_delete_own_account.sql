begin;

create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_id uuid := auth.uid();
  caller_claims jsonb := auth.jwt();
begin
  if caller_id is null or not exists (
    select 1
    from auth.sessions as session
    where session.user_id = caller_id
      and session.id::text = caller_claims ->> 'session_id'
      and (session.not_after is null or session.not_after > now())
  ) then
    raise exception 'An active session is required' using errcode = '42501';
  end if;

  if not jsonb_path_exists(
    caller_claims,
    '$.amr[*] ? ((@.method == "password" || @.method == "oauth") && @.timestamp >= $oldest && @.timestamp <= $latest)',
    jsonb_build_object('oldest', extract(epoch from now() - interval '10 minutes'), 'latest', extract(epoch from now()))
  ) or jsonb_path_exists(caller_claims, '$.amr[*] ? (@.method == "recovery")') then
    raise exception 'Recent sign-in required' using errcode = 'PT403';
  end if;

  delete from auth.users where id = caller_id;
end;
$$;

revoke all on function public.delete_own_account() from public, anon, authenticated;
grant execute on function public.delete_own_account() to authenticated;

commit;
