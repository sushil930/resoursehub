import type { CSSProperties } from "react";

const surfaceStyle: CSSProperties = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow:
    "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-slate-200/80 dark:bg-white/10 ${className}`} />;
}

export function ResultsBarSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white dark:bg-[#14161a] p-4 sm:p-5" style={surfaceStyle}>
      <div className="flex flex-wrap items-center gap-3">
        <SkeletonBlock className="h-5 w-40 rounded-full" />
        <SkeletonBlock className="h-5 w-28 rounded-full" />
        <SkeletonBlock className="h-5 w-24 rounded-full" />
      </div>
      <div className="flex items-center gap-2">
        <SkeletonBlock className="h-9 w-20 rounded-lg" />
        <SkeletonBlock className="h-9 w-20 rounded-lg" />
      </div>
    </div>
  );
}

export function PaperCardSkeleton({ listView = false, index = 0 }: { listView?: boolean; index?: number }) {
  return (
    <article
      className={`bg-white dark:bg-[#14161a] rounded-xl relative ${listView ? "flex items-start gap-5 p-4" : "flex flex-col p-5 h-full"}`}
      style={{
        ...surfaceStyle,
        animationDelay: `${index * 40}ms`,
      }}
    >
      <SkeletonBlock className="absolute top-3.5 right-3.5 h-7 w-7 rounded-lg" />

      <div className={listView ? "flex-1 min-w-0" : "flex flex-col gap-2.5 flex-1"}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <SkeletonBlock className="h-5 w-20 rounded-full" />
          <SkeletonBlock className="h-5 w-24 rounded-full" />
        </div>

        <SkeletonBlock className="h-5 w-[85%]" />

        <div className="flex items-center gap-2 flex-wrap">
          <SkeletonBlock className="h-3.5 w-10" />
          <SkeletonBlock className="h-3.5 w-14" />
          <SkeletonBlock className="h-3.5 w-16" />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <SkeletonBlock className="h-5 w-14 rounded-full" />
          <SkeletonBlock className="h-5 w-20 rounded-full" />
          <SkeletonBlock className="h-5 w-16 rounded-full" />
          <SkeletonBlock className="h-5 w-12 rounded-full" />
        </div>
      </div>

      <div
        className={`flex items-center justify-between gap-3 ${listView ? "shrink-0 ml-auto" : "mt-3 pt-3"}`}
        style={!listView ? { borderTop: "1px solid rgba(0,0,0,0.06)" } : {}}
      >
        <div className="flex items-center gap-3" style={{ color: "#a39e98" }}>
          <SkeletonBlock className="h-3.5 w-14" />
          <SkeletonBlock className="h-3.5 w-16" />
        </div>

        <SkeletonBlock className="h-8 w-24 rounded-[4px]" />
      </div>
    </article>
  );
}

