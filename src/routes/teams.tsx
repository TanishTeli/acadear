import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import { Search, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Shell,
  PageHeader,
  DemoNotice,
  StudentCard,
  EmptyState,
} from "@/components/gracademics/platform";
import { TeamHub } from "@/components/gracademics/team-hub";
import { AuthAction } from "@/components/gracademics/auth-action";
import { students, pageHead } from "@/lib/demo-data";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPublicStudents } from "@/lib/student-profile.functions";
const studentOptions = queryOptions({ queryKey: ["public-students"], queryFn: () => getPublicStudents({ data: {} }) });
export const Route = createFileRoute("/teams")({
  validateSearch: z.object({ tab: z.enum(["Students", "Teams"]).optional().catch(undefined) }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentOptions),
  head: () =>
    pageHead(
      "Find Your Team",
      "Meet student collaborators with complementary skills, interests and availability.",
    ),
  component: Teams,
});
function Teams() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All roles");
  const { tab: initialTab } = Route.useSearch();
  const [tab, setTab] = useState(initialTab ?? "Students");
  const location = useLocation();
  const { data: realStudents } = useSuspenseQuery(studentOptions);
  const realList = realStudents.filter(s => `${s.display_name} ${s.college} ${s.skills.join(" ")} ${s.interests.join(" ")}`.toLowerCase().includes(q.toLowerCase()) && (role === "All roles" || s.skills.includes(role)));
  if (location.pathname !== "/teams") return <Outlet />;
  const list = students.filter(
    (s) =>
      (role === "All roles" || s.role === role) &&
      `${s.name} ${s.skills.join(" ")} ${s.interest}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <Shell>
      <PageHeader
        title="Find your people. Build together."
        kicker="SMART TEAM FINDER"
        description="Meet students who complement your skills and share your ambition."
        action={
          <AuthAction returnTo="/teams" onClick={() => setTab("Teams")}>
            <Plus />
            Create a team
          </AuthAction>
        }
      />
      <div className="site-container page-main">
        <div className="my-7 flex gap-2 border-b pb-3">
          {(["Students", "Teams"] as const).map((t) => (
            <Button key={t} variant={tab === t ? "secondary" : "ghost"} onClick={() => setTab(t)}>
              <Users />
              {t}
            </Button>
          ))}
        </div>
        <div className="mb-7 grid gap-3 md:grid-cols-[1fr_230px]">
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Search teammates"
              placeholder="Search names, skills or interests…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            className="field"
            aria-label="Filter by role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            {Array.from(new Set(["All roles", ...realStudents.flatMap(s => s.skills), ...students.map((s) => s.role)])).map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        {tab === "Students" ? (
          <>
          {realList.length > 0 && <div className="mb-8 grid gap-5 md:grid-cols-3">{realList.map(s => <article key={s.id} className="student-card"><div className="flex items-center gap-3"><div className="avatar-initials bg-primary/10 text-primary">{s.display_name?.split(" ").slice(0, 2).map(v => v[0]).join("")}</div><div className="min-w-0"><h3 className="break-words text-sm font-semibold">{s.display_name}</h3><p className="mt-1 break-words text-xs text-muted-foreground">{s.college} · {s.study_year || s.country}</p></div></div><div className="mt-4 flex flex-wrap gap-2">{s.skills.slice(0, 5).map(v => <span key={v} className="skill-tag">{v}</span>)}</div><p className="mt-4 text-xs text-muted-foreground">{s.interests.slice(0, 3).join(" · ")}</p><div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"><span className="text-xs text-success">{s.available ? "Open to collaborate" : "Student"}</span><Link to="/students/$id" params={{ id: s.id }} className="text-link">View profile →</Link></div></article>)}</div>}
          {list.length > 0 && <DemoNotice>Sample profiles below are fictional; no invitations or messages are sent to them.</DemoNotice>}
          {list.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {list.map((s) => (
                <StudentCard key={s.id} student={s} />
              ))}
            </div>
          ) : realList.length === 0 ? (
            <EmptyState
              title="No teammates found"
              description="Try searching for another skill or choose all roles."
            />
          ) : null}
          </>
        ) : (
          <TeamHub />
        )}
      </div>
    </Shell>
  );
}
