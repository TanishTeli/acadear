DROP POLICY IF EXISTS "teams public read" ON public.teams;
DROP POLICY IF EXISTS "members public read" ON public.team_members;

CREATE POLICY "members read teams" ON public.teams
FOR SELECT TO authenticated
USING (
  auth.uid() = leader_id
  OR EXISTS (
    SELECT 1 FROM public.team_members tm
    WHERE tm.team_id = teams.id AND tm.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "members read team members" ON public.team_members
FOR SELECT TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.id = team_members.team_id AND t.leader_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);