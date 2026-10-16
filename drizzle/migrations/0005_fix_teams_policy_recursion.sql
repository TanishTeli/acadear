create or replace function public.is_team_member(_team uuid, _user uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.team_members where team_id = _team and user_id = _user) $$;
create or replace function public.is_team_leader(_team uuid, _user uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.teams where id = _team and leader_id = _user) $$;
drop policy if exists "members read teams" on public.teams;
create policy "members read teams" on public.teams for select to authenticated using (auth.uid() = leader_id or public.is_team_member(id, auth.uid()) or public.has_role(auth.uid(),'admin'));
drop policy if exists "members read team members" on public.team_members;
create policy "members read team members" on public.team_members for select to authenticated using (public.is_team_member(team_id, auth.uid()) or public.is_team_leader(team_id, auth.uid()) or public.has_role(auth.uid(),'admin'));
drop policy if exists "leave or remove" on public.team_members;
create policy "leave or remove" on public.team_members for delete to authenticated using ((auth.uid() = user_id and not is_leader) or (public.is_team_leader(team_id, auth.uid()) and user_id <> auth.uid()));