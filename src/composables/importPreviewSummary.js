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

const readSummaryObject = (previewPayload) =>
  previewPayload?.diff?.summary ||
  previewPayload?.summary ||
  previewPayload?.data?.diff?.summary ||
  previewPayload?.data?.summary ||
  null;

const isChangeMetricKey = (key) => {
  const normalizedKey = String(key ?? "").trim().toLowerCase();
  return (
    normalizedKey === "added" ||
    normalizedKey === "updated" ||
    normalizedKey === "removed" ||
    normalizedKey === "changed" ||
    normalizedKey.endsWith("_added") ||
    normalizedKey.endsWith("_updated") ||
    normalizedKey.endsWith("_removed") ||
    normalizedKey.endsWith("_changed")
  );
};

const summaryHasMeaningfulChanges = (summaryNode) => {
  if (!summaryNode || typeof summaryNode !== "object") {
    return false;
  }

  return Object.entries(summaryNode).some(([key, value]) => {
    if (value && typeof value === "object") {
      return summaryHasMeaningfulChanges(value);
    }
    return isChangeMetricKey(key) && toSummaryCount(value) > 0;
  });
};

const readSectionObject = (summary, sectionKeys = []) => {
  if (!summary || typeof summary !== "object") {
    return null;
  }

  for (const key of sectionKeys) {
    const candidate = summary?.[key];
    if (candidate && typeof candidate === "object") {
      return candidate;
    }
  }

  return null;
};

const readCountValue = (summary, sectionObject, candidateKeys = []) => {
  for (const key of candidateKeys) {
    const sectionValue = sectionObject?.[key];
    if (sectionValue !== undefined && sectionValue !== null) {
      return toSummaryCount(sectionValue);
    }
    const rootValue = summary?.[key];
    if (rootValue !== undefined && rootValue !== null) {
      return toSummaryCount(rootValue);
    }
  }
  return 0;
};

const formatSectionSummaryLine = ({
  label,
  added = 0,
  updated = 0,
  removed = 0,
  unchanged = 0,
  showRemoved = false,
}) => {
  const parts = [];
  if (added > 0) {
    parts.push(`+${added}`);
  }
  if (updated > 0) {
    parts.push(`updated ${updated}`);
  }
  if (showRemoved && removed > 0) {
    parts.push(`-${removed}`);
  }
  if (unchanged > 0) {
    parts.push(`unchanged ${unchanged}`);
  }
  if (parts.length === 0) {
    return "";
  }
  return `${label}: ${parts.join(" | ")}`;
};

export const getPreviewSummaryPayload = (previewPayload) =>
  readSummaryObject(previewPayload);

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
  if (candidate === true) {
    return true;
  }
  if (candidate === false) {
    return false;
  }
  return summaryHasMeaningfulChanges(readSummaryObject(previewPayload));
};

