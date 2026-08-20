"use client";

import { isValidElement, useEffect, useState, type ReactNode } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPaper, incrementDownloadCount } from "@/lib/db";
import { Paper } from "@/lib/types";
import { downloadPaperAsPdf } from "@/lib/pdf";
import { useToast } from "@/components/Toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MermaidDiagram from "@/components/MermaidDiagram";
import { PaperDetailSkeleton } from "@/components/LoadingSkeletons";

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

const MERMAID_START_RE =
  /^(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|quadrantChart|requirementDiagram|block-beta|kanban|architecture)\b/;

function extractMermaidCode(blockChildren: ReactNode): string | null {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(blockChildren)) {
    return null;
  }

  const className = blockChildren.props.className ?? "";
  const rawCode = String(blockChildren.props.children ?? "").replace(/\n$/, "");
  const language = className.startsWith("language-") ? className.slice("language-".length) : "";
  const firstLine = rawCode.split("\n")[0].trim();

  if (language === "mermaid") return rawCode;
  if (MERMAID_START_RE.test(firstLine)) return rawCode;
  if (language && MERMAID_START_RE.test(language)) return `${language}\n${rawCode}`;

  return null;
}

export default function PaperDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPaper(id)
      .then((data) => {
        setPaper(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [id]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      return next;
    });
  };

  const { showToast } = useToast();

  const handleDownloadPDF = async () => {
    if (!paper) return;
    setDownloadingPdf(true);
    try {
      await downloadPaperAsPdf(paper);
      await incrementDownloadCount(paper.id);
      setPaper((prev) => (prev ? { ...prev, downloads: prev.downloads + 1 } : prev));
      showToast("PDF downloaded successfully", "success");
    } catch (error) {
      console.error("PDF generation failed:", error);
      showToast("Failed to generate PDF. Please try again.", "error");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSolveWithGemini = async () => {
    if (!paper || !paper.content) return;
    const prompt = `Can you please solve this exam paper? Please provide step-by-step solutions for each question:\n\n${paper.content}`;
    try {
      await navigator.clipboard.writeText(prompt);
      showToast("Prompt copied! Paste it into Gemini to get solutions.", "success");
      window.open("https://gemini.google.com/app", "_blank");
    } catch (err) {
      console.error("Failed to copy prompt:", err);
      showToast("Failed to copy prompt. Please try again.", "error");
    }
  };

  return (
    <>
      <Navbar search="" onSearchChange={() => {}} darkMode={darkMode} onToggleDark={toggleDarkMode} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-32 pb-20 min-h-screen">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-warm-500 hover:text-primary-600 transition-colors mb-7 cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to results
        </button>

        {loading ? (
          <PaperDetailSkeleton />
        ) : !paper ? (
          <div className="text-center py-20 bg-white dark:bg-[#14161a] rounded-xl shadow-card border border-black/5 dark:border-white/10">
            <h2 className="text-xl font-bold tracking-heading text-slate-900 dark:text-white mb-2">Paper not found</h2>
            <p className="text-warm-500 mb-6">The requested document could not be found or has been removed.</p>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors font-medium text-sm shadow-card-hover cursor-pointer"
            >
              Go to Homepage
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-7 lg:gap-8">
            <article className="min-w-0 bg-white dark:bg-slate-900 rounded-xl shadow-card p-6 sm:p-8 md:p-10 border border-black/5 dark:border-white/10 animate-fade-in-up">
              <header className="mb-8 pb-7 border-b border-black/5 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="px-3 py-1 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-xs font-bold rounded-full uppercase">
                    {paper.examType}
                  </span>
                  <span className="text-sm font-medium text-warm-500">{formatYear(paper.year)}</span>
                  {paper.courseCode?.trim() && (
                    <span className="text-sm font-medium text-warm-500">Code: {paper.courseCode}</span>
                  )}
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-display-sm text-slate-900 dark:text-white mb-4 leading-tight break-words">
                  {paper.title}
                </h1>

                <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-warm-500">
                  <span>{paper.subject}</span>
                  <span>{paper.department}</span>
                  <span>Semester {paper.semester}</span>
                  <span>{paper.courseType}</span>
                </div>
              </header>

              <section id="paper-content-area" className="prose prose-slate dark:prose-invert prose-primary max-w-none break-words">
                {paper.content ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      pre({ children, ...props }) {
                        const mermaidCode = extractMermaidCode(children);
                        if (mermaidCode) {
                          return <MermaidDiagram code={mermaidCode} />;
                        }

                        return <pre {...props}>{children}</pre>;
                      },
                      table: ({ children, ...props }) => (
                        <div className="my-5 overflow-x-auto rounded-lg border border-slate-200 dark:border-white/10 shadow-xs">
                          <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10 text-sm border-collapse" {...props}>
                            {children}
                          </table>
                        </div>
                      ),
                      thead: ({ children, ...props }) => (
                        <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-white/10 font-semibold" {...props}>
                          {children}
                        </thead>
                      ),
                      tbody: ({ children, ...props }) => (
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-slate-900" {...props}>
                          {children}
                        </tbody>
                      ),
                      tr: ({ children, ...props }) => (
                        <tr className="transition-colors hover:bg-slate-50/50 dark:hover:bg-white/[0.02]" {...props}>
                          {children}
                        </tr>
                      ),
                      th: ({ children, ...props }) => (
                        <th className="px-4 py-3 text-left font-semibold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider" {...props}>
                          {children}
                        </th>
                      ),
                      td: ({ children, ...props }) => (
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300 text-sm align-top" {...props}>
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {paper.content}
                  </ReactMarkdown>
                ) : (
                  <div className="text-center py-12 text-warm-500 italic bg-canvas dark:bg-slate-800/50 rounded-lg">
                    <p>Markdown content has not been generated for this paper yet.</p>
                  </div>
                )}
              </section>
            </article>

            <aside className="min-w-0 h-fit xl:sticky xl:top-24 surface-raised rounded-xl border border-black/5 dark:border-white/10 shadow-card p-5 sm:p-6 animate-fade-in">
              <h2 className="text-lg font-bold tracking-heading text-slate-900 dark:text-white mb-2">Paper Tools</h2>
              <p className="text-sm text-warm-500 leading-relaxed mb-4">
                Download this paper as PDF or copy a solver prompt in one click.
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={handleSolveWithGemini}
                  disabled={!paper.content}
                  className="w-full min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-[#1c1e24] text-slate-800 dark:text-[rgba(240,238,234,0.92)] font-semibold text-sm rounded-md border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Solve with Gemini
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={downloadingPdf}
                  className="w-full min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white font-semibold text-sm rounded-md hover:bg-primary-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                >
                  {downloadingPdf ? "Generating PDF..." : "Download PDF"}
                </button>
              </div>

              <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Quick Info</h3>
                <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm min-w-0">
                  <dt className="text-warm-500">Exam Type</dt>
                  <dd className="text-slate-800 dark:text-slate-100 break-words">{paper.examType}</dd>
                  <dt className="text-warm-500">Year</dt>
                  <dd className="text-slate-800 dark:text-slate-100">{formatYear(paper.year)}</dd>
                  <dt className="text-warm-500">Course</dt>
                  <dd className="text-slate-800 dark:text-slate-100 break-words">{paper.courseType}</dd>
                  <dt className="text-warm-500">Semester</dt>
                  <dd className="text-slate-800 dark:text-slate-100">{paper.semester}</dd>
                </dl>
              </div>

              <div className="mt-6 pt-5 border-t border-black/5 dark:border-white/10 min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Topics</h3>
                {paper.topics?.length ? (
                  <div className="flex flex-wrap gap-2 min-w-0 overflow-hidden">
                    {paper.topics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2.5 py-1 bg-warm-white dark:bg-slate-800 text-warm-500 text-[11px] font-semibold rounded-md border border-black/5 dark:border-white/10 max-w-full break-words whitespace-normal"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-warm-500">No topics added yet.</p>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
