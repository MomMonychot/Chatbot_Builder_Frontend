/**
 * Purpose: Normalize model detail/metrics payloads into UI-ready structures.
 * Used by: `src/views/Model.vue`.
 * Created for: Keep heavy metrics parsing and transformation outside the view component.
 */
import { normalizeModelType } from "./modelType";

export const normalizeModelId = (value) => {
  const normalized = String(value ?? "").trim();
  if (!normalized) {
    return "";
  }
  const lower = normalized.toLowerCase();
  if (lower === "undefined" || lower === "null") {
    return "";
  }
  return normalized;
};

export const resolveModelIdentifier = (value, fallback = "") =>
  normalizeModelId(value?.model_id ?? value?.id ?? fallback ?? "");

export const isSameModelId = (left, right) => {
  const a = normalizeModelId(left);
  const b = normalizeModelId(right);
  if (!a || !b) {
    return false;
  }
  return a === b;
};

export const toFiniteNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const isPerformanceMetricObject = (value) => {
  return (
    value &&
    typeof value === "object" &&
    Number.isFinite(Number(value.precision)) &&
    Number.isFinite(Number(value.recall)) &&
    Number.isFinite(Number(value["f1-score"]))
  );
};

const RESERVED_METRIC_KEYS = new Set([
  "accuracy",
  "macro avg",
  "weighted avg",
  "confusion_matrix",
  "confusion",
  "matrix",
  "classification_report",
]);

// Converts backend confusion matrix candidate into a strict square numeric matrix.
const toNormalizedSquareMatrix = (candidate) => {
  if (!Array.isArray(candidate) || candidate.length === 0) {
    return [];
  }

  const rowCount = candidate.length;
  const normalized = candidate.map((row) =>
    Array.isArray(row)
      ? row.map((cell) => Math.max(0, Math.round(toFiniteNumber(cell, 0))))
      : []
  );

  if (!normalized.every((row) => row.length === rowCount)) {
    return [];
  }

  return normalized;
};

const buildFallbackConfusionLabels = (size, classLabels) => {
  return Array.from({ length: size }, (_, index) => {
    const label = String(classLabels[index] || "").trim();
    return label || `Class ${index + 1}`;
  });
};

const extractConfusionData = (metricsSource, classLabels = []) => {
  if (!metricsSource || typeof metricsSource !== "object") {
    return { labels: [], matrix: [] };
  }

  let matrixCandidate = null;
  let labelsCandidate = [];

  const directCandidates = [
    metricsSource.confusion_matrix,
    metricsSource.confusion,
    metricsSource.matrix,
    metricsSource.classification_report?.confusion_matrix,
    metricsSource.classification_report?.confusion,
    metricsSource.classification_report?.matrix,
  ];

  for (const candidate of directCandidates) {
    if (!candidate) {
      continue;
    }

    if (Array.isArray(candidate)) {
      matrixCandidate = candidate;
      break;
    }

    if (typeof candidate === "object") {
      const nestedMatrix = Array.isArray(candidate.matrix)
        ? candidate.matrix
        : Array.isArray(candidate.values)
          ? candidate.values
          : Array.isArray(candidate.data)
            ? candidate.data
            : null;

      if (nestedMatrix) {
        matrixCandidate = nestedMatrix;
      }

      if (labelsCandidate.length === 0) {
        labelsCandidate = Array.isArray(candidate.labels)
          ? candidate.labels
          : Array.isArray(candidate.class_labels)
            ? candidate.class_labels
            : Array.isArray(candidate.classes)
              ? candidate.classes
              : [];
      }

      if (matrixCandidate) {
        break;
      }
    }
  }

  const matrix = toNormalizedSquareMatrix(matrixCandidate);
  if (matrix.length === 0) {
    return { labels: [], matrix: [] };
  }

  const labels =
    Array.isArray(labelsCandidate) && labelsCandidate.length > 0
      ? labelsCandidate.map((label) => String(label || "").trim())
      : buildFallbackConfusionLabels(matrix.length, classLabels);

  const normalizedLabels = Array.from({ length: matrix.length }, (_, index) => {
    const label = String(labels[index] || "").trim();
    if (label) {
      return label;
    }
    return String(classLabels[index] || "").trim() || `Class ${index + 1}`;
  });

  return {
    labels: normalizedLabels,
    matrix,
  };
};

