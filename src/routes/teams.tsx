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
import { TeamHub } from "@/components/gracademics/team-hub";
import { AuthAction } from "@/components/gracademics/auth-action";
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
          <AuthAction returnTo="/teams" onClick={() => setTab("Teams")}>
            <Plus />
            Create a team
          </AuthAction>
        }
      />
      <div className="site-container page-main">
        <DemoNotice>
          Demo community — these fictional profiles demonstrate team discovery. No invitations or
          messaging are sent.
        </DemoNotice>
        <div className="my-7 flex gap-2 border-b pb-3">
          {["Students", "Teams"].map((t) => (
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
          <TeamHub />
        )}
      </div>
    </Shell>
  );
}
