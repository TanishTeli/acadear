import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { draftListing } from "@/lib/ai-draft.functions";

type F = { [k: string]: string | undefined };

export function AiDraftPanel({
  form,
  set,
  category,
}: {
  form: F;
  set: (k: string, v: string) => void;
  category: string;
}) {
  const run = useServerFn(draftListing);
  const [notes, setNotes] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);

  const go = async () => {
    setErr("");
    setDone(false);
    if (!notes.trim() && !url.trim() && !form["title"]?.trim()) {
      setErr("Add a few notes or an official event link first.");
      return;
    }
    setBusy(true);
    try {
      const facts: Record<string, string> = {};
      for (const [k, v] of Object.entries(form))
        if (v && !["category", "description", "summary"].includes(k))
          facts[k.replace(/^x_/, "")] = String(v).slice(0, 2000);
      const r = await run({
        data: {
          category,
          title: form["title"] ?? "",
          organizer: form["organizer"] ?? "",
          notes,
          facts,
          sourceUrl: url.trim() || undefined,
        },
      });
      if (!r.ok) setErr(r.error);
      else {
        set("description", r.description);
        if (r.summary) set("summary", r.summary);
        if (url.trim() && !form["external_link"]) set("external_link", url.trim());
        setDone(true);
      }
    } catch {
      setErr("Couldn't reach the AI writer. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-primary/30 bg-accent/40 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Sparkles className="size-4" /> Draft my listing with AI
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Jot down your event details or paste your official event page. AI writes the summary and
        full description using only what you provide — review and edit before submitting.
      </p>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={4}
        maxLength={6000}
        placeholder="e.g. 24-hour online hackathon for college students, theme: climate tech, teams of 2–4, top 3 teams win internship interviews…"
        className="mt-3 w-full rounded-md border bg-background p-2 text-sm"
      />
      <input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Official event page (optional) — https://"
        className="mt-2 w-full rounded-md border bg-background p-2 text-sm"
      />
      <div className="mt-3 flex items-center gap-3">
        <Button type="button" size="sm" onClick={go} disabled={busy}>
          {busy ? (
            <Loader2 className="mr-1 size-4 animate-spin" />
          ) : (
            <Sparkles className="mr-1 size-4" />
          )}
          {busy ? "Drafting…" : "Generate description"}
        </Button>
        {done && (
          <span className="text-xs text-primary">Draft added below — please review it.</span>
        )}
      </div>
      {err && <p className="mt-2 text-xs text-destructive">{err}</p>}
    </div>
  );
}
