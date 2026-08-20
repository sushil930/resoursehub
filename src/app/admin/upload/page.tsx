"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { useAdminPapers } from "@/lib/admin-context";
import {
  DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS, EXAM_TYPE_OPTIONS,
  SEMESTERS_BY_COURSE, EXAM_TYPE_COLORS, DEPT_COLORS,
} from "@/lib/data";
import { Department, CourseType, ExamType, FileFormat } from "@/lib/types";
import { UploadFormSkeleton } from "@/components/LoadingSkeletons";

import { AdminPreviewDetailedView } from "@/components/AdminPreviewDetailedView";

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

const inputClass =
  "w-full h-10 px-3.5 rounded-lg text-[13px] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/20";
const inputStyle = {
  border: "1px solid rgba(0,0,0,0.1)",
  background: "#f6f5f4",
  color: "rgba(0,0,0,0.9)",
};
const labelClass = "text-[11px] font-semibold uppercase tracking-widest block mb-1.5";
const labelStyle = { color: "#a39e98" };

interface UploadPageItem {
  id: string;
  file: File;
  previewUrl: string | null;
  status: "pending" | "extracted";
}

/* ── Main form ── */
function UploadFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("id") || null;
  const { papers, addPaper, updatePaper } = useAdminPapers();

  const editPaper = editId ? papers.find((p) => p.id === editId) : null;

  // Form state
  const [title,      setTitle]      = useState("");
  const [subject,    setSubject]    = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [examType,   setExamType]   = useState<ExamType | "">("");
  const [courseType, setCourseType] = useState<CourseType | "">("");
  const [courseCode, setCourseCode] = useState("");
  const [year,       setYear]       = useState<number | null>(2024);
  const [semester,   setSemester]   = useState(1);
  const [fileFormat, setFileFormat] = useState<FileFormat>("PDF");
  const [fileSize,   setFileSize]   = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [topics,     setTopics]     = useState<string[]>([]);
  const [content,    setContent]    = useState("");
  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [saved,      setSaved]      = useState(false);

  // AI Extraction state with Multi-Page support
  const [selectedPages, setSelectedPages]   = useState<UploadPageItem[]>([]);
  const [extracting, setExtracting]         = useState(false);
  const [extractSuccessMsg, setExtractSuccessMsg] = useState<string | null>(null);
  const [extractError, setExtractError]     = useState<string | null>(null);

  const maxSem = (courseType ? SEMESTERS_BY_COURSE[courseType as CourseType] : 8) || 8;

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      selectedPages.forEach((p) => {
        if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
      });
    };
  }, [selectedPages]);

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newItems: UploadPageItem[] = Array.from(fileList).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      file,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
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

  const handleExtractAI = async (scope: "auto" | "all" | "single" = "auto", singleId?: string) => {
    if (selectedPages.length === 0) return;
    setExtracting(true);
    setExtractError(null);
    setExtractSuccessMsg(null);

    try {
      const pendingPages = selectedPages.filter((p) => p.status === "pending");
      const extractedPages = selectedPages.filter((p) => p.status === "extracted");

      let pagesToScan: UploadPageItem[] = [];
      let mode: "full" | "append" = "full";

      if (scope === "single" && singleId) {
        pagesToScan = selectedPages.filter((p) => p.id === singleId);
        mode = content.trim() ? "append" : "full";
      } else if (scope === "all") {
        pagesToScan = selectedPages;
        mode = "full";
      } else {
        // "auto" mode: if some pages are already extracted and some are new, scan only the new/pending pages!
        if (extractedPages.length > 0 && pendingPages.length > 0) {
          pagesToScan = pendingPages;
          mode = "append";
        } else {
          pagesToScan = selectedPages;
          mode = "full";
        }
      }

      if (pagesToScan.length === 0) {
        pagesToScan = selectedPages;
        mode = "full";
      }

      const formData = new FormData();
      formData.append("mode", mode);
      pagesToScan.forEach((p) => {
        formData.append("files", p.file);
      });

      const res = await fetch("/api/extract-paper", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to extract paper data with AI");
      }

      const data = json.data;

      if (mode === "append") {
        // Incrementally append new questions and merge topics
        if (data.content?.trim()) {
          setContent((prev) => (prev.trim() ? `${prev.trim()}\n\n${data.content.trim()}` : data.content.trim()));
        }
        if (Array.isArray(data.topics) && data.topics.length > 0) {
          setTopics((prev) => Array.from(new Set([...prev, ...data.topics])));
        }
        // Fill empty metadata if missing
        if (!title && data.title) setTitle(data.title);
        if (!subject && data.subject) setSubject(data.subject);
        if (!department && data.department) setDepartment(data.department);
        if (!courseCode && data.courseCode) setCourseCode(data.courseCode);
      } else {
        // Full extraction for all pages
        if (data.title) setTitle(data.title);
        if (data.subject) setSubject(data.subject);
        if (data.department) setDepartment(data.department);
        if (data.examType) setExamType(data.examType);
        if (data.courseType) setCourseType(data.courseType);
        if (data.courseCode) setCourseCode(data.courseCode);
        if (data.year) setYear(data.year);
        if (data.semester) setSemester(data.semester);
        if (Array.isArray(data.topics) && data.topics.length > 0) setTopics(data.topics);
        if (data.content) setContent(data.content);
      }

      // Mark the scanned pages as extracted
      const scannedIds = new Set(pagesToScan.map((p) => p.id));
      setSelectedPages((prev) =>
        prev.map((p) => (scannedIds.has(p.id) ? { ...p, status: "extracted" } : p))
      );

      // Auto-calculate cumulative file size
      const totalBytes = selectedPages.reduce((acc, p) => acc + p.file.size, 0);
      const sizeInMB = (totalBytes / (1024 * 1024)).toFixed(1);
      setFileSize(`${sizeInMB} MB`);

      if (mode === "append") {
        setExtractSuccessMsg(
          `Successfully scanned ${pagesToScan.length} added page(s) and appended to the paper content!`
        );
      } else {
        setExtractSuccessMsg(
          `AI extraction complete across ${pagesToScan.length} page(s)! All fields and markdown have been populated.`
        );
      }
    } catch (err: any) {
      console.error(err);
      setExtractError(err.message || "An error occurred during AI extraction.");
    } finally {
      setExtracting(false);
    }
  };

  // Pre-fill for edit mode
  useEffect(() => {
    if (editPaper) {
      setTitle(editPaper.title || "");
      setSubject(editPaper.subject || "");
      setDepartment(editPaper.department || "");
      setExamType(editPaper.examType || "");
      setCourseType(editPaper.courseType || "");
      setCourseCode(editPaper.courseCode || "");
      setYear(editPaper.year ?? 2024);
      setSemester(editPaper.semester || 1);
      setFileFormat(editPaper.fileFormat || "PDF");
      setFileSize(editPaper.fileSize || "0 MB");
      setTopics(editPaper.topics || []);
      setContent(editPaper.content || "");
    }
  }, [editPaper]);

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
    if (!title.trim())      e.title      = "Title is required";
    if (!subject.trim())    e.subject    = "Subject is required";
    if (!department)        e.department = "Select a department";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title: title || "", 
      subject: subject || "",
      department: department as Department,
      examType:   (examType || "Class Test") as ExamType,
      courseType: (courseType || "BCA") as CourseType,
      courseCode: courseCode || "", 
      year: year ?? 2024, 
      semester: semester || 1, 
      fileFormat: fileFormat || "PDF",
      fileSize: fileSize || "0 MB", 
      topics: topics || [], 
      content: content || "", 
      downloads: editPaper?.downloads ?? 0,
      addedDate: editPaper?.addedDate ?? new Date().toISOString().split("T")[0],
      status: editPaper?.status ?? "active",
      uploadedBy: "admin",
    };
    if (editId) {
      updatePaper(editId, payload);
    } else {
      addPaper(payload);
    }
    setSaved(true);
    setTimeout(() => router.push("/admin/papers"), 800);
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold mb-1" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
          {editId ? "Edit Paper" : "Upload Paper"}
        </h1>
        <p className="text-[13px]" style={{ color: "#a39e98" }}>
          {editId ? `Editing: ${editPaper?.title}` : "Add a new PYQ paper to the hub"}
        </p>
      </div>

      {saved && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50" style={{ border: "1px solid rgba(16,185,129,0.2)" }}>
          <svg className="w-4 h-4 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span className="text-[13px] font-medium text-emerald-700">Paper saved! Redirecting…</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* ── Left: Form ── */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 min-w-0 w-full lg:w-1/2">

          {/* ── AI Auto-Extract Paper Details Card ── */}
          {!editId && (
            <div className="bg-white rounded-xl p-5 flex flex-col gap-4" style={cardStyle}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center font-bold text-xs shrink-0">
                    ✨
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>
                      Auto-Extract Paper with AI
                    </h2>
                    <p className="text-[11px]" style={{ color: "#a39e98" }}>
                      Upload paper pages (single or multi-page images / PDF) to extract details & markdown automatically
                    </p>
                  </div>
                </div>

                {selectedPages.length > 0 && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 border border-primary-200/50">
                      {selectedPages.length} {selectedPages.length === 1 ? "Page" : "Pages"}
                    </span>
                    {selectedPages.some((p) => p.status === "pending") && selectedPages.some((p) => p.status === "extracted") && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/50">
                        {selectedPages.filter((p) => p.status === "pending").length} new
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Hidden file input for adding pages */}
              <input
                type="file"
                id="ai-paper-upload"
                multiple
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  handleAddFiles(e.target.files);
                  e.target.value = "";
                }}
              />

              {/* Multi-page Gallery or Initial Drop Zone */}
              {selectedPages.length === 0 ? (
                <label
                  htmlFor="ai-paper-upload"
                  className="w-full min-h-[105px] p-4 rounded-xl border border-dashed border-gray-300 hover:border-primary-500 bg-gray-50/60 hover:bg-primary-50/20 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center group"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </div>
                  <div>
                    <span className="text-[13px] font-semibold text-gray-800">
                      Upload question paper page(s)
                    </span>
                    <span className="text-[11px] text-gray-500 block mt-0.5">
                      Select single or multiple images/PDFs • Click to browse or drag & drop
                    </span>
                  </div>
                </label>
              ) : (
                <div className="flex flex-col gap-3">
                  {/* Pages Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {selectedPages.map((pageItem, idx) => {
                      const isPending = pageItem.status === "pending";
                      return (
                        <div
                          key={pageItem.id}
                          className={`relative rounded-lg border p-2 flex flex-col gap-1.5 group transition-all ${
                            isPending
                              ? "border-blue-300/80 bg-blue-50/20 hover:border-blue-400"
                              : "border-gray-200 bg-gray-50/80 hover:border-gray-300"
                          }`}
                        >
                          {/* Page Header Bar */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white text-gray-700 border border-gray-200 shadow-xs">
                                Page {idx + 1}
                              </span>
                              {isPending ? (
                                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-blue-100/70 text-blue-700">
                                  New
                                </span>
                              ) : (
                                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-emerald-100/70 text-emerald-700 flex items-center gap-0.5">
                                  ✓ Scanned
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-0.5">
                              {/* Move left */}
                              <button
                                type="button"
                                onClick={() => handleMovePage(idx, "prev")}
                                disabled={idx === 0 || extracting}
                                title="Move page left"
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed text-gray-600"
                              >
                                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <polyline points="15 18 9 12 15 6" />
                                </svg>
                              </button>

                              {/* Move right */}
                              <button
                                type="button"
                                onClick={() => handleMovePage(idx, "next")}
                                disabled={idx === selectedPages.length - 1 || extracting}
                                title="Move page right"
                                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed text-gray-600"
                              >
                                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                  <polyline points="9 18 15 12 9 6" />
                                </svg>
                              </button>

                              {/* Remove page button */}
                              <button
                                type="button"
                                onClick={() => handleRemovePage(pageItem.id)}
                                disabled={extracting}
                                title={`Remove Page ${idx + 1}`}
                                className="p-1 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors ml-0.5"
                              >
                                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Thumbnail */}
                          <div className="w-full h-24 rounded bg-white border border-gray-100 flex items-center justify-center overflow-hidden">
                            {pageItem.previewUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={pageItem.previewUrl}
                                alt={`Page ${idx + 1}`}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <div className="flex flex-col items-center justify-center gap-1 text-gray-400">
                                <svg className="w-6 h-6 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                  <line x1="16" y1="13" x2="8" y2="13" />
                                  <line x1="16" y1="17" x2="8" y2="17" />
                                  <polyline points="10 9 9 9 8 9" />
                                </svg>
                                <span className="text-[9px] font-medium text-gray-500">PDF Document</span>
                              </div>
                            )}
                          </div>

                          {/* File Name, Scan button, & Remove option */}
                          <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-gray-100/80">
                            <span className="truncate max-w-[55px]" title={pageItem.file.name}>
                              {pageItem.file.name}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleExtractAI("single", pageItem.id)}
                                disabled={extracting}
                                className="text-[10px] font-semibold text-primary-600 hover:text-primary-800 disabled:opacity-50 cursor-pointer"
                                title={isPending ? "Scan only this page" : "Re-scan only this page"}
                              >
                                {isPending ? "Scan" : "Re-scan"}
                              </button>
                              <span className="text-gray-300">•</span>
                              <button
                                type="button"
                                onClick={() => handleRemovePage(pageItem.id)}
                                disabled={extracting}
                                className="text-[10px] font-medium text-red-500 hover:text-red-700 hover:underline disabled:opacity-50 cursor-pointer"
                                title={`Remove Page ${idx + 1}`}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Add Page Card Tile */}
                    <label
                      htmlFor="ai-paper-upload"
                      className="rounded-lg border border-dashed border-gray-300 hover:border-primary-500 bg-white/70 hover:bg-primary-50/20 p-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all text-center min-h-[120px] group"
                    >
                      <div className="w-7 h-7 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                      </div>
                      <span className="text-[11px] font-medium text-gray-700 group-hover:text-primary-700">
                        + Add Page
                      </span>
                    </label>
                  </div>

                  {/* Actions Bar */}
                  {(() => {
                    const pendingCount = selectedPages.filter((p) => p.status === "pending").length;
                    const extractedCount = selectedPages.filter((p) => p.status === "extracted").length;
                    const isIncremental = extractedCount > 0 && pendingCount > 0;

                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor="ai-paper-upload"
                            className="px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary-400 bg-gray-50 hover:bg-primary-50/30 text-gray-700 hover:text-primary-700 text-[12px] font-medium cursor-pointer transition-colors flex items-center gap-1.5"
                          >
                            <svg className="w-3.5 h-3.5 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <line x1="12" y1="5" x2="12" y2="19" />
                              <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            Add Page
                          </label>

                          {isIncremental && (
                            <button
                              type="button"
                              onClick={() => handleExtractAI("all")}
                              disabled={extracting}
                              className="px-2.5 py-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 text-[12px] font-medium transition-colors cursor-pointer"
                              title="Re-scan all pages from scratch"
                            >
                              Re-scan all
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={handleClearAllPages}
                            className="px-3 py-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 text-[12px] font-medium transition-colors cursor-pointer"
                          >
                            Clear all
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleExtractAI("auto")}
                          disabled={selectedPages.length === 0 || extracting}
                          className="h-9 px-4 rounded-lg bg-primary-600 text-white text-[12px] font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {extracting ? (
                            <>
                              <svg className="w-3.5 h-3.5 animate-spin text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                                <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" />
                              </svg>
                              {isIncremental
                                ? `Scanning ${pendingCount} added page(s)...`
                                : `Extracting ${selectedPages.length} ${selectedPages.length === 1 ? "page" : "pages"}...`}
                            </>
                          ) : (
                            <>
                              {isIncremental ? (
                                <>✨ Scan Added Page ({pendingCount} new)</>
                              ) : pendingCount === 0 ? (
                                <>✓ Re-scan All Pages ({selectedPages.length})</>
                              ) : (
                                <>✨ Extract with AI ({selectedPages.length} {selectedPages.length === 1 ? "page" : "pages"})</>
                              )}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Extraction Alerts */}
              {extractError && (
                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-[12px] flex items-center gap-2">
                  <svg className="w-4 h-4 shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{extractError}</span>
                </div>
              )}

              {extractSuccessMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 text-emerald-700 text-[12px] flex items-center gap-2">
                  <svg className="w-4 h-4 shrink-0 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{extractSuccessMsg}</span>
                </div>
              )}
            </div>
          )}

          {/* Markdown Content */}
          <div className="bg-white rounded-xl p-5 flex flex-col gap-3" style={cardStyle}>
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>Paper Content (Markdown)</h2>
              <button
                type="button"
                onClick={() => {
                  const tableTemplate = `\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Data 1 | Data 2 | Data 3 |\n| Data 4 | Data 5 | Data 6 |\n`;
                  setContent((prev) => (prev ? `${prev.trim()}\n${tableTemplate}` : tableTemplate.trim()));
                }}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium text-gray-700 bg-gray-100 hover:bg-primary-50 hover:text-primary-700 transition-colors flex items-center gap-1 cursor-pointer"
                title="Insert Markdown Table template"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
                </svg>
                + Insert Table
              </button>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={"# Section A\nWrite the question paper content here...\n\n| Process | Burst Time | Priority |\n| --- | --- | --- |\n| P1 | 5 | 2 |"}
              className="w-full min-h-[300px] p-4 rounded-lg text-[13px] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/20 font-mono resize-y"
              style={inputStyle}
            />
          </div>

          {/* Core info */}
          <div className="bg-white rounded-xl p-5 flex flex-col gap-4" style={cardStyle}>
            <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>Paper Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass} style={labelStyle}>Title <span className="text-red-400">*</span></label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Data Structures & Algorithms" />
                {errors.title && <p className="text-[11px] text-red-500 mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Subject <span className="text-red-400">*</span></label>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Data Structures" />
                {errors.subject && <p className="text-[11px] text-red-500 mt-1">{errors.subject}</p>}
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Course Code</label>
                <input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. CS301" />
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Department <span className="text-red-400">*</span></label>
                <input
                  list="departmentList"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Select or type..."
                />
                <datalist id="departmentList">
                  {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d} />)}
                </datalist>
                {errors.department && <p className="text-[11px] text-red-500 mt-1">{errors.department}</p>}
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Exam Type</label>
                <select value={examType} onChange={(e) => setExamType(e.target.value as ExamType)} className={inputClass} style={inputStyle}>
                  <option value="">Select…</option>
                  {EXAM_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Course Type</label>
                <input
                  list="courseTypeList"
                  value={courseType}
                  onChange={(e) => { setCourseType(e.target.value as CourseType); setSemester(1); }}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Select or type..."
                />
                <datalist id="courseTypeList">
                  {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Semester</label>
                <select value={semester} onChange={(e) => setSemester(parseInt(e.target.value))} className={inputClass} style={inputStyle}>
                  {Array.from({ length: maxSem }, (_, i) => i + 1).map((s) => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass} style={labelStyle}>Year</label>
                <select
                  value={year ?? ""}
                  onChange={(e) => setYear(e.target.value ? parseInt(e.target.value, 10) : null)}
                  className={inputClass}
                  style={inputStyle}
                >
                  <option value="">Year not set</option>
                  {Array.from({ length: 15 }, (_, i) => 2024 - i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

            </div>
          </div>

          {/* Topics */}
          <div className="bg-white rounded-xl p-5 flex flex-col gap-3" style={cardStyle}>
            <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>Topics / Keywords</h2>
            <div className="flex gap-2">
              <input
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTopic(); } }}
                placeholder="Type a topic and press Enter or Add"
                className={`${inputClass} flex-1`}
                style={inputStyle}
              />
              <button
                type="button" onClick={addTopic}
                className="px-4 h-10 text-[13px] font-medium rounded-lg hover:bg-primary-50 hover:text-primary-600 transition-colors cursor-pointer"
                style={{ border: "1px solid rgba(0,0,0,0.1)", color: "#615d59", background: "#f6f5f4" }}
              >
                Add
              </button>
            </div>
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {topics.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium"
                    style={{ background: "#eef2ff", color: "#4f46e5" }}
                  >
                    {t}
                    <button type="button" onClick={() => removeTopic(t)} className="ml-0.5 hover:opacity-60 cursor-pointer">
                      <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-5 py-2 text-[13px] font-medium rounded-lg hover:bg-[#f6f5f4] transition-colors cursor-pointer"
              style={{ color: "#615d59" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors cursor-pointer"
            >
              {editId ? "Save Changes" : "Upload Paper"}
            </button>
          </div>
        </form>

        {/* ── Right: Live Preview ── */}
        <div className="w-full lg:w-1/2 shrink-0 min-w-0">
          <div className="lg:sticky lg:top-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "#a39e98" }}>Live Preview</h2>
            </div>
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
            <p className="text-[11px] text-center mt-1" style={{ color: "#c4c0bc" }}>
              This is how users will see this paper
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminUploadPage() {
  return (
    <Suspense fallback={<UploadFormSkeleton />}>
      <UploadFormInner />
    </Suspense>
  );
}
