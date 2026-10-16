import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const APPLICANT_STATUSES = ["registered", "shortlisted", "accepted", "waitlisted", "rejected"] as const;

/** Host-only applicant tracker for one event: status, notes, CSV export and certificates. */
export function Registrants({ opportunityId, approved }: { opportunityId: string; approved: boolean }) {
  const [kind, setKind] = useState("Participation");
  const [filter, setFilter] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const q = useQuery({
    queryKey: ["registrants", opportunityId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("event_registrants", { _opportunity_id: opportunityId });
      if (error) throw error;
      return data ?? [];
    },
  });
  const update = async (userId: string, patch: { status?: string; host_note?: string }) => {
    const { error } = await supabase
      .from("registrations")
      .update(patch)
      .eq("opportunity_id", opportunityId)
      .eq("user_id", userId);
    if (error) toast.error(error.message);
    else toast.success("Applicant updated");
    q.refetch();
  };
  const issue = async (userId: string) => {
    const { error } = await supabase.rpc("issue_event_certificate", {
      _opportunity_id: opportunityId,
      _user_id: userId,
      _kind: kind,
    });
    if (error) toast.error(error.message);
    else toast.success("Certificate issued");
    q.refetch();
  };
  const exportCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      ["Name", "College", "Status", "Registered", "Student note", "Host note"].map(esc).join(","),
      ...(q.data ?? []).map((r) =>
        [r.display_name, r.college, r.status, new Date(r.registered_at).toLocaleDateString(), r.note, r.host_note].map(esc).join(","),
      ),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = "applicants.csv";
    a.click();
  };
  if (q.isLoading) return <p className="p-3 text-xs text-muted-foreground">Loading…</p>;
  if (!q.data?.length) return <p className="p-3 text-xs text-muted-foreground">No applicants yet.</p>;
  const counts = Object.fromEntries(APPLICANT_STATUSES.map((s) => [s, q.data.filter((r) => r.status === s).length]));
  const rows = filter === "all" ? q.data : q.data.filter((r) => r.status === filter);
  return (
    <div className="space-y-3 p-3">
      <div className="flex flex-wrap items-center gap-2">
        {["all", ...APPLICANT_STATUSES].map((s) => (
          <Button key={s} size="sm" variant={filter === s ? "default" : "outline"} className="capitalize" onClick={() => setFilter(s)}>
            {s} ({s === "all" ? q.data.length : counts[s]})
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={exportCsv}>Export CSV</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span>Certificate type</span>
        <select className="field h-8 w-auto py-0" value={kind} onChange={(e) => setKind(e.target.value)}>
          {["Participation", "Completion", "Achievement", "Contribution"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        {!approved && <span className="text-muted-foreground">Certificates can be issued once the event is approved.</span>}
      </div>
      {rows.map((r) => (
        <div key={r.user_id} className="rounded-md border p-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-medium">{r.display_name}</p>
              <p className="text-xs text-muted-foreground">
                {r.college || "College not added"} · {new Date(r.registered_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label={`Status for ${r.display_name}`}
                className="field h-8 w-auto py-0 capitalize"
                value={r.status}
                onChange={(e) => update(r.user_id, { status: e.target.value })}
              >
                {APPLICANT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {r.certificate_id ? (
                <Link to="/certificate/$id" params={{ id: r.certificate_id }} className="text-xs text-primary underline">
                  {r.certificate_id}
                </Link>
              ) : (
                <Button size="sm" variant="outline" disabled={!approved} onClick={() => issue(r.user_id)}>
                  Issue certificate
                </Button>
              )}
            </div>
          </div>
          {r.note && <p className="mt-2 text-xs">Student note: {r.note}</p>}
          <div className="mt-2 flex gap-2">
            <input
              className="field h-8 text-xs"
              placeholder="Private host note"
              maxLength={500}
              value={notes[r.user_id] ?? r.host_note ?? ""}
              onChange={(e) => setNotes({ ...notes, [r.user_id]: e.target.value })}
            />
            <Button size="sm" variant="ghost" onClick={() => update(r.user_id, { host_note: notes[r.user_id] ?? "" })}>
              Save note
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
