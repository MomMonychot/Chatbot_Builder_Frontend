// Local username/password auth client. Use this module when AUTH_MODE is set to local.
import axios from "axios";

import { API_BASE_URL } from "@/config/api";

const ACCESS_TOKEN_STORAGE_KEY = "chatbot_builder_access_token";

const authClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
});

const canUseStorage = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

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

export const loginWithPassword = async (username: string, password: string) => {
  const response = await authClient.post("/auth/login", {
    username: String(username || "").trim(),
    password,
  });
  const accessToken = String(response?.data?.access_token || "").trim();
  if (!accessToken) {
    throw new Error("Login did not return an access token.");
  }
  storeAccessToken(accessToken);
  return {
    accessToken,
    user: response?.data?.user || null,
    response,
  };
};

export const registerWithPassword = async (payload: {
  username?: string;
  email?: string;
  password: string;
  first_name?: string;
  last_name?: string;
  org_id: number;
  date_of_birth?: string;
  gender?: string;
  staff_id?: string;
}) => {
  const response = await authClient.post("/auth/register", payload);
  const accessToken = String(response?.data?.access_token || "").trim();
  if (!accessToken) {
    throw new Error("Registration did not return an access token.");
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
