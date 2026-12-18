"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Code } from "@astryxdesign/core/Code";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  DocumentDuplicateIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { getPaper, incrementDownloadCount } from "@/lib/db";
import { Paper } from "@/lib/types";
import { downloadPaperAsPdf } from "@/lib/pdf";
import { useToast } from "@/components/Toast";
import PublicShell from "@/components/PublicShell";
import { PaperMarkdown } from "@/components/PaperMarkdown";
import { PaperDetailSkeleton } from "@/components/LoadingSkeletons";

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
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
      try {
        await incrementDownloadCount(paper.id);
        setPaper((prev) =>
          prev ? { ...prev, downloads: (prev.downloads ?? 0) + 1 } : prev
        );
      } catch (counterErr) {
        console.warn("Could not increment download counter:", counterErr);
      }
      showToast("PDF downloaded", "success");
    } catch (error) {
      console.error("PDF generation failed:", error);
      showToast("Failed to generate PDF. Please try again", "error");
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
        "Prompt copied — paste into Gemini",
        "success"
      );
      window.open(
        "https://gemini.google.com/app",
        "_blank",
        "noopener,noreferrer"
      );
    } catch (err) {
      console.error("Failed to copy prompt:", err);
      showToast("Failed to copy prompt. Please try again.", "error");
    }
  };

  return (
    <PublicShell>
      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={5} width="100%">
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
                        <Text
                          type="supporting"
                          weight="medium"
                          color={
                            paper.examType === "End Semester"
                              ? "accent"
                              : "secondary"
                          }
                        >
                          {paper.examType}
                        </Text>
                      )}
                      <Text type="supporting" color="secondary" hasTabularNumbers>
                        {formatYear(paper.year)}
                      </Text>
                      {paper.courseCode?.trim() && (
                        <Code color="secondary">{paper.courseCode.trim()}</Code>
                      )}
                    </HStack>

                    <Heading level={1} wordBreak="break-word">
                      {paper.title}
                    </Heading>

                    <Text type="supporting" color="secondary" hasTabularNumbers>
                      {[
                        paper.subject,
                        paper.department,
                        typeof paper.semester === "number" &&
                        Number.isFinite(paper.semester)
                          ? `Semester ${paper.semester}`
                          : null,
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
                    <PaperMarkdown content={paper.content} />
                  </section>
                </VStack>
              </Card>

              <StackItem className="xl:sticky xl:top-20">
                <Card padding={5} elevation="low">
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={2}>Paper Tools</Heading>
                      <Text type="supporting" color="secondary">
                        Export a print-ready PDF or copy the paper text for Gemini
                      </Text>
                    </VStack>

                    <VStack gap={2}>
                      <Button
                        label="Copy Prompt for Gemini"
                        variant="secondary"
                        width="100%"
                        icon={<Icon icon={DocumentDuplicateIcon} size="sm" />}
                        isDisabled={!paper.content}
                        onClick={handleSolveWithGemini}
                      />
                      <Button
                        label={downloadingPdf ? "Generating PDF" : "Download PDF"}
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
                        {paper.examType || "—"}
                      </MetadataListItem>
                      <MetadataListItem label="Year">
                        {formatYear(paper.year)}
                      </MetadataListItem>
                      <MetadataListItem label="Course">
                        {paper.courseType || "—"}
                      </MetadataListItem>
                      <MetadataListItem label="Semester">
                        {typeof paper.semester === "number" &&
                        Number.isFinite(paper.semester)
                          ? String(paper.semester)
                          : "—"}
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
