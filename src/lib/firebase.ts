import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: String(import.meta.env.VITE_FIREBASE_API_KEY || "").trim(),
  authDomain: String(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "").trim(),
  projectId: String(import.meta.env.VITE_FIREBASE_PROJECT_ID || "").trim(),
  storageBucket: String(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "").trim(),
  messagingSenderId: String(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "").trim(),
  appId: String(import.meta.env.VITE_FIREBASE_APP_ID || "").trim(),
};

const requiredFirebaseFields = ["apiKey", "authDomain", "projectId", "appId"] as const;

export const isFirebaseConfigured = requiredFirebaseFields.every(
  (fieldName) => firebaseConfig[fieldName].length > 0,
);

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let googleAuthProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  const configuredProjectId = firebaseConfig.projectId;
  const existingProjectApp =
    getApps().find((app) => app.options.projectId === configuredProjectId) ?? null;

  if (existingProjectApp) {
    firebaseApp = existingProjectApp;
  } else {
    const appName = configuredProjectId || "[DEFAULT]";
    try {
      firebaseApp = getApp(appName);
    } catch {
      firebaseApp = initializeApp(firebaseConfig, appName);
    }
  }

  firebaseAuth = getAuth(firebaseApp);
  googleAuthProvider = new GoogleAuthProvider();
  googleAuthProvider.setCustomParameters({ prompt: "select_account" });
} else if (typeof console !== "undefined") {
  console.warn(
    "[auth] Firebase is not configured. Set VITE_FIREBASE_API_KEY, " +
      "VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, and VITE_FIREBASE_APP_ID.",
  );
}

export { firebaseApp, firebaseAuth, googleAuthProvider };
