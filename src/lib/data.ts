import { ExamType, Department, CourseType } from "./types";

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
  "B.Tech",
  "B.Sc",
  "BCA",
  "M.Tech",
  "M.Sc",
  "MCA",
  "MBA",
  "BA",
  "MA",
  "LLB",
];

// Semesters per course type
export const SEMESTERS_BY_COURSE: Record<CourseType, number> = {
  "B.Tech": 8,
  "B.Sc": 6,
  BCA: 6,
  "M.Tech": 4,
  "M.Sc": 4,
  MCA: 4,
  MBA: 4,
  BA: 6,
  MA: 4,
  LLB: 10,
};
