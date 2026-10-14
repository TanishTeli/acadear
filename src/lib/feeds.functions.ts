import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const strip = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
const tag = (block: string, name: string) =>
  block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

export const syncFeed = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ sourceId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) return { ok: false as const, error: "Reviewers only." };
    const { data: src } = await context.supabase
      .from("feed_sources")
      .select("*")
      .eq("id", data.sourceId)
      .single();
    if (!src) return { ok: false as const, error: "Feed not found." };
    let xml = "";
    try {
      const res = await fetch(src.url, {
        headers: {
          "User-Agent": "ACADEAR-FeedReader/1.0",
          Accept: "application/rss+xml, application/atom+xml, text/xml",
        },
      });
      if (!res.ok) return { ok: false as const, error: `Feed returned status ${res.status}.` };
      xml = (await res.text()).slice(0, 2_000_000);
    } catch {
      return { ok: false as const, error: "Couldn't reach that feed." };
    }
    const blocks = [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)]
      .map((m) => m[0])
      .slice(0, 50);
    if (!blocks.length)
      return { ok: false as const, error: "No items found — is this an RSS or Atom feed?" };
    const items = blocks
      .map((b) => {
        const link =
          strip(tag(b, "link")) ||
          b.match(/<link[^>]*href="([^"]+)"/i)?.[1] ||
          strip(tag(b, "guid"));
        const date = strip(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated"));
        const d = date ? new Date(date) : null;
        return {
          source_id: src.id,
          title: strip(tag(b, "title")).slice(0, 300),
          link: link.slice(0, 1000),
          summary: strip(tag(b, "description") || tag(b, "summary") || tag(b, "content")).slice(
            0,
            1000,
          ),
          published_at: d && !isNaN(+d) ? d.toISOString() : null,
        };
      })
      .filter((i) => i.title && /^https?:\/\//.test(i.link));
    const { error } = await context.supabase
      .from("feed_items")
      .upsert(items, { onConflict: "link", ignoreDuplicates: true });
    if (error) return { ok: false as const, error: "Couldn't save feed items." };
    await context.supabase
      .from("feed_sources")
      .update({ last_synced_at: new Date().toISOString() })
      .eq("id", src.id);
    return { ok: true as const, count: items.length };
  });
