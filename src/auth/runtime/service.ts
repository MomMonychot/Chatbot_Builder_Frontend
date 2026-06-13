// Select the active frontend auth token source from AUTH_MODE.
import { AUTH_MODE } from "@/config/authMode";
import { getAccessToken as getLocalAccessToken } from "@/auth/local/service";
import { getAccessToken as getFsassoAccessToken } from "@/auth/fsasso/service";

export const getConfiguredAccessToken = async (): Promise<string | null> => {
  if (AUTH_MODE === "local") {
    return getLocalAccessToken();
  }
  return getFsassoAccessToken();
};
