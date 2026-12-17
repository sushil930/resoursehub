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
  increment,
} from "firebase/firestore";
import { AdminPaper } from "./types";
import {
  USE_MOCK_DATA,
  MOCK_STORAGE_KEYS,
  SEED_PAPERS,
  readMockStore,
  writeMockStore,
} from "./mock-data";

const COLLECTION_NAME = "questionPapers";

function getPapersCollection() {
  return collection(db, COLLECTION_NAME);
}

function getMockPapers(): AdminPaper[] {
  return readMockStore<AdminPaper[]>(MOCK_STORAGE_KEYS.papers, SEED_PAPERS);
}

function saveMockPapers(papers: AdminPaper[]) {
  writeMockStore(MOCK_STORAGE_KEYS.papers, papers);
}

// In-memory cache for the current session
let _papersCache: AdminPaper[] | null = null;

/** Force-refresh papers from Firestore/mock store (call after admin mutations) */
export function invalidatePapersCache() {
  _papersCache = null;
}

export async function getPaper(id: string): Promise<AdminPaper | null> {
  if (USE_MOCK_DATA) {
    const papers = getMockPapers();
    return papers.find((p) => p.id === id) ?? null;
  }

  const ref = doc(db, COLLECTION_NAME, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as AdminPaper;
}

export async function getAllPapers(): Promise<AdminPaper[]> {
  // Return memory-cached data instantly if available
  if (_papersCache) return _papersCache;

  if (USE_MOCK_DATA) {
    const papers = [...getMockPapers()].sort(
      (a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
    );
    _papersCache = papers;
    return papers;
  }

  const q = query(getPapersCollection(), orderBy("addedDate", "desc"));
  const snap = await getDocs(q);
  const papers = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AdminPaper);
  _papersCache = papers;
  return papers;
}

export async function addPaperDoc(paperData: Omit<AdminPaper, "id">) {
  if (USE_MOCK_DATA) {
    const slug = paperData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const newId = `${slug || "paper"}-${Date.now()}`;
    const papers = getMockPapers();
    saveMockPapers([{ ...paperData, id: newId }, ...papers]);
    invalidatePapersCache();
    return newId;
  }

  const docRef = await addDoc(getPapersCollection(), {
    ...paperData,
    createdAt: serverTimestamp(),
  });
  invalidatePapersCache();
  return docRef.id;
}

export async function updatePaperDoc(id: string, updates: Partial<AdminPaper>) {
  if (USE_MOCK_DATA) {
    const papers = getMockPapers().map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveMockPapers(papers);
    invalidatePapersCache();
    return;
  }

  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, updates);
  invalidatePapersCache();
}

export async function deletePaperDoc(id: string) {
  if (USE_MOCK_DATA) {
    const papers = getMockPapers().filter((p) => p.id !== id);
    saveMockPapers(papers);
    invalidatePapersCache();
    return;
  }

  const ref = doc(db, COLLECTION_NAME, id);
  await deleteDoc(ref);
  invalidatePapersCache();
}

export async function bulkArchiveDocs(ids: string[]) {
  if (USE_MOCK_DATA) {
    const idSet = new Set(ids);
    const papers = getMockPapers().map((p) =>
      idSet.has(p.id) ? { ...p, status: "archived" as const } : p
    );
    saveMockPapers(papers);
    invalidatePapersCache();
    return;
  }

  const batch = writeBatch(db);
  ids.forEach((id) => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.update(ref, { status: "archived" });
  });
  await batch.commit();
  invalidatePapersCache();
}

export async function bulkDeleteDocs(ids: string[]) {
  if (USE_MOCK_DATA) {
    const idSet = new Set(ids);
    const papers = getMockPapers().filter((p) => !idSet.has(p.id));
    saveMockPapers(papers);
    invalidatePapersCache();
    return;
  }

  const batch = writeBatch(db);
  ids.forEach((id) => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.delete(ref);
  });
  await batch.commit();
  invalidatePapersCache();
}

export async function incrementDownloadCount(id: string) {
  if (USE_MOCK_DATA) {
    const papers = getMockPapers().map((p) =>
      p.id === id ? { ...p, downloads: p.downloads + 1 } : p
    );
    saveMockPapers(papers);
    invalidatePapersCache();
    return;
  }

  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, {
    downloads: increment(1),
  });
}
