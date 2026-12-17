import { Paper, ExamType, Department, CourseType } from "./types";
import { SEED_PAPERS, USE_MOCK_DATA } from "./mock-data";

// ── Mock Paper Data for Guru Ghasidas Vishwavidyalaya ──
export const PAPERS: Paper[] = USE_MOCK_DATA ? SEED_PAPERS : [];

// ── Filter Options ──
export const EXAM_TYPE_OPTIONS: ExamType[] = ["End Semester", "Class Test"];

export const DEPARTMENT_OPTIONS: Department[] = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Biotechnology",
  "Commerce",
  "English",
  "Hindi",
  "Education",
  "Law",
];

export const COURSE_TYPE_OPTIONS: CourseType[] = [
  "B.Tech", "B.Sc", "BCA", "M.Tech", "M.Sc", "MCA", "MBA", "BA", "MA", "LLB",
];

// Semesters per course type
export const SEMESTERS_BY_COURSE: Record<CourseType, number> = {
  "B.Tech": 8,
  "B.Sc": 6,
  "BCA": 6,
  "M.Tech": 4,
  "M.Sc": 4,
  "MCA": 4,
  "MBA": 4,
  "BA": 6,
  "MA": 4,
  "LLB": 10,
};

// Exam type badge colors — monochrome per Cal.com design system
export const EXAM_TYPE_COLORS: Record<ExamType, { bg: string; text: string }> = {
  "End Semester": { bg: "bg-[#242424] dark:bg-white/10", text: "text-white dark:text-white" },
  "Class Test":   { bg: "bg-[#f5f5f5] dark:bg-white/10", text: "text-[#525252] dark:text-[#a3a3a3]" },
};

// Department badge colors — subtle grayscale with minimal hue hints
export const DEPT_COLORS: Record<string, { bg: string; text: string }> = {
  "Computer Science":       { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#242424] dark:text-[#e5e5e5]" },
  "Mathematics":            { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Physics":                { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Chemistry":              { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Electronics":            { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Mechanical Engineering": { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Civil Engineering":      { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Biotechnology":          { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Commerce":               { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "English":                { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Hindi":                  { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Education":              { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
  "Law":                    { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" },
};
