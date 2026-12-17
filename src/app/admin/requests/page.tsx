"use client";

import { useState, useEffect } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Token } from "@astryxdesign/core/Token";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Table, type TableColumn } from "@astryxdesign/core/Table";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowPathIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import {
  getAllPaperRequests,
  updatePaperRequestStatus,
  deletePaperRequest,
  type PaperRequest,
} from "@/lib/requests";
import { useToast } from "@/components/Toast";

type RequestRow = PaperRequest & Record<string, unknown>;

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<RequestRow | null>(null);
  const { showToast } = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const reqs = await getAllPaperRequests();
      setRequests(reqs as RequestRow[]);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const reqs = await getAllPaperRequests();
        if (active) setRequests(reqs as RequestRow[]);
      } catch (error) {
        console.error("Error fetching requests:", error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deletePaperRequest(deleteTarget.id);
      setRequests((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast("Request deleted", "success");
    } catch (error) {
      console.error("Error deleting request:", error);
      showToast("Failed to delete request", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleMarkComplete = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    try {
      await updatePaperRequestStatus(id, newStatus);
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
    } catch (error) {
      console.error("Error updating status:", error);
      showToast("Failed to update status", "error");
    }
  };

  const columns: TableColumn<RequestRow>[] = [
    {
      key: "subjectName",
      header: "Subject",
      renderCell: (r) => (
        <VStack gap={0.5}>
          <Text weight="semibold">{r.subjectName}</Text>
          <Text type="supporting" color="secondary">
            {r.createdAtMs
              ? new Date(r.createdAtMs).toLocaleString()
              : "Unknown date"}
          </Text>
        </VStack>
      ),
    },
    {
      key: "course",
      header: "Course",
      renderCell: (r) => <Text color="secondary">{r.course}</Text>,
    },
    {
      key: "semester",
      header: "Sem",
      renderCell: (r) => (
        <Text color="secondary" hasTabularNumbers>
          {r.semester}
        </Text>
      ),
    },
    {
      key: "year",
      header: "Year",
      renderCell: (r) => (
        <Text color="secondary" hasTabularNumbers>
          {r.year}
        </Text>
      ),
    },
    {
      key: "examType",
      header: "Type",
      renderCell: (r) => (
        <Token
          label={r.examType}
          size="sm"
          color={r.examType === "End Semester" ? "blue" : "default"}
        />
      ),
    },
    {
      key: "status",
      header: "Status",
      renderCell: (r) => (
        <HStack gap={1.5} vAlign="center">
          <StatusDot
            variant={r.status === "completed" ? "success" : "warning"}
            label={r.status || "pending"}
          />
          <Text type="supporting" color="secondary">
            {r.status || "pending"}
          </Text>
        </HStack>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      renderCell: (r) => (
        <HStack gap={1} hAlign="end">
          <IconButton
            label={
              r.status === "completed"
                ? "Mark request as pending"
                : "Mark request as completed"
            }
            tooltip={r.status === "completed" ? "Mark pending" : "Mark completed"}
            variant="ghost"
            size="sm"
            icon={
              <Icon
                icon={CheckIcon}
                size="sm"
                color={r.status === "completed" ? "success" : "secondary"}
              />
            }
            onClick={() => handleMarkComplete(r.id, r.status)}
          />
          <IconButton
            label={`Delete request for ${r.subjectName}`}
            tooltip="Delete"
            variant="ghost"
            size="sm"
            icon={<Icon icon={TrashIcon} size="sm" color="error" />}
            onClick={() => setDeleteTarget(r)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={5} width="100%">
      <HStack hAlign="between" vAlign="end" wrap="wrap" gap={4}>
        <VStack gap={1}>
          <Heading level={1}>Paper Requests</Heading>
          <Text color="secondary">
            {requests.length} requests from students
          </Text>
        </VStack>

        <Button
          label="Refresh"
          variant="secondary"
          isLoading={loading}
          icon={<Icon icon={ArrowPathIcon} size="sm" />}
          onClick={fetchRequests}
        />
      </HStack>

      <Card padding={0} elevation="low">
        <Table<RequestRow>
          data={requests}
          columns={columns}
          idKey="id"
          hasHover
          emptyState={
            <EmptyState
              title={loading ? "Loading requests…" : "No paper requests found"}
              description={
                loading
                  ? "Fetching student paper requests."
                  : "Requests submitted from the public footer modal will appear here."
              }
              icon={
                <Icon
                  icon={ChatBubbleLeftRightIcon}
                  size="lg"
                  color="secondary"
                />
              }
              isCompact
            />
          }
        />
      </Card>

      <AlertDialog
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Request"
        description={`Remove the paper request for "${deleteTarget?.subjectName ?? ""}"?`}
        actionLabel="Delete"
        actionVariant="destructive"
        onAction={handleDeleteConfirm}
      />
    </VStack>
  );
}
