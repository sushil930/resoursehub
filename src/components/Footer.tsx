export default function Footer() {
  return (
    <footer style={{ background: "#f6f5f4", borderTop: "1px solid rgba(0,0,0,0.07)" }} className="mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">

          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 flex items-center justify-center rounded-md bg-primary-600">
                <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
              </div>
              <h3 className="text-[13px] font-bold" style={{ color: "rgba(0,0,0,0.9)" }}>
                GGV PYQ Hub
              </h3>
            </div>
            <p className="text-[13px] leading-relaxed max-w-sm" style={{ color: "#615d59" }}>
              An academic resource hub for Guru Ghasidas Vishwavidyalaya students. Browse, filter, and download
              Previous Year Question papers for end semester exams and class tests across all departments.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-[13px] font-bold mb-4" style={{ color: "rgba(0,0,0,0.9)" }}>
              Quick Links
            </h3>
            <nav className="flex flex-col gap-2" aria-label="Footer navigation">
              {["Browse All Papers", "Request a Paper", "Study Resources", "FAQ"].map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-[13px] transition-colors duration-150 hover:text-primary-600 hover:underline"
                  style={{ color: "#615d59" }}
                >
                  {link}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-[13px] font-bold mb-4" style={{ color: "rgba(0,0,0,0.9)" }}>
              Contact
            </h3>
            <nav className="flex flex-col gap-2" aria-label="Contact links">
              <a href="#" className="text-[13px] transition-colors duration-150 hover:text-primary-600 hover:underline" style={{ color: "#615d59" }}>
                Report an Issue
              </a>
              <a href="mailto:pyqhub@ggu.ac.in" className="text-[13px] transition-colors duration-150 hover:text-primary-600 hover:underline" style={{ color: "#615d59" }}>
                pyqhub@ggu.ac.in
              </a>
              <a href="#" className="text-[13px] transition-colors duration-150 hover:text-primary-600 hover:underline" style={{ color: "#615d59" }}>
                GitHub
              </a>
            </nav>
          </div>
        </div>

        <div
          className="pt-5 flex flex-col sm:flex-row justify-between items-center gap-3"
          style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }}
        >
          <span className="text-[11px]" style={{ color: "#a39e98" }}>
            © {new Date().getFullYear()} GGV PYQ Hub — Guru Ghasidas Vishwavidyalaya
          </span>
          <span className="text-[11px] italic" style={{ color: "#a39e98" }}>
            For educational purposes only. We do not claim ownership of any uploaded content.
          </span>
        </div>
      </div>
    </footer>
  );
}
