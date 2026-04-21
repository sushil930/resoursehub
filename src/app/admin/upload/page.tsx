"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useAdminPapers } from "@/lib/admin-context";
import {
  DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS, EXAM_TYPE_OPTIONS,
  FORMAT_OPTIONS, SEMESTERS_BY_COURSE,
} from "@/lib/data";
import { Department, CourseType, ExamType, FileFormat } from "@/lib/types";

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

function UploadFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("id") ? parseInt(params.get("id")!) : null;
  const { papers, addPaper, updatePaper } = useAdminPapers();

  const editPaper = editId ? papers.find((p) => p.id === editId) : null;

  // Form state
  const [title,      setTitle]      = useState("");
  const [subject,    setSubject]    = useState("");
  const [department, setDepartment] = useState<Department | "">("");
  const [examType,   setExamType]   = useState<ExamType | "">("");
  const [courseType, setCourseType] = useState<CourseType | "">("");
  const [courseCode, setCourseCode] = useState("");
  const [year,       setYear]       = useState(2024);
  const [semester,   setSemester]   = useState(1);
  const [fileFormat, setFileFormat] = useState<FileFormat>("PDF");
  const [fileSize,   setFileSize]   = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [topics,     setTopics]     = useState<string[]>([]);
  const [dragging,   setDragging]   = useState(false);
  const [fileName,   setFileName]   = useState("");
  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [saved,      setSaved]      = useState(false);

  const maxSem = courseType ? SEMESTERS_BY_COURSE[courseType as CourseType] : 8;

  // Pre-fill for edit mode
  useEffect(() => {
    if (editPaper) {
      setTitle(editPaper.title);
      setSubject(editPaper.subject);
      setDepartment(editPaper.department);
      setExamType(editPaper.examType);
      setCourseType(editPaper.courseType);
      setCourseCode(editPaper.courseCode);
      setYear(editPaper.year);
      setSemester(editPaper.semester);
      setFileFormat(editPaper.fileFormat);
      setFileSize(editPaper.fileSize);
      setTopics(editPaper.topics);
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

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setFileName(file.name);
      setFileSize((file.size / 1024 / 1024).toFixed(1) + " MB");
      setFileFormat(file.name.endsWith(".docx") ? "DOCX" : "PDF");
    }
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim())      e.title      = "Title is required";
    if (!subject.trim())    e.subject    = "Subject is required";
    if (!department)        e.department = "Select a department";
    if (!examType)          e.examType   = "Select an exam type";
    if (!courseType)        e.courseType = "Select a course type";
    if (!courseCode.trim()) e.courseCode = "Course code is required";
    if (!fileSize.trim())   e.fileSize   = "File size is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      title, subject,
      department: department as Department,
      examType:   examType as ExamType,
      courseType: courseType as CourseType,
      courseCode, year, semester, fileFormat,
      fileSize, topics, downloads: editPaper?.downloads ?? 0,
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
    <div className="max-w-2xl">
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

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">

        {/* File drop zone */}
        {!editId && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className="rounded-xl flex flex-col items-center justify-center gap-2 py-10 transition-all duration-150 cursor-pointer"
            style={{
              border: `2px dashed ${dragging ? "#4f46e5" : "rgba(0,0,0,0.12)"}`,
              background: dragging ? "#eef2ff" : "#fafafa",
            }}
            onClick={() => document.getElementById("file-input")?.click()}
          >
            <svg className="w-8 h-8" style={{ color: dragging ? "#4f46e5" : "#a39e98" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <p className="text-[13px] font-medium" style={{ color: "#615d59" }}>
              {fileName ? fileName : "Drop PDF or DOCX here, or click to browse"}
            </p>
            <p className="text-[11px]" style={{ color: "#a39e98" }}>Max size: 20 MB</p>
            <input id="file-input" type="file" accept=".pdf,.docx" className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setFileName(file.name);
                  setFileSize((file.size / 1024 / 1024).toFixed(1) + " MB");
                  setFileFormat(file.name.endsWith(".docx") ? "DOCX" : "PDF");
                }
              }}
            />
          </div>
        )}

        {/* Core info */}
        <div className="bg-white rounded-xl p-5 flex flex-col gap-4" style={cardStyle}>
          <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>Paper Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelClass} style={labelStyle}>Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Data Structures & Algorithms" />
              {errors.title && <p className="text-[11px] text-red-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>Subject *</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Data Structures" />
              {errors.subject && <p className="text-[11px] text-red-500 mt-1">{errors.subject}</p>}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>Course Code *</label>
              <input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. CS301" />
              {errors.courseCode && <p className="text-[11px] text-red-500 mt-1">{errors.courseCode}</p>}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>Department *</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value as Department)} className={inputClass} style={inputStyle}>
                <option value="">Select…</option>
                {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {errors.department && <p className="text-[11px] text-red-500 mt-1">{errors.department}</p>}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>Exam Type *</label>
              <select value={examType} onChange={(e) => setExamType(e.target.value as ExamType)} className={inputClass} style={inputStyle}>
                <option value="">Select…</option>
                {EXAM_TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.examType && <p className="text-[11px] text-red-500 mt-1">{errors.examType}</p>}
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>Course Type *</label>
              <select value={courseType} onChange={(e) => { setCourseType(e.target.value as CourseType); setSemester(1); }} className={inputClass} style={inputStyle}>
                <option value="">Select…</option>
                {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.courseType && <p className="text-[11px] text-red-500 mt-1">{errors.courseType}</p>}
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
              <select value={year} onChange={(e) => setYear(parseInt(e.target.value))} className={inputClass} style={inputStyle}>
                {Array.from({ length: 15 }, (_, i) => 2024 - i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>File Format</label>
              <div className="flex gap-2">
                {FORMAT_OPTIONS.map((f) => (
                  <button
                    key={f} type="button"
                    onClick={() => setFileFormat(f)}
                    className={`flex-1 h-10 text-[13px] font-medium rounded-lg transition-all duration-150 cursor-pointer ${
                      fileFormat === f ? "bg-primary-600 text-white" : "hover:border-primary-400"
                    }`}
                    style={fileFormat !== f ? { border: "1px solid rgba(0,0,0,0.1)", background: "#f6f5f4", color: "#615d59" } : {}}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass} style={labelStyle}>File Size *</label>
              <input value={fileSize} onChange={(e) => setFileSize(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. 2.4 MB" />
              {errors.fileSize && <p className="text-[11px] text-red-500 mt-1">{errors.fileSize}</p>}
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
    </div>
  );
}

export default function AdminUploadPage() {
  return (
    <Suspense fallback={<div className="text-[13px]" style={{ color: "#a39e98" }}>Loading…</div>}>
      <UploadFormInner />
    </Suspense>
  );
}
