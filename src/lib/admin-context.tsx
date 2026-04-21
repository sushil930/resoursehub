"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { Paper } from "./types";
import { PAPERS } from "./data";

// Extended paper with admin-only fields
export interface AdminPaper extends Paper {
  status: "active" | "archived";
  uploadedBy: string;
}

// Seed initial data with defaults
function seedAdminPapers(): AdminPaper[] {
  return PAPERS.map((p) => ({
    ...p,
    status: "active",
    uploadedBy: "admin",
  }));
}

const STORAGE_KEY = "ggv_admin_papers";

interface AdminContextValue {
  papers: AdminPaper[];
  addPaper: (paper: Omit<AdminPaper, "id">) => void;
  updatePaper: (id: string, updates: Partial<AdminPaper>) => void;
  archivePaper: (id: string) => void;
  restorePaper: (id: string) => void;
  deletePaper: (id: string) => void;
  bulkArchive: (ids: string[]) => void;
  bulkDelete: (ids: string[]) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminPapersProvider({ children }: { children: ReactNode }) {
  const [papers, setPapers] = useState<AdminPaper[]>([]);

  // Load from localStorage or seed from mock data
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPapers(JSON.parse(stored));
      } else {
        const seeded = seedAdminPapers();
        setPapers(seeded);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      }
    } catch {
      setPapers(seedAdminPapers());
    }
  }, []);

  // Persist on every change
  const persist = useCallback((next: AdminPaper[]) => {
    setPapers(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addPaper = useCallback(
    (paper: Omit<AdminPaper, "id">) => {
      const newId = Date.now().toString();
      persist([...papers, { ...paper, id: newId }]);
    },
    [papers, persist]
  );

  const updatePaper = useCallback(
    (id: string, updates: Partial<AdminPaper>) => {
      persist(papers.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    },
    [papers, persist]
  );

  const archivePaper = useCallback(
    (id: string) => updatePaper(id, { status: "archived" }),
    [updatePaper]
  );

  const restorePaper = useCallback(
    (id: string) => updatePaper(id, { status: "active" }),
    [updatePaper]
  );

  const deletePaper = useCallback(
    (id: string) => persist(papers.filter((p) => p.id !== id)),
    [papers, persist]
  );

  const bulkArchive = useCallback(
    (ids: string[]) =>
      persist(papers.map((p) => (ids.includes(p.id) ? { ...p, status: "archived" } : p))),
    [papers, persist]
  );

  const bulkDelete = useCallback(
    (ids: string[]) => persist(papers.filter((p) => !ids.includes(p.id))),
    [papers, persist]
  );

  return (
    <AdminContext.Provider
      value={{ papers, addPaper, updatePaper, archivePaper, restorePaper, deletePaper, bulkArchive, bulkDelete }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdminPapers() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdminPapers must be used within AdminPapersProvider");
  return ctx;
}
