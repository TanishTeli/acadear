import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/gracademics/legal";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/guidelines")({
  head: () => pageHead("Community Guidelines", "Be curious. Be respectful. Build with integrity."),
  component: () => (
    <PolicyPage
      title={"Community Guidelines"}
      description={"Be curious. Be respectful. Build with integrity."}
      sections={[
        {
          title: "Respect every student",
          text: "Treat collaborators fairly. Harassment, hate, bullying, discrimination and impersonation have no place in this community.",
        },
        {
          title: "Be honest about your skills and work",
          text: "Represent experience and contributions accurately. Give credit, respect licensing and avoid plagiarism.",
        },
        {
          title: "Collaborate responsibly",
          text: "Agree on roles, commitments and ownership before starting a project. Keep private information and confidential ideas private.",
        },
        {
          title: "Protect the community",
          text: "Do not post fraudulent opportunities, suspicious funding claims or fabricated certificates. Verify official sources before sharing links.",
        },
        {
          title: "Report concerns",
          text: "A reporting screen is available for preview. Report delivery and moderation are not active until the owner configures the platform services.",
        },
      ]}
    />
  ),
});
