"use client";

import Link from "next/link";
import { useAdminPapers } from "@/lib/admin-context";
import { DEPT_COLORS } from "@/lib/data";

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow: "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

function StatCard({
  label, value, sub, icon, color,
}: {
  label: string; value: string | number; sub: string;
  icon: React.ReactNode; color: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5" style={cardStyle}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          {icon}
        </div>
      </div>
      <p className="text-[26px] font-bold leading-none mb-1" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
        {value}
      </p>
      <p className="text-[13px] font-semibold" style={{ color: "rgba(0,0,0,0.85)" }}>{label}</p>
      <p className="text-[11px] mt-0.5" style={{ color: "#a39e98" }}>{sub}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { papers } = useAdminPapers();

  const active   = papers.filter((p) => p.status === "active");
  const archived = papers.filter((p) => p.status === "archived");
  const totalDl  = papers.reduce((s, p) => s + p.downloads, 0);

  // Department distribution (top 6)
  const deptMap: Record<string, number> = {};
  active.forEach((p) => { deptMap[p.department] = (deptMap[p.department] || 0) + 1; });
  const deptEntries = Object.entries(deptMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxDept = deptEntries[0]?.[1] ?? 1;

  // Recent 5
  const recent = [...papers]
    .sort((a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime())
    .slice(0, 5);

  const formatDownloads = (n: number) =>
    n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K" : n.toString();

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold mb-1" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
          Dashboard
        </h1>
        <p className="text-[13px]" style={{ color: "#a39e98" }}>
          Overview of all papers in the GGV PYQ Hub
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Papers" value={papers.length} sub="All time uploads"
          color="bg-primary-50"
          icon={<svg className="w-4.5 h-4.5 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>}
        />
        <StatCard
          label="Active" value={active.length} sub="Published & visible"
          color="bg-emerald-50"
          icon={<svg className="w-4.5 h-4.5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>}
        />
        <StatCard
          label="Archived" value={archived.length} sub="Hidden from public"
          color="bg-amber-50"
          icon={<svg className="w-4.5 h-4.5 text-amber-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /><line x1="10" y1="12" x2="14" y2="12" /></svg>}
        />
        <StatCard
          label="Total Downloads" value={formatDownloads(totalDl)} sub="Across all papers"
          color="bg-indigo-50"
          icon={<svg className="w-4.5 h-4.5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department distribution */}
        <section className="bg-white rounded-xl p-5" style={cardStyle}>
          <h2 className="text-[14px] font-bold mb-5" style={{ color: "rgba(0,0,0,0.9)" }}>
            Papers by Department
          </h2>
          <div className="flex flex-col gap-3">
            {deptEntries.map(([dept, count]) => {
              const colors = DEPT_COLORS[dept] || { bg: "bg-slate-50", text: "text-slate-600" };
              const pct = Math.round((count / maxDept) * 100);
              return (
                <div key={dept} className="flex items-center gap-3">
                  <span className="text-[12px] font-medium w-36 truncate shrink-0" style={{ color: "#615d59" }}>{dept}</span>
                  <div className="flex-1 h-2 rounded-full bg-[#f6f5f4] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${colors.bg.replace("50", "300").replace("dark:bg-", "").split(" ")[0]}`}
                      style={{ width: `${pct}%`, background: "#6366f1", opacity: 0.4 + pct / 200 }}
                    />
                  </div>
                  <span className="text-[12px] font-bold w-4 text-right shrink-0" style={{ color: "#615d59" }}>{count}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent activity */}
        <section className="bg-white rounded-xl p-5" style={cardStyle}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[14px] font-bold" style={{ color: "rgba(0,0,0,0.9)" }}>Recently Added</h2>
            <Link href="/admin/papers" className="text-[12px] font-medium text-primary-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="flex flex-col gap-0.5">
            {recent.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-2 px-2 rounded-lg" style={{ background: "transparent" }}>
                <div className="w-7 h-7 flex items-center justify-center rounded-lg shrink-0" style={{ background: "#eef2ff" }}>
                  <svg className="w-3.5 h-3.5 text-primary-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold truncate" style={{ color: "rgba(0,0,0,0.85)" }}>{p.title}</p>
                  <p className="text-[11px]" style={{ color: "#a39e98" }}>{p.department} · {p.addedDate}</p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                    p.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/upload"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-150 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Upload New Paper
        </Link>
        <Link
          href="/admin/papers"
          className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-semibold rounded-lg transition-colors duration-150 cursor-pointer hover:bg-[#f6f5f4]"
          style={{ border: "1px solid rgba(0,0,0,0.1)", color: "#615d59" }}
        >
          Manage Papers
        </Link>
      </div>
    </div>
  );
}
