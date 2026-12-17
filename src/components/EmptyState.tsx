"use client";

import { EmptyState as AstryxEmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";

interface EmptyStateProps {
  onReset: () => void;
}

export default function EmptyState({ onReset }: EmptyStateProps) {
  return (
    <Card padding={6}>
      <AstryxEmptyState
        title="No papers found"
        description="Try adjusting your filters or search term to find what you're looking for."
        icon={<Icon icon={MagnifyingGlassIcon} size="lg" color="secondary" />}
        actions={
          <Button
            label="Clear All Filters"
            variant="primary"
            onClick={onReset}
          />
        }
      />
    </Card>
  );
}
