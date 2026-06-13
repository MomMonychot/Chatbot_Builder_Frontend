/**
 * Purpose: Share dataset import preview/resolve helpers across Dataset and DataList views.
 * Used by: src/views/Dataset.vue and src/views/DataList.vue
 * Created for: Remove duplicated preview request and response parsing logic.
 */
import { buildImportRequestParams } from "./importPreviewSummary";

const normalizeText = (value) => String(value ?? "").trim();
const normalizeLowerText = (value) => normalizeText(value).toLowerCase();

const getFileNameWithoutExtension = (fileName) =>
  String(fileName || "")
    .replace(/\.[^/.]+$/, "")
    .trim();

const getFileExtension = (fileName) =>
  String(fileName || "")
    .toLowerCase()
    .split(".")
    .pop();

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

export const normalizeJsonImportFileForDatasetName = async ({
  file,
  datasetName = "",
}) => {
  if (!(file instanceof File)) {
    throw new Error("Import requires a valid file.");
  }

  const detectedFormat = normalizeLowerText(getFileExtension(file.name));
  if (detectedFormat !== "json") {
    return file;
  }

  const normalizedDatasetName =
    normalizeText(datasetName) || normalizeText(getFileNameWithoutExtension(file.name));

  if (!normalizedDatasetName) {
    return file;
  }

  const rawText = await file.text();
  let payload;
  try {
    payload = JSON.parse(rawText);
  } catch (error) {
    throw new Error("Uploaded JSON file is not valid.", { cause: error });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return file;
  }

  const nextPayload = JSON.parse(JSON.stringify(payload));
  const datasetNode =
    nextPayload.dataset && typeof nextPayload.dataset === "object"
      ? { ...nextPayload.dataset }
      : {};

  datasetNode.name = normalizedDatasetName;
  datasetNode.description = "";
  nextPayload.dataset = datasetNode;

  if (Object.prototype.hasOwnProperty.call(nextPayload, "name")) {
    nextPayload.name = normalizedDatasetName;
  }
  if (Object.prototype.hasOwnProperty.call(nextPayload, "dataset_name")) {
    nextPayload.dataset_name = normalizedDatasetName;
  }
  if (Object.prototype.hasOwnProperty.call(nextPayload, "datasetName")) {
    nextPayload.datasetName = normalizedDatasetName;
  }
  if (Object.prototype.hasOwnProperty.call(nextPayload, "description")) {
    nextPayload.description = "";
  }

  const fileType = String(file.type || "").trim() || "application/json";
  return new File([JSON.stringify(nextPayload, null, 2)], file.name, {
    type: fileType,
  });
};

export const normalizeJsonExportPayloadWithoutDatasetInfo = async (payload) => {
  let rawText;

  if (payload instanceof Blob) {
    rawText = await payload.text();
  } else if (typeof payload === "string") {
    rawText = payload;
  } else if (
    payload instanceof ArrayBuffer ||
    Object.prototype.toString.call(payload) === "[object ArrayBuffer]"
  ) {
    rawText = new TextDecoder().decode(payload);
  } else if (payload && typeof payload === "object") {
    rawText = JSON.stringify(payload);
  } else {
    return payload;
  }

  let parsedPayload;
  try {
    parsedPayload = JSON.parse(rawText);
  } catch {
    return payload;
  }

  if (!parsedPayload || typeof parsedPayload !== "object" || Array.isArray(parsedPayload)) {
    return rawText;
  }

  const normalizedPayload = JSON.parse(JSON.stringify(parsedPayload));

  if (
    normalizedPayload.dataset &&
    typeof normalizedPayload.dataset === "object" &&
    !Array.isArray(normalizedPayload.dataset)
  ) {
    if (Object.prototype.hasOwnProperty.call(normalizedPayload.dataset, "name")) {
      delete normalizedPayload.dataset.name;
    }
    if (Object.prototype.hasOwnProperty.call(normalizedPayload.dataset, "description")) {
      delete normalizedPayload.dataset.description;
    }
  }

  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "name")) {
    delete normalizedPayload.name;
  }
  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "dataset_name")) {
    delete normalizedPayload.dataset_name;
  }
  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "datasetName")) {
    delete normalizedPayload.datasetName;
  }
  if (Object.prototype.hasOwnProperty.call(normalizedPayload, "description")) {
    delete normalizedPayload.description;
  }

  return JSON.stringify(normalizedPayload, null, 2);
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

export const buildImportConflictChoiceMessage = ({
  summaryText = "",
} = {}) => {
  const lines = [];
  lines.push("Update existing: merge changes into this dataset.");
  lines.push("Create new: import as a separate dataset.");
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
