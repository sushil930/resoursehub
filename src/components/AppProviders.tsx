"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import NextLink from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import { ToastProvider } from "@/components/Toast";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "theme";
const THEME_EVENT = "ggv-theme-change";

interface ThemeModeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (next: ThemeMode) => void;
  toggleMode: () => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue>({
  mode: "light",
  isDark: false,
  setMode: () => {},
  toggleMode: () => {},
});

export function useThemeMode() {
  return useContext(ThemeModeContext);
}

function getThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(THEME_EVENT, handler);
  media.addEventListener("change", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(THEME_EVENT, handler);
    media.removeEventListener("change", handler);
  };
}

function applyDocumentTheme(next: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.dataset.theme = next;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const mode = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    applyDocumentTheme(mode);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    applyDocumentTheme(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage quota errors
      }
      window.dispatchEvent(new Event(THEME_EVENT));
    }
  }, []);

  const toggleMode = useCallback(() => {
    const current = getThemeSnapshot();
    setMode(current === "dark" ? "light" : "dark");
  }, [setMode]);

  return (
    <ThemeModeContext.Provider
      value={{
        mode,
        isDark: mode === "dark",
        setMode,
        toggleMode,
      }}
    >
      <Theme theme={themes[defaultThemeSlug]} mode={mode}>
        <LinkProvider component={NextLink}>
          <ToastProvider>
            <VStack
              gap={0}
              hAlign="stretch"
              minHeight="100vh"
              className="bg-[var(--color-background-body)] text-[var(--color-text-primary)]"
            >
              {children}
            </VStack>
          </ToastProvider>
        </LinkProvider>
      </Theme>
    </ThemeModeContext.Provider>
  );
}
