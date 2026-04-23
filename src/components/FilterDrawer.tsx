"use client";

import { FilterState } from "@/lib/types";
import { DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS, FORMAT_OPTIONS } from "@/lib/data";

interface FilterDrawerProps {
  open: boolean;
  filters: FilterState;
  maxSemesters: number;
  yearMinLimit: number;
  yearMaxLimit: number;
  onUpdateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onApply: () => void;
  onReset: () => void;
}

const labelClass = "text-[10px] font-semibold uppercase tracking-widest mb-1.5 block";
const labelStyle = { color: "#a39e98" };

const selectClass =
  "w-full px-3 py-2 rounded-lg text-[13px] bg-[#f6f5f4] dark:bg-slate-800 dark:text-slate-200 outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/20 cursor-pointer";
const selectStyle = { border: "1px solid rgba(0,0,0,0.09)", color: "rgba(0,0,0,0.85)" };

export default function FilterDrawer({
  open,
  filters,
  maxSemesters,
  yearMinLimit,
  yearMaxLimit,
  onUpdateFilter,
  onApply,
  onReset,
}: FilterDrawerProps) {
  const toggleSemester = (sem: number) => {
    const current = filters.semesters;
    onUpdateFilter(
      "semesters",
      current.includes(sem) ? current.filter((s) => s !== sem) : [...current, sem]
    );
  };

  const toggleFormat = (fmt: "PDF" | "DOCX") => {
    const current = filters.formats;
    onUpdateFilter(
      "formats",
      current.includes(fmt) ? current.filter((f) => f !== fmt) : [...current, fmt]
    );
  };

  return (
    <div
      className={`fixed left-0 right-0 bg-white dark:bg-slate-900 z-30 overflow-hidden transition-all duration-300 ease-in-out ${
        open ? "max-h-[420px] py-5 opacity-100" : "max-h-0 py-0 opacity-0"
      }`}
      style={{
        top: "calc(3.5rem + 40px)",
        borderBottom: "1px solid rgba(0,0,0,0.07)",
        boxShadow: open
          ? "0px 4px 6px rgba(0,0,0,0.03), 0px 10px 24px rgba(0,0,0,0.05), 0px 20px 48px rgba(0,0,0,0.04)"
          : "none",
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-5 max-w-7xl mx-auto px-4 sm:px-6">

        {/* Column 1: Department + Course */}
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass} style={labelStyle}>Department</label>
            <select
              value={filters.department}
              onChange={(e) => onUpdateFilter("department", e.target.value as FilterState["department"])}
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Departments</option>
              {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass} style={labelStyle}>Course</label>
            <select
              value={filters.courseType}
              onChange={(e) => {
                onUpdateFilter("courseType", e.target.value as FilterState["courseType"]);
                onUpdateFilter("semesters", []);
              }}
              className={selectClass}
              style={selectStyle}
            >
              <option value="">All Courses</option>
              {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Column 2: Year Range */}
        <div>
          <label className={labelClass} style={labelStyle}>Year Range</label>
          <div className="flex justify-between text-[12px] font-semibold mb-2 text-primary-600 dark:text-primary-400">
            <span>{filters.yearMin}</span>
            <span>{filters.yearMax}</span>
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="range" min={yearMinLimit} max={yearMaxLimit} value={filters.yearMin}
              onChange={(e) => onUpdateFilter("yearMin", Math.min(parseInt(e.target.value), filters.yearMax))}
              className="w-full h-1 rounded-full accent-primary-600 cursor-pointer"
              style={{ background: "#f6f5f4" }}
            />
            <input
              type="range" min={yearMinLimit} max={yearMaxLimit} value={filters.yearMax}
              onChange={(e) => onUpdateFilter("yearMax", Math.max(parseInt(e.target.value), filters.yearMin))}
              className="w-full h-1 rounded-full accent-primary-600 cursor-pointer"
              style={{ background: "#f6f5f4" }}
            />
          </div>
        </div>

        {/* Column 3: Semester + Format */}
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass} style={labelStyle}>Semester</label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: maxSemesters }, (_, i) => i + 1).map((sem) => {
                const active = filters.semesters.includes(sem);
                return (
                  <button
                    key={sem}
                    onClick={() => toggleSemester(sem)}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
                      active ? "bg-primary-600 text-white" : "hover:border-primary-400 hover:text-primary-600"
                    }`}
                    style={
                      !active
                        ? { background: "#f6f5f4", border: "1px solid rgba(0,0,0,0.09)", color: "#615d59" }
                        : {}
                    }
                  >
                    {sem}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className={labelClass} style={labelStyle}>File Format</label>
            <div className="flex flex-col gap-2">
              {FORMAT_OPTIONS.map((fmt) => (
                <label key={fmt} className="flex items-center gap-2 text-[13px] cursor-pointer" style={{ color: "#615d59" }}>
                  <input
                    type="checkbox"
                    checked={filters.formats.includes(fmt)}
                    onChange={() => toggleFormat(fmt)}
                    className="w-3.5 h-3.5 rounded accent-primary-600 cursor-pointer"
                  />
                  {fmt}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Column 4: Sort */}
        <div>
          <label className={labelClass} style={labelStyle}>Sort By</label>
          <select
            value={filters.sortBy}
            onChange={(e) => onUpdateFilter("sortBy", e.target.value as FilterState["sortBy"])}
            className={selectClass}
            style={selectStyle}
          >
            <option value="Newest">Newest</option>
            <option value="Most Downloaded">Most Downloaded</option>
            <option value="Relevance">Relevance</option>
            <option value="A-Z">A – Z</option>
          </select>
        </div>
      </div>

      {/* Action row */}
      <div
        className="flex justify-end gap-3 mt-5 pt-4 max-w-7xl mx-auto px-4 sm:px-6"
        style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}
      >
        <button
          onClick={onReset}
          className="px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors duration-150 cursor-pointer hover:bg-[#f6f5f4]"
          style={{ color: "#615d59" }}
        >
          Reset All
        </button>
        <button
          onClick={onApply}
          className="px-5 py-1.5 text-[13px] font-semibold text-white bg-primary-600 rounded-[4px] hover:bg-primary-700 transition-colors duration-150 cursor-pointer"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
