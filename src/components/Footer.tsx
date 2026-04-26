"use client";

import { useState } from "react";
import Link from "next/link";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/components/Toast";

export default function Footer() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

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
      showToast("Your request has been submitted! We'll try to add this paper soon.", "success");
    } catch (error) {
      console.error("Error submitting request:", error);
      showToast("There was an error submitting your request. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = "w-full px-3 py-2 text-sm rounded-lg text-[#242424] dark:text-white bg-[#f5f5f5] dark:bg-white/5 placeholder:text-[#a3a3a3] dark:placeholder:text-[#525252] outline-none transition-all duration-150 focus:ring-2 focus:ring-[#242424]/10 dark:focus:ring-white/10";
  const inputShadow = { boxShadow: "rgba(34,42,53,0.08) 0px 0px 0px 1px" };

  return (
    <>
      <footer
        className="mt-16 bg-white dark:bg-[#1a1a1a]"
        style={{ boxShadow: "rgba(34,42,53,0.06) 0px -1px 0px" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
            
            {/* About */}
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-6 h-6 flex items-center justify-center rounded-md bg-[#242424] dark:bg-white">
                  <svg className="w-3.5 h-3.5 text-white dark:text-[#111]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                  </svg>
                </div>
                <h3 className="text-[13px] font-bold text-[#242424] dark:text-white">
                  GGV PYQ Hub
                </h3>
              </div>
              <p className="text-[13px] leading-relaxed max-w-sm text-[#737373]">
                An academic resource hub for Guru Ghasidas Vishwavidyalaya students. Browse, filter, and download
                Previous Year Question papers for end semester exams and class tests across all departments.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-[13px] font-bold mb-4 text-[#242424] dark:text-white">
                Quick Links
              </h3>
              <nav className="flex flex-col gap-2" aria-label="Footer navigation">
                <Link
                  href="/"
                  className="text-[13px] w-fit text-[#737373] transition-colors duration-150 hover:text-[#242424] dark:hover:text-white"
                >
                  Browse All Papers
                </Link>
                <Link
                  href="/contributions"
                  className="text-[13px] w-fit text-[#737373] transition-colors duration-150 hover:text-[#242424] dark:hover:text-white"
                >
                  Contributors
                </Link>
                <button
                  onClick={() => setIsRequestModalOpen(true)}
                  className="text-[13px] w-fit text-left text-[#737373] transition-colors duration-150 hover:text-[#242424] dark:hover:text-white cursor-pointer"
                >
                  Request a Paper
                </button>
              </nav>
            </div>
          </div>

          <div
            className="pt-5 flex flex-col sm:flex-row justify-between items-center gap-3"
            style={{ borderTop: "1px solid rgba(34,42,53,0.06)" }}
          >
            <span className="text-[11px] text-[#a3a3a3]">
              © {new Date().getFullYear()} GGV PYQ Hub — Guru Ghasidas Vishwavidyalaya
            </span>
            <span className="text-[11px] italic text-[#a3a3a3]">
              For educational purposes only. We do not claim ownership of any uploaded content.
            </span>
          </div>
        </div>
      </footer>

      {/* Request Paper Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-label="Request a paper">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsRequestModalOpen(false)}
            aria-label="Close modal"
          />
          <div
            className="relative bg-white dark:bg-[#1a1a1a] w-full max-w-md rounded-xl overflow-hidden animate-fade-in-up"
            style={{
              boxShadow: "rgba(19,19,22,0.7) 0px 2px 8px -4px, rgba(34,42,53,0.10) 0px 0px 0px 1px, rgba(34,42,53,0.08) 0px 8px 16px, rgba(34,42,53,0.06) 0px 20px 48px",
            }}
          >
            <div
              className="flex items-center justify-between p-5"
              style={{ borderBottom: "1px solid rgba(34,42,53,0.06)" }}
            >
              <h3 className="text-lg font-bold text-[#242424] dark:text-white">Request a Paper</h3>
              <button 
                onClick={() => setIsRequestModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#a3a3a3] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleSubmitRequest} className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3] mb-1.5">Subject Name</label>
                <input 
                  type="text" 
                  name="subjectName"
                  required
                  placeholder="e.g. Data Structures" 
                  className={inputClass}
                  style={inputShadow}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3] mb-1.5">Course</label>
                  <input 
                    type="text" 
                    name="course"
                    required
                    placeholder="e.g. B.Tech" 
                    className={inputClass}
                    style={inputShadow}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3] mb-1.5">Semester</label>
                  <input 
                    type="text" 
                    name="semester"
                    required
                    placeholder="e.g. 3" 
                    className={inputClass}
                    style={inputShadow}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3] mb-1.5">Year</label>
                  <input 
                    type="text" 
                    name="year"
                    required
                    placeholder="e.g. 2023" 
                    className={inputClass}
                    style={inputShadow}
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#525252] dark:text-[#a3a3a3] mb-1.5">Exam Type</label>
                  <select 
                    name="examType"
                    className={inputClass}
                    style={inputShadow}
                  >
                    <option value="End Semester" className="bg-white dark:bg-[#222] text-[#242424] dark:text-white">End Semester</option>
                    <option value="Class Test" className="bg-white dark:bg-[#222] text-[#242424] dark:text-white">Class Test</option>
                  </select>
                </div>
              </div>

              <div
                className="mt-2 flex justify-end gap-3 pt-4"
                style={{ borderTop: "1px solid rgba(34,42,53,0.06)" }}
              >
                <button
                  type="button"
                  onClick={() => setIsRequestModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#737373] hover:text-[#242424] dark:hover:text-white hover:bg-[#f5f5f5] dark:hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#242424] dark:bg-white dark:text-[#111] hover:opacity-80 rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[120px] cursor-pointer"
                  style={{ boxShadow: "rgba(255,255,255,0.15) 0px 2px 0px inset" }}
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
