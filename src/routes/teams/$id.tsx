import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Users, Clock, Globe2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, DemoNotice, EmptyState } from "@/components/gracademics/platform";
import { AuthAction } from "@/components/gracademics/auth-action";
import { students, pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/teams/$id")({
  head: ({ params }) =>
    pageHead(
      students.find((s) => s.id === params.id)?.name || "Student profile",
      "Explore a sample student collaboration profile.",
    ),
  component: Profile,
});
function Profile() {
  const { id } = Route.useParams();
  const s = students.find((s) => s.id === id);
  if (!s)
    return (
      <Shell>
        <EmptyState
          title="Profile not found"
          description="Explore other students in the team finder."
        />
      </Shell>
    );
  return (
    <Shell>
      <PageHeader
        title={s.name}
        kicker="DEMO STUDENT PROFILE"
        description={`${s.role} · ${s.college} · ${s.year}`}
      />
      <div className="site-container page-main">
        <Link to="/teams" className="text-link mb-6">
          <ArrowLeft size={14} />
          Back to team finder
        </Link>
        <DemoNotice>
          This fictional profile is provided for demonstration. No real student's personal details
          are displayed.
        </DemoNotice>
        <div className="mt-8 grid gap-10 md:grid-cols-[1fr_300px]">
          <div>
            <h2 className="text-xl font-semibold">A little about me</h2>
            <p className="mt-4 max-w-xl text-sm leading-8 text-muted-foreground">
              A curious student excited about {s.interest.toLowerCase()}. Looking for collaborators
              who enjoy experimenting, learning and building thoughtful solutions together.
            </p>
            <h2 className="mt-8 text-xl font-semibold">Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {s.skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <aside className="rounded-lg border p-6">
            <h2 className="font-semibold">Collaboration preferences</h2>
            <p className="card-meta mt-5">
              <Users />
              {s.interest}
            </p>
            <p className="card-meta">
              <Clock />
              {s.availability}
            </p>
            <p className="card-meta">
              <Globe2 />
              Online collaboration
            </p>
            <AuthAction
              className="mt-6 w-full"
              returnTo={`/teams/${id}`}
              demo={{
                title: "This is a demo student profile",
                description: "This fictional student cannot receive invitations. No invitation has been sent.",
                link: { to: "/teams", label: "Create or join a real team" },
              }}
            >
              Invite to a team
            </AuthAction>
            <p className="mt-3 text-[11px] leading-6 text-muted-foreground">
              Real invitations require an authenticated account and a connected community.
            </p>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
