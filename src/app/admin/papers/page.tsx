"use client";

import { useState, useMemo } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { Token } from "@astryxdesign/core/Token";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import {
  Table,
  TableSelectionToolbar,
  useTableSelection,
  useTableSelectionState,
  useTableSortable,
  useTableSortableState,
  type TableColumn,
} from "@astryxdesign/core/Table";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { Layout, LayoutContent } from "@astryxdesign/core/Layout";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArchiveBoxIcon,
  ArrowUturnLeftIcon,
  DocumentTextIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useAdminPapers } from "@/lib/admin-context";
import { AdminPaper } from "@/lib/types";
import { AdminPreviewDetailedView } from "@/components/AdminPreviewDetailedView";
import { useToast } from "@/components/Toast";

type SortKey = "title" | "department" | "year" | "downloads" | "addedDate" | "status";
type PaperRow = AdminPaper & Record<string, unknown>;

function formatYear(year: AdminPaper["year"]): string {
  return typeof year === "number" && Number.isFinite(year)
    ? String(year)
    : "Year not set";
}

function formatDownloads(n: number): string {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : n.toString();
}

export default function AdminPapersPage() {
  const {
    papers,
    archivePaper,
    restorePaper,
    deletePaper,
    bulkArchive,
    bulkDelete,
  } = useAdminPapers();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("all");
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<{
    type: "delete" | "archive" | "bulk-delete" | "bulk-archive";
    ids: string[];
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [previewPaper, setPreviewPaper] = useState<AdminPaper | null>(null);
  const { showToast } = useToast();

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase().trim();
    return (papers as PaperRow[]).filter((p) => {
      const title = (p.title || "").toLowerCase();
      const department = (p.department || "").toLowerCase();
      const courseCode = (p.courseCode || "").toLowerCase();
      const matchSearch =
        !q ||
        title.includes(q) ||
        department.includes(q) ||
        courseCode.includes(q);
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [papers, search, statusFilter]);

  const { sortedData, sortConfig } = useTableSortableState<PaperRow, SortKey>({
    data: filteredRows,
    defaultSort: [{ sortKey: "addedDate", direction: "descending" }],
    comparators: {
      title: (a, b) => (a.title || "").localeCompare(b.title || ""),
      department: (a, b) => (a.department || "").localeCompare(b.department || ""),
      year: (a, b) =>
        (a.year ?? Number.NEGATIVE_INFINITY) - (b.year ?? Number.NEGATIVE_INFINITY),
      downloads: (a, b) => (a.downloads ?? 0) - (b.downloads ?? 0),
      addedDate: (a, b) =>
        new Date(a.addedDate || 0).getTime() - new Date(b.addedDate || 0).getTime(),
      status: (a, b) => (a.status || "").localeCompare(b.status || ""),
    },
  });

  const sortPlugin = useTableSortable<PaperRow, SortKey>(sortConfig);

  const { selectionConfig, selectionState } = useTableSelectionState<PaperRow>({
    data: sortedData,
    idKey: "id",
    selectedKeys,
    setSelectedKeys,
  });

  const selectionPlugin = useTableSelection<PaperRow>({
    ...selectionConfig,
    getRowLabel: (p) => p.title,
  });

  const handleModalConfirm = async () => {
    if (!modal || actionLoading) return;
    setActionLoading(true);
    try {
      if (modal.type === "delete") {
        await deletePaper(modal.ids[0]);
        showToast("Paper deleted", "success");
      } else if (modal.type === "archive") {
        await archivePaper(modal.ids[0]);
        showToast("Paper archived", "success");
      } else if (modal.type === "bulk-delete") {
        await bulkDelete(modal.ids);
        setSelectedKeys(new Set());
        showToast(`${modal.ids.length} papers deleted`, "success");
      } else if (modal.type === "bulk-archive") {
        await bulkArchive(modal.ids);
        setSelectedKeys(new Set());
        showToast(`${modal.ids.length} papers archived`, "success");
      }
      setModal(null);
    } catch (error) {
      console.error("Failed to update paper(s):", error);
      showToast("Operation failed. Please check permissions and try again.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await restorePaper(id);
      showToast("Paper restored", "success");
    } catch (error) {
      console.error("Failed to restore paper:", error);
      showToast("Failed to restore paper. Please try again.", "error");
    }
  };

  const columns: TableColumn<PaperRow>[] = [
    {
      key: "title",
      header: "Title",
      sortable: true,
      renderCell: (p) => (
        <VStack gap={1}>
          <Text weight="semibold" maxLines={1}>
            {p.title}
          </Text>
          <HStack gap={1.5} vAlign="center" wrap="wrap">
            {p.examType && (
              <Token
                label={p.examType}
                size="sm"
                color={p.examType === "End Semester" ? "blue" : "default"}
              />
            )}
            {p.courseCode && (
              <Text type="supporting" color="secondary">
                {p.courseCode}
              </Text>
            )}
          </HStack>
        </VStack>
      ),
    },
    {
      key: "department",
      header: "Department",
      sortable: true,
      renderCell: (p) =>
        p.department?.trim() ? (
          <Token label={p.department} size="sm" color="gray" />
        ) : (
          <Text type="supporting" color="secondary">
            —
          </Text>
        ),
    },
    {
      key: "year",
      header: "Year",
      sortable: true,
      renderCell: (p) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {formatYear(p.year)}
        </Text>
      ),
    },
    {
      key: "downloads",
      header: "Downloads",
      sortable: true,
      renderCell: (p) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {formatDownloads(p.downloads)}
        </Text>
      ),
    },
    {
      key: "addedDate",
      header: "Added",
      sortable: true,
      renderCell: (p) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {p.addedDate}
        </Text>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortable: true,
      renderCell: (p) => (
        <HStack gap={1.5} vAlign="center">
          <StatusDot
            variant={p.status === "active" ? "success" : "warning"}
            label={p.status}
          />
          <Text type="supporting" color="secondary">
            {p.status}
          </Text>
        </HStack>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      renderCell: (p) => (
        <HStack gap={1} hAlign="end">
          <IconButton
            label={`Preview ${p.title}`}
            tooltip="Preview"
            variant="ghost"
            size="sm"
            icon={<Icon icon={EyeIcon} size="sm" />}
            onClick={() => setPreviewPaper(p)}
          />
          <IconButton
            label={`Edit ${p.title}`}
            tooltip="Edit"
            variant="ghost"
            size="sm"
            href={`/admin/upload?id=${p.id}`}
            icon={<Icon icon={PencilSquareIcon} size="sm" />}
          />
          {p.status === "active" ? (
            <IconButton
              label={`Archive ${p.title}`}
              tooltip="Archive"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArchiveBoxIcon} size="sm" />}
              onClick={() => setModal({ type: "archive", ids: [p.id] })}
            />
          ) : (
            <IconButton
              label={`Restore ${p.title}`}
              tooltip="Restore"
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowUturnLeftIcon} size="sm" />}
              onClick={() => handleRestore(p.id)}
            />
          )}
          <IconButton
            label={`Delete ${p.title}`}
            tooltip="Delete"
            variant="ghost"
            size="sm"
            icon={<Icon icon={TrashIcon} size="sm" color="error" />}
            onClick={() => setModal({ type: "delete", ids: [p.id] })}
          />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={5} width="100%">
      <HStack hAlign="between" vAlign="end" wrap="wrap" gap={4}>
        <VStack gap={1}>
          <Heading level={1}>Manage Papers</Heading>
          <Text color="secondary">
            {sortedData.length} of {papers.length} papers
          </Text>
        </VStack>

        <Button
          label="Upload Paper"
          variant="primary"
          href="/admin/upload"
          icon={<Icon icon={PlusIcon} size="sm" />}
        />
      </HStack>

      <Card padding={4} elevation="low">
        <VStack gap={3}>
          <HStack gap={3} wrap="wrap" vAlign="center" hAlign="between">
            <StackItem size="fill" className="min-w-[200px]">
              <TextInput
                type="search"
                label="Search papers"
                isLabelHidden
                size="sm"
                width="100%"
                startIcon={MagnifyingGlassIcon}
                hasClear
                value={search}
                onChange={setSearch}
                placeholder="Search title, department, or code…"
              />
            </StackItem>

            <ToggleButtonGroup
              label="Filter by status"
              type="single"
              size="sm"
              value={statusFilter}
              onChange={(val) => {
                if (val === "all" || val === "active" || val === "archived") {
                  setStatusFilter(val);
                }
              }}
            >
              <ToggleButton value="all" label="All" />
              <ToggleButton value="active" label="Active" />
              <ToggleButton value="archived" label="Archived" />
            </ToggleButtonGroup>
          </HStack>

          {selectionState.hasSelection && (
            <TableSelectionToolbar
              selection={selectionState}
              startContent={
                <HStack gap={2}>
                  <Button
                    label="Archive"
                    variant="secondary"
                    size="sm"
                    icon={<Icon icon={ArchiveBoxIcon} size="sm" />}
                    onClick={() =>
                      setModal({
                        type: "bulk-archive",
                        ids: Array.from(selectionState.selectedKeys),
                      })
                    }
                  />
                  <Button
                    label="Delete"
                    variant="destructive"
                    size="sm"
                    icon={<Icon icon={TrashIcon} size="sm" />}
                    onClick={() =>
                      setModal({
                        type: "bulk-delete",
                        ids: Array.from(selectionState.selectedKeys),
                      })
                    }
                  />
                </HStack>
              }
            />
          )}
        </VStack>
      </Card>

      <Card padding={0} elevation="low">
        <Table<PaperRow>
          data={sortedData}
          columns={columns}
          idKey="id"
          hasHover
          plugins={{ sort: sortPlugin, selection: selectionPlugin }}
          emptyState={
            <EmptyState
              title="No papers match your filters"
              description="Try clearing your search or switching the status filter."
              icon={<Icon icon={DocumentTextIcon} size="lg" color="secondary" />}
              isCompact
            />
          }
        />
      </Card>

      <AlertDialog
        isOpen={modal !== null}
        onOpenChange={(open) => {
          if (!open) setModal(null);
        }}
        title={
          modal?.type.includes("delete") ? "Delete Paper" : "Archive Paper"
        }
        description={
          modal
            ? modal.type.includes("bulk")
              ? `${modal.ids.length} papers will be ${
                  modal.type.includes("delete")
                    ? "permanently deleted"
                    : "archived"
                }. This action cannot be undone.`
              : modal.type === "delete"
              ? "This paper will be permanently deleted. This cannot be undone."
              : "This paper will be hidden from the public site. You can restore it later."
            : ""
        }
        actionLabel={modal?.type.includes("delete") ? "Delete" : "Archive"}
        actionVariant={modal?.type.includes("delete") ? "destructive" : "primary"}
        isActionLoading={actionLoading}
        onAction={handleModalConfirm}
      />

      <Dialog
        isOpen={previewPaper !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewPaper(null);
        }}
        width="min(960px, 92vw)"
        maxHeight="88dvh"
        padding={0}
      >
        {previewPaper && (
          <Layout
            height="fill"
            header={
              <DialogHeader
                title={previewPaper.title}
                subtitle={`${previewPaper.department} · ${formatYear(previewPaper.year)}`}
                hasDivider
                onOpenChange={(open) => {
                  if (!open) setPreviewPaper(null);
                }}
              />
            }
            content={
              <LayoutContent padding={5} isScrollable>
                <AdminPreviewDetailedView
                  title={previewPaper.title}
                  subject={previewPaper.subject}
                  department={previewPaper.department}
                  examType={previewPaper.examType}
                  courseType={previewPaper.courseType}
                  courseCode={previewPaper.courseCode}
                  year={previewPaper.year}
                  semester={previewPaper.semester}
                  topics={previewPaper.topics}
                  content={previewPaper.content || ""}
                />
              </LayoutContent>
            }
          />
        )}
      </Dialog>
    </VStack>
  );
}
