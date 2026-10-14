import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Input = z.object({
  category: z.string().max(80),
  title: z.string().max(200).default(""),
  organizer: z.string().max(200).default(""),
  notes: z.string().max(6000).default(""),
  facts: z.record(z.string().max(2000)).default({}),
  sourceUrl: z.string().max(500).optional(),
});

const INSTRUCTIONS = `You write event listings for ACADEAR, a student opportunity platform.
Write a polished, complete listing description in plain text with short headed sections:
Overview, Who should join, What you'll do, Schedule, Eligibility, Prizes & recognition, How to register.
Rules: use ONLY facts supplied by the host or the provided event page. Never invent dates, prizes, partners,
sponsors, statistics, fees or certificates. If a section has no facts, write "To be announced by the organizer."
Keep it friendly, concise (250-450 words), no markdown symbols like ** or #; section titles on their own line.
Then on a new line write "SUMMARY:" followed by a one-sentence summary under 160 characters.`;

export const draftListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const { draftWithGateway, fetchPageText, GatewayError } = await import("./ai-draft.server");
    try {
      let page = "";
      if (data.sourceUrl?.trim()) page = await fetchPageText(data.sourceUrl.trim());
      const facts = Object.entries(data.facts)
        .filter(([, v]) => v?.trim())
        .map(([k, v]) => `- ${k}: ${v}`)
        .join("\n");
      const input = `Event type: ${data.category}\nTitle: ${data.title || "(not given)"}\nOrganizer: ${
        data.organizer || "(not given)"
      }\nHost-provided facts:\n${facts || "(none)"}\nHost notes:\n${data.notes || "(none)"}${
        page ? `\n\nText from the official event page (${data.sourceUrl}):\n${page}` : ""
      }`;
      const out = await draftWithGateway(INSTRUCTIONS, input);
      const [desc, sum] = out.split(/\n\s*SUMMARY:\s*/i);
      return {
        ok: true as const,
        description: (desc ?? out).trim(),
        summary: (sum ?? "").trim().slice(0, 200),
      };
    } catch (e) {
      if (e instanceof GatewayError) return { ok: false as const, error: e.message };
      console.error(e);
      return { ok: false as const, error: "Something went wrong while drafting." };
    }
  });
