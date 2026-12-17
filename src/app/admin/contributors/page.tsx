"use client";

import { useState, useEffect } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Avatar } from "@astryxdesign/core/Avatar";
import { Table, type TableColumn } from "@astryxdesign/core/Table";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowPathIcon,
  CheckIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import {
  getAllContributors,
  addContributor,
  removeContributor,
  updateContributor,
  Contributor,
} from "@/lib/contributors";
import { useToast } from "@/components/Toast";

type ContributorRow = Contributor & Record<string, unknown>;

export default function AdminContributorsPage() {
  const [contributors, setContributors] = useState<ContributorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ContributorRow | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [course, setCourse] = useState("");

  const { showToast } = useToast();

  const fetchContributors = async () => {
    setLoading(true);
    try {
      const data = await getAllContributors();
      setContributors(data as ContributorRow[]);
    } catch (err) {
      console.error(err);
      showToast("Failed to load contributors", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getAllContributors();
        if (active) setContributors(data as ContributorRow[]);
      } catch (err) {
        console.error(err);
        if (active) showToast("Failed to load contributors", "error");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setName("");
    setDepartment("");
    setCourse("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const data: { name: string; department?: string; course?: string } = {
        name: name.trim(),
      };
      if (department.trim()) data.department = department.trim();
      if (course.trim()) data.course = course.trim();

      if (editingId) {
        await updateContributor(editingId, data);
        showToast(`${name.trim()} updated!`, "success");
      } else {
        await addContributor(data);
        showToast(`${name.trim()} added as a contributor!`, "success");
      }

      handleCancel();
      await fetchContributors();
    } catch (err) {
      console.error(err);
      showToast("Failed to save contributor", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (c: Contributor) => {
    setName(c.name);
    setDepartment(c.department || "");
    setCourse(c.course || "");
    setEditingId(c.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRemoveConfirm = async () => {
    if (!removeTarget) return;
    try {
      await removeContributor(removeTarget.id);
      setContributors((prev) => prev.filter((c) => c.id !== removeTarget.id));
      showToast(`${removeTarget.name} removed`, "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to remove contributor", "error");
    } finally {
      setRemoveTarget(null);
    }
  };

  const columns: TableColumn<ContributorRow>[] = [
    {
      key: "name",
      header: "Name",
      renderCell: (c) => (
        <HStack gap={3} vAlign="center">
          <Avatar name={c.name} size="sm" />
          <Text weight="semibold">{c.name}</Text>
        </HStack>
      ),
    },
    {
      key: "course",
      header: "Course",
      renderCell: (c) => <Text color="secondary">{c.course || "—"}</Text>,
    },
    {
      key: "department",
      header: "Department",
      renderCell: (c) => <Text color="secondary">{c.department || "—"}</Text>,
    },
    {
      key: "addedDate",
      header: "Added",
      renderCell: (c) => (
        <Text type="supporting" color="secondary" hasTabularNumbers>
          {new Date(c.addedDate).toLocaleDateString()}
        </Text>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "end",
      renderCell: (c) => (
        <HStack gap={1} hAlign="end">
          <IconButton
            label={`Edit ${c.name}`}
            tooltip="Edit"
            variant="ghost"
            size="sm"
            icon={<Icon icon={PencilSquareIcon} size="sm" />}
            onClick={() => handleEdit(c)}
          />
          <IconButton
            label={`Remove ${c.name}`}
            tooltip="Remove"
            variant="ghost"
            size="sm"
            icon={<Icon icon={TrashIcon} size="sm" color="error" />}
            onClick={() => setRemoveTarget(c)}
          />
        </HStack>
      ),
    },
  ];

  return (
    <VStack gap={5} width="100%">
      <HStack hAlign="between" vAlign="end" wrap="wrap" gap={4}>
        <VStack gap={1}>
          <Heading level={1}>Contributors</Heading>
          <Text color="secondary">
            {contributors.length} students who helped build this resource
          </Text>
        </VStack>

        <HStack gap={2} wrap="wrap">
          <Button
            label="Refresh"
            variant="secondary"
            isLoading={loading}
            icon={<Icon icon={ArrowPathIcon} size="sm" />}
            onClick={fetchContributors}
          />
          <Button
            label="Add Contributor"
            variant="primary"
            icon={<Icon icon={PlusIcon} size="sm" />}
            onClick={() => {
              handleCancel();
              setShowForm(true);
            }}
          />
        </HStack>
      </HStack>

      {showForm && (
        <Card padding={5} elevation="low">
          <form onSubmit={handleSubmit}>
            <VStack gap={4}>
              <Heading level={2}>
                {editingId ? "Edit Contributor" : "Add New Contributor"}
              </Heading>

              <Grid columns={{ minWidth: 200, max: 3 }} gap={4}>
                <TextInput
                  label="Name"
                  isRequired
                  placeholder="e.g. Rahul Sharma"
                  value={name}
                  onChange={setName}
                />
                <TextInput
                  label="Department"
                  placeholder="e.g. Computer Science"
                  value={department}
                  onChange={setDepartment}
                />
                <TextInput
                  label="Course"
                  placeholder="e.g. B.Tech"
                  value={course}
                  onChange={setCourse}
                />
              </Grid>

              <Divider />

              <HStack hAlign="end" gap={2}>
                <Button
                  label="Cancel"
                  variant="ghost"
                  onClick={handleCancel}
                />
                <Button
                  type="submit"
                  label={
                    submitting
                      ? "Saving…"
                      : editingId
                      ? "Save Changes"
                      : "Add Contributor"
                  }
                  variant="primary"
                  isLoading={submitting}
                  isDisabled={!name.trim()}
                  icon={<Icon icon={CheckIcon} size="sm" />}
                />
              </HStack>
            </VStack>
          </form>
        </Card>
      )}

      <Card padding={0} elevation="low">
        <Table<ContributorRow>
          data={contributors}
          columns={columns}
          idKey="id"
          hasHover
          emptyState={
            <EmptyState
              title={loading ? "Loading contributors…" : "No contributors added yet"}
              description={
                loading
                  ? "Fetching contributor profiles."
                  : 'Click "Add Contributor" to recognize a student.'
              }
              icon={<Icon icon={UsersIcon} size="lg" color="secondary" />}
              isCompact
            />
          }
        />
      </Card>

      <AlertDialog
        isOpen={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title="Remove Contributor"
        description={`Remove ${removeTarget?.name ?? ""} from contributors?`}
        actionLabel="Remove"
        actionVariant="destructive"
        onAction={handleRemoveConfirm}
      />
    </VStack>
  );
}
