import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

const ADMINS_COLLECTION = "admins";

// The super-admin who can never be removed and is always authorized
export const SUPER_ADMIN_EMAIL = "sushilpatel5113@gmail.com";

export interface AdminUser {
  email: string;
  addedAt?: any;
  addedBy?: string;
}

/**
 * Check if an email is in the admins collection.
 * Falls back to the hardcoded super-admin as a safety net.
 */
export async function isAdmin(email: string): Promise<boolean> {
  if (email === SUPER_ADMIN_EMAIL) return true;

  try {
    const ref = doc(db, ADMINS_COLLECTION, email);
    const snap = await getDoc(ref);
    return snap.exists();
  } catch (error) {
    console.error("Error checking admin status:", error);
    // Fallback: only super admin is allowed if Firestore fails
    return email === SUPER_ADMIN_EMAIL;
  }
}

/**
 * Get all admin emails from Firestore.
 */
export async function getAllAdmins(): Promise<AdminUser[]> {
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
  if (email === SUPER_ADMIN_EMAIL) {
    throw new Error("Cannot remove the super admin.");
  }
  const ref = doc(db, ADMINS_COLLECTION, email);
  await deleteDoc(ref);
}

/**
 * Initialize the admins collection with the super admin if it doesn't exist.
 */
export async function ensureSuperAdmin(): Promise<void> {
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
