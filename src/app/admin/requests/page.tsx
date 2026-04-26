"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, doc, deleteDoc, updateDoc, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/components/Toast";

type PaperRequest = {
  id: string;
  subjectName: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
  status: string;
  createdAt: any;
};

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<PaperRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "paperRequests"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const reqs: PaperRequest[] = [];
      snapshot.forEach((doc) => {
        reqs.push({ id: doc.id, ...doc.data() } as PaperRequest);
      });
      setRequests(reqs);
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this request?")) return;
    try {
      await deleteDoc(doc(db, "paperRequests", id));
      setRequests(requests.filter((r) => r.id !== id));
    } catch (error) {
      console.error("Error deleting request:", error);
      showToast("Failed to delete request", "error");
    }
  };

  const handleMarkComplete = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    try {
      await updateDoc(doc(db, "paperRequests", id), { status: newStatus });
      setRequests(requests.map((r) => r.id === id ? { ...r, status: newStatus } : r));
    } catch (error) {
      console.error("Error updating status:", error);
      showToast("Failed to update status", "error");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-[22px] font-bold mb-1" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
            Paper Requests
          </h1>
          <p className="text-[13px]" style={{ color: "#a39e98" }}>
            {requests.length} requests from students
          </p>
        </div>
        <button
          onClick={fetchRequests}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#f6f5f4] text-slate-700 text-[13px] font-semibold rounded-lg hover:bg-[#e5e5e5] transition-colors duration-150 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl overflow-hidden" style={cardStyle}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Subject</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Course</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Sem</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Year</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Type</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide" style={{ color: "#a39e98" }}>Status</th>
                <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-right" style={{ color: "#a39e98" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-[13px]" style={{ color: "#a39e98" }}>
                    Loading requests...
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-[13px]" style={{ color: "#a39e98" }}>
                    No paper requests found.
                  </td>
                </tr>
              ) : (
                requests.map((r) => (
                  <tr
                    key={r.id}
                    className="border-t transition-colors hover:bg-[#fafaf9]"
                    style={{ borderColor: "rgba(0,0,0,0.05)" }}
                  >
                    <td className="px-4 py-3 max-w-[200px]">
                      <p className="text-[13px] font-semibold truncate" style={{ color: "rgba(0,0,0,0.9)" }}>{r.subjectName}</p>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {r.createdAt ? new Date(r.createdAt.toMillis()).toLocaleString() : "Unknown date"}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>{r.course}</td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>{r.semester}</td>
                    <td className="px-3 py-3 text-[13px]" style={{ color: "#615d59" }}>{r.year}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${r.examType === "End Semester" ? "bg-primary-50 text-primary-700" : "bg-amber-50 text-amber-700"}`}>
                        {r.examType}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${r.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
                        {r.status || "pending"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleMarkComplete(r.id, r.status)}
                          className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${r.status === "completed" ? "hover:bg-slate-100 text-emerald-600" : "hover:bg-emerald-50 hover:text-emerald-600 text-[#a39e98]"}`}
                          title={r.status === "completed" ? "Mark Pending" : "Mark Completed"}
                          aria-label={r.status === "completed" ? "Mark request as pending" : "Mark request as completed"}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer text-[#a39e98]"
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
