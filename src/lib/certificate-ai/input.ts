import { z } from "zod";

export const certificateWriterInput = z.object({
  learnerName: z.string().trim().min(1, "Enter the learner’s name.").max(100),
  courseTitle: z.string().trim().min(1, "Enter a course title.").max(200),
  courseDetails: z.string().trim().min(1, "Enter course details.").max(3000),
  achievements: z.string().trim().min(1, "Enter the learner’s achievements.").max(3000),
});
export type CertificateWriterInput = z.infer<typeof certificateWriterInput>;