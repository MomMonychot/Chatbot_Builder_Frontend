/**
 * Purpose: Shared helpers for trained-model identity, presets, and naming.
 * Used by: Training page and any model-list rendering logic.
 * Created for: Keep model-family and preset normalization consistent across views.
 */
import {
  MODEL_TYPE_SGD,
  MODEL_TYPE_XLMR,
  normalizeModelType as normalizeModelTypeBase,
} from "./modelType";

// Returns backend model id in one canonical shape for UI usage.
export const resolveModelId = (model) => String(model?.model_id ?? model?.id ?? "").trim();

// Base/default training config object for one model family.
export const createEmptyTrainingPreset = (modelKey = MODEL_TYPE_SGD) => ({
  model_type: modelKey,
  framework: modelKey === MODEL_TYPE_XLMR ? "pytorch" : "sklearn",
  data_config: {},
  model_config: {},
  training_config: {},
  oversampler_config: {},
  version: "1.0.0",
  description: "",
});

// Normalizes unknown backend payload shape into strict preset sections.
export const normalizeTrainingPresetPayload = (rawPreset, modelKey) => {
  const source = rawPreset && typeof rawPreset === "object" ? rawPreset : {};
  return {
    model_type: normalizeModelTypeBase(source.model_type ?? modelKey, {
      defaultValue: MODEL_TYPE_SGD,
    }),
    framework: String(source.framework || (modelKey === MODEL_TYPE_XLMR ? "pytorch" : "sklearn")),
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
    oversampler_config:
      source.oversampler_config &&
        typeof source.oversampler_config === "object" &&
        !Array.isArray(source.oversampler_config)
        ? { ...source.oversampler_config }
        : {},
    version: String(source.version || "1.0.0"),
    description: String(source.description || ""),
  };
};

// Ensures both supported model families exist in the preset collection.
export const normalizeTrainingPresetCollection = (payload) => {
  const source = payload && typeof payload === "object" ? payload : {};
  return {
    [MODEL_TYPE_SGD]: normalizeTrainingPresetPayload(source[MODEL_TYPE_SGD], MODEL_TYPE_SGD),
    [MODEL_TYPE_XLMR]: normalizeTrainingPresetPayload(source[MODEL_TYPE_XLMR], MODEL_TYPE_XLMR),
  };
};

// Attempts to classify trained model family from backend model metadata.
export const classifyTrainedModelFamily = (model) => {
  return normalizeModelTypeBase(model?.model_type ?? model?.classifier, {
    defaultValue: MODEL_TYPE_SGD,
  });
};

export const getModelUpdatedTimestamp = (model) => {
  const raw = model?.updated_at ?? model?.updatedAt ?? model?.created_at ?? model?.createdAt ?? "";
  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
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
  const prefix = normalized === MODEL_TYPE_XLMR ? "xlmr-model" : "sgd-model";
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
