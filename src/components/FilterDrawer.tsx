"use client";

import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { Selector } from "@astryxdesign/core/Selector";
import { Slider } from "@astryxdesign/core/Slider";
import { ToggleButton } from "@astryxdesign/core/ToggleButton";
import { Button } from "@astryxdesign/core/Button";
import { FilterState } from "@/lib/types";
import { DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS } from "@/lib/data";

interface FilterDrawerProps {
  open: boolean;
  filters: FilterState;
  departmentOptions?: string[];
  courseTypeOptions?: string[];
  maxSemesters: number;
  yearMinLimit: number;
  yearMaxLimit: number;
  onUpdateFilter: <K extends keyof FilterState>(
    key: K,
    value: FilterState[K]
  ) => void;
  onApply: () => void;
  onReset: () => void;
}

const SORT_OPTIONS: FilterState["sortBy"][] = [
  "Newest",
  "Most Downloaded",
  "Relevance",
  "A-Z",
];

export default function FilterDrawer({
  open,
  filters,
  departmentOptions = DEPARTMENT_OPTIONS,
  courseTypeOptions = COURSE_TYPE_OPTIONS,
  maxSemesters,
  yearMinLimit,
  yearMaxLimit,
  onUpdateFilter,
  onApply,
  onReset,
}: FilterDrawerProps) {
  const toggleSemester = (sem: number) => {
    const current = filters.semesters;
    onUpdateFilter(
      "semesters",
      current.includes(sem) ? current.filter((s) => s !== sem) : [...current, sem]
    );
  };

  return (
    <Drawer
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onApply();
      }}
      label="Advanced filters"
      side="end"
      width={380}
      padding={0}
    >
      <Layout
        height="fill"
        header={
          <DrawerHeader
            title="Advanced Filters"
            subtitle="Narrow papers by department, course, year, or semester"
            hasDivider
            onOpenChange={(next) => {
              if (!next) onApply();
            }}
          />
        }
        content={
          <LayoutContent padding={5}>
            <VStack gap={5}>
              <Selector
                label="Department"
                placeholder="All Departments"
                hasClear
                hasSearch
                options={departmentOptions}
                value={filters.department || null}
                onChange={(val) =>
                  onUpdateFilter(
                    "department",
                    (val ?? "") as FilterState["department"]
                  )
                }
              />

              <Selector
                label="Course"
                placeholder="All Courses"
                hasClear
                options={courseTypeOptions}
                value={filters.courseType || null}
                onChange={(val) => {
                  onUpdateFilter(
                    "courseType",
                    (val ?? "") as FilterState["courseType"]
                  );
                  onUpdateFilter("semesters", []);
                }}
              />

              <VStack gap={2}>
                <HStack hAlign="between" vAlign="center">
                  <Text type="label">Year Range</Text>
                  <Text type="supporting" color="secondary" hasTabularNumbers>
                    {filters.yearMin} – {filters.yearMax}
                  </Text>
                </HStack>
                <Slider
                  label="Year Range"
                  isLabelHidden
                  min={yearMinLimit}
                  max={Math.max(yearMinLimit + 1, yearMaxLimit)}
                  step={1}
                  value={[
                    Math.max(yearMinLimit, Math.min(filters.yearMin, yearMaxLimit)),
                    Math.min(yearMaxLimit, Math.max(filters.yearMax, yearMinLimit)),
                  ]}
                  onChange={(val: number | [number, number]) => {
                    if (Array.isArray(val)) {
                      onUpdateFilter("yearMin", val[0]);
                      onUpdateFilter("yearMax", val[1]);
                    }
                  }}
                />
              </VStack>

              <VStack gap={2}>
                <Text type="label">Semester</Text>
                <HStack wrap="wrap" gap={1.5}>
                  {Array.from({ length: maxSemesters }, (_, i) => i + 1).map((sem) => (
                    <ToggleButton
                      key={sem}
                      label={`Sem ${sem}`}
                      size="sm"
                      isPressed={filters.semesters.includes(sem)}
                      onPressedChange={() => toggleSemester(sem)}
                    />
                  ))}
                </HStack>
              </VStack>

              <Selector
                label="Sort By"
                options={SORT_OPTIONS}
                value={filters.sortBy}
                onChange={(val) => {
                  if (val) onUpdateFilter("sortBy", val as FilterState["sortBy"]);
                }}
              />
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider padding={4}>
            <HStack gap={2} hAlign="between">
              <Button label="Reset All" variant="ghost" onClick={onReset} />
              <Button label="Done" variant="primary" onClick={onApply} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Drawer>
  );
}
