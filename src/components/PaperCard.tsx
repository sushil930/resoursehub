"use client";

import { Paper } from "@/lib/types";
import { EXAM_TYPE_COLORS, DEPT_COLORS } from "@/lib/data";
import { useRouter } from "next/navigation";
import { incrementDownloadCount } from "@/lib/db";
import { useState } from "react";
import { downloadPaperAsPdf } from "@/lib/pdf";

interface PaperCardProps {
  paper: Paper;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  listView: boolean;
  index: number;
}

function formatDownloads(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toString();
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

export default function PaperCard({ paper, bookmarked, onToggleBookmark, listView, index }: PaperCardProps) {
  const router = useRouter();
  const examColors = EXAM_TYPE_COLORS[paper.examType];
  const deptColors = DEPT_COLORS[paper.department] || { bg: "bg-slate-50", text: "text-[#615d59]" };
  const courseCode = (paper.courseCode || "").trim();
  const [localDownloads, setLocalDownloads] = useState(paper.downloads);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (downloading) return;
    setDownloading(true);

    try {
      await downloadPaperAsPdf(paper);
      await incrementDownloadCount(paper.id);
      setLocalDownloads((prev) => prev + 1);
    } catch (err) {
      console.error(err);
      alert("Failed to download PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article
      onClick={() => router.push(`/papers/${paper.id}`)}
      className={`bg-white dark:bg-[#14161a] rounded-xl relative transition-all duration-200 cursor-pointer animate-fade-in-up group ${
        listView ? "flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4" : "flex flex-col p-5 h-full"
      }`}
      style={{
        border: "1px solid rgba(0,0,0,0.1)",
        boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)",
        animationDelay: `${index * 40}ms`,
        borderRadius: "12px",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0px 1px 3px rgba(0,0,0,0.01), 0px 3px 7px rgba(0,0,0,0.02), 0px 7px 15px rgba(0,0,0,0.02), 0px 14px 28px rgba(0,0,0,0.04), 0px 23px 52px rgba(0,0,0,0.05)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLElement).style.borderColor = document.documentElement.classList.contains("dark")
          ? "rgba(255,255,255,0.10)"
          : "rgba(0,0,0,0.10)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleBookmark();
        }}
        className={`absolute top-3.5 right-3.5 w-7 h-7 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer z-10 ${
          bookmarked
            ? "text-amber-500"
            : "text-slate-300 dark:text-slate-600 hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/10"
        }`}
        aria-label={bookmarked ? "Remove bookmark" : "Add bookmark"}
      >
        {bookmarked ? (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        ) : (
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      <div className={listView ? "flex flex-col gap-2 flex-1 min-w-0 pr-8 sm:pr-0" : "flex flex-col gap-2.5 flex-1"}>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${examColors.bg} ${examColors.text}`}
            style={{ letterSpacing: "0.125px" }}
          >
            {paper.examType}
          </span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${deptColors.bg} ${deptColors.text}`}
            style={{ letterSpacing: "0.125px" }}
          >
            {paper.department}
          </span>
        </div>

        <h3
          className="text-[15px] font-bold leading-snug pr-7 text-slate-900 dark:text-[rgba(240,238,234,0.92)]"
          style={{ letterSpacing: "-0.25px" }}
        >
          {paper.title}
        </h3>

        <div className="flex items-center gap-2 flex-wrap text-[12px]" style={{ color: "#a39e98" }}>
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {formatYear(paper.year)}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#a39e98]" />
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Sem {paper.semester}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#a39e98]" />
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            {courseCode ? `${paper.courseType} - ${courseCode}` : paper.courseType}
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {paper.topics.slice(0, 4).map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 text-[11px] font-medium rounded-full transition-colors duration-150 bg-[#f6f5f4] text-[#615d59] hover:bg-primary-50 hover:text-primary-700 dark:bg-white/5 dark:text-white/55 dark:hover:bg-primary-900/20 dark:hover:text-primary-300"
              style={{
                letterSpacing: "0.05px",
              }}
            >
              {t}
            </span>
          ))}
          {paper.topics.length > 4 && (
            <span 
              className="px-1.5 py-0.5 text-[11px] font-medium rounded-full bg-[#f6f5f4] text-[#a39e98] dark:bg-white/5 dark:text-white/40" 
              style={{ letterSpacing: "0.05px" }}
            >
              +{paper.topics.length - 4}
            </span>
          )}
        </div>
      </div>

      <div
        className={`flex justify-between gap-3 ${
          listView 
            ? "items-center sm:items-end sm:flex-col shrink-0 sm:ml-auto w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 border-t border-slate-900/5 dark:border-white/5 sm:border-t-0" 
            : "items-center mt-3 pt-3 border-t border-slate-900/5 dark:border-white/5"
        }`}
      >
        <div className="flex items-center gap-3" style={{ color: "#a39e98" }}>
          <span className="inline-flex items-center gap-1 text-[11px]">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {formatDownloads(localDownloads)}
          </span>
        </div>

        <button
          onClick={handleDownloadClick}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0075de] text-white text-[12px] font-semibold rounded-[4px] transition-colors duration-150 cursor-pointer hover:bg-[#005bab] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {downloading ? "Generating..." : "Download"}
        </button>
      </div>
    </article>
  );
}
