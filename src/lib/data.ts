import { Paper, ExamType, Department, CourseType } from "./types";

// ── Mock Paper Data for Guru Ghasidas Vishwavidyalaya ──
export const PAPERS: Paper[] = [];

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

// Exam type badge colors
export const EXAM_TYPE_COLORS: Record<ExamType, { bg: string; text: string }> = {
  "End Semester": { bg: "bg-primary-50 dark:bg-primary-900/20", text: "text-primary-700 dark:text-primary-300" },
  "Class Test":   { bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-700 dark:text-amber-300" },
};

// Department badge colors
export const DEPT_COLORS: Record<string, { bg: string; text: string }> = {
  "Computer Science":      { bg: "bg-indigo-50 dark:bg-indigo-900/20",   text: "text-indigo-700 dark:text-indigo-300" },
  "Mathematics":           { bg: "bg-blue-50 dark:bg-blue-900/20",      text: "text-blue-700 dark:text-blue-300" },
  "Physics":               { bg: "bg-cyan-50 dark:bg-cyan-900/20",      text: "text-cyan-700 dark:text-cyan-300" },
  "Chemistry":             { bg: "bg-emerald-50 dark:bg-emerald-900/20", text: "text-emerald-700 dark:text-emerald-300" },
  "Electronics":           { bg: "bg-orange-50 dark:bg-orange-900/20",  text: "text-orange-700 dark:text-orange-300" },
  "Mechanical Engineering": { bg: "bg-rose-50 dark:bg-rose-900/20",     text: "text-rose-700 dark:text-rose-300" },
  "Civil Engineering":     { bg: "bg-teal-50 dark:bg-teal-900/20",     text: "text-teal-700 dark:text-teal-300" },
  "Biotechnology":         { bg: "bg-lime-50 dark:bg-lime-900/20",     text: "text-lime-700 dark:text-lime-300" },
  "Commerce":              { bg: "bg-violet-50 dark:bg-violet-900/20", text: "text-violet-700 dark:text-violet-300" },
  "English":               { bg: "bg-pink-50 dark:bg-pink-900/20",     text: "text-pink-700 dark:text-pink-300" },
  "Hindi":                 { bg: "bg-fuchsia-50 dark:bg-fuchsia-900/20", text: "text-fuchsia-700 dark:text-fuchsia-300" },
  "Education":             { bg: "bg-sky-50 dark:bg-sky-900/20",       text: "text-sky-700 dark:text-sky-300" },
  "Law":                   { bg: "bg-amber-50 dark:bg-amber-900/20",   text: "text-amber-700 dark:text-amber-300" },
};