export function PaperGridSkeleton({ count = 6, listView = false }: { count?: number; listView?: boolean }) {
  return (
    <div className={listView ? "flex flex-col gap-4" : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"}>
      {Array.from({ length: count }).map((_, index) => (
        <PaperCardSkeleton key={index} index={index} listView={listView} />
      ))}
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <aside
      className="min-w-0 lg:sticky lg:top-24 surface-raised rounded-xl border border-black/5 dark:border-white/10 shadow-card p-5 sm:p-6"
      style={surfaceStyle}
    >
      <SkeletonBlock className="h-5 w-36 mb-2" />
      <SkeletonBlock className="h-4 w-[85%] mb-4" />

      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="rounded-xl border border-black/5 dark:border-white/10 bg-white/70 dark:bg-white/5 p-3">
            <SkeletonBlock className="h-4 w-[78%] mb-2" />
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-3 w-16" />
              <SkeletonBlock className="h-3 w-10" />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

export function PaperDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-7 lg:gap-8">
      <article className="min-w-0 bg-white dark:bg-slate-900 rounded-xl shadow-card p-6 sm:p-8 md:p-10 border border-black/5 dark:border-white/10 animate-pulse">
        <div className="mb-8 pb-7 border-b border-black/5 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <SkeletonBlock className="h-6 w-24 rounded-full" />
            <SkeletonBlock className="h-4 w-16" />
            <SkeletonBlock className="h-4 w-24" />
          </div>

          <SkeletonBlock className="h-10 w-[78%] mb-4" />

          <div className="flex flex-wrap items-center gap-y-2 gap-x-5">
            <SkeletonBlock className="h-4 w-20" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-20" />
          </div>
        </div>

        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-[96%]" />
          <SkeletonBlock className="h-4 w-[92%]" />
          <SkeletonBlock className="h-4 w-[86%]" />
          <SkeletonBlock className="h-4 w-[90%]" />
          <SkeletonBlock className="h-4 w-[74%]" />
          <SkeletonBlock className="h-4 w-[88%]" />
          <SkeletonBlock className="h-4 w-[82%]" />
          <SkeletonBlock className="h-4 w-[68%]" />
        </div>
      </article>

      <aside className="min-w-0 h-fit xl:sticky xl:top-24 surface-raised rounded-xl border border-black/5 dark:border-white/10 shadow-card p-5 sm:p-6 animate-pulse" style={surfaceStyle}>
        <SkeletonBlock className="h-6 w-36 mb-2" />
        <SkeletonBlock className="h-4 w-[86%] mb-4" />

        <div className="flex flex-col gap-2.5">
          <SkeletonBlock className="h-11 w-full rounded-md" />
          <SkeletonBlock className="h-11 w-full rounded-md" />
          <SkeletonBlock className="h-11 w-full rounded-md" />
        </div>

        <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10">
          <SkeletonBlock className="h-4 w-24 mb-3" />
          <div className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
            <SkeletonBlock className="h-4 w-20" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-10" />
            <SkeletonBlock className="h-4 w-14" />
            <SkeletonBlock className="h-4 w-16" />
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-4 w-20" />
            <SkeletonBlock className="h-4 w-16" />
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10 min-w-0">
          <SkeletonBlock className="h-4 w-16 mb-3" />
          <div className="flex flex-wrap gap-2 min-w-0 overflow-hidden">
            <SkeletonBlock className="h-7 w-16 rounded-md" />
            <SkeletonBlock className="h-7 w-20 rounded-md" />
            <SkeletonBlock className="h-7 w-14 rounded-md" />
            <SkeletonBlock className="h-7 w-20 rounded-md" />
          </div>
        </div>
      </aside>
    </div>
  );
}

export function UploadFormSkeleton() {
  return (
    <div className="max-w-2xl animate-pulse">
      <div className="mb-6">
        <SkeletonBlock className="h-7 w-44 mb-2" />
        <SkeletonBlock className="h-4 w-64" />
      </div>

      <div className="flex flex-col gap-5">
        <div className="bg-white rounded-xl p-5 flex flex-col gap-3" style={surfaceStyle}>
          <SkeletonBlock className="h-5 w-52" />
          <SkeletonBlock className="h-[300px] w-full rounded-lg" />
        </div>

        <div className="bg-white rounded-xl p-5 flex flex-col gap-4" style={surfaceStyle}>
          <SkeletonBlock className="h-5 w-36" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
            <SkeletonBlock className="h-14 w-full" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 flex flex-col gap-3" style={surfaceStyle}>
          <SkeletonBlock className="h-5 w-40" />
          <SkeletonBlock className="h-10 w-full" />
          <div className="flex flex-wrap gap-2">
            <SkeletonBlock className="h-7 w-16 rounded-full" />
            <SkeletonBlock className="h-7 w-20 rounded-full" />
            <SkeletonBlock className="h-7 w-14 rounded-full" />
            <SkeletonBlock className="h-7 w-20 rounded-full" />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <SkeletonBlock className="h-10 w-20 rounded-lg" />
          <SkeletonBlock className="h-10 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
