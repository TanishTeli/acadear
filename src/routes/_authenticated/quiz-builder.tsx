import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/quiz-builder")({
  head: () => pageHead("Create a Quiz", "Build a timed multiple-choice quiz on ACADEAR."),
  component: Builder,
});

type DraftQ = { prompt: string; options: string[]; correct: number };
const blank = (): DraftQ => ({ prompt: "", options: ["", "", "", ""], correct: 0 });

function Builder() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [secs, setSecs] = useState(30);
  const [qs, setQs] = useState<DraftQ[]>([blank()]);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);

  const { data: mine } = useQuery({
    queryKey: ["my-quizzes", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (
        await supabase
          .from("quizzes")
          .select("id,title,status,created_at")
          .eq("host_id", user!.id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  const upd = (i: number, p: Partial<DraftQ>) =>
    setQs((all) => all.map((q, j) => (j === i ? { ...q, ...p } : q)));

  const save = async () => {
    setErr("");
    setOk("");
    if (!title.trim()) return setErr("Add a quiz title.");
    const clean = qs
      .map((q) => ({ ...q, options: q.options.map((o) => o.trim()) }))
      .filter((q) => q.prompt.trim());
    if (!clean.length) return setErr("Add at least one question.");
    for (const [i, q] of clean.entries()) {
      const opts = q.options.filter(Boolean);
      if (opts.length < 2) return setErr(`Question ${i + 1} needs at least 2 options.`);
      if (!q.options[q.correct])
        return setErr(`Pick a filled-in correct answer for question ${i + 1}.`);
    }
    setBusy(true);
    const { data: quiz, error } = await supabase
      .from("quizzes")
      .insert({
        host_id: user!.id,
        title: title.trim(),
        description: desc.trim(),
        seconds_per_question: Math.min(600, Math.max(5, secs)),
        status: "pending",
      })
      .select("id")
      .single();
    if (error || !quiz) {
      setBusy(false);
      return setErr("Could not save the quiz.");
    }
    const rows = clean.map((q, i) => {
      const filled = q.options.map((o, k) => ({ o, k })).filter((x) => x.o);
      return {
        quiz_id: quiz.id,
        position: i,
        prompt: q.prompt.trim(),
        options: filled.map((x) => x.o),
        correct_index: filled.findIndex((x) => x.k === q.correct),
      };
    });
    const { error: e2 } = await supabase.from("quiz_questions").insert(rows);
    setBusy(false);
    if (e2) return setErr("Quiz saved but questions failed. Please try again.");
    setOk("Submitted for review. It goes live once a reviewer approves it.");
    setTitle("");
    setDesc("");
    setQs([blank()]);
    qc.invalidateQueries({ queryKey: ["my-quizzes"] });
  };

  return (
    <Shell>
      <PageHeader
        kicker="FREE TO HOST"
        title="Create a quiz"
        description="Multiple-choice questions with a timer per question. Answers stay hidden from players and are scored automatically."
      />
      <div className="site-container page-main grid max-w-5xl gap-8 lg:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <input
            className="field"
            placeholder="Quiz title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="field"
            rows={3}
            placeholder="What is this quiz about?"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
          />
          <label className="flex items-center gap-2 text-sm">
            Seconds per question
            <input
              type="number"
              min={5}
              max={600}
              className="field w-24"
              value={secs}
              onChange={(e) => setSecs(Number(e.target.value))}
            />
          </label>
          {qs.map((q, i) => (
            <div key={i} className="space-y-2 rounded-xl border p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Question {i + 1}</p>
                {qs.length > 1 && (
                  <button
                    type="button"
                    aria-label="Remove question"
                    onClick={() => setQs(qs.filter((_, j) => j !== i))}
                  >
                    <Trash2 className="size-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <input
                className="field"
                placeholder="Question"
                value={q.prompt}
                onChange={(e) => upd(i, { prompt: e.target.value })}
              />
              {q.options.map((o, k) => (
                <label key={k} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={`c${i}`}
                    checked={q.correct === k}
                    onChange={() => upd(i, { correct: k })}
                    aria-label={`Option ${k + 1} is correct`}
                  />
                  <input
                    className="field"
                    placeholder={`Option ${k + 1}`}
                    value={o}
                    onChange={(e) =>
                      upd(i, { options: q.options.map((x, m) => (m === k ? e.target.value : x)) })
                    }
                  />
                </label>
              ))}
              <p className="text-[11px] text-muted-foreground">Select the correct answer.</p>
            </div>
          ))}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setQs([...qs, blank()])}>
              <Plus className="mr-1 size-4" /> Add question
            </Button>
            <Button onClick={save} disabled={busy}>
              {busy ? "Saving…" : "Submit for review"}
            </Button>
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          {ok && <p className="text-sm text-primary">{ok}</p>}
        </div>
        <aside className="rounded-xl border p-5">
          <h2 className="font-semibold">Your quizzes</h2>
          {!mine?.length ? (
            <p className="mt-2 text-sm text-muted-foreground">None yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {mine.map((m) => (
                <li key={m.id} className="flex justify-between gap-2">
                  {m.status === "approved" ? (
                    <Link to="/quizzes/$id" params={{ id: m.id }} className="truncate text-primary">
                      {m.title}
                    </Link>
                  ) : (
                    <span className="truncate">{m.title}</span>
                  )}
                  <span className="text-xs capitalize text-muted-foreground">{m.status}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Shell>
  );
}
