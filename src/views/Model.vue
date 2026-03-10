<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="model-page">
              <button class="back-btn" @click="goBack">
                <span class="icon-svg" v-html="backIconSVG"></span>
                Back
              </button>
              <div v-if="isLoading">
                <div v-for="n in 1" :key="n" class="skeleton-card">
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line text"></div>
                  <div class="skeleton-line text short"></div>
                  <div class="skeleton-line text"></div>
                </div>
              </div>
              <div v-else>
                  <div class="model-detail-container" v-if="model">
                  <div class="page-header">
                    <div class="top-btn-container">
                      <button class="back-btn" @click="goBack">
                        <AppIcon name="back" />
                        Back
                      </button>
                      <div class="model-header-actions">
                        <button
                          class="model-action-button action icon-only-button"
                          aria-label="Use in chat"
                          data-tooltip="Chat"
                          @click="goToChatWithModel"
                        >
                          <AppIcon name="chat" />
                        </button>

                        <button
                          class="model-action-button delete icon-only-button"
                          aria-label="Delete model"
                          data-tooltip="Delete Model"
                          @click="deleteModel"
                        >
                          <AppIcon name="delete" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div class="detail-card">
                    <h3>Model Details:</h3>
                    <div class="model-detail-grid">
                      <p class="model-detail-item">
                        <strong>Model Name:</strong>
                        <span v-if="model.display_name">{{ model.display_name }}</span>
                        <span v-else>{{ getModelTypeLabel(model.model_type) }} {{ resolveModelIdentifier(model) }}</span>
                      </p>
                      <p class="model-detail-item">
                        <strong>Model Type:</strong>
                        {{ getModelTypeLabel(model.model_type) }}
                      </p>
                      <p class="model-detail-item">
                        <strong>Source Dataset:</strong>
                        {{ model.dataset_name }}
                      </p>
                      <p class="model-detail-item">
                        <strong>Oversampler:</strong>
                        {{ resolvedOversamplerLabel }}
                      </p>
                      <p class="model-detail-item">
                        <strong>Classifier:</strong>
                        {{
                          getModelTypeLabel(
                            fullTrainingConfiguration.model_type || model.model_type || "N/A"
                          )
                        }}
                      </p>
                      <p class="model-detail-item">
                        <strong>Version:</strong>
                        {{ fullTrainingConfiguration.version || model.version || "N/A" }}
                      </p>
                      <p class="model-detail-item">
                        <strong>Total Intents:</strong>
                        {{ totalIntentCount ?? "N/A" }}
                      </p>
                      <p class="model-detail-item model-detail-full">
                        <strong>Training Date:</strong>
                        {{ formatDateTime(model.updated_at) }}
                      </p>
                    </div>
                    <div class="del-btn-container">
                      <button class="model-action-button delete" aria-label="Delete model" data-tooltip="Delete Model"
                        @click="deleteModel">
                        <span class="icon-svg" v-html="trashIconSVG"></span>
                        Delete Model
                      </button>
                    </div>

                    <div v-if="hasTrainingConfiguration">
                      <p class="config-description"><strong>Training Configuration:</strong></p>
                      <div class="config-grid">
                        <div v-if="isObjectWithKeys(fullTrainingConfiguration.data_config)" class="config-card">
                          <p class="config-card-title">data_config</p>
                          <pre class="config-json">{{ formatJson(fullTrainingConfiguration.data_config) }}</pre>
                        </div>
                        <div v-if="isObjectWithKeys(fullTrainingConfiguration.model_config)" class="config-card">
                          <p class="config-card-title">model_config</p>
                          <pre class="config-json">{{ formatJson(fullTrainingConfiguration.model_config) }}</pre>
                        </div>
                        <div v-if="isObjectWithKeys(fullTrainingConfiguration.training_config)" class="config-card">
                          <p class="config-card-title">training_config</p>
                          <pre class="config-json">{{ formatJson(fullTrainingConfiguration.training_config) }}</pre>
                        </div>
                        <div v-if="isObjectWithKeys(fullTrainingConfiguration.oversampler_config)" class="config-card">
                          <p class="config-card-title">oversampler_config</p>
                          <pre class="config-json">{{ formatJson(fullTrainingConfiguration.oversampler_config) }}</pre>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    v-if="performance"
                    class="detail-card section-container"
                    :class="{ collapsed: collapsedPerformanceSections.dashboard }"
                  >
                    <div
                      class="section-header performance-section-header"
                      role="button"
                      tabindex="0"
                      @click="togglePerformanceSection('dashboard')"
                      @keydown.enter.prevent="togglePerformanceSection('dashboard')"
                      @keydown.space.prevent="togglePerformanceSection('dashboard')"
                    >
                      <h3>Performance Dashboard</h3>
                      <span class="section-toggle-icon" aria-hidden="true">
                        <i class="mdi mdi-chevron-down"></i>
                      </span>
                    </div>

                    <div class="section-content performance-section-content">
                      <IntentMetricsCharts
                        :rows="performanceRows"
                        :overview="metricsOverview"
                        :show-header="false"
                      />
                    </div>
                  </div>
                  <div
                    v-if="performance"
                    class="detail-card section-container"
                    :class="{ collapsed: collapsedPerformanceSections.matrix }"
                  >
                    <div
                      class="section-header performance-section-header"
                      role="button"
                      tabindex="0"
                      @click="togglePerformanceSection('matrix')"
                      @keydown.enter.prevent="togglePerformanceSection('matrix')"
                      @keydown.space.prevent="togglePerformanceSection('matrix')"
                    >
                      <h3>Performance Matrix</h3>
                      <span class="section-toggle-icon" aria-hidden="true">
                        <i class="mdi mdi-chevron-down"></i>
                      </span>
                    </div>

                    <div class="section-content performance-section-content">
                      <p v-if="accuracy !== null" class="performance-overall-accuracy">
                        Overall Accuracy: {{ (accuracy * 100).toFixed(2) }}%
                      </p>
                      <div class="table-responsive metrics-table-wrap">
                        <div class="table-header table-header-inline">
                          <p><strong>Performance Summary:</strong></p>
                          <span class="performance-summary-export-wrap" data-tooltip="Export">
                            <button
                              type="button"
                              class="metrics-toolbar-button menu-toggle icon-only-button performance-summary-export-btn"
                              aria-label="Export performance summary as PNG"
                              :disabled="!canExportPerformanceSummary || isExportingPerformanceSummaryPng"
                              @click="handlePerformanceSummaryExportPng"
                            >
                              <i class="mdi mdi-export-variant" aria-hidden="true"></i>
                            </button>
                          </span>
                        </div>
                        <table class="data-table metrics-table">
                          <colgroup>
                            <col class="metrics-col-label" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                          </colgroup>
                          <thead>
                            <tr>
                              <th>Avg</th>
                              <th>Precision</th>
                              <th>Recall</th>
                              <th>F1-Score</th>
                              <th>Support</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="(stats, key) in summary" :key="key">
                              <td>{{ key }}</td>
                              <td>{{ format(stats.precision) }}</td>
                              <td>{{ format(stats.recall) }}</td>
                              <td>{{ format(stats['f1-score']) }}</td>
                              <td>{{ stats.support ?? "N/A" }}</td>
                            </tr>
                          </tbody>
                        </table>
                        <div class="table-header table-header-inline">
                          <p><strong>Performance Details:</strong></p>
                          <div class="performance-table-toolbar">
                            <div class="performance-search-input">
                              <i class="mdi mdi-magnify" aria-hidden="true"></i>
                              <input
                                v-model.trim="performanceSearchQuery"
                                type="text"
                                placeholder="Search class or intent"
                                aria-label="Search performance details"
                              />
                            </div>

                            <div
                              ref="performanceSortKeyMenuRef"
                              class="file-menu-wrapper performance-filter-menu"
                              @click.stop
                            >
                              <button
                                type="button"
                                class="metrics-toolbar-button menu-toggle performance-filter-trigger"
                                @click.stop="togglePerformanceSortKeyMenu"
                              >
                                <span>{{ selectedPerformanceSortOptionLabel }}</span>
                                <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
                              </button>

                              <div v-if="isPerformanceSortKeyMenuOpen" class="file-menu performance-filter-options">
                                <button
                                  v-for="option in performanceSortOptions"
                                  :key="`perf-sort-${option.value}`"
                                  type="button"
                                  class="file-menu-item performance-filter-option"
                                  :class="{ active: option.value === performanceSortKey }"
                                  @click.stop="selectPerformanceSortKey(option.value)"
                                >
                                  <span>{{ option.label }}</span>
                                  <i
                                    class="mdi mdi-check"
                                    :class="{ visible: option.value === performanceSortKey }"
                                    aria-hidden="true"
                                  ></i>
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              class="metrics-toolbar-button"
                              @click="togglePerformanceSortDirection"
                            >
                              {{ performanceSortDirection === "asc" ? "Low to high" : "High to low" }}
                            </button>

                            <div
                              ref="performanceExportMenuRef"
                              class="file-menu-wrapper perf-export-menu"
                              @click.stop
                            >
                              <button
                                type="button"
                                class="metrics-toolbar-button metrics-toolbar-button-primary menu-toggle"
                                :disabled="!canExportPerformance"
                                @click.stop="togglePerformanceExportMenu"
                              >
                                <i class="mdi mdi-export-variant" aria-hidden="true"></i>
                                Export
                                <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
                              </button>

                              <div v-if="isPerformanceExportMenuOpen" class="file-menu">
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="selectPerformanceExportFormat('xlsx')"
                                >
                                  XLSX
                                </button>
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="selectPerformanceExportFormat('png')"
                                >
                                  PNG
                                </button>
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="selectPerformanceExportFormat('csv')"
                                >
                                  CSV
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                        <table class="data-table metrics-table metrics-detail-table">
                          <colgroup>
                            <col class="metrics-col-class" />
                            <col class="metrics-col-intent" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                            <col class="metrics-col-value" />
                          </colgroup>
                          <thead>
                            <tr>
                              <th>Class</th>
                              <th>Intent</th>
                              <th>Precision</th>
                              <th>Recall</th>
                              <th>F1-Score</th>
                              <th>Support</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="row in sortedPerformanceRows" :key="`perf-${row.classId}-${row.label}`">
                              <td>{{ row.classId }}</td>
                              <td>{{ row.label }}</td>
                              <td>{{ format(row.precision) }}</td>
                              <td>{{ format(row.recall) }}</td>
                              <td>{{ format(row.f1) }}</td>
                              <td>{{ row.support ?? "N/A" }}</td>
                            </tr>
                          </tbody>
                        </table>

                        <template v-if="hasConfusionMatrix">
                          <div class="table-header table-header-inline">
                            <p><strong>Confusion Matrix:</strong></p>
                            <div class="confusion-toolbar">
                              <label for="confusion-top-k">Top intents</label>
                              <select
                                id="confusion-top-k"
                                v-model.number="confusionTopK"
                                class="metrics-control-select metrics-control-select-small"
                              >
                                <option
                                  v-for="size in confusionTopKOptions"
                                  :key="`confusion-size-${size}`"
                                  :value="size"
                                >
                                  {{ size }}
                                </option>
                              </select>
                            </div>
                          </div>

                          <p class="confusion-help-text">
                            Rows = true intent, Columns = predicted intent.
                          </p>
                          <div class="confusion-table-wrap">
                            <table class="data-table confusion-table">
                              <thead>
                                <tr>
                                  <th class="confusion-sticky-col">Intent</th>
                                  <th
                                    v-for="column in confusionColumnHeaders"
                                    :key="`conf-col-${column.index}`"
                                  >
                                    C{{ column.classId }}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr v-for="row in confusionDisplayRows" :key="`conf-row-${row.index}`">
                                  <td class="confusion-sticky-col">
                                    <span class="confusion-class-chip">C{{ row.classId }}</span>
                                    <span class="confusion-intent-label">{{ row.label }}</span>
                                  </td>
                                  <td
                                    v-for="cell in row.cells"
                                    :key="`conf-cell-${row.index}-${cell.index}`"
                                    :style="getConfusionCellStyle(cell.value)"
                                    :title="`True: ${row.label}\nPredicted: ${cell.label}\nCount: ${cell.value}`"
                                  >
                                    {{ cell.value }}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </template>
                        <p v-else class="confusion-empty-text">
                          Confusion matrix is not available in this model metrics response.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-else>
                  <div class="no-model">
                    <button class="back-btn" @click="goBack">
                      <AppIcon name="back" />
                      Back
                    </button>
                    <h2 class="text-center error-text">
                      {{ modelLoadError || "Error Occurred! Cannot Load or Find the model. Please go back." }}
                    </h2>
                    <button class="back-btn" @click="loadModelData">
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
  </AppShell>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import IntentMetricsCharts from "../components/model/IntentMetricsCharts.vue";
