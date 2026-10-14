import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Globe2,
  MapPin,
  Search,
  ShieldCheck,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { CATEGORIES, categoryBySlug, type Category } from "@/lib/categories";
import { EmptyState } from "./platform";

export type Listing = Tables<"opportunities">;

export function useListings(category?: string) {
  return useQuery({
    queryKey: ["listings", category ?? "all"],
    queryFn: async () => {
      let q = supabase.from("opportunities").select("*").eq("status", "approved").order("deadline");
      if (category) q = q.eq("category", category);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
}

export const fmtDate = (d?: string | null) =>
  d
    ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export function ListingCard({ listing: l }: { listing: Listing }) {
  const cat = categoryBySlug(l.category);
  const Icon = cat?.icon ?? Search;
  const closed = new Date(l.deadline + "T23:59:59") < new Date();
  return (
    <article className="opportunity-card">
      <div className="flex items-start justify-between gap-2">
        <div className={`opportunity-logo ${cat?.tone ?? "purple"}`}>
          <Icon size={23} />
        </div>
        <span className={`type-tag ${cat?.tone ?? "purple"}`}>{cat?.singular ?? l.category}</span>
      </div>
      <h3>
        <Link to="/opportunities/$id" params={{ id: l.id }}>
          {l.title}
        </Link>
      </h3>
      <div className="organizer flex items-center gap-1">
        {l.organizer}
        <span
          title="Reviewed by ACADEAR before publishing"
          className="inline-flex items-center gap-1 text-[10px] text-success"
        >
          <ShieldCheck size={12} /> Reviewed
        </span>
      </div>
      <div className="card-meta">
        <Globe2 />
        {l.mode}
        {l.location && (
          <>
            <span className="mx-1">·</span>
            <MapPin />
            {l.location}
          </>
        )}
      </div>
      <div className="card-bottom">
        <p>
          <CalendarDays className="mr-1 inline size-3" /> {closed ? "Closed" : "Closes"}{" "}
          <strong>{fmtDate(l.deadline)}</strong>
        </p>
        <Link className="text-link" to="/opportunities/$id" params={{ id: l.id }}>
          Details <ArrowUpRight size={13} />
        </Link>
      </div>
    </article>
  );
}

export function ListingBrowser({
  category,
  initialQ,
}: {
  category?: Category;
  initialQ?: string | undefined;
}) {
  const { data, isLoading, error } = useListings(category?.slug);
  const [q, setQ] = useState(initialQ ?? "");
  const [mode, setMode] = useState("All modes");
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState("Open only");
  const [free, setFree] = useState("Any");
  const rows = (data ?? []).filter((l) => {
    const text =
      `${l.title} ${l.organizer} ${l.summary} ${l.skills.join(" ")} ${l.tags.join(" ")} ${l.location ?? ""} ${l.eligibility ?? ""}`.toLowerCase();
    return (
      text.includes(q.toLowerCase()) &&
      (mode === "All modes" || l.mode === mode) &&
      (cat === "all" || l.category === cat) &&
      (open === "All" || new Date(l.deadline + "T23:59:59") >= new Date()) &&
      (free === "Any" || (free === "Free" ? l.is_free : !l.is_free))
    );
  });
  return (
    <div className="mt-7 grid gap-7 lg:grid-cols-[210px_1fr]">
      <aside className="filter-panel space-y-5">
        <h2 className="text-sm font-semibold">Filters</h2>
        {!category && (
          <div>
            <label className="form-label" htmlFor="f-cat">
              Category
            </label>
            <select
              id="f-cat"
              className="field"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="f-mode">
            Mode
          </label>
          <select
            id="f-mode"
            className="field"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            {["All modes", "Online", "Offline", "Hybrid"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-open">
            Deadline
          </label>
          <select
            id="f-open"
            className="field"
            value={open}
            onChange={(e) => setOpen(e.target.value)}
          >
            <option>Open only</option>
            <option>All</option>
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-free">
            Participation
          </label>
          <select
            id="f-free"
            className="field"
            value={free}
            onChange={(e) => setFree(e.target.value)}
          >
            <option>Any</option>
            <option>Free</option>
            <option>Paid</option>
          </select>
        </div>
      </aside>
      <div>
        <div className="search-box">
          <Search size={18} className="text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
            placeholder="Search by title, organizer, skills, location…"
          />
        </div>
        <p className="my-5 text-xs text-muted-foreground">
          <strong className="text-foreground">{rows.length}</strong> listing
          {rows.length === 1 ? "" : "s"}
        </p>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : error ? (
          <p className="text-sm text-destructive">Listings could not be loaded. Please refresh.</p>
        ) : rows.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={
              data?.length
                ? "No matches"
                : `No ${category ? category.label.toLowerCase() : "listings"} published yet`
            }
            description={
              data?.length
                ? "Try another keyword or filter."
                : "Be the first — hosting is free on ACADEAR."
            }
            action={
              <Button asChild>
                <Link to="/host" search={{ type: category?.slug }}>
                  <Plus /> {category ? category.hostLabel : "Host an Event"}
                </Link>
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
