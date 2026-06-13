const normalizeAuthMode = (rawValue: unknown): "local" | "fsa_sso" => {
  const normalized = String(rawValue || "fsa_sso").trim().toLowerCase();
  return normalized === "local" ? "local" : "fsa_sso";
};

export const AUTH_MODE = normalizeAuthMode(import.meta.env.VITE_AUTH_MODE);
export const IS_LOCAL_AUTH_MODE = AUTH_MODE === "local";
export const IS_FSASSO_AUTH_MODE = AUTH_MODE === "fsa_sso";
