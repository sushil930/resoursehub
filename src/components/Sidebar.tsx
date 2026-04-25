"use client";

import { Paper } from "@/lib/types";

interface SidebarProps {
  papers: Paper[];
  onSearch: (query: string) => void;
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

const cardShadow = "rgba(19,19,22,0.7) 0px 1px 5px -4px, rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px 0px";

export default function Sidebar({ papers, onSearch }: SidebarProps) {
  const recent = [...papers]
    .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
    .slice(0, 4);

  return (
    <aside className="flex flex-col gap-5">
      {/* ── Recently Added ── */}
      <section
        className="bg-white dark:bg-[#1a1a1a] rounded-xl p-5"
        style={{ boxShadow: cardShadow, borderRadius: "12px" }}
      >
        <h2 className="text-[13px] font-bold mb-4 flex items-center gap-2 text-[#242424] dark:text-white">
          <svg className="w-3.5 h-3.5 text-[#898989]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
          Recently Added
        </h2>

        <div className="flex flex-col gap-0.5">
          {recent.map((p) => (
            <button
              key={p.id}
              onClick={() => onSearch(p.subject)}
              className="flex items-center gap-3 py-2 px-2 rounded-lg transition-colors duration-150 cursor-pointer text-left w-full hover:bg-[#f5f5f5] dark:hover:bg-white/[0.04]"
            >
              <div className="w-8 h-8 flex items-center justify-center rounded-md shrink-0 bg-[#f5f5f5] dark:bg-white/5 text-[#525252] dark:text-[#a3a3a3]">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate text-[#242424] dark:text-white">
                  {p.title}
                </p>
                <p className="text-[11px] mt-0.5 text-[#898989]">
                  {p.examType} · {formatYear(p.year)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}
