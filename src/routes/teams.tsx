import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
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
import { students, pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/teams")({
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
  const [tab, setTab] = useState("Students");
  const location = useLocation();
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
          <Button asChild>
            <Link to="/login">
              <Plus />
              Create a team
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        <DemoNotice>
          Demo community — these fictional profiles demonstrate team discovery. No invitations or
          messaging are sent.
        </DemoNotice>
        <div className="my-7 flex gap-2 border-b pb-3">
          {["Students", "Open teams"].map((t) => (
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
            {["All roles", ...students.map((s) => s.role)].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        {tab === "Students" ? (
          list.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {list.map((s) => (
                <StudentCard key={s.id} student={s} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No teammates found"
              description="Try searching for another skill or choose all roles."
            />
          )
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {[
              {
                name: "Team Future Builders",
                description: "A sample team exploring a campus learning assistant.",
                roles: ["Backend Developer", "UI/UX Designer"],
                members: "2 of 4 members",
              },
              {
                name: "Green Campus Collective",
                description: "A sample team building a student sustainability project.",
                roles: ["Researcher", "Frontend Developer"],
                members: "1 of 4 members",
              },
            ].map((t) => (
              <article className="student-card" key={t.name}>
                <div className="flex justify-between">
                  <Users className="text-primary" />
                  <span className="demo-label">Demo team</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{t.name}</h3>
                <p className="mt-3 text-xs leading-6 text-muted-foreground">{t.description}</p>
                <p className="mt-4 text-xs">Missing roles</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {t.roles.map((r) => (
                    <span className="skill-tag" key={r}>
                      {r}
                    </span>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t.members}</span>
                  <Button size="sm" asChild>
                    <Link to="/login">Request to join</Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
