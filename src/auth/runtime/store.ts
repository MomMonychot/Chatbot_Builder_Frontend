// Select the active frontend auth store from AUTH_MODE.
import { AUTH_MODE } from "@/config/authMode";
import { useAuthLocalStore } from "@/auth/local/store";
import { useAuthFsassoStore } from "@/auth/fsasso/store";

export type ConfiguredAuthStore =
  | ReturnType<typeof useAuthLocalStore>
  | ReturnType<typeof useAuthFsassoStore>;

export const useConfiguredAuthStore = (): ConfiguredAuthStore => {
  if (AUTH_MODE === "local") {
    return useAuthLocalStore();
  }
  return useAuthFsassoStore();
};
