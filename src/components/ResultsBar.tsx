"use client";

import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { Token } from "@astryxdesign/core/Token";
import { Icon } from "@astryxdesign/core/Icon";
import { Bars3Icon, Squares2X2Icon } from "@heroicons/react/24/outline";

interface ResultsBarProps {
  count: number;
  view: "grid" | "list";
  onViewChange: (view: "grid" | "list") => void;
  activeTags: { label: string; onRemove: () => void }[];
}

export default function ResultsBar({
  count,
  view,
  onViewChange,
  activeTags,
}: ResultsBarProps) {
  return (
    <VStack gap={3}>
      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
        <Text type="supporting" color="secondary" hasTabularNumbers>
          Showing{" "}
          <Text weight="bold" color="primary">
            {count}
          </Text>{" "}
          paper{count !== 1 ? "s" : ""}
        </Text>

        <ToggleButtonGroup
          label="Results view mode"
          type="single"
          size="sm"
          value={view}
          onChange={(val) => {
            if (val === "grid" || val === "list") onViewChange(val);
          }}
        >
          <ToggleButton
            value="grid"
            label="Grid view"
            isIconOnly
            icon={<Icon icon={Squares2X2Icon} size="sm" />}
          />
          <ToggleButton
            value="list"
            label="List view"
            isIconOnly
            icon={<Icon icon={Bars3Icon} size="sm" />}
          />
        </ToggleButtonGroup>
      </HStack>

      {activeTags.length > 0 && (
        <HStack wrap="wrap" gap={1.5}>
          {activeTags.map((tag, i) => (
            <Token
              key={`${tag.label}-${i}`}
              label={tag.label}
              size="sm"
              onRemove={tag.onRemove}
            />
          ))}
        </HStack>
      )}
    </VStack>
  );
}
