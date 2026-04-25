"use client";

import { useState, useEffect, useCallback } from "react";
import { auth } from "@/lib/firebase";
import {
  getAllAdmins,
  addAdmin,
  removeAdmin,
  SUPER_ADMIN_EMAIL,
  type AdminUser,
} from "@/lib/admin-auth";

const cardStyle = {
  border: "1px solid rgba(0,0,0,0.07)",
  boxShadow:
    "0px 0.175px 1.04px rgba(0,0,0,0.01), 0px 0.8px 2.925px rgba(0,0,0,0.02), 0px 4px 18px rgba(0,0,0,0.04)",
};

export default function AdminSettingsPage() {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const currentEmail = auth.currentUser?.email ?? "";
  const isSuperAdmin = currentEmail === SUPER_ADMIN_EMAIL;

  const fetchAdmins = useCallback(async () => {
    try {
      const list = await getAllAdmins();
      setAdmins(list);
    } catch (err) {
      console.error("Failed to fetch admins:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const email = newEmail.toLowerCase().trim();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (admins.find((a) => a.email === email)) {
      setError("This email is already an admin.");
      return;
    }

    setAdding(true);
    try {
      await addAdmin(email, currentEmail);
      setNewEmail("");
      setSuccess(`${email} has been added as an admin.`);
      await fetchAdmins();
    } catch (err: any) {
      setError(err.message || "Failed to add admin.");
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (email: string) => {
    if (email === SUPER_ADMIN_EMAIL) return;
    setError("");
    setSuccess("");
    setRemovingId(email);

    try {
      await removeAdmin(email);
      setSuccess(`${email} has been removed.`);
      await fetchAdmins();
    } catch (err: any) {
      setError(err.message || "Failed to remove admin.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1
          className="text-[22px] font-bold mb-1"
          style={{ color: "rgba(0,0,0,0.9)", letterSpacing: "-0.5px" }}
        >
          Settings
        </h1>
        <p className="text-[13px]" style={{ color: "#a39e98" }}>
          Manage admin access and permissions
        </p>
      </div>

      {/* Add admin form */}
      {isSuperAdmin && (
        <section className="bg-white rounded-xl p-5 mb-6" style={cardStyle}>
          <h2
            className="text-[14px] font-bold mb-4"
            style={{ color: "rgba(0,0,0,0.9)" }}
          >
            Add New Admin
          </h2>
          <form onSubmit={handleAdd} className="flex gap-3">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="colleague@gmail.com"
              required
              className="flex-1 h-10 px-3.5 rounded-lg text-[13px] outline-none transition-all duration-150 focus:ring-2 focus:ring-primary-500/25"
              style={{
                border: "1px solid rgba(0,0,0,0.1)",
                color: "rgba(0,0,0,0.9)",
                background: "#f6f5f4",
              }}
            />
            <button
              type="submit"
              disabled={adding}
              className="h-10 px-5 bg-primary-600 text-white text-[13px] font-semibold rounded-lg hover:bg-primary-700 transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
            >
              {adding ? (
                <>
                  <svg
                    className="w-4 h-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Adding…
                </>
              ) : (
                <>
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add Admin
                </>
              )}
            </button>
          </form>
        </section>
      )}

      {/* Feedback messages */}
      {error && (
        <div
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-red-50 mb-4"
          style={{ border: "1px solid rgba(239,68,68,0.2)" }}
        >
          <svg
            className="w-3.5 h-3.5 text-red-500 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span className="text-[12px] text-red-600">{error}</span>
        </div>
      )}

      {success && (
        <div
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-50 mb-4"
          style={{ border: "1px solid rgba(16,185,129,0.2)" }}
        >
          <svg
            className="w-3.5 h-3.5 text-emerald-500 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span className="text-[12px] text-emerald-700">{success}</span>
        </div>
      )}

      {/* Admin list */}
      <section className="bg-white rounded-xl p-5" style={cardStyle}>
        <div className="flex items-center justify-between mb-5">
          <h2
            className="text-[14px] font-bold"
            style={{ color: "rgba(0,0,0,0.9)" }}
          >
            Admin Users
          </h2>
          <span
            className="text-[12px] font-medium px-2 py-0.5 rounded-full"
            style={{ background: "#f6f5f4", color: "#615d59" }}
          >
            {admins.length} {admins.length === 1 ? "user" : "users"}
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-gray-100" />
                <div className="flex-1">
                  <div className="h-3 w-40 bg-gray-100 rounded mb-1.5" />
                  <div className="h-2.5 w-24 bg-gray-50 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {admins.map((admin) => {
              const isSuper = admin.email === SUPER_ADMIN_EMAIL;
              const isRemoving = removingId === admin.email;

              return (
                <div
                  key={admin.email}
                  className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-[#fafaf9] transition-colors duration-100"
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 ${
                      isSuper ? "bg-primary-600" : "bg-gray-400"
                    }`}
                  >
                    {admin.email.charAt(0).toUpperCase()}
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className="text-[13px] font-medium truncate"
                        style={{ color: "rgba(0,0,0,0.85)" }}
                      >
                        {admin.email}
                      </p>
                      {isSuper && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-primary-50 text-primary-700 shrink-0">
                          Owner
                        </span>
                      )}
                    </div>
                    <p className="text-[11px]" style={{ color: "#a39e98" }}>
                      {isSuper
                        ? "Super admin · Cannot be removed"
                        : admin.addedBy
                        ? `Added by ${admin.addedBy}`
                        : "Admin"}
                    </p>
                  </div>

                  {/* Remove button */}
                  {isSuperAdmin && !isSuper && (
                    <button
                      onClick={() => handleRemove(admin.email)}
                      disabled={isRemoving}
                      className="px-3 py-1.5 text-[11px] font-medium rounded-lg transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-50 hover:text-red-600"
                      style={{
                        border: "1px solid rgba(0,0,0,0.08)",
                        color: "#615d59",
                      }}
                      title={`Remove ${admin.email}`}
                    >
                      {isRemoving ? "Removing…" : "Remove"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Info note */}
      {!isSuperAdmin && (
        <div
          className="mt-4 px-4 py-3 rounded-lg flex items-start gap-2"
          style={{ background: "#fefce8", border: "1px solid rgba(234,179,8,0.2)" }}
        >
          <svg
            className="w-4 h-4 text-amber-500 shrink-0 mt-0.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <p className="text-[12px]" style={{ color: "#92400e" }}>
            Only the super admin ({SUPER_ADMIN_EMAIL}) can add or remove admins.
          </p>
        </div>
      )}
    </div>
  );
}
