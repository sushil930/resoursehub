"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { AdminPaper } from "./types";
import {
  getAllPapers,
  addPaperDoc,
  updatePaperDoc,
  deletePaperDoc,
  bulkArchiveDocs,
  bulkDeleteDocs,
} from "./db";

interface AdminContextValue {
  papers: AdminPaper[];
  loading: boolean;
  addPaper: (paper: Omit<AdminPaper, "id">) => Promise<void>;
  updatePaper: (id: string, updates: Partial<AdminPaper>) => Promise<void>;
  archivePaper: (id: string) => Promise<void>;
  restorePaper: (id: string) => Promise<void>;
  deletePaper: (id: string) => Promise<void>;
  bulkArchive: (ids: string[]) => Promise<void>;
  bulkDelete: (ids: string[]) => Promise<void>;
  refresh: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminPapersProvider({ children }: { children: ReactNode }) {
  const [papers, setPapers] = useState<AdminPaper[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPapers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPapers();
      setPapers(data);
    } catch (error) {
      console.error("Failed to fetch papers:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getAllPapers();
        if (active) setPapers(data);
      } catch (error) {
        console.error("Failed to fetch papers:", error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addPaper = useCallback(
    async (paper: Omit<AdminPaper, "id">) => {
      try {
        const newId = await addPaperDoc(paper);
        setPapers((prev) =>
          [{ ...paper, id: newId }, ...prev].sort(
            (a, b) =>
              new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
          )
        );
      } catch (error) {
        console.error("Error adding paper", error);
        throw error;
      }
    },
    []
  );

  const updatePaper = useCallback(
    async (id: string, updates: Partial<AdminPaper>) => {
      try {
        await updatePaperDoc(id, updates);
        setPapers((prev) =>
          prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
        );
      } catch (error) {
        console.error("Error updating paper", error);
        throw error;
      }
    },
    []
  );

  const archivePaper = useCallback(
    async (id: string) => updatePaper(id, { status: "archived" }),
    [updatePaper]
  );

  const restorePaper = useCallback(
    async (id: string) => updatePaper(id, { status: "active" }),
    [updatePaper]
  );

  const deletePaper = useCallback(
    async (id: string) => {
      try {
        await deletePaperDoc(id);
        setPapers((prev) => prev.filter((p) => p.id !== id));
      } catch (error) {
        console.error("Error deleting paper", error);
        throw error;
      }
    },
    []
  );

  const bulkArchive = useCallback(
    async (ids: string[]) => {
      try {
        await bulkArchiveDocs(ids);
        setPapers((prev) =>
          prev.map((p) => (ids.includes(p.id) ? { ...p, status: "archived" } : p))
        );
      } catch (error) {
        console.error("Error bulk archiving", error);
        throw error;
      }
    },
    []
  );

  const bulkDelete = useCallback(
    async (ids: string[]) => {
      try {
        await bulkDeleteDocs(ids);
        setPapers((prev) => prev.filter((p) => !ids.includes(p.id)));
      } catch (error) {
        console.error("Error bulk deleting", error);
        throw error;
      }
    },
    []
  );

  return (
    <AdminContext.Provider
      value={{
        papers,
        loading,
        addPaper,
        updatePaper,
        archivePaper,
        restorePaper,
        deletePaper,
        bulkArchive,
        bulkDelete,
        refresh: fetchPapers,
      }}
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
