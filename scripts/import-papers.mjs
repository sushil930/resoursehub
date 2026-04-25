import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import { collection, doc, getFirestore, serverTimestamp, setDoc } from "firebase/firestore";
import { readdirSync, readFileSync, statSync } from "fs";
import { basename, join, resolve } from "path";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });

const isDryRun = process.argv.includes("--dry-run");
const inputDir = resolve(process.cwd(), "data", "extracted-papers");

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const requiredStringFields = ["sourceImage", "title", "subject", "department", "examType", "courseType", "courseCode", "content", "status", "uploadedBy"];
const validExamTypes = new Set(["Class Test", "End Semester"]);
const validStatuses = new Set(["active", "archived"]);

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildId(paper) {
  return [
    slugify(paper.title),
    slugify(paper.courseCode),
    paper.year ? String(paper.year) : "",
    paper.semester ? `sem${paper.semester}` : "",
  ]
    .filter(Boolean)
    .join("-");
}

function readPaperFiles() {
  return readdirSync(inputDir)
    .filter((name) => name.toLowerCase().endsWith(".json"))
    .map((name) => join(inputDir, name))
    .filter((filePath) => statSync(filePath).isFile());
}

function validatePaper(paper, filePath) {
  const errors = [];

  for (const field of requiredStringFields) {
    if (typeof paper[field] !== "string") {
      errors.push(`${field} must be a string`);
    }
  }

  if (paper.examType && !validExamTypes.has(paper.examType)) {
    errors.push('examType must be "Class Test", "End Semester", or an empty string before review');
  }

  if (!Array.isArray(paper.topics)) {
    errors.push("topics must be an array");
  }

  if (!Array.isArray(paper.questionMarks)) {
    errors.push("questionMarks must be an array");
  } else {
    paper.questionMarks.forEach((item, index) => {
      if (typeof item.question !== "string" || !item.question.trim()) {
        errors.push(`questionMarks[${index}].question must be a non-empty string`);
      }
      if (typeof item.marks !== "number" && item.marks !== null) {
        errors.push(`questionMarks[${index}].marks must be a number or null`);
      }
    });
  }

  if (typeof paper.year !== "number" && paper.year !== null) {
    errors.push("year must be a number or null");
  }

  if (typeof paper.semester !== "number" && paper.semester !== null) {
    errors.push("semester must be a number or null");
  }

  if (typeof paper.downloads !== "number") {
    errors.push("downloads must be a number");
  }

  if (!validStatuses.has(paper.status)) {
    errors.push('status must be "active" or "archived"');
  }

  if (!paper.title.trim()) {
    errors.push("title is required before import");
  }

  if (!paper.subject.trim()) {
    errors.push("subject is required before import");
  }

  if (errors.length > 0) {
    throw new Error(`${basename(filePath)} is invalid:\n- ${errors.join("\n- ")}`);
  }
}

function normalizePaper(paper) {
  return {
    ...paper,
    courseCode: paper.courseCode || "",
    downloads: paper.downloads ?? 0,
    status: paper.status || "active",
    uploadedBy: paper.uploadedBy || "admin",
    addedDate: paper.addedDate || new Date().toISOString().split("T")[0],
  };
}

async function main() {
  const files = readPaperFiles();

  if (files.length === 0) {
    console.log("No paper JSON files found in data/extracted-papers.");
    return;
  }

  const papers = files.map((filePath) => {
    const paper = JSON.parse(readFileSync(filePath, "utf-8"));
    validatePaper(paper, filePath);
    return {
      filePath,
      paper: normalizePaper(paper),
    };
  });

  if (isDryRun) {
    papers.forEach(({ filePath, paper }) => {
      console.log(`Valid: ${basename(filePath)} -> ${buildId(paper)}`);
    });
    console.log(`Dry run complete. ${papers.length} paper file(s) validated.`);
    return;
  }

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const papersCol = collection(db, "questionPapers");

  for (const { filePath, paper } of papers) {
    const id = paper.id || buildId(paper);
    const ref = doc(papersCol, id);

    await setDoc(
      ref,
      {
        ...paper,
        id,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );

    console.log(`Imported: ${basename(filePath)} -> ${id}`);
  }

  console.log(`Import complete. ${papers.length} paper(s) processed.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
