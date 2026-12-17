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
  SEED_REQUESTS,
  readMockStore,
  writeMockStore,
} from "./mock-data";

export interface PaperRequest {
  id: string;
  subjectName: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
  status: string;
  createdAtMs: number;
}

const COLLECTION = "paperRequests";

function getRequestsCollection() {
  return collection(db, COLLECTION);
}

function getMockRequests(): PaperRequest[] {
  return readMockStore<PaperRequest[]>(MOCK_STORAGE_KEYS.requests, SEED_REQUESTS);
}

function saveMockRequests(list: PaperRequest[]) {
  writeMockStore(MOCK_STORAGE_KEYS.requests, list);
}

export async function getAllPaperRequests(): Promise<PaperRequest[]> {
  if (USE_MOCK_DATA) {
    return [...getMockRequests()].sort((a, b) => b.createdAtMs - a.createdAtMs);
  }

  const q = query(getRequestsCollection(), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => {
    const data = d.data();
    const createdAtMs =
      typeof data.createdAt?.toMillis === "function"
        ? data.createdAt.toMillis()
        : Date.now();
    return {
      id: d.id,
      subjectName: String(data.subjectName ?? ""),
      course: String(data.course ?? ""),
      semester: String(data.semester ?? ""),
      year: String(data.year ?? ""),
      examType: String(data.examType ?? ""),
      status: String(data.status ?? "pending"),
      createdAtMs,
    };
  });
}

export async function addPaperRequest(data: {
  subjectName: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
}): Promise<string> {
  if (USE_MOCK_DATA) {
    const list = getMockRequests();
    const id = `req-${Date.now()}`;
    const newReq: PaperRequest = {
      id,
      ...data,
      status: "pending",
      createdAtMs: Date.now(),
    };
    saveMockRequests([newReq, ...list]);
    return id;
  }

  const ref = await addDoc(getRequestsCollection(), {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updatePaperRequestStatus(id: string, status: string): Promise<void> {
  if (USE_MOCK_DATA) {
    const list = getMockRequests().map((r) => (r.id === id ? { ...r, status } : r));
    saveMockRequests(list);
    return;
  }

  await updateDoc(doc(db, COLLECTION, id), { status });
}

export async function deletePaperRequest(id: string): Promise<void> {
  if (USE_MOCK_DATA) {
    const list = getMockRequests().filter((r) => r.id !== id);
    saveMockRequests(list);
    return;
  }

  await deleteDoc(doc(db, COLLECTION, id));
}
