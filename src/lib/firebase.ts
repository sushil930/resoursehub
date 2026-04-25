import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, initializeFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Use long polling so Firestore can connect in environments where WebChannel stalls.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let db: Firestore;

try {
  const firestoreSettings = {
    experimentalAutoDetectLongPolling: true,
    useFetchStreams: false,
  };
  db = initializeFirestore(app, firestoreSettings);
} catch {
  db = getFirestore(app);
}

export { app, db };
