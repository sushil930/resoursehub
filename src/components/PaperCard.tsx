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

export default function PaperCard({ paper, bookmarked, onToggleBookmark, listView, index }: PaperCardProps) {
  const router = useRouter();
  const examColors = EXAM_TYPE_COLORS[paper.examType];
  const deptColors = DEPT_COLORS[paper.department] || { bg: "bg-slate-50", text: "text-[#615d59]" };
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
        listView ? "flex items-start gap-5 p-4" : "flex flex-col p-5 h-full"
      }`}
      style={{
        border: "1px solid rgba(0,0,0,0.07)",
        boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)",
        animationDelay: `${index * 40}ms`,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0px 1px 3px rgba(0,0,0,0.01), 0px 3px 7px rgba(0,0,0,0.02), 0px 7px 15px rgba(0,0,0,0.02), 0px 14px 28px rgba(0,0,0,0.04), 0px 23px 52px rgba(0,0,0,0.05)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLElement).style.borderColor = document.documentElement.classList.contains('dark') ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.boxShadow =
          "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 2.025px 7.847px rgba(0,0,0,0.027), 0px 4px 18px rgba(0,0,0,0.04)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
      }}
    >
      {/* Bookmark button */}
      <button
        onClick={(e) => { e.stopPropagation(); onToggleBookmark(); }}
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

      <div className={listView ? "flex-1 min-w-0" : "flex flex-col gap-2.5 flex-1"}>
        {/* Exam + Dept badges — pill shape, tinted bg */}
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

        {/* Title — near-black, card-level letter spacing */}
        <h3
          className="text-[15px] font-bold leading-snug pr-7 text-slate-900 dark:text-[rgba(240,238,234,0.92)]"
          style={{ letterSpacing: "-0.25px" }}
        >
          {paper.title}
        </h3>

        {/* Meta row — warm gray secondary text */}
        <div
          className="flex items-center gap-2 flex-wrap text-[12px]"
          style={{ color: "#a39e98" }}
        >
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {paper.year}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#a39e98]" />
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            Sem {paper.semester}
          </span>
          <span className="w-0.5 h-0.5 rounded-full bg-[#a39e98]" />
          <span className="inline-flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            {paper.courseType} · {paper.courseCode}
          </span>
        </div>

        {/* Topic tags */}
        <div className="flex flex-wrap gap-1">
          {paper.topics.slice(0, 4).map((t) => (
            <span
              key={t}
              className="topic-chip px-1.5 py-0.5 text-[11px] font-medium rounded-full transition-colors duration-150 hover:bg-primary-50 hover:text-primary-700"
              style={{
                background: "#f6f5f4",
                color: "#615d59",
                letterSpacing: "0.05px",
              }}
            >
              {t}
            </span>
          ))}
          {paper.topics.length > 4 && (
            <span
              className="px-1.5 py-0.5 text-[11px] font-medium rounded-full"
              style={{ background: "#f6f5f4", color: "#a39e98" }}
            >
              +{paper.topics.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Footer — file info + download */}
      <div
        className={`flex items-center justify-between gap-3 ${listView ? "shrink-0 ml-auto" : "mt-3 pt-3"}`}
        style={!listView ? { borderTop: "1px solid rgba(0,0,0,0.06)" } : {}}
      >
        <div className="flex items-center gap-3" style={{ color: "#a39e98" }}>
          <span className="inline-flex items-center gap-1 text-[11px]">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
            </svg>
            {paper.fileSize}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px]">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {formatDownloads(localDownloads)}
          </span>
        </div>

        <button
          onClick={handleDownloadClick}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-[12px] font-semibold rounded-[4px] transition-colors duration-150 cursor-pointer hover:bg-primary-700 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {downloading ? "Generating..." : "Download"}
        </button>
      </div>
    </article>
  );
}
