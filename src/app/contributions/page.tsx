"use client";

import { useState, useEffect, useMemo } from "react";
import { Section } from "@astryxdesign/core/Section";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Token } from "@astryxdesign/core/Token";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Divider } from "@astryxdesign/core/Divider";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Icon } from "@astryxdesign/core/Icon";
import { HeartIcon, UsersIcon } from "@heroicons/react/24/outline";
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

  return (
    <PublicShell>
      <Section paddingBlock={8} paddingInline={6} variant="transparent">
        <VStack gap={8} maxWidth={1024} width="100%" className="mx-auto">
          <Center axis="horizontal">
            <VStack gap={4} hAlign="center" maxWidth={600}>
              <NavIcon icon={<Icon icon={HeartIcon} size="md" />} />
              <Heading level={1} justify="center">
                Our Contributors
              </Heading>
              <Text color="secondary" justify="center">
                This project wouldn&apos;t exist without the generous students who
                shared their question papers. Every name here represents someone
                who chose to help their peers succeed.
              </Text>

              {!isLoading && contributors.length > 0 && (
                <HStack gap={6} vAlign="center" paddingBlockStart={2}>
                  <VStack gap={0.5} hAlign="center">
                    <Heading level={2}>{contributors.length}</Heading>
                    <Text type="supporting" color="secondary">
                      Contributors
                    </Text>
                  </VStack>
                  <Divider orientation="vertical" />
                  <VStack gap={0.5} hAlign="center">
                    <Heading level={2}>∞</Heading>
                    <Text type="supporting" color="secondary">
                      Gratitude
                    </Text>
                  </VStack>
                </HStack>
              )}
            </VStack>
          </Center>

          {isLoading ? (
            <Grid columns={{ minWidth: 220, max: 3, repeat: "fill" }} gap={3}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} padding={4}>
                  <HStack gap={3} vAlign="center">
                    <Skeleton width={40} height={40} radius="rounded" index={i} />
                    <VStack gap={1.5} className="flex-1">
                      <Skeleton width={120} height={16} radius={2} index={i} />
                      <Skeleton width={90} height={12} radius={2} index={i} />
                    </VStack>
                  </HStack>
                </Card>
              ))}
            </Grid>
          ) : contributors.length === 0 ? (
            <Card padding={6}>
              <EmptyState
                title="No contributors yet"
                description="Check back soon!"
                icon={<Icon icon={UsersIcon} size="lg" color="secondary" />}
              />
            </Card>
          ) : (
            <Grid columns={{ minWidth: 230, max: 3, repeat: "fill" }} gap={3}>
              {sortedContributors.map((contributor) => (
                <Card key={contributor.id} padding={4} elevation="low">
                  <HStack gap={3} vAlign="center" hAlign="between">
                    <HStack gap={3} vAlign="center" className="min-w-0 flex-1">
                      <Avatar name={contributor.name} size="md" />
                      <VStack gap={0.5} className="min-w-0 flex-1">
                        <Text weight="semibold" maxLines={1}>
                          {contributor.name}
                        </Text>
                        {(contributor.course || contributor.department) && (
                          <Text type="supporting" color="secondary" maxLines={1}>
                            {[contributor.course, contributor.department]
                              .filter(Boolean)
                              .join(" · ")}
                          </Text>
                        )}
                      </VStack>
                    </HStack>
                    <Icon icon={HeartIcon} size="sm" color="secondary" />
                  </HStack>
                </Card>
              ))}
            </Grid>
          )}

          {!isLoading && contributors.length > 0 && (
            <Center axis="horizontal">
              <Token
                label="Thank you for making education accessible to all"
                icon={<Icon icon={HeartIcon} size="sm" />}
              />
            </Center>
          )}
        </VStack>
      </Section>
    </PublicShell>
  );
}
