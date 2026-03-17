/**
 * Purpose: Share dataset import preview/resolve helpers across Dataset and DataList views.
 * Used by: src/views/Dataset.vue and src/views/DataList.vue
 * Created for: Remove duplicated preview request and response parsing logic.
 */
import { buildImportRequestParams } from "./importPreviewSummary";

const normalizeText = (value) => String(value ?? "").trim();

export const previewDatasetImportPayload = async ({
  file,
  datasetName = "",
  format = "",
  importMode = "",
  previewApi,
}) => {
  if (!(file instanceof File)) {
    throw new Error("Import preview requires a valid file.");
  }
  if (typeof previewApi !== "function") {
    throw new Error("Import preview requires a preview API function.");
  }

  const normalizedDatasetName = normalizeText(datasetName);
  const normalizedFormat = normalizeText(format).toLowerCase();
  const normalizedImportMode = normalizeText(importMode).toLowerCase();

  const formData = new FormData();
  formData.append("file", file);
  if (normalizedDatasetName) {
    formData.append("dataset_name", normalizedDatasetName);
  }

  const params = buildImportRequestParams({
    datasetName: normalizedDatasetName,
    format: normalizedFormat,
    importMode: normalizedImportMode,
  });

  const response = await previewApi(formData, { params });
  return response?.data ?? {};
};

export const getPreviewTargetDatasetName = (previewPayload, fallbackName = "") => {
  const candidate = normalizeText(
    previewPayload?.target_dataset_name || previewPayload?.data?.target_dataset_name
  );
  return candidate || normalizeText(fallbackName);
};

export const getPreviewDatasetExists = (previewPayload, fallbackValue = false) => {
  const candidate = previewPayload?.dataset_exists ?? previewPayload?.data?.dataset_exists;
  if (typeof candidate === "boolean") {
    return candidate;
  }
  return Boolean(fallbackValue);
};

export const buildImportConflictChoiceMessage = (summaryText = "") => {
  const lines = [
    "Update: merge changes into this existing dataset.",
    "Create new: import as a separate dataset.",
  ];
  const normalizedSummary = normalizeText(summaryText);
  if (normalizedSummary) {
    lines.push("", normalizedSummary);
  }
  return lines.join("\n");
};

export const extractImportedDatasetNameFromImportResponse = (
  response,
  fallbackName = ""
) => {
  const fromPayload = normalizeText(
    response?.data?.dataset_name ?? response?.data?.name
  );
  if (fromPayload) {
    return fromPayload;
  }

  const message = normalizeText(response?.data?.message);
  if (message) {
    const match = message.match(/as ['"]([^'"]+)['"]/i);
    const fromMessage = normalizeText(match?.[1] ?? "");
    if (fromMessage) {
      return fromMessage;
    }
  }

  return normalizeText(fallbackName);
};

