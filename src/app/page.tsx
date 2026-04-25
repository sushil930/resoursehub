"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { SEMESTERS_BY_COURSE } from "@/lib/data";
import { getAllPapers } from "@/lib/db";
import { FilterState, Paper, CourseType } from "@/lib/types";
import { useBookmarks } from "@/lib/useBookmarks";
import Navbar from "@/components/Navbar";
import FilterBar from "@/components/FilterBar";
import FilterDrawer from "@/components/FilterDrawer";
import ResultsBar from "@/components/ResultsBar";
import PaperCard from "@/components/PaperCard";
import Sidebar from "@/components/Sidebar";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import Footer from "@/components/Footer";
import { ResultsBarSkeleton, PaperGridSkeleton, SidebarSkeleton } from "@/components/LoadingSkeletons";

const PER_PAGE = 9;
const DEFAULT_YEAR_MIN = 2010;
const DEFAULT_YEAR_MAX = new Date().getFullYear();

function hasKnownYear(year: Paper["year"]): year is number {
  return typeof year === "number" && Number.isFinite(year);
}

export default function Home() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    examType: "",
    department: "",
    courseType: "",
    yearMin: DEFAULT_YEAR_MIN,
    yearMax: DEFAULT_YEAR_MAX,
    semesters: [],
    sortBy: "Newest",
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const { bookmarks, toggleBookmark } = useBookmarks();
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

  const yearMaxLimit = useMemo(
    () => papersList.reduce((max, paper) => (hasKnownYear(paper.year) ? Math.max(max, paper.year) : max), DEFAULT_YEAR_MAX),
    [papersList]
  );

  const filtered = useMemo(() => {
    let papers = [...papersList];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      papers = papers.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subject.toLowerCase().includes(q) ||
          p.department.toLowerCase().includes(q) ||
          (p.courseCode || "").toLowerCase().includes(q) ||
          (p.courseType || "").toLowerCase().includes(q) ||
          p.topics.some((t) => t.toLowerCase().includes(q)) ||
          (hasKnownYear(p.year) ? String(p.year).includes(q) : "year not set".includes(q))
      );
    }

    if (filters.examType) {
      papers = papers.filter((p) => p.examType === filters.examType);
    }

    if (filters.department) {
      papers = papers.filter((p) => p.department === filters.department);
    }

    if (filters.courseType) {
      papers = papers.filter((p) => p.courseType === filters.courseType);
    }

    const yearFilterActive = filters.yearMin > DEFAULT_YEAR_MIN || filters.yearMax < yearMaxLimit;
    papers = papers.filter((p) => {
      if (!hasKnownYear(p.year)) return !yearFilterActive;
      return p.year >= filters.yearMin && p.year <= filters.yearMax;
    });

    if (filters.semesters.length > 0) {
      papers = papers.filter((p) => filters.semesters.includes(p.semester));
    }

    switch (filters.sortBy) {
      case "Newest":
        papers.sort((a, b) => {
          const yearA = hasKnownYear(a.year) ? a.year : Number.NEGATIVE_INFINITY;
          const yearB = hasKnownYear(b.year) ? b.year : Number.NEGATIVE_INFINITY;
          return yearB - yearA || new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
        });
        break;
      case "Most Downloaded":
        papers.sort((a, b) => b.downloads - a.downloads);
        break;
      case "A-Z":
        papers.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return papers;
  }, [filters, papersList]);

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
      yearMin: DEFAULT_YEAR_MIN,
      yearMax: yearMaxLimit,
      semesters: [],
      sortBy: "Newest",
    });
    setCurrentPage(1);
  }, [yearMaxLimit]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  }, []);

  const maxSemesters = filters.courseType
    ? SEMESTERS_BY_COURSE[filters.courseType as CourseType] || 8
    : 8;

  const activeTags: { label: string; onRemove: () => void }[] = [];
  if (filters.examType) {
    activeTags.push({ label: filters.examType, onRemove: () => updateFilter("examType", "") });
  }
  if (filters.department) {
    activeTags.push({ label: filters.department, onRemove: () => updateFilter("department", "") });
  }
  if (filters.courseType) {
    activeTags.push({ label: filters.courseType, onRemove: () => updateFilter("courseType", "") });
  }
  if (filters.yearMin > DEFAULT_YEAR_MIN || filters.yearMax < yearMaxLimit) {
    activeTags.push({
      label: `${filters.yearMin}-${filters.yearMax}`,
      onRemove: () => {
        updateFilter("yearMin", DEFAULT_YEAR_MIN);
        updateFilter("yearMax", yearMaxLimit);
      },
    });
  }
  if (filters.semesters.length) {
    activeTags.push({
      label: `Sem ${filters.semesters.join(", ")}`,
      onRemove: () => updateFilter("semesters", []),
    });
  }
  if (filters.search) {
    activeTags.push({ label: `"${filters.search}"`, onRemove: () => updateFilter("search", "") });
  }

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
        yearMinLimit={DEFAULT_YEAR_MIN}
        yearMaxLimit={yearMaxLimit}
        onUpdateFilter={updateFilter}
        onApply={() => setDrawerOpen(false)}
        onReset={resetFilters}
      />

      <div className="bg-[#f6f5f4] dark:bg-[#111214] min-h-screen pb-16 pt-[104px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
          {isLoading ? (
            <ResultsBarSkeleton />
          ) : (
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
              <div className="flex flex-col gap-6 animate-fade-in">
                <PaperGridSkeleton count={view === "grid" ? 6 : 4} listView={view === "list"} />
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

          {isLoading ? <SidebarSkeleton /> : <Sidebar papers={papersList} onSearch={(q) => updateFilter("search", q)} />}
        </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
