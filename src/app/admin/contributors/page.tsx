"use client";

import { useState, useEffect } from "react";
import {
  getAllContributors,
  addContributor,
  removeContributor,
  updateContributor,
  Contributor,
} from "@/lib/contributors";
import { useToast } from "@/components/Toast";

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow:
    "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

const inputClass =
  "w-full px-3 py-2.5 text-[13px] rounded-lg text-slate-800 bg-white outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-600/10";

export default function AdminContributorsPage() {
  const [contributors, setContributors] = useState<Contributor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [course, setCourse] = useState("");

  const { showToast } = useToast();

  const fetchContributors = async () => {
    setLoading(true);
    try {
      const data = await getAllContributors();
      setContributors(data);
    } catch (err) {
      console.error(err);
      showToast("Failed to load contributors", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContributors();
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

  const handleRemove = async (id: string, contributorName: string) => {
    if (!confirm(`Remove ${contributorName} from contributors?`)) return;
    try {
      await removeContributor(id);
      setContributors((prev) => prev.filter((c) => c.id !== id));
      showToast(`${contributorName} removed`, "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to remove contributor", "error");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1
            className="text-[22px] font-bold mb-1"
            style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}
          >
            Contributors
          </h1>
          <p className="text-[13px]" style={{ color: "#a39e98" }}>
            {contributors.length} students who helped build this resource
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchContributors}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#f6f5f4] text-slate-700 text-[13px] font-semibold rounded-lg hover:bg-[#e5e5e5] transition-colors duration-150 cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
            Refresh
          </button>
          <button
            onClick={() => {
              handleCancel();
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-150 cursor-pointer"
            style={{ boxShadow: "rgba(255,255,255,0.15) 0px 2px 0px inset" }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Contributor
          </button>
        </div>
      </div>

      {/* Add contributor form */}
      {showForm && (
        <div className="bg-white rounded-xl p-5 mb-6 animate-fade-in-up" style={cardStyle}>
          <h2
            className="text-[15px] font-bold mb-4"
            style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.25px" }}
          >
            {editingId ? "Edit Contributor" : "Add New Contributor"}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#a39e98" }}>
                  Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  required
                  className={inputClass}
                  style={{ boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#a39e98" }}>
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Computer Science"
                  className={inputClass}
                  style={{ boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#a39e98" }}>
                  Course
                </label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g. B.Tech"
                  className={inputClass}
                  style={{ boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2" style={{ borderTop: "1px solid rgba(0,0,0,0.05)" }}>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 text-[13px] font-medium rounded-lg text-slate-500 hover:bg-[#f6f5f4] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !name.trim()}
                className="px-5 py-2 text-[13px] font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
                style={{ boxShadow: "rgba(255,255,255,0.15) 0px 2px 0px inset" }}
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {submitting ? "Saving..." : editingId ? "Save Changes" : "Add Contributor"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contributors List */}
      <div className="bg-white rounded-xl overflow-hidden" style={cardStyle}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Name</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Course</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Department</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Added</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-right" style={{ color: "#a39e98" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-[13px]" style={{ color: "#a39e98" }}>
                    Loading contributors...
                  </td>
                </tr>
              ) : contributors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-16 text-[13px]" style={{ color: "#a39e98" }}>
                    No contributors added yet. Click &quot;Add Contributor&quot; to get started.
                  </td>
                </tr>
              ) : (
                contributors.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t transition-colors hover:bg-[#fafaf9]"
                    style={{ borderColor: "rgba(0,0,0,0.05)" }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold bg-primary-50 text-primary-700 shrink-0">
                          {c.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)}
                        </div>
                        <span className="text-[13px] font-semibold" style={{ color: "rgba(0,0,0,0.9)" }}>
                          {c.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>
                      {c.course || "—"}
                    </td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>
                      {c.department || "—"}
                    </td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>
                      {new Date(c.addedDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => handleEdit(c)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-blue-50 hover:text-blue-500 transition-colors cursor-pointer text-[#a39e98]"
                          title="Edit contributor"
                          aria-label={`Edit ${c.name}`}
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleRemove(c.id, c.name)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer text-[#a39e98]"
                          title="Remove contributor"
                          aria-label={`Remove ${c.name}`}
                        >
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