import {
  deleteModelApi,
  fetchModelByIdApi,
  fetchModelMetricsApi,
  fetchTrainedModelsApi,
  fetchTrainedModelsFullApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_SGD,
  getModelTypeLabel,
  normalizeModelType,
} from "../composables/modelType";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import { useClickOutside } from "../composables/useClickOutside";

const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
const MODEL_DETAIL_SNAPSHOT_STORAGE_KEY = "fsa:model:detail-snapshots";

// Retrieve stored models from TrainingPage (mock persistence)
const model = ref();

const performance = ref();
const accuracy = ref(null);
const summary = ref();
const isLoading = ref(true);
const modelLoadError = ref("");
const collapsedPerformanceSections = ref({
  dashboard: false,
  matrix: false,
});
const performanceSearchQuery = ref("");
const performanceSortKey = ref("classId");
const performanceSortDirection = ref("asc");
const performanceSortKeyMenuRef = ref(null);
const isPerformanceSortKeyMenuOpen = ref(false);
const performanceExportMenuRef = ref(null);
const isPerformanceExportMenuOpen = ref(false);
const isExportingPerformanceSummaryPng = ref(false);
const confusionMatrixValues = ref([]);
const confusionMatrixLabels = ref([]);
const confusionTopK = ref(10);

const performanceSortOptions = [
  { value: "classId", label: "Class ID" },
  { value: "label", label: "Intent name" },
  { value: "precision", label: "Precision" },
  { value: "recall", label: "Recall" },
  { value: "f1", label: "F1-Score" },
  { value: "support", label: "Support" },
];

