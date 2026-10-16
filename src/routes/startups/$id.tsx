import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, DemoNotice, EmptyState } from "@/components/gracademics/platform";
import { ideas, pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/startups/$id")({
  head: ({ params }) =>
    pageHead(
      ideas.find((i) => i.id === params.id)?.name || "Startup idea",
      "Explore a student startup concept and its collaboration needs.",
    ),
  component: Idea,
});
function Idea() {
  const { id } = Route.useParams();
  const i = ideas.find((i) => i.id === id);
  if (!i)
    return (
      <Shell>
        <EmptyState title="Idea not found" description="Explore other student startup concepts." />
      </Shell>
    );
  return (
    <Shell>
      <PageHeader
        title={i.name}
        kicker={`${i.category.toUpperCase()} · DEMO IDEA`}
        description={i.summary}
      />
      <div className="site-container page-main">
        <Link to="/startups" className="text-link mb-6">
          <ArrowLeft size={14} />
          Back to launchpad
        </Link>
        <DemoNotice>
          This is a fictional startup concept. No investment, funding or official endorsements are
          implied.
        </DemoNotice>
        <div className="mt-8 grid gap-10 md:grid-cols-[1fr_300px]">
          <div className="prose-content">
            <h2>The idea</h2>
            <p>{i.summary}</p>
            <h2>Current stage</h2>
            <p>{i.stage}</p>
            <h2>Who we're looking for</h2>
            <p>{i.role}</p>
            <div className="mt-4 flex gap-2">
              {i.skills.map((s) => (
                <span className="skill-tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
            <h2>Sharing responsibly</h2>
            <p>
              Only the public summary is shown. Pitch decks, private research and confidential
              implementation details should remain private unless deliberately shared with
              authorized collaborators.
            </p>
          </div>
          <aside className="self-start rounded-lg border p-6">
            <HeartHandshake size={28} className="text-primary" />
            <h2 className="mt-4 text-lg font-semibold">Build something together</h2>
            <p className="mt-3 text-xs leading-7 text-muted-foreground">
              Real collaboration requests will be available with connected student accounts.
            </p>
            <Button asChild className="mt-5 w-full">
              <Link to="/login" search={{ redirect: "/startups" }}>Request to collaborate</Link>
            </Button>
          </aside>
        </div>
      </div>
    </Shell>
  );
}
