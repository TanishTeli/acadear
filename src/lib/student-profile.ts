import { z } from "zod";

const short = (max: number) => z.string().trim().max(max);
export const INTERESTS = ["AI & Machine Learning", "Web Development", "App Development", "Cloud Computing", "Cybersecurity", "Data Science", "UI/UX Design", "Startups", "Public Speaking", "Content Creation", "Photography", "Game Development", "Hackathons", "Internships", "Workshops", "Networking"];
export const SKILLS = ["Python", "JavaScript", "React", "HTML & CSS", "Java", "C++", "SQL", "Figma", "Flutter", "Communication", "Leadership", "Writing", "Video Editing", "Research"];
export const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say"] as const;
export const profileSchema = z.object({
  gender: z.enum(GENDERS, { message: "Choose your gender." }),
  display_name: short(100).min(2, "Enter your full name."),
  country: short(80).min(2, "Choose your country."),
  region: short(100).min(2, "Choose your state / region."),
  city: short(100).min(2, "Choose your district / city."),
  college: short(200).min(2, "Enter your college or university."),
  course: short(120).min(2, "Enter your course or degree."),
  branch: short(120).min(2, "Enter your branch or stream."),
  study_year: short(40).min(2, "Select your current year."),
  bio: short(800),
  phone: short(25).refine(v => !v || /^\+?[0-9 ()-]{7,25}$/.test(v), "Enter a valid phone number, including country code."),
  skills: z.array(short(60).min(1)).min(1, "Add at least one skill.").max(20),
  interests: z.array(short(60).min(1)).min(1, "Choose at least one interest.").max(20),
  portfolio_url: short(300).refine(v => !v || /^https:\/\//i.test(v) && URL.canParse(v), "Use a complete https:// link."),
  available: z.boolean(), is_public: z.boolean(),
});
export type StudentProfileInput = z.infer<typeof profileSchema>;
export const blankProfile = { gender: "" as unknown as StudentProfileInput["gender"], display_name: "", country: "", city: "", region: "", college: "", course: "", branch: "", study_year: "", bio: "", phone: "", skills: [], interests: [], portfolio_url: "", available: true, is_public: true } satisfies StudentProfileInput;
export const publicProfileColumns = "id,display_name,college,country,city,region,course,branch,study_year,bio,skills,interests,portfolio_url,available" as const;
export const continuationPath = (value?: string | null) => value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !/^\/(login|signup|forgot-password|reset-password|profile-setup|my-profile)/.test(value) ? value : "/";
export const profileCompletionPath = () => "/" as const;
