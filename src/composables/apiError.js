/**
 * Purpose: Normalize backend/network errors into readable UI messages.
 * Used by: All pages calling backend through composables/backendApi.js.
 * Created for: Keep user-facing error text consistent across features.
 */
export const getApiErrorMessage = (error, fallback = "Request failed.") => {
  const status = Number(error?.response?.status ?? 0);
  const payload = error?.response?.data;

  const detailCandidate =
    payload?.response ??
    payload?.detail ??
    payload?.message ??
    payload?.error ??
    error?.message;

  const detail = String(detailCandidate ?? "").trim();
  if (!detail) {
    return fallback;
  }

  if (status > 0 && !detail.toLowerCase().includes(`http ${status}`)) {
    return `${detail} (HTTP ${status})`;
  }
  return detail;
};
