import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Globe2,
  MapPin,
  ShieldCheck,
  Users,
  ExternalLink,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, EmptyState } from "@/components/gracademics/platform";
import { fmtDate } from "@/components/gracademics/listings";
import { supabase } from "@/integrations/supabase/client";
import { categoryBySlug } from "@/lib/categories";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/opportunities/$id")({
  head: () => ({
    meta: [
      { title: "Opportunity details | ACADEAR" },
      {
        name: "description",
        content: "Details, eligibility and registration for this ACADEAR opportunity.",
      },
      { property: "og:title", content: "Opportunity details | ACADEAR" },
      {
        property: "og:description",
        content: "Details, eligibility and registration for this ACADEAR opportunity.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { user, loading: authLoading } = useAuth();
  const qc = useQueryClient();
  const [msg, setMsg] = useState("");
  const [note, setNote] = useState("");
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () =>
      (await supabase.from("profiles").select("display_name, college").eq("id", user!.id).maybeSingle()).data,
  });
  const valid = /^[0-9a-f-]{36}$/i.test(id);
  const { data: l, isLoading } = useQuery({
    queryKey: ["listing", id, user?.id],
    enabled: valid,
    queryFn: async () =>
      (await supabase.from("opportunities").select("*").eq("id", id).maybeSingle()).data,
  });
  const { data: mine } = useQuery({
    queryKey: ["mine", id, user?.id],
    enabled: valid && !!user,
    queryFn: async () => {
      const [s, r] = await Promise.all([
        supabase
          .from("saved_opportunities")
          .select("opportunity_id")
          .eq("opportunity_id", id)
          .eq("user_id", user!.id)
          .maybeSingle(),
        supabase
          .from("registrations")
          .select("status")
          .eq("opportunity_id", id)
          .eq("user_id", user!.id)
          .maybeSingle(),
      ]);
      return { saved: !!s.data, registered: !!r.data, status: r.data?.status ?? null };
    },
  });
  const { data: count } = useQuery({
    queryKey: ["count", id],
    enabled: valid,
    queryFn: async () => (await supabase.rpc("registration_count", { _id: id })).data ?? 0,
  });

  if (!valid || (!isLoading && !l))
    return (
      <Shell>
        <div className="site-container py-16">
          <EmptyState
            title="Listing not found"
            description="It may have been removed or is still under review."
            action={
              <Button asChild variant="outline">
                <Link to="/opportunities">Browse opportunities</Link>
              </Button>
            }
          />
        </div>
      </Shell>
    );
  if (!l)
    return (
      <Shell>
        <p className="site-container py-16 text-sm text-muted-foreground">Loading…</p>
      </Shell>
    );

  const cat = categoryBySlug(l.category);
  const closed = new Date(l.deadline + "T23:59:59") < new Date();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["mine", id] });
    qc.invalidateQueries({ queryKey: ["count", id] });
  };
  const toggleSave = async () => {
    if (!user) return;
    const { error } = mine?.saved
      ? await supabase
          .from("saved_opportunities")
          .delete()
          .eq("opportunity_id", id)
          .eq("user_id", user.id)
      : await supabase.from("saved_opportunities").insert({ opportunity_id: id, user_id: user.id });
    setMsg(error ? "Could not update saved list." : mine?.saved ? "Removed from saved." : "Saved.");
    refresh();
  };
  const toggleRegister = async () => {
    if (!user) return;
    const { error } = mine?.registered
      ? await supabase
          .from("registrations")
          .delete()
          .eq("opportunity_id", id)
          .eq("user_id", user.id)
      : await supabase
          .from("registrations")
          .insert({ opportunity_id: id, user_id: user.id, note: note.trim().slice(0, 500) || null });
    setMsg(
      error
        ? error.message || "Could not update registration."
        : mine?.registered
          ? "Registration cancelled."
          : "You're registered! The organizer can now see your registration.",
    );
    refresh();
  };
  const details = (l.details ?? {}) as Record<string, string>;
  const rows: [string, string | null | undefined][] = [
    ...(cat?.extra.map((f) => [f.label, details[f.key]] as [string, string]) ?? []),
    ["Eligibility", l.eligibility],
    ["Level", l.level],
    ["Participation", l.participation],
    ["Team size", l.team_size],
    ["Registration opens", l.registration_opens && fmtDate(l.registration_opens)],
    ["Starts", l.starts_on && fmtDate(l.starts_on)],
    ["Ends", l.ends_on && fmtDate(l.ends_on)],
    ["Timezone", l.timezone],
    ["Skills", l.skills.join(", ")],
    ["Prizes", l.prizes],
    ["Certificate", l.certificate_info],
    ["Contact", l.contact_email],
  ];
  return (
    <Shell>
      <div className="site-container page-main">
        <Link
          to={cat ? "/$category" : "/opportunities"}
          params={{ category: l.category }}
          className="text-link"
        >
          <ArrowLeft size={14} /> Back to {cat?.label ?? "opportunities"}
        </Link>
        {l.status !== "approved" && (
          <div className="info-banner mt-5">
            Only you can see this — status: <strong className="ml-1">{l.status}</strong>
            {l.review_note ? ` · Note: ${l.review_note}` : ""}
          </div>
        )}
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            <span className={`type-tag ${cat?.tone ?? "purple"}`}>
              {cat?.singular ?? l.category}
            </span>
            <h1 className="mt-3 break-words text-3xl font-semibold">{l.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="min-w-0 break-words font-medium text-foreground">{l.organizer}</span>
              <span className="inline-flex shrink-0 items-center gap-1 text-success">
                <ShieldCheck size={14} /> Reviewed listing
              </span>
            </p>
            <p className="mt-5 text-base leading-7">{l.summary}</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Globe2 size={15} />
                {l.mode}
              </span>
              {l.location && (
                <span className="flex items-center gap-1">
                  <MapPin size={15} />
                  {l.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <CalendarDays size={15} />
                Deadline {fmtDate(l.deadline)}
              </span>
              <span className="flex items-center gap-1">
                <Users size={15} />
                {count ?? 0} registered
              </span>
            </div>
            <h2 className="mt-8 text-lg font-semibold">About</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7">{l.description}</p>
            {l.rules && (
              <>
                <h2 className="mt-8 text-lg font-semibold">Rules & participation</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-7">{l.rules}</p>
              </>
            )}
            <dl className="mt-8 grid gap-3 sm:grid-cols-2">
              {rows
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="rounded-lg border p-3">
                    <dt className="text-[11px] text-muted-foreground">{k}</dt>
                    <dd className="mt-1 text-sm">{v}</dd>
                  </div>
                ))}
            </dl>
          </div>
          <aside className="h-fit rounded-xl border p-5">
            <p className="text-xs font-semibold text-success">
              {l.is_free ? "Free to participate" : "Participation fee may apply"}
            </p>
            {authLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your account…</p> : user ? (
              <div className="mt-4 space-y-3">
                {mine?.registered ? (
                  <p className="rounded-lg bg-muted p-3 text-xs">
                    Application status: <strong className="capitalize">{mine.status}</strong>
                  </p>
                ) : (
                  !closed && (
                    <>
                      <p className="text-xs text-muted-foreground">
                        One-click registration as{" "}
                        <strong className="text-foreground">{profile?.display_name || user.email}</strong>
                        {profile?.college ? ` · ${profile.college}` : ""}
                      </p>
                      <input
                        className="field"
                        aria-label="Note to host"
                        placeholder="Note to host (optional)"
                        maxLength={500}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </>
                  )
                )}
                <Button
                  className="w-full"
                  disabled={closed && !mine?.registered}
                  onClick={toggleRegister}
                >
                  {mine?.registered
                    ? "Cancel registration"
                    : closed
                      ? "Registration closed"
                      : "Register in one click"}
                </Button>
                <Button variant="outline" className="w-full" onClick={toggleSave}>
                  {mine?.saved ? <BookmarkCheck /> : <Bookmark />} {mine?.saved ? "Saved" : "Save"}
                </Button>
              </div>
            ) : (
              <Button className="mt-4 w-full" asChild>
                <Link to="/login" search={{ redirect: `/opportunities/${id}` }}>
                  Log in to register
                </Link>
              </Button>
            )}
            {l.external_link && (
              <Button variant="ghost" className="mt-3 w-full" asChild>
                <a href={l.external_link} target="_blank" rel="noopener noreferrer nofollow">
                  Official page <ExternalLink />
                </a>
              </Button>
            )}
            <Button
              variant="ghost"
              className="mt-1 w-full"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setMsg("Link copied.");
              }}
            >
              <Share2 /> Share
            </Button>
            {msg && (
              <p role="status" className="mt-3 text-xs text-muted-foreground">
                {msg}
              </p>
            )}
            <Link
              to="/report"
              className="mt-4 block text-center text-[11px] text-muted-foreground underline"
            >
              Report this listing
            </Link>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
