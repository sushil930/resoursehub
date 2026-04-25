"use client";

import { Paper } from "@/lib/types";


interface SidebarProps {
  papers: Paper[];
  onSearch: (query: string) => void;
}

function formatDownloads(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toString();
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.1)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)",
  borderRadius: "12px",
};

export default function Sidebar({ papers, onSearch }: SidebarProps) {
  const recent = [...papers]
    .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
    .slice(0, 4);



  return (
    <aside className="flex flex-col gap-5">



      {/* ── Recently Added ── */}
      <section className="bg-white dark:bg-[#14161a] rounded-xl p-5" style={cardStyle}>
        <h2
          className="text-[13px] font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-[rgba(240,238,234,0.9)]"
        >
          <svg className="w-3.5 h-3.5 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
          Recently Added
        </h2>

        <div className="flex flex-col gap-0.5">
          {recent.map((p) => (
            <button
              key={p.id}
              onClick={() => onSearch(p.subject)}
              className="flex items-center gap-3 py-2 px-2 rounded-lg transition-colors duration-150 cursor-pointer text-left w-full hover:bg-[#f6f5f4] dark:hover:bg-white/[0.04]"
            >
              <div
                className="w-8 h-8 flex items-center justify-center rounded-[4px] shrink-0 bg-[#f2f9ff] text-[#0075de] dark:bg-[#0075de]/20"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate text-slate-900 dark:text-[rgba(240,238,234,0.88)]">
                  {p.title}
                </p>
                <p className="text-[11px] mt-0.5 text-[#a39e98] dark:text-[rgba(240,238,234,0.35)]">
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
