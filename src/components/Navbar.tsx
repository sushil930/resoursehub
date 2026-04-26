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
      className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center px-4 sm:px-6 gap-4 bg-white/95 dark:bg-[#111]/92 backdrop-blur-md"
      style={{
        boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.03) 0px 1px 2px",
      }}
    >
      {/* Brand */}
      <a
        href="/"
        className="flex items-center gap-2.5 shrink-0 cursor-pointer"
        aria-label="GGV PYQ Hub Home"
      >
        <div className="w-7 h-7 flex items-center justify-center rounded-md bg-[#242424] dark:bg-white">
          <svg className="w-4 h-4 text-white dark:text-[#111]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        </div>
        <span className="text-[15px] font-semibold tracking-tight hidden sm:inline text-[#242424] dark:text-white">
          GGV PYQ Hub
        </span>
      </a>

      {/* Search */}
      <div className="flex-1 max-w-xl mx-auto relative">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-[#737373]"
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
          className="w-full h-9 pl-10 pr-12 rounded-lg text-sm text-[#242424] dark:text-white bg-[#f5f5f5] dark:bg-white/5 outline-none transition-all duration-200 focus:bg-white dark:focus:bg-white/8 focus:ring-2 focus:ring-[#242424]/10 dark:focus:ring-white/10"
          style={{
            boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px",
          }}
          aria-label="Search papers"
        />
        <kbd
          className="absolute right-3.5 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium rounded text-[#737373]"
          style={{ boxShadow: "rgba(34,42,53,0.10) 0px 0px 0px 1px" }}
        >
          /
        </kbd>
      </div>

      {/* Dark mode toggle */}
      <button
        onClick={onToggleDark}
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
        aria-label="Toggle dark mode"
        title="Toggle theme"
      >
        {darkMode ? (
          <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
        className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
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
