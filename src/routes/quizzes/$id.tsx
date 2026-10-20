import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Timer, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, EmptyState } from "@/components/gracademics/platform";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/quizzes/$id")({
  head: () => pageHead("Play Quiz", "Answer timed questions and get your score instantly."),
  component: Play,
});

type Q = { id: string; position: number; prompt: string; options: string[] };
type Result = {
  score: number;
  total: number;
  late: boolean;
  results: Record<string, { correct: number; chosen: number | null }>;
};

function Play() {
  const { id } = Route.useParams();
  const { user, loading: authLoading } = useAuth();
  const valid = /^[0-9a-f-]{36}$/i.test(id);
  const { data: quiz, isLoading } = useQuery({
    queryKey: ["quiz", id],
    enabled: valid,
    queryFn: async () =>
      (await supabase.from("quizzes").select("*").eq("id", id).maybeSingle()).data,
  });
  const { data: questions } = useQuery({
    queryKey: ["quiz-q", id],
    enabled: valid,
    queryFn: async () =>
      ((await supabase.rpc("quiz_questions_public", { _quiz_id: id })).data ?? []) as Q[],
  });

  const [attempt, setAttempt] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const secs = quiz?.seconds_per_question ?? 30;
  const qs = questions ?? [];

  const submit = async () => {
    if (!attempt || busy) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("submit_quiz_attempt", {
      _attempt_id: attempt,
      _answers: answersRef.current,
    });
    setBusy(false);
    if (error) return setErr(error.message);
    const r = (data as unknown as Result[])[0];
    setResult(r ?? null);
    if (user) {
      const { data: certificate } = await supabase.from('certificates').select('id').eq('quiz_id', id).eq('user_id', user.id).is('canonical_certificate_id', null).maybeSingle();
      setCertificateId(certificate?.id ?? null);
    }
  };

  const next = () => {
    if (idx + 1 >= qs.length) void submit();
    else {
      setIdx((i) => i + 1);
      setLeft(secs);
    }
  };

  useEffect(() => {
    if (!attempt || result) return;
    if (left <= 0) {
      next();
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, attempt, result]);

  const start = async () => {
    setErr("");
    const { data, error } = await supabase.rpc("start_quiz_attempt", { _quiz_id: id });
    if (error) return setErr(error.message);
    setAnswers({});
    setIdx(0);
    setResult(null);
    setLeft(secs);
    setAttempt(data as string);
  };

  if (isLoading)
    return (
      <Shell>
        <p className="site-container py-16 text-sm">Loading…</p>
      </Shell>
    );
  if (!quiz || !valid)
    return (
      <Shell>
        <div className="site-container py-16">
          <EmptyState title="Quiz not found" description="It may still be under review." />
        </div>
      </Shell>
    );

  const q = qs[idx];
  return (
    <Shell>
      <div className="site-container page-main max-w-2xl">
        <Link to="/quizzes" className="mb-6 inline-flex items-center gap-1 text-sm text-primary">
          <ArrowLeft className="size-4" /> All quizzes
        </Link>
        <h1 className="text-2xl font-bold">{quiz.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{quiz.description}</p>

        {result ? (
          <div className="mt-8 space-y-4">
            <div className="rounded-xl border bg-accent/40 p-6 text-center">
              <p className="text-sm text-muted-foreground">Your score</p>
              <p className="text-4xl font-bold text-primary">
                {result.score}/{result.total}
              </p>
              {result.late && (
                <p className="mt-2 text-xs text-destructive">
                  Submitted after the time limit, so it scored 0.
                </p>
              )}
              <p className="mt-2 text-xs text-muted-foreground">Saved to your results.</p>
            </div>
            {qs.map((qq, i) => {
              const r = result.results[qq.id];
              const ok = r && r.chosen === r.correct;
              return (
                <div key={qq.id} className="rounded-lg border p-4 text-sm">
                  <p className="font-medium">
                    {ok ? (
                      <Check className="mr-1 inline size-4 text-primary" />
                    ) : (
                      <X className="mr-1 inline size-4 text-destructive" />
                    )}
                    {i + 1}. {qq.prompt}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Correct: {qq.options[r?.correct ?? 0]}
                    {!ok && ` · Yours: ${r?.chosen != null ? qq.options[r.chosen] : "no answer"}`}
                  </p>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-3">
              {certificateId && <Button asChild><Link to="/certificate/$id" params={{ id: certificateId }}>View certificate</Link></Button>}
              <Button variant="outline" onClick={start}>Try again</Button>
            </div>
          </div>
        ) : attempt && q ? (
          <div className="mt-8 rounded-xl border p-6">
            <div className="mb-4 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                Question {idx + 1} of {qs.length}
              </span>
              <span
                className={`flex items-center gap-1 font-semibold ${left <= 5 ? "text-destructive" : "text-primary"}`}
              >
                <Timer className="size-3" /> {left}s
              </span>
            </div>
            <div className="mb-5 h-1 rounded bg-muted">
              <div
                className="h-1 rounded bg-primary transition-all"
                style={{ width: `${(left / secs) * 100}%` }}
              />
            </div>
            <p className="text-lg font-medium">{q.prompt}</p>
            <div className="mt-4 grid gap-2">
              {q.options.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                  className={`rounded-lg border p-3 text-left text-sm transition hover:border-primary ${answers[q.id] === i ? "border-primary bg-accent" : ""}`}
                >
                  {o}
                </button>
              ))}
            </div>
            <Button className="mt-5" onClick={next} disabled={busy}>
              {idx + 1 >= qs.length ? "Submit" : "Next"}
            </Button>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border p-6">
            <p className="text-sm">
              {qs.length} questions · {secs} seconds each. Unanswered questions score zero when time
              runs out.
            </p>
            {authLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your account…</p> : user ? (
              <Button className="mt-4" onClick={start} disabled={!qs.length}>
                Start quiz
              </Button>
            ) : (
              <Button asChild className="mt-4">
                <Link to="/login" search={{ redirect: `/quizzes/${id}` }}>
                  Log in to play
                </Link>
              </Button>
            )}
          </div>
        )}
        {err && <p className="mt-4 text-sm text-destructive">{err}</p>}
      </div>
    </Shell>
  );
}
