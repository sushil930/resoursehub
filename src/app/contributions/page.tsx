"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { getAllContributors, Contributor } from "@/lib/contributors";

const cardShadow =
  "rgba(19,19,22,0.7) 0px 1px 5px -4px, rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px 0px";

// Generate a deterministic initial from name
function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// Deterministic warm color palette based on name hash
const AVATAR_COLORS = [
  { bg: "#fef3c7", text: "#92400e" },
  { bg: "#dbeafe", text: "#1e40af" },
  { bg: "#d1fae5", text: "#065f46" },
  { bg: "#fce7f3", text: "#9d174d" },
  { bg: "#ede9fe", text: "#5b21b6" },
  { bg: "#ffedd5", text: "#9a3412" },
  { bg: "#e0f2fe", text: "#075985" },
  { bg: "#fef9c3", text: "#854d0e" },
  { bg: "#f3e8ff", text: "#6b21a8" },
  { bg: "#dcfce7", text: "#166534" },
];

function nameToColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export default function ContributionsPage() {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    getAllContributors()
      .then(setContributors)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const toggleDark = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  // Group by first letter
  const grouped = useMemo(() => {
    const map = new Map<string, Contributor[]>();
    [...contributors]
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((c) => {
        const letter = c.name[0]?.toUpperCase() || "#";
        if (!map.has(letter)) map.set(letter, []);
        map.get(letter)!.push(c);
      });
    return map;
  }, [contributors]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#111] transition-colors duration-200">
      {/* Navbar */}
      <nav
        className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center px-4 sm:px-6 gap-4 bg-white/95 dark:bg-[#111]/92 backdrop-blur-md"
        style={{
          boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.03) 0px 1px 2px",
        }}
      >
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="GGV PYQ Hub Home">
          <div className="w-7 h-7 flex items-center justify-center rounded-md bg-[#242424] dark:bg-white">
            <svg className="w-4 h-4 text-white dark:text-[#111]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <span className="text-[15px] font-semibold tracking-tight hidden sm:inline text-[#242424] dark:text-white">
            GGV PYQ Hub
          </span>
        </Link>

        <div className="flex-1" />

        <Link
          href="/"
          className="text-[13px] font-medium text-[#737373] hover:text-[#242424] dark:hover:text-white transition-colors"
        >
          Browse Papers
        </Link>

        <button
          onClick={toggleDark}
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-150 cursor-pointer text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
          aria-label="Toggle dark mode"
        >
          {darkMode ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 sm:px-6 text-center max-w-3xl mx-auto">
        {/* Decorative heart icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 bg-[#f5f5f5] dark:bg-white/5" style={{ boxShadow: cardShadow }}>
          <svg className="w-8 h-8 text-[#242424] dark:text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </div>

        <h1
          className="text-[28px] sm:text-[36px] font-bold text-[#242424] dark:text-white mb-4"
          style={{ letterSpacing: "-0.5px" }}
        >
          Our Contributors
        </h1>
        <p className="text-[15px] leading-relaxed text-[#737373] max-w-lg mx-auto">
          This project wouldn&apos;t exist without the generous students who shared their question papers.
          Every name here represents someone who chose to help their peers succeed.
        </p>

        {/* Stats */}
        {!isLoading && contributors.length > 0 && (
          <div className="mt-8 flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="text-[28px] font-bold text-[#242424] dark:text-white" style={{ letterSpacing: "-0.5px" }}>
                {contributors.length}
              </p>
              <p className="text-[12px] font-medium text-[#737373] mt-0.5">Contributors</p>
            </div>
            <div className="w-px h-10 bg-[#e5e5e5] dark:bg-white/10" />
            <div className="text-center">
              <p className="text-[28px] font-bold text-[#242424] dark:text-white" style={{ letterSpacing: "-0.5px" }}>
                ∞
              </p>
              <p className="text-[12px] font-medium text-[#737373] mt-0.5">Gratitude</p>
            </div>
          </div>
        )}
      </section>

      {/* Contributors Grid */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1a1a1a] rounded-xl p-5 animate-pulse"
                style={{ boxShadow: cardShadow }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#f5f5f5] dark:bg-white/8" />
                  <div className="flex-1">
                    <div className="h-4 w-28 rounded bg-[#f5f5f5] dark:bg-white/8 mb-2" />
                    <div className="h-3 w-20 rounded bg-[#f5f5f5] dark:bg-white/8" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : contributors.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 bg-[#f5f5f5] dark:bg-white/5">
              <svg className="w-6 h-6 text-[#a3a3a3]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <p className="text-[15px] font-semibold text-[#242424] dark:text-white">No contributors yet</p>
            <p className="text-[13px] text-[#737373] mt-1">Check back soon!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {Array.from(grouped.entries()).map(([letter, group]) => (
              <div key={letter}>
                {/* Letter divider */}
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#a3a3a3] dark:text-[#525252]">
                    {letter}
                  </span>
                  <div className="flex-1 h-px bg-[#f5f5f5] dark:bg-white/5" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {group.map((contributor, idx) => {
                    const color = nameToColor(contributor.name);
                    return (
                      <div
                        key={contributor.id}
                        className="group bg-white dark:bg-[#1a1a1a] rounded-xl p-4 transition-all duration-200 hover:translate-y-[-2px] animate-fade-in-up"
                        style={{
                          boxShadow: cardShadow,
                          animationDelay: `${idx * 30}ms`,
                        }}
                      >
                        <div className="flex items-center gap-3">
                          {/* Avatar */}
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 transition-transform duration-200 group-hover:scale-110"
                            style={{ backgroundColor: color.bg, color: color.text }}
                          >
                            {getInitials(contributor.name)}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-semibold text-[#242424] dark:text-white truncate">
                              {contributor.name}
                            </p>
                            {(contributor.department || contributor.course) && (
                              <p className="text-[11px] text-[#737373] mt-0.5 truncate">
                                {[contributor.course, contributor.department].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </div>

                          {/* Thank you icon */}
                          <svg
                            className="w-4 h-4 text-[#d4d4d4] dark:text-[#525252] group-hover:text-[#242424] dark:group-hover:text-white transition-colors shrink-0"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Thank you note at bottom */}
        {!isLoading && contributors.length > 0 && (
          <div className="mt-16 text-center">
            <div
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#f5f5f5] dark:bg-white/5 text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3]"
              style={{ boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              Thank you for making education accessible to all
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
