"use client";

import { useRef, useEffect } from "react";
import Link from "next/link";

interface NavbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

export default function Navbar({ search, onSearchChange, darkMode, onToggleDark }: NavbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <nav
      className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center px-4 sm:px-6 gap-4 bg-white/90 dark:bg-[#0e0f11]/88 backdrop-blur-md"
      style={{ borderBottom: "1px solid rgba(0,0,0,0.06)", boxShadow: "0px 1px 0px rgba(0,0,0,0.04)" }}
    >
      {/* Brand */}
      <a
        href="/"
        className="flex items-center gap-2 shrink-0 cursor-pointer"
        aria-label="GGV PYQ Hub Home"
      >
        <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-600">
          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <span className="text-[15px] font-semibold tracking-tight hidden sm:inline text-slate-900 dark:text-[rgba(240,238,234,0.92)]">
          GGV PYQ Hub
        </span>
      </a>

      {/* Search */}
      <div className="flex-1 max-w-xl mx-auto relative">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
          style={{ color: "#a39e98" }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          id="search-input"
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search subject, department, year or topic…"
          className="w-full h-9 pl-10 pr-12 rounded-full text-sm bg-[#f6f5f4] dark:bg-slate-800 dark:text-slate-100 outline-none transition-all duration-200 focus:bg-white dark:focus:bg-slate-700 focus:ring-2 focus:ring-primary-500/25"
          style={{
            border: "1px solid rgba(0,0,0,0.1)",
          }}
          aria-label="Search papers"
        />
        <kbd
          className="absolute right-3.5 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded"
          style={{ color: "#a39e98", border: "1px solid rgba(0,0,0,0.1)" }}
        >
          /
        </kbd>
      </div>

      {/* Dark mode toggle */}
      <button
        onClick={onToggleDark}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer hover:bg-[#f6f5f4] dark:hover:bg-slate-800"
        style={{ color: "#a39e98" }}
        aria-label="Toggle dark mode"
        title="Toggle theme"
      >
        {darkMode ? (
          <svg className="w-4.5 h-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        ) : (
          <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </button>

      {/* Saved Papers Link */}
      <Link
        href="/saved"
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer hover:bg-[#f6f5f4] dark:hover:bg-slate-800"
        style={{ color: "#a39e98" }}
        aria-label="View saved papers"
        title="Saved Papers"
      >
        <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
      </Link>
    </nav>
  );
}
