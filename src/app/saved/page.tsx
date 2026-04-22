"use client";

import { useState, useEffect } from "react";
import { Paper } from "@/lib/types";
import { getAllPapers } from "@/lib/db";
import { useBookmarks } from "@/lib/useBookmarks";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PaperCard from "@/components/PaperCard";
import Link from "next/link";

export default function SavedPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [papersList, setPapersList] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { bookmarks, toggleBookmark } = useBookmarks();
  const [search, setSearch] = useState("");

  useEffect(() => {
    getAllPapers()
      .then((data) => {
        setPapersList(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark", !darkMode);
  };

  const savedPapers = papersList.filter(p => bookmarks.has(p.id));
  const filteredPapers = savedPapers.filter(p => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return p.title.toLowerCase().includes(q) || 
           p.department.toLowerCase().includes(q) ||
           p.topics.some(t => t.toLowerCase().includes(q));
  });

  return (
    <>
      <Navbar search={search} onSearchChange={setSearch} darkMode={darkMode} onToggleDark={toggleDarkMode} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-[104px] pb-20 min-h-screen animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-display-sm text-slate-900 dark:text-[rgba(240,238,234,0.92)] mb-2">
            Saved Papers
          </h1>
          <p className="text-warm-500 text-sm">
            Access your bookmarked question papers for quick reference.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          </div>
        ) : filteredPapers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredPapers.map((paper, i) => (
              <PaperCard
                key={paper.id}
                paper={paper}
                bookmarked={true}
                onToggleBookmark={() => toggleBookmark(paper.id)}
                listView={false}
                index={i}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-[#14161a] rounded-xl shadow-card border border-black/5 dark:border-white/10 mt-8">
            <div className="w-16 h-16 mx-auto mb-4 text-amber-400 bg-amber-50 dark:bg-amber-900/10 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold tracking-heading text-slate-900 dark:text-white mb-2">
              {savedPapers.length > 0 ? "No matches found" : "No saved papers yet"}
            </h2>
            <p className="text-warm-500 mb-6 max-w-sm mx-auto">
              {savedPapers.length > 0 
                ? "Try adjusting your search to find what you're looking for." 
                : "You haven't bookmarked any papers. Click the bookmark icon on any paper to save it here."}
            </p>
            {savedPapers.length > 0 ? (
              <button
                onClick={() => setSearch("")}
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors font-medium text-sm shadow-card-hover inline-block cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <Link
                href="/"
                className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors font-medium text-sm shadow-card-hover inline-block"
              >
                Browse Papers
              </Link>
            )}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
