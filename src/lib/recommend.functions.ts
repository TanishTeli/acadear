import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SCHEMA = {
  type: "json_schema",
  name: "recommendations",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["picks"],
    properties: {
      picks: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "reason"],
          properties: { id: { type: "string" }, reason: { type: "string" } },
        },
      },
    },
  },
};

export const recommendOpportunities = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ about: z.string().min(10).max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { draftWithGateway, GatewayError } = await import("./ai-draft.server");
    const today = new Date().toISOString().slice(0, 10);
    const { data: rows } = await context.supabase
      .from("opportunities")
      .select("id,title,category,summary,tags,skills,mode,eligibility,level,deadline")
      .eq("status", "approved")
      .gte("deadline", today)
      .order("deadline")
      .limit(80);
    const list = rows ?? [];
    if (!list.length) return { ok: true as const, picks: [] };
    const catalog = list
      .map(
        (o) =>
          `${o.id} | ${o.title} | ${o.category} | ${o.summary} | tags: ${o.tags.join(", ")} | skills: ${o.skills.join(", ")} | ${o.mode} | eligibility: ${o.eligibility ?? "-"} | level: ${o.level ?? "-"} | deadline ${o.deadline}`,
      )
      .join("\n");
    try {
      const out = await draftWithGateway(
        "You match students to opportunities. Choose up to 6 of the listed opportunities that best fit the student's interests, goals and eligibility. Use only ids from the list. For each, give a one-sentence reason addressed to the student. If nothing fits, return an empty list.",
        `Student:\n${data.about}\n\nOpportunities (id | title | category | summary | ...):\n${catalog}`,
        SCHEMA,
      );
      const parsed = JSON.parse(out) as { picks: { id: string; reason: string }[] };
      const byId = new Map(list.map((o) => [o.id, o]));
      const picks = parsed.picks
        .filter((p) => byId.has(p.id))
        .slice(0, 6)
        .map((p) => ({ ...byId.get(p.id)!, reason: p.reason.slice(0, 300) }));
      return { ok: true as const, picks };
    } catch (e) {
      if (e instanceof GatewayError) return { ok: false as const, error: e.message };
      console.error(e);
      return { ok: false as const, error: "Couldn't create recommendations right now." };
    }
  });
