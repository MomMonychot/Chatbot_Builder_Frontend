import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onIdTokenChanged,
  reload,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";

import { firebaseAuth, googleAuthProvider, isFirebaseConfigured } from "@/lib/firebase";

let persistencePromise: Promise<void> | null = null;

const requireFirebaseAuth = () => {
  if (!isFirebaseConfigured || !firebaseAuth) {
    const error = new Error("Firebase auth is not configured.");
    error.name = "FirebaseAuthNotConfiguredError";
    throw error;
  }
  return firebaseAuth;
};

const ensurePersistence = async () => {
  if (!isFirebaseConfigured || !firebaseAuth) {
    return;
  }
  if (!persistencePromise) {
    persistencePromise = setPersistence(firebaseAuth, browserLocalPersistence).catch((error: unknown) => {
      persistencePromise = null;
      throw error;
    });
  }
  await persistencePromise;
};

export const isAuthConfigured = () => isFirebaseConfigured && Boolean(firebaseAuth);

export const watchAuthSession = (
  callback: (user: FirebaseUser | null) => void,
) => {
  if (!firebaseAuth) {
    callback(null);
    return () => {};
  }
  void ensurePersistence();
  return onIdTokenChanged(firebaseAuth, (user: FirebaseUser | null) => {
    callback(user);
  });
};

export const loginWithPassword = async (email: string, password: string) => {
  const auth = requireFirebaseAuth();
  await ensurePersistence();
  const credential = await signInWithEmailAndPassword(auth, String(email || "").trim(), password);
  const idToken = await credential.user.getIdToken(true);
  return { credential, idToken };
};

export const registerWithPassword = async (
  email: string,
  password: string,
  displayName = "",
) => {
  const auth = requireFirebaseAuth();
  await ensurePersistence();
  const credential = await createUserWithEmailAndPassword(
    auth,
    String(email || "").trim(),
    password,
  );
  const normalizedDisplayName = String(displayName || "").trim();
  if (normalizedDisplayName) {
    await updateProfile(credential.user, { displayName: normalizedDisplayName });
  }
  const idToken = await credential.user.getIdToken(true);
  return { credential, idToken };
};

export const loginWithGooglePopup = async () => {
  const auth = requireFirebaseAuth();
  if (!googleAuthProvider) {
    throw new Error("Google auth provider is not configured.");
  }
  await ensurePersistence();
  const credential = await signInWithPopup(auth, googleAuthProvider);
  const idToken = await credential.user.getIdToken(true);
  return { credential, idToken };
};

export const logoutCurrentUser = async () => {
  if (!firebaseAuth) {
    return;
  }
  await signOut(firebaseAuth);
};

export const getCurrentFirebaseUser = () => firebaseAuth?.currentUser ?? null;

export const updateCurrentUserProfile = async ({
  displayName = "",
  photoURL = "",
}: {
  displayName?: string;
  photoURL?: string;
}) => {
  const currentUser = getCurrentFirebaseUser();
  if (!currentUser) {
    throw new Error("No authenticated user is available.");
  }

  const normalizedDisplayName = String(displayName || "").trim();
  const normalizedPhotoURL = String(photoURL || "").trim();

  await updateProfile(currentUser, {
    displayName: normalizedDisplayName || null,
    photoURL: normalizedPhotoURL || null,
  });
  await reload(currentUser);

  const refreshedUser = getCurrentFirebaseUser() || currentUser;
  const idToken = await refreshedUser.getIdToken(true);

  return {
    user: refreshedUser,
    idToken,
  };
};

export const getAccessToken = async (forceRefresh = false): Promise<string | null> => {
  const currentUser = getCurrentFirebaseUser();
  if (!currentUser) {
    return null;
  }
  return currentUser.getIdToken(forceRefresh);
};

export const getFirebaseAuthErrorCode = (error: unknown) => {
  return String((error as { code?: unknown })?.code || "").trim();
};