const confusionTopKOptions = [5, 10, 20, 30];

const normalizeModelId = (value) => {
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

const routeModelId = computed(() => normalizeModelId(route.params.id));

const resolveModelIdentifier = (value, fallback = "") =>
  normalizeModelId(value?.model_id ?? value?.id ?? fallback ?? "");

const isSameModelId = (left, right) => {
  const a = normalizeModelId(left);
  const b = normalizeModelId(right);
  if (!a || !b) {
    return false;
  }

  const aAsInt = Number.parseInt(a, 10);
  const bAsInt = Number.parseInt(b, 10);
  const isAIntegerString = String(aAsInt) === a;
  const isBIntegerString = String(bAsInt) === b;

  if (isAIntegerString && isBIntegerString) {
    return aAsInt === bAsInt;
  }

  return a === b;
};

const toFiniteNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const isPerformanceMetricObject = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  return ["precision", "recall", "f1-score", "support"].some((key) =>
    Number.isFinite(Number(value[key]))
  );
};

const RESERVED_METRIC_KEYS = new Set([
  "accuracy",
  "macro avg",
  "weighted avg",
  "micro avg",
  "samples avg",
]);

const toNormalizedSquareMatrix = (candidate) => {
  if (!Array.isArray(candidate) || candidate.length === 0) {
    return [];
  }

  const numericRows = candidate
    .filter((row) => Array.isArray(row))
    .map((row) => row.map((cell) => Math.max(0, toFiniteNumber(cell, 0))));

  if (numericRows.length === 0) {
    return [];
  }

  const size = Math.max(numericRows.length, ...numericRows.map((row) => row.length));
  return Array.from({ length: size }, (_, rowIndex) =>
    Array.from({ length: size }, (_, colIndex) => {
      const row = numericRows[rowIndex];
      return Array.isArray(row) ? toFiniteNumber(row[colIndex], 0) : 0;
    })
  );
};

const buildFallbackConfusionLabels = (size, classLabels) => {
  return Array.from({ length: size }, (_, index) => {
    const classLabel = String(classLabels[index] || "").trim();
    return classLabel || `Class ${index + 1}`;
  });
};

