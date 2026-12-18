"use client";

import { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Section } from "@astryxdesign/core/Section";
import {
  COURSE_TYPE_OPTIONS,
  DEPARTMENT_OPTIONS,
  SEMESTERS_BY_COURSE,
} from "@/lib/data";
import { getAllPapers } from "@/lib/db";
import { FilterState, Paper, CourseType } from "@/lib/types";
import { useBookmarks } from "@/lib/useBookmarks";
import PublicShell from "@/components/PublicShell";
import FilterBar from "@/components/FilterBar";
import FilterDrawer from "@/components/FilterDrawer";
import ResultsBar from "@/components/ResultsBar";
import PaperCard from "@/components/PaperCard";
import Pagination from "@/components/Pagination";
import EmptyState from "@/components/EmptyState";
import {
  ResultsBarSkeleton,
  PaperGridSkeleton,
} from "@/components/LoadingSkeletons";

const PER_PAGE = 10;
const DEFAULT_YEAR_MIN = 2010;
const DEFAULT_YEAR_MAX = new Date().getFullYear();

function hasKnownYear(year: Paper["year"]): year is number {
  return typeof year === "number" && Number.isFinite(year);
}

function HomeContent() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("q") ?? "";

  const [filters, setFilters] = useState<Omit<FilterState, "search" | "yearMax"> & { yearMax: number | null }>({
    examType: "",
    department: "",
    courseType: "",
    yearMin: DEFAULT_YEAR_MIN,
    yearMax: null,
    semesters: [],
    sortBy: "Newest",
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const { bookmarks, toggleBookmark } = useBookmarks();

  const [papersList, setPapersList] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllPapers()
      .then((data) => {
        setPapersList(data.filter((p) => p.status !== "archived"));
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const yearMaxLimit = useMemo(
    () =>
      papersList.reduce(
        (max, paper) =>
          hasKnownYear(paper.year) ? Math.max(max, paper.year) : max,
        DEFAULT_YEAR_MAX
      ),
    [papersList]
  );

  const effectiveYearMax = filters.yearMax ?? yearMaxLimit;

  const departmentOptions = useMemo(() => {
    const dynamic = papersList
      .map((p) => (p.department || "").trim())
      .filter(Boolean);
    return Array.from(new Set([...DEPARTMENT_OPTIONS, ...dynamic]));
  }, [papersList]);

  const courseTypeOptions = useMemo(() => {
    const dynamic = papersList
      .map((p) => (p.courseType || "").trim())
      .filter(Boolean);
    return Array.from(new Set([...COURSE_TYPE_OPTIONS, ...dynamic]));
  }, [papersList]);

  const filtered = useMemo(() => {
    let papers = [...papersList];
    const trimmedSearch = urlSearch.trim();

    if (trimmedSearch) {
      const q = trimmedSearch.toLowerCase();
      papers = papers.filter(
        (p) =>
          (p.title || "").toLowerCase().includes(q) ||
          (p.subject || "").toLowerCase().includes(q) ||
          (p.department || "").toLowerCase().includes(q) ||
          (p.courseCode || "").toLowerCase().includes(q) ||
          (p.courseType || "").toLowerCase().includes(q) ||
          (p.topics ?? []).some((t) => t.toLowerCase().includes(q)) ||
          (hasKnownYear(p.year)
            ? String(p.year).includes(q)
            : "year not set".includes(q))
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

    const yearFilterActive =
      filters.yearMin > DEFAULT_YEAR_MIN || effectiveYearMax < yearMaxLimit;
    papers = papers.filter((p) => {
      if (!hasKnownYear(p.year)) return !yearFilterActive;
      return p.year >= filters.yearMin && p.year <= effectiveYearMax;
    });

    if (filters.semesters.length > 0) {
      papers = papers.filter(
        (p) => p.semester !== null && filters.semesters.includes(p.semester)
      );
    }

    switch (filters.sortBy) {
      case "Newest":
        papers.sort((a, b) => {
          const yearA = hasKnownYear(a.year) ? a.year : Number.NEGATIVE_INFINITY;
          const yearB = hasKnownYear(b.year) ? b.year : Number.NEGATIVE_INFINITY;
          return (
            yearB - yearA ||
            new Date(b.addedDate || 0).getTime() -
              new Date(a.addedDate || 0).getTime()
          );
        });
        break;
      case "Most Downloaded":
        papers.sort((a, b) => (b.downloads ?? 0) - (a.downloads ?? 0));
        break;
      case "Relevance":
        if (trimmedSearch) {
          const q = trimmedSearch.toLowerCase();
          const score = (p: Paper) => {
            if ((p.courseCode || "").toLowerCase() === q) return 5;
            if ((p.title || "").toLowerCase().startsWith(q)) return 4;
            if ((p.title || "").toLowerCase().includes(q)) return 3;
            if ((p.subject || "").toLowerCase().includes(q)) return 2;
            if ((p.topics ?? []).some((t) => t.toLowerCase().includes(q))) return 1;
            return 0;
          };
          papers.sort(
            (a, b) =>
              score(b) - score(a) || (b.downloads ?? 0) - (a.downloads ?? 0)
          );
        }
        break;
      case "A-Z":
        papers.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
    }

    return papers;
  }, [filters, effectiveYearMax, papersList, urlSearch, yearMaxLimit]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const pageItems = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const syncSearchUrl = useCallback((query: string) => {
    if (typeof window === "undefined") return;
    // Preserve typed spaces in URL while keeping blank/whitespace-only as "/"
    const nextUrl =
      query.length > 0 && query.trim().length > 0
        ? `/?q=${encodeURIComponent(query)}`
        : query.length > 0
        ? `/?q=${encodeURIComponent(query)}`
        : "/";
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setCurrentPage(1);
      if (key === "search") {
        syncSearchUrl(String(value));
        return;
      }
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [syncSearchUrl]
  );

  const resetFilters = useCallback(() => {
    setFilters({
      examType: "",
      department: "",
      courseType: "",
      yearMin: DEFAULT_YEAR_MIN,
      yearMax: null,
      semesters: [],
      sortBy: "Newest",
    });
    setCurrentPage(1);
    syncSearchUrl("");
  }, [syncSearchUrl]);

  const maxSemesters = filters.courseType
    ? SEMESTERS_BY_COURSE[filters.courseType as CourseType] || 8
    : 8;

  const advancedFilterCount =
    (filters.department ? 1 : 0) +
    (filters.courseType ? 1 : 0) +
    (filters.yearMin > DEFAULT_YEAR_MIN || effectiveYearMax < yearMaxLimit
      ? 1
      : 0) +
    (filters.semesters.length > 0 ? 1 : 0);

  const activeTags: { label: string; onRemove: () => void }[] = [];
  if (filters.examType) {
    activeTags.push({
      label: filters.examType,
      onRemove: () => updateFilter("examType", ""),
    });
  }
  if (filters.department) {
    activeTags.push({
      label: filters.department,
      onRemove: () => updateFilter("department", ""),
    });
  }
  if (filters.courseType) {
    activeTags.push({
      label: filters.courseType,
      onRemove: () => updateFilter("courseType", ""),
    });
  }
  if (filters.yearMin > DEFAULT_YEAR_MIN || effectiveYearMax < yearMaxLimit) {
    activeTags.push({
      label: `${filters.yearMin}-${effectiveYearMax}`,
      onRemove: () => {
        setFilters((prev) => ({
          ...prev,
          yearMin: DEFAULT_YEAR_MIN,
          yearMax: null,
        }));
        setCurrentPage(1);
      },
    });
  }
  if (filters.semesters.length) {
    activeTags.push({
      label: `Sem ${filters.semesters.join(", ")}`,
      onRemove: () => updateFilter("semesters", []),
    });
  }
  if (urlSearch.trim()) {
    activeTags.push({
      label: `"${urlSearch.trim()}"`,
      onRemove: () => updateFilter("search", ""),
    });
  }

  const resolvedFilters: FilterState = {
    ...filters,
    search: urlSearch,
    yearMax: effectiveYearMax,
  };

  const departmentCount = useMemo(
    () =>
      new Set(
        papersList.map((p) => (p.department || "").trim()).filter(Boolean)
      ).size,
    [papersList]
  );

  return (
    <PublicShell
      search={urlSearch}
      onSearchChange={(v) => updateFilter("search", v)}
    >
      <FilterBar
        activeExam={filters.examType}
        onExamChange={(v) => updateFilter("examType", v)}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((p) => !p)}
        activeFilterCount={advancedFilterCount}
      />

      <FilterDrawer
        open={drawerOpen}
        filters={resolvedFilters}
        departmentOptions={departmentOptions}
        courseTypeOptions={courseTypeOptions}
        maxSemesters={maxSemesters}
        yearMinLimit={DEFAULT_YEAR_MIN}
        yearMaxLimit={yearMaxLimit}
        onUpdateFilter={updateFilter}
        onApply={() => setDrawerOpen(false)}
        onReset={resetFilters}
      />

      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={6} width="100%">
          <HStack hAlign="between" vAlign="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={1}>Question Paper Archive</Heading>
              <Text color="secondary">
                Previous year end-semester and class test papers from Guru Ghasidas Vishwavidyalaya
              </Text>
            </VStack>

            {!isLoading && papersList.length > 0 && (
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {papersList.length} papers · {departmentCount} departments
              </Text>
            )}
          </HStack>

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

          <VStack gap={5} minHeight={320}>
            {isLoading ? (
              <PaperGridSkeleton
                count={view === "grid" ? 10 : 4}
                listView={view === "list"}
              />
            ) : filtered.length > 0 ? (
              <Grid
                columns={
                  view === "grid"
                    ? { minWidth: 220, max: 5, repeat: "fill" }
                    : 1
                }
                gap={4}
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
              </Grid>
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
          </VStack>
        </VStack>
      </Section>
    </PublicShell>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <PublicShell>
          <Section paddingBlock={6} paddingInline={6} variant="transparent">
            <VStack gap={6} maxWidth={1280} width="100%" className="mx-auto">
              <ResultsBarSkeleton />
              <PaperGridSkeleton count={6} />
            </VStack>
          </Section>
        </PublicShell>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
