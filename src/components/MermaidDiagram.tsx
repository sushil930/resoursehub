"use client";

import { useEffect, useId, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { useThemeMode } from "@/components/AppProviders";
import { renderMermaidQueued } from "@/lib/mermaid-queue";

type MermaidTheme = "default" | "dark";

interface MermaidDiagramProps {
  code: string;
}

export default function MermaidDiagram({ code }: MermaidDiagramProps) {
  const chartId = useId().replace(/[:]/g, "");
  const { isDark } = useThemeMode();
  const theme: MermaidTheme = isDark ? "dark" : "default";
  const [svg, setSvg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const svgContainerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderMermaid() {
      try {
        const renderId = `mermaid-${chartId}-${theme}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const result = await renderMermaidQueued(renderId, code, {
          theme,
          htmlLabels: true,
        });
        const sanitizedSvg = DOMPurify.sanitize(result.svg, {
          USE_PROFILES: { svg: true, svgFilters: true },
          ADD_TAGS: ["foreignObject"],
        });

        if (!cancelled) {
          setSvg(sanitizedSvg);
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

  useEffect(() => {
    if (svgContainerRef.current) {
      svgContainerRef.current.innerHTML = svg;
    }
  }, [svg]);

  return (
    <VStack className="not-prose mermaid-diagram-wrap">
      <Card variant="muted" padding={4}>
        {error ? (
          <VStack gap={2}>
            <Text type="supporting" weight="semibold">
              {error}
            </Text>
            <pre className="text-xs whitespace-pre-wrap overflow-x-auto">{code}</pre>
          </VStack>
        ) : svg ? (
          <StackItem
            ref={svgContainerRef}
            className="mermaid-diagram-svg overflow-x-auto"
          />
        ) : (
          <Text type="supporting" color="secondary">
            Rendering diagram…
          </Text>
        )}
      </Card>
    </VStack>
  );
}
