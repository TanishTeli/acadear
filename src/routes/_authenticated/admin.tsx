import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, EmptyState } from "@/components/gracademics/platform";
import { fmtDate } from "@/components/gracademics/listings";
import { supabase } from "@/integrations/supabase/client";
import { categoryBySlug } from "@/lib/categories";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";
import { FeedManager } from "@/components/gracademics/feed-manager";
import { LearnerAdmin } from "@/components/gracademics/learner-admin";
import { QuizReview } from "@/components/gracademics/quiz-review";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    ...pageHead("Review Listings", "Moderate submitted listings on ACADEAR."),
    meta: [
      ...pageHead("Review Listings", "Moderate submitted listings.").meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { isAdmin, loading } = useAuth();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const { data } = useQuery({
    queryKey: ["admin", filter],
    enabled: isAdmin,
    queryFn: async () =>
      (await supabase.from("opportunities").select("*").eq("status", filter).order("created_at"))
        .data ?? [],
  });
  const decide = async (id: string, status: "approved" | "rejected") => {
    await supabase
      .from("opportunities")
      .update({ status, review_note: notes[id] || null })
      .eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin"] });
  };
  if (loading)
    return (
      <Shell>
        <p className="site-container py-16 text-sm">Loading…</p>
      </Shell>
    );
  if (!isAdmin)
    return (
      <Shell>
        <div className="site-container py-16">
          <EmptyState
            title="Reviewers only"
            description="This page is for ACADEAR reviewers."
          />
        </div>
      </Shell>
    );
  return (
    <Shell>
      <PageHeader
        kicker="MODERATION"
        title="Review listings"
        description="Approve genuine listings; reject spam, fake prizes or misleading offers."
      />
      <div className="site-container page-main">
        <LearnerAdmin />
        <div className="mb-6 flex gap-2">
          {["pending", "approved", "rejected"].map((s) => (
            <Button
              key={s}
              size="sm"
              variant={filter === s ? "default" : "outline"}
              onClick={() => setFilter(s)}
              className="capitalize"
            >
              {s}
            </Button>
          ))}
        </div>
        {!data?.length ? (
          <EmptyState title="Nothing here" description="No listings with this status." />
        ) : (
          <div className="space-y-4">
            {data.map((o) => (
              <div key={o.id} className="rounded-xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      {categoryBySlug(o.category)?.singular} · deadline {fmtDate(o.deadline)} ·{" "}
                      {o.mode}
                    </p>
                    <Link
                      to="/opportunities/$id"
                      params={{ id: o.id }}
                      className="text-lg font-semibold text-primary"
                    >
                      {o.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {o.organizer}
                      {o.contact_email ? ` · ${o.contact_email}` : ""}
                    </p>
                    <p className="mt-2 text-sm">{o.summary}</p>
                    {o.external_link && (
                      <a
                        className="text-xs text-primary underline"
                        href={o.external_link}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                      >
                        {o.external_link}
                      </a>
                    )}
                  </div>
                  <div className="flex w-full max-w-xs flex-col gap-2">
                    <input
                      className="field"
                      placeholder="Note to host (optional)"
                      value={notes[o.id] ?? ""}
                      onChange={(e) => setNotes({ ...notes, [o.id]: e.target.value })}
                    />
                    <div className="flex gap-2">
                      {o.status !== "approved" && (
                        <Button size="sm" onClick={() => decide(o.id, "approved")}>
                          Approve
                        </Button>
                      )}
                      {o.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => decide(o.id, "rejected")}
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <QuizReview />
        <FeedManager />
      </div>
    </Shell>
  );
}
