/**
 * Purpose: Provide safe positive-integer parsing helpers.
 * Used by: Pages/composables that parse ids or numeric query values.
 * Created for: Avoid repeated numeric parsing and validation snippets.
 */
export const parsePositiveInt = (rawValue) => {
  const parsed = Number.parseInt(String(rawValue ?? "").trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
};
