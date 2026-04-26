"use client";

import React from 'react';
import { EXAM_TYPE_OPTIONS } from "@/lib/data";
import { ExamType } from "@/lib/types";

interface FilterBarProps {
  activeExam: ExamType | "";
  onExamChange: (exam: ExamType | "") => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

const chipIcons: Record<string, React.ReactNode> = {
  "End Semester": (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  "Class Test": (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
};

export default function FilterBar({ activeExam, onExamChange, drawerOpen, onToggleDrawer }: FilterBarProps) {
  return (
    <div
      className="fixed top-14 left-0 right-0 bg-white dark:bg-[#111] z-40 px-4 sm:px-6 py-2 flex items-center gap-2.5"
      role="toolbar"
      aria-label="Filter papers by exam type"
      style={{
        boxShadow: "rgba(34,42,53,0.06) 0px 1px 0px",
      }}
    >
      {/* Exam type chips */}
      <div
        className="flex items-center gap-2 overflow-x-auto flex-1"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" } as React.CSSProperties}
      >
        {EXAM_TYPE_OPTIONS.map((exam) => {
          const isActive = activeExam === exam;
          return (
            <button
              key={exam}
              onClick={() => onExamChange(exam)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                isActive
                  ? "bg-[#242424] text-white dark:bg-white dark:text-[#111]"
                  : "text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
              }`}
              style={!isActive ? { boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" } : {}}
            >
              {chipIcons[exam]}
              {exam}
            </button>
          );
        })}
      </div>

      {/* Advanced filter button */}
      <button
        onClick={onToggleDrawer}
        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
          drawerOpen
            ? "bg-[#242424] text-white dark:bg-white dark:text-[#111]"
            : "text-[#242424] dark:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
        }`}
        style={!drawerOpen ? { boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" } : {}}
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        Advanced
      </button>
    </div>
  );
}
