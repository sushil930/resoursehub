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
} from "firebase/firestore";
import { Paper } from "./types";

const COLLECTION_NAME = "questionPapers";
const papersCol = collection(db, COLLECTION_NAME);

// Fetch a single paper by ID
export async function getPaper(id: string): Promise<Paper | null> {
  const ref = doc(db, COLLECTION_NAME, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Paper;
}

// Fetch all papers (ordered by addedDate)
export async function getAllPapers(): Promise<Paper[]> {
  const q = query(papersCol, orderBy("addedDate", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Paper);
}

// Add a new paper
export async function addPaperDoc(paperData: Omit<Paper, "id">) {
  const docRef = await addDoc(papersCol, {
    ...paperData,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Update an existing paper
export async function updatePaperDoc(id: string, updates: Partial<Paper>) {
  const ref = doc(db, COLLECTION_NAME, id);
  await updateDoc(ref, updates);
}

// Delete a paper
export async function deletePaperDoc(id: string) {
  const ref = doc(db, COLLECTION_NAME, id);
  await deleteDoc(ref);
}
