import { useState, useEffect, useCallback } from "react";

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const stored = localStorage.getItem("ggv_pyq_bookmarks");
      if (stored) {
        setBookmarks(new Set(JSON.parse(stored)));
      }
    } catch (err) {
      console.error("Failed to load bookmarks", err);
    }
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem("ggv_pyq_bookmarks", JSON.stringify(Array.from(next)));
      } catch (err) {
        console.error("Failed to save bookmarks", err);
      }
      return next;
    });
  }, []);

  return { bookmarks, toggleBookmark };
}
