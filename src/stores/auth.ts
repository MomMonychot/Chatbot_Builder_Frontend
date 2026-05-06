import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { User as FirebaseUser } from "firebase/auth";

import {
  getCurrentFirebaseUser,
  isAuthConfigured,
  loginWithGooglePopup,
  loginWithPassword,
  logoutCurrentUser,
  registerWithPassword,
  updateCurrentUserProfile,
  watchAuthSession,
} from "@/services/authService";
import { fetchCurrentUserApi } from "@/composables/backendApi";

interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  providerId: string;
}

interface BackendUserProfile {
  id: number;
  org_id: number;
  email?: string | null;
  display_name?: string | null;
  photo_url?: string | null;
  firebase_uid?: string | null;
  auth_provider?: string | null;
  role?: string | null;
}

interface AuthResult {
  user: FirebaseUser;
  idToken: string;
}

interface AuthProfileUpdatePayload {
  displayName?: string;
  photoURL?: string;
}

const mapFirebaseUser = (user: FirebaseUser | null): AuthUser | null => {
  if (!user) {
    return null;
  }
  return {
    uid: String(user.uid || ""),
    email: String(user.email || ""),
    displayName: String(user.displayName || ""),
    photoURL: String(user.photoURL || ""),
    providerId: String(user.providerData?.[0]?.providerId || ""),
  };
};

export const useAuthStore = defineStore(
  "auth",
  () => {
    const firebaseUser = ref<AuthUser | null>(mapFirebaseUser(getCurrentFirebaseUser()));
    const backendUser = ref<BackendUserProfile | null>(null);
    const initialized = ref(false);
    const syncingBackendProfile = ref(false);
    let initPromise: Promise<void> | null = null;
    let stopWatchingAuth: (() => void) | null = null;

    const isConfigured = computed(() => isAuthConfigured());
    const isAuthenticated = computed(() => Boolean(firebaseUser.value));
    const canAccessApp = computed(
      () => Boolean(firebaseUser.value && backendUser.value),
    );
    const displayLabel = computed(
      () =>
        firebaseUser.value?.displayName ||
        firebaseUser.value?.email ||
        "",
    );

    const syncBackendProfile = async (
      options: { forceRefresh?: boolean; accessToken?: string } = {},
    ) => {
      if (!firebaseUser.value) {
        backendUser.value = null;
        return null;
      }
      syncingBackendProfile.value = true;
      try {
        const primaryConfig = {
          firebaseForceRefresh: Boolean(options.forceRefresh),
          headers: options.accessToken
            ? {
                Authorization: `Bearer ${options.accessToken}`,
              }
            : undefined,
        };

        try {
          const response = await fetchCurrentUserApi(primaryConfig);
          backendUser.value = (response?.data || null) as BackendUserProfile | null;
          return backendUser.value;
        } catch (error) {
          const status = Number((error as { response?: { status?: number } })?.response?.status || 0);
          if (status !== 401) {
            throw error;
          }

          const refreshedAccessToken = await getCurrentFirebaseUser()?.getIdToken(true);
          if (!refreshedAccessToken) {
            throw error;
          }

          const retryResponse = await fetchCurrentUserApi({
            headers: {
              Authorization: `Bearer ${refreshedAccessToken}`,
            },
          });
          backendUser.value = (retryResponse?.data || null) as BackendUserProfile | null;
          return backendUser.value;
        }
      } finally {
        syncingBackendProfile.value = false;
      }
    };

    const ensureInitialized = async () => {
      if (initPromise) {
        return initPromise;
      }

      initPromise = new Promise((resolve) => {
        if (!isAuthConfigured()) {
          firebaseUser.value = null;
          backendUser.value = null;
          initialized.value = true;
          resolve();
          return;
        }

        let settled = false;
        stopWatchingAuth = watchAuthSession(async (nextUser) => {
          firebaseUser.value = mapFirebaseUser(nextUser);
          if (firebaseUser.value) {
            try {
              const accessToken = await nextUser?.getIdToken(true);
              await syncBackendProfile({
                accessToken: accessToken || undefined,
                forceRefresh: !accessToken,
              });
            } catch (error) {
              console.error("[auth] Backend profile sync failed.", error);
              if (Number((error as { response?: { status?: number } })?.response?.status || 0) === 401) {
                await logoutCurrentUser();
                firebaseUser.value = null;
              }
              backendUser.value = null;
            }
          } else {
            backendUser.value = null;
          }
          initialized.value = true;
          if (!settled) {
            settled = true;
            resolve();
          }
        });
      });

      return initPromise;
    };

    const loginWithEmail = async (email: string, password: string): Promise<AuthResult> => {
      await ensureInitialized();
      const { credential, idToken } = await loginWithPassword(email, password);
      firebaseUser.value = mapFirebaseUser(credential.user);
      return {
        user: credential.user,
        idToken,
      };
    };

    const registerWithEmail = async (
      email: string,
      password: string,
      displayName = "",
    ): Promise<AuthResult> => {
      await ensureInitialized();
      const { credential, idToken } = await registerWithPassword(email, password, displayName);
      firebaseUser.value = mapFirebaseUser(credential.user);
      return {
        user: credential.user,
        idToken,
      };
    };

    const loginWithGoogle = async (): Promise<AuthResult> => {
      await ensureInitialized();
      const { credential, idToken } = await loginWithGooglePopup();
      firebaseUser.value = mapFirebaseUser(credential.user);
      return {
        user: credential.user,
        idToken,
      };
    };

    const logout = async () => {
      await logoutCurrentUser();
      firebaseUser.value = null;
      backendUser.value = null;
    };

    const updateCurrentProfile = async (
      payload: AuthProfileUpdatePayload,
    ): Promise<AuthResult> => {
      await ensureInitialized();
      const { user, idToken } = await updateCurrentUserProfile(payload);
      firebaseUser.value = mapFirebaseUser(user);
      try {
        await syncBackendProfile({
          accessToken: idToken || undefined,
          forceRefresh: !idToken,
        });
      } catch (error) {
        console.error("[auth] Backend profile sync failed after profile update.", error);
      }
      return {
        user,
        idToken,
      };
    };

    return {
      firebaseUser,
      backendUser,
      initialized,
      syncingBackendProfile,
      isConfigured,
      isAuthenticated,
      canAccessApp,
      displayLabel,
      ensureInitialized,
      syncBackendProfile,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      updateCurrentProfile,
      logout,
    };
  },
  {
    persist: false,
  },
);
