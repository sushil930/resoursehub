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

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)",
};

export default function Sidebar({ papers, onSearch }: SidebarProps) {
  const trending = [...papers].sort((a, b) => b.downloads - a.downloads).slice(0, 5);
  const recent = [...papers]
    .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
    .slice(0, 4);



  return (
    <aside className="flex flex-col gap-5">

      {/* ── Trending Papers ── */}
      <section className="bg-white dark:bg-slate-800 rounded-xl p-5" style={cardStyle}>
        <h2
          className="text-[13px] font-bold mb-4 flex items-center gap-2"
          style={{ color: "rgba(0,0,0,0.9)" }}
        >
          <svg className="w-3.5 h-3.5 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
          </svg>
          Trending Papers
        </h2>

        <div className="flex flex-col gap-px">
          {trending.map((p, i) => (
            <button
              key={p.id}
              onClick={() => onSearch(p.subject)}
              className="flex items-start gap-3 py-2 px-2 rounded-lg transition-colors duration-150 cursor-pointer text-left w-full group hover:bg-[#f6f5f4] dark:hover:bg-slate-700/50"
            >
              {/* Rank badge — pill style */}
              <span
                className="w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold shrink-0 mt-0.5"
                style={{
                  background: i === 0 ? "#eef2ff" : "#f6f5f4",
                  color: i === 0 ? "#4f46e5" : "#a39e98",
                }}
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate dark:text-slate-200" style={{ color: "rgba(0,0,0,0.85)" }}>
                  {p.title}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: "#a39e98" }}>
                  {formatDownloads(p.downloads)} downloads
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ── Recently Added ── */}
      <section className="bg-white dark:bg-slate-800 rounded-xl p-5" style={cardStyle}>
        <h2
          className="text-[13px] font-bold mb-4 flex items-center gap-2"
          style={{ color: "rgba(0,0,0,0.9)" }}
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
              className="flex items-center gap-3 py-2 px-2 rounded-lg transition-colors duration-150 cursor-pointer text-left w-full hover:bg-[#f6f5f4] dark:hover:bg-slate-700/50"
            >
              <div
                className="w-8 h-8 flex items-center justify-center rounded-lg shrink-0"
                style={{ background: "#eef2ff" }}
              >
                <svg className="w-4 h-4 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold truncate dark:text-slate-200" style={{ color: "rgba(0,0,0,0.85)" }}>
                  {p.title}
                </p>
                <p className="text-[11px] mt-0.5" style={{ color: "#a39e98" }}>
                  {p.examType} · {p.year}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>


    </aside>
  );
}