const extractConfusionData = (metricsSource, classLabels = []) => {
  if (!metricsSource || typeof metricsSource !== "object") {
    return { labels: [], matrix: [] };
  }

  const rootConfusionLabels = Array.isArray(metricsSource.confusion_labels)
    ? metricsSource.confusion_labels
    : Array.isArray(metricsSource.confusionLabels)
      ? metricsSource.confusionLabels
      : [];

  const candidates = [
    metricsSource.confusion_matrix,
    metricsSource.confusionMatrix,
    metricsSource.confusion,
  ];

  let matrixCandidate = null;
  let labelsCandidate = rootConfusionLabels.slice();

  for (const candidate of candidates) {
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

const applyMetricsPayload = (rawMetrics) => {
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
    return false;
  }

  const nextAccuracy = Number(metricsSource.accuracy);
  accuracy.value = Number.isFinite(nextAccuracy) ? nextAccuracy : null;

  summary.value = {
    "macro avg": metricsSource["macro avg"] || {},
    "weighted avg": metricsSource["weighted avg"] || {},
  };

  const classEntries = Object.entries(metricsSource).filter(
    ([key, value]) => !RESERVED_METRIC_KEYS.has(String(key)) && isPerformanceMetricObject(value)
  );

  performance.value = Object.fromEntries(classEntries);

  const classLabels = classEntries.map(([label]) => String(label || "").trim());
  const confusionPayload = extractConfusionData(metricsSource, classLabels);
  confusionMatrixValues.value = confusionPayload.matrix;
  confusionMatrixLabels.value = confusionPayload.labels;

  return true;
};

const isObjectWithKeys = (value) =>
  !!value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

const toObject = (value) =>
  value && typeof value === "object" && !Array.isArray(value) ? value : {};

const pickFirstObject = (...candidates) => {
  for (const candidate of candidates) {
    if (isObjectWithKeys(candidate)) {
      return { ...candidate };
    }
  }
  return {};
};

const fullTrainingConfiguration = computed(() => {
  const modelValue = model.value || {};
  const modelParameters = toObject(modelValue.parameters);

  const normalizedModelType = normalizeModelType(modelValue.model_type);

  const dataConfig = pickFirstObject(
    modelValue.data_config,
    modelParameters.data_config
  );

  const modelConfig = pickFirstObject(
    modelValue.model_config,
    modelParameters.model_config
  );

  const trainingConfig = pickFirstObject(
    modelValue.training_config,
    modelParameters.training_config
  );

  const oversamplerConfig = pickFirstObject(
    modelValue.oversampler_config,
    modelParameters.oversampler_config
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
  if (isObjectWithKeys(oversamplerConfig)) {
    payload.oversampler_config = oversamplerConfig;
  }
  if (modelValue.version) {
    payload.version = modelValue.version;
  }
  if (modelValue.description) {
    payload.description = modelValue.description;
  }

  return payload;
});

const hasTrainingConfiguration = computed(() => {
  const config = fullTrainingConfiguration.value;
  return (
    isObjectWithKeys(config.data_config) ||
    isObjectWithKeys(config.model_config) ||
    isObjectWithKeys(config.training_config) ||
    isObjectWithKeys(config.oversampler_config)
  );
});

const resolvedOversamplerLabel = computed(() => {
  const oversampler = String(
    fullTrainingConfiguration.value?.data_config?.oversampler ??
      model.value?.oversampler ??
      ""
  ).trim();
  return oversampler || "N/A";
});

const totalIntentCount = computed(() => {
  const fromModel = Number(model.value?.intent_count);
  if (Number.isFinite(fromModel) && fromModel >= 0) {
    return fromModel;
  }

  if (performance.value && typeof performance.value === "object") {
    return Object.keys(performance.value).length;
  }

  return null;
});

const performanceRows = computed(() => {
  if (!performance.value || typeof performance.value !== "object") {
    return [];
  }

  return Object.entries(performance.value).map(([label, stats], index) => {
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
});

const normalizedPerformanceSearchQuery = computed(() =>
  String(performanceSearchQuery.value || "").trim().toLowerCase()
);

const filteredPerformanceRows = computed(() => {
  const query = normalizedPerformanceSearchQuery.value;
  const rows = performanceRows.value;
  if (!query) {
    return rows;
  }

  if (/^\d+$/.test(query)) {
    return rows.filter((row) => String(row.classId).startsWith(query));
  }

  return rows.filter((row) => String(row.label || "").toLowerCase().includes(query));
});

const sortedPerformanceRows = computed(() => {
  const rows = filteredPerformanceRows.value.slice();
  const sortKey = performanceSortKey.value || "classId";
  const directionFactor = performanceSortDirection.value === "desc" ? -1 : 1;

  return rows.sort((a, b) => {
    if (sortKey === "label") {
      return String(a.label).localeCompare(String(b.label)) * directionFactor;
    }

    const left = toFiniteNumber(a[sortKey], 0);
    const right = toFiniteNumber(b[sortKey], 0);
    return (left - right) * directionFactor;
  });
});

const selectedPerformanceSortOptionLabel = computed(() => {
  const matched = performanceSortOptions.find((option) => option.value === performanceSortKey.value);
  return matched?.label || "Class ID";
});

const canExportPerformance = computed(() => performanceRows.value.length > 0);

useClickOutside(
  () => performanceSortKeyMenuRef.value,
  () => {
    isPerformanceSortKeyMenuOpen.value = false;
  },
  {
    isActive: () => isPerformanceSortKeyMenuOpen.value,
  }
);

useClickOutside(
  () => performanceExportMenuRef.value,
  () => {
    isPerformanceExportMenuOpen.value = false;
  },
  {
    isActive: () => isPerformanceExportMenuOpen.value,
  }
);

const hasConfusionMatrix = computed(
  () =>
    Array.isArray(confusionMatrixValues.value) &&
    confusionMatrixValues.value.length > 0 &&
    Array.isArray(confusionMatrixLabels.value) &&
    confusionMatrixLabels.value.length > 0
);

const resolvedConfusionTopK = computed(() => {
  const total = confusionMatrixLabels.value.length;
  if (total <= 0) {
    return 0;
  }
  const requested = Number(confusionTopK.value);
  if (!Number.isFinite(requested) || requested <= 0) {
    return Math.min(10, total);
  }
  return Math.min(requested, total);
});

const confusionMetaRows = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return confusionMatrixLabels.value.map((label, index) => {
    const normalizedLabel = String(label || "");
    const matchedRow = performanceRows.value.find((row) => row.label === normalizedLabel);
    return {
      index,
      label: normalizedLabel,
      classId: matchedRow?.classId || index + 1,
      support: matchedRow?.support ?? 0,
    };
  });
});

const selectedConfusionMeta = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return confusionMetaRows.value
    .slice()
    .sort((a, b) => {
      const supportDelta = toFiniteNumber(b.support, 0) - toFiniteNumber(a.support, 0);
      if (supportDelta !== 0) {
        return supportDelta;
      }
      return a.index - b.index;
    })
    .slice(0, resolvedConfusionTopK.value);
});

const confusionColumnHeaders = computed(() => selectedConfusionMeta.value);

const confusionDisplayRows = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return selectedConfusionMeta.value.map((rowMeta) => {
    const matrixRow = confusionMatrixValues.value[rowMeta.index] || [];
    const cells = selectedConfusionMeta.value.map((columnMeta) => ({
      index: columnMeta.index,
      label: columnMeta.label,
      value: Math.max(0, Math.round(toFiniteNumber(matrixRow[columnMeta.index], 0))),
    }));

    return {
      index: rowMeta.index,
      classId: rowMeta.classId,
      label: rowMeta.label,
      cells,
    };
  });
});

const confusionMaxCellValue = computed(() => {
  const values = confusionDisplayRows.value.flatMap((row) => row.cells.map((cell) => cell.value));
  const max = Math.max(...values, 0);
  return max > 0 ? max : 1;
});

const metricsOverview = computed(() => {
  const macroAvg = summary.value?.["macro avg"] || {};
  const weightedAvg = summary.value?.["weighted avg"] || {};

  const toNumber = (value) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  };

  const supportValues = performanceRows.value.map((row) => Number(row.support) || 0);
  const totalSupport = supportValues.reduce((acc, value) => acc + value, 0);

  return {
    accuracy: toNumber(accuracy.value),
    macroPrecision: toNumber(macroAvg.precision),
    macroRecall: toNumber(macroAvg.recall),
    macroF1: toNumber(macroAvg["f1-score"]),
    weightedPrecision: toNumber(weightedAvg.precision),
    weightedRecall: toNumber(weightedAvg.recall),
    weightedF1: toNumber(weightedAvg["f1-score"]),
    totalIntents: totalIntentCount.value,
    totalSamples: totalSupport,
    lowF1Count: performanceRows.value.filter((row) => Number(row.f1) < 0.7).length,
  };
});

let activeLoadSequence = 0;

const extractModelList = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }
  return [];
};

