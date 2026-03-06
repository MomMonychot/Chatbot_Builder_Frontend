<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="model-page">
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
                        <div class="table-header">
                          <p><strong>Performance Summary:</strong></p>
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
                        <div class="table-header">
                          <p><strong>Performance Details:</strong></p>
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
                            <tr v-for="(stats, key, index) in performance" :key="key">
                              <td>{{ index + 1 }}</td>
                              <td>{{ key }}</td>
                              <td>{{ format(stats.precision) }}</td>
                              <td>{{ format(stats.recall) }}</td>
                              <td>{{ format(stats['f1-score']) }}</td>
                              <td>{{ stats.support ?? "N/A" }}</td>
                            </tr>
                          </tbody>
                        </table>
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
  MODEL_TYPE_XLMR,
  getModelTypeLabel,
  normalizeModelType,
} from "../composables/modelType";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";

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

  const data = { ...metricsSource };
  delete data.accuracy;
  delete data["macro avg"];
  delete data["weighted avg"];
  performance.value = data;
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
    const toNumber = (value) => {
      const num = Number(value);
      return Number.isFinite(num) ? num : 0;
    };

    return {
      classId: index + 1,
      label: String(label),
      precision: toNumber(parsed.precision),
      recall: toNumber(parsed.recall),
      f1: toNumber(parsed["f1-score"]),
      support: toNumber(parsed.support),
    };
  });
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
