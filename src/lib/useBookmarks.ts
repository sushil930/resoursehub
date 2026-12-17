import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "ggv_pyq_bookmarks";
const BOOKMARKS_EVENT = "ggv-bookmarks-change";
const EMPTY_BOOKMARKS = new Set<string>();

let cachedRaw: string | null = null;
let cachedSet: Set<string> = EMPTY_BOOKMARKS;

function getBookmarksSnapshot(): Set<string> {
  if (typeof window === "undefined") return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSet;
    cachedRaw = raw;
    if (!raw) {
      cachedSet = EMPTY_BOOKMARKS;
      return cachedSet;
    }
    const parsed = JSON.parse(raw);
    cachedSet = Array.isArray(parsed)
      ? new Set(parsed.filter((id): id is string => typeof id === "string"))
      : EMPTY_BOOKMARKS;
    return cachedSet;
  } catch (err) {
    console.error("Failed to load bookmarks", err);
    return EMPTY_BOOKMARKS;
  }
}

function getServerBookmarksSnapshot(): Set<string> {
  return EMPTY_BOOKMARKS;
}

function subscribeBookmarks(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(BOOKMARKS_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(BOOKMARKS_EVENT, handler);
  };
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getServerBookmarksSnapshot
  );

  const toggleBookmark = useCallback((id: string) => {
    const current = getBookmarksSnapshot();
    const next = new Set(current);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    const serialized = JSON.stringify(Array.from(next));
    cachedRaw = serialized;
    cachedSet = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch (err) {
      console.error("Failed to save bookmarks", err);
    }
    window.dispatchEvent(new Event(BOOKMARKS_EVENT));
  }, []);

  return { bookmarks, toggleBookmark };
}
