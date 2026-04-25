"use client";

import { FilterState } from "@/lib/types";
import { DEPARTMENT_OPTIONS, COURSE_TYPE_OPTIONS } from "@/lib/data";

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

const labelClass = "text-[10px] font-semibold uppercase tracking-widest mb-1.5 block text-[#a39e98] dark:text-slate-400";

const selectClass =
  "w-full px-3 py-2 rounded-lg text-[13px] bg-[#f6f5f4] dark:bg-slate-800 text-slate-900 dark:text-slate-200 border border-black/[0.09] dark:border-white/[0.09] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/20 cursor-pointer";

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
            <label className={labelClass}>Department</label>
            <select
              value={filters.department}
              onChange={(e) => onUpdateFilter("department", e.target.value as FilterState["department"])}
              className={selectClass}
            >
              <option value="" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">All Departments</option>
              {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">{d}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Course</label>
            <select
              value={filters.courseType}
              onChange={(e) => {
                onUpdateFilter("courseType", e.target.value as FilterState["courseType"]);
                onUpdateFilter("semesters", []);
              }}
              className={selectClass}
            >
              <option value="" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">All Courses</option>
              {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">{c}</option>)}
            </select>
          </div>
        </div>

        {/* Column 2: Year Range */}
        <div>
          <label className={labelClass}>Year Range</label>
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

        {/* Column 3: Semester */}
        <div className="flex flex-col gap-4">
          <div>
            <label className={labelClass}>Semester</label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: maxSemesters }, (_, i) => i + 1).map((sem) => {
                const active = filters.semesters.includes(sem);
                return (
                  <button
                    key={sem}
                    onClick={() => toggleSemester(sem)}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
                      active 
                        ? "bg-primary-600 text-white" 
                        : "bg-[#f6f5f4] dark:bg-slate-800 text-[#615d59] dark:text-slate-300 border border-black/[0.09] dark:border-white/[0.09] hover:border-primary-400 hover:text-primary-600 dark:hover:border-primary-400 dark:hover:text-primary-400"
                    }`}
                  >
                    {sem}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Column 4: Sort */}
        <div>
          <label className={labelClass}>Sort By</label>
          <select
            value={filters.sortBy}
            onChange={(e) => onUpdateFilter("sortBy", e.target.value as FilterState["sortBy"])}
            className={selectClass}
          >
            <option value="Newest" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">Newest</option>
            <option value="Most Downloaded" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">Most Downloaded</option>
            <option value="Relevance" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">Relevance</option>
            <option value="A-Z" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200">A – Z</option>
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
          className="px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors duration-150 cursor-pointer hover:bg-[#f6f5f4] dark:hover:bg-slate-800 text-[#615d59] dark:text-slate-300"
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
