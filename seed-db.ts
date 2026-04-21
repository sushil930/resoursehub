import { initializeApp } from "firebase/app";
import { getFirestore, collection, writeBatch, doc } from "firebase/firestore";
import dotenv from "dotenv";
import { resolve } from "path";
import { PAPERS } from "./src/lib/data";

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

async function seed() {
  console.log("Seeding Firestore with mock data...");
  const batch = writeBatch(db);
  const papersCol = collection(db, "questionPapers");

  PAPERS.forEach((paper) => {
    const docRef = doc(papersCol, String(paper.id));
    batch.set(docRef, {
      ...paper,
      id: String(paper.id),
      status: "active",
      uploadedBy: "admin",
      createdAt: new Date(),
    });
  });

  await batch.commit();
  console.log(`✅ Successfully seeded ${PAPERS.length} papers to Firestore!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Failed to seed:", err);
  process.exit(1);
});
