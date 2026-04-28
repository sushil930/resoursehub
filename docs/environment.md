# Environment Setup

> Environment variable configuration for GGV PYQ Hub.

---

## Required Variables

Create a `.env.local` file in the project root with these values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Where to Find These Values

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Project Settings** (gear icon)
4. Scroll to **Your apps** → Web app
5. Copy the config values from the `firebaseConfig` object

## Firebase Services Required

| Service | Purpose | Setup |
|---------|---------|-------|
| **Firestore** | Paper data storage | Enable in Firebase Console → Build → Firestore Database |
| **Authentication** | Admin login | Enable Google provider in Authentication → Sign-in method |

## Security Notes

- `.env.local` is in `.gitignore` — never commit it
- `NEXT_PUBLIC_` prefix means these are exposed to the browser (this is intentional for Firebase client SDK)
- Actual security is enforced by Firestore Security Rules, not by hiding these keys
