"use client";

import { Paper } from "@/lib/types";
import { EXAM_TYPE_COLORS, DEPT_COLORS } from "@/lib/data";
import { useRouter } from "next/navigation";
import { incrementDownloadCount } from "@/lib/db";
import { useState } from "react";
import { downloadPaperAsPdf } from "@/lib/pdf";
import { useToast } from "@/components/Toast";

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

const cardShadow = "rgba(19,19,22,0.7) 0px 1px 5px -4px, rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px 0px";
const cardHoverShadow = "rgba(19,19,22,0.7) 0px 2px 8px -4px, rgba(34,42,53,0.10) 0px 0px 0px 1px, rgba(34,42,53,0.08) 0px 8px 16px 0px";

export default function PaperCard({ paper, bookmarked, onToggleBookmark, listView, index }: PaperCardProps) {
  const router = useRouter();
  const examColors = EXAM_TYPE_COLORS[paper.examType as keyof typeof EXAM_TYPE_COLORS] ?? { bg: "bg-[#f5f5f5] dark:bg-white/10", text: "text-[#737373] dark:text-[#a3a3a3]" };
  const deptColors = DEPT_COLORS[paper.department] || { bg: "bg-[#f5f5f5] dark:bg-white/5", text: "text-[#525252] dark:text-[#a3a3a3]" };
  const courseCode = (paper.courseCode || "").trim();
  const [localDownloads, setLocalDownloads] = useState(paper.downloads);
  const [downloading, setDownloading] = useState(false);

  const { showToast } = useToast();

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (downloading) return;
    setDownloading(true);

    try {
      await downloadPaperAsPdf(paper);
      await incrementDownloadCount(paper.id);
      setLocalDownloads((prev) => prev + 1);
      showToast("PDF downloaded successfully", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to download PDF. Please try again.", "error");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <article
      onClick={() => router.push(`/papers/${paper.id}`)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); router.push(`/papers/${paper.id}`); } }}
      tabIndex={0}
      role="link"
      aria-label={`View ${paper.title}`}
      className={`bg-white dark:bg-[#1a1a1a] rounded-xl relative transition-all duration-200 cursor-pointer animate-fade-in-up group ${
        listView ? "flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4" : "flex flex-col p-5 h-full"
      }`}
      style={{
        boxShadow: cardShadow,
        animationDelay: `${index * 40}ms`,
        borderRadius: "12px",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = cardHoverShadow;
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow = cardShadow;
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
            ? "text-[#242424] dark:text-white"
            : "text-[#d4d4d4] dark:text-[#525252] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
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
          {paper.examType && (
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${examColors.bg} ${examColors.text}`}>
              {paper.examType}
            </span>
          )}
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold ${deptColors.bg} ${deptColors.text}`}
          >
            {paper.department}
          </span>
        </div>

        <h3
          className="text-[15px] font-bold leading-snug pr-7 text-[#242424] dark:text-white"
          style={{ letterSpacing: "-0.25px" }}
        >
          {paper.title}
        </h3>

        <div className="flex items-center gap-2 flex-wrap text-[12px] text-[#737373]">
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {formatYear(paper.year)}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#d4d4d4] dark:bg-[#525252]" />
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Sem {paper.semester}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#d4d4d4] dark:bg-[#525252]" />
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
              className="px-1.5 py-0.5 text-[11px] font-medium rounded-md transition-colors duration-150 bg-[#f5f5f5] text-[#525252] hover:bg-[#e5e5e5] hover:text-[#242424] dark:bg-white/5 dark:text-[#737373] dark:hover:bg-white/10 dark:hover:text-white"
            >
              {t}
            </span>
          ))}
          {paper.topics.length > 4 && (
            <span
              className="px-1.5 py-0.5 text-[11px] font-medium rounded-md bg-[#f5f5f5] text-[#a3a3a3] dark:bg-white/5 dark:text-[#525252]"
            >
              +{paper.topics.length - 4}
            </span>
          )}
        </div>
      </div>

      <div
        className={`flex justify-between gap-3 ${
          listView
            ? "items-center sm:items-end sm:flex-col shrink-0 sm:ml-auto w-full sm:w-auto mt-2 sm:mt-0 pt-3 sm:pt-0 sm:border-t-0"
            : "items-center mt-3 pt-3"
        }`}
        style={{ borderTop: "1px solid rgba(34,42,53,0.06)" }}
      >
        <div className="flex items-center gap-3 text-[#737373]">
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
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#242424] dark:bg-white text-white dark:text-[#111] text-[12px] font-semibold rounded-md transition-all duration-150 cursor-pointer hover:opacity-80 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ boxShadow: "rgba(255,255,255,0.15) 0px 2px 0px inset" }}
          aria-label={`Download ${paper.title} as PDF`}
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
