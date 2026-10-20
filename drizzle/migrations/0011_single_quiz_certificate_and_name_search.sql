ALTER TABLE public.certificates ADD COLUMN canonical_certificate_id text;
WITH ranked AS (SELECT id, first_value(id) OVER (PARTITION BY user_id, quiz_id ORDER BY issued_at, id) AS first_id FROM public.certificates WHERE quiz_id IS NOT NULL) UPDATE public.certificates c SET canonical_certificate_id = r.first_id FROM ranked r WHERE c.id = r.id AND r.id <> r.first_id;
CREATE UNIQUE INDEX certificates_one_per_quiz_learner ON public.certificates(quiz_id,user_id) WHERE quiz_id IS NOT NULL AND canonical_certificate_id IS NULL;
CREATE OR REPLACE FUNCTION public.on_quiz_submitted() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE q record; _cid text;
BEGIN
IF old.submitted_at IS NOT NULL OR new.submitted_at IS NULL THEN RETURN new; END IF;
SELECT * INTO q FROM public.quizzes WHERE id=new.quiz_id;
IF NOT new.late AND coalesce(new.total,0)>0 THEN
INSERT INTO public.certificates(id,user_id,recipient_name,kind,event_title,organizer,event_dates,mode,eligibility,source,quiz_id,attempt_id,score)
VALUES(public.new_certificate_id('QZ'),new.user_id,coalesce(public.display_name_of(new.user_id),'Student'),CASE WHEN new.score*100>=new.total*80 THEN 'Achievement' ELSE 'Completion' END,q.title,'Acadear',to_char(new.submitted_at,'DD Mon YYYY'),'Online','Open','quiz',q.id,new.id,new.score||'/'||new.total)
ON CONFLICT (quiz_id,user_id) WHERE quiz_id IS NOT NULL AND canonical_certificate_id IS NULL DO NOTHING;
END IF;
SELECT id INTO _cid FROM public.certificates WHERE quiz_id=new.quiz_id AND user_id=new.user_id AND canonical_certificate_id IS NULL;
PERFORM public.notify(new.user_id,'quiz','Quiz completed','You scored '||coalesce(new.score,0)||'/'||coalesce(new.total,0)||' in '||q.title,CASE WHEN _cid IS NOT NULL THEN '/certificate/'||_cid ELSE '/quizzes/'||q.id END);
RETURN new;
END $$;
CREATE OR REPLACE FUNCTION public.verify_certificate(_id text) RETURNS TABLE(id text,recipient_name text,kind text,event_title text,organizer text,event_dates text,mode text,eligibility text,score text,revoked boolean,issued_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT c.id,c.recipient_name,c.kind,c.event_title,c.organizer,c.event_dates,c.mode,c.eligibility,c.score,c.revoked,c.issued_at FROM public.certificates c
WHERE char_length(trim(_id)) BETWEEN 2 AND 120 AND (c.id=upper(trim(_id)) OR (c.canonical_certificate_id IS NULL AND lower(trim(c.recipient_name))=lower(trim(_id)))) ORDER BY c.issued_at DESC,c.id LIMIT 50 $$;
REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon,authenticated;
