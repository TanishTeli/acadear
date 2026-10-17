import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StartupAction } from "./startup-action";

const auth = vi.hoisted(() => ({ user: null as null | { id: string }, loading: false }));
vi.mock("@/lib/auth", () => ({ useAuth: () => auth }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, search, children, ...props }: {
    to: string; search?: { redirect: string }; children: React.ReactNode;
  }) => <a {...props} href={search ? `${to}?redirect=${encodeURIComponent(search.redirect)}` : to}>{children}</a>,
}));
afterEach(() => { cleanup(); auth.user = null; auth.loading = false; });

describe("Startup session actions", () => {
  it.each(["collaborate", "share"] as const)("does not send signed-in learners to login for %s", (intent) => {
    auth.user = { id: "learner" };
    render(<StartupAction intent={intent} returnTo="/startups/campusloop" />);
    expect(document.querySelector('a[href^="/login"]')).toBeNull();
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("returns signed-out learners to the same startup after login", () => {
    render(<StartupAction intent="collaborate" returnTo="/startups/campusloop" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/login?redirect=%2Fstartups%2Fcampusloop");
  });

  it("prevents login navigation while the session is loading", () => {
    auth.loading = true;
    render(<StartupAction intent="collaborate" returnTo="/startups/campusloop" />);
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.queryByRole("link")).toBeNull();
  });
});