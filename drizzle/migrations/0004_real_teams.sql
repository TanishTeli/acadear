create unique index if not exists team_members_pk on public.team_members(team_id, user_id);
create unique index if not exists team_requests_one_pending on public.team_requests(team_id, user_id) where status = 'pending';

create or replace function public.add_team_leader() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.team_members(team_id, user_id, display_name, is_leader)
  values (new.id, new.leader_id, public.display_name_of(new.leader_id), true)
  on conflict do nothing;
  return new;
end $$;
drop trigger if exists teams_add_leader on public.teams;
create trigger teams_add_leader after insert on public.teams for each row execute function public.add_team_leader();

create or replace function public.open_teams()
returns table(id uuid, name text, description text, roles text[], max_members int, member_count int, is_member boolean, has_pending boolean)
language sql stable security definer set search_path = public as $$
  select t.id, t.name, t.description, t.roles, t.max_members,
    (select count(*)::int from public.team_members m where m.team_id = t.id),
    exists(select 1 from public.team_members m where m.team_id = t.id and m.user_id = auth.uid()),
    exists(select 1 from public.team_requests r where r.team_id = t.id and r.user_id = auth.uid() and r.status = 'pending')
  from public.teams t
  where auth.uid() is not null
  order by t.created_at desc
$$;
revoke execute on function public.open_teams() from anon, public;
grant execute on function public.open_teams() to authenticated;

create or replace function public.decide_team_request(_request_id uuid, _accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r record; t record;
begin
  select * into r from public.team_requests where id = _request_id and status = 'pending' for update;
  if not found then raise exception 'Request not found'; end if;
  select * into t from public.teams where id = r.team_id;
  if t.leader_id <> auth.uid() then raise exception 'Only the team leader can decide'; end if;
  if _accept then
    if (select count(*) from public.team_members where team_id = t.id) >= t.max_members then raise exception 'Team is full'; end if;
    insert into public.team_members(team_id, user_id, display_name) values (t.id, r.user_id, public.display_name_of(r.user_id)) on conflict do nothing;
    perform public.notify(r.user_id, 'team', 'Team request accepted', 'You joined ' || t.name || '.', '/teams');
  end if;
  update public.team_requests set status = case when _accept then 'accepted' else 'declined' end where id = _request_id;
end $$;
revoke execute on function public.decide_team_request(uuid, boolean) from anon, public;
grant execute on function public.decide_team_request(uuid, boolean) to authenticated;