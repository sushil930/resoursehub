"use client";

import { isValidElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { Card } from "@astryxdesign/core/Card";
import { StackItem } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import MermaidDiagram from "@/components/MermaidDiagram";

const MERMAID_START_RE =
  /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|quadrantChart|requirementDiagram|block-beta|kanban|architecture)\b/;

const paperSanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [
      ...(defaultSchema.attributes?.code ?? []),
      ["className", /^language-./, "math-inline", "math-display"],
    ],
  },
};

function extractMermaidCode(blockChildren: ReactNode): string | null {
  if (
    !isValidElement<{ className?: string; children?: ReactNode }>(blockChildren)
  ) {
    return null;
  }

  const className = blockChildren.props.className ?? "";
  const rawCode = String(blockChildren.props.children ?? "").replace(/\n$/, "");
  const language = className.startsWith("language-")
    ? className.slice("language-".length)
    : "";
  const firstLine = rawCode.split("\n")[0].trim();

  if (language === "mermaid") return rawCode;
  if (MERMAID_START_RE.test(firstLine)) return rawCode;
  if (language && MERMAID_START_RE.test(language)) {
    return `${language}\n${rawCode}`;
  }

  return null;
}

interface PaperMarkdownProps {
  content?: string;
  compact?: boolean;
  emptyMessage?: string;
}

export function PaperMarkdown({
  content,
  compact = false,
  emptyMessage = "Markdown content has not been generated for this paper yet.",
}: PaperMarkdownProps) {
  if (!content) {
    return (
      <Card variant="muted" padding={compact ? 5 : 6}>
        <Text type={compact ? "supporting" : "body"} color="secondary">
          {emptyMessage}
        </Text>
      </Card>
    );
  }

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[
        rehypeRaw,
        [rehypeSanitize, paperSanitizeSchema],
        rehypeKatex,
      ]}
      components={{
        pre({ children, ...props }) {
          const mermaidCode = extractMermaidCode(children);
          if (mermaidCode) {
            return <MermaidDiagram code={mermaidCode} />;
          }
          return <pre {...props}>{children}</pre>;
        },
        table: ({ children, ...props }) => (
          <StackItem
            className={`${compact ? "my-4" : "my-5"} overflow-x-auto rounded-lg border border-[var(--color-border)]`}
          >
            <table
              className={`min-w-full divide-y divide-[var(--color-border)] ${compact ? "text-xs" : "text-sm"} border-collapse`}
              {...props}
            >
              {children}
            </table>
          </StackItem>
        ),
        thead: ({ children, ...props }) => (
          <thead
            className="bg-[var(--color-background-muted)] border-b border-[var(--color-border)] font-semibold"
            {...props}
          >
            {children}
          </thead>
        ),
        tbody: ({ children, ...props }) => (
          <tbody
            className="divide-y divide-[var(--color-border)] bg-[var(--color-background-surface)]"
            {...props}
          >
            {children}
          </tbody>
        ),
        tr: ({ children, ...props }) => <tr {...props}>{children}</tr>,
        th: ({ children, ...props }) => (
          <th
            className={`${
              compact
                ? "px-3.5 py-2.5 text-xs"
                : "px-4 py-3 text-xs"
            } text-left font-medium text-[var(--color-text-primary)]`}
            {...props}
          >
            {children}
          </th>
        ),
        td: ({ children, ...props }) => (
          <td
            className={`${
              compact ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-sm"
            } text-[var(--color-text-secondary)] align-top`}
            {...props}
          >
            {children}
          </td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
