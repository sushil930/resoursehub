import DOMPurify from "dompurify";
import katex from "katex";
import { marked } from "marked";
import { renderMermaidQueued } from "./mermaid-queue";

const MERMAID_START_RE =
  /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|quadrantChart|requirementDiagram|block-beta|kanban|architecture)\b/;

const MATH_TOKEN_RE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;

function renderMathInContainer(container: HTMLElement): void {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let current = walker.nextNode();

  while (current) {
    if (current instanceof Text && current.nodeValue?.includes("$")) {
      const parentEl = current.parentElement;
      if (
        parentEl &&
        !parentEl.closest("pre, code, .mermaid-export-diagram, .katex")
      ) {
        textNodes.push(current);
      }
    }
    current = walker.nextNode();
  }

  for (const node of textNodes) {
    const text = node.nodeValue ?? "";
    MATH_TOKEN_RE.lastIndex = 0;
    if (!MATH_TOKEN_RE.test(text)) continue;

    MATH_TOKEN_RE.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = MATH_TOKEN_RE.exec(text)) !== null) {
      if (match.index > lastIndex) {
        fragment.appendChild(
          document.createTextNode(text.slice(lastIndex, match.index))
        );
      }

      const token = match[0];
      const isDisplay = token.startsWith("$$");
      const expr = token.slice(isDisplay ? 2 : 1, isDisplay ? -2 : -1).trim();

      const rendered = katex.renderToString(expr, {
        displayMode: isDisplay,
        output: "html",
        throwOnError: false,
      });

      const wrapper = document.createElement(isDisplay ? "div" : "span");
      wrapper.innerHTML = DOMPurify.sanitize(rendered);
      fragment.appendChild(wrapper);
      lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    }

    node.replaceWith(fragment);
  }
}

function extractMermaidCodeFromCodeElement(
  codeElement: HTMLElement
): string | null {
  const className = codeElement.className ?? "";
  const rawCode = (codeElement.textContent ?? "").replace(/\n$/, "");
  const languageMatch = className.match(/language-([\w-]+)/);
  const language = languageMatch?.[1] ?? "";
  const firstLine = rawCode.split("\n")[0].trim();

  if (language === "mermaid") return rawCode;
  if (MERMAID_START_RE.test(firstLine)) return rawCode;
  if (language && MERMAID_START_RE.test(language)) return `${language}\n${rawCode}`;

  return null;
}

export async function renderMarkdownForExport(markdown: string): Promise<string> {
  if (typeof document === "undefined") {
    return "";
  }

  const parsedHtml = await marked.parse(markdown, { gfm: true });
  const sanitizedHtml = DOMPurify.sanitize(parsedHtml);

  const container = document.createElement("div");
  container.innerHTML = sanitizedHtml;

  const codeElements = Array.from(
    container.querySelectorAll<HTMLElement>("pre > code")
  );

  if (codeElements.length) {
    const diagramBlocks = codeElements
      .map((codeElement) => {
        const mermaidCode = extractMermaidCodeFromCodeElement(codeElement);
        const preElement = codeElement.parentElement;

        if (!mermaidCode || !preElement) return null;
        return { mermaidCode, preElement };
      })
      .filter(
        (item): item is { mermaidCode: string; preElement: HTMLElement } =>
          Boolean(item)
      );

    for (const [index, diagram] of diagramBlocks.entries()) {
      try {
        const renderId = `export-mermaid-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 8)}`;
        const result = await renderMermaidQueued(renderId, diagram.mermaidCode, {
          theme: "default",
          fontFamily: "Arial, Helvetica, sans-serif",
          // html2canvas drops labels embedded as foreignObject; force SVG-native text for exports.
          htmlLabels: false,
          markdownAutoWrap: false,
        });

        const sanitizedSvg = DOMPurify.sanitize(result.svg, {
          USE_PROFILES: { svg: true, svgFilters: true },
        });

        const wrapper = document.createElement("div");
        wrapper.className = "mermaid-export-diagram";
        wrapper.innerHTML = sanitizedSvg;
        diagram.preElement.replaceWith(wrapper);
      } catch (error) {
        console.error("Failed to render Mermaid for export:", error);
      }
    }
  }

  renderMathInContainer(container);
  return container.innerHTML;
}
