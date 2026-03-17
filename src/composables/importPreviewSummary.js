/**
 * Purpose: Normalize backend import preview payloads and build user-facing summary text.
 * Used by: Dataset and DataList views during import preview/confirmation/success dialogs.
 * Created for: Remove duplicated preview parsing and summary formatting logic.
 */

const toSummaryCount = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return Math.floor(parsed);
};

export const getPreviewSummaryPayload = (previewPayload) =>
  previewPayload?.diff?.summary ||
  previewPayload?.summary ||
  previewPayload?.data?.diff?.summary ||
  previewPayload?.data?.summary ||
  null;

export const getPreviewSummaryText = (previewPayload) => {
  const raw =
    previewPayload?.diff?.summary_text ||
    previewPayload?.summary_text ||
    previewPayload?.data?.diff?.summary_text ||
    previewPayload?.data?.summary_text ||
    "";
  return String(raw ?? "").trim();
};

export const getPreviewHasChangesValue = (previewPayload) => {
  const candidate =
    previewPayload?.diff?.has_changes ??
    previewPayload?.has_changes ??
    previewPayload?.data?.diff?.has_changes ??
    previewPayload?.data?.has_changes;
  return candidate === true;
};

export const getPreviewShowRemovedValue = (previewPayload) => {
  const candidate =
    previewPayload?.show_removed ??
    previewPayload?.data?.show_removed ??
    previewPayload?.diff?.show_removed ??
    previewPayload?.data?.diff?.show_removed;
  return candidate === true;
};

export const buildImportRequestParams = ({
  datasetName = "",
  format = "",
  importMode = "",
  mergeMissingOnly = false,
} = {}) => {
  const params = {};
  const normalizedDatasetName = String(datasetName || "").trim();
  const normalizedFormat = String(format || "").trim().toLowerCase();
  const normalizedImportMode = String(importMode || "").trim().toLowerCase();

  if (normalizedDatasetName) {
    params.dataset_name = normalizedDatasetName;
  }
  if (normalizedFormat) {
    params.format = normalizedFormat;
  }
  if (normalizedImportMode) {
    params.import_mode = normalizedImportMode;
    params.merge_missing_only = mergeMissingOnly ? "true" : "false";
  }

  return params;
};

export const buildImportSuccessSummaryMessage = (previewPayload) => {
  const backendSummaryText = getPreviewSummaryText(previewPayload);
  if (backendSummaryText) {
    return backendSummaryText;
  }

  const summary = getPreviewSummaryPayload(previewPayload);
  if (!summary || typeof summary !== "object") {
    return "";
  }

  const hasChanges = getPreviewHasChangesValue(previewPayload);
  const showRemoved = getPreviewShowRemovedValue(previewPayload);
  if (!hasChanges) {
    return "No data differences were detected.";
  }

  const lines = [];
  const intentAdded = toSummaryCount(summary.intents_added);
  const intentUpdated = toSummaryCount(summary.intents_updated);
  const intentRemoved = toSummaryCount(summary.intents_removed);
  const patternsAdded = toSummaryCount(summary.patterns_added);
  const patternsRemoved = toSummaryCount(summary.patterns_removed);
  const staticAdded = toSummaryCount(summary.static_responses_added);
  const staticRemoved = toSummaryCount(summary.static_responses_removed);
  const dynamicKeysAdded = toSummaryCount(summary.dynamic_keys_added);
  const dynamicKeysRemoved = toSummaryCount(summary.dynamic_keys_removed);
  const dynamicAnswersAdded = toSummaryCount(summary.dynamic_answers_added);
  const dynamicAnswersRemoved = toSummaryCount(summary.dynamic_answers_removed);
  const contextSetChanged = toSummaryCount(summary.context_set_changed);
  const contextFilterChanged = toSummaryCount(summary.context_filter_changed);

  lines.push("Change summary:");
  if (intentAdded || intentUpdated || (showRemoved && intentRemoved > 0)) {
    const intentLineParts = [`Intents: +${intentAdded}`, `updated ${intentUpdated}`];
    if (showRemoved && intentRemoved > 0) {
      intentLineParts.push(`-${intentRemoved}`);
    }
    lines.push(intentLineParts.join(" | "));
  }
  if (patternsAdded || (showRemoved && patternsRemoved > 0)) {
    const patternLineParts = [`Patterns: +${patternsAdded}`];
    if (showRemoved && patternsRemoved > 0) {
      patternLineParts.push(`-${patternsRemoved}`);
    }
    lines.push(patternLineParts.join(" | "));
  }
  if (staticAdded || (showRemoved && staticRemoved > 0)) {
    const staticLineParts = [`Static responses: +${staticAdded}`];
    if (showRemoved && staticRemoved > 0) {
      staticLineParts.push(`-${staticRemoved}`);
    }
    lines.push(staticLineParts.join(" | "));
  }
  if (dynamicKeysAdded || (showRemoved && dynamicKeysRemoved > 0)) {
    const dynamicKeysLineParts = [`Dynamic keys: +${dynamicKeysAdded}`];
    if (showRemoved && dynamicKeysRemoved > 0) {
      dynamicKeysLineParts.push(`-${dynamicKeysRemoved}`);
    }
    lines.push(dynamicKeysLineParts.join(" | "));
  }
  if (dynamicAnswersAdded || (showRemoved && dynamicAnswersRemoved > 0)) {
    const dynamicAnswersLineParts = [`Dynamic answers: +${dynamicAnswersAdded}`];
    if (showRemoved && dynamicAnswersRemoved > 0) {
      dynamicAnswersLineParts.push(`-${dynamicAnswersRemoved}`);
    }
    lines.push(dynamicAnswersLineParts.join(" | "));
  }
  if (contextSetChanged || contextFilterChanged) {
    lines.push(`Context changed intents: set ${contextSetChanged} | filter ${contextFilterChanged}`);
  }
  if (lines.length === 1) {
    lines.push("Changes detected, but detailed counts are unavailable.");
  }
  return lines.join("\n");
};
