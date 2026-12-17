import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Divider } from "@astryxdesign/core/Divider";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";

function formatYear(year: number | null): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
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
  semester: number;
  topics: string[];
  content: string;
}) {
  return (
    <VStack gap={5} width="100%">
      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <VStack gap={3} as="header">
            <HStack gap={2} wrap="wrap" vAlign="center">
              {examType && (
                <Token
                  label={examType}
                  size="sm"
                  color={examType === "End Semester" ? "blue" : "default"}
                />
              )}
              <Text type="supporting" color="secondary">
                {formatYear(year)}
              </Text>
              {courseCode?.trim() && (
                <Token label={`Code: ${courseCode}`} size="sm" color="gray" />
              )}
            </HStack>

            <Heading level={2} wordBreak="break-word">
              {title || "Paper Title"}
            </Heading>

            <Text type="supporting" color="secondary">
              {[
                subject || "Subject",
                department || "Department",
                `Semester ${semester}`,
                courseType || "Course Type",
              ].join(" · ")}
            </Text>
          </VStack>

          <Divider />

          <section className="paper-prose prose prose-sm max-w-none break-words">
            {content ? (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  table: ({ children, ...props }) => (
                    <StackItem className="my-4 overflow-x-auto rounded-lg border border-[var(--color-border)]">
                      <table
                        className="min-w-full divide-y divide-[var(--color-border)] text-xs border-collapse"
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
                      className="px-3.5 py-2.5 text-left font-semibold text-[var(--color-text-primary)] text-[11px] uppercase tracking-wider"
                      {...props}
                    >
                      {children}
                    </th>
                  ),
                  td: ({ children, ...props }) => (
                    <td
                      className="px-3.5 py-2 text-[var(--color-text-secondary)] text-xs align-top"
                      {...props}
                    >
                      {children}
                    </td>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            ) : (
              <Card variant="muted" padding={5}>
                <Text type="supporting" color="secondary">
                  Markdown content will appear here.
                </Text>
              </Card>
            )}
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
              {String(semester)}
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
