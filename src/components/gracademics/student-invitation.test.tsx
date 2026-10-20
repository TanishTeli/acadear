import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StudentInvitation } from "./student-invitation";

const mocks = vi.hoisted(() => ({ user: { id: "leader" }, send: vi.fn(), set: vi.fn(), invalidate: vi.fn() }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate: mocks.invalidate }), Link: ({ to, children }: { to: string; children: React.ReactNode }) => <a href={to}>{children}</a> }));
vi.mock("@/lib/team-invitations.functions", () => ({ getInvitationTeams: async () => [{ id: "team-1", name: "Campus team", member_count: 1, max_members: 4 }], sendTeamInvitation: mocks.send, setCollaboration: mocks.set }));
const mount = (id: string, available: boolean) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><StudentInvitation studentId={id} available={available} /></QueryClientProvider>);
afterEach(() => { cleanup(); vi.clearAllMocks(); mocks.user = { id: "leader" }; });
describe("student invitation consent", () => {
  it("does not offer invitations when collaboration is off", () => { mount("student", false); expect(screen.queryByRole("button", { name: "Invite to my team" })).toBeNull(); });
  it("sends an invitation to the selected team without opening login", async () => {
    mocks.send.mockResolvedValue({ ok: true }); mount("student", true);
    fireEvent.click(screen.getByRole("button", { name: "Invite to my team" }));
    await screen.findByRole("option", { name: "Campus team (1/4)" });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "team-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invitation" }));
    await waitFor(() => expect(mocks.send).toHaveBeenCalledWith({ data: { teamId: "team-1", studentId: "student" } }));
    expect(screen.queryByRole("link", { name: /login/i })).toBeNull();
  });
  it("saves the owner's collaboration switch as off", async () => {
    mocks.set.mockResolvedValue({ available: false }); mount("leader", true);
    fireEvent.click(screen.getByRole("switch", { name: "Open to collaborate" }));
    await waitFor(() => expect(mocks.set).toHaveBeenCalledWith({ data: { available: false } }));
  });
});