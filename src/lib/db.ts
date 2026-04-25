import { db } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  writeBatch,
  increment
} from "firebase/firestore";
import { AdminPaper } from "./types";

const COLLECTION_NAME = "questionPapers";
const papersCol = collection(db, COLLECTION_NAME);

export async function getPaper(id: string): Promise<AdminPaper | null> {
  const ref = doc(db, COLLECTION_NAME, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as AdminPaper;
}

export async function getAllPapers(): Promise<AdminPaper[]> {
  // Return memory-cached data instantly if available
  if (_papersCache) return _papersCache;

  const q = query(papersCol, orderBy("addedDate", "desc"));
  const snap = await getDocs(q);
  const papers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as AdminPaper);
  _papersCache = papers;
  return papers;
}

// In-memory cache for the current session
let _papersCache: AdminPaper[] | null = null;

/** Force-refresh papers from Firestore (call after admin mutations) */
export function invalidatePapersCache() {
  _papersCache = null;
}

export async function addPaperDoc(paperData: Omit<AdminPaper, "id">) {
  const docRef = await addDoc(papersCol, {
    ...paperData,
    createdAt: serverTimestamp(),
  });
  invalidatePapersCache();
  return docRef.id;
}

export async function updatePaperDoc(id: string, updates: Partial<AdminPaper>) {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, updates);
  invalidatePapersCache();
}

export async function deletePaperDoc(id: string) {
  const ref = doc(db, COLLECTION_NAME, id);
  await deleteDoc(ref);
  invalidatePapersCache();
}

export async function bulkArchiveDocs(ids: string[]) {
  const batch = writeBatch(db);
  ids.forEach(id => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.update(ref, { status: "archived" });
  });
  await batch.commit();
  invalidatePapersCache();
}

export async function bulkDeleteDocs(ids: string[]) {
  const batch = writeBatch(db);
  ids.forEach(id => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.delete(ref);
  });
  await batch.commit();
  invalidatePapersCache();
}

export async function incrementDownloadCount(id: string) {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, {
    downloads: increment(1)
  });
}
