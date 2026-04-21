"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    // Simulate async check
    await new Promise((r) => setTimeout(r, 600));
    if (username === "admin" && password === "ggvadmin2024") {
      localStorage.setItem("ggv_admin_token", "ggv_admin_authenticated");
      router.push("/admin/dashboard");
    } else {
      setError("Invalid credentials. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-primary-600 mb-4"
            style={{ boxShadow: "0px 4px 14px rgba(79,70,229,0.3)" }}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          </div>
          <h1 className="text-[22px] font-bold" style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}>
            GGV Admin
          </h1>
          <p className="text-[13px] mt-1" style={{ color: "#a39e98" }}>Sign in to access the control panel</p>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleLogin}
          className="bg-white rounded-2xl p-7 flex flex-col gap-4"
          style={{
            border: "1px solid rgba(0,0,0,0.08)",
            boxShadow: "0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.06)",
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "#a39e98" }}>
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
              className="w-full h-10 px-3.5 rounded-lg text-[13px] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/25"
              style={{
                border: "1px solid rgba(0,0,0,0.1)",
                color: "rgba(0,0,0,0.9)",
                background: "#f6f5f4",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "#a39e98" }}>
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full h-10 px-3.5 rounded-lg text-[13px] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/25"
              style={{
                border: "1px solid rgba(0,0,0,0.1)",
                color: "rgba(0,0,0,0.9)",
                background: "#f6f5f4",
              }}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-red-50" style={{ border: "1px solid rgba(239,68,68,0.2)" }}>
              <svg className="w-3.5 h-3.5 text-red-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span className="text-[12px] text-red-600">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-10 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-1 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Signing in…
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-center text-[11px] mt-5" style={{ color: "#a39e98" }}>
          Use credentials: <code className="font-mono">admin</code> / <code className="font-mono">ggvadmin2024</code>
        </p>
      </div>
    </div>
  );
}
