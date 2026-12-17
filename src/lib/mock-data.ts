import rawMockPapers from "./mock-papers.json";
import { AdminPaper } from "./types";

export const USE_MOCK_DATA =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

export const MOCK_STORAGE_KEYS = {
  papers: "ggv_mock_papers_v1",
  contributors: "ggv_mock_contributors_v1",
  requests: "ggv_mock_requests_v1",
  admins: "ggv_mock_admins_v1",
  adminSignedIn: "ggv_mock_admin_signed_in",
} as const;

export interface MockContributor {
  id: string;
  name: string;
  department?: string;
  course?: string;
  addedDate: string;
}

export interface MockPaperRequest {
  id: string;
  subjectName: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
  status: string;
  createdAtMs: number;
}

export interface MockAdminUser {
  email: string;
  addedAt?: string;
  addedBy?: string;
}

export const SEED_PAPERS: AdminPaper[] = rawMockPapers as AdminPaper[];

export const SEED_CONTRIBUTORS: MockContributor[] = [
  {
    id: "contrib-1",
    name: "Sushil Patel",
    department: "Computer Science",
    course: "BCA",
    addedDate: "2026-04-10T10:00:00.000Z",
  },
  {
    id: "contrib-2",
    name: "Ananya Verma",
    department: "Computer Science",
    course: "BCA",
    addedDate: "2026-04-12T14:30:00.000Z",
  },
  {
    id: "contrib-3",
    name: "Rohan Sharma",
    department: "Mathematics",
    course: "B.Sc",
    addedDate: "2026-04-15T09:15:00.000Z",
  },
  {
    id: "contrib-4",
    name: "Priya Tiwari",
    department: "English",
    course: "BA",
    addedDate: "2026-04-18T11:45:00.000Z",
  },
  {
    id: "contrib-5",
    name: "Aditya Mishra",
    department: "Computer Science",
    course: "B.Tech",
    addedDate: "2026-04-20T16:20:00.000Z",
  },
];

export const SEED_REQUESTS: MockPaperRequest[] = [
  {
    id: "req-1",
    subjectName: "Operating Systems",
    course: "B.Tech",
    semester: "4",
    year: "2024",
    examType: "End Semester",
    status: "pending",
    createdAtMs: Date.parse("2026-04-22T09:30:00.000Z"),
  },
  {
    id: "req-2",
    subjectName: "Database Management System",
    course: "MCA",
    semester: "2",
    year: "2023",
    examType: "End Semester",
    status: "pending",
    createdAtMs: Date.parse("2026-04-21T15:10:00.000Z"),
  },
  {
    id: "req-3",
    subjectName: "Discrete Mathematics",
    course: "BCA",
    semester: "1",
    year: "2024",
    examType: "Class Test",
    status: "completed",
    createdAtMs: Date.parse("2026-04-19T11:00:00.000Z"),
  },
];

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Read a mock collection from localStorage, seeding defaults on first browser access. */
export function readMockStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return cloneData(fallback);
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const initial = cloneData(fallback);
      window.localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    return cloneData(fallback);
  }
}

/** Persist a mock collection to localStorage when running in the browser. */
export function writeMockStore<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in mock mode
  }
}

export function isMockAdminSignedIn(): boolean {
  if (!USE_MOCK_DATA || typeof window === "undefined") return false;
  return window.sessionStorage.getItem(MOCK_STORAGE_KEYS.adminSignedIn) === "true";
}

export function setMockAdminSignedIn(signedIn: boolean): void {
  if (!USE_MOCK_DATA || typeof window === "undefined") return;
  if (signedIn) {
    window.sessionStorage.setItem(MOCK_STORAGE_KEYS.adminSignedIn, "true");
  } else {
    window.sessionStorage.removeItem(MOCK_STORAGE_KEYS.adminSignedIn);
  }
}
