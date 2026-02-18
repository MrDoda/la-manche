import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore'

// ─── Firebase Config ──────────────────────────────────────────
// Replace these values with your Firebase project config
// (Firebase Console → Project Settings → Your apps → Web app)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

// ─── Document Reference ──────────────────────────────────────
// Single document that stores all swimmer distances
const DISTANCES_DOC = doc(db, 'swimmers', 'distances')

const DEFAULT_DATA: Record<string, number> = {
  'swimmer-1': 0,
  'swimmer-2': 0,
}

// ─── Read / Write ─────────────────────────────────────────────

export async function fetchDistances(): Promise<Record<string, number>> {
  const snap = await getDoc(DISTANCES_DOC)
  if (snap.exists()) {
    return { ...DEFAULT_DATA, ...snap.data() } as Record<string, number>
  }
  // First time — create the document with defaults
  await setDoc(DISTANCES_DOC, DEFAULT_DATA)
  return DEFAULT_DATA
}

export async function saveDistances(
  partial: Record<string, number>
): Promise<void> {
  await setDoc(DISTANCES_DOC, partial, { merge: true })
}
