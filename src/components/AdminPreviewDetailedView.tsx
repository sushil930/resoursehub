import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function formatYear(year: number | null): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

export function AdminPreviewDetailedView({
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
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children, ...props }) => (
                  <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10 shadow-xs">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-xs border-collapse" {...props}>
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children, ...props }) => (
                  <thead className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-white/10 font-semibold" {...props}>
                    {children}
                  </thead>
                ),
                tbody: ({ children, ...props }) => (
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-slate-900" {...props}>
                    {children}
                  </tbody>
                ),
                tr: ({ children, ...props }) => (
                  <tr className="transition-colors hover:bg-slate-50/40 dark:hover:bg-white/[0.02]" {...props}>
                    {children}
                  </tr>
                ),
                th: ({ children, ...props }) => (
                  <th className="px-3.5 py-2.5 text-left font-semibold text-slate-900 dark:text-slate-100 text-[11px] uppercase tracking-wider" {...props}>
                    {children}
                  </th>
                ),
                td: ({ children, ...props }) => (
                  <td className="px-3.5 py-2 text-slate-700 dark:text-slate-300 text-xs align-top" {...props}>
                    {children}
                  </td>
                ),
              }}
            >
              {content}
            </ReactMarkdown>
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
