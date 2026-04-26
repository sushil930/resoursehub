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

const labelClass = "text-[10px] font-semibold uppercase tracking-widest mb-1.5 block text-[#737373]";

const selectClass =
  "w-full px-3 py-2 rounded-lg text-[13px] text-[#242424] dark:text-white bg-[#f5f5f5] dark:bg-white/5 outline-none transition-all duration-150 focus:ring-2 focus:ring-[#242424]/10 dark:focus:ring-white/10 cursor-pointer";

const selectShadow = { boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" };

const optionClass = "bg-white dark:bg-[#222] text-[#242424] dark:text-white";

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
      className={`fixed left-0 right-0 bg-white dark:bg-[#1a1a1a] z-30 overflow-hidden transition-all duration-300 ease-in-out ${
        open ? "max-h-[420px] py-5 opacity-100" : "max-h-0 py-0 opacity-0"
      }`}
      aria-hidden={!open}
      style={{
        top: "calc(3.5rem + 40px)",
        boxShadow: open
          ? "rgba(19,19,22,0.7) 0px 1px 5px -4px, rgba(34,42,53,0.08) 0px 0px 0px 1px, rgba(34,42,53,0.05) 0px 4px 8px, rgba(34,42,53,0.04) 0px 10px 24px"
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
              style={selectShadow}
            >
              <option value="" className={optionClass}>All Departments</option>
              {DEPARTMENT_OPTIONS.map((d) => <option key={d} value={d} className={optionClass}>{d}</option>)}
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
              style={selectShadow}
            >
              <option value="" className={optionClass}>All Courses</option>
              {COURSE_TYPE_OPTIONS.map((c) => <option key={c} value={c} className={optionClass}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Column 2: Year Range */}
        <div>
          <label className={labelClass}>Year Range</label>
          <div className="flex justify-between text-[12px] font-semibold mb-2 text-[#242424] dark:text-white">
            <span>{filters.yearMin}</span>
            <span>{filters.yearMax}</span>
          </div>
          <div className="flex flex-col gap-2">
            <input
              type="range" min={yearMinLimit} max={yearMaxLimit} value={filters.yearMin}
              onChange={(e) => onUpdateFilter("yearMin", Math.min(parseInt(e.target.value), filters.yearMax))}
              className="w-full h-1 rounded-full accent-[#242424] dark:accent-white cursor-pointer"
              style={{ background: "#f5f5f5" }}
              aria-label="Minimum year"
            />
            <input
              type="range" min={yearMinLimit} max={yearMaxLimit} value={filters.yearMax}
              onChange={(e) => onUpdateFilter("yearMax", Math.max(parseInt(e.target.value), filters.yearMin))}
              className="w-full h-1 rounded-full accent-[#242424] dark:accent-white cursor-pointer"
              style={{ background: "#f5f5f5" }}
              aria-label="Maximum year"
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
                    aria-label={`Semester ${sem}`}
                    aria-pressed={active}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
                      active
                        ? "bg-[#242424] text-white dark:bg-white dark:text-[#111]"
                        : "bg-[#f5f5f5] dark:bg-white/5 text-[#525252] dark:text-[#a3a3a3] hover:text-[#242424] dark:hover:text-white"
                    }`}
                    style={!active ? selectShadow : {}}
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
            style={selectShadow}
          >
            <option value="Newest" className={optionClass}>Newest</option>
            <option value="Most Downloaded" className={optionClass}>Most Downloaded</option>
            <option value="Relevance" className={optionClass}>Relevance</option>
            <option value="A-Z" className={optionClass}>A – Z</option>
          </select>
        </div>
      </div>

      {/* Action row */}
      <div
        className="flex justify-end gap-3 mt-5 pt-4 max-w-7xl mx-auto px-4 sm:px-6"
        style={{ borderTop: "1px solid rgba(34,42,53,0.06)" }}
      >
        <button
          onClick={onReset}
          className="px-4 py-1.5 text-[13px] font-medium rounded-lg transition-colors duration-150 cursor-pointer text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5"
        >
          Reset All
        </button>
        <button
          onClick={onApply}
          className="px-5 py-1.5 text-[13px] font-semibold text-white bg-[#242424] dark:bg-white dark:text-[#111] rounded-md hover:opacity-80 transition-all duration-150 cursor-pointer"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
