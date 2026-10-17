import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Timer, Trophy, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, EmptyState } from "@/components/gracademics/platform";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/quizzes/")({
  head: () =>
    pageHead(
      "Quizzes",
      "Play timed quizzes on ACADEAR with automatic scoring and saved results.",
    ),
  component: Quizzes,
});

function Quizzes() {
  const { user, loading: authLoading } = useAuth();
  const { data: quizzes, isLoading } = useQuery({
    queryKey: ["quizzes"],
    queryFn: async () =>
      (
        await supabase
          .from("quizzes")
          .select("id,title,description,seconds_per_question,created_at")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
      ).data ?? [],
  });
  const { data: results } = useQuery({
    queryKey: ["my-attempts", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("quiz_attempts")
          .select("id,score,total,late,submitted_at,quizzes(title)")
          .eq("user_id", user!.id)
          .not("submitted_at", "is", null)
          .order("submitted_at", { ascending: false })
          .limit(20)
      ).data ?? [],
  });
  return (
    <Shell>
      <PageHeader
        kicker="PLAY · LEARN · SCORE"
        title="Quizzes"
        description="Timed questions, instant automatic scoring. Sign in to save your results."
        action={
          <Button asChild variant="outline">
            <Link to="/quiz-builder">
              <Plus className="mr-1 size-4" /> Create a quiz
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : !quizzes?.length ? (
            <EmptyState
              title="No live quizzes yet"
              description="Quizzes appear here once a host creates one and it passes review."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {quizzes.map((q) => (
                <Link
                  key={q.id}
                  to="/quizzes/$id"
                  params={{ id: q.id }}
                  className="rounded-xl border p-5 transition hover:border-primary"
                >
                  <h3 className="font-semibold">{q.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{q.description}</p>
                  <p className="mt-3 flex items-center gap-1 text-xs text-primary">
                    <Timer className="size-3" /> {q.seconds_per_question}s per question
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
        <aside className="rounded-xl border p-5">
          <h2 className="flex items-center gap-2 font-semibold">
            <Trophy className="size-4 text-primary" /> Your results
          </h2>
          {authLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your account…</p> : !user ? (
            <p className="mt-2 text-sm text-muted-foreground">
              <Link to="/login" search={{ redirect: "/quizzes" }} className="text-primary underline">
                Log in
              </Link>{" "}
              to save and see your scores.
            </p>
          ) : !results?.length ? (
            <p className="mt-2 text-sm text-muted-foreground">No attempts yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {results.map((r) => (
                <li key={r.id} className="flex justify-between gap-2 border-b pb-2">
                  <span className="truncate">
                    {(r.quizzes as { title: string } | null)?.title ?? "Quiz"}
                  </span>
                  <span className="font-semibold text-primary">
                    {r.late ? "Late" : `${r.score}/${r.total}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Shell>
  );
}
