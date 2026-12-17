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
import {
  USE_MOCK_DATA,
  MOCK_STORAGE_KEYS,
  SEED_CONTRIBUTORS,
  readMockStore,
  writeMockStore,
} from "./mock-data";

export interface Contributor {
  id: string;
  name: string;
  department?: string;
  course?: string;
  addedDate: string;
}

const COLLECTION = "contributors";

function getContributorsCollection() {
  return collection(db, COLLECTION);
}

function getMockContributors(): Contributor[] {
  return readMockStore<Contributor[]>(MOCK_STORAGE_KEYS.contributors, SEED_CONTRIBUTORS);
}

function saveMockContributors(list: Contributor[]) {
  writeMockStore(MOCK_STORAGE_KEYS.contributors, list);
}

// In-memory cache
let _contributorsCache: Contributor[] | null = null;

export function invalidateContributorsCache() {
  _contributorsCache = null;
}

export async function getAllContributors(): Promise<Contributor[]> {
  if (_contributorsCache) return _contributorsCache;

  if (USE_MOCK_DATA) {
    const list = [...getMockContributors()].sort(
      (a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
    );
    _contributorsCache = list;
    return list;
  }

  const q = query(getContributorsCollection(), orderBy("addedDate", "desc"));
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
  if (USE_MOCK_DATA) {
    const list = getMockContributors();
    const newItem: Contributor = {
      id: `contrib-${Date.now()}`,
      ...data,
      addedDate: new Date().toISOString(),
    };
    saveMockContributors([newItem, ...list]);
    invalidateContributorsCache();
    return;
  }

  await addDoc(getContributorsCollection(), {
    ...data,
    addedDate: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });
  invalidateContributorsCache();
}

export async function removeContributor(id: string) {
  if (USE_MOCK_DATA) {
    const list = getMockContributors().filter((c) => c.id !== id);
    saveMockContributors(list);
    invalidateContributorsCache();
    return;
  }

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
  if (USE_MOCK_DATA) {
    const list = getMockContributors().map((c) => {
      if (c.id !== id) return c;
      return {
        ...c,
        ...(data.name !== undefined ? { name: data.name } : {}),
        department: data.department || undefined,
        course: data.course || undefined,
      };
    });
    saveMockContributors(list);
    invalidateContributorsCache();
    return;
  }

  const updateData: Record<string, string | null> = {};
  if (data.name !== undefined) updateData.name = data.name;
  updateData.department = data.department || null;
  updateData.course = data.course || null;

  await updateDoc(doc(db, COLLECTION, id), updateData);
  invalidateContributorsCache();
}