const findModelById = (list, modelIdentifier) =>
  list.find((item) => isSameModelId(item?.model_id ?? item?.id, modelIdentifier)) || null;

const readModelSnapshot = (modelIdentifier) => {
  const targetId = normalizeModelId(modelIdentifier);
  if (!targetId) {
    return null;
  }

  try {
    const raw = sessionStorage.getItem(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    const entry = parsed && typeof parsed === "object" ? parsed[targetId] : null;
    return entry && typeof entry === "object" ? entry : null;
  } catch {
    return null;
  }
};

const writeModelSnapshot = (modelIdentifier, payload) => {
  const targetId = normalizeModelId(modelIdentifier);
  if (!targetId || !payload || typeof payload !== "object") {
    return;
  }

  try {
    const raw = sessionStorage.getItem(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : {};
    const next = {
      ...(existing && typeof existing === "object" ? existing : {}),
      [targetId]: {
        ...payload,
        __cached_at: Date.now(),
      },
    };
    sessionStorage.setItem(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage issues and keep runtime data in memory.
  }
};

const loadModelData = async () => {
  const requestModelId = routeModelId.value;
  const sequence = ++activeLoadSequence;

  if (!requestModelId) {
    modelLoadError.value = "Invalid model ID.";
    isLoading.value = false;
    model.value = null;
    return;
  }

  modelLoadError.value = "";
  accuracy.value = null;
  summary.value = null;
  performance.value = null;
  confusionMatrixValues.value = [];
  confusionMatrixLabels.value = [];

  const snapshotModel = readModelSnapshot(requestModelId);
  if (snapshotModel) {
    model.value = snapshotModel;
    applyMetricsPayload(snapshotModel?.metrics);
    isLoading.value = false;
  } else {
    model.value = null;
    isLoading.value = true;
  }

  let resolvedModel = snapshotModel;
  let detailFetchError = null;

  const modelListCalls = [
    () =>
      fetchTrainedModelsApi({
        timeout: 12000,
        withCredentials: false,
      }),
    () =>
      fetchTrainedModelsFullApi({
        timeout: 12000,
        withCredentials: false,
      }),
  ];

  for (const request of modelListCalls) {
    if (resolvedModel) {
      break;
    }
    try {
      const response = await request();
      const matched = findModelById(extractModelList(response?.data), requestModelId);
      if (matched) {
        resolvedModel = matched;
      }
    } catch (error) {
      console.error("There was an error fetching models list!", error);
    }
  }

  if (!resolvedModel) {
    try {
      const detailResponse = await fetchModelByIdApi(requestModelId, true, {
        timeout: 12000,
        withCredentials: false,
      });
      resolvedModel = detailResponse?.data || null;
    } catch (error) {
      detailFetchError = error;
      console.error("There was an error fetching the model detail endpoint!", error);
    }
  }

  if (sequence !== activeLoadSequence) {
    return;
  }

  if (resolvedModel) {
    model.value = resolvedModel;
    writeModelSnapshot(requestModelId, resolvedModel);
  }

  isLoading.value = false;
  if (!model.value) {
    if (detailFetchError?.response?.status === 404) {
      modelLoadError.value = "Model not found.";
    } else if (detailFetchError) {
      modelLoadError.value = getApiErrorMessage(
        detailFetchError,
        "Unable to load model details. Please check backend connection and retry."
      );
    } else {
      modelLoadError.value = "Model details are not available yet.";
    }
    return;
  }

  applyMetricsPayload(model.value?.metrics);

  try {
    const response = await fetchModelMetricsApi(requestModelId, { timeout: 12000 });
    if (sequence === activeLoadSequence) {
      applyMetricsPayload(response?.data);
    }
  } catch (error) {
    console.error("There was an error fetching model metrics!", error);
  }
};

watch(
  () => routeModelId.value,
  () => {
    loadModelData();
  },
  { immediate: true }
);

function format(val) {
  return val != null ? val.toFixed(3) : "N/A";
}

function formatJson(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch (error) {
    return "Unable to render configuration.";
  }
}

function formatDateTime(value) {
  if (!value) {
    return "N/A";
  }

  const asDate = new Date(value);
  if (Number.isNaN(asDate.getTime())) {
    return String(value);
  }

  return asDate.toLocaleString();
}

function togglePerformanceSection(sectionName) {
  if (!(sectionName in collapsedPerformanceSections.value)) {
    return;
  }
  collapsedPerformanceSections.value[sectionName] =
    !collapsedPerformanceSections.value[sectionName];
}

function togglePerformanceSortKeyMenu() {
  isPerformanceSortKeyMenuOpen.value = !isPerformanceSortKeyMenuOpen.value;
  if (isPerformanceSortKeyMenuOpen.value) {
    isPerformanceExportMenuOpen.value = false;
  }
}

function selectPerformanceSortKey(value) {
  performanceSortKey.value = String(value || "classId");
  isPerformanceSortKeyMenuOpen.value = false;
}

function togglePerformanceSortDirection() {
  performanceSortDirection.value =
    performanceSortDirection.value === "asc" ? "desc" : "asc";
}

function getPerformanceExportRows() {
  return sortedPerformanceRows.value.map((row) => ({
    classId: Math.round(toFiniteNumber(row.classId, 0)),
    label: String(row.label || ""),
    precision: Number(toFiniteNumber(row.precision, 0).toFixed(3)),
    recall: Number(toFiniteNumber(row.recall, 0).toFixed(3)),
    f1: Number(toFiniteNumber(row.f1, 0).toFixed(3)),
    support: Math.round(toFiniteNumber(row.support, 0)),
  }));
}

function getPerformanceSummaryExportRows() {
  if (!summary.value || typeof summary.value !== "object") {
    return [];
  }

  return Object.entries(summary.value)
    .map(([label, stats]) => {
      const source = stats && typeof stats === "object" ? stats : {};
      const precision = Number(source.precision);
      const recall = Number(source.recall);
      const f1 = Number(source["f1-score"]);
      const support = Number(source.support);
      return {
        label: String(label || ""),
        precision: Number.isFinite(precision) ? precision : null,
        recall: Number.isFinite(recall) ? recall : null,
        f1: Number.isFinite(f1) ? f1 : null,
        support: Number.isFinite(support) ? support : null,
      };
    })
    .filter((row) => {
      return (
        row.label &&
        (row.precision !== null ||
          row.recall !== null ||
          row.f1 !== null ||
          row.support !== null)
      );
    });
}

const canExportPerformanceSummary = computed(
  () => getPerformanceSummaryExportRows().length > 0
);

function escapeCsvField(value) {
  const text = String(value ?? "");
  if (!/[",\n]/.test(text)) {
    return text;
  }
  return `"${text.replace(/"/g, "\"\"")}"`;
}

function exportPerformanceDetailsCsv() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  const header = ["Class", "Intent", "Precision", "Recall", "F1-Score", "Support"];
  const csvLines = [
    header.join(","),
    ...rows.map((row) =>
      [
        row.classId,
        row.label,
        Number(row.precision).toFixed(3),
        Number(row.recall).toFixed(3),
        Number(row.f1).toFixed(3),
        Math.round(toFiniteNumber(row.support, 0)),
      ]
        .map((field) => escapeCsvField(field))
        .join(",")
    ),
  ];

  const csvContent = csvLines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value) || "model";
  downloadBlob(blob, `${modelIdentifier}-performance-details.csv`);
}

const ZIP_LOCAL_FILE_SIGNATURE = 0x04034b50;
const ZIP_CENTRAL_FILE_SIGNATURE = 0x02014b50;
const ZIP_END_OF_CENTRAL_SIGNATURE = 0x06054b50;

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function toUint16LE(value) {
  const v = Number(value) >>> 0;
  return new Uint8Array([v & 0xff, (v >>> 8) & 0xff]);
}

function toUint32LE(value) {
  const v = Number(value) >>> 0;
  return new Uint8Array([
    v & 0xff,
    (v >>> 8) & 0xff,
    (v >>> 16) & 0xff,
    (v >>> 24) & 0xff,
  ]);
}

function concatenateBytes(parts) {
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;
  parts.forEach((part) => {
    output.set(part, offset);
    offset += part.length;
  });
  return output;
}

function computeCrc32(data) {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createStoredZipBlob(entries, mimeType) {
  const encoder = new TextEncoder();
  const localFileParts = [];
  const centralDirectoryParts = [];
  let offset = 0;

  entries.forEach((entry) => {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes =
      entry.data instanceof Uint8Array ? entry.data : encoder.encode(String(entry.data ?? ""));
    const crc32 = computeCrc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = concatenateBytes([
      toUint32LE(ZIP_LOCAL_FILE_SIGNATURE),
      toUint16LE(20),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(crc32),
      toUint32LE(size),
      toUint32LE(size),
      toUint16LE(nameBytes.length),
      toUint16LE(0),
      nameBytes,
    ]);

    localFileParts.push(localHeader, dataBytes);

    const centralHeader = concatenateBytes([
      toUint32LE(ZIP_CENTRAL_FILE_SIGNATURE),
      toUint16LE(20),
      toUint16LE(20),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(crc32),
      toUint32LE(size),
      toUint32LE(size),
      toUint16LE(nameBytes.length),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(0),
      toUint32LE(offset),
      nameBytes,
    ]);

    centralDirectoryParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralDirectoryOffset = offset;
  const centralDirectory = concatenateBytes(centralDirectoryParts);
  const centralDirectorySize = centralDirectory.length;

  const endOfCentralDirectory = concatenateBytes([
    toUint32LE(ZIP_END_OF_CENTRAL_SIGNATURE),
    toUint16LE(0),
    toUint16LE(0),
    toUint16LE(entries.length),
    toUint16LE(entries.length),
    toUint32LE(centralDirectorySize),
    toUint32LE(centralDirectoryOffset),
    toUint16LE(0),
  ]);

  const zipBytes = concatenateBytes([
    ...localFileParts,
    centralDirectory,
    endOfCentralDirectory,
  ]);

  return new Blob([zipBytes], {
    type: mimeType || "application/octet-stream",
  });
}

function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function columnIndexToName(index) {
  let n = Number(index);
  let name = "";
  while (n > 0) {
    const remainder = (n - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name || "A";
}

function buildXlsxSheetXml(headers, rows) {
  const allRows = [headers, ...rows];
  const rowXml = allRows
    .map((rowValues, rowIndex) => {
      const cellsXml = rowValues
        .map((cellValue, columnIndex) => {
          const cellRef = `${columnIndexToName(columnIndex + 1)}${rowIndex + 1}`;
          const numericValue = Number(cellValue);
          if (Number.isFinite(numericValue) && typeof cellValue !== "string") {
            return `<c r="${cellRef}"><v>${numericValue}</v></c>`;
          }
          return `<c r="${cellRef}" t="inlineStr"><is><t>${escapeXml(cellValue)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rowIndex + 1}">${cellsXml}</row>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXml}</sheetData>
</worksheet>`;
}

function buildXlsxBlob(headers, rows) {
  const sheetXml = buildXlsxSheetXml(headers, rows);

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="PerformanceDetails" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>
  <fills count="1"><fill><patternFill patternType="none"/></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>
  <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  return createStoredZipBlob(
    [
      { name: "[Content_Types].xml", data: contentTypesXml },
      { name: "_rels/.rels", data: rootRelsXml },
      { name: "xl/workbook.xml", data: workbookXml },
      { name: "xl/_rels/workbook.xml.rels", data: workbookRelsXml },
      { name: "xl/worksheets/sheet1.xml", data: sheetXml },
      { name: "xl/styles.xml", data: stylesXml },
    ],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
}

function downloadBlob(blob, fileName) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
}

function exportPerformanceDetailsXlsx() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  const headers = ["Class", "Intent", "Precision", "Recall", "F1-Score", "Support"];
  const bodyRows = rows.map((row) => [
    row.classId,
    row.label,
    row.precision,
    row.recall,
    row.f1,
    row.support,
  ]);

  const blob = buildXlsxBlob(headers, bodyRows);
  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value) || "model";
  downloadBlob(blob, `${modelIdentifier}-performance-details.xlsx`);
}

function measureTruncatedText(context, text, maxWidth) {
  const value = String(text ?? "");
  if (!value) {
    return "";
  }

  if (context.measureText(value).width <= maxWidth) {
    return value;
  }

  const ellipsis = "...";
  const ellipsisWidth = context.measureText(ellipsis).width;
  const targetWidth = Math.max(0, maxWidth - ellipsisWidth);
  let output = "";
  for (const char of value) {
    const next = output + char;
    if (context.measureText(next).width > targetWidth) {
      break;
    }
    output = next;
  }
  return `${output}${ellipsis}`;
}

async function exportPerformanceDetailsPng() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    await alertDialog("Performance details are not available to export yet.", {
      title: "Export",
      variant: "warning",
    });
    return;
  }

  const columns = [
    { key: "classId", label: "Class", width: 90, align: "center" },
    { key: "label", label: "Intent", width: 520, align: "left" },
    { key: "precision", label: "Precision", width: 130, align: "center" },
    { key: "recall", label: "Recall", width: 130, align: "center" },
    { key: "f1", label: "F1-Score", width: 130, align: "center" },
    { key: "support", label: "Support", width: 130, align: "center" },
  ];

  const paddingX = 30;
  const paddingY = 30;
  const titleHeight = 48;
  const headerHeight = 44;
  const rowHeight = 38;
  const tableWidth = columns.reduce((sum, column) => sum + column.width, 0);
  const tableHeight = headerHeight + rows.length * rowHeight;
  const width = paddingX * 2 + tableWidth;
  const height = paddingY * 2 + titleHeight + tableHeight;
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas context is unavailable.");
  }

  context.scale(scale, scale);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value) || "model";
  const exportedAt = new Date().toLocaleString();
  context.fillStyle = "#111827";
  context.font = "700 20px 'NotoSans_Regular', mef1, Arial, sans-serif";
  context.fillText("Performance Details", paddingX, paddingY + 24);
  context.font = "500 13px 'NotoSans_Regular', mef1, Arial, sans-serif";
  context.fillStyle = "#4b5563";
  context.fillText(`Model: ${modelIdentifier} • Exported: ${exportedAt}`, paddingX, paddingY + 44);

  const tableLeft = paddingX;
  const tableTop = paddingY + titleHeight;
  const textPadding = 12;

  context.fillStyle = "#f3f4f6";
  context.fillRect(tableLeft, tableTop, tableWidth, headerHeight);
  context.strokeStyle = "#d1d5db";
  context.lineWidth = 1;
  context.strokeRect(tableLeft, tableTop, tableWidth, tableHeight);

  let xCursor = tableLeft;
  columns.forEach((column, index) => {
    if (index > 0) {
      context.beginPath();
      context.moveTo(xCursor, tableTop);
      context.lineTo(xCursor, tableTop + tableHeight);
      context.stroke();
    }

    context.fillStyle = "#111827";
    context.font = "700 14px 'NotoSans_Regular', mef1, Arial, sans-serif";
    const headerTextWidth = context.measureText(column.label).width;
    const headerTextX =
      column.align === "center"
        ? xCursor + (column.width - headerTextWidth) / 2
        : xCursor + textPadding;
    context.fillText(column.label, headerTextX, tableTop + 28);

    xCursor += column.width;
  });

  rows.forEach((row, rowIndex) => {
    const y = tableTop + headerHeight + rowIndex * rowHeight;
    if (rowIndex % 2 === 1) {
      context.fillStyle = "#fafafa";
      context.fillRect(tableLeft, y, tableWidth, rowHeight);
    }
    context.beginPath();
    context.moveTo(tableLeft, y);
    context.lineTo(tableLeft + tableWidth, y);
    context.stroke();

    let cellX = tableLeft;
    columns.forEach((column) => {
      let cellValue = "";
      if (column.key === "precision" || column.key === "recall" || column.key === "f1") {
        cellValue = Number(toFiniteNumber(row[column.key], 0)).toFixed(3);
      } else if (column.key === "support" || column.key === "classId") {
        cellValue = String(Math.round(toFiniteNumber(row[column.key], 0)));
      } else {
        cellValue = String(row[column.key] ?? "");
      }

      context.fillStyle = "#1f2937";
      context.font = "500 13px 'NotoSans_Regular', mef1, Arial, sans-serif";
      if (column.align === "center") {
        const valueWidth = context.measureText(cellValue).width;
        const textX = cellX + (column.width - valueWidth) / 2;
        context.fillText(cellValue, textX, y + 25);
      } else {
        const truncated = measureTruncatedText(context, cellValue, column.width - textPadding * 2);
        context.fillText(truncated, cellX + textPadding, y + 25);
      }
      cellX += column.width;
    });
  });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png", 1));
  if (!(blob instanceof Blob)) {
    throw new Error("Unable to export image.");
  }

  downloadBlob(blob, `${modelIdentifier}-performance-details.png`);
}

async function exportPerformanceSummaryPng() {
  const rows = getPerformanceSummaryExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    await alertDialog("Performance summary is not available to export yet.", {
      title: "Export",
      variant: "warning",
    });
    return;
  }

  const columns = [
    { key: "label", label: "Avg", width: 220, align: "left" },
    { key: "precision", label: "Precision", width: 150, align: "center" },
    { key: "recall", label: "Recall", width: 150, align: "center" },
    { key: "f1", label: "F1-Score", width: 150, align: "center" },
    { key: "support", label: "Support", width: 150, align: "center" },
  ];

  const paddingX = 30;
  const paddingY = 30;
  const titleHeight = 54;
  const headerHeight = 44;
  const rowHeight = 38;
  const tableWidth = columns.reduce((sum, column) => sum + column.width, 0);
  const tableHeight = headerHeight + rows.length * rowHeight;
  const width = paddingX * 2 + tableWidth;
  const height = paddingY * 2 + titleHeight + tableHeight;
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas context is unavailable.");
  }

  context.scale(scale, scale);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);

  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value) || "model";
  const exportedAt = new Date().toLocaleString();
  context.fillStyle = "#111827";
  context.font = "700 20px 'NotoSans_Regular', mef1, Arial, sans-serif";
  context.fillText("Performance Summary", paddingX, paddingY + 24);
  context.font = "500 13px 'NotoSans_Regular', mef1, Arial, sans-serif";
  context.fillStyle = "#4b5563";
  context.fillText(`Model: ${modelIdentifier} • Exported: ${exportedAt}`, paddingX, paddingY + 44);

  const tableLeft = paddingX;
  const tableTop = paddingY + titleHeight;
  const textPadding = 12;

  context.fillStyle = "#f3f4f6";
  context.fillRect(tableLeft, tableTop, tableWidth, headerHeight);
  context.strokeStyle = "#d1d5db";
  context.lineWidth = 1;
  context.strokeRect(tableLeft, tableTop, tableWidth, tableHeight);

  let xCursor = tableLeft;
  columns.forEach((column, index) => {
    if (index > 0) {
      context.beginPath();
      context.moveTo(xCursor, tableTop);
      context.lineTo(xCursor, tableTop + tableHeight);
      context.stroke();
    }

    context.fillStyle = "#111827";
    context.font = "700 14px 'NotoSans_Regular', mef1, Arial, sans-serif";
    const headerTextWidth = context.measureText(column.label).width;
    const headerTextX =
      column.align === "center"
        ? xCursor + (column.width - headerTextWidth) / 2
        : xCursor + textPadding;
    context.fillText(column.label, headerTextX, tableTop + 28);
    xCursor += column.width;
  });

  rows.forEach((row, rowIndex) => {
    const y = tableTop + headerHeight + rowIndex * rowHeight;
    if (rowIndex % 2 === 1) {
      context.fillStyle = "#fafafa";
      context.fillRect(tableLeft, y, tableWidth, rowHeight);
    }
    context.beginPath();
    context.moveTo(tableLeft, y);
    context.lineTo(tableLeft + tableWidth, y);
    context.stroke();

    let cellX = tableLeft;
    columns.forEach((column) => {
      let cellValue = "";
      if (column.key === "label") {
        cellValue = String(row.label ?? "");
      } else if (column.key === "support") {
        cellValue = row.support === null ? "N/A" : String(Math.round(toFiniteNumber(row.support, 0)));
      } else if (column.key === "precision" || column.key === "recall" || column.key === "f1") {
        cellValue =
          row[column.key] === null
            ? "N/A"
            : Number(toFiniteNumber(row[column.key], 0)).toFixed(3);
      }

      context.fillStyle = "#1f2937";
      context.font = "500 13px 'NotoSans_Regular', mef1, Arial, sans-serif";
      if (column.align === "center") {
        const valueWidth = context.measureText(cellValue).width;
        const textX = cellX + (column.width - valueWidth) / 2;
        context.fillText(cellValue, textX, y + 25);
      } else {
        const truncated = measureTruncatedText(context, cellValue, column.width - textPadding * 2);
        context.fillText(truncated, cellX + textPadding, y + 25);
      }
      cellX += column.width;
    });
  });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png", 1));
  if (!(blob instanceof Blob)) {
    throw new Error("Unable to export image.");
  }

  downloadBlob(blob, `${modelIdentifier}-performance-summary.png`);
}

async function handlePerformanceSummaryExportPng() {
  if (isExportingPerformanceSummaryPng.value) {
    return;
  }
  isExportingPerformanceSummaryPng.value = true;
  try {
    await exportPerformanceSummaryPng();
  } catch (error) {
    console.error("Failed to export performance summary image:", error);
    await alertDialog(getApiErrorMessage(error, "Failed to export performance summary image."), {
      title: "Export",
      variant: "error",
    });
  } finally {
    isExportingPerformanceSummaryPng.value = false;
  }
}

function togglePerformanceExportMenu() {
  if (!canExportPerformance.value) {
    return;
  }
  isPerformanceSortKeyMenuOpen.value = false;
  isPerformanceExportMenuOpen.value = !isPerformanceExportMenuOpen.value;
}

async function selectPerformanceExportFormat(format) {
  isPerformanceExportMenuOpen.value = false;
  await handlePerformanceExport(format);
}

async function handlePerformanceExport(formatInput = "xlsx") {
  const format = String(formatInput || "xlsx").toLowerCase();
  if (!canExportPerformance.value) {
    return;
  }

  if (format === "csv") {
    exportPerformanceDetailsCsv();
    return;
  }

  if (format === "xlsx") {
    exportPerformanceDetailsXlsx();
    return;
  }

  if (format === "png") {
    try {
      await exportPerformanceDetailsPng();
    } catch (error) {
      console.error("Failed to export performance details image:", error);
      await alertDialog(getApiErrorMessage(error, "Failed to export performance details image."), {
        title: "Export",
        variant: "error",
      });
    }
  }
}

function getConfusionCellStyle(value) {
  const numericValue = Math.max(0, toFiniteNumber(value, 0));
  const ratio = Math.max(0, Math.min(1, numericValue / confusionMaxCellValue.value));
  const alpha = ratio === 0 ? 0.06 : 0.16 + ratio * 0.66;
  return {
    backgroundColor: `rgba(22, 101, 52, ${alpha.toFixed(3)})`,
    color: ratio > 0.56 ? "#ffffff" : "#1f2937",
    fontWeight: ratio > 0.72 ? "700" : "500",
  };
}

async function deleteModel() {
  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value);
  const modelLabel =
    model.value?.display_name ||
    model.value?.name ||
    `${getModelTypeLabel(model.value?.model_type)} ${modelIdentifier}`.trim() ||
    "this model";

  if (!modelIdentifier) {
    await alertDialog("Model identifier is missing.", {
      title: "Delete Model",
      variant: "error",
    });
    return;
  }

  const confirmed = await confirmDialog(
    `Are you sure you want to delete "${modelLabel}"?`,
    {
      title: "Delete Model",
      variant: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
    }
  );
  if (!confirmed) {
    return;
  }

  try {
    await deleteModelApi(modelIdentifier);
    try {
      await purgeChatHistoryForModel(modelIdentifier);
    } catch (cleanupError) {
      console.warn("Failed to remove related chat history after model delete.", cleanupError);
    }
    await alertDialog("Model deleted successfully.", {
      title: "Delete Model",
      variant: "success",
    });
    router.push("/training");
  } catch (error) {
    console.error("Failed to delete model:", error);
    await alertDialog(getApiErrorMessage(error, "Failed to delete model. Please try again."), {
      title: "Delete Model",
      variant: "error",
    });
  }
}

function goToChatWithModel() {
  const modelIdentifier = resolveModelIdentifier(model.value, routeModelId.value);
  if (!modelIdentifier) {
    return;
  }

  const family = normalizeModelType(model.value?.model_type ?? model.value?.classifier);
  const payload = {
    family: family || MODEL_TYPE_SGD,
    modelId: modelIdentifier,
  };

  try {
    localStorage.setItem(
      CHAT_MODEL_SELECTION_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Keep navigation working if localStorage is blocked.
  }

  const query = {
    model_id: modelIdentifier,
    new_chat: "1",
  };
  if (payload.family) {
    query.family = payload.family;
  }

  router.push({
    path: "/chat",
    query,
  });
}

function goBack() {
  router.push("/training");
}
</script>

<style scoped src="../styles/Model.css"></style>
