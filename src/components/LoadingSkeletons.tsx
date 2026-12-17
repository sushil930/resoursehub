import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Divider } from "@astryxdesign/core/Divider";
import { Skeleton } from "@astryxdesign/core/Skeleton";

export function ResultsBarSkeleton() {
  return (
    <HStack hAlign="between" vAlign="center" gap={3}>
      <Skeleton width={140} height={20} radius={2} />
      <Skeleton width={76} height={32} radius={2} />
    </HStack>
  );
}

export function PaperCardSkeleton({
  listView = false,
  index = 0,
}: {
  listView?: boolean;
  index?: number;
}) {
  return (
    <Card padding={4} elevation="low">
      <VStack gap={3}>
        <HStack hAlign="between" vAlign="center">
          <HStack gap={1.5}>
            <Skeleton width={80} height={22} radius={2} index={index} />
            <Skeleton width={104} height={22} radius={2} index={index} />
          </HStack>
          <Skeleton width={28} height={28} radius={2} index={index} />
        </HStack>

        <Skeleton width={listView ? "60%" : "85%"} height={20} radius={2} index={index} />
        <Skeleton width="55%" height={16} radius={2} index={index} />

        <HStack gap={1.5}>
          <Skeleton width={64} height={20} radius={2} index={index} />
          <Skeleton width={76} height={20} radius={2} index={index} />
          <Skeleton width={56} height={20} radius={2} index={index} />
        </HStack>

        <Divider />

        <HStack hAlign="between" vAlign="center">
          <Skeleton width={48} height={16} radius={2} index={index} />
          <Skeleton width={96} height={32} radius={2} index={index} />
        </HStack>
      </VStack>
    </Card>
  );
}

export function PaperGridSkeleton({
  count = 6,
  listView = false,
}: {
  count?: number;
  listView?: boolean;
}) {
  return (
    <Grid
      columns={listView ? 1 : { minWidth: 270, max: 3, repeat: "fill" }}
      gap={4}
    >
      {Array.from({ length: count }).map((_, index) => (
        <PaperCardSkeleton key={index} index={index} listView={listView} />
      ))}
    </Grid>
  );
}

export function SidebarSkeleton() {
  return (
    <Card padding={4} elevation="low">
      <VStack gap={3}>
        <Skeleton width={140} height={20} radius={2} />
        {Array.from({ length: 4 }).map((_, index) => (
          <VStack key={index} gap={1.5}>
            <Skeleton width="85%" height={16} radius={2} index={index} />
            <Skeleton width="50%" height={12} radius={2} index={index} />
          </VStack>
        ))}
      </VStack>
    </Card>
  );
}

export function PaperDetailSkeleton() {
  return (
    <StackItem className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
      <Card padding={6} elevation="low">
        <VStack gap={4}>
          <HStack gap={2}>
            <Skeleton width={88} height={24} radius={2} />
            <Skeleton width={56} height={18} radius={2} />
          </HStack>
          <Skeleton width="75%" height={36} radius={2} />
          <Skeleton width="55%" height={18} radius={2} />
          <Divider />
          <VStack gap={3}>
            <Skeleton width="95%" height={16} radius={2} />
            <Skeleton width="90%" height={16} radius={2} />
            <Skeleton width="85%" height={16} radius={2} />
            <Skeleton width="72%" height={16} radius={2} />
          </VStack>
        </VStack>
      </Card>

      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <Skeleton width={120} height={22} radius={2} />
          <Skeleton width="100%" height={40} radius={2} />
          <Skeleton width="100%" height={40} radius={2} />
          <Divider />
          <Skeleton width="65%" height={16} radius={2} />
          <Skeleton width="75%" height={16} radius={2} />
          <Skeleton width="55%" height={16} radius={2} />
        </VStack>
      </Card>
    </StackItem>
  );
}

export function UploadFormSkeleton() {
  return (
    <VStack gap={5} maxWidth={720}>
      <VStack gap={2}>
        <Skeleton width={180} height={28} radius={2} />
        <Skeleton width={260} height={16} radius={2} />
      </VStack>

      <Card padding={5}>
        <VStack gap={3}>
          <Skeleton width={200} height={20} radius={2} />
          <Skeleton width="100%" height={240} radius={2} />
        </VStack>
      </Card>

      <Card padding={5}>
        <VStack gap={4}>
          <Skeleton width={140} height={20} radius={2} />
          <Grid columns={{ minWidth: 220, max: 2 }} gap={4}>
            <Skeleton width="100%" height={52} radius={2} />
            <Skeleton width="100%" height={52} radius={2} />
            <Skeleton width="100%" height={52} radius={2} />
            <Skeleton width="100%" height={52} radius={2} />
          </Grid>
        </VStack>
      </Card>
    </VStack>
  );
}
