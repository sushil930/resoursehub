"use client";

import { Center } from "@astryxdesign/core/Center";
import { Pagination as AstryxPagination } from "@astryxdesign/core/Pagination";
import { VStack } from "@astryxdesign/core/VStack";
import { Divider } from "@astryxdesign/core/Divider";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  return (
    <VStack gap={5} paddingBlockStart={4}>
      <Divider />
      <Center axis="horizontal">
        <AstryxPagination
          page={currentPage}
          totalPages={totalPages}
          onChange={onPageChange}
          label="Paper results pagination"
        />
      </Center>
    </VStack>
  );
}
