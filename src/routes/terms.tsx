import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/gracademics/legal";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead(
      "Terms of Service",
      "Clear expectations for discovery, collaboration and participation.",
    ),
  component: () => (
    <PolicyPage
      title={"Terms of Service"}
      description={"Clear expectations for discovery, collaboration and participation."}
      sections={[
        {
          title: "Platform purpose",
          text: "ACADEAR is an opportunity and collaboration platform. It does not guarantee employment, internships, competition wins, startup success or funding.",
        },
        {
          title: "Check official sources",
          text: "Always confirm eligibility, deadlines and application requirements with the official organizer. Demo listings are examples and do not accept real applications.",
        },
        {
          title: "Your ideas and work",
          text: "Share only content you have the right to publish. Posting an idea does not provide intellectual property protection or create a confidentiality agreement.",
        },
        {
          title: "Certificates",
          text: "Official certificates require eligibility confirmation and authorized issuance. The sample certificate in this prototype is not a real certificate and must not be represented as genuine.",
        },
        {
          title: "Launch review",
          text: "These draft terms need owner and legal review before public launch. Governing law, contact details and dispute procedures have not yet been supplied.",
        },
      ]}
    />
  ),
});
