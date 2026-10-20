import { describe, expect, it } from "vitest";
import { blankProfile, profileSchema, publicProfileColumns, continuationPath, profileCompletionPath } from "./student-profile";
const valid = { ...blankProfile, gender: "Male" as const, display_name: "Tanish Teli", country: "India", region: "Maharashtra", city: "Mumbai", college: "Student College", course: "B.Tech", branch: "Computer Science", study_year: "2nd year", skills: ["React"], interests: ["Web Development"], phone: "+91 98765 43210" };
describe("student profile rules", () => {
  it("opens home after first-time profile completion", () => { expect(profileCompletionPath()).toBe("/"); expect(continuationPath()).toBe("/"); });
  it("requires name, location, academics, skills and interests", () => {
    for (const field of ["gender", "display_name", "country", "region", "city", "college", "course", "branch", "study_year", "skills", "interests"] as const) {
      expect(profileSchema.safeParse({ ...valid, [field]: Array.isArray(valid[field]) ? [] : "" }).success).toBe(false);
    }
    expect(profileSchema.safeParse(valid).success).toBe(true);
  });
  it("keeps phone optional and rejects invalid contact values", () => {
    expect(profileSchema.safeParse({ ...valid, phone: "" }).success).toBe(true);
    expect(profileSchema.safeParse({ ...valid, phone: "not a phone" }).success).toBe(false);
  });
  it("never projects phone or email into public student reads", () => {
    expect(publicProfileColumns.split(",")).not.toContain("phone");
    expect(publicProfileColumns.split(",")).not.toContain("email");
  });
  it("preserves intended feature without accepting external destinations", () => {
    expect(continuationPath("/teams")).toBe("/teams");
    expect(continuationPath("//evil.test")).toBe("/");
    expect(continuationPath("/\\evil.test")).toBe("/");
  });
  it("keeps gender out of public student reads", () => {
    expect(publicProfileColumns.split(",")).not.toContain("gender");
    expect(profileSchema.safeParse({ ...valid, gender: "Robot" }).success).toBe(false);
  });
  it("blocks unsafe portfolio links", () => {
    expect(profileSchema.safeParse({ ...valid, portfolio_url: "javascript:alert(1)" }).success).toBe(false);
  });
});