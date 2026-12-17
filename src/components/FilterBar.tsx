"use client";

import { Section } from "@astryxdesign/core/Section";
import { HStack } from "@astryxdesign/core/HStack";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { Icon } from "@astryxdesign/core/Icon";
import {
  AdjustmentsHorizontalIcon,
  CalendarIcon,
  DocumentTextIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { EXAM_TYPE_OPTIONS } from "@/lib/data";
import { ExamType } from "@/lib/types";

interface FilterBarProps {
  activeExam: ExamType | "";
  onExamChange: (exam: ExamType | "") => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  activeFilterCount?: number;
}

export default function FilterBar({
  activeExam,
  onExamChange,
  drawerOpen,
  onToggleDrawer,
  activeFilterCount = 0,
}: FilterBarProps) {
  return (
    <Section dividers={["bottom"]} paddingBlock={3} paddingInline={6} variant="section">
      <HStack
        hAlign="between"
        vAlign="center"
        wrap="wrap"
        gap={3}
        maxWidth={1280}
        width="100%"
        className="mx-auto"
      >
        <ToggleButtonGroup
          label="Filter papers by exam type"
          type="single"
          size="sm"
          value={activeExam || "all"}
          onChange={(val) => {
            if (!val || val === "all") {
              onExamChange("");
            } else {
              onExamChange(val as ExamType);
            }
          }}
        >
          <ToggleButton
            value="all"
            label="All Papers"
            icon={<Icon icon={Squares2X2Icon} size="sm" />}
          />
          {EXAM_TYPE_OPTIONS.map((exam) => (
            <ToggleButton
              key={exam}
              value={exam}
              label={exam}
              icon={
                <Icon
                  icon={exam === "End Semester" ? CalendarIcon : DocumentTextIcon}
                  size="sm"
                />
              }
            />
          ))}
        </ToggleButtonGroup>

        <Button
          label="Filters"
          variant={drawerOpen ? "primary" : "secondary"}
          size="sm"
          icon={<Icon icon={AdjustmentsHorizontalIcon} size="sm" />}
          endContent={
            activeFilterCount > 0 ? (
              <Badge label={activeFilterCount} variant="info" />
            ) : undefined
          }
          onClick={onToggleDrawer}
        />
      </HStack>
    </Section>
  );
}
