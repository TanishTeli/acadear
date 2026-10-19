import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { ListingBrowser } from "@/components/gracademics/listings";
import { categoryBySlug } from "@/lib/categories";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/$category")({
  loader: ({ params }) => {
    const c = categoryBySlug(params.category);
    if (!c) throw notFound();
    return { slug: c.slug };
  },
  head: ({ params }) => {
    const c = categoryBySlug(params.category);
    if (!c)
      return {
        meta: [...pageHead("Category not found", "This opportunity category is not available on ACADEAR.").meta, { name: "robots", content: "noindex" }],
      };
    return pageHead(
      `${c.label} for Students`,
      `${c.description} Browse reviewed ${c.label.toLowerCase()} on ACADEAR or host your own for free.`,
    );
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useLoaderData();
  const c = categoryBySlug(slug)!;
  return (
    <Shell>
      <PageHeader
        kicker="FREE TO HOST ON ACADEAR"
        title={c.label}
        description={c.description}
        action={
          <Button asChild>
            <Link to="/host" search={{ type: c.slug }}>
              <Plus /> {c.hostLabel}
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        <ListingBrowser key={c.slug} category={c} />
      </div>
    </Shell>
  );
}
