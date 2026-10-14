import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export type Prefs = {
  in_app: boolean;
  browser: boolean;
  email: boolean;
  days_before: number[];
  include_saved: boolean;
  include_registered: boolean;
};
export const DEFAULT_PREFS: Prefs = {
  in_app: true,
  browser: false,
  email: false,
  days_before: [7, 1],
  include_saved: true,
  include_registered: true,
};

export type Reminder = {
  id: string;
  title: string;
  deadline: string;
  daysLeft: number;
  kind: string;
};

const daysUntil = (d: string) => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return Math.round((new Date(d + "T00:00:00").getTime() - t.getTime()) / 86_400_000);
};

export function usePrefs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["reminder-prefs", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Prefs> => {
      const { data } = await supabase
        .from("reminder_prefs")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      return data ? { ...DEFAULT_PREFS, ...data } : DEFAULT_PREFS;
    },
  });
}

export function useReminders() {
  const { user } = useAuth();
  const { data: prefs } = usePrefs();
  const q = useQuery({
    queryKey: ["reminders", user?.id, prefs],
    enabled: !!user && !!prefs,
    queryFn: async (): Promise<Reminder[]> => {
      const p = prefs!;
      const sel = "opportunity_id, opportunities(id,title,deadline,status)";
      const [s, r] = await Promise.all([
        p.include_saved
          ? supabase.from("saved_opportunities").select(sel).eq("user_id", user!.id)
          : Promise.resolve({ data: [] }),
        p.include_registered
          ? supabase.from("registrations").select(sel).eq("user_id", user!.id)
          : Promise.resolve({ data: [] }),
      ]);
      const max = Math.max(0, ...p.days_before);
      const map = new Map<string, Reminder>();
      type Row = { opportunities: { id: string; title: string; deadline: string } | null };
      for (const [rows, kind] of [
        [r.data, "Registered"],
        [s.data, "Saved"],
      ] as const) {
        for (const row of (rows ?? []) as Row[]) {
          const o = row.opportunities;
          if (!o || map.has(o.id)) continue;
          const daysLeft = daysUntil(o.deadline);
          if (daysLeft >= 0 && daysLeft <= max)
            map.set(o.id, { id: o.id, title: o.title, deadline: o.deadline, daysLeft, kind });
        }
      }
      return [...map.values()].sort((a, b) => a.daysLeft - b.daysLeft);
    },
  });
  return { ...q, prefs };
}

export const whenText = (n: number) =>
  n === 0 ? "Deadline today" : n === 1 ? "Deadline tomorrow" : `Deadline in ${n} days`;

/** Shows browser notifications for reminders that fall exactly on a chosen day, once per day. */
function useBrowserNotifications(reminders: Reminder[] | undefined, prefs: Prefs | undefined) {
  useEffect(() => {
    if (!reminders || !prefs?.browser || typeof Notification === "undefined") return;
    if (Notification.permission !== "granted") return;
    const today = new Date().toISOString().slice(0, 10);
    for (const r of reminders) {
      if (!prefs.days_before.includes(r.daysLeft)) continue;
      const key = `ga-reminded-${r.id}-${today}`;
      if (localStorage.getItem(key)) continue;
      localStorage.setItem(key, "1");
      new Notification("ACADEAR reminder", { body: `${r.title} — ${whenText(r.daysLeft)}` });
    }
  }, [reminders, prefs]);
}

export type Notice = {
  id: string;
  kind: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    refetchInterval: 60_000,
    queryFn: async (): Promise<Notice[]> => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      return data ?? [];
    },
  });
}

export async function markAllRead() {
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .is("read_at", null);
}

export function ReminderBell() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data: reminders, prefs } = useReminders();
  const { data: notices } = useNotifications();
  useBrowserNotifications(reminders, prefs);
  const show = user && prefs?.in_app ? (reminders ?? []) : [];
  const unread = (notices ?? []).filter((n) => !n.read_at);
  const toggle = async () => {
    setOpen(!open);
    if (!open && unread.length) {
      await markAllRead();
      qc.invalidateQueries({ queryKey: ["notifications"] });
    }
  };
  return (
    <div className="relative hidden sm:block">
      <Button variant="ghost" size="icon" aria-label="Notifications" onClick={toggle}>
        <Bell className="text-muted-foreground" />
        {(show.length > 0 || unread.length > 0) && (
          <span className="absolute right-1 top-1 size-2 rounded-full bg-destructive" />
        )}
      </Button>
      {open && (
        <div className="absolute right-0 top-12 z-40 max-h-[70vh] w-80 overflow-y-auto rounded-lg border bg-background p-4 shadow-sm">
          {!user ? (
            <p className="text-xs text-muted-foreground">
              Log in to see notifications and deadline reminders.
            </p>
          ) : (
            <>
              <h3 className="font-semibold">Notifications</h3>
              {!notices?.length ? (
                <p className="mt-2 text-xs text-muted-foreground">Nothing new yet.</p>
              ) : (
                <ul className="mt-2 space-y-2 text-sm">
                  {notices.slice(0, 6).map((n) => (
                    <li key={n.id}>
                      <a
                        href={n.link ?? "/dashboard?tab=notifications"}
                        className={n.read_at ? "font-medium" : "font-semibold text-primary"}
                      >
                        {n.title}
                      </a>
                      <p className="text-xs text-muted-foreground">{n.body}</p>
                    </li>
                  ))}
                </ul>
              )}
              <h3 className="mt-4 font-semibold">Deadline reminders</h3>
              {!show.length ? (
                <p className="mt-2 text-xs text-muted-foreground">No upcoming deadlines.</p>
              ) : (
                <ul className="mt-2 space-y-2 text-sm">
                  {show.slice(0, 4).map((r) => (
                    <li key={r.id}>
                      <Link
                        to="/opportunities/$id"
                        params={{ id: r.id }}
                        className="font-medium text-primary"
                        onClick={() => setOpen(false)}
                      >
                        {r.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {whenText(r.daysLeft)} · {r.kind}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex gap-4 text-xs">
                <Link
                  to="/dashboard"
                  search={{ tab: "notifications" }}
                  className="text-primary underline"
                  onClick={() => setOpen(false)}
                >
                  All notifications
                </Link>
                <Link
                  to="/reminders"
                  className="text-primary underline"
                  onClick={() => setOpen(false)}
                >
                  Reminder settings
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
