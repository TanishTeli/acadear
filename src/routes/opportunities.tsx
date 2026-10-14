import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { ListingBrowser } from "@/components/gracademics/listings";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/opportunities")({
  validateSearch: z.object({ q: z.string().optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Explore Opportunities",
      "Search every reviewed internship, hackathon, quiz, workshop and scholarship on ACADEAR.",
    ),
  component: Opportunities,
});

function Opportunities() {
  const location = useLocation();
  const { q } = Route.useSearch();
  if (location.pathname !== "/opportunities") return <Outlet />;
  return (
    <Shell>
      <PageHeader
        kicker="A WORLD OF POSSIBILITIES"
        title="Find your next opportunity."
        description="Every listing is reviewed before it goes live."
        action={
          <Button asChild>
            <Link to="/host">
              <Plus /> Host an Event
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        <ListingBrowser initialQ={q} />
      </div>
    </Shell>
  );
}
