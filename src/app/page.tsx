"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { EXAM_TYPE_OPTIONS, DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS, FORMAT_OPTIONS, SEMESTERS_BY_COURSE } from "@/lib/data";
import { getAllPapers } from "@/lib/db";
import { FilterState, Paper, CourseType } from "@/lib/types";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import FilterDrawer from "@/components/FilterDrawer";
import ResultsBar from "@/components/ResultsBar";
import PaperCard from "@/components/PaperCard";
import Sidebar from "@/components/Sidebar";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import Footer from "@/components/Footer";

const PER_PAGE = 9;

export default function Home() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    examType: "",
    department: "",
    courseType: "",
    yearMin: 2018,
    yearMax: 2024,
    semesters: [],
    formats: [],
    sortBy: "Newest",
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [darkMode, setDarkMode] = useState(false);

  const [papersList, setPapersList] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllPapers()
      .then((data) => {
        setPapersList(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  // ── Filtering ──
  const filtered = useMemo(() => {
    let papers = [...papersList];

    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      papers = papers.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subject.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          p.courseCode.toLowerCase().includes(q) ||
          p.topics.some((t) => t.toLowerCase().includes(q)) ||
          String(p.year).includes(q)
      );
    }

    // Exam type
    if (filters.examType) {
      papers = papers.filter((p) => p.examType === filters.examType);
    }

    // Department
    if (filters.department) {
      papers = papers.filter((p) => p.department === filters.department);
    }

    // Course type
    if (filters.courseType) {
      papers = papers.filter((p) => p.courseType === filters.courseType);
    }

    // Year range
    papers = papers.filter((p) => p.year >= filters.yearMin && p.year <= filters.yearMax);

    // Semesters
    if (filters.semesters.length > 0) {
      papers = papers.filter((p) => filters.semesters.includes(p.semester));
    }

    // Formats
    if (filters.formats.length > 0) {
      papers = papers.filter((p) => filters.formats.includes(p.fileFormat));
    }

    // Sort
    switch (filters.sortBy) {
      case "Newest":
        papers.sort((a, b) => b.year - a.year || new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime());
        break;
      case "Most Downloaded":
        papers.sort((a, b) => b.downloads - a.downloads);
        break;
      case "A-Z":
        papers.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return papers;
  }, [filters]);

  // Reset page when filters change
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const pageItems = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: "",
      examType: "",
      department: "",
      courseType: "",
      yearMin: 2018,
      yearMax: 2024,
      semesters: [],
      formats: [],
      sortBy: "Newest",
    });
    setCurrentPage(1);
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }, []);

  // Available semesters based on selected course
  const maxSemesters = filters.courseType
    ? SEMESTERS_BY_COURSE[filters.courseType as CourseType] || 8
    : 8;

  // Active filter tags
  const activeTags: { label: string; onRemove: () => void }[] = [];
  if (filters.examType)
    activeTags.push({ label: filters.examType, onRemove: () => updateFilter("examType", "") });
  if (filters.department)
    activeTags.push({ label: filters.department, onRemove: () => updateFilter("department", "") });
  if (filters.courseType)
    activeTags.push({ label: filters.courseType, onRemove: () => updateFilter("courseType", "") });
  if (filters.yearMin > 2018 || filters.yearMax < 2024)
    activeTags.push({
      label: `${filters.yearMin}–${filters.yearMax}`,
      onRemove: () => { updateFilter("yearMin", 2018); updateFilter("yearMax", 2024); },
    });
  if (filters.semesters.length)
    activeTags.push({
      label: `Sem ${filters.semesters.join(", ")}`,
      onRemove: () => updateFilter("semesters", []),
    });
  if (filters.formats.length)
    filters.formats.forEach((f) =>
      activeTags.push({
        label: f,
        onRemove: () => updateFilter("formats", filters.formats.filter((x) => x !== f)),
      })
    );
  if (filters.search)
    activeTags.push({ label: `"${filters.search}"`, onRemove: () => updateFilter("search", "") });

  return (
    <>
      <Navbar
        search={filters.search}
        onSearchChange={(v) => updateFilter("search", v)}
        darkMode={darkMode}
        onToggleDark={toggleDarkMode}
      />

      <FilterBar
        activeExam={filters.examType}
        onExamChange={(v) => updateFilter("examType", v === filters.examType ? "" : v)}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((p) => !p)}
      />

      <FilterDrawer
        open={drawerOpen}
        filters={filters}
        maxSemesters={maxSemesters}
        onUpdateFilter={updateFilter}
        onApply={() => setDrawerOpen(false)}
        onReset={resetFilters}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-[104px] pb-8 min-h-screen">
        {!isLoading && (
          <ResultsBar
            count={filtered.length}
            view={view}
            onViewChange={setView}
            activeTags={activeTags}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 mt-6">
          <main>
            {isLoading ? (
              <div className="flex justify-center items-center h-64 animate-fade-in">
                <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
              </div>
            ) : filtered.length > 0 ? (
              <div
                className={
                  view === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                    : "flex flex-col gap-4"
                }
              >
                {pageItems.map((paper, i) => (
                  <PaperCard
                    key={paper.id}
                    paper={paper}
                    bookmarked={bookmarks.has(paper.id)}
                    onToggleBookmark={() => toggleBookmark(paper.id)}
                    listView={view === "list"}
                    index={i}
                  />
                ))}
              </div>
            ) : (
              <EmptyState onReset={resetFilters} />
            )}

            {filtered.length > PER_PAGE && (
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </main>

          <Sidebar papers={papersList} onSearch={(q) => updateFilter("search", q)} />
        </div>
      </div>

      <Footer />
    </>
  );
}
