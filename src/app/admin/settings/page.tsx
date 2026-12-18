"use client";

import { useState, useEffect, useCallback } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Button } from "@astryxdesign/core/Button";
import { Banner } from "@astryxdesign/core/Banner";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { Avatar } from "@astryxdesign/core/Avatar";
import { List, ListItem } from "@astryxdesign/core/List";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Icon } from "@astryxdesign/core/Icon";
import { PlusIcon } from "@heroicons/react/24/outline";
import {
  getAllAdmins,
  addAdmin,
  removeAdmin,
  getCurrentAdminEmail,
  SUPER_ADMIN_EMAIL,
  type AdminUser,
} from "@/lib/admin-auth";

export default function AdminSettingsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentEmail = getCurrentAdminEmail();
  const isSuperAdmin = currentEmail === SUPER_ADMIN_EMAIL;

  const fetchAdmins = useCallback(async () => {
    try {
      const list = await getAllAdmins();
      setAdmins(list);
    } catch (err) {
      console.error("Failed to fetch admins:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await getAllAdmins();
        if (active) setAdmins(list);
      } catch (err) {
        console.error("Failed to fetch admins:", err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const email = newEmail.toLowerCase().trim();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (admins.find((a) => a.email === email)) {
      setError("This email is already an admin.");
      return;
    }

    setAdding(true);
    try {
      await addAdmin(email, currentEmail);
      setNewEmail("");
      setSuccess(`${email} has been added as an admin.`);
      await fetchAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add admin.");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (email: string) => {
    if (email === SUPER_ADMIN_EMAIL) return;
    setError("");
    setSuccess("");
    setRemovingId(email);

    try {
      await removeAdmin(email);
      setSuccess(`${email} has been removed.`);
      await fetchAdmins();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove admin.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <VStack gap={5} width="100%">
      <VStack gap={1}>
        <Heading level={1}>Settings</Heading>
        <Text color="secondary">Manage admin access and permissions</Text>
      </VStack>

      {isSuperAdmin && (
        <Card padding={5} elevation="low">
          <form onSubmit={handleAdd}>
            <VStack gap={4}>
              <Heading level={2}>Add New Admin</Heading>
              <HStack gap={3} vAlign="end" wrap="wrap">
                <StackItem size="fill" className="min-w-[220px]">
                  <TextInput
                    type="email"
                    label="Admin email address"
                    isLabelHidden
                    value={newEmail}
                    onChange={setNewEmail}
                    placeholder="colleague@gmail.com"
                    isRequired
                    width="100%"
                  />
                </StackItem>
                <Button
                  type="submit"
                  label={adding ? "Adding" : "Add Admin"}
                  variant="primary"
                  isLoading={adding}
                  icon={<Icon icon={PlusIcon} size="sm" />}
                />
              </HStack>
            </VStack>
          </form>
        </Card>
      )}

      {error && <Banner status="error" title={error} />}
      {success && <Banner status="success" title={success} />}

      <Card padding={5} elevation="low">
        <VStack gap={4}>
          <HStack hAlign="between" vAlign="center">
            <Heading level={2}>Admin Users</Heading>
            <Badge label={admins.length} variant="neutral" />
          </HStack>

          {loading ? (
            <VStack gap={3}>
              {[1, 2].map((i) => (
                <HStack key={i} gap={3} vAlign="center">
                  <Skeleton width={32} height={32} radius="rounded" index={i} />
                  <StackItem size="fill">
                    <VStack gap={1}>
                      <Skeleton width={180} height={14} radius={2} index={i} />
                      <Skeleton width={110} height={12} radius={2} index={i} />
                    </VStack>
                  </StackItem>
                </HStack>
              ))}
            </VStack>
          ) : (
            <List hasDividers edge="flush">
              {admins.map((admin) => {
                const isSuper = admin.email === SUPER_ADMIN_EMAIL;
                const isRemoving = removingId === admin.email;

                return (
                  <ListItem
                    key={admin.email}
                    startContent={<Avatar name={admin.email} size="sm" />}
                    label={
                      <HStack gap={2} vAlign="center" wrap="wrap">
                        <Text weight="medium">{admin.email}</Text>
                        {isSuper && (
                          <Token label="Owner" size="sm" color="blue" />
                        )}
                      </HStack>
                    }
                    description={
                      isSuper
                        ? "Super admin · Cannot be removed"
                        : admin.addedBy
                        ? `Added by ${admin.addedBy}`
                        : "Admin"
                    }
                    endContent={
                      isSuperAdmin && !isSuper ? (
                        <Button
                          label={isRemoving ? "Removing" : "Remove"}
                          variant="ghost"
                          size="sm"
                          isLoading={isRemoving}
                          onClick={() => handleRemove(admin.email)}
                        />
                      ) : undefined
                    }
                  />
                );
              })}
            </List>
          )}
        </VStack>
      </Card>

      {!isSuperAdmin && (
        <Banner
          status="warning"
          title="Restricted permissions"
          description={`Only the super admin (${SUPER_ADMIN_EMAIL}) can add or remove admins.`}
        />
      )}
    </VStack>
  );
}
