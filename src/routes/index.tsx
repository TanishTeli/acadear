import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Search,
  ArrowRight,
  Users,
  ShieldCheck,
  Code2,
  BriefcaseBusiness,
  Trophy,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, OpportunityCard, HomeExtras } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
import { CATEGORIES } from "@/lib/categories";
import { useListings, ListingCard, fmtDate } from "@/components/gracademics/listings";
import heroAsset from "@/assets/student-collaboration.jpg.asset.json";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Discover Opportunities. Build Your Team. Grow Together.",
      "Find student opportunities, teammates, startup ideas and certificates. Learn, collaborate and build with ACADEAR.",
    ),
  component: Home,
});
function Home() {
  const [search, setSearch] = useState("");
  const navigate = Route.useNavigate();
  return (
    <Shell>
      <section className="hero">
        <img
          className="hero-image"
          src={heroAsset.url}
          alt="Students collaborating on a project around a laptop"
          width={1600}
          height={800}
        />
        <div className="site-container hero-inner">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR CAMPUS. YOUR OPPORTUNITIES.
          </div>
          <h1>
            Discover Opportunities.
            <br />
            Build Your Team.
            <br />
            <span>Grow Together.</span>
          </h1>
          <p className="hero-description">
            Find your next hackathon, internship or big idea. Connect with the right people, build
            something meaningful, and make your achievements count.
          </p>
          <div className="hero-actions">
            <Button size="lg" asChild>
              <Link to="/opportunities">
                Explore Opportunities <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/teams">
                <Users />
                Find Your Team
              </Link>
            </Button>
          </div>
          <div className="hero-note">
            <ShieldCheck size={15} className="text-primary" />
            Built for students. Driven by possibilities.
          </div>
        </div>
      </section>
      <section className="search-band">
        <div className="site-container">
          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/opportunities", search: { q: search } });
            }}
          >
            <Search size={19} className="text-muted-foreground shrink-0" />
            <input
              aria-label="Search opportunities"
              placeholder="Search hackathons, internships, competitions, workshops…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button type="submit" className="px-5">
              Search <ArrowRight />
            </Button>
          </form>
        </div>
      </section>
      <section className="site-container section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">EXPLORE BY CATEGORY</div>
            <h2>Everything you need, in its own place.</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              to="/$category"
              params={{ category: c.slug }}
              className="rounded-xl border bg-background p-4 transition hover:-translate-y-0.5 hover:border-primary"
            >
              <span className={`opportunity-logo ${c.tone}`}>
                <c.icon size={20} />
              </span>
              <h3 className="mt-3 text-sm font-semibold">{c.label}</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>
      <LiveSections />
      <section className="site-container section">
        <div className="feature-band rounded-2xl border">
          <div>
            <div className="section-kicker">FREE TO HOST ON ACADEAR</div>
            <h2>Host your own quiz, hackathon or workshop.</h2>
            <p>
              No platform fee to publish during launch. Build your event in six simple steps; we
              review it before it goes live.
            </p>
            <Button className="mt-5" asChild>
              <Link to="/host">
                Host an Event <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <HomeExtras />
    </Shell>
  );
}

function LiveSections() {
  const { data, isLoading } = useListings();
  const today = new Date().toISOString().slice(0, 10);
  const open = (data ?? []).filter((l) => l.deadline >= today);
  return (
    <>
      <section className="site-container section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">FEATURED</div>
            <h2>Opportunities worth exploring.</h2>
            <p>Reviewed listings from organizers and the student community.</p>
          </div>
          <Link to="/opportunities" className="text-link">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : open.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {open.slice(0, 8).map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No live listings yet</h3>
            <p>ACADEAR has just launched. Be the first to host — it's free.</p>
            <Button className="mt-5" asChild>
              <Link to="/host">Host an Event</Link>
            </Button>
          </div>
        )}
      </section>
      {open.length > 0 && (
        <section className="site-container section">
          <div className="section-kicker">UPCOMING DEADLINES</div>
          <h2 className="mb-5 text-2xl font-semibold">Don't miss out.</h2>
          <ul className="divide-y rounded-xl border">
            {open.slice(0, 6).map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                <Link
                  to="/opportunities/$id"
                  params={{ id: l.id }}
                  className="font-medium text-primary"
                >
                  {l.title}
                </Link>
                <span className="whitespace-nowrap text-xs text-muted-foreground">
                  Closes {fmtDate(l.deadline)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
