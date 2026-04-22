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
  const q = query(papersCol, orderBy("addedDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as AdminPaper);
}

export async function addPaperDoc(paperData: Omit<AdminPaper, "id">) {
  const docRef = await addDoc(papersCol, {
    ...paperData,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updatePaperDoc(id: string, updates: Partial<AdminPaper>) {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, updates);
}

export async function deletePaperDoc(id: string) {
  const ref = doc(db, COLLECTION_NAME, id);
  await deleteDoc(ref);
}

export async function bulkArchiveDocs(ids: string[]) {
  const batch = writeBatch(db);
  ids.forEach(id => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.update(ref, { status: "archived" });
  });
  await batch.commit();
}

export async function bulkDeleteDocs(ids: string[]) {
  const batch = writeBatch(db);
  ids.forEach(id => {
    const ref = doc(db, COLLECTION_NAME, id);
    batch.delete(ref);
  });
  await batch.commit();
}

export async function incrementDownloadCount(id: string) {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, {
    downloads: increment(1)
  });
}
