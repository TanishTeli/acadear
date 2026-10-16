import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Plus } from "lucide-react";
import { Fragment, useState } from "react";
import { ProfileCard } from "@/components/gracademics/profile-card";
import { Registrants } from "@/components/gracademics/registrants";
import { useNotifications } from "@/components/gracademics/reminders";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, EmptyState } from "@/components/gracademics/platform";
import { ListingCard, fmtDate, type Listing } from "@/components/gracademics/listings";
import { supabase } from "@/integrations/supabase/client";
import { categoryBySlug } from "@/lib/categories";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  validateSearch: z.object({
    created: z.string().optional().catch(undefined),
    tab: z.string().optional().catch(undefined),
  }),
  head: () =>
    pageHead(
      "My Activity",
      "Your registrations, saved opportunities and hosted events on ACADEAR.",
    ),
  component: Dashboard,
});

const TABS = [
  { id: "registrations", label: "My Registrations" },
  { id: "saved", label: "Saved Opportunities" },
  { id: "hosted", label: "My Hosted Events" },
  { id: "notifications", label: "Notifications" },
] as const;

function Dashboard() {
  const { created, tab = created ? "hosted" : "registrations" } = Route.useSearch();
  const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const notices = useNotifications();
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u.user!.id;
      const [r, s, h] = await Promise.all([
        supabase
          .from("registrations")
          .select("opportunity_id, status, opportunities(*)")
          .eq("user_id", uid),
        supabase
          .from("saved_opportunities")
          .select("opportunity_id, opportunities(*)")
          .eq("user_id", uid),
        supabase
          .from("opportunities")
          .select("*")
          .eq("host_id", uid)
          .order("created_at", { ascending: false }),
      ]);
      const counts: Record<string, number> = {};
      await Promise.all(
        (h.data ?? []).map(async (o) => {
          const { count } = await supabase
            .from("registrations")
            .select("*", { count: "exact", head: true })
            .eq("opportunity_id", o.id);
          counts[o.id] = count ?? 0;
        }),
      );
      const pick = (rows: { opportunities: Listing | null }[] | null) =>
        (rows ?? []).map((x) => x.opportunities).filter(Boolean) as Listing[];
      const statuses = Object.fromEntries((r.data ?? []).map((x) => [x.opportunity_id, x.status]));
      return { statuses, registrations: pick(r.data), saved: pick(s.data), hosted: h.data ?? [], counts };
    },
  });
  const submit = async (id: string) => {
    await supabase.from("opportunities").update({ status: "pending" }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this listing? Registrations for it will be removed too.")) return;
    await supabase.from("opportunities").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["dashboard"] });
  };

  return (
    <Shell>
      <PageHeader
        kicker="MY ACTIVITY"
        title="Your ACADEAR space"
        description="Track what you've joined, saved and hosted."
        action={
          <Button asChild>
            <Link to="/host">
              <Plus /> Host an Event
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        {created && (
          <div className="info-banner mb-6">
            Saved! Your listing will appear publicly once it has been reviewed.
          </div>
        )}
        <ProfileCard />
        <div className="mb-6 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Button key={t.id} size="sm" variant={tab === t.id ? "default" : "outline"} asChild>
              <Link to="/dashboard" search={{ tab: t.id }}>
                {t.label}
                {t.id === "notifications"
                  ? notices.data
                    ? ` (${notices.data.filter((n) => !n.read_at).length} new)`
                    : ""
                  : data
                    ? ` (${data[t.id].length})`
                    : ""}
              </Link>
            </Button>
          ))}
          <Button size="sm" variant="ghost" asChild>
            <Link to="/teams">My Teams</Link>
          </Button>
          <Button size="sm" variant="ghost" asChild>
            <Link to="/certificates">My Certificates</Link>
          </Button>
        </div>
        {tab === "notifications" ? (
          notices.data?.length ? (
            <ul className="divide-y rounded-xl border">
              {notices.data.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <a
                      href={n.link ?? "#"}
                      className={n.read_at ? "font-medium" : "font-semibold text-primary"}
                    >
                      {n.title}
                    </a>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No notifications yet"
              description="Registrations, quiz results, certificates and team requests will show up here."
            />
          )
        ) : isLoading || !data ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : tab === "hosted" ? (
          data.hosted.length ? (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-[11px] text-muted-foreground">
                  <tr>
                    <th className="p-3">Listing</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Deadline</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Registrations</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody>
                  {data.hosted.map((o) => (
                    <Fragment key={o.id}>
                    <tr className="border-t">
                      <td className="p-3">
                        <Link
                          className="font-medium text-primary"
                          to="/opportunities/$id"
                          params={{ id: o.id }}
                        >
                          {o.title}
                        </Link>
                        {o.review_note && (
                          <p className="text-[11px] text-muted-foreground">Note: {o.review_note}</p>
                        )}
                      </td>
                      <td className="p-3">{categoryBySlug(o.category)?.singular}</td>
                      <td className="p-3">{fmtDate(o.deadline)}</td>
                      <td className="p-3 capitalize">
                        {o.status === "pending" ? "In review" : o.status}
                      </td>
                      <td className="p-3">{data.counts[o.id] ?? 0}</td>
                      <td className="space-x-2 whitespace-nowrap p-3">
                        {o.status === "draft" && (
                          <Button size="sm" onClick={() => submit(o.id)}>
                            Submit
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setOpenId(openId === o.id ? null : o.id)}
                        >
                          Applicants
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => remove(o.id)}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                    {openId === o.id && (
                      <tr className="bg-muted/30">
                        <td colSpan={6}>
                          <Registrants opportunityId={o.id} approved={o.status === "approved"} />
                        </td>
                      </tr>
                    )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="You haven't hosted anything yet"
              description="Hosting is free. Create a quiz, hackathon, workshop or listing in a few steps."
              action={
                <Button asChild>
                  <Link to="/host">Host an Event</Link>
                </Button>
              }
            />
          )
        ) : data[tab as "saved" | "registrations"]?.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data[tab as "saved" | "registrations"].map((l) => (
              <div key={l.id} className="relative">
                {tab === "registrations" && data.statuses[l.id] && (
                  <span className="mb-2 inline-block rounded-full bg-muted px-3 py-1 text-[11px] font-semibold capitalize">
                    {data.statuses[l.id]}
                  </span>
                )}
                <ListingCard listing={l} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title={tab === "saved" ? "Nothing saved yet" : "No registrations yet"}
            description="Browse opportunities and register or save the ones you like."
            action={
              <Button asChild variant="outline">
                <Link to="/opportunities">Browse opportunities</Link>
              </Button>
            }
          />
        )}
      </div>
    </Shell>
  );
}
