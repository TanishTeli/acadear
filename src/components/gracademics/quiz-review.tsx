import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function QuizReview() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin-quizzes"],
    queryFn: async () =>
      (
        await supabase
          .from("quizzes")
          .select(
            "id,title,description,seconds_per_question,quiz_questions(prompt,options,correct_index)",
          )
          .eq("status", "pending")
          .order("created_at")
      ).data ?? [],
  });
  const decide = async (id: string, status: "approved" | "rejected") => {
    await supabase.from("quizzes").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-quizzes"] });
  };
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold">Pending quizzes</h2>
      {!data?.length ? (
        <p className="text-sm text-muted-foreground">No quizzes waiting for review.</p>
      ) : (
        <div className="space-y-4">
          {data.map((q) => (
            <div key={q.id} className="rounded-xl border p-5">
              <p className="font-semibold">{q.title}</p>
              <p className="text-sm text-muted-foreground">
                {q.description} · {q.seconds_per_question}s per question
              </p>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
                {q.quiz_questions.map((qq, i) => (
                  <li key={i}>
                    {qq.prompt} —{" "}
                    <span className="text-primary">{qq.options[qq.correct_index]}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => decide(q.id, "approved")}>
                  Approve
                </Button>
                <Button size="sm" variant="outline" onClick={() => decide(q.id, "rejected")}>
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
