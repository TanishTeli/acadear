CREATE TABLE public.team_invitations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE, inviter_id uuid NOT NULL, invitee_id uuid NOT NULL, status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')), created_at timestamptz NOT NULL DEFAULT now(), responded_at timestamptz);
GRANT SELECT ON public.team_invitations TO authenticated;
GRANT ALL ON public.team_invitations TO service_role;
ALTER TABLE public.team_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "participants read invitations" ON public.team_invitations FOR SELECT TO authenticated USING(invitee_id=auth.uid() OR public.is_team_leader(team_id,auth.uid()));
CREATE UNIQUE INDEX team_invitations_one_pending ON public.team_invitations(team_id,invitee_id) WHERE status='pending';
CREATE OR REPLACE FUNCTION public.send_team_invitation(_team_id uuid,_invitee_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t record; invitation uuid;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
SELECT * INTO t FROM public.teams WHERE id=_team_id FOR UPDATE;
IF NOT FOUND OR t.leader_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Only the team leader can invite'; END IF;
PERFORM 1 FROM public.profiles WHERE id=_invitee_id AND available AND profile_completed AND is_public FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'This student is not accepting invitations'; END IF;
IF EXISTS(SELECT 1 FROM public.team_members WHERE team_id=t.id AND user_id=_invitee_id) THEN RAISE EXCEPTION 'Student is already a member'; END IF;
IF (SELECT count(*) FROM public.team_members WHERE team_id=t.id)>=t.max_members THEN RAISE EXCEPTION 'Team is full'; END IF;
IF EXISTS(SELECT 1 FROM public.team_invitations WHERE team_id=t.id AND invitee_id=_invitee_id AND status='pending') THEN RAISE EXCEPTION 'An invitation is already pending'; END IF;
INSERT INTO public.team_invitations(team_id,inviter_id,invitee_id) VALUES(t.id,auth.uid(),_invitee_id) RETURNING id INTO invitation;
PERFORM public.notify(_invitee_id,'team','Team invitation','You have been invited to '||t.name||'.','/teams?tab=Teams');
RETURN invitation;
END $$;
REVOKE ALL ON FUNCTION public.send_team_invitation(uuid,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.send_team_invitation(uuid,uuid) TO authenticated;
CREATE OR REPLACE FUNCTION public.respond_team_invitation(_invitation_id uuid,_accept boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE i record; t record; team uuid;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
SELECT team_id INTO team FROM public.team_invitations WHERE id=_invitation_id AND invitee_id=auth.uid();
IF NOT FOUND THEN RAISE EXCEPTION 'Invitation not found'; END IF;
SELECT * INTO t FROM public.teams WHERE id=team FOR UPDATE;
SELECT * INTO i FROM public.team_invitations WHERE id=_invitation_id AND invitee_id=auth.uid() AND status='pending' FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Invitation has already been answered'; END IF;
IF _accept THEN
PERFORM 1 FROM public.profiles WHERE id=auth.uid() AND available FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Turn on Open to collaborate before accepting'; END IF;
IF NOT EXISTS(SELECT 1 FROM public.team_members WHERE team_id=t.id AND user_id=auth.uid()) THEN
IF (SELECT count(*) FROM public.team_members WHERE team_id=t.id)>=t.max_members THEN RAISE EXCEPTION 'Team is full'; END IF;
INSERT INTO public.team_members(team_id,user_id,display_name) VALUES(t.id,auth.uid(),public.display_name_of(auth.uid()));
END IF;
UPDATE public.team_requests SET status='accepted' WHERE team_id=t.id AND user_id=auth.uid() AND status='pending';
END IF;
UPDATE public.team_invitations SET status=CASE WHEN _accept THEN 'accepted' ELSE 'declined' END,responded_at=now() WHERE id=i.id;
PERFORM public.notify(t.leader_id,'team','Invitation answered',public.display_name_of(auth.uid())||CASE WHEN _accept THEN ' accepted' ELSE ' declined' END||' your team invitation.','/teams?tab=Teams');
END $$;
REVOKE ALL ON FUNCTION public.respond_team_invitation(uuid,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.respond_team_invitation(uuid,boolean) TO authenticated;
CREATE OR REPLACE FUNCTION public.my_team_invitations() RETURNS TABLE(id uuid,team_id uuid,team_name text,description text,inviter_name text,status text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT i.id,i.team_id,t.name,t.description,public.display_name_of(i.inviter_id),i.status FROM public.team_invitations i JOIN public.teams t ON t.id=i.team_id WHERE auth.uid() IS NOT NULL AND i.invitee_id=auth.uid() AND i.status='pending' ORDER BY i.created_at DESC $$;
REVOKE ALL ON FUNCTION public.my_team_invitations() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.my_team_invitations() TO authenticated;
CREATE OR REPLACE FUNCTION public.decide_team_request(_request_id uuid,_accept boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r record;t record;team uuid;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
SELECT team_id INTO team FROM public.team_requests WHERE id=_request_id;
SELECT * INTO t FROM public.teams WHERE id=team FOR UPDATE;
IF NOT FOUND OR t.leader_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Only the team leader can decide'; END IF;
SELECT * INTO r FROM public.team_requests WHERE id=_request_id AND status='pending' FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Request not found'; END IF;
IF _accept AND NOT EXISTS(SELECT 1 FROM public.team_members WHERE team_id=t.id AND user_id=r.user_id) THEN
IF (SELECT count(*) FROM public.team_members WHERE team_id=t.id)>=t.max_members THEN RAISE EXCEPTION 'Team is full'; END IF;
INSERT INTO public.team_members(team_id,user_id,display_name) VALUES(t.id,r.user_id,public.display_name_of(r.user_id));
PERFORM public.notify(r.user_id,'team','Team request accepted','You joined '||t.name||'.','/teams?tab=Teams');
END IF;
UPDATE public.team_requests SET status=CASE WHEN _accept THEN 'accepted' ELSE 'declined' END WHERE id=r.id;
END $$;