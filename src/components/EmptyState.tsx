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
            className="absolute inset-0 bg-white dark:bg-[#1a1a1a] rounded-xl"
            style={{
              boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px",
              transform: `rotate(${(offset - 1) * 6}deg) scale(${1 - offset * 0.05})`,
              zIndex: 3 - offset,
            }}
          >
            {offset === 0 && (
              <div className="flex flex-col gap-2 p-4 pt-5">
                <div className="h-1.5 rounded-full bg-[#f5f5f5] dark:bg-white/8 w-3/4" />
                <div className="h-1.5 rounded-full bg-[#f5f5f5] dark:bg-white/8 w-1/2" />
                <div className="h-1.5 rounded-full bg-[#f5f5f5] dark:bg-white/8 w-2/3" />
              </div>
            )}
          </div>
        ))}
        {/* Search icon overlay */}
        <div
          className="absolute -bottom-2 -right-2 w-8 h-8 bg-white dark:bg-[#222] rounded-full flex items-center justify-center z-10"
          style={{ boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 2px 8px" }}
        >
          <svg
            className="w-4 h-4 text-[#242424] dark:text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      <h2 className="text-[18px] font-bold text-[#242424] dark:text-white" style={{ letterSpacing: "-0.25px" }}>
        No papers found
      </h2>
      <p className="text-[13px] max-w-xs leading-relaxed text-[#737373]">
        Try adjusting your filters or search term to find what you&apos;re looking for.
      </p>
      <button
        onClick={onReset}
        className="mt-1 px-5 py-2 text-[13px] font-semibold text-white bg-[#242424] dark:bg-white dark:text-[#111] rounded-md hover:opacity-80 transition-all duration-150 cursor-pointer active:scale-95"
        style={{ boxShadow: "rgba(255,255,255,0.15) 0px 2px 0px inset" }}
      >
        Clear All Filters
      </button>
    </div>
  );
}
