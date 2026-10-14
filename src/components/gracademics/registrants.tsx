import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

/** Host-only list of registrants for one event, with certificate issuing. */
export function Registrants({ opportunityId, approved }: { opportunityId: string; approved: boolean }) {
  const [kind, setKind] = useState("Participation");
  const q = useQuery({
    queryKey: ["registrants", opportunityId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("event_registrants", {
        _opportunity_id: opportunityId,
      });
      if (error) throw error;
      return data ?? [];
    },
  });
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
  if (q.isLoading) return <p className="p-3 text-xs text-muted-foreground">Loading…</p>;
  if (!q.data?.length) return <p className="p-3 text-xs text-muted-foreground">No registrations yet.</p>;
  return (
    <div className="space-y-2 p-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span>Certificate type</span>
        <select className="field h-8 w-auto py-0" value={kind} onChange={(e) => setKind(e.target.value)}>
          {["Participation", "Completion", "Achievement", "Contribution"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        {!approved && <span className="text-muted-foreground">Certificates can be issued once the event is approved.</span>}
      </div>
      {q.data.map((r) => (
        <div key={r.user_id} className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
          <span>{r.display_name}</span>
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
      ))}
    </div>
  );
}
