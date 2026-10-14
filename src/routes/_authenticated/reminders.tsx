import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import {
  DEFAULT_PREFS,
  usePrefs,
  useReminders,
  whenText,
  type Prefs,
} from "@/components/gracademics/reminders";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { pageHead } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/reminders")({
  head: () =>
    pageHead("Deadline Reminders", "Choose how and when ACADEAR reminds you about deadlines."),
  component: Reminders,
});

const DAY_OPTIONS = [14, 7, 3, 1, 0];

function Reminders() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: saved } = usePrefs();
  const { data: upcoming } = useReminders();
  const [p, setP] = useState<Prefs>(DEFAULT_PREFS);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (saved) setP(saved);
  }, [saved]);

  const toggle = (k: keyof Prefs) => setP((x) => ({ ...x, [k]: !x[k] }));
  const toggleDay = (d: number) =>
    setP((x) => ({
      ...x,
      days_before: x.days_before.includes(d)
        ? x.days_before.filter((v) => v !== d)
        : [...x.days_before, d].sort((a, b) => b - a),
    }));

  const enableBrowser = async () => {
    if (typeof Notification === "undefined")
      return setMsg("This browser doesn't support notifications.");
    const perm = await Notification.requestPermission();
    if (perm === "granted") setP((x) => ({ ...x, browser: true }));
    else setMsg("Notifications are blocked in your browser settings.");
  };

  const save = async () => {
    setMsg("");
    if (!p.days_before.length) return setMsg("Pick at least one reminder day.");
    const { error } = await supabase.from("reminder_prefs").upsert({
      user_id: user!.id,
      in_app: p.in_app,
      browser: p.browser,
      email: false,
      days_before: p.days_before,
      include_saved: p.include_saved,
      include_registered: p.include_registered,
      updated_at: new Date().toISOString(),
    });
    if (error) return setMsg("Couldn't save your settings.");
    setMsg("Saved.");
    qc.invalidateQueries({ queryKey: ["reminder-prefs"] });
  };

  const Check = ({ k, label, hint }: { k: keyof Prefs; label: string; hint?: string }) => (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1" checked={!!p[k]} onChange={() => toggle(k)} />
      <span>
        {label}
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );

  return (
    <Shell>
      <PageHeader
        kicker="NEVER MISS A DEADLINE"
        title="Deadline reminders"
        description="Get reminded before events you saved or registered for close."
      />
      <div className="site-container page-main grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="font-semibold">How</h2>
            <Check
              k="in_app"
              label="In the app"
              hint="Shown in the bell at the top of every page."
            />
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={p.browser}
                onChange={() => (p.browser ? toggle("browser") : enableBrowser())}
              />
              <span>
                Browser notifications
                <span className="block text-xs text-muted-foreground">
                  Pops up on this device when you open ACADEAR on a reminder day.
                </span>
              </span>
            </label>
            <label className="flex items-start gap-3 text-sm opacity-60">
              <input type="checkbox" className="mt-1" disabled checked={false} readOnly />
              <span>
                Email
                <span className="block text-xs text-muted-foreground">
                  Coming soon — needs a sending email address to be set up first.
                </span>
              </span>
            </label>
          </section>
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="font-semibold">When</h2>
            <div className="flex flex-wrap gap-2">
              {DAY_OPTIONS.map((d) => (
                <Button
                  key={d}
                  type="button"
                  size="sm"
                  variant={p.days_before.includes(d) ? "default" : "outline"}
                  onClick={() => toggleDay(d)}
                >
                  {d === 0 ? "On the day" : d === 1 ? "1 day before" : `${d} days before`}
                </Button>
              ))}
            </div>
          </section>
          <section className="space-y-3 rounded-xl border p-5">
            <h2 className="font-semibold">For</h2>
            <Check k="include_registered" label="Events I registered for" />
            <Check k="include_saved" label="Events I saved" />
          </section>
          <div className="flex items-center gap-3">
            <Button onClick={save}>Save settings</Button>
            {msg && <span className="text-sm text-muted-foreground">{msg}</span>}
          </div>
        </div>
        <aside className="rounded-xl border p-5">
          <h2 className="font-semibold">Upcoming</h2>
          {!upcoming?.length ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No deadlines in your reminder window.
            </p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {upcoming.map((r) => (
                <li key={r.id}>
                  <Link to="/opportunities/$id" params={{ id: r.id }} className="text-primary">
                    {r.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {whenText(r.daysLeft)} · {r.kind}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Shell>
  );
}
