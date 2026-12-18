"use client";

import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { List, ListItem } from "@astryxdesign/core/List";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Icon } from "@astryxdesign/core/Icon";
import { DocumentTextIcon, PlusIcon } from "@heroicons/react/24/outline";
import { useAdminPapers } from "@/lib/admin-context";

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub: string;
}) {
  return (
    <Card padding={5} elevation="low">
      <VStack gap={2}>
        <Text type="supporting" color="secondary" weight="medium">
          {label}
        </Text>
        <Text as="p" size="2xl" weight="semibold" hasTabularNumbers>
          {value}
        </Text>
        <Text type="supporting" color="secondary">
          {sub}
        </Text>
      </VStack>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { papers } = useAdminPapers();

  const active = papers.filter((p) => p.status === "active");
  const archived = papers.filter((p) => p.status === "archived");
  const totalDl = papers.reduce((s, p) => s + (p.downloads ?? 0), 0);

  const deptMap: Record<string, number> = {};
  active.forEach((p) => {
    const dept = (p.department || "").trim();
    if (!dept) return;
    deptMap[dept] = (deptMap[dept] || 0) + 1;
  });
  const deptEntries = Object.entries(deptMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxDept = deptEntries[0]?.[1] ?? 1;

  const recent = [...papers]
    .sort(
      (a, b) =>
        new Date(b.addedDate || 0).getTime() -
        new Date(a.addedDate || 0).getTime()
    )
    .slice(0, 5);

  const formatDownloads = (n: number) =>
    n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : n.toString();

  return (
    <VStack gap={6} width="100%">
      <HStack hAlign="between" vAlign="end" wrap="wrap" gap={4}>
        <VStack gap={1}>
          <Heading level={1}>Dashboard</Heading>
          <Text color="secondary">
            Overview of all papers in the GGV PYQ Hub
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button
            label="Manage Papers"
            variant="secondary"
            href="/admin/papers"
          />
          <Button
            label="Upload New Paper"
            variant="primary"
            href="/admin/upload"
            icon={<Icon icon={PlusIcon} size="sm" />}
          />
        </HStack>
      </HStack>

      <Grid columns={{ minWidth: 200, max: 4, repeat: "fit" }} gap={4}>
        <StatCard
          label="Total Papers"
          value={papers.length}
          sub="All uploads"
        />
        <StatCard
          label="Active"
          value={active.length}
          sub="Published on site"
        />
        <StatCard
          label="Archived"
          value={archived.length}
          sub="Hidden from public"
        />
        <StatCard
          label="Total Downloads"
          value={formatDownloads(totalDl)}
          sub="Across all papers"
        />
      </Grid>

      <StackItem className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-5 items-start">
        <Card padding={5} elevation="low">
          <VStack gap={4}>
            <HStack hAlign="between" vAlign="center">
              <Heading level={2}>Papers by Department</Heading>
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {active.length} active
              </Text>
            </HStack>
            {deptEntries.length === 0 ? (
              <Text type="supporting" color="secondary">
                No active papers yet
              </Text>
            ) : (
              <VStack gap={3}>
                {deptEntries.map(([dept, count], index) => (
                  <ProgressBar
                    key={dept}
                    label={dept}
                    value={count}
                    max={maxDept}
                    variant={index === 0 ? "accent" : "neutral"}
                    hasValueLabel
                    formatValueLabel={(val) => `${val}`}
                  />
                ))}
              </VStack>
            )}
          </VStack>
        </Card>

        <Card padding={5} elevation="low">
          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center">
              <Heading level={2}>Recently Added</Heading>
              <Link href="/admin/papers">View all</Link>
            </HStack>

            {recent.length === 0 ? (
              <Text type="supporting" color="secondary">
                No papers uploaded yet
              </Text>
            ) : (
              <List density="compact" hasDividers edge="flush">
                {recent.map((p) => (
                  <ListItem
                    key={p.id}
                    label={p.title}
                    description={[p.department, p.addedDate].filter(Boolean).join(" · ")}
                    href={`/admin/upload?id=${p.id}`}
                    startContent={
                      <Icon icon={DocumentTextIcon} size="sm" color="secondary" />
                    }
                    endContent={
                      <HStack gap={1.5} vAlign="center">
                        <StatusDot
                          variant={p.status === "active" ? "success" : "warning"}
                          label={p.status}
                        />
                        <Text type="supporting" color="secondary">
                          {p.status}
                        </Text>
                      </HStack>
                    }
                  />
                ))}
              </List>
            )}
          </VStack>
        </Card>
      </StackItem>
    </VStack>
  );
}
