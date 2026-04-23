import { initializeApp } from "firebase/app";
import { collection, doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { readFileSync } from "fs";
import { resolve } from "path";
import dotenv from "dotenv";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const papersCol = collection(db, "questionPapers");

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildId(paper) {
  const title = slugify(paper.title);
  const code = slugify(paper.courseCode);
  const year = String(paper.year || "");
  const sem = String(paper.semester || "");
  return [title, code, year, `sem${sem}`].filter(Boolean).join("-");
}

async function importPapers() {
  const filePath = resolve(process.cwd(), "data", "extracted-papers.json");
  const parsed = JSON.parse(readFileSync(filePath, "utf-8"));
  if (!Array.isArray(parsed)) {
    throw new Error("data/extracted-papers.json must contain an array");
  }

  if (parsed.length === 0) {
    console.log("No records found in data/extracted-papers.json");
    return;
  }

  for (const paper of parsed) {
    const normalizedPaper = {
      ...paper,
      courseCode: typeof paper.courseCode === "string" ? paper.courseCode : "",
    };

    const id = normalizedPaper.id || buildId(normalizedPaper);
    const ref = doc(papersCol, id);
    await setDoc(
      ref,
      {
        ...normalizedPaper,
        id,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
    console.log(`Upserted paper: ${id}`);
  }

  console.log(`Import complete. Total records processed: ${parsed.length}`);
}

importPapers().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
