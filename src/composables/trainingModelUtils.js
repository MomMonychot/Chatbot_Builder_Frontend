/**
 * Purpose: Shared helpers for trained-model identity, presets, and naming.
 * Used by: Training page and any model-list rendering logic.
 * Created for: Keep model-family and preset normalization consistent across views.
 */
import {
  MODEL_TYPE_DNN,
  MODEL_TYPE_BILSTM,
  MODEL_TYPE_MNB,
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  normalizeModelType as normalizeModelTypeBase,
  normalizeModelTypeLoose,
} from "./modelType";

const PYTORCH_MODEL_TYPES = new Set([MODEL_TYPE_BILSTM, MODEL_TYPE_DNN]);

const isPytorchModelFamily = (modelKey) =>
  PYTORCH_MODEL_TYPES.has(
    normalizeModelTypeBase(modelKey, {
      defaultValue: MODEL_TYPE_SGD,
    })
  );

// Returns backend model id in one canonical shape for UI usage.
export const resolveModelId = (model) => String(model?.model_id ?? model?.id ?? "").trim();

// Base/default training config object for one model family.
export const createEmptyTrainingPreset = (modelKey = MODEL_TYPE_SGD) => ({
  model_type: modelKey,
  framework: isPytorchModelFamily(modelKey) ? "pytorch" : "sklearn",
  data_config: {},
  model_config: {},
  training_config: {},
  imbalance_config: {},
  oversampler_config: {},
  undersampler_config: {},
  hybridsampler_config: {},
  version: "1.0.0",
  description: "",
});

// Normalizes unknown backend payload shape into strict preset sections.
export const normalizeTrainingPresetPayload = (rawPreset, modelKey) => {
  const source = rawPreset && typeof rawPreset === "object" ? rawPreset : {};
  const normalizedModelType = normalizeModelTypeBase(source.model_type ?? modelKey, {
    defaultValue: MODEL_TYPE_SGD,
  });

  return {
    model_type: normalizedModelType,
    framework: String(source.framework || (isPytorchModelFamily(normalizedModelType) ? "pytorch" : "sklearn")),
    data_config:
      source.data_config && typeof source.data_config === "object" && !Array.isArray(source.data_config)
        ? { ...source.data_config }
        : {},
    model_config:
      source.model_config && typeof source.model_config === "object" && !Array.isArray(source.model_config)
        ? { ...source.model_config }
        : {},
    training_config:
      source.training_config && typeof source.training_config === "object" && !Array.isArray(source.training_config)
        ? { ...source.training_config }
        : {},
    imbalance_config:
      source.imbalance_config &&
      typeof source.imbalance_config === "object" &&
      !Array.isArray(source.imbalance_config)
        ? { ...source.imbalance_config }
        : {},
    oversampler_config:
      source.oversampler_config &&
      typeof source.oversampler_config === "object" &&
      !Array.isArray(source.oversampler_config)
        ? { ...source.oversampler_config }
        : {},
    undersampler_config:
      source.undersampler_config &&
      typeof source.undersampler_config === "object" &&
      !Array.isArray(source.undersampler_config)
        ? { ...source.undersampler_config }
        : {},
    hybridsampler_config:
      source.hybridsampler_config &&
      typeof source.hybridsampler_config === "object" &&
      !Array.isArray(source.hybridsampler_config)
        ? { ...source.hybridsampler_config }
        : {},
    version: String(source.version || "1.0.0"),
    description: String(source.description || ""),
  };
};

// Ensures supported model families exist in the preset collection.
export const normalizeTrainingPresetCollection = (payload) => {
  const source = payload && typeof payload === "object" ? payload : {};
  return {
    [MODEL_TYPE_SGD]: normalizeTrainingPresetPayload(source[MODEL_TYPE_SGD], MODEL_TYPE_SGD),
    [MODEL_TYPE_SVM]: normalizeTrainingPresetPayload(source[MODEL_TYPE_SVM], MODEL_TYPE_SVM),
    [MODEL_TYPE_MNB]: normalizeTrainingPresetPayload(source[MODEL_TYPE_MNB], MODEL_TYPE_MNB),
    [MODEL_TYPE_BILSTM]: normalizeTrainingPresetPayload(source[MODEL_TYPE_BILSTM], MODEL_TYPE_BILSTM),
    [MODEL_TYPE_DNN]: normalizeTrainingPresetPayload(source[MODEL_TYPE_DNN], MODEL_TYPE_DNN),
  };
};

// Attempts to classify trained model family from backend model metadata.
export const classifyTrainedModelFamily = (model) => {
  return normalizeModelTypeLoose(model?.model_type ?? model?.classifier, {
    defaultValue: MODEL_TYPE_SGD,
  });
};

export const getModelUpdatedTimestamp = (model) => {
  const raw = model?.updated_at ?? model?.updatedAt ?? model?.created_at ?? model?.createdAt ?? "";
  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const MODEL_NAME_PREFIX_MAP = {
  [MODEL_TYPE_SGD]: "sgd-model",
  [MODEL_TYPE_SVM]: "svm-model",
  [MODEL_TYPE_MNB]: "mnb-model",
  [MODEL_TYPE_BILSTM]: "bilstm-model",
  [MODEL_TYPE_DNN]: "mlp-model",
};

export function createDefaultModelName(modelFamily = MODEL_TYPE_SGD) {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;

  const normalized = normalizeModelTypeBase(modelFamily, {
    defaultValue: MODEL_TYPE_SGD,
  });
  const prefix = MODEL_NAME_PREFIX_MAP[normalized] || MODEL_NAME_PREFIX_MAP[MODEL_TYPE_SGD];
  return `${prefix}-${stamp}`;
}

export function sanitizeModelName(rawName) {
  const normalized = `${rawName || ""}`
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  return normalized.slice(0, 64);
}
