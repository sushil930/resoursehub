import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, writeBatch } from "firebase/firestore";
import dotenv from "dotenv";
import { resolve } from "path";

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

async function clearDB() {
  console.log("Fetching all documents from 'questionPapers' collection...");
  const papersCol = collection(db, "questionPapers");
  const snapshot = await getDocs(papersCol);

  if (snapshot.empty) {
    console.log("Database is already empty!");
    process.exit(0);
  }

  console.log(`Found ${snapshot.size} documents. Deleting...`);
  const batch = writeBatch(db);

  snapshot.docs.forEach((doc) => {
    batch.delete(doc.ref);
  });

  await batch.commit();
  console.log(`✅ Successfully deleted ${snapshot.size} papers from Firestore!`);
  process.exit(0);
}

clearDB().catch((err) => {
  console.error("Failed to clear database:", err);
  process.exit(1);
});
