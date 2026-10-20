import { createFileRoute, redirect } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getMyStudentProfile } from "@/lib/student-profile.functions";
import { StudentProfileEditor } from "@/components/gracademics/student-profile-editor";
import { pageHead } from "@/lib/demo-data";
export const myStudentProfileOptions = queryOptions({ queryKey: ["my-student-profile"], queryFn: () => getMyStudentProfile() });
export const Route = createFileRoute("/_authenticated/profile-setup")({
  validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
  head: () => pageHead("Complete Your Student Profile", "Add your campus, skills and interests to your Acadear student profile."),
  loader: async ({ context }) => {
    const data = await context.queryClient.fetchQuery({ ...myStudentProfileOptions, staleTime: 0 });
    if (data.profile?.profile_completed) throw redirect({ to: "/", replace: true });
    return data;
  },
  component: Setup,
});
function Setup() { const { data } = useSuspenseQuery(myStudentProfileOptions); const { redirect } = Route.useSearch(); return <StudentProfileEditor initial={data} redirect={redirect} />; }