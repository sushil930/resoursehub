// ── Type Definitions for GGV PYQ Hub ──

export type ExamType = "End Semester" | "Class Test";

export type Department =
  | "Computer Science"
  | "Mathematics"
  | "Physics"
  | "Chemistry"
  | "Electronics"
  | "Mechanical Engineering"
  | "Civil Engineering"
  | "Biotechnology"
  | "Commerce"
  | "English"
  | "Hindi"
  | "Education"
  | "Law";

export type CourseType = "B.Tech" | "B.Sc" | "BCA" | "M.Tech" | "M.Sc" | "MCA" | "MBA" | "BA" | "MA" | "LLB";

export type FileFormat = "PDF" | "DOCX";

export interface Paper {
  id: string;
  title: string;
  subject: string;
  department: Department;
  examType: ExamType;
  year: number | null;
  semester: number;
  courseType: CourseType;
  topics: string[];
  fileSize: string;
  downloads: number;
  fileFormat: FileFormat;
  courseCode: string;
  addedDate: string; // ISO date
  content?: string; // Markdown content
}

export interface AdminPaper extends Paper {
  status: "active" | "archived";
  uploadedBy: string;
}

export interface FilterState {
  search: string;
  examType: ExamType | "";
  department: Department | "";
  courseType: CourseType | "";
  yearMin: number;
  yearMax: number;
  semesters: number[];
  sortBy: "Newest" | "Most Downloaded" | "Relevance" | "A-Z";
}
