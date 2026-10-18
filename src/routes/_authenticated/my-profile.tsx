import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getMyStudentProfile } from "@/lib/student-profile.functions";
import { StudentProfileEditor } from "@/components/gracademics/student-profile-editor";
import { pageHead } from "@/lib/demo-data";
const options = queryOptions({ queryKey: ["my-student-profile"], queryFn: () => getMyStudentProfile() });
export const Route = createFileRoute("/_authenticated/my-profile")({
  head: () => pageHead("Edit My Student Profile", "Manage your Acadear student details, skills, interests and profile visibility."),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: Edit,
});
function Edit() { const { data } = useSuspenseQuery(options); return <StudentProfileEditor initial={data} editing />; }