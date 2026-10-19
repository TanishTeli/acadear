import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, Certificate, EmptyState } from "@/components/gracademics/platform";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/demo-data";
import { CertificateDownload } from "@/components/gracademics/certificate-download";

export const Route = createFileRoute("/certificate/$id")({
  head: () => pageHead("Certificate", "View, print and verify a ACADEAR certificate."),
  component: CertificatePage,
});

function CertificatePage() {
  const { id } = Route.useParams();
  const certificateRef = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["certificate", id],
    queryFn: async () => {
      const { data } = await supabase.rpc("verify_certificate", { _id: id });
      return data?.[0] ?? null;
    },
  });
  return (
    <Shell>
      <div className="site-container page-main">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !data ? (
          <EmptyState title="Certificate not found" description="Check the ID and try again." />
        ) : (
          <div className="mx-auto max-w-5xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <Link to="/verify-certificate" search={{ id }} className="text-link">
                Verify this ID
              </Link>
              <div className="flex flex-wrap gap-2">
              <CertificateDownload target={certificateRef} id={id} version={JSON.stringify(data)} />
              <Button onClick={() => window.print()}>
                <Printer /> Print / save PDF
              </Button>
              </div>
            </div>
            <div ref={certificateRef}><Certificate data={data} /></div>
          </div>
        )}
      </div>
    </Shell>
  );
}