export const parseMetricsPayload = (rawMetrics) => {
  const metricsSource =
    rawMetrics && typeof rawMetrics === "object"
      ? rawMetrics
      : (() => {
        try {
          return typeof rawMetrics === "string" ? JSON.parse(rawMetrics) : null;
        } catch {
          return null;
        }
      })();

  if (!metricsSource || typeof metricsSource !== "object") {
    return null;
  }

  const nextAccuracy = Number(metricsSource.accuracy);
  const summary = {
    "macro avg": metricsSource["macro avg"] || {},
    "weighted avg": metricsSource["weighted avg"] || {},
  };

  const classEntries = Object.entries(metricsSource).filter(
    ([key, value]) => !RESERVED_METRIC_KEYS.has(String(key)) && isPerformanceMetricObject(value)
  );

  const performance = Object.fromEntries(classEntries);
  const classLabels = classEntries.map(([label]) => String(label || "").trim());
  const confusionPayload = extractConfusionData(metricsSource, classLabels);

  return {
    accuracy: Number.isFinite(nextAccuracy) ? nextAccuracy : null,
    summary,
    performance,
    confusionMatrixValues: confusionPayload.matrix,
    confusionMatrixLabels: confusionPayload.labels,
  };
};

const isObjectWithKeys = (value) =>
  !!value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

const parseObjectLike = (value) => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value;
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      // Ignore invalid JSON string and return empty object.
    }
  }
  return {};
};

const toObject = (value) => parseObjectLike(value);

const pickFirstObject = (...candidates) => {
  for (const candidate of candidates) {
    const parsed = parseObjectLike(candidate);
    if (isObjectWithKeys(parsed)) {
      return { ...parsed };
    }
  }
  return {};
};

export const buildTrainingConfiguration = (rawModelValue) => {
  const modelValue = rawModelValue || {};
  const modelParameters = toObject(modelValue.parameters);
  const rootConfig = pickFirstObject(
    modelValue.config_snapshot,
    modelValue.configSnapshot,
    modelValue.training_configuration,
    modelValue.trainingConfiguration,
    modelValue.config,
    modelParameters.training_configuration,
    modelParameters.trainingConfiguration,
    modelParameters.config
  );

  const normalizedModelType = normalizeModelType(modelValue.model_type);

  const dataConfig = pickFirstObject(
    modelValue.data_config,
    modelValue.dataConfig,
    modelParameters.data_config,
    modelParameters.dataConfig,
    rootConfig.data_config,
    rootConfig.dataConfig
  );

  const modelConfig = pickFirstObject(
    modelValue.model_config,
    modelValue.modelConfig,
    modelParameters.model_config,
    modelParameters.modelConfig,
    rootConfig.model_config,
    rootConfig.modelConfig
  );

  const trainingConfig = pickFirstObject(
    modelValue.training_config,
    modelValue.trainingConfig,
    modelParameters.training_config,
    modelParameters.trainingConfig,
    rootConfig.training_config,
    rootConfig.trainingConfig
  );

  const imbalanceConfig = pickFirstObject(
    modelValue.imbalance_config,
    modelValue.imbalanceConfig,
    modelParameters.imbalance_config,
    modelParameters.imbalanceConfig,
    rootConfig.imbalance_config,
    rootConfig.imbalanceConfig
  );

  const oversamplerConfig = pickFirstObject(
    modelValue.oversampler_config,
    modelValue.oversamplerConfig,
    modelParameters.oversampler_config,
    modelParameters.oversamplerConfig,
    rootConfig.oversampler_config,
    rootConfig.oversamplerConfig
  );

  const undersamplerConfig = pickFirstObject(
    modelValue.undersampler_config,
    modelValue.undersamplerConfig,
    modelParameters.undersampler_config,
    modelParameters.undersamplerConfig,
    rootConfig.undersampler_config,
    rootConfig.undersamplerConfig
  );

  const hybridsamplerConfig = pickFirstObject(
    modelValue.hybridsampler_config,
    modelValue.hybridsamplerConfig,
    modelParameters.hybridsampler_config,
    modelParameters.hybridsamplerConfig,
    rootConfig.hybridsampler_config,
    rootConfig.hybridsamplerConfig
  );

  const execution = pickFirstObject(
    modelValue.execution,
    modelValue.executionConfig,
    modelParameters.execution,
    modelParameters.executionConfig,
    rootConfig.execution,
    rootConfig.executionConfig
  );

  const payload = {};

  if (modelValue.dataset_name) {
    payload.dataset_name = modelValue.dataset_name;
  }
  if (modelValue.display_name || modelValue.name) {
    payload.display_name = modelValue.display_name || modelValue.name;
  }
  if (normalizedModelType) {
    payload.model_type = normalizedModelType;
  }

  const framework = String(modelValue.framework || modelParameters.framework || "").trim();
  if (framework) {
    payload.framework = framework;
  }

  if (isObjectWithKeys(dataConfig)) {
    payload.data_config = dataConfig;
  }
  if (isObjectWithKeys(modelConfig)) {
    payload.model_config = modelConfig;
  }
  if (isObjectWithKeys(trainingConfig)) {
    payload.training_config = trainingConfig;
  }
  if (isObjectWithKeys(imbalanceConfig)) {
    payload.imbalance_config = imbalanceConfig;
  }
  if (isObjectWithKeys(oversamplerConfig)) {
    payload.oversampler_config = oversamplerConfig;
  }
  if (isObjectWithKeys(undersamplerConfig)) {
    payload.undersampler_config = undersamplerConfig;
  }
  if (isObjectWithKeys(hybridsamplerConfig)) {
    payload.hybridsampler_config = hybridsamplerConfig;
  }
  if (isObjectWithKeys(execution)) {
    payload.execution = execution;
  }
  if (modelValue.version) {
    payload.version = modelValue.version;
  }
  if (modelValue.description) {
    payload.description = modelValue.description;
  }

  return payload;
};

