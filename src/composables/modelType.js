/**
 * Purpose: Normalize model type values and expose shared labels/constants.
 * Used by: Chat, Training, and Model pages.
 * Created for: Keep model naming/selection logic consistent across UI.
 */
export const MODEL_TYPE_SGD = "sgdclassifier";
export const MODEL_TYPE_XLMR = "xlmr";

const TYPE_LABEL_MAP = {
  [MODEL_TYPE_SGD]: "SGDClassifier",
  [MODEL_TYPE_XLMR]: "XLM-R",
};

export const normalizeModelType = (rawType, options = {}) => {
  const defaultValue = Object.prototype.hasOwnProperty.call(options, "defaultValue")
    ? options.defaultValue
    : "";

  const normalized = String(rawType ?? "").trim().toLowerCase();
  if (normalized === MODEL_TYPE_SGD) {
    return MODEL_TYPE_SGD;
  }
  if (normalized === MODEL_TYPE_XLMR) {
    return MODEL_TYPE_XLMR;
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
    normalized === MODEL_TYPE_XLMR ||
    normalized === "deep_learning" ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("deep")
  ) {
    return MODEL_TYPE_XLMR;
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
