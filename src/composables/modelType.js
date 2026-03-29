/**
 * Purpose: Normalize model type values and expose shared labels/constants.
 * Used by: Chat, Training, and Model pages.
 * Created for: Keep model naming/selection logic consistent across UI.
 */
export const MODEL_TYPE_SGD = "sgdclassifier";
export const MODEL_TYPE_SVM = "svm";
export const MODEL_TYPE_MNB = "mnb";
export const MODEL_TYPE_XLMR = "xlmr";
export const MODEL_TYPE_DNN = "dnn";

const TYPE_LABEL_MAP = {
  [MODEL_TYPE_SGD]: "SGDClassifier",
  [MODEL_TYPE_SVM]: "SVM",
  [MODEL_TYPE_MNB]: "MNB",
  [MODEL_TYPE_XLMR]: "XLM-R",
  [MODEL_TYPE_DNN]: "DNN",
};

const MODEL_TYPE_VALUES = new Set([
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  MODEL_TYPE_MNB,
  MODEL_TYPE_XLMR,
  MODEL_TYPE_DNN,
]);

export const normalizeModelType = (rawType, options = {}) => {
  const defaultValue = Object.prototype.hasOwnProperty.call(options, "defaultValue")
    ? options.defaultValue
    : "";

  const normalized = String(rawType ?? "").trim().toLowerCase();
  return MODEL_TYPE_VALUES.has(normalized) ? normalized : defaultValue;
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
    normalized === MODEL_TYPE_XLMR ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("transformer")
  ) {
    return MODEL_TYPE_XLMR;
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
