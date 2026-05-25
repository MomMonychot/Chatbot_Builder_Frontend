/**
 * Purpose: Shared sizing rules for inline rename inputs.
 * Used by: Dataset and trained-model rename fields.
 */
export const getStandardInlineRenameInputSize = (value, fallback = "") => {
  const resolvedValue = String(value || fallback || "").trim();
  return Math.max(18, Math.min(resolvedValue.length + 2, 52));
};