export const getPreviewShowRemovedValue = (previewPayload) => {
  const candidate =
    previewPayload?.show_removed ??
    previewPayload?.data?.show_removed ??
    previewPayload?.diff?.show_removed ??
    previewPayload?.data?.diff?.show_removed;

  const explicitRemovedSignals = [
    previewPayload?.removed_counts_are_real,
    previewPayload?.data?.removed_counts_are_real,
    previewPayload?.diff?.removed_counts_are_real,
    previewPayload?.data?.diff?.removed_counts_are_real,
  ];
  const hasExplicitRemovedSignal = explicitRemovedSignals.some(
    (value) => value === true
  );

  const removeModes = [
    previewPayload?.remove_mode,
    previewPayload?.data?.remove_mode,
    previewPayload?.diff?.remove_mode,
    previewPayload?.data?.diff?.remove_mode,
  ];
  const hasStrictRemoveMode = removeModes.some(
    (value) => String(value ?? "").trim().toLowerCase() === "strict_sync"
  );

  return candidate === true && (hasExplicitRemovedSignal || hasStrictRemoveMode);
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

  const summary = readSummaryObject(previewPayload);
  if (!summary || typeof summary !== "object") {
    return "";
  }

  const hasChanges = getPreviewHasChangesValue(previewPayload);
  const showRemoved = getPreviewShowRemovedValue(previewPayload);
  if (!hasChanges) {
    return "No data differences were detected.";
  }

  const lines = [];

  lines.push("Change summary:");

  const intentsSection = readSectionObject(summary, ["intents", "intent"]);
  const patternsSection = readSectionObject(summary, ["patterns", "pattern"]);
  const staticResponsesSection = readSectionObject(summary, [
    "static_responses",
    "responses_static",
    "static_response",
  ]);
  const dynamicKeysSection = readSectionObject(summary, [
    "dynamic_keys",
    "responses_dynamic_keys",
    "dynamic_key",
  ]);
  const dynamicAnswersSection = readSectionObject(summary, [
    "dynamic_answers",
    "responses_dynamic_answers",
    "dynamic_answer",
  ]);
  const contextSetSection = readSectionObject(summary, [
    "context_set",
    "contextSet",
  ]);
  const contextFilterSection = readSectionObject(summary, [
    "context_filter",
    "contextFilter",
  ]);

  const sectionLines = [
    formatSectionSummaryLine({
      label: "Intents",
      added: readCountValue(summary, intentsSection, ["added", "intents_added"]),
      updated: readCountValue(summary, intentsSection, ["updated", "intents_updated"]),
      removed: readCountValue(summary, intentsSection, ["removed", "intents_removed"]),
      unchanged: readCountValue(summary, intentsSection, ["unchanged", "intents_unchanged"]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Patterns",
      added: readCountValue(summary, patternsSection, ["added", "patterns_added"]),
      updated: readCountValue(summary, patternsSection, ["updated", "patterns_updated"]),
      removed: readCountValue(summary, patternsSection, ["removed", "patterns_removed"]),
      unchanged: readCountValue(summary, patternsSection, ["unchanged", "patterns_unchanged"]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Static responses",
      added: readCountValue(summary, staticResponsesSection, [
        "added",
        "static_responses_added",
      ]),
      updated: readCountValue(summary, staticResponsesSection, [
        "updated",
        "static_responses_updated",
      ]),
      removed: readCountValue(summary, staticResponsesSection, [
        "removed",
        "static_responses_removed",
      ]),
      unchanged: readCountValue(summary, staticResponsesSection, [
        "unchanged",
        "static_responses_unchanged",
      ]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Dynamic keys",
      added: readCountValue(summary, dynamicKeysSection, ["added", "dynamic_keys_added"]),
      updated: readCountValue(summary, dynamicKeysSection, ["updated", "dynamic_keys_updated"]),
      removed: readCountValue(summary, dynamicKeysSection, ["removed", "dynamic_keys_removed"]),
      unchanged: readCountValue(summary, dynamicKeysSection, [
        "unchanged",
        "dynamic_keys_unchanged",
      ]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Dynamic answers",
      added: readCountValue(summary, dynamicAnswersSection, [
        "added",
        "dynamic_answers_added",
      ]),
      updated: readCountValue(summary, dynamicAnswersSection, [
        "updated",
        "dynamic_answers_updated",
      ]),
      removed: readCountValue(summary, dynamicAnswersSection, [
        "removed",
        "dynamic_answers_removed",
      ]),
      unchanged: readCountValue(summary, dynamicAnswersSection, [
        "unchanged",
        "dynamic_answers_unchanged",
      ]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Context set",
      added: readCountValue(summary, contextSetSection, [
        "added",
        "context_set_added",
      ]),
      updated: readCountValue(summary, contextSetSection, [
        "updated",
        "changed",
        "context_set_updated",
        "context_set_changed",
      ]),
      removed: readCountValue(summary, contextSetSection, [
        "removed",
        "context_set_removed",
      ]),
      unchanged: readCountValue(summary, contextSetSection, [
        "unchanged",
        "context_set_unchanged",
      ]),
      showRemoved,
    }),
    formatSectionSummaryLine({
      label: "Context filter",
      added: readCountValue(summary, contextFilterSection, [
        "added",
        "context_filter_added",
      ]),
      updated: readCountValue(summary, contextFilterSection, [
        "updated",
        "changed",
        "context_filter_updated",
        "context_filter_changed",
      ]),
      removed: readCountValue(summary, contextFilterSection, [
        "removed",
        "context_filter_removed",
      ]),
      unchanged: readCountValue(summary, contextFilterSection, [
        "unchanged",
        "context_filter_unchanged",
      ]),
      showRemoved,
    }),
  ].filter(Boolean);

  lines.push(...sectionLines);

  if (lines.length === 1) {
    lines.push("Changes detected, but detailed counts are unavailable.");
  }
  return lines.join("\n");
};

export const buildImportResultSummaryMessage = (
  importPayload,
  fallbackPayload = null
) => {
  const importSummary = buildImportSuccessSummaryMessage(importPayload);
  if (importSummary) {
    return importSummary;
  }
  return buildImportSuccessSummaryMessage(fallbackPayload);
};
