"use client";

import { isValidElement, useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  DocumentTextIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { getPaper, incrementDownloadCount } from "@/lib/db";
import { Paper } from "@/lib/types";
import { downloadPaperAsPdf } from "@/lib/pdf";
import { useToast } from "@/components/Toast";
import PublicShell from "@/components/PublicShell";
import MermaidDiagram from "@/components/MermaidDiagram";
import { PaperDetailSkeleton } from "@/components/LoadingSkeletons";

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
}

const MERMAID_START_RE =
  /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|quadrantChart|requirementDiagram|block-beta|kanban|architecture)\b/;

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

export default function PaperDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!id) return;
    getPaper(id)
      .then((data) => {
        setPaper(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const handleDownloadPDF = async () => {
    if (!paper) return;
    setDownloadingPdf(true);
    try {
      await downloadPaperAsPdf(paper);
      await incrementDownloadCount(paper.id);
      setPaper((prev) =>
        prev ? { ...prev, downloads: prev.downloads + 1 } : prev
      );
      showToast("PDF downloaded successfully", "success");
    } catch (error) {
      console.error("PDF generation failed:", error);
      showToast("Failed to generate PDF. Please try again.", "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSolveWithGemini = async () => {
    if (!paper || !paper.content) return;
    const prompt = `Can you please solve this exam paper? Please provide step-by-step solutions for each question:\n\n${paper.content}`;
    try {
      await navigator.clipboard.writeText(prompt);
      showToast(
        "Prompt copied! Paste it into Gemini to get solutions.",
        "success"
      );
      window.open("https://gemini.google.com/app", "_blank");
    } catch (err) {
      console.error("Failed to copy prompt:", err);
      showToast("Failed to copy prompt. Please try again.", "error");
    }
  };

  return (
    <PublicShell>
      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={5} maxWidth={1200} width="100%" className="mx-auto">
          <HStack>
            <Button
              label="Back to results"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowLeftIcon} size="sm" />}
              onClick={() => router.back()}
            />
          </HStack>

          {loading ? (
            <PaperDetailSkeleton />
          ) : !paper ? (
            <Card padding={6} elevation="low">
              <EmptyState
                title="Paper not found"
                description="The requested document could not be found or has been removed."
                icon={
                  <Icon icon={DocumentTextIcon} size="lg" color="secondary" />
                }
                actions={
                  <Button label="Go to Homepage" variant="primary" href="/" />
                }
              />
            </Card>
          ) : (
            <StackItem className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
              <Card padding={6} elevation="low">
                <VStack gap={5}>
                  <VStack gap={3} as="header">
                    <HStack gap={2} wrap="wrap" vAlign="center">
                      {paper.examType && (
                        <Token
                          label={paper.examType}
                          size="sm"
                          color={
                            paper.examType === "End Semester" ? "blue" : "default"
                          }
                        />
                      )}
                      <Text type="supporting" color="secondary">
                        {formatYear(paper.year)}
                      </Text>
                      {paper.courseCode?.trim() && (
                        <Token
                          label={`Code: ${paper.courseCode}`}
                          size="sm"
                          color="gray"
                        />
                      )}
                    </HStack>

                    <Heading level={1} wordBreak="break-word">
                      {paper.title}
                    </Heading>

                    <Text type="supporting" color="secondary">
                      {[
                        paper.subject,
                        paper.department,
                        `Semester ${paper.semester}`,
                        paper.courseType,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                  </VStack>

                  <Divider />

                  <section
                    id="paper-content-area"
                    className="paper-prose prose max-w-none break-words"
                  >
                    {paper.content ? (
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                          pre({ children, ...props }) {
                            const mermaidCode = extractMermaidCode(children);
                            if (mermaidCode) {
                              return <MermaidDiagram code={mermaidCode} />;
                            }
                            return <pre {...props}>{children}</pre>;
                          },
                          table: ({ children, ...props }) => (
                            <StackItem className="my-5 overflow-x-auto rounded-lg border border-[var(--color-border)]">
                              <table
                                className="min-w-full divide-y divide-[var(--color-border)] text-sm border-collapse"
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
                          tr: ({ children, ...props }) => (
                            <tr {...props}>{children}</tr>
                          ),
                          th: ({ children, ...props }) => (
                            <th
                              className="px-4 py-3 text-left font-semibold text-[var(--color-text-primary)] text-xs uppercase tracking-wider"
                              {...props}
                            >
                              {children}
                            </th>
                          ),
                          td: ({ children, ...props }) => (
                            <td
                              className="px-4 py-2.5 text-[var(--color-text-secondary)] text-sm align-top"
                              {...props}
                            >
                              {children}
                            </td>
                          ),
                        }}
                      >
                        {paper.content}
                      </ReactMarkdown>
                    ) : (
                      <Card variant="muted" padding={6}>
                        <Text color="secondary">
                          Markdown content has not been generated for this paper yet.
                        </Text>
                      </Card>
                    )}
                  </section>
                </VStack>
              </Card>

              <StackItem className="xl:sticky xl:top-20">
                <Card padding={5} elevation="low">
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Paper Tools</Heading>
                      <Text type="supporting" color="secondary">
                        Download this paper as PDF or copy a solver prompt in one click.
                      </Text>
                    </VStack>

                    <VStack gap={2}>
                      <Button
                        label="Solve with Gemini"
                        variant="secondary"
                        width="100%"
                        icon={<Icon icon={SparklesIcon} size="sm" />}
                        isDisabled={!paper.content}
                        onClick={handleSolveWithGemini}
                      />
                      <Button
                        label={downloadingPdf ? "Generating PDF…" : "Download PDF"}
                        variant="primary"
                        width="100%"
                        icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
                        isLoading={downloadingPdf}
                        onClick={handleDownloadPDF}
                      />
                    </VStack>

                    <Divider />

                    <MetadataList title="Quick Info" columns="single">
                      <MetadataListItem label="Exam Type">
                        {paper.examType}
                      </MetadataListItem>
                      <MetadataListItem label="Year">
                        {formatYear(paper.year)}
                      </MetadataListItem>
                      <MetadataListItem label="Course">
                        {paper.courseType}
                      </MetadataListItem>
                      <MetadataListItem label="Semester">
                        {String(paper.semester)}
                      </MetadataListItem>
                    </MetadataList>

                    <Divider />

                    <VStack gap={3}>
                      <Heading level={3}>Topics</Heading>
                      {paper.topics?.length ? (
                        <HStack gap={1.5} wrap="wrap">
                          {paper.topics.map((topic) => (
                            <Token key={topic} label={topic} size="sm" />
                          ))}
                        </HStack>
                      ) : (
                        <Text type="supporting" color="secondary">
                          No topics added yet.
                        </Text>
                      )}
                    </VStack>
                  </VStack>
                </Card>
              </StackItem>
            </StackItem>
          )}
        </VStack>
      </Section>
    </PublicShell>
  );
}
