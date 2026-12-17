"use client";

import type { ReactNode } from "react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { VStack } from "@astryxdesign/core/VStack";
import { StackItem } from "@astryxdesign/core/Stack";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface PublicShellProps {
  children: ReactNode;
  search?: string;
  onSearchChange?: (value: string) => void;
}

export default function PublicShell({
  children,
  search,
  onSearchChange,
}: PublicShellProps) {
  return (
    <AppShell
      height="auto"
      variant="section"
      contentPadding={0}
      topNav={<Navbar search={search} onSearchChange={onSearchChange} />}
    >
      <VStack gap={0} minHeight="calc(100vh - 56px)" hAlign="stretch">
        <StackItem size="fill">{children}</StackItem>
        <Footer />
      </VStack>
    </AppShell>
  );
}
