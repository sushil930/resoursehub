"use client";

import { useState } from "react";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Code } from "@astryxdesign/core/Code";
import { Token } from "@astryxdesign/core/Token";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowDownTrayIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import { BookmarkIcon as BookmarkSolidIcon } from "@heroicons/react/24/solid";
import { Paper } from "@/lib/types";
import { incrementDownloadCount } from "@/lib/db";
import { downloadPaperAsPdf } from "@/lib/pdf";
import { useToast } from "@/components/Toast";

interface PaperCardProps {
  paper: Paper;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  listView: boolean;
  index: number;
}

function formatDownloads(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toString();
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
}

export default function PaperCard({
  paper,
  bookmarked,
  onToggleBookmark,
  listView,
}: PaperCardProps) {
  const courseCode = (paper.courseCode || "").trim();
  const departmentLabel = (paper.department || "").trim();
  const topics = paper.topics ?? [];
  const [downloadBump, setDownloadBump] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const { showToast } = useToast();

  const handleDownloadClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (downloading) return;
    setDownloading(true);

    try {
      await downloadPaperAsPdf(paper);
      try {
        await incrementDownloadCount(paper.id);
        setDownloadBump((prev) => prev + 1);
      } catch (counterErr) {
        console.warn("Could not increment download counter:", counterErr);
      }
      showToast("PDF downloaded", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to download PDF. Please try again", "error");
    } finally {
      setDownloading(false);
    }
  };

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleBookmark();
  };

  const semesterLabel =
    typeof paper.semester === "number" && Number.isFinite(paper.semester)
      ? `Sem ${paper.semester}`
      : null;

  const metaLine = [
    departmentLabel,
    paper.courseType,
    semesterLabel,
    formatYear(paper.year),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <ClickableCard
      label={`View ${paper.title}`}
      href={`/papers/${paper.id}`}
      padding={4}
      elevation="low"
      height={listView ? undefined : "100%"}
    >
      <VStack
        gap={3}
        height={listView ? undefined : "100%"}
        vAlign="between"
      >
        <VStack gap={2}>
          <HStack hAlign="between" vAlign="center" gap={2}>
            <HStack gap={2} vAlign="center" wrap="wrap">
              {paper.examType && (
                <Text
                  type="supporting"
                  weight="medium"
                  color={paper.examType === "End Semester" ? "accent" : "secondary"}
                >
                  {paper.examType}
                </Text>
              )}
              {courseCode && <Code color="secondary">{courseCode}</Code>}
            </HStack>

            <IconButton
              label={bookmarked ? "Remove bookmark" : "Save paper"}
              tooltip={bookmarked ? "Saved" : "Save paper"}
              variant="ghost"
              size="sm"
              icon={
                <Icon
                  icon={bookmarked ? BookmarkSolidIcon : BookmarkIcon}
                  color={bookmarked ? "accent" : "secondary"}
                />
              }
              onClick={handleBookmarkClick}
            />
          </HStack>

          <Heading level={3} maxLines={2}>
            {paper.title}
          </Heading>

          <Text type="supporting" color="secondary" hasTabularNumbers>
            {metaLine}
          </Text>

          {topics.length > 0 && (
            <HStack gap={1.5} wrap="wrap" vAlign="center" paddingBlockStart={1}>
              {topics.slice(0, 2).map((topic) => (
                <Token key={topic} label={topic} size="sm" />
              ))}
              {topics.length > 2 && (
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  +{topics.length - 2}
                </Text>
              )}
            </HStack>
          )}
        </VStack>

        <VStack gap={3}>
          <Divider />
          <HStack hAlign="between" vAlign="center" gap={3}>
            <StackItem>
              <HStack gap={1.5} vAlign="center">
                <Icon icon={ArrowDownTrayIcon} size="sm" color="secondary" />
                <Text type="supporting" color="secondary" hasTabularNumbers>
                  {formatDownloads((paper.downloads ?? 0) + downloadBump)}
                </Text>
              </HStack>
            </StackItem>

            <Button
              label={downloading ? "Generating" : "Download"}
              variant="primary"
              size="sm"
              isLoading={downloading}
              icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
              onClick={handleDownloadClick}
            />
          </HStack>
        </VStack>
      </VStack>
    </ClickableCard>
  );
}
