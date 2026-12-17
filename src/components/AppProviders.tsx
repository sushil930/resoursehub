"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import NextLink from "next/link";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { VStack } from "@astryxdesign/core/VStack";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import { ToastProvider } from "@/components/Toast";

export type ThemeMode = "light" | "dark";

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

function applyDocumentTheme(next: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.dataset.theme = next;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");

  useEffect(() => {
    const saved = window.localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial: ThemeMode =
      saved === "dark" || (!saved && prefersDark) ? "dark" : "light";
    setModeState(initial);
    applyDocumentTheme(initial);
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    applyDocumentTheme(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", next);
    }
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyDocumentTheme(next);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("theme", next);
      }
      return next;
    });
  }, []);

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
