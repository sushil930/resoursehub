import { auth, db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  USE_MOCK_DATA,
  MOCK_STORAGE_KEYS,
  readMockStore,
  writeMockStore,
  isMockAdminSignedIn,
} from "./mock-data";

const ADMINS_COLLECTION = "admins";

// The super-admin who can never be removed and is always authorized
export const SUPER_ADMIN_EMAIL = "sushilpatel5113@gmail.com";

export interface AdminUser {
  email: string;
  addedAt?: unknown;
  addedBy?: string;
}

const DEFAULT_MOCK_ADMINS: AdminUser[] = [
  { email: SUPER_ADMIN_EMAIL, addedBy: "system" },
];

function getMockAdmins(): AdminUser[] {
  const admins = readMockStore<AdminUser[]>(MOCK_STORAGE_KEYS.admins, DEFAULT_MOCK_ADMINS);
  if (!admins.find((a) => a.email === SUPER_ADMIN_EMAIL)) {
    const withSuper = [{ email: SUPER_ADMIN_EMAIL, addedBy: "system" }, ...admins];
    writeMockStore(MOCK_STORAGE_KEYS.admins, withSuper);
    return withSuper;
  }
  return admins;
}

export function getCurrentAdminEmail(): string {
  if (USE_MOCK_DATA) {
    return isMockAdminSignedIn() ? SUPER_ADMIN_EMAIL : "";
  }
  return (auth.currentUser?.email ?? "").toLowerCase().trim();
}

/**
 * Check if an email is in the admins collection.
 * Falls back to the hardcoded super-admin as a safety net.
 */
export async function isAdmin(email: string): Promise<boolean> {
  const normalized = email.toLowerCase().trim();
  if (!normalized) return false;
  if (normalized === SUPER_ADMIN_EMAIL) return true;

  if (USE_MOCK_DATA) {
    return getMockAdmins().some(
      (a) => a.email.toLowerCase().trim() === normalized
    );
  }

  try {
    const ref = doc(db, ADMINS_COLLECTION, normalized);
    const snap = await getDoc(ref);
    return snap.exists();
  } catch (error) {
    console.error("Error checking admin status:", error);
    // Fallback: only super admin is allowed if Firestore fails
    return normalized === SUPER_ADMIN_EMAIL;
  }
}

/**
 * Get all admin emails from Firestore or mock store.
 */
export async function getAllAdmins(): Promise<AdminUser[]> {
  if (USE_MOCK_DATA) {
    return getMockAdmins();
  }

  try {
    const snap = await getDocs(collection(db, ADMINS_COLLECTION));
    const admins = snap.docs.map((d) => ({
      email: d.id,
      ...d.data(),
    })) as AdminUser[];

    // Ensure super admin is always in the list
    if (!admins.find((a) => a.email === SUPER_ADMIN_EMAIL)) {
      admins.unshift({ email: SUPER_ADMIN_EMAIL, addedBy: "system" });
    }

    return admins;
  } catch (error) {
    console.error("Error fetching admins:", error);
    return [{ email: SUPER_ADMIN_EMAIL, addedBy: "system" }];
  }
}

/**
 * Add a new admin email.
 * Uses the email as the document ID for easy lookup.
 */
export async function addAdmin(email: string, addedBy: string): Promise<void> {
  const normalized = email.toLowerCase().trim();

  if (USE_MOCK_DATA) {
    const admins = getMockAdmins();
    if (!admins.some((a) => a.email === normalized)) {
      writeMockStore(MOCK_STORAGE_KEYS.admins, [
        ...admins,
        { email: normalized, addedAt: new Date().toISOString(), addedBy },
      ]);
    }
    return;
  }

  const ref = doc(db, ADMINS_COLLECTION, normalized);
  await setDoc(ref, {
    email: normalized,
    addedAt: serverTimestamp(),
    addedBy,
  });
}

/**
 * Remove an admin email. Cannot remove the super admin.
 */
export async function removeAdmin(email: string): Promise<void> {
  const normalized = email.toLowerCase().trim();
  if (normalized === SUPER_ADMIN_EMAIL) {
    throw new Error("Cannot remove the super admin.");
  }

  if (USE_MOCK_DATA) {
    const admins = getMockAdmins().filter(
      (a) => a.email.toLowerCase().trim() !== normalized
    );
    writeMockStore(MOCK_STORAGE_KEYS.admins, admins);
    return;
  }

  const ref = doc(db, ADMINS_COLLECTION, normalized);
  await deleteDoc(ref);
}

/**
 * Initialize the admins collection with the super admin if it doesn't exist.
 */
export async function ensureSuperAdmin(): Promise<void> {
  if (USE_MOCK_DATA) {
    getMockAdmins();
    return;
  }

  try {
    const ref = doc(db, ADMINS_COLLECTION, SUPER_ADMIN_EMAIL);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        email: SUPER_ADMIN_EMAIL,
        addedAt: serverTimestamp(),
        addedBy: "system",
      });
    }
  } catch (error) {
    console.error("Error ensuring super admin:", error);
  }
}
