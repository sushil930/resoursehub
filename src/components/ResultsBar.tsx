"use client";

interface ResultsBarProps {
  count: number;
  view: "grid" | "list";
  onViewChange: (view: "grid" | "list") => void;
  activeTags: { label: string; onRemove: () => void }[];
}

export default function ResultsBar({ count, view, onViewChange, activeTags }: ResultsBarProps) {
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
        {/* Count */}
        <span className="text-[13px]" style={{ color: "#a39e98" }}>
          Showing{" "}
          <strong className="font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>
            {count}
          </strong>{" "}
          paper{count !== 1 && "s"}
        </span>

        {/* View toggle */}
        <div
          className="flex overflow-hidden rounded-lg"
          style={{ border: "1px solid rgba(0,0,0,0.09)" }}
        >
          {(["grid", "list"] as const).map((v, i) => (
            <button
              key={v}
              onClick={() => onViewChange(v)}
              className={`w-8 h-7 flex items-center justify-center transition-colors duration-150 cursor-pointer ${
                view === v
                  ? "bg-primary-600 text-white"
                  : "hover:text-primary-600"
              } ${i > 0 ? "" : ""}`}
              style={view !== v ? { color: "#a39e98" } : {}}
              aria-label={`${v} view`}
            >
              {v === "grid" ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" />
                  <line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Active filter tags */}
      {activeTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {activeTags.map((tag, i) => (
            <button
              key={i}
              onClick={tag.onRemove}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors duration-150 cursor-pointer hover:bg-primary-600 hover:text-white"
              style={{
                background: "#eef2ff",
                color: "#4f46e5",
                letterSpacing: "0.05px",
              }}
            >
              {tag.label}
              <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
