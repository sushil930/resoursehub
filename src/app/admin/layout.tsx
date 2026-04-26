"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { isAdmin } from "@/lib/admin-auth";
import { AdminPapersProvider } from "@/lib/admin-context";

const NAV = [
  {
    href: "/admin/dashboard",
    label: "Dashboard",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    href: "/admin/papers",
    label: "Manage Papers",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    href: "/admin/upload",
    label: "Upload Paper",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    ),
  },
  {
    href: "/admin/requests",
    label: "Requests",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    href: "/admin/contributors",
    label: "Contributors",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarCollapsed, setDesktopSidebarCollapsed] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (pathname !== "/admin/login") {
          router.replace("/admin/login");
        } else {
          setReady(true);
        }
      } else {
        const authorized = user.email ? await isAdmin(user.email) : false;
        if (authorized) {
          setReady(true);
        } else {
          await signOut(auth);
          if (pathname !== "/admin/login") {
            router.replace("/admin/login");
          }
        }
      }
    });

    return () => unsubscribe();
  }, [pathname, router]);

  if (pathname === "/admin/login") {
    return <AdminPapersProvider>{children}</AdminPapersProvider>;
  }

  if (!ready) return null;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/admin/login");
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  return (
    <AdminPapersProvider>
      <div className="min-h-screen flex bg-canvas">
        {/* Mobile sidebar overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed top-0 left-0 h-full w-60 z-50 flex flex-col transition-all duration-200 ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:relative lg:z-auto ${desktopSidebarCollapsed ? "lg:w-0 lg:overflow-hidden lg:-translate-x-full" : "lg:w-60 lg:translate-x-0"}`}
          style={{
            background: "#ffffff",
            borderRight: desktopSidebarCollapsed ? "none" : "1px solid rgba(0,0,0,0.07)",
            boxShadow: desktopSidebarCollapsed ? "none" : "2px 0 8px rgba(0,0,0,0.03)",
          }}
        >
          {/* Logo */}
          <div className="h-14 flex items-center px-5 gap-2.5 shrink-0" style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
            <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-primary-600">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <div className="whitespace-nowrap">
              <p className="text-[13px] font-bold leading-none" style={{ color: "rgba(0,0,0,0.9)" }}>GGV Admin</p>
              <p className="text-[10px] mt-0.5" style={{ color: "#a39e98" }}>Control Panel</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5 whitespace-nowrap">
            {NAV.map(({ href, label, icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                    active
                      ? "bg-primary-50 text-primary-700"
                      : "hover:bg-[#f6f5f4]"
                  }`}
                  style={!active ? { color: "#615d59" } : {}}
                >
                  <span className={active ? "text-primary-600" : ""}>{icon}</span>
                  {label}
                </Link>
              );
            })}

            <div className="my-3 mx-1" style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }} />

            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:bg-[#f6f5f4]"
              style={{ color: "#615d59" }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
              </svg>
              View Site
            </Link>
          </nav>

          {/* Logout */}
          <div className="p-3 whitespace-nowrap" style={{ borderTop: "1px solid rgba(0,0,0,0.07)" }}>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              style={{ color: "#615d59" }}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top bar */}
          <header
            className="h-14 shrink-0 flex items-center px-4 sm:px-6 gap-4"
            style={{ background: "#ffffff", borderBottom: "1px solid rgba(0,0,0,0.07)" }}
          >
            {/* Sidebar Toggle (Mobile & Desktop) */}
            <button
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f6f5f4] cursor-pointer"
              style={{ color: "#615d59" }}
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setDesktopSidebarCollapsed(!desktopSidebarCollapsed);
              }}
              aria-label="Toggle Sidebar"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
              </svg>
            </button>

            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-[13px]" style={{ color: "#a39e98" }}>
              <span>Admin</span>
              <span>/</span>
              <span className="font-medium" style={{ color: "rgba(0,0,0,0.85)" }}>
                {NAV.find((n) => pathname.startsWith(n.href))?.label ?? "Dashboard"}
              </span>
            </div>

            {/* Admin badge */}
            <div className="ml-auto flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white bg-primary-600"
                title="Logged in as admin"
              >
                A
              </div>
              <span className="text-[12px] font-medium hidden sm:inline" style={{ color: "#615d59" }}>admin</span>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 sm:p-6">
            {children}
          </main>
        </div>
      </div>
    </AdminPapersProvider>
  );
}
