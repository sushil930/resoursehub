"use client";

import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { List, ListItem } from "@astryxdesign/core/List";
import { Icon } from "@astryxdesign/core/Icon";
import { ClockIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { Paper } from "@/lib/types";

interface SidebarProps {
  papers: Paper[];
  onSearch: (query: string) => void;
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
}

export default function Sidebar({ papers, onSearch }: SidebarProps) {
  const recent = [...papers]
    .sort(
      (a, b) =>
        new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
    )
    .slice(0, 5);

  return (
    <Card padding={4} elevation="low">
      <VStack gap={3}>
        <HStack gap={2} vAlign="center">
          <Icon icon={ClockIcon} size="sm" color="secondary" />
          <Heading level={2}>
            Recently Added
          </Heading>
        </HStack>

        <List density="compact" hasDividers edge="flush">
          {recent.map((p) => (
            <ListItem
              key={p.id}
              label={p.title}
              description={`${p.examType} · ${formatYear(p.year)}`}
              startContent={
                <Icon icon={DocumentTextIcon} size="sm" color="secondary" />
              }
              onClick={() => onSearch(p.subject)}
            />
          ))}
        </List>
      </VStack>
    </Card>
  );
}
