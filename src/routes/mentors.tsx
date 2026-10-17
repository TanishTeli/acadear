import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, HeartHandshake, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, DemoNotice, EmptyState } from "@/components/gracademics/platform";
import { AuthAction } from "@/components/gracademics/auth-action";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/mentors")({
  head: () =>
    pageHead(
      "Find a Mentor",
      "Explore guidance for student projects, career development and startup ideas.",
    ),
  component: Mentors,
});
const mentors = [
  {
    name: "Sample Engineering Mentor",
    initials: "EM",
    domain: "Technology",
    role: "Product engineering & web development",
    skills: ["React", "Career guidance", "System design"],
  },
  {
    name: "Sample Design Mentor",
    initials: "DM",
    domain: "Design",
    role: "UX research & portfolio development",
    skills: ["UI/UX", "Portfolio reviews", "Product design"],
  },
  {
    name: "Sample Startup Mentor",
    initials: "SM",
    domain: "Entrepreneurship",
    role: "Idea validation & early-stage product strategy",
    skills: ["Research", "Business models", "Pitching"],
  },
];
function Mentors() {
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("All domains");
  const list = mentors.filter(
    (m) =>
      `${m.role} ${m.skills.join(" ")}`.toLowerCase().includes(q.toLowerCase()) &&
      (domain === "All domains" || m.domain === domain),
  );
  return (
    <Shell>
      <PageHeader
        title="A fresh perspective. A step forward."
        kicker="MENTORS & GUIDANCE"
        description="Find the guidance that helps you ask better questions, explore new paths and grow with confidence."
      />
      <div className="site-container page-main">
        <DemoNotice>
          Demo mentor directory — these are fictional profiles, not verified mentors. No sessions or
          introductions are currently booked.
        </DemoNotice>
        <div className="my-7 grid gap-3 md:grid-cols-[1fr_230px]">
          <div className="search-box">
            <Search size={18} />
            <input
              aria-label="Search mentors"
              placeholder="Search expertise or interests…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <select
            aria-label="Mentor domain"
            className="field"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
          >
            {["All domains", "Technology", "Design", "Entrepreneurship"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        {list.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {list.map((m) => (
              <article className="student-card" key={m.name}>
                <div className="flex items-center justify-between">
                  <div className="avatar-initials">{m.initials}</div>
                  <span className="demo-label">Demo mentor</span>
                </div>
                <h3 className="mt-5 font-semibold">{m.name}</h3>
                <p className="mt-3 text-xs leading-7 text-muted-foreground">{m.role}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {m.skills.map((s) => (
                    <span className="skill-tag" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
                <AuthAction
                  variant="outline"
                  className="mt-5 w-full"
                  returnTo="/mentors"
                  demo={{
                    title: "This is a demo mentor",
                    description: "Mentor introductions are not available yet. No request has been sent.",
                  }}
                >
                  <HeartHandshake />
                  Request an introduction
                </AuthAction>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No mentors found" description="Try another area of expertise." />
        )}
        <div className="mt-10 border-t pt-7">
          <h2 className="text-xl font-semibold">Looking for startup support?</h2>
          <p className="mt-3 text-xs leading-7 text-muted-foreground">
            Explore student startup ideas. Funding introductions and official programme listings
            will be added after source verification.
          </p>
          <Link className="text-link mt-4" to="/startups">
            Visit the launchpad <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </Shell>
  );
}
