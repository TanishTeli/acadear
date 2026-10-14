import {
  BriefcaseBusiness,
  Building2,
  Code2,
  HelpCircle,
  Trophy,
  ClipboardCheck,
  MessagesSquare,
  BookOpen,
  Video,
  GraduationCap,
  Library,
  HeartHandshake,
  Award,
  Rocket,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

export type ExtraField = { key: string; label: string; placeholder?: string; required?: boolean };

export type Category = {
  slug: string;
  label: string;
  singular: string;
  description: string;
  hostLabel: string;
  icon: LucideIcon;
  tone: "purple" | "green" | "blue" | "amber";
  extra: ExtraField[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "internships",
    label: "Internships",
    singular: "Internship",
    description: "Gain real work experience while you study.",
    hostLabel: "Post an Internship",
    icon: BriefcaseBusiness,
    tone: "green",
    extra: [
      { key: "role", label: "Role title", required: true },
      { key: "duration", label: "Duration", placeholder: "e.g. 3 months" },
      { key: "stipend", label: "Stipend", placeholder: "Leave blank if unpaid or undecided" },
      { key: "openings", label: "Number of openings" },
    ],
  },
  {
    slug: "jobs",
    label: "Jobs",
    singular: "Job",
    description: "Full-time, part-time and campus roles.",
    hostLabel: "Post a Job",
    icon: Building2,
    tone: "blue",
    extra: [
      { key: "role", label: "Role title", required: true },
      { key: "employment_type", label: "Employment type", placeholder: "Full-time / Part-time" },
      { key: "salary", label: "Salary range", placeholder: "Optional" },
      { key: "experience", label: "Experience required" },
    ],
  },
  {
    slug: "hackathons",
    label: "Hackathons",
    singular: "Hackathon",
    description: "Build solutions with a team against the clock.",
    hostLabel: "Host a Hackathon",
    icon: Code2,
    tone: "purple",
    extra: [
      { key: "themes", label: "Themes / problem statements", required: true },
      { key: "rounds", label: "Rounds", placeholder: "e.g. Idea round, Prototype round, Finale" },
      {
        key: "submission",
        label: "Submission format",
        placeholder: "e.g. GitHub repo + demo video",
      },
    ],
  },
  {
    slug: "quizzes",
    label: "Quizzes",
    singular: "Quiz",
    description: "Test your knowledge and climb the leaderboard.",
    hostLabel: "Host a Quiz",
    icon: HelpCircle,
    tone: "amber",
    extra: [
      { key: "subject", label: "Subject", required: true },
      { key: "duration", label: "Duration (minutes)" },
      { key: "questions", label: "Number of questions" },
      { key: "difficulty", label: "Difficulty", placeholder: "Beginner / Intermediate / Advanced" },
    ],
  },
  {
    slug: "competitions",
    label: "Competitions",
    singular: "Competition",
    description: "Case studies, design, coding and more.",
    hostLabel: "Host a Competition",
    icon: Trophy,
    tone: "blue",
    extra: [
      { key: "format", label: "Competition format", required: true },
      { key: "rounds", label: "Rounds" },
      { key: "judging", label: "Judging criteria" },
    ],
  },
  {
    slug: "mock-tests",
    label: "Mock Tests",
    singular: "Mock Test",
    description: "Practise for exams and placement tests.",
    hostLabel: "Host a Mock Test",
    icon: ClipboardCheck,
    tone: "green",
    extra: [
      { key: "exam", label: "Exam / topic", required: true },
      { key: "duration", label: "Duration (minutes)" },
      { key: "questions", label: "Number of questions" },
    ],
  },
  {
    slug: "mock-interviews",
    label: "Mock Interviews",
    singular: "Mock Interview",
    description: "Rehearse interviews and get feedback.",
    hostLabel: "Offer Mock Interviews",
    icon: MessagesSquare,
    tone: "purple",
    extra: [
      {
        key: "interview_type",
        label: "Interview type",
        placeholder: "Technical / HR / Case",
        required: true,
      },
      { key: "slot_length", label: "Session length" },
      { key: "interviewer", label: "Interviewer background" },
    ],
  },
  {
    slug: "workshops",
    label: "Workshops",
    singular: "Workshop",
    description: "Hands-on learning sessions.",
    hostLabel: "Host a Workshop",
    icon: BookOpen,
    tone: "amber",
    extra: [
      { key: "speaker", label: "Speaker / instructor", required: true },
      { key: "agenda", label: "Agenda" },
      { key: "prerequisites", label: "Prerequisites" },
    ],
  },
  {
    slug: "webinars",
    label: "Webinars",
    singular: "Webinar",
    description: "Live talks from people in the field.",
    hostLabel: "Host a Webinar",
    icon: Video,
    tone: "blue",
    extra: [
      { key: "speaker", label: "Speaker", required: true },
      { key: "topic", label: "Talk topic" },
      { key: "platform", label: "Platform", placeholder: "e.g. Google Meet" },
    ],
  },
  {
    slug: "scholarships",
    label: "Scholarships",
    singular: "Scholarship",
    description: "Funding for your education and research.",
    hostLabel: "Post a Scholarship",
    icon: GraduationCap,
    tone: "green",
    extra: [
      { key: "amount", label: "Award amount", placeholder: "Only if confirmed" },
      { key: "selection", label: "Selection process", required: true },
      { key: "documents", label: "Documents required" },
    ],
  },
  {
    slug: "courses",
    label: "Courses",
    singular: "Course",
    description: "Structured learning to build new skills.",
    hostLabel: "Post a Course",
    icon: Library,
    tone: "purple",
    extra: [
      { key: "instructor", label: "Instructor", required: true },
      { key: "duration", label: "Course length" },
      { key: "fee", label: "Fee", placeholder: "Free or amount" },
    ],
  },
  {
    slug: "mentorships",
    label: "Mentorships",
    singular: "Mentorship",
    description: "Learn one-on-one from experienced people.",
    hostLabel: "Offer Mentorship",
    icon: HeartHandshake,
    tone: "amber",
    extra: [
      { key: "mentor", label: "Mentor background", required: true },
      { key: "areas", label: "Areas of guidance" },
      { key: "commitment", label: "Time commitment" },
    ],
  },
  {
    slug: "fellowships",
    label: "Fellowships",
    singular: "Fellowship",
    description: "Programmes for ambitious students.",
    hostLabel: "Post a Fellowship",
    icon: Award,
    tone: "blue",
    extra: [
      { key: "duration", label: "Programme duration", required: true },
      { key: "benefits", label: "Benefits", placeholder: "Only if confirmed" },
      { key: "selection", label: "Selection process" },
    ],
  },
  {
    slug: "startup-challenges",
    label: "Startup Challenges",
    singular: "Startup Challenge",
    description: "Pitch and grow your startup idea.",
    hostLabel: "Post a Startup Challenge",
    icon: Rocket,
    tone: "purple",
    extra: [
      { key: "stage", label: "Eligible startup stage", required: true },
      { key: "pitch_format", label: "Pitch format" },
      { key: "support", label: "Support offered", placeholder: "Only if confirmed" },
    ],
  },
  {
    slug: "innovation-challenges",
    label: "Innovation Challenges",
    singular: "Innovation Challenge",
    description: "Solve real problems with new ideas.",
    hostLabel: "Host an Innovation Challenge",
    icon: Lightbulb,
    tone: "green",
    extra: [
      { key: "problem", label: "Problem statement", required: true },
      { key: "submission", label: "Submission format" },
      { key: "judging", label: "Judging criteria" },
    ],
  },
];

export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
