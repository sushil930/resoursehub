"use client";

import { Suspense, useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Section } from "@astryxdesign/core/Section";
import { SEMESTERS_BY_COURSE } from "@/lib/data";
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

const PER_PAGE = 9;
const DEFAULT_YEAR_MIN = 2010;
const DEFAULT_YEAR_MAX = new Date().getFullYear();

function hasKnownYear(year: Paper["year"]): year is number {
  return typeof year === "number" && Number.isFinite(year);
}

function HomeContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [filters, setFilters] = useState<FilterState>({
    search: initialQuery,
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

  const [papersList, setPapersList] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    setFilters((prev) => (prev.search === q ? prev : { ...prev, search: q }));
  }, [searchParams]);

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
      filters.yearMin > DEFAULT_YEAR_MIN || filters.yearMax < yearMaxLimit;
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
          return (
            yearB - yearA ||
            new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
          );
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
  }, [filters, papersList, yearMaxLimit]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const pageItems = filtered.slice(
    (safePage - 1) * PER_PAGE,
    safePage * PER_PAGE
  );

  const syncSearchUrl = useCallback((query: string) => {
    if (typeof window === "undefined") return;
    const trimmed = query.trim();
    const nextUrl = trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/";
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const updateFilter = useCallback(
    <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setCurrentPage(1);
      if (key === "search") {
        syncSearchUrl(String(value));
      }
    },
    [syncSearchUrl]
  );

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
    syncSearchUrl("");
  }, [yearMaxLimit, syncSearchUrl]);

  const maxSemesters = filters.courseType
    ? SEMESTERS_BY_COURSE[filters.courseType as CourseType] || 8
    : 8;

  const advancedFilterCount =
    (filters.department ? 1 : 0) +
    (filters.courseType ? 1 : 0) +
    (filters.yearMin > DEFAULT_YEAR_MIN || filters.yearMax < yearMaxLimit ? 1 : 0) +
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
    activeTags.push({
      label: `"${filters.search}"`,
      onRemove: () => updateFilter("search", ""),
    });
  }

  return (
    <PublicShell
      search={filters.search}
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
        filters={filters}
        maxSemesters={maxSemesters}
        yearMinLimit={DEFAULT_YEAR_MIN}
        yearMaxLimit={yearMaxLimit}
        onUpdateFilter={updateFilter}
        onApply={() => setDrawerOpen(false)}
        onReset={resetFilters}
      />

      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={6} maxWidth={1280} width="100%" className="mx-auto">
          <HStack hAlign="between" vAlign="end" wrap="wrap" gap={3}>
            <VStack gap={1}>
              <Heading level={1}>Question Paper Archive</Heading>
              <Text color="secondary">
                Guru Ghasidas Vishwavidyalaya previous year end-semester and class test papers.
              </Text>
            </VStack>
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
                count={view === "grid" ? 6 : 4}
                listView={view === "list"}
              />
            ) : filtered.length > 0 ? (
              <Grid
                columns={
                  view === "grid"
                    ? { minWidth: 280, max: 3, repeat: "fit" }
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
