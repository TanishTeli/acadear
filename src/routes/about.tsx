import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search, Users, Rocket, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About ACADEAR",
      "ACADEAR brings student opportunities, collaboration and genuine recognition together.",
    ),
  component: About,
});
function About() {
  return (
    <Shell>
      <PageHeader
        title="ACADEAR"
        kicker="LEARN · COLLABORATE · BUILD"
        description="Your Campus. Your Opportunities. A shared space for students to explore possibilities, find their people and bring ideas to life."
      />
      <div className="site-container page-main">
        <div className="prose-content">
          <h2>Built around student possibility</h2>
          <p>
            A great opportunity can spark a new interest. The right teammate can turn an idea into a
            project. ACADEAR brings these moments into one student-focused space.
          </p>
          <p>
            Discover hackathons, internships, competitions, workshops and scholarships. Find
            complementary skills, explore startup concepts and celebrate genuine achievements.
          </p>
          <h2>Trust is part of the experience</h2>
          <p>
            We do not promise employment, competition wins or funding. Real listings should always
            be checked against their official source. Organizers and certificates must pass an
            actual verification process before being presented as verified.
          </p>
          <h2>Where we are today</h2>
          <p>
            This first version is a visual prototype. Opportunity listings, student profiles,
            startup ideas and mentors are clearly labelled demo records. Authentication, genuine
            certificate issuance, live verification and organizer moderation are not connected yet.
          </p>
        </div>
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Search, title: "Discover", text: "Find your next challenge." },
            { icon: Users, title: "Collaborate", text: "Bring different strengths together." },
            { icon: Rocket, title: "Build", text: "Turn curiosity into meaningful work." },
            { icon: ShieldCheck, title: "Recognize", text: "Celebrate genuine achievements." },
          ].map((x) => (
            <div className="border-t pt-5" key={x.title}>
              <x.icon className="mb-4 text-primary" size={24} />
              <h3 className="font-semibold">{x.title}</h3>
              <p className="mt-2 text-xs text-muted-foreground">{x.text}</p>
            </div>
          ))}
        </div>
        <Button className="mt-9" asChild>
          <Link to="/opportunities">
            Explore opportunities <ArrowRight />
          </Link>
        </Button>
      </div>
    </Shell>
  );
}
