import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Search, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Shell,
  PageHeader,
  DemoNotice,
  EmptyState,
  iconMap,
} from "@/components/gracademics/platform";
import { ideas, pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/startups")({
  head: () =>
    pageHead(
      "Startup Launchpad",
      "Explore student startup ideas and find cofounders, developers, designers and collaborators.",
    ),
  component: Startups,
});
function Startups() {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("All stages");
  const location = useLocation();
  if (location.pathname !== "/startups") return <Outlet />;
  const list = ideas.filter(
    (i) =>
      `${i.name} ${i.summary} ${i.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase()) &&
      (stage === "All stages" || i.stage === stage),
  );
  return (
    <Shell>
      <PageHeader
        title="Big ideas start with a little courage."
        kicker="STUDENT STARTUP LAUNCHPAD"
        description="Discover ideas, meet collaborators and turn a ‘what if’ into something real."
        action={
          <Button asChild>
            <Link to="/login" search={{ redirect: "/startups" }}>
              <Plus />
              Share your idea
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        <DemoNotice>
          Demo idea hub — fictional startup concepts, with no funding commitments or real
          collaboration requests.
        </DemoNotice>
        <div className="my-7 grid gap-3 md:grid-cols-[1fr_230px]">
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Search startup ideas"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search ideas, problems or skills…"
            />
          </div>
          <select
            className="field"
            aria-label="Development stage"
            value={stage}
            onChange={(e) => setStage(e.target.value)}
          >
            {["All stages", ...ideas.map((i) => i.stage)].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {list.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {list.map((i) => {
              const Icon = iconMap[i.icon as keyof typeof iconMap];
              return (
                <article className="opportunity-card" key={i.id}>
                  <div className="flex justify-between">
                    <div className="opportunity-logo">
                      <Icon size={24} />
                    </div>
                    <span className="demo-label self-start">Demo idea</span>
                  </div>
                  <h3>{i.name}</h3>
                  <p className="mt-2 text-[11px] text-primary">
                    {i.category} · {i.stage}
                  </p>
                  <p className="mt-4 text-xs leading-7 text-muted-foreground">{i.summary}</p>
                  <h4 className="mt-5 text-xs font-medium">Looking for</h4>
                  <p className="mt-2 text-[11px] text-muted-foreground">{i.role}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {i.skills.map((s) => (
                      <span className="skill-tag" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="card-bottom">
                    <span className="text-xs text-muted-foreground">Student-led concept</span>
                    <Link to="/startups/$id" params={{ id: i.id }} className="text-link">
                      Explore idea <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No ideas found"
            description="Try another keyword or select all stages."
          />
        )}
        <div className="mt-8">
          <DemoNotice>
            Share only what you intend to make public. Publishing an idea does not automatically
            provide intellectual property protection.
          </DemoNotice>
        </div>
      </div>
    </Shell>
  );
}
