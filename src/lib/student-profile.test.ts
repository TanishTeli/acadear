import { describe, expect, it } from "vitest";
import { blankProfile, profileSchema, publicProfileColumns, continuationPath } from "./student-profile";
const valid = { ...blankProfile, display_name: "Tanish Teli", country: "India", college: "Student College", skills: ["React"], interests: ["Web Development"], phone: "+91 98765 43210" };
describe("student profile rules", () => {
  it("requires name, country, college, skills and interests", () => {
    for (const field of ["display_name", "country", "college", "skills", "interests"] as const) {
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
    expect(continuationPath("//evil.test")).toBe("/dashboard");
    expect(continuationPath("/\\evil.test")).toBe("/dashboard");
  });
  it("blocks unsafe portfolio links", () => {
    expect(profileSchema.safeParse({ ...valid, portfolio_url: "javascript:alert(1)" }).success).toBe(false);
  });
});