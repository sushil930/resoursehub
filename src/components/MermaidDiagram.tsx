"use client";

import { useEffect, useId, useState } from "react";

type MermaidTheme = "default" | "dark";

interface MermaidDiagramProps {
  code: string;
}

function getThemeFromDocument(): MermaidTheme {
  if (typeof document === "undefined") return "default";
  return document.documentElement.classList.contains("dark") ? "dark" : "default";
}

export default function MermaidDiagram({ code }: MermaidDiagramProps) {
  const chartId = useId().replace(/[:]/g, "");
  const [theme, setTheme] = useState<MermaidTheme>(getThemeFromDocument);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setTheme(getThemeFromDocument());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderMermaid() {
      try {
        const mermaid = (await import("mermaid")).default;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme,
        });

        const renderId = `mermaid-${chartId}-${theme}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const result = await mermaid.render(renderId, code);

        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to render Mermaid diagram:", err);
          setSvg("");
          setError("Could not render this diagram. Showing source instead.");
        }
      }
    }

    renderMermaid();

    return () => {
      cancelled = true;
    };
  }, [chartId, code, theme]);

  return (
    <div className="not-prose my-6 rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-slate-950/50 p-4 overflow-x-auto">
      {error ? (
        <>
          <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-2">{error}</p>
          <pre className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">{code}</pre>
        </>
      ) : svg ? (
        <div
          className="[&>svg]:max-w-full [&>svg]:h-auto [&>svg]:mx-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">Rendering diagram...</p>
      )}
    </div>
  );
}
