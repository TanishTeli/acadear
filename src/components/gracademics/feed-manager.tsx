import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { syncFeed } from "@/lib/feeds.functions";
import { CATEGORIES } from "@/lib/categories";
import { useAuth } from "@/lib/auth";

export function FeedManager() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const sync = useServerFn(syncFeed);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [cat, setCat] = useState("hackathons");
  const [msg, setMsg] = useState("");
  const [pub, setPub] = useState<Record<string, { category: string; deadline: string }>>({});

  const { data: sources } = useQuery({
    queryKey: ["feed-sources"],
    queryFn: async () =>
      (await supabase.from("feed_sources").select("*").order("created_at")).data ?? [],
  });
  const { data: items } = useQuery({
    queryKey: ["feed-items"],
    queryFn: async () =>
      (
        await supabase
          .from("feed_items")
          .select("*, feed_sources(name,default_category)")
          .eq("status", "new")
          .order("published_at", { ascending: false })
          .limit(50)
      ).data ?? [],
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["feed-sources"] });
    qc.invalidateQueries({ queryKey: ["feed-items"] });
  };

  const add = async () => {
    setMsg("");
    if (!name.trim() || !/^https:\/\//.test(url.trim()))
      return setMsg("Add a name and an https:// RSS or Atom feed address.");
    const { error } = await supabase
      .from("feed_sources")
      .insert({ name: name.trim(), url: url.trim(), default_category: cat });
    if (error) return setMsg("Couldn't add that feed (maybe it's already added).");
    setName("");
    setUrl("");
    refresh();
  };
  const doSync = async (id: string) => {
    setMsg("Fetching…");
    const r = await sync({ data: { sourceId: id } });
    setMsg(r.ok ? `Found ${r.count} items.` : r.error);
    refresh();
  };
  const publish = async (it: NonNullable<typeof items>[number]) => {
    const src = it.feed_sources as { name: string; default_category: string } | null;
    const p = pub[it.id] ?? { category: src?.default_category ?? "hackathons", deadline: "" };
    if (!p.deadline) return setMsg("Set the official deadline before publishing.");
    const { data, error } = await supabase
      .from("opportunities")
      .insert({
        host_id: user!.id,
        category: p.category,
        status: "approved",
        title: it.title,
        summary: (it.summary || it.title).slice(0, 200),
        description: `${it.summary || it.title}\n\nFull details and registration on the official page.`,
        organizer: src?.name ?? "Official source",
        external_link: it.link,
        deadline: p.deadline,
        tags: ["Official feed"],
        details: { source: "feed", feed: src?.name ?? "" },
      })
      .select("id")
      .single();
    if (error) return setMsg("Couldn't publish: " + error.message);
    await supabase
      .from("feed_items")
      .update({ status: "published", opportunity_id: data.id })
      .eq("id", it.id);
    setMsg("Published.");
    refresh();
  };
  const dismiss = async (id: string) => {
    await supabase.from("feed_items").update({ status: "dismissed" }).eq("id", id);
    refresh();
  };

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold">Official opportunity feeds</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Add RSS/Atom feeds from official organizers. New items wait here; set the deadline and
        category, then publish — they appear with an "Official feed" tag.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_2fr_160px_auto]">
        <input
          className="field"
          placeholder="Source name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="field"
          placeholder="https://…/feed.xml"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <select className="field" value={cat} onChange={(e) => setCat(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
        <Button onClick={add}>Add feed</Button>
      </div>
      {msg && <p className="mt-2 text-sm text-muted-foreground">{msg}</p>}
      <ul className="mt-4 space-y-2 text-sm">
        {sources?.map((s) => (
          <li
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
          >
            <span>
              <b>{s.name}</b> <span className="text-xs text-muted-foreground">{s.url}</span>
              <span className="block text-xs text-muted-foreground">
                {s.last_synced_at
                  ? `Last fetched ${new Date(s.last_synced_at).toLocaleString()}`
                  : "Never fetched"}
              </span>
            </span>
            <Button size="sm" variant="outline" onClick={() => doSync(s.id)}>
              Fetch now
            </Button>
          </li>
        ))}
      </ul>
      {!!items?.length && (
        <div className="mt-6 space-y-3">
          <h3 className="font-semibold">New items to review</h3>
          {items.map((it) => {
            const src = it.feed_sources as { name: string; default_category: string } | null;
            const p = pub[it.id] ?? {
              category: src?.default_category ?? "hackathons",
              deadline: "",
            };
            return (
              <div key={it.id} className="rounded-xl border p-4 text-sm">
                <a
                  href={it.link}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="font-semibold text-primary"
                >
                  {it.title}
                </a>
                <p className="text-xs text-muted-foreground">{src?.name}</p>
                <p className="mt-1 line-clamp-3">{it.summary}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <select
                    className="field w-44"
                    value={p.category}
                    onChange={(e) =>
                      setPub({ ...pub, [it.id]: { ...p, category: e.target.value } })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    className="field w-44"
                    aria-label="Official deadline"
                    value={p.deadline}
                    onChange={(e) =>
                      setPub({ ...pub, [it.id]: { ...p, deadline: e.target.value } })
                    }
                  />
                  <Button size="sm" onClick={() => publish(it)}>
                    Publish
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => dismiss(it.id)}>
                    Dismiss
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
