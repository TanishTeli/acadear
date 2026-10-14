import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/help")({
  head: () =>
    pageHead(
      "Help & Contact",
      "Find answers about ACADEAR opportunities, collaboration and certificates.",
    ),
  component: Help,
});
function Help() {
  return (
    <Shell>
      <PageHeader
        title="A little help along the way."
        kicker="HELP & CONTACT"
        description="Find answers to common questions about opportunities, teams and certificates."
      />
      <div className="site-container page-main">
        <div className="max-w-3xl">
          {[
            {
              q: "Are these opportunities open for applications?",
              a: "Not yet. This preview uses clearly labelled demo opportunities. No real applications are accepted. Live listings will include official organizer sources.",
            },
            {
              q: "Can I create a team or send invitations?",
              a: "The team finder currently demonstrates discovery with fictional profiles. Team creation and invitations require the student account service to be connected.",
            },
            {
              q: "Is the sample certificate genuine?",
              a: "No. It is marked DEMO — NOT A REAL CERTIFICATE and demonstrates only the format. Genuine certificates require authorized issuance and a stored verification record.",
            },
            {
              q: "How can I contact ACADEAR?",
              a: "An official support email or contact channel has not been supplied yet. No invented contact details are shown.",
            },
          ].map((x) => (
            <details className="border-b py-5" key={x.q}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold">
                {x.q}
                <ChevronDown size={16} />
              </summary>
              <p className="mt-4 text-sm leading-8 text-muted-foreground">{x.a}</p>
            </details>
          ))}
          <div className="mt-8 info-banner">
            This is the initial platform preview. No email, SMS, WhatsApp or push notification
            service is connected.
          </div>
          <Link to="/report" className="text-link mt-6">
            Report a problem <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </Shell>
  );
}
