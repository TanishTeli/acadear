import { describe, it, expect } from "vitest";
import { certificateWriterInput } from "./input";

const valid = { learnerName: "Aarav Sharma", courseTitle: "Web Development", courseDetails: "HTML, CSS and accessible design", achievements: "Built an accessible portfolio" };
describe("Certificate writer inputs", () => {
  it.each(["learnerName", "courseTitle", "courseDetails", "achievements"] as const)("rejects missing %s", (field) => {
    expect(certificateWriterInput.safeParse({ ...valid, [field]: "   " }).success).toBe(false);
  });
  it("accepts course details and learner achievements", () => {
    expect(certificateWriterInput.parse(valid)).toEqual(valid);
  });
});