export const hasTrainingConfigurationSections = (config) => {
  const source = config && typeof config === "object" ? config : {};
  return (
    isObjectWithKeys(source.data_config) ||
    isObjectWithKeys(source.model_config) ||
    isObjectWithKeys(source.training_config) ||
    isObjectWithKeys(source.imbalance_config) ||
    isObjectWithKeys(source.oversampler_config) ||
    isObjectWithKeys(source.undersampler_config) ||
    isObjectWithKeys(source.hybridsampler_config) ||
    isObjectWithKeys(source.execution)
  );
};

export const resolveOversamplerLabel = (fullConfig, modelValue) => {
  const oversampler = String(
    fullConfig?.data_config?.oversampler ??
    modelValue?.oversampler ??
    ""
  ).trim();
  return oversampler || "N/A";
};

export const resolveTotalIntentCount = (modelValue, performanceValue) => {
  const fromModel = Number(modelValue?.intent_count);
  if (Number.isFinite(fromModel) && fromModel >= 0) {
    return fromModel;
  }

  if (performanceValue && typeof performanceValue === "object") {
    return Object.keys(performanceValue).length;
  }

  return null;
};

export const buildPerformanceRows = (performanceValue) => {
  if (!performanceValue || typeof performanceValue !== "object") {
    return [];
  }

  return Object.entries(performanceValue).map(([label, stats], index) => {
    const parsed = stats && typeof stats === "object" ? stats : {};

    return {
      classId: index + 1,
      label: String(label),
      precision: toFiniteNumber(parsed.precision, 0),
      recall: toFiniteNumber(parsed.recall, 0),
      f1: toFiniteNumber(parsed["f1-score"], 0),
      support: toFiniteNumber(parsed.support, 0),
    };
  });
};

export const normalizePerformanceSearchQuery = (query) =>
  String(query || "").trim().toLowerCase();

export const filterPerformanceRows = (rows, query) => {
  const normalizedQuery = normalizePerformanceSearchQuery(query);
  if (!normalizedQuery) {
    return rows;
  }

  if (/^\d+$/.test(normalizedQuery)) {
    return rows.filter((row) => String(row.classId).startsWith(normalizedQuery));
  }

  return rows.filter((row) =>
    String(row.label || "").toLowerCase().includes(normalizedQuery)
  );
};

export const sortPerformanceRows = (rows, sortKey = "classId", direction = "asc") => {
  const directionFactor = direction === "desc" ? -1 : 1;
  return rows.slice().sort((a, b) => {
    if (sortKey === "label") {
      return String(a.label).localeCompare(String(b.label)) * directionFactor;
    }

    const left = toFiniteNumber(a[sortKey], 0);
    const right = toFiniteNumber(b[sortKey], 0);
    return (left - right) * directionFactor;
  });
};

export const buildMetricsOverview = ({
  summary,
  accuracy,
  performanceRows,
  totalIntentCount,
}) => {
  const macroAvg = summary?.["macro avg"] || {};
  const weightedAvg = summary?.["weighted avg"] || {};

  const toNumber = (value) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  };

  const supportValues = performanceRows.map((row) => Number(row.support) || 0);
  const totalSupport = supportValues.reduce((acc, value) => acc + value, 0);

  return {
    accuracy: toNumber(accuracy),
    macroPrecision: toNumber(macroAvg.precision),
    macroRecall: toNumber(macroAvg.recall),
    macroF1: toNumber(macroAvg["f1-score"]),
    weightedPrecision: toNumber(weightedAvg.precision),
    weightedRecall: toNumber(weightedAvg.recall),
    weightedF1: toNumber(weightedAvg["f1-score"]),
    totalIntents: totalIntentCount,
    totalSamples: totalSupport,
    lowF1Count: performanceRows.filter((row) => Number(row.f1) < 0.7).length,
  };
};

export const extractModelList = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }
  return [];
};

export const findModelById = (list, modelIdentifier) =>
  list.find((item) => isSameModelId(item?.model_id ?? item?.id, modelIdentifier)) || null;
