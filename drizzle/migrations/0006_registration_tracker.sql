alter table public.registrations add column if not exists status text not null default 'registered';
alter table public.registrations add column if not exists college text;
alter table public.registrations add column if not exists host_note text;
alter table public.registrations add column if not exists updated_at timestamptz not null default now();

create or replace function public.guard_registration() returns trigger language plpgsql security definer set search_path = public as $$
declare o record; is_host boolean;
begin
  select * into o from public.opportunities where id = new.opportunity_id;
  is_host := o.host_id = auth.uid() or public.has_role(auth.uid(),'admin');
  new.updated_at := now();
  if tg_op = 'INSERT' then
    if o.status <> 'approved' then raise exception 'This listing is not open for registration'; end if;
    if o.deadline < current_date then raise exception 'Registration is closed'; end if;
    new.status := 'registered'; new.host_note := null;
    new.college := (select college from public.profiles where id = new.user_id);
    perform public.notify(o.host_id,'registration','New applicant', public.display_name_of(new.user_id) || ' registered for ' || o.title || '.','/host');
    return new;
  end if;
  if is_host and auth.uid() <> old.user_id then
    if new.status not in ('registered','shortlisted','accepted','waitlisted','rejected') then raise exception 'Invalid status'; end if;
    new.user_id := old.user_id; new.opportunity_id := old.opportunity_id; new.note := old.note; new.college := old.college; new.created_at := old.created_at;
    if new.status is distinct from old.status then
      perform public.notify(old.user_id,'registration','Application update','Your application for ' || o.title || ' is now ' || new.status || '.','/opportunities/' || o.id);
    end if;
  else
    new.status := old.status; new.host_note := old.host_note; new.college := old.college;
  end if;
  return new;
end $$;
drop trigger if exists registrations_guard on public.registrations;
create trigger registrations_guard before insert or update on public.registrations for each row execute function public.guard_registration();

drop policy if exists "host updates registrations" on public.registrations;
create policy "host updates registrations" on public.registrations for update to authenticated
using (exists (select 1 from public.opportunities o where o.id = registrations.opportunity_id and (o.host_id = auth.uid() or public.has_role(auth.uid(),'admin'))))
with check (exists (select 1 from public.opportunities o where o.id = registrations.opportunity_id and (o.host_id = auth.uid() or public.has_role(auth.uid(),'admin'))));
grant update on public.registrations to authenticated;

drop function if exists public.event_registrants(uuid);
create function public.event_registrants(_opportunity_id uuid)
returns table(user_id uuid, display_name text, college text, note text, status text, host_note text, registered_at timestamptz, certificate_id text)
language sql stable security definer set search_path = public as $$
select r.user_id, public.display_name_of(r.user_id), r.college, r.note, r.status, r.host_note, r.created_at, c.id
from public.registrations r join public.opportunities o on o.id = r.opportunity_id
left join public.certificates c on c.opportunity_id = r.opportunity_id and c.user_id = r.user_id
where r.opportunity_id = _opportunity_id and (o.host_id = auth.uid() or public.has_role(auth.uid(),'admin'))
order by r.created_at $$;
revoke execute on function public.event_registrants(uuid) from anon, public;
grant execute on function public.event_registrants(uuid) to authenticated;