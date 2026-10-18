import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/**
 * Session state for UI decisions. Reads the locally stored session (no network
 * round-trip), so a slow or failed connection never makes a signed-in learner
 * look signed out. Only an explicit SIGNED_OUT event clears the user.
 */
type AuthState = { user: User | null; isAdmin: boolean; loading: boolean };

let state: AuthState = { user: null, isAdmin: false, loading: true };
const listeners = new Set<(s: AuthState) => void>();
let started = false;
let adminFor: string | null = null;

function set(next: Partial<AuthState>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l(state));
}

async function apply(user: User | null) {
  if (!user) {
    adminFor = null;
    set({ user: null, isAdmin: false, loading: false });
    return;
  }
  const sameUser = state.user?.id === user.id;
  set({ user, loading: false, isAdmin: sameUser ? state.isAdmin : false });
  if (adminFor === user.id) return;
  adminFor = user.id;
  const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (!error && state.user?.id === user.id) set({ isAdmin: !!data });
  if (error) adminFor = null;
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT") return void setTimeout(() => apply(null), 0);
    if (session?.user) setTimeout(() => apply(session.user), 0);
  });
  supabase.auth
    .getSession()
    .then(({ data }) => apply(data.session?.user ?? null))
    .catch(() => set({ loading: false }));
}

export function useAuth() {
  const [s, setS] = useState<AuthState>(state);
  useEffect(() => {
    start();
    listeners.add(setS);
    setS(state);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return s;
}
