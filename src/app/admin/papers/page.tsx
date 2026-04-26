"use client";

import Link from "next/link";
import { useState, useMemo } from "react";
import { useAdminPapers } from "@/lib/admin-context";
import { AdminPaper } from "@/lib/types";
import { EXAM_TYPE_COLORS, DEPT_COLORS } from "@/lib/data";

type SortKey = "title" | "department" | "year" | "downloads" | "addedDate" | "status";

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

function formatYear(year: AdminPaper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

import { AdminPreviewDetailedView } from "@/components/AdminPreviewDetailedView";

function ConfirmModal({
  title, message, danger, onConfirm, onCancel,
}: {
  title: string; message: string; danger?: boolean;
  onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-[2px]">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm" style={{ ...cardStyle, boxShadow: "0px 10px 40px rgba(0,0,0,0.12)" }}>
        <h3 className="text-[16px] font-bold mb-2" style={{ color: "rgba(0,0,0,0.9)" }}>{title}</h3>
        <p className="text-[13px] mb-5 leading-relaxed" style={{ color: "#615d59" }}>{message}</p>
        <div className="flex gap-2.5 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-[13px] font-medium rounded-lg hover:bg-[#f6f5f4] transition-colors cursor-pointer" style={{ color: "#615d59" }}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-[13px] font-semibold text-white rounded-lg transition-colors cursor-pointer ${danger ? "bg-red-500 hover:bg-red-600" : "bg-primary-600 hover:bg-primary-700"}`}
          >
            {danger ? "Delete" : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminPapersPage() {
  const { papers, archivePaper, restorePaper, deletePaper, bulkArchive, bulkDelete } = useAdminPapers();

  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("all");
  const [sortKey, setSortKey]         = useState<SortKey>("addedDate");
  const [sortAsc, setSortAsc]         = useState(false);
  const [selected, setSelected]       = useState<Set<string>>(new Set());
  const [modal, setModal]             = useState<{ type: "delete" | "archive" | "bulk-delete" | "bulk-archive"; ids: string[] } | null>(null);
  const [previewPaper, setPreviewPaper] = useState<AdminPaper | null>(null);

  // Filtered + sorted
  const rows = useMemo(() => {
    let list = papers.filter((p) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.courseCode.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || p.status === statusFilter;
      return matchSearch && matchStatus;
    });

    list.sort((a, b) => {
      let av: string | number = (sortKey === "year" ? a.year ?? Number.NEGATIVE_INFINITY : a[sortKey]) as string | number;
      let bv: string | number = (sortKey === "year" ? b.year ?? Number.NEGATIVE_INFINITY : b[sortKey]) as string | number;
      if (typeof av === "string") av = av.toLowerCase();
      if (typeof bv === "string") bv = bv.toLowerCase();
      return sortAsc ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
    return list;
  }, [papers, search, statusFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.id)));
  };

  const SortIcon = ({ k }: { k: SortKey }) => (
    <svg className={`w-3 h-3 transition-opacity ${sortKey === k ? "opacity-100" : "opacity-30"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      {sortKey === k && sortAsc ? <polyline points="18 15 12 9 6 15" /> : <polyline points="6 9 12 15 18 9" />}
    </svg>
  );

  const handleModalConfirm = () => {
    if (!modal) return;
    if (modal.type === "delete")       deletePaper(modal.ids[0]);
    if (modal.type === "archive")      archivePaper(modal.ids[0]);
    if (modal.type === "bulk-delete")  { bulkDelete(modal.ids); setSelected(new Set()); }
    if (modal.type === "bulk-archive") { bulkArchive(modal.ids); setSelected(new Set()); }
    setModal(null);
  };

  const formatDl = (n: number) => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : n.toString();

  return (
    <div>
      {modal && (
        <ConfirmModal
          title={modal.type.includes("delete") ? "Delete Paper" : "Archive Paper"}
          message={
            modal.type.includes("bulk")
              ? `${modal.ids.length} papers will be ${modal.type.includes("delete") ? "permanently deleted" : "archived"}. This cannot be undone.`
              : modal.type === "delete"
              ? "This paper will be permanently deleted. This cannot be undone."
              : "This paper will be hidden from the public site. You can restore it later."
          }
          danger={modal.type.includes("delete")}
          onConfirm={handleModalConfirm}
          onCancel={() => setModal(null)}
        />
      )}

      {/* Preview Modal */}
      {previewPaper && (
        <div className="fixed inset-0 z-50 flex flex-col p-4 sm:p-8 bg-black/50 backdrop-blur-sm overflow-hidden">
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setPreviewPaper(null)}
              className="bg-white/10 hover:bg-white/20 text-white rounded-full p-2 transition-colors cursor-pointer"
              title="Close Preview"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-canvas rounded-2xl shadow-2xl mx-auto w-full max-w-6xl p-4 sm:p-8">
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
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-[22px] font-bold mb-1" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
            Manage Papers
          </h1>
          <p className="text-[13px]" style={{ color: "#a39e98" }}>
            {rows.length} of {papers.length} papers
          </p>
        </div>
        <Link
          href="/admin/upload"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-150 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Upload Paper
        </Link>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl p-4 mb-4 flex flex-wrap items-center gap-3" style={cardStyle}>
        {/* Search */}
        <div className="relative flex-1 min-w-[180px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "#a39e98" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, dept, code…"
            className="w-full h-9 pl-9 pr-3 text-[13px] rounded-lg outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/20"
            style={{ border: "1px solid rgba(0,0,0,0.1)", background: "#f6f5f4", color: "rgba(0,0,0,0.9)" }}
          />
        </div>

        {/* Status filter */}
        <div className="flex rounded-lg overflow-hidden" style={{ border: "1px solid rgba(0,0,0,0.1)" }}>
          {(["all", "active", "archived"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-[12px] font-medium capitalize transition-colors duration-150 cursor-pointer ${
                statusFilter === s ? "bg-primary-600 text-white" : "hover:bg-[#f6f5f4]"
              }`}
              style={statusFilter !== s ? { color: "#615d59" } : {}}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-[12px] font-medium" style={{ color: "#615d59" }}>{selected.size} selected</span>
            <button
              onClick={() => setModal({ type: "bulk-archive", ids: Array.from(selected) })}
              className="px-3 py-1.5 text-[12px] font-medium rounded-lg hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
              style={{ border: "1px solid rgba(0,0,0,0.1)", color: "#615d59" }}
            >
              Archive
            </button>
            <button
              onClick={() => setModal({ type: "bulk-delete", ids: Array.from(selected) })}
              className="px-3 py-1.5 text-[12px] font-medium rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl overflow-hidden" style={cardStyle}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
                <th className="pl-4 pr-2 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="w-3.5 h-3.5 rounded accent-primary-600 cursor-pointer"
                  />
                </th>
                {([
                  ["title",     "Title"],
                  ["department","Department"],
                  ["year",      "Year"],
                  ["downloads", "Downloads"],
                  ["addedDate", "Added"],
                  ["status",    "Status"],
                ] as [SortKey, string][]).map(([k, label]) => (
                  <th
                    key={k}
                    onClick={() => toggleSort(k)}
                    className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide cursor-pointer select-none hover:text-primary-600 transition-colors"
                    style={{ color: "#a39e98" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      {label} <SortIcon k={k} />
                    </span>
                  </th>
                ))}
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-[13px]" style={{ color: "#a39e98" }}>
                    No papers match your filters.
                  </td>
                </tr>
              )}
              {rows.map((p) => {
                const examC = EXAM_TYPE_COLORS[p.examType as keyof typeof EXAM_TYPE_COLORS] ?? { bg: "bg-[#f5f5f5]", text: "text-[#737373]" };
                const deptC = DEPT_COLORS[p.department] || { bg: "bg-slate-50", text: "text-slate-600" };
                return (
                  <tr
                    key={p.id}
                    className={`border-t transition-colors hover:bg-[#fafaf9] ${selected.has(p.id) ? "bg-primary-50/40" : ""}`}
                    style={{ borderColor: "rgba(0,0,0,0.05)" }}
                  >
                    <td className="pl-4 pr-2 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        className="w-3.5 h-3.5 rounded accent-primary-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-3 py-3 max-w-[200px]">
                      <p className="text-[13px] font-semibold truncate" style={{ color: "rgba(0,0,0,0.9)" }}>{p.title}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {p.examType && <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${examC.bg} ${examC.text}`}>{p.examType}</span>}
                        <span className="text-[10px]" style={{ color: "#a39e98" }}>· {p.courseCode}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${deptC.bg} ${deptC.text}`}>{p.department}</span>
                    </td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>{formatYear(p.year)}</td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>{formatDl(p.downloads)}</td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#a39e98" }}>{p.addedDate}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${p.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        {/* Preview */}
                        <button
                          onClick={() => setPreviewPaper(p)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                          style={{ color: "#a39e98" }}
                          title="Preview"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                        {/* Edit */}
                        <Link
                          href={`/admin/upload?id=${p.id}`}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-primary-50 hover:text-primary-600 transition-colors cursor-pointer"
                          style={{ color: "#a39e98" }}
                          title="Edit"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </Link>
                        {/* Archive / Restore */}
                        {p.status === "active" ? (
                          <button
                            onClick={() => setModal({ type: "archive", ids: [p.id] })}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-amber-50 hover:text-amber-600 transition-colors cursor-pointer"
                            style={{ color: "#a39e98" }}
                            title="Archive"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" />
                            </svg>
                          </button>
                        ) : (
                          <button
                            onClick={() => restorePaper(p.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-emerald-50 hover:text-emerald-600 transition-colors cursor-pointer"
                            style={{ color: "#a39e98" }}
                            title="Restore"
                          >
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="1 4 1 10 7 10" />
                              <path d="M3.51 15a9 9 0 1 0 .49-3.5" />
                            </svg>
                          </button>
                        )}
                        {/* Delete */}
                        <button
                          onClick={() => setModal({ type: "delete", ids: [p.id] })}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer"
                          style={{ color: "#a39e98" }}
                          title="Delete"
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
