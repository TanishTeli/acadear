import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ read: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: mocks.read }) }) }) } }));
import { resolveStudentLogin, studentLoginDestination } from "./login-destination";

describe("student login destination", () => {
  beforeEach(() => { sessionStorage.clear(); mocks.read.mockReset(); });
  it("opens Home for a returning student with saved details", () => {
    expect(studentLoginDestination(true)).toBe("/");
  });
  it("opens details for a first-time student who has not completed them", () => {
    expect(studentLoginDestination(false)).toBe("/profile-setup");
  });
  it("ignores old signup markers when the saved profile is complete", async () => {
    sessionStorage.setItem("profile_continue", "/");
    sessionStorage.setItem("post_login", "/");
    mocks.read.mockResolvedValue({ data: { profile_completed: true }, error: null });
    expect(await resolveStudentLogin("returning-user")).toBe("/");
    expect(sessionStorage.getItem("profile_continue")).toBeNull();
    expect(sessionStorage.getItem("post_login")).toBeNull();
  });
  it("checks the signed-in account rather than a previous account's signup marker", async () => {
    mocks.read.mockResolvedValue({ data: null, error: null });
    expect(await resolveStudentLogin("new-user")).toBe("/profile-setup");
  });
  it("preserves a returning student's explicit feature destination", () => {
    expect(studentLoginDestination(true, "/teams")).toBe("/teams");
  });
  it("does not mistake a failed profile read for a new student", async () => {
    mocks.read.mockResolvedValue({ data: null, error: { message: "Offline" } });
    await expect(resolveStudentLogin("returning-user")).rejects.toThrow("could not be checked");
  });
});