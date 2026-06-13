// FSA SSO auth client. Use this module when AUTH_MODE is set to fsa_sso.
import axios from "axios";

import { API_BASE_URL } from "@/config/api";

const ACCESS_TOKEN_STORAGE_KEY = "chatbot_builder_access_token";
const POST_LOGIN_REDIRECT_STORAGE_KEY = "chatbot_builder_post_login_redirect";
const DEFAULT_POST_LOGIN_REDIRECT = "/train-model";
const FRONTEND_SSO_CALLBACK_PATH = "/auth/callback";

const authClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
});

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";
const canUseWindow = () => typeof window !== "undefined" && typeof window.location !== "undefined";

const normalizeAppRedirectPath = (rawValue: string | null | undefined) => {
  const normalized = String(rawValue || "").trim();
  return normalized.startsWith("/") ? normalized : DEFAULT_POST_LOGIN_REDIRECT;
};

const buildFrontendSsoCallbackUrl = () => {
  if (!canUseWindow()) {
    throw new Error("SSO login requires a browser environment.");
  }
  return new URL(FRONTEND_SSO_CALLBACK_PATH, window.location.origin).toString();
};

export const isAuthConfigured = () => true;

export const getStoredAccessToken = (): string | null => {
  if (!canUseStorage()) {
    return null;
  }
  const rawValue = window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  const normalized = String(rawValue || "").trim();
  return normalized || null;
};

export const storeAccessToken = (accessToken: string | null | undefined) => {
  if (!canUseStorage()) {
    return;
  }
  const normalized = String(accessToken || "").trim();
  if (!normalized) {
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, normalized);
};

export const clearStoredAccessToken = () => {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
};

export const getPendingPostLoginRedirect = (): string => {
  if (!canUseStorage()) {
    return DEFAULT_POST_LOGIN_REDIRECT;
  }
  return normalizeAppRedirectPath(
    window.localStorage.getItem(POST_LOGIN_REDIRECT_STORAGE_KEY),
  );
};

export const storePendingPostLoginRedirect = (redirectPath: string | null | undefined) => {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(
    POST_LOGIN_REDIRECT_STORAGE_KEY,
    normalizeAppRedirectPath(redirectPath),
  );
};

export const consumePendingPostLoginRedirect = (): string => {
  const redirectPath = getPendingPostLoginRedirect();
  if (canUseStorage()) {
    window.localStorage.removeItem(POST_LOGIN_REDIRECT_STORAGE_KEY);
  }
  return redirectPath;
};

export const buildSsoLoginUrl = () => {
  const loginUrl = new URL("/auth/sso/login", `${API_BASE_URL}/`);
  loginUrl.searchParams.set("return_to", buildFrontendSsoCallbackUrl());
  return loginUrl.toString();
};

export const startSsoLogin = async (redirectPath?: string) => {
  if (!canUseWindow()) {
    throw new Error("SSO login requires a browser environment.");
  }
  storePendingPostLoginRedirect(redirectPath);
  window.location.assign(buildSsoLoginUrl());
};

export const exchangeSsoTicket = async (ticket: string) => {
  const normalizedTicket = String(ticket || "").trim();
  if (!normalizedTicket) {
    throw new Error("SSO login ticket is missing.");
  }

  const response = await authClient.post("/auth/sso/exchange", {
    ticket: normalizedTicket,
  });
  const accessToken = String(response?.data?.access_token || "").trim();
  if (!accessToken) {
    throw new Error("SSO exchange did not return an access token.");
  }
  storeAccessToken(accessToken);
  return {
    accessToken,
    user: response?.data?.user || null,
    response,
  };
};

export const logoutCurrentUser = async () => {
  const accessToken = getStoredAccessToken();
  try {
    if (accessToken) {
      await authClient.post(
        "/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
    }
  } finally {
    clearStoredAccessToken();
    consumePendingPostLoginRedirect();
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return getStoredAccessToken();
};

export const updateCurrentUserProfile = async (payload: {
  first_name?: string;
  last_name?: string;
  staff_id?: string;
  date_of_birth?: string;
  gender?: string;
  photo_url?: string;
}) => {
  const accessToken = getStoredAccessToken();
  if (!accessToken) {
    throw new Error("No authenticated session is available.");
  }

  const response = await authClient.patch("/users/me", payload, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return {
    accessToken,
    user: response?.data || null,
    response,
  };
};
