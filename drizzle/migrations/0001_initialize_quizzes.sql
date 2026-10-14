create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  title text not null,
  description text not null default '',
  seconds_per_question int not null default 30 check (seconds_per_question between 5 and 600),
  status text not null default 'draft' check (status in ('draft','pending','approved','rejected')),
  created_at timestamptz not null default now()
);
grant select on public.quizzes to anon, authenticated;
grant insert, update, delete on public.quizzes to authenticated;
grant all on public.quizzes to service_role;
alter table public.quizzes enable row level security;
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  position int not null default 0,
  prompt text not null,
  options text[] not null check (array_length(options,1) between 2 and 6),
  correct_index int not null check (correct_index >= 0)
);
grant select, insert, update, delete on public.quiz_questions to authenticated;
grant all on public.quiz_questions to service_role;
alter table public.quiz_questions enable row level security;
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score int,
  total int,
  late boolean not null default false,
  answers jsonb not null default '{}'::jsonb
);
grant select on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to service_role;
alter table public.quiz_attempts enable row level security;
create policy "public reads approved quizzes" on public.quizzes for select to anon, authenticated using (status = 'approved');
create policy "host reads own quizzes" on public.quizzes for select to authenticated using (auth.uid() = host_id);
create policy "admin reads quizzes" on public.quizzes for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "host inserts quizzes" on public.quizzes for insert to authenticated with check (auth.uid() = host_id and status in ('draft','pending'));
create policy "host updates quizzes" on public.quizzes for update to authenticated using (auth.uid() = host_id) with check (auth.uid() = host_id);
create policy "admin updates quizzes" on public.quizzes for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "host deletes quizzes" on public.quizzes for delete to authenticated using (auth.uid() = host_id);
create policy "host manages questions" on public.quiz_questions for all to authenticated using (exists (select 1 from public.quizzes q where q.id = quiz_id and q.host_id = auth.uid())) with check (exists (select 1 from public.quizzes q where q.id = quiz_id and q.host_id = auth.uid()));
create policy "admin reads questions" on public.quiz_questions for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "own attempts" on public.quiz_attempts for select to authenticated using (auth.uid() = user_id);
create policy "host sees attempts" on public.quiz_attempts for select to authenticated using (exists (select 1 from public.quizzes q where q.id = quiz_id and q.host_id = auth.uid()));
create function public.guard_quiz() returns trigger language plpgsql security definer set search_path = public as $$ begin if not public.has_role(auth.uid(),'admin') then if new.status in ('approved','rejected') and (tg_op = 'INSERT' or old.status is distinct from new.status) then raise exception 'Only reviewers can approve quizzes'; end if; if tg_op = 'UPDATE' and old.status = 'approved' and new.status = 'approved' then new.status := 'pending'; end if; end if; return new; end $$;
create trigger guard_quiz before insert or update on public.quizzes for each row execute function public.guard_quiz();
create function public.guard_quiz_question() returns trigger language plpgsql security definer set search_path = public as $$ begin if not public.has_role(auth.uid(),'admin') then update public.quizzes set status = 'pending' where id = coalesce(new.quiz_id, old.quiz_id) and status = 'approved'; end if; return coalesce(new, old); end $$;
create trigger guard_quiz_question after insert or update or delete on public.quiz_questions for each row execute function public.guard_quiz_question();
create function public.quiz_questions_public(_quiz_id uuid) returns table(id uuid, "position" int, prompt text, options text[]) language sql stable security definer set search_path = public as $$ select qq.id, qq.position, qq.prompt, qq.options from public.quiz_questions qq join public.quizzes q on q.id = qq.quiz_id where qq.quiz_id = _quiz_id and q.status = 'approved' order by qq.position, qq.id $$;
create function public.start_quiz_attempt(_quiz_id uuid) returns uuid language plpgsql security definer set search_path = public as $$ declare _id uuid; begin if auth.uid() is null then raise exception 'Sign in to take this quiz'; end if; if not exists (select 1 from public.quizzes where id = _quiz_id and status = 'approved') then raise exception 'Quiz not available'; end if; if (select count(*) from public.quiz_attempts where user_id = auth.uid() and quiz_id = _quiz_id and started_at > now() - interval '1 day') >= 5 then raise exception 'Daily attempt limit reached for this quiz'; end if; insert into public.quiz_attempts (quiz_id, user_id) values (_quiz_id, auth.uid()) returning id into _id; return _id; end $$;
create function public.submit_quiz_attempt(_attempt_id uuid, _answers jsonb) returns table(score int, total int, late boolean, results jsonb) language plpgsql security definer set search_path = public as $$ declare a record; _secs int; _total int; _score int; _late boolean; _results jsonb; begin select * into a from public.quiz_attempts where id = _attempt_id and user_id = auth.uid() for update; if not found then raise exception 'Attempt not found'; end if; if a.submitted_at is not null then raise exception 'Already submitted'; end if; select seconds_per_question into _secs from public.quizzes where id = a.quiz_id; select count(*) into _total from public.quiz_questions where quiz_id = a.quiz_id; _late := now() > a.started_at + make_interval(secs => _secs * _total + 20); select coalesce(count(*) filter (where (_answers ->> qq.id::text)::int = qq.correct_index), 0), coalesce(jsonb_object_agg(qq.id, jsonb_build_object('correct', qq.correct_index, 'chosen', _answers -> qq.id::text)), '{}'::jsonb) into _score, _results from public.quiz_questions qq where qq.quiz_id = a.quiz_id; if _late then _score := 0; end if; update public.quiz_attempts set submitted_at = now(), score = _score, total = _total, late = _late, answers = coalesce(_answers,'{}'::jsonb) where id = _attempt_id; return query select _score, _total, _late, _results; end $$;
revoke execute on function public.start_quiz_attempt(uuid) from anon, public;
revoke execute on function public.submit_quiz_attempt(uuid, jsonb) from anon, public;
grant execute on function public.start_quiz_attempt(uuid) to authenticated;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
grant execute on function public.quiz_questions_public(uuid) to anon, authenticated;