/**
 * Purpose: Normalize model type values and expose shared labels/constants.
 * Used by: Chat, Training, and Model pages.
 * Created for: Keep model naming/selection logic consistent across UI.
 */
export const MODEL_TYPE_SGD = "sgdclassifier";
export const MODEL_TYPE_SVM = "svm";
export const MODEL_TYPE_MNB = "mnb";
export const MODEL_TYPE_DNN = "dnn";
export const MODEL_TYPE_BILSTM = "bilstm";

const TYPE_LABEL_MAP = {
  [MODEL_TYPE_SGD]: "SGDClassifier",
  [MODEL_TYPE_SVM]: "SVM",
  [MODEL_TYPE_MNB]: "MNB",
  [MODEL_TYPE_DNN]: "MLP",
  [MODEL_TYPE_BILSTM]: "BiLSTM",
};

const MODEL_TYPE_VALUES = new Set([
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  MODEL_TYPE_MNB,
  MODEL_TYPE_DNN,
  MODEL_TYPE_BILSTM,
]);

export const normalizeModelType = (rawType, options = {}) => {
  const defaultValue = Object.prototype.hasOwnProperty.call(options, "defaultValue")
    ? options.defaultValue
    : "";

  const normalized = String(rawType ?? "").trim().toLowerCase();
  if (MODEL_TYPE_VALUES.has(normalized)) {
    return normalized;
  }

  // Legacy compatibility: old persisted xlmr type should be treated as BiLSTM.
  if (
    normalized === "xlmr" ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("transformer") ||
    normalized.includes("bert")
  ) {
    return MODEL_TYPE_BILSTM;
  }

  return defaultValue;
};

export const normalizeModelTypeLoose = (rawType, options = {}) => {
  const defaultValue = Object.prototype.hasOwnProperty.call(options, "defaultValue")
    ? options.defaultValue
    : "";

  const normalized = String(rawType ?? "").trim().toLowerCase();
  if (!normalized) {
    return defaultValue;
  }

  if (
    normalized === MODEL_TYPE_SGD ||
    normalized === "sklearn" ||
    normalized.includes("sgd")
  ) {
    return MODEL_TYPE_SGD;
  }

  if (
    normalized === MODEL_TYPE_SVM ||
    normalized === "svc" ||
    normalized.includes("svm") ||
    normalized.includes("support_vector")
  ) {
    return MODEL_TYPE_SVM;
  }

  if (
    normalized === MODEL_TYPE_MNB ||
    normalized === "multinomialnb" ||
    normalized.includes("naive") ||
    normalized.includes("multinomial")
  ) {
    return MODEL_TYPE_MNB;
  }

  if (
    normalized === MODEL_TYPE_DNN ||
    normalized.includes("dnn") ||
    normalized.includes("mlp") ||
    normalized.includes("deep") ||
    normalized.includes("neural")
  ) {
    return MODEL_TYPE_DNN;
  }

  if (
    normalized === MODEL_TYPE_BILSTM ||
    normalized === "lstm" ||
    normalized === "bi_lstm" ||
    normalized === "bi-lstm" ||
    normalized.includes("bilstm") ||
    normalized.includes("lstm")
  ) {
    return MODEL_TYPE_BILSTM;
  }

  // Legacy compatibility: treat old XLM-R family names as BiLSTM.
  if (
    normalized === "xlmr" ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("transformer") ||
    normalized.includes("bert")
  ) {
    return MODEL_TYPE_BILSTM;
  }

  return defaultValue;
};

export const getModelTypeLabel = (rawType, options = {}) => {
  const fallback = Object.prototype.hasOwnProperty.call(options, "fallback")
    ? options.fallback
    : "N/A";
  const loose = Boolean(options.loose);
  const normalized = loose
    ? normalizeModelTypeLoose(rawType)
    : normalizeModelType(rawType);

  if (normalized && TYPE_LABEL_MAP[normalized]) {
    return TYPE_LABEL_MAP[normalized];
  }

  const asText = String(rawType ?? "").trim();
  if (asText) {
    return asText;
  }
  return fallback;
};

const LEGACY_DNN_TOKEN_PATTERN = /(^|[^a-z0-9])dnn(?=[^a-z0-9]|$)/i;
const LEGACY_DNN_TOKEN_PATTERN_GLOBAL = /(^|[^a-z0-9])dnn(?=[^a-z0-9]|$)/gi;

export const formatModelDisplayName = (rawDisplayName, rawType = "") => {
  const displayName = String(rawDisplayName ?? "").trim();
  if (!displayName) {
    return "";
  }

  const normalizedType = normalizeModelTypeLoose(rawType, {
    defaultValue: "",
  });
  const shouldRewriteLegacyDnn =
    normalizedType === MODEL_TYPE_DNN ||
    LEGACY_DNN_TOKEN_PATTERN.test(displayName);

  if (!shouldRewriteLegacyDnn) {
    return displayName;
  }

  return displayName.replace(
    LEGACY_DNN_TOKEN_PATTERN_GLOBAL,
    (_match, prefix = "") => `${prefix}mlp`,
  );
};
