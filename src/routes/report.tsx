import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, DemoNotice } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/report")({
  head: () =>
    pageHead(
      "Report a Problem",
      "Report suspicious opportunities, impersonation, abusive behaviour or certificate concerns.",
    ),
  component: Report,
});
function Report() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <Shell>
      <PageHeader
        title="Help keep our community safe."
        kicker="REPORT A PROBLEM"
        description="Flag suspicious listings, harmful behaviour or concerns about certificates."
      />
      <div className="site-container page-main">
        <div className="max-w-xl">
          <DemoNotice>
            Report delivery is not connected yet. This preview will not send or store your report.
            Please do not enter sensitive personal information.
          </DemoNotice>
          <form
            className="mt-7 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <div>
              <label className="form-label" htmlFor="report-category">
                What is this about?
              </label>
              <select className="field" id="report-category" required>
                <option value="">Select a concern</option>
                <option>Suspicious opportunity</option>
                <option>Impersonation</option>
                <option>Abusive behaviour</option>
                <option>Certificate authenticity</option>
                <option>Funding claim</option>
                <option>Website issue</option>
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="report-url">
                Related page URL (optional)
              </label>
              <input id="report-url" className="field" type="url" placeholder="https://…" />
            </div>
            <div>
              <label className="form-label" htmlFor="report-detail">
                Describe the concern
              </label>
              <textarea
                id="report-detail"
                className="field min-h-32"
                required
                minLength={15}
                maxLength={2000}
                placeholder="Please provide enough detail to understand the issue."
              />
            </div>
            <Button type="submit">
              <Flag />
              Submit report
            </Button>
            {submitted && (
              <p className="info-banner" role="alert">
                Report service unavailable. Your report was not sent or stored.
              </p>
            )}
          </form>
        </div>
      </div>
    </Shell>
  );
}
