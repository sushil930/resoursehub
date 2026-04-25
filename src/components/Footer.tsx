"use client";

import { useState } from "react";
import Link from "next/link";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Footer() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      const requestData = {
        subjectName: formData.get("subjectName"),
        course: formData.get("course"),
        semester: formData.get("semester"),
        year: formData.get("year"),
        examType: formData.get("examType"),
        status: "pending",
        createdAt: serverTimestamp(),
      };
      
      await addDoc(collection(db, "paperRequests"), requestData);
      
      setIsRequestModalOpen(false);
      alert("Your request has been submitted! We will try to add this paper soon.");
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("There was an error submitting your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <footer className="mt-16 bg-[#f6f5f4] dark:bg-[#14161a] border-t border-black/[0.07] dark:border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
            
            {/* About */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 flex items-center justify-center rounded-md bg-primary-600">
                  <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <h3 className="text-[13px] font-bold text-slate-900 dark:text-[rgba(240,238,234,0.9)]">
                  GGV PYQ Hub
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed max-w-sm text-[#615d59] dark:text-[rgba(240,238,234,0.45)]">
                An academic resource hub for Guru Ghasidas Vishwavidyalaya students. Browse, filter, and download
                Previous Year Question papers for end semester exams and class tests across all departments.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-[13px] font-bold mb-4 text-slate-900 dark:text-[rgba(240,238,234,0.9)]">
                Quick Links
              </h3>
              <nav className="flex flex-col gap-2" aria-label="Footer navigation">
                <Link
                  href="/"
                  className="text-[13px] w-fit text-[#615d59] dark:text-[rgba(240,238,234,0.45)] transition-colors duration-150 hover:text-primary-600"
                >
                  Browse All Papers
                </Link>
                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="text-[13px] w-fit text-left text-[#615d59] dark:text-[rgba(240,238,234,0.45)] transition-colors duration-150 hover:text-primary-600 cursor-pointer"
                >
                  Request a Paper
                </button>
              </nav>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-black/[0.07] dark:border-white/[0.07]">
            <span className="text-[11px] text-[#a39e98] dark:text-[rgba(240,238,234,0.3)]">
              © {new Date().getFullYear()} GGV PYQ Hub — Guru Ghasidas Vishwavidyalaya
            </span>
            <span className="text-[11px] italic text-[#a39e98] dark:text-[rgba(240,238,234,0.3)]">
              For educational purposes only. We do not claim ownership of any uploaded content.
            </span>
          </div>
        </div>
      </footer>

      {/* Request Paper Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsRequestModalOpen(false)}
          />
          <div className="relative bg-white dark:bg-[#14161a] w-full max-w-md rounded-xl shadow-2xl overflow-hidden animate-fade-in-up border border-black/5 dark:border-white/10">
            <div className="flex items-center justify-between p-5 border-b border-black/5 dark:border-white/5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Request a Paper</h3>
              <button 
                onClick={() => setIsRequestModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmitRequest} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Subject Name</label>
                <input 
                  type="text" 
                  name="subjectName"
                  required
                  placeholder="e.g. Data Structures" 
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Course</label>
                  <input 
                    type="text" 
                    name="course"
                    required
                    placeholder="e.g. B.Tech" 
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Semester</label>
                  <input 
                    type="text" 
                    name="semester"
                    required
                    placeholder="e.g. 3" 
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Year</label>
                  <input 
                    type="text" 
                    name="year"
                    required
                    placeholder="e.g. 2023" 
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Exam Type</label>
                  <select 
                    name="examType"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50"
                  >
                    <option value="End Semester">End Semester</option>
                    <option value="Class Test">Class Test</option>
                  </select>
                </div>
              </div>

              <div className="mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 active:bg-primary-800 rounded-lg transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px] shadow-[0_0_15px_rgba(99,102,241,0.3)] cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Submit Request"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
