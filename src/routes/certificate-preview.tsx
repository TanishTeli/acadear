import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, Certificate, DemoNotice } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
import { CertificateWriter } from "@/components/gracademics/certificate-writer";
import { CertificateDownload } from "@/components/gracademics/certificate-download";
export const Route = createFileRoute("/certificate-preview")({
  head: () =>
    pageHead(
      "Sample Certificate Preview",
      "Preview a clearly labelled demonstration ACADEAR certificate, inspired by the supplied format.",
    ),
  component: Preview,
});
function Preview() {
  const [type, setType] = useState("Achievement");
  const certificateRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<{ description: string; learner: string; course: string }>();
  return (
    <Shell>
      <PageHeader
        title="A little recognition. A lasting achievement."
        kicker="SAMPLE CERTIFICATE"
        description="A preview of the ACADEAR certificate design. This sample is not proof of participation or achievement."
      />
      <div className="site-container page-main">
        <Link to="/certificates" className="text-link mb-6">
          <ArrowLeft size={14} />
          Back to certificates
        </Link>
        <DemoNotice>
          DEMO — NOT A REAL CERTIFICATE. The recipient and event are examples. No signature,
          verification QR or accreditation is fabricated.
        </DemoNotice>
        <div className="mx-auto mt-7 max-w-5xl">
          <CertificateWriter onChange={(description, learner, course) => setDraft({ description, learner, course })} />
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <label className="form-label" htmlFor="cert-type">
                Certificate type
              </label>
              <select
                id="cert-type"
                className="field"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {["Participation", "Completion", "Achievement", "Contribution"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
            <CertificateDownload target={certificateRef} id="SAMPLE" version={JSON.stringify({ type, draft })} />
            <Button variant="outline" onClick={() => window.print()}>
              <Printer />
              Print / save sample PDF
            </Button>
            </div>
          </div>
          <div ref={certificateRef}><Certificate type={type} {...(draft ? { draft } : {})} /></div>
          <p className="mt-5 text-center text-xs leading-7 text-muted-foreground">
            A4 landscape · clearly labelled sample · no claim of authenticity
          </p>
        </div>
      </div>
    </Shell>
  );
}
