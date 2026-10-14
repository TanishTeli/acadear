import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ShieldCheck, Search, Info, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/verify-certificate")({
  validateSearch: z.object({ id: z.string().optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Verify a Certificate",
      "Check certificate authenticity against official ACADEAR records when the verification service is connected.",
    ),
  component: Verify,
});
function Verify() {
  const initial = Route.useSearch();
  const [id, setId] = useState(initial.id || "");
  const [result, setResult] = useState(false);
  const [found, setFound] = useState<null | { id: string; recipient_name: string; event_title: string; kind: string; revoked: boolean; issued_at: string }>(null);
  return (
    <Shell>
      <PageHeader
        title="Trust starts with verification."
        kicker="CERTIFICATE VERIFICATION"
        description="A certificate should tell a trustworthy story. Check its ID against the official record, not just its appearance."
      />
      <div className="site-container page-main">
        <div className="mx-auto max-w-xl py-5">
          <div className="mb-7 flex items-center gap-4">
            <div className="opportunity-logo">
              <ShieldCheck size={27} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Verify a certificate</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter the certificate ID printed on your document.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              supabase.rpc("verify_certificate", { _id: id }).then(({ data }) => {
                setFound(data?.[0] ?? null);
                setResult(true);
              });
            }}
          >
            <label className="form-label" htmlFor="certificate-id">
              Certificate ID
            </label>
            <div className="flex gap-3">
              <input
                className="field min-w-0"
                id="certificate-id"
                required
                maxLength={80}
                placeholder="e.g. ACA-2026-000001"
                value={id}
                onChange={(e) => {
                  setId(e.target.value);
                  setResult(false);
                }}
              />
              <Button type="submit" className="h-11">
                <Search />
                Verify
              </Button>
            </div>
          </form>
          {result && (
            <div role="status" className="info-banner mt-6">
              <Info className="mt-1 size-5 shrink-0" />
              {found ? (
                <div>
                  <h3 className="font-semibold text-foreground">
                    {found.revoked ? "This certificate has been revoked" : "Valid certificate"}
                  </h3>
                  <p className="mt-2">
                    {found.kind} certificate issued to <strong>{found.recipient_name}</strong> for{" "}
                    <strong>{found.event_title}</strong> on{" "}
                    {new Date(found.issued_at).toLocaleDateString()}.
                  </p>
                  <Link className="text-link mt-2" to="/certificate/$id" params={{ id: found.id }}>
                    View certificate
                  </Link>
                </div>
              ) : (
                <div>
                  <h3 className="font-semibold text-foreground">No certificate found</h3>
                  <p className="mt-2">No ACADEAR record matches this ID.</p>
                </div>
              )}
            </div>
          )}
          <div className="mt-9 border-t pt-6 text-xs leading-7 text-muted-foreground">
            <h3 className="mb-2 font-semibold text-foreground">Authenticity matters</h3>
            <p>
              A matching ID format does not establish validity. Genuine certificates must be issued
              by an authorized organizer after participation or eligibility is confirmed.
            </p>
            <Link className="text-link mt-4" to="/certificates">
              About ACADEAR certificates <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}
