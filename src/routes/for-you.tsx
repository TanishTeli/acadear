import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, EmptyState } from "@/components/gracademics/platform";
import { fmtDate } from "@/components/gracademics/listings";
import { recommendOpportunities } from "@/lib/recommend.functions";
import { categoryBySlug } from "@/lib/categories";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/for-you")({
  head: () =>
    pageHead(
      "For You — AI Recommendations",
      "Describe your interests and goals and get matched to approved ACADEAR opportunities.",
    ),
  component: ForYou,
});

type Pick = { id: string; title: string; category: string; deadline: string; reason: string };

function ForYou() {
  const { user, loading: authLoading } = useAuth();
  const run = useServerFn(recommendOpportunities);
  const [about, setAbout] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [picks, setPicks] = useState<Pick[] | null>(null);

  const go = async () => {
    setErr("");
    if (about.trim().length < 10) return setErr("Tell us a little more (at least a sentence).");
    setBusy(true);
    try {
      const r = await run({ data: { about: about.trim() } });
      if (!r.ok) setErr(r.error);
      else setPicks(r.picks);
    } catch {
      setErr("Couldn't reach the recommender. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <PageHeader
        kicker="AI MATCHING"
        title="Opportunities for you"
        description="Describe your interests, skills and goals. We'll suggest approved opportunities that fit."
      />
      <div className="site-container page-main max-w-3xl">
        {authLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your account…</p> : !user ? (
          <EmptyState
            title="Log in to get recommendations"
            description="Personal recommendations are available to signed-in students."
            action={
              <Button asChild>
                <Link to="/login" search={{ redirect: "/for-you" }}>
                  Log in
                </Link>
              </Button>
            }
          />
        ) : (
          <>
            <textarea
              className="field"
              rows={5}
              maxLength={2000}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="e.g. 2nd-year CSE student into web development and AI. I want my first internship and to try a hackathon this semester. Prefer online events."
            />
            <Button className="mt-3" onClick={go} disabled={busy}>
              {busy ? (
                <Loader2 className="mr-1 size-4 animate-spin" />
              ) : (
                <Sparkles className="mr-1 size-4" />
              )}
              {busy ? "Finding matches…" : "Recommend opportunities"}
            </Button>
            {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
            {picks && (
              <div className="mt-8 space-y-3">
                {!picks.length ? (
                  <EmptyState
                    title="No matches yet"
                    description="There aren't any open approved opportunities that fit right now. Check back soon."
                  />
                ) : (
                  picks.map((p) => (
                    <Link
                      key={p.id}
                      to="/opportunities/$id"
                      params={{ id: p.id }}
                      className="block rounded-xl border p-5 transition hover:border-primary"
                    >
                      <p className="text-[11px] text-muted-foreground">
                        {categoryBySlug(p.category)?.singular ?? p.category} · deadline{" "}
                        {fmtDate(p.deadline)}
                      </p>
                      <h3 className="font-semibold text-primary">{p.title}</h3>
                      <p className="mt-1 text-sm">{p.reason}</p>
                    </Link>
                  ))
                )}
                <p className="text-xs text-muted-foreground">
                  Suggestions are AI-generated from approved listings — always check the details.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </Shell>
  );
}
