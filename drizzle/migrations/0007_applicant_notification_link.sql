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
    perform public.notify(o.host_id,'registration','New applicant', public.display_name_of(new.user_id) || ' registered for ' || o.title || '.','/dashboard?tab=hosted');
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