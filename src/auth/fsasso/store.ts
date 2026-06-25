// FSA SSO auth store. Use this module when AUTH_MODE is set to fsa_sso.
import { computed, ref } from "vue";
import { defineStore } from "pinia";

import {
  clearStoredAccessToken,
  exchangeSsoTicket,
  getStoredAccessToken,
  isAuthConfigured,
  logoutCurrentUser,
  startSsoLogin,
  storeAccessToken,
  updateCurrentUserProfile,
} from "@/auth/fsasso/service";
import { fetchCurrentUserApi } from "@/composables/backendApi";

interface BackendUserProfile {
  id: number;
  org_id: number;
  username?: string | null;
  email?: string | null;
  email_verified?: boolean;
  display_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  staff_id?: string | null;
  photo_url?: string | null;
  gender?: string | null;
  date_of_birth?: string | null;
  role?: string | null;
  status?: string | null;
  auth_provider?: string | null;
  sso_user_id?: string | null;
  sso_provider?: string | null;
  portal_roles?: string[] | null;
  kyc_level?: string | null;
  e_kyc?: boolean | null;
  sso_org?: Record<string, unknown> | null;
  organization_name?: string | null;
  organization_preset_values?: string[] | null;
}

interface AuthResult {
  accessToken: string;
  user: BackendUserProfile | null;
}

interface AuthProfileUpdatePayload {
  first_name?: string;
  last_name?: string;
  staff_id?: string;
  date_of_birth?: string;
  gender?: string;
  photo_url?: string;
}

export const useAuthFsassoStore = defineStore(
  "auth-fsasso",
  () => {
    const accessToken = ref<string | null>(getStoredAccessToken());
    const backendUser = ref<BackendUserProfile | null>(null);
    const initialized = ref(false);
    const syncingBackendProfile = ref(false);
    let initPromise: Promise<void> | null = null;

    const isConfigured = computed(() => isAuthConfigured());
    const isAuthenticated = computed(() => Boolean(accessToken.value));
    const canAccessApp = computed(() => Boolean(accessToken.value && backendUser.value));
    const displayLabel = computed(
      () =>
        String(
          backendUser.value?.display_name ||
            backendUser.value?.username ||
            backendUser.value?.email ||
            "",
        ).trim(),
    );

    const resetSession = () => {
      accessToken.value = null;
      backendUser.value = null;
      clearStoredAccessToken();
      try {
        localStorage.removeItem("fsa:chat:active-session");
      } catch (err) {
        console.warn("[auth] Failed to clear chat session from localStorage", err);
      }
    };

    const syncBackendProfile = async () => {
      if (!accessToken.value) {
        backendUser.value = null;
        return null;
      }

      syncingBackendProfile.value = true;
      try {
        const response = await fetchCurrentUserApi();
        backendUser.value = (response?.data || null) as BackendUserProfile | null;
        return backendUser.value;
      } catch (error) {
        const status = Number((error as { response?: { status?: number } })?.response?.status || 0);
        if (status === 401 || status === 403) {
          resetSession();
        }
        throw error;
      } finally {
        syncingBackendProfile.value = false;
      }
    };

    const ensureInitialized = async () => {
      if (initPromise) {
        return initPromise;
      }

      initPromise = (async () => {
        accessToken.value = getStoredAccessToken();
        if (!accessToken.value) {
          backendUser.value = null;
          initialized.value = true;
          return;
        }

        try {
          await syncBackendProfile();
        } catch (error) {
          console.error("[auth] Backend profile sync failed.", error);
        } finally {
          initialized.value = true;
        }
      })();

      return initPromise;
    };

    const beginSsoLogin = async (redirectPath?: string): Promise<void> => {
      await ensureInitialized();
      await startSsoLogin(redirectPath);
    };

    const completeSsoLogin = async (ticket: string): Promise<AuthResult> => {
      await ensureInitialized();
      const result = await exchangeSsoTicket(ticket);
      const nextToken = String(result.accessToken || "").trim();
      accessToken.value = nextToken || null;
      storeAccessToken(nextToken || null);
      backendUser.value = (result.user || null) as BackendUserProfile | null;
      if (!backendUser.value && accessToken.value) {
        await syncBackendProfile();
      }
      return {
        accessToken: nextToken,
        user: backendUser.value,
      };
    };

    const logout = async () => {
      try {
        await logoutCurrentUser();
      } finally {
        resetSession();
      }
    };

    const updateCurrentProfile = async (
      payload: AuthProfileUpdatePayload,
    ): Promise<AuthResult> => {
      await ensureInitialized();
      const result = await updateCurrentUserProfile(payload);
      backendUser.value = (result.user || null) as BackendUserProfile | null;
      return {
        accessToken: String(result.accessToken || "").trim(),
        user: backendUser.value,
      };
    };

    return {
      accessToken,
      backendUser,
      initialized,
      syncingBackendProfile,
      isConfigured,
      isAuthenticated,
      canAccessApp,
      displayLabel,
      ensureInitialized,
      syncBackendProfile,
      beginSsoLogin,
      completeSsoLogin,
      updateCurrentProfile,
      logout,
    };
  },
  {
    persist: false,
  },
);
