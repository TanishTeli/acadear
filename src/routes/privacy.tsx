import { createFileRoute } from "@tanstack/react-router";
import { PolicyPage } from "@/components/gracademics/legal";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead("Privacy Policy", "Your privacy belongs at the heart of a student community."),
  component: () => (
    <PolicyPage
      title={"Privacy Policy"}
      description={"Your privacy belongs at the heart of a student community."}
      sections={[
        {
          title: "Information and visibility",
          text: "Student contact details should remain private by default. Public profiles should include only the information students deliberately choose to share.",
        },
        {
          title: "This prototype",
          text: "No student accounts or personal records are stored by this prototype. Search and filter choices are used only on the current page. Account and report forms do not send submissions.",
        },
        {
          title: "Future account data",
          text: "Before account services are enabled, the owner must publish the data controller contact, retention periods, deletion process and applicable rights. Collect only information needed for student collaboration.",
        },
        {
          title: "Private ideas and documents",
          text: "Confidential pitch decks, unpublished research and private documents must be accessible only to explicitly authorized people.",
        },
        {
          title: "Questions and deletion",
          text: "An official privacy contact and account deletion workflow have not yet been configured. Do not submit sensitive personal information through this preview.",
        },
      ]}
    />
  ),
});
