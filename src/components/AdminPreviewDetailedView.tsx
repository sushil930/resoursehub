import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Code } from "@astryxdesign/core/Code";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { PaperMarkdown } from "@/components/PaperMarkdown";

function formatYear(year: number | null): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
}

function formatSemester(semester: number | null): string | null {
  return typeof semester === "number" && Number.isFinite(semester)
    ? `Semester ${semester}`
    : null;
}

export function AdminPreviewDetailedView({
  title,
  subject,
  department,
  examType,
  courseType,
  courseCode,
  year,
  semester,
  topics,
  content,
}: {
  title: string;
  subject: string;
  department: string;
  examType: string;
  courseType: string;
  courseCode: string;
  year: number | null;
  semester: number | null;
  topics: string[];
  content: string;
}) {
  const semesterLabel = formatSemester(semester);

  return (
    <VStack gap={5} width="100%">
      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <VStack gap={3} as="header">
            <HStack gap={2} wrap="wrap" vAlign="center">
              {examType && (
                <Text
                  type="supporting"
                  weight="medium"
                  color={examType === "End Semester" ? "accent" : "secondary"}
                >
                  {examType}
                </Text>
              )}
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {formatYear(year)}
              </Text>
              {courseCode?.trim() && (
                <Code color="secondary">{courseCode.trim()}</Code>
              )}
            </HStack>

            <Heading level={2} wordBreak="break-word">
              {title || "Paper Title"}
            </Heading>

            <Text type="supporting" color="secondary" hasTabularNumbers>
              {[
                subject || "Subject",
                department || "Department",
                semesterLabel,
                courseType || "Course Type",
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </VStack>

          <Divider />

          <section className="paper-prose prose prose-sm max-w-none break-words">
            <PaperMarkdown
              content={content}
              compact
              emptyMessage="Markdown content will appear here."
            />
          </section>
        </VStack>
      </Card>

      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <MetadataList title="Quick Info" columns="single">
            <MetadataListItem label="Exam Type">
              {examType || "—"}
            </MetadataListItem>
            <MetadataListItem label="Year">{formatYear(year)}</MetadataListItem>
            <MetadataListItem label="Course">
              {courseType || "—"}
            </MetadataListItem>
            <MetadataListItem label="Semester">
              {typeof semester === "number" && Number.isFinite(semester)
                ? String(semester)
                : "—"}
            </MetadataListItem>
          </MetadataList>

          <Divider />

          <VStack gap={2}>
            <Heading level={3}>Topics</Heading>
            {topics?.length ? (
              <HStack gap={1.5} wrap="wrap">
                {topics.map((topic) => (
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
    </VStack>
  );
}
