import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Shell, Brand } from "./platform";
import { continuationPath } from "@/lib/student-profile";
import { resolveStudentLogin } from "@/lib/login-destination";

export const safePath = continuationPath;

export function AccountPage({
  mode,
  redirect,
}: {
  mode: "login" | "signup" | "forgot" | "reset";
  redirect?: string | undefined;
}) {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const signup = mode === "signup";
  const forgot = mode === "forgot";
  const reset = mode === "reset";
  const target = safePath(redirect);
  const continueLogin = async (userId: string) => {
    const to = await resolveStudentLogin(userId, target);
    if (to === "/profile-setup") await navigate({ to, search: { redirect: target }, replace: true });
    else await navigate({ to, replace: true });
  };

  // Already signed in? Skip the login/signup forms entirely.
  useEffect(() => {
    if (reset) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user) await continueLogin(data.session.user.id);
    }).catch(() => setMsg({ ok: false, text: "Your student details could not be checked. Please try again." }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const google = async () => {
    sessionStorage.setItem("post_login", target);
    if (signup) sessionStorage.setItem("profile_continue", target);
    const r = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (r.error) {
      sessionStorage.removeItem("post_login");
      sessionStorage.removeItem("profile_continue");
      setMsg({ ok: false, text: "Google sign-in failed. Please try again." });
    }
    else if (!r.redirected) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) await continueLogin(data.session.user.id);
      } catch { setMsg({ ok: false, text: "Your student details could not be checked. Please try again." }); }
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (signup) {
        sessionStorage.setItem("profile_continue", target);
        sessionStorage.setItem("post_login", target);
        const { data, error } = await supabase.auth.signUp({
          email: f.email,
          password: f.password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: f.name } },
        });
        if (error) throw error;
        if (data.user && data.user.identities?.length === 0) {
          sessionStorage.removeItem("profile_continue");
          sessionStorage.removeItem("post_login");
          setMsg({ ok: false, text: "An account with this email already exists. Please log in instead." });
        } else if (data.session) {
          setMsg({ ok: true, text: "Account created! Let's complete your student profile…" });
          await continueLogin(data.session.user.id);
        } else {
          setMsg({ ok: true, text: `We sent a verification link to ${f.email}. Open it to confirm your email — then you can finish your student profile. (Check spam too.)` });
        }
      } else if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(f.email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMsg({
          ok: true,
          text: "If an account exists for that email, a reset link is on its way.",
        });
      } else if (reset) {
        const { error } = await supabase.auth.updateUser({ password: f.password });
        if (error) throw error;
        navigate({ to: "/dashboard" });
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: f.email,
          password: f.password,
        });
        if (error) {
          if (/not confirmed/i.test(error.message)) {
            await supabase.auth.resend({ type: "signup", email: f.email, options: { emailRedirectTo: window.location.origin } });
            throw new Error("Your email isn't verified yet. We've sent a fresh verification link — open it, then log in.");
          }
          throw error;
        }
        if (data.user) await continueLogin(data.user.id);
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="site-container py-14">
        <div className="mx-auto max-w-md">
          <Brand />
          <h1 className="mt-9 text-3xl font-semibold">
            {signup
              ? "Your next chapter starts here."
              : forgot
                ? "Let’s get you back in."
                : reset
                  ? "Choose a new password."
                  : "Welcome back."}
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {signup
              ? "Learn, collaborate and build with your student community."
              : forgot
                ? "Enter your email and we'll send a reset link."
                : reset
                  ? "Enter a new password for your account."
                  : "A world of possibilities is waiting for you."}
          </p>
          {(signup || mode === "login") && (
            <>
              <Button type="button" variant="outline" className="mt-7 h-11 w-full" onClick={google}>
                Continue with Google
              </Button>
              <div className="my-5 text-center text-[11px] text-muted-foreground">or use email</div>
            </>
          )}
          <form className="mt-5 space-y-5" onSubmit={onSubmit}>
            {signup && (
              <div>
                <label htmlFor="full-name" className="form-label">
                  Full name
                </label>
                <input
                  id="full-name"
                  className="field"
                  required
                  autoComplete="name"
                  value={f.name}
                  onChange={(e) => setF({ ...f, name: e.target.value })}
                />
              </div>
            )}
            {!reset && (
              <div>
                <label htmlFor="email" className="form-label">
                  Email address
                </label>
                <input
                  id="email"
                  className="field"
                  type="email"
                  required
                  autoComplete="email"
                  value={f.email}
                  onChange={(e) => setF({ ...f, email: e.target.value })}
                />
              </div>
            )}
            {!forgot && (
              <div>
                <div className="flex justify-between">
                  <label htmlFor="password" className="form-label">
                    {reset ? "New password" : "Password"}
                  </label>
                  {mode === "login" && (
                    <Link className="text-link" to="/forgot-password">
                      Forgot password?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    className="field pr-16"
                    type={show ? "text" : "password"}
                    minLength={8}
                    required
                    autoComplete={signup || reset ? "new-password" : "current-password"}
                    value={f.password}
                    onChange={(e) => setF({ ...f, password: e.target.value })}
                    placeholder="At least 8 characters"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1.5 text-[10px]"
                    onClick={() => setShow(!show)}
                  >
                    {show ? "Hide" : "Show"}
                  </Button>
                </div>
              </div>
            )}
            {signup && (
              <label className="flex items-start gap-3 text-xs leading-6 text-muted-foreground">
                <input required type="checkbox" className="mt-1.5" />
                <span>
                  I agree to the{" "}
                  <Link to="/terms" className="text-primary">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="text-primary">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
            )}
            <Button type="submit" className="h-11 w-full" disabled={busy}>
              {busy
                ? "Please wait…"
                : signup
                  ? "Create account"
                  : forgot
                    ? "Send reset link"
                    : reset
                      ? "Update password"
                      : "Log in"}{" "}
              <ArrowRight />
            </Button>
            {msg && (
              <p
                role="alert"
                className={`rounded-md border p-4 text-xs leading-6 ${msg.ok ? "text-success" : "text-destructive"}`}
              >
                {msg.text}
              </p>
            )}
          </form>
          {!reset && (
            <p className="mt-6 text-center text-xs text-muted-foreground">
              {signup
                ? "Already have an account?"
                : forgot
                  ? "Remember your password?"
                  : "New to ACADEAR?"}{" "}
              <Link
                className="ml-1 font-medium text-primary"
                to={signup || forgot ? "/login" : "/signup"}
              >
                {signup || forgot ? "Log in" : "Sign up"}
              </Link>
            </p>
          )}
        </div>
      </div>
    </Shell>
  );
}
