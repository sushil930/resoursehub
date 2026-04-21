"use client";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const getRange = (): (number | "...")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, "...", totalPages];
    if (currentPage >= totalPages - 2) return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages];
  };

  const btnBase =
    "w-8 h-8 flex items-center justify-center rounded-lg text-[13px] font-medium transition-all duration-150 cursor-pointer";

  return (
    <nav
      className="flex items-center justify-center gap-1.5 mt-8 pt-6"
      style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}
      aria-label="Page navigation"
    >
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${btnBase} disabled:opacity-30 disabled:cursor-not-allowed`}
        style={{ color: "#a39e98" }}
        onMouseEnter={(e) => { if (currentPage !== 1) (e.currentTarget as HTMLElement).style.background = "#f6f5f4"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; }}
        aria-label="Previous page"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {getRange().map((p, i) =>
        p === "..." ? (
          <span key={`e${i}`} className="w-8 text-center text-[13px]" style={{ color: "#a39e98" }}>
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p as number)}
            className={`${btnBase} ${p === currentPage ? "bg-primary-600 text-white" : ""}`}
            style={p !== currentPage ? { color: "#615d59" } : {}}
            onMouseEnter={(e) => {
              if (p !== currentPage) (e.currentTarget as HTMLElement).style.background = "#f6f5f4";
            }}
            onMouseLeave={(e) => {
              if (p !== currentPage) (e.currentTarget as HTMLElement).style.background = "";
            }}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${btnBase} disabled:opacity-30 disabled:cursor-not-allowed`}
        style={{ color: "#a39e98" }}
        onMouseEnter={(e) => { if (currentPage !== totalPages) (e.currentTarget as HTMLElement).style.background = "#f6f5f4"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; }}
        aria-label="Next page"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </nav>
  );
}
