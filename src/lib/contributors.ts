import { db } from "./firebase";
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

export interface Contributor {
  id: string;
  name: string;
  department?: string;
  course?: string;
  addedDate: string;
}

const COLLECTION = "contributors";
const contributorsCol = collection(db, COLLECTION);

// In-memory cache
let _contributorsCache: Contributor[] | null = null;

export function invalidateContributorsCache() {
  _contributorsCache = null;
}

export async function getAllContributors(): Promise<Contributor[]> {
  if (_contributorsCache) return _contributorsCache;

  const q = query(contributorsCol, orderBy("addedDate", "desc"));
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Contributor[];

  _contributorsCache = list;
  return list;
}

export async function addContributor(data: {
  name: string;
  department?: string;
  course?: string;
}) {
  await addDoc(contributorsCol, {
    ...data,
    addedDate: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });
  invalidateContributorsCache();
}

export async function removeContributor(id: string) {
  await deleteDoc(doc(db, COLLECTION, id));
  invalidateContributorsCache();
}

export async function updateContributor(
  id: string,
  data: {
    name?: string;
    department?: string;
    course?: string;
  }
) {
  const updateData: any = {};
  if (data.name !== undefined) updateData.name = data.name;
  updateData.department = data.department || null;
  updateData.course = data.course || null;

  await updateDoc(doc(db, COLLECTION, id), updateData);
  invalidateContributorsCache();
}
