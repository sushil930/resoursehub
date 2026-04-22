"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { getPaper } from "@/lib/db";
import { incrementDownloadCount } from "@/lib/db";
import { Paper } from "@/lib/types";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PaperDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [paper, setPaper] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingDocx, setDownloadingDocx] = useState(false);

  useEffect(() => {
    if (id) {
      getPaper(id)
        .then((data) => {
          setPaper(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [id]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark", !darkMode);
  };

  const handleDownloadPDF = async () => {
    if (!paper) return;
    setDownloadingPdf(true);
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const element = document.getElementById("paper-content-area");
      if (!element) throw new Error("Content element not found");
      
      const opt = {
        margin: 15,
        filename: `${paper.title.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
      };

      await html2pdf().set(opt).from(element).save();
      await incrementDownloadCount(paper.id);
      setPaper(prev => prev ? { ...prev, downloads: prev.downloads + 1 } : prev);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadDOCX = async () => {
    if (!paper || !paper.content) return;
    setDownloadingDocx(true);
    try {
      const res = await fetch("/api/export/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: paper.content, title: paper.title }),
      });

      if (!res.ok) throw new Error("Failed to generate DOCX");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${paper.title.replace(/\s+/g, '_')}.docx`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      await incrementDownloadCount(paper.id);
      setPaper(prev => prev ? { ...prev, downloads: prev.downloads + 1 } : prev);
    } catch (error) {
      console.error("DOCX generation failed:", error);
      alert("Failed to generate DOCX. Please try again.");
    } finally {
      setDownloadingDocx(false);
    }
  };

  const handleSolveWithGemini = async () => {
    if (!paper || !paper.content) return;
    
    const prompt = `Can you please solve this exam paper? Please provide step-by-step solutions for each question:\n\n${paper.content}`;
    
    try {
      await navigator.clipboard.writeText(prompt);
      alert("✅ Prompt copied to clipboard!\n\nPaste it into Gemini to get the solutions.");
      window.open("https://gemini.google.com/app", "_blank");
    } catch (err) {
      console.error("Failed to copy text: ", err);
      alert("Failed to copy prompt to clipboard. Please try again.");
    }
  };

  return (
    <>
      <Navbar search="" onSearchChange={() => {}} darkMode={darkMode} onToggleDark={toggleDarkMode} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20 min-h-screen">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-medium text-warm-500 hover:text-primary-600 transition-colors mb-8"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to results
        </button>

        {loading ? (
          <div className="flex justify-center items-center h-64 animate-fade-in">
            <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          </div>
        ) : !paper ? (
          <div className="text-center py-20 bg-white dark:bg-warm-dark rounded-xl shadow-card border border-black/5">
            <h2 className="text-xl font-bold tracking-heading text-slate-900 dark:text-white mb-2">Paper not found</h2>
            <p className="text-warm-500 mb-6">The requested document could not be found or has been removed.</p>
            <button
              onClick={() => router.push("/")}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors font-medium text-sm shadow-card-hover"
            >
              Go to Homepage
            </button>
          </div>
        ) : (
          <article className="bg-white dark:bg-slate-900 rounded-xl shadow-card p-8 sm:p-12 border border-black/5 dark:border-white/10 animate-fade-in-up">
            <header className="mb-10 pb-8 border-b border-black/5 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 text-xs font-bold tracking-badge rounded-full uppercase">
                  {paper.examType}
                </span>
                <span className="text-sm font-medium text-warm-500">{paper.courseCode}</span>
                <span className="text-sm text-warm-300">•</span>
                <span className="text-sm font-medium text-warm-500">{paper.year}</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-display-sm text-slate-900 dark:text-white mb-4 leading-tight">
                {paper.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-warm-500">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-warm-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                  </svg>
                  <span>{paper.subject} ({paper.department})</span>
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-warm-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  <span>Semester {paper.semester} ({paper.courseType})</span>
                </div>
              </div>
            </header>

            <div id="paper-content-area" className="prose prose-slate dark:prose-invert prose-primary max-w-none">
              {paper.content ? (
                <ReactMarkdown>{paper.content}</ReactMarkdown>
              ) : (
                <div className="text-center py-12 text-warm-500 italic bg-canvas dark:bg-slate-800/50 rounded-lg">
                  <svg className="w-12 h-12 mx-auto text-warm-300 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                  </svg>
                  <p>Markdown content has not been generated for this paper yet.</p>
                </div>
              )}
            </div>

            <footer className="mt-12 pt-8 border-t border-black/5 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex gap-2">
                {paper.topics?.map(topic => (
                  <span key={topic} className="px-2.5 py-1 bg-warm-white dark:bg-slate-800 text-warm-500 text-[11px] font-semibold rounded-md border border-black/5">
                    {topic}
                  </span>
                ))}
              </div>
              
              <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap sm:flex-nowrap justify-end mt-4 sm:mt-0">
                <button 
                  onClick={handleSolveWithGemini}
                  disabled={!paper.content}
                  className="group flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-[#1c1e24] text-slate-800 dark:text-[rgba(240,238,234,0.92)] font-semibold text-sm rounded-md border border-slate-200 dark:border-white/10 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none disabled:hover:shadow-sm"
                >
                  Solve with
                  <svg className="w-5 h-5 ml-1 transition-transform duration-300 group-hover:rotate-[15deg] group-hover:scale-110" style={{ flex: "none", lineHeight: 1 }} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <title>Gemini</title>
                    <path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="#3186FF"></path>
                    <path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#lobe-icons-gemini-0-_R_0_)"></path>
                    <path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#lobe-icons-gemini-1-_R_0_)"></path>
                    <path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z" fill="url(#lobe-icons-gemini-2-_R_0_)"></path>
                    <defs>
                      <linearGradient gradientUnits="userSpaceOnUse" id="lobe-icons-gemini-0-_R_0_" x1="7" x2="11" y1="15.5" y2="12">
                        <stop stopColor="#08B962"></stop>
                        <stop offset="1" stopColor="#08B962" stopOpacity="0"></stop>
                      </linearGradient>
                      <linearGradient gradientUnits="userSpaceOnUse" id="lobe-icons-gemini-1-_R_0_" x1="8" x2="11.5" y1="5.5" y2="11">
                        <stop stopColor="#F94543"></stop>
                        <stop offset="1" stopColor="#F94543" stopOpacity="0"></stop>
                      </linearGradient>
                      <linearGradient gradientUnits="userSpaceOnUse" id="lobe-icons-gemini-2-_R_0_" x1="3.5" x2="17.5" y1="13.5" y2="12">
                        <stop stopColor="#FABC12"></stop>
                        <stop offset=".46" stopColor="#FABC12" stopOpacity="0"></stop>
                      </linearGradient>
                    </defs>
                  </svg>
                </button>
                <button 
                  onClick={handleDownloadPDF}
                  disabled={downloadingPdf}
                  className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-semibold text-sm rounded-md shadow-card hover:bg-primary-700 hover:shadow-card-hover transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {downloadingPdf ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="7 10 12 15 17 10"></polyline>
                      <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                  )}
                  {downloadingPdf ? "Generating PDF..." : "Download PDF"}
                </button>
                <button 
                  onClick={handleDownloadDOCX}
                  disabled={!paper.content || downloadingDocx}
                  className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-6 py-2.5 bg-white dark:bg-slate-800 text-slate-700 dark:text-white font-semibold text-sm rounded-md border border-black/10 dark:border-white/10 shadow-card hover:border-black/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloadingDocx ? (
                    <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                    </svg>
                  )}
                  {downloadingDocx ? "Generating DOCX..." : "Export DOCX"}
                </button>
              </div>
            </footer>
          </article>
        )}
      </main>

      <Footer />
    </>
  );
}
