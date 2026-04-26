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

import ReactMarkdown from "react-markdown";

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

function formatYear(year: number | null): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

function PreviewDetailedView({
  title, subject, department, examType, courseType, courseCode, year, semester, topics, content
}: {
  title: string; subject: string; department: string; examType: string;
  courseType: string; courseCode: string; year: number | null; semester: number; topics: string[]; content: string;
}) {
  return (
    <div className="flex flex-col gap-6 w-full max-w-full overflow-hidden pointer-events-none select-none">
      {/* Main Content Area */}
      <article className="min-w-0 bg-white dark:bg-slate-900 rounded-xl shadow-card p-6 border border-black/5 dark:border-white/10">
        <header className="mb-6 pb-5 border-b border-black/5 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {examType && (
              <span className="px-2 py-0.5 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-[10px] font-bold rounded-full uppercase">
                {examType}
              </span>
            )}
            <span className="text-xs font-medium text-warm-500">{formatYear(year)}</span>
            {courseCode?.trim() && (
              <span className="text-xs font-medium text-warm-500">Code: {courseCode}</span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold tracking-display-sm text-slate-900 dark:text-white mb-3 leading-tight break-words">
            {title || "Paper Title"}
          </h1>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-warm-500">
            <span>{subject || "Subject"}</span>
            <span>{department || "Department"}</span>
            <span>Semester {semester}</span>
            <span>{courseType || "Course Type"}</span>
          </div>
        </header>

        <section className="prose prose-sm prose-slate dark:prose-invert prose-primary max-w-none break-words">
          {content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
          ) : (
            <div className="text-center py-8 text-warm-500 italic bg-canvas dark:bg-slate-800/50 rounded-lg">
              <p>Markdown content will appear here.</p>
            </div>
          )}
        </section>
      </article>

      {/* Sidebar Info Area */}
      <aside className="min-w-0 surface-raised rounded-xl border border-black/5 dark:border-white/10 shadow-card p-5">
        <div className="mb-5 pb-5 border-b border-black/5 dark:border-white/10">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Quick Info</h3>
          <dl className="grid grid-cols-[90px_1fr] gap-y-2 text-xs min-w-0">
            <dt className="text-warm-500">Exam Type</dt>
            <dd className="text-slate-800 dark:text-slate-100 break-words">{examType || "—"}</dd>
            <dt className="text-warm-500">Year</dt>
            <dd className="text-slate-800 dark:text-slate-100">{formatYear(year)}</dd>
            <dt className="text-warm-500">Course</dt>
            <dd className="text-slate-800 dark:text-slate-100 break-words">{courseType || "—"}</dd>
            <dt className="text-warm-500">Semester</dt>
            <dd className="text-slate-800 dark:text-slate-100">{semester}</dd>
          </dl>
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Topics</h3>
          {topics?.length ? (
            <div className="flex flex-wrap gap-1.5 min-w-0 overflow-hidden">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className="px-2 py-0.5 bg-warm-white dark:bg-slate-800 text-warm-500 text-[10px] font-semibold rounded-md border border-black/5 dark:border-white/10 max-w-full break-words whitespace-normal"
                >
                  {topic}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-warm-500">No topics added yet.</p>
          )}
        </div>
      </aside>
    </div>
  );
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

  const maxSem = courseType ? SEMESTERS_BY_COURSE[courseType as CourseType] : 8;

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

          {/* Markdown Content */}
          <div className="bg-white rounded-xl p-5 flex flex-col gap-3" style={cardStyle}>
            <h2 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.85)" }}>Paper Content (Markdown)</h2>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={"# Section A\nWrite the question paper content here..."}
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
                <select value={department} onChange={(e) => setDepartment(e.target.value as Department)} className={inputClass} style={inputStyle}>
                  <option value="">Select…</option>
                  {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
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
                <select value={courseType} onChange={(e) => { setCourseType(e.target.value as CourseType); setSemester(1); }} className={inputClass} style={inputStyle}>
                  <option value="">Select…</option>
                  {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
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
            <PreviewDetailedView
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
