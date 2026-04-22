"use client";

import { useState, useEffect } from "react";

interface EmptyStateProps {
  onReset: () => void;
}

export default function EmptyState({ onReset }: EmptyStateProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-6 gap-4 animate-fade-in">
      {/* Stacked paper illustration */}
      <div className="relative w-20 h-20 mb-2">
        {[2, 1, 0].map((offset) => (
          <div
            key={offset}
            className="absolute inset-0 bg-white dark:bg-[#1c1e24] rounded-xl"
            style={{
              border: "1px solid rgba(0,0,0,0.08)",
              boxShadow: "0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
              transform: `rotate(${(offset - 1) * 6}deg) scale(${1 - offset * 0.05})`,
              zIndex: 3 - offset,
            }}
          >
            {offset === 0 && (
              <div className="flex flex-col gap-2 p-4 pt-5">
                <div className="h-1.5 rounded-full bg-[#f6f5f4] dark:bg-[rgba(255,255,255,0.08)] w-3/4" />
                <div className="h-1.5 rounded-full bg-[#f6f5f4] dark:bg-[rgba(255,255,255,0.08)] w-1/2" />
                <div className="h-1.5 rounded-full bg-[#f6f5f4] dark:bg-[rgba(255,255,255,0.08)] w-2/3" />
              </div>
            )}
          </div>
        ))}
        {/* Search icon overlay */}
        <div
          className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-[#1c1e24] rounded-full flex items-center justify-center z-10"
          style={{ border: "1px solid rgba(0,0,0,0.08)", boxShadow: "0px 2px 8px rgba(0,0,0,0.06)" }}
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" stroke="#6366f1" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="#6366f1" />
          </svg>
        </div>
      </div>

      <h2 className="text-[18px] font-bold text-slate-900 dark:text-[rgba(240,238,234,0.92)]" style={{ letterSpacing: "-0.25px" }}>
        No papers found
      </h2>
      <p className="text-[13px] max-w-xs leading-relaxed text-[#615d59] dark:text-[rgba(240,238,234,0.45)]">
        Try adjusting your filters or search term to find what you&apos;re looking for.
      </p>
      <button
        onClick={onReset}
        className="mt-1 px-5 py-2 text-[13px] font-semibold text-white bg-primary-600 rounded-[4px] hover:bg-primary-700 transition-colors duration-150 cursor-pointer active:scale-95 shadow-[0_0_18px_rgba(99,102,241,0.3)]"
      >
        Clear All Filters
      </button>
    </div>
  );
}
