"use client";

import { useState, useEffect, useMemo } from "react";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Avatar } from "@astryxdesign/core/Avatar";
import { List, ListItem } from "@astryxdesign/core/List";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Icon } from "@astryxdesign/core/Icon";
import { UsersIcon } from "@heroicons/react/24/outline";
import { getAllContributors, Contributor } from "@/lib/contributors";
import PublicShell from "@/components/PublicShell";

export default function ContributionsPage() {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllContributors()
      .then(setContributors)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const sortedContributors = useMemo(() => {
    return [...contributors].sort((a, b) => a.name.localeCompare(b.name));
  }, [contributors]);

  const departmentCount = useMemo(
    () =>
      new Set(
        contributors.map((c) => (c.department || "").trim()).filter(Boolean)
      ).size,
    [contributors]
  );

  return (
    <PublicShell>
      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={6} width="100%">
          <HStack hAlign="between" vAlign="end" wrap="wrap" gap={4}>
            <VStack gap={1} maxWidth={640}>
              <Heading level={1}>Contributors</Heading>
              <Text color="secondary">
                Students who shared previous year question papers for Guru Ghasidas Vishwavidyalaya peers
              </Text>
            </VStack>

            {!isLoading && contributors.length > 0 && (
              <Text type="supporting" color="secondary" hasTabularNumbers>
                {contributors.length} contributors
                {departmentCount > 0
                  ? ` · ${departmentCount} departments`
                  : ""}
              </Text>
            )}
          </HStack>

          {isLoading ? (
            <Card padding={4} elevation="low">
              <VStack gap={3}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <HStack key={i} gap={3} vAlign="center">
                    <Skeleton width={36} height={36} radius="rounded" index={i} />
                    <VStack gap={1.5} width="100%" maxWidth={260}>
                      <Skeleton width={160} height={16} radius={2} index={i} />
                      <Skeleton width={110} height={12} radius={2} index={i} />
                    </VStack>
                  </HStack>
                ))}
              </VStack>
            </Card>
          ) : contributors.length === 0 ? (
            <Card padding={6} elevation="low">
              <EmptyState
                title="No contributors yet"
                description="Check back soon"
                icon={<Icon icon={UsersIcon} size="lg" color="secondary" />}
              />
            </Card>
          ) : (
            <Card padding={0} elevation="low">
              <List density="balanced" hasDividers edge="padded">
                {sortedContributors.map((contributor) => {
                  const meta = [contributor.course, contributor.department]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <ListItem
                      key={contributor.id}
                      label={contributor.name}
                      startContent={<Avatar name={contributor.name} size="sm" />}
                      endContent={
                        meta ? (
                          <Text type="supporting" color="secondary">
                            {meta}
                          </Text>
                        ) : undefined
                      }
                    />
                  );
                })}
              </List>
            </Card>
          )}
        </VStack>
      </Section>
    </PublicShell>
  );
}
