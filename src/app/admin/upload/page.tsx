"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useRef, Suspense } from "react";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { StackItem } from "@astryxdesign/core/Stack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Selector } from "@astryxdesign/core/Selector";
import { Button } from "@astryxdesign/core/Button";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Banner } from "@astryxdesign/core/Banner";
import { Badge } from "@astryxdesign/core/Badge";
import { Token } from "@astryxdesign/core/Token";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Icon } from "@astryxdesign/core/Icon";
import {
  ArrowUpTrayIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentMagnifyingGlassIcon,
  DocumentTextIcon,
  PlusIcon,
  TableCellsIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { auth } from "@/lib/firebase";
import { getCurrentAdminEmail } from "@/lib/admin-auth";
import { USE_MOCK_DATA } from "@/lib/mock-data";
import { useAdminPapers } from "@/lib/admin-context";
import {
  DEPARTMENT_OPTIONS,
  COURSE_TYPE_OPTIONS,
  EXAM_TYPE_OPTIONS,
  SEMESTERS_BY_COURSE,
} from "@/lib/data";
import { AdminPaper, CourseType, ExamType, FileFormat } from "@/lib/types";
import { UploadFormSkeleton } from "@/components/LoadingSkeletons";
import { AdminPreviewDetailedView } from "@/components/AdminPreviewDetailedView";
import { useToast } from "@/components/Toast";

interface UploadPageItem {
  id: string;
  file: File;
  previewUrl: string | null;
  status: "pending" | "extracted";
}

interface ExtractedChunkData {
  title?: string;
  subject?: string;
  department?: string;
  examType?: "" | ExamType;
  courseType?: string;
  courseCode?: string;
  year?: number | null;
  semester?: number | null;
  topics?: string[];
  content?: string;
}

interface UploadFormInnerProps {
  editId: string | null;
  editPaper: AdminPaper | null;
  addPaper: (paper: Omit<AdminPaper, "id">) => Promise<void>;
  updatePaper: (id: string, updates: Partial<AdminPaper>) => Promise<void>;
}

function UploadFormInner({
  editId,
  editPaper,
  addPaper,
  updatePaper,
}: UploadFormInnerProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(() => editPaper?.title ?? "");
  const [subject, setSubject] = useState(() => editPaper?.subject ?? "");
  const [department, setDepartment] = useState(() => editPaper?.department ?? "");
  const [examType, setExamType] = useState<ExamType | "">(
    () => editPaper?.examType ?? ""
  );
  const [courseType, setCourseType] = useState(() => editPaper?.courseType ?? "");
  const [courseCode, setCourseCode] = useState(() => editPaper?.courseCode ?? "");
  const [year, setYear] = useState<number | null>(() =>
    editPaper ? editPaper.year : null
  );
  const [semester, setSemester] = useState<number | null>(() =>
    editPaper ? editPaper.semester : 1
  );
  const [fileFormat] = useState<FileFormat>(
    () => editPaper?.fileFormat ?? "PDF"
  );
  const [fileSize, setFileSize] = useState(() => editPaper?.fileSize ?? "");
  const [topicInput, setTopicInput] = useState("");
  const [topics, setTopics] = useState<string[]>(() => editPaper?.topics ?? []);
  const [content, setContent] = useState(() => editPaper?.content ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [selectedPages, setSelectedPages] = useState<UploadPageItem[]>([]);
  const selectedPagesRef = useRef<UploadPageItem[]>([]);
  const chunkProgressRef = useRef<{
    key: string;
    results: ExtractedChunkData[];
  } | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractSuccessMsg, setExtractSuccessMsg] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);

  const maxSem =
    (courseType ? SEMESTERS_BY_COURSE[courseType as CourseType] : 8) || 8;

  useEffect(() => {
    selectedPagesRef.current = selectedPages;
  }, [selectedPages]);

  useEffect(() => {
    return () => {
      selectedPagesRef.current.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, []);

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newItems: UploadPageItem[] = Array.from(fileList).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      previewUrl: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
      status: "pending",
    }));
    setSelectedPages((prev) => [...prev, ...newItems]);
    setExtractSuccessMsg(null);
    setExtractError(null);
  };

  const handleRemovePage = (id: string) => {
    setSelectedPages((prev) => {
      const item = prev.find((p) => p.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      const remaining = prev.filter((p) => p.id !== id);
      const totalBytes = remaining.reduce((acc, p) => acc + p.file.size, 0);
      const sizeInMB = (totalBytes / (1024 * 1024)).toFixed(1);
      setFileSize(remaining.length > 0 ? `${sizeInMB} MB` : "0 MB");
      return remaining;
    });
    setExtractSuccessMsg(null);
    setExtractError(null);
  };

  const handleMovePage = (index: number, direction: "prev" | "next") => {
    const targetIndex = direction === "prev" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= selectedPages.length) return;
    setSelectedPages((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });
  };

  const handleClearAllPages = () => {
    selectedPages.forEach((p) => {
      if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
    });
    setSelectedPages([]);
    setExtractSuccessMsg(null);
    setExtractError(null);
  };

  const handleExtractAI = async (
    scope: "auto" | "all" | "single" = "auto",
    singleId?: string
  ) => {
    if (selectedPages.length === 0) return;
    setExtracting(true);
    setExtractError(null);
    setExtractSuccessMsg(null);

    try {
      const pendingPages = selectedPages.filter((p) => p.status === "pending");
      const extractedPages = selectedPages.filter(
        (p) => p.status === "extracted"
      );

      let pagesToScan: UploadPageItem[] = [];
      let mode: "full" | "append" = "full";

      if (scope === "single" && singleId) {
        pagesToScan = selectedPages.filter((p) => p.id === singleId);
        mode = content.trim() ? "append" : "full";
      } else if (scope === "all") {
        pagesToScan = selectedPages;
        mode = "full";
      } else if (extractedPages.length > 0 && pendingPages.length > 0) {
        pagesToScan = pendingPages;
        mode = "append";
      } else {
        pagesToScan = selectedPages;
        mode = "full";
      }

      if (pagesToScan.length === 0) {
        pagesToScan = selectedPages;
        mode = "full";
      }

      // Split multipart uploads to stay under Vercel's 4.5 MB default request body limit
      // and the extraction route's 10-file per-request limit.
      const CLIENT_MAX_MULTIPART_BYTES = 4 * 1024 * 1024;
      const CLIENT_MAX_FILES_PER_REQUEST = 10;
      const MULTIPART_FILE_OVERHEAD_BYTES = 512;
      const pageChunks: UploadPageItem[][] = [];
      let currentChunk: UploadPageItem[] = [];
      let currentChunkBytes = MULTIPART_FILE_OVERHEAD_BYTES;

      for (const page of pagesToScan) {
        const pageBytes = page.file.size + MULTIPART_FILE_OVERHEAD_BYTES;
        if (MULTIPART_FILE_OVERHEAD_BYTES + pageBytes > CLIENT_MAX_MULTIPART_BYTES) {
          throw new Error(
            `File "${page.file.name}" exceeds the 4 MB upload request limit. Please compress or resize it before extracting.`
          );
        }
        if (
          currentChunk.length > 0 &&
          (currentChunk.length + 1 > CLIENT_MAX_FILES_PER_REQUEST ||
            currentChunkBytes + pageBytes > CLIENT_MAX_MULTIPART_BYTES)
        ) {
          pageChunks.push(currentChunk);
          currentChunk = [];
          currentChunkBytes = MULTIPART_FILE_OVERHEAD_BYTES;
        }
        currentChunk.push(page);
        currentChunkBytes += pageBytes;
      }
      if (currentChunk.length > 0) {
        pageChunks.push(currentChunk);
      }

      const headers: Record<string, string> = {};
      if (USE_MOCK_DATA) {
        headers["X-Mock-Admin"] = "true";
      } else if (auth.currentUser) {
        const idToken = await auth.currentUser.getIdToken();
        headers["Authorization"] = `Bearer ${idToken}`;
      }

      // Track completed chunk results keyed by selection, order, and mode so retries resume cleanly.
      const scanKey = JSON.stringify({
        mode,
        pages: pagesToScan.map((p) => [
          p.id,
          p.file.name,
          p.file.size,
          p.file.lastModified,
        ]),
      });
      if (!chunkProgressRef.current || chunkProgressRef.current.key !== scanKey) {
        chunkProgressRef.current = { key: scanKey, results: [] };
      }
      const completedResults = chunkProgressRef.current.results;

      for (let i = completedResults.length; i < pageChunks.length; i++) {
        const formData = new FormData();
        formData.append("mode", mode);
        if (mode === "full") {
          formData.append("preserveUnknowns", "true");
          if (i > 0) {
            formData.append("continuation", "true");
          }
        }
        pageChunks[i].forEach((p) => {
          formData.append("files", p.file);
        });

        const res = await fetch("/api/extract-paper", {
          method: "POST",
          headers,
          body: formData,
        });

        const rawText = await res.text();
        let json: { success?: boolean; error?: string; data?: ExtractedChunkData } = {};
        try {
          json = JSON.parse(rawText);
        } catch {
          // Non-JSON error body (e.g. ingress 413 FUNCTION_PAYLOAD_TOO_LARGE)
        }

        if (!res.ok || !json.success || !json.data) {
          const fallbackError =
            res.status === 413
              ? "Uploaded file is too large for a single request. Try compressing or resizing the page."
              : "Failed to extract paper data with AI";
          throw new Error(json.error || fallbackError);
        }

        completedResults.push(json.data);
      }

      let mergedData: ExtractedChunkData = {};
      const mergedContentParts: string[] = [];
      const mergedTopics: string[] = [];

      for (let i = 0; i < completedResults.length; i++) {
        const chunkData = completedResults[i];
        if (i === 0) {
          mergedData = { ...chunkData };
        } else if (mode === "full") {
          for (const key of [
            "title",
            "subject",
            "department",
            "courseType",
            "courseCode",
          ] as const) {
            if (!mergedData[key] && chunkData[key]) {
              mergedData[key] = chunkData[key];
            }
          }
          if (!mergedData.examType && chunkData.examType) {
            mergedData.examType = chunkData.examType;
          }
          if (typeof mergedData.year !== "number" && typeof chunkData.year === "number") {
            mergedData.year = chunkData.year;
          }
          if (
            (typeof mergedData.semester !== "number" ||
              mergedData.semester < 1 ||
              mergedData.semester > 10) &&
            typeof chunkData.semester === "number" &&
            chunkData.semester >= 1 &&
            chunkData.semester <= 10
          ) {
            mergedData.semester = chunkData.semester;
          }
        }

        if (typeof chunkData.content === "string" && chunkData.content.trim()) {
          mergedContentParts.push(chunkData.content);
        }
        if (Array.isArray(chunkData.topics)) {
          for (const topic of chunkData.topics) {
            if (
              typeof topic === "string" &&
              topic.trim() &&
              !mergedTopics.includes(topic.trim())
            ) {
              mergedTopics.push(topic.trim());
            }
          }
        }
      }

      const data: ExtractedChunkData = {
        ...mergedData,
        topics: mergedTopics,
        content: mergedContentParts.join("\n\n"),
      };

      if (mode === "append") {
        if (data.content?.trim()) {
          const nextContent = data.content;
          setContent((prev) =>
            prev.trim() ? `${prev}\n\n${nextContent}` : nextContent
          );
        }
        if (Array.isArray(data.topics) && data.topics.length > 0) {
          setTopics((prev) => Array.from(new Set([...prev, ...data.topics!])));
        }
        if (!title && data.title) setTitle(data.title);
        if (!subject && data.subject) setSubject(data.subject);
        if (!department && data.department) setDepartment(data.department);
        if (!courseCode && data.courseCode) setCourseCode(data.courseCode);
      } else {
        if (data.title) setTitle(data.title);
        if (data.subject) setSubject(data.subject);
        if (data.department) setDepartment(data.department);
        setExamType(data.examType || "Class Test");
        setCourseType(data.courseType || "BCA");
        if (data.courseCode) setCourseCode(data.courseCode);
        setYear(typeof data.year === "number" ? data.year : null);
        setSemester(
          typeof data.semester === "number" && data.semester >= 1 && data.semester <= 10
            ? data.semester
            : 1
        );
        if (Array.isArray(data.topics) && data.topics.length > 0) {
          setTopics(data.topics);
        }
        if (data.content) setContent(data.content);
      }

      chunkProgressRef.current = null;

      const scannedIds = new Set(pagesToScan.map((p) => p.id));
      const updatedPages = selectedPagesRef.current.map((p) =>
        scannedIds.has(p.id) ? { ...p, status: "extracted" as const } : p
      );
      setSelectedPages(updatedPages);

      const totalBytes = updatedPages.reduce((acc, p) => acc + p.file.size, 0);
      const sizeInMB = (totalBytes / (1024 * 1024)).toFixed(1);
      setFileSize(`${sizeInMB} MB`);

      if (mode === "append") {
        setExtractSuccessMsg(
          `Extracted ${pagesToScan.length} added page(s) and appended to the paper content`
        );
      } else {
        setExtractSuccessMsg(
          `Extracted fields and Markdown from ${pagesToScan.length} page(s)`
        );
      }
    } catch (err: unknown) {
      console.error(err);
      setExtractError(
        err instanceof Error
          ? err.message
          : "An error occurred during AI extraction."
      );
    } finally {
      setExtracting(false);
    }
  };

  const addTopic = () => {
    const t = topicInput.trim();
    if (t && !topics.includes(t)) {
      setTopics([...topics, t]);
      setTopicInput("");
    }
  };

  const removeTopic = (t: string) => setTopics(topics.filter((x) => x !== t));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required";
    if (!subject.trim()) e.subject = "Subject is required";
    if (!department) e.department = "Select or enter a department";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    setSubmitError(null);

    const payload: Omit<AdminPaper, "id"> = {
      title: title.trim(),
      subject: subject.trim(),
      department: department.trim(),
      examType: examType || "Class Test",
      courseType: courseType.trim() || "BCA",
      courseCode: courseCode.trim(),
      year,
      semester,
      fileFormat: fileFormat || "PDF",
      fileSize: fileSize || "0 MB",
      topics: topics || [],
      content: content || "",
      downloads: editPaper?.downloads ?? 0,
      addedDate:
        editPaper?.addedDate ?? new Date().toISOString().split("T")[0],
      status: editPaper?.status ?? "active",
      uploadedBy: editPaper?.uploadedBy || getCurrentAdminEmail() || "admin",
    };

    try {
      if (editId) {
        await updatePaper(editId, payload);
      } else {
        await addPaper(payload);
      }
      setSaved(true);
      showToast(editId ? "Paper changes saved" : "Paper uploaded", "success");
      router.push("/admin/papers");
    } catch (err) {
      console.error("Failed to save paper:", err);
      const message =
        err instanceof Error
          ? err.message
          : "Failed to save paper. Please check permissions and try again.";
      setSubmitError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const baseYears = Array.from({ length: 16 }, (_, i) => currentYear - i);
  if (year && !baseYears.includes(year)) {
    baseYears.unshift(year);
  }
  const yearOptions = baseYears.map((y) => ({
    value: String(y),
    label: String(y),
  }));

  const semesterOptions = Array.from({ length: maxSem }, (_, i) => ({
    value: String(i + 1),
    label: `Semester ${i + 1}`,
  }));

  const pendingCount = selectedPages.filter((p) => p.status === "pending").length;
  const extractedCount = selectedPages.filter(
    (p) => p.status === "extracted"
  ).length;
  const isIncremental = extractedCount > 0 && pendingCount > 0;

  return (
    <VStack gap={5} width="100%">
      <VStack gap={1}>
        <Heading level={1}>{editId ? "Edit Paper" : "Upload Paper"}</Heading>
        <Text color="secondary">
          {editId
            ? `Editing: ${editPaper?.title}`
            : "Add a new PYQ paper to the hub"}
        </Text>
      </VStack>

      {submitError && <Banner status="error" title={submitError} />}
      {saved && (
        <Banner status="success" title="Paper saved" />
      )}

      <StackItem className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <form onSubmit={handleSubmit}>
          <VStack gap={5}>
            {!editId && (
              <Card padding={5} elevation="low">
                <VStack gap={4}>
                  <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap">
                    <HStack gap={2} vAlign="center">
                      <Icon
                        icon={DocumentMagnifyingGlassIcon}
                        size="md"
                        color="accent"
                      />
                      <VStack gap={0.5}>
                        <Heading level={2}>Scan Paper Pages</Heading>
                        <Text type="supporting" color="secondary">
                          Upload single or multi-page images or PDFs to extract metadata and Markdown
                        </Text>
                      </VStack>
                    </HStack>

                    {selectedPages.length > 0 && (
                      <HStack gap={1.5} vAlign="center">
                        <Badge label={selectedPages.length} variant="info" />
                        <Text type="supporting" color="secondary">
                          {selectedPages.length === 1 ? "page" : "pages"}
                        </Text>
                      </HStack>
                    )}
                  </HStack>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      handleAddFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />

                  {selectedPages.length === 0 ? (
                    <ClickableCard
                      label="Upload question paper pages"
                      variant="muted"
                      padding={5}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <VStack gap={2} hAlign="center">
                        <Icon icon={ArrowUpTrayIcon} size="md" color="accent" />
                        <Text weight="semibold" justify="center">
                          Upload question paper page(s)
                        </Text>
                        <Text type="supporting" color="secondary" justify="center">
                          Select single or multiple images or PDFs
                        </Text>
                      </VStack>
                    </ClickableCard>
                  ) : (
                    <VStack gap={3}>
                      <Grid
                        columns={{ minWidth: 150, max: 3, repeat: "fill" }}
                        gap={3}
                      >
                        {selectedPages.map((pageItem, idx) => {
                          const isPending = pageItem.status === "pending";
                          return (
                            <Card key={pageItem.id} padding={3} variant="muted">
                              <VStack gap={2}>
                                <HStack hAlign="between" vAlign="center" gap={1}>
                                  <HStack gap={1} vAlign="center">
                                    <Text type="supporting" weight="semibold">
                                      P{idx + 1}
                                    </Text>
                                    <StatusDot
                                      variant={isPending ? "accent" : "success"}
                                      label={isPending ? "New" : "Scanned"}
                                    />
                                  </HStack>

                                  <HStack gap={0.5}>
                                    <IconButton
                                      label="Move page left"
                                      variant="ghost"
                                      size="sm"
                                      isDisabled={idx === 0 || extracting}
                                      icon={<Icon icon={ChevronLeftIcon} size="sm" />}
                                      onClick={() => handleMovePage(idx, "prev")}
                                    />
                                    <IconButton
                                      label="Move page right"
                                      variant="ghost"
                                      size="sm"
                                      isDisabled={
                                        idx === selectedPages.length - 1 ||
                                        extracting
                                      }
                                      icon={<Icon icon={ChevronRightIcon} size="sm" />}
                                      onClick={() => handleMovePage(idx, "next")}
                                    />
                                    <IconButton
                                      label={`Remove Page ${idx + 1}`}
                                      variant="ghost"
                                      size="sm"
                                      isDisabled={extracting}
                                      icon={
                                        <Icon
                                          icon={TrashIcon}
                                          size="sm"
                                          color="error"
                                        />
                                      }
                                      onClick={() => handleRemovePage(pageItem.id)}
                                    />
                                  </HStack>
                                </HStack>

                                {pageItem.previewUrl ? (
                                  <StackItem className="w-full h-24 rounded overflow-hidden flex items-center justify-center bg-[var(--color-background-surface)]">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={pageItem.previewUrl}
                                      alt={`Page ${idx + 1}`}
                                      className="w-full h-full object-contain"
                                    />
                                  </StackItem>
                                ) : (
                                  <Card variant="default" padding={3}>
                                    <VStack gap={1} hAlign="center">
                                      <Icon
                                        icon={DocumentTextIcon}
                                        size="md"
                                        color="secondary"
                                      />
                                      <Text type="supporting" color="secondary">
                                        PDF
                                      </Text>
                                    </VStack>
                                  </Card>
                                )}

                                <HStack hAlign="between" vAlign="center" gap={1}>
                                  <Text type="supporting" color="secondary" maxLines={1}>
                                    {pageItem.file.name}
                                  </Text>
                                  <Button
                                    label={isPending ? "Scan" : "Re-scan"}
                                    variant="ghost"
                                    size="sm"
                                    isDisabled={extracting}
                                    onClick={() =>
                                      handleExtractAI("single", pageItem.id)
                                    }
                                  />
                                </HStack>
                              </VStack>
                            </Card>
                          );
                        })}

                        <ClickableCard
                          label="Add page"
                          variant="muted"
                          padding={3}
                          isDisabled={extracting}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <VStack
                            gap={1.5}
                            hAlign="center"
                            vAlign="center"
                            height="100%"
                            minHeight={120}
                          >
                            <Icon icon={PlusIcon} size="md" color="accent" />
                            <Text type="supporting" weight="semibold">
                              Add Page
                            </Text>
                          </VStack>
                        </ClickableCard>
                      </Grid>

                      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                        <HStack gap={2} wrap="wrap">
                          <Button
                            label="Add Page"
                            variant="secondary"
                            size="sm"
                            isDisabled={extracting}
                            icon={<Icon icon={PlusIcon} size="sm" />}
                            onClick={() => fileInputRef.current?.click()}
                          />
                          {isIncremental && (
                            <Button
                              label="Re-scan all"
                              variant="ghost"
                              size="sm"
                              isDisabled={extracting}
                              onClick={() => handleExtractAI("all")}
                            />
                          )}
                          <Button
                            label="Clear all"
                            variant="ghost"
                            size="sm"
                            isDisabled={extracting}
                            onClick={handleClearAllPages}
                          />
                        </HStack>

                        <Button
                          label={
                            extracting
                              ? isIncremental
                                ? `Scanning ${pendingCount} page(s)`
                                : `Extracting ${selectedPages.length} page(s)`
                              : isIncremental
                              ? `Scan Added (${pendingCount} new)`
                              : pendingCount === 0
                              ? `Re-scan All (${selectedPages.length})`
                              : `Extract Questions (${selectedPages.length})`
                          }
                          variant="primary"
                          size="sm"
                          isLoading={extracting}
                          isDisabled={selectedPages.length === 0}
                          icon={
                            <Icon icon={DocumentMagnifyingGlassIcon} size="sm" />
                          }
                          onClick={() => handleExtractAI("auto")}
                        />
                      </HStack>
                    </VStack>
                  )}

                  {extractError && (
                    <Banner status="error" title={extractError} />
                  )}
                  {extractSuccessMsg && (
                    <Banner status="success" title={extractSuccessMsg} />
                  )}
                </VStack>
              </Card>
            )}

            <Card padding={5} elevation="low">
              <VStack gap={3}>
                <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                  <Heading level={2}>Paper Content (Markdown)</Heading>
                  <Button
                    label="Insert Table"
                    variant="secondary"
                    size="sm"
                    icon={<Icon icon={TableCellsIcon} size="sm" />}
                    onClick={() => {
                      const tableTemplate = `\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Data 1 | Data 2 | Data 3 |\n| Data 4 | Data 5 | Data 6 |\n`;
                      setContent((prev) =>
                        prev ? `${prev.trim()}\n${tableTemplate}` : tableTemplate.trim()
                      );
                    }}
                  />
                </HStack>

                <TextArea
                  label="Markdown content"
                  isLabelHidden
                  rows={14}
                  width="100%"
                  value={content}
                  onChange={setContent}
                  controlClassName="font-mono"
                  placeholder={
                    "# Section A\nWrite the question paper content here...\n\n| Process | Burst Time | Priority |\n| --- | --- | --- |\n| P1 | 5 | 2 |"
                  }
                />
              </VStack>
            </Card>

            <Card padding={5} elevation="low">
              <VStack gap={4}>
                <Heading level={2}>Paper Details</Heading>

                <TextInput
                  label="Title"
                  isRequired
                  value={title}
                  onChange={setTitle}
                  placeholder="e.g. Data Structures & Algorithms"
                  status={
                    errors.title
                      ? { type: "error", message: errors.title }
                      : undefined
                  }
                />

                <Grid columns={{ minWidth: 200, max: 2 }} gap={4}>
                  <TextInput
                    label="Subject"
                    isRequired
                    value={subject}
                    onChange={setSubject}
                    placeholder="e.g. Data Structures"
                    status={
                      errors.subject
                        ? { type: "error", message: errors.subject }
                        : undefined
                    }
                  />

                  <TextInput
                    label="Course Code"
                    value={courseCode}
                    onChange={setCourseCode}
                    placeholder="e.g. CS301"
                  />
                </Grid>

                <VStack gap={2}>
                  <TextInput
                    label="Department"
                    isRequired
                    value={department}
                    onChange={setDepartment}
                    placeholder="Type or pick a department"
                    status={
                      errors.department
                        ? { type: "error", message: errors.department }
                        : undefined
                    }
                  />
                  <HStack gap={1} wrap="wrap">
                    {DEPARTMENT_OPTIONS.map((d) => (
                      <Token
                        key={d}
                        label={d}
                        size="sm"
                        color={department === d ? "blue" : "default"}
                        onClick={() => setDepartment(d)}
                      />
                    ))}
                  </HStack>
                </VStack>

                <VStack gap={2}>
                  <TextInput
                    label="Course Type"
                    value={courseType}
                    onChange={(val) => {
                      setCourseType(val);
                      setSemester(1);
                    }}
                    placeholder="Type or pick a course"
                  />
                  <HStack gap={1} wrap="wrap">
                    {COURSE_TYPE_OPTIONS.map((c) => (
                      <Token
                        key={c}
                        label={c}
                        size="sm"
                        color={courseType === c ? "blue" : "default"}
                        onClick={() => {
                          setCourseType(c);
                          setSemester(1);
                        }}
                      />
                    ))}
                  </HStack>
                </VStack>

                <Grid columns={{ minWidth: 160, max: 3 }} gap={4}>
                  <Selector
                    label="Exam Type"
                    hasClear
                    placeholder="Select exam type"
                    options={EXAM_TYPE_OPTIONS}
                    value={examType || null}
                    onChange={(val) => setExamType((val ?? "") as ExamType | "")}
                  />

                  <Selector
                    label="Semester"
                    hasClear
                    placeholder="Not set"
                    options={semesterOptions}
                    value={semester !== null ? String(semester) : null}
                    onChange={(val) =>
                      setSemester(val ? parseInt(val, 10) : null)
                    }
                  />

                  <Selector
                    label="Year"
                    hasClear
                    placeholder="Year not set"
                    options={yearOptions}
                    value={year !== null ? String(year) : null}
                    onChange={(val) => setYear(val ? parseInt(val, 10) : null)}
                  />
                </Grid>
              </VStack>
            </Card>

            <Card padding={5} elevation="low">
              <VStack gap={3}>
                <Heading level={2}>Topics / Keywords</Heading>
                <HStack gap={2} vAlign="end">
                  <StackItem size="fill">
                    <TextInput
                      label="Add topic"
                      isLabelHidden
                      value={topicInput}
                      onChange={setTopicInput}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                        }
                      }}
                      onEnter={addTopic}
                      placeholder="Type a topic and press Enter or Add"
                      width="100%"
                    />
                  </StackItem>
                  <Button label="Add" variant="secondary" onClick={addTopic} />
                </HStack>

                {topics.length > 0 && (
                  <HStack gap={1.5} wrap="wrap">
                    {topics.map((t) => (
                      <Token
                        key={t}
                        label={t}
                        size="sm"
                        onRemove={() => removeTopic(t)}
                      />
                    ))}
                  </HStack>
                )}
              </VStack>
            </Card>

            <Divider />

            <HStack hAlign="end" gap={2}>
              <Button
                label="Cancel"
                variant="ghost"
                isDisabled={submitting}
                onClick={() => router.back()}
              />
              <Button
                type="submit"
                label={
                  submitting
                    ? "Saving"
                    : editId
                    ? "Save Changes"
                    : "Upload Paper"
                }
                variant="primary"
                isLoading={submitting}
              />
            </HStack>
          </VStack>
        </form>

        <StackItem className="lg:sticky lg:top-6">
          <VStack gap={3}>
            <HStack gap={2} vAlign="center">
              <StatusDot variant="success" label="Live Preview" />
              <Heading level={2}>Live Preview</Heading>
            </HStack>
            <AdminPreviewDetailedView
              title={title}
              subject={subject}
              department={department}
              examType={examType}
              courseType={courseType}
              courseCode={courseCode}
              year={year}
              semester={semester}
              topics={topics}
              content={content}
            />
            <Text type="supporting" color="secondary" justify="center">
              This is how users will see this paper
            </Text>
          </VStack>
        </StackItem>
      </StackItem>
    </VStack>
  );
}

function UploadFormLoader() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("id") || null;
  const { papers, loading, addPaper, updatePaper } = useAdminPapers();

  if (editId && loading) {
    return <UploadFormSkeleton />;
  }

  const editPaper = editId
    ? papers.find((p) => p.id === editId) ?? null
    : null;

  if (editId && !editPaper) {
    return (
      <Card padding={6} elevation="low">
        <EmptyState
          title="Paper not found"
          description="The requested paper could not be found or may have been deleted."
          icon={<Icon icon={DocumentTextIcon} size="lg" color="secondary" />}
          actions={
            <Button
              label="Back to Manage Papers"
              variant="primary"
              onClick={() => router.push("/admin/papers")}
            />
          }
        />
      </Card>
    );
  }

  return (
    <UploadFormInner
      key={editPaper ? editPaper.id : "new"}
      editId={editId}
      editPaper={editPaper}
      addPaper={addPaper}
      updatePaper={updatePaper}
    />
  );
}

export default function AdminUploadPage() {
  return (
    <Suspense fallback={<UploadFormSkeleton />}>
      <UploadFormLoader />
    </Suspense>
  );
}
