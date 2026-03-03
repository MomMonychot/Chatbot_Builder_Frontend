<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">
          <span class="header-title-full">Fintech Center of the Secretariat General of FSA</span>
          <span class="header-title-short">FinTech of FSA</span>
        </p>
        <button type="button" class="mobile-login-icon-btn" aria-label="Log in">
          <i class="mdi mdi-account-circle-outline" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="fsa-layout">
      <AppSidebar />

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
                    <h1>{{ model.name }}</h1>
                    <div class="top-btn-container">
                      <button class="back-btn" @click="goBack">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          fill="#000000"
                          viewBox="0 0 1024 1024"
                          stroke-width="1.5"
                          stroke="currentColor"
                          class="icon-svg"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"
                          />
                        </svg>
                        Back
                      </button>

                      <div class="model-header-actions">
                        <button
                          class="model-action-button action icon-only-button"
                          aria-label="Use in chat"
                          data-tooltip="Chat"
                          @click="goToChatWithModel"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="icon-svg"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d="M8.625 9.75h6.75M8.625 13.5h3.75m8.625-1.5c0 4.142-4.03 7.5-9 7.5a9.89 9.89 0 01-4.255-.949l-3.87.86.95-3.676A6.942 6.942 0 013 12c0-4.142 4.03-7.5 9-7.5s9 3.358 9 7.5z"
                            />
                          </svg>
                        </button>

                        <button
                          class="model-action-button delete icon-only-button"
                          aria-label="Delete model"
                          data-tooltip="Delete Model"
                          @click="deleteModel"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="icon-svg"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                            />
                          </svg>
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
                        <span v-else>{{ getModelTypeLabel(model.model_type) }} {{ model.model_id }}</span>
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
                  <div class="detail-card" v-if="performance">
                    <div class="table-header">
                      <h3>Performance Metrics:</h3>
                      <p>Overall Accuracy: {{ (accuracy * 100).toFixed(2) }}%</p>
                    </div>

                    <div class="table-responsive" style="margin-top: 1rem">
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
                            <td>{{ format(stats["f1-score"]) }}</td>
                            <td>{{ stats.support ?? "N/A" }}</td>
                          </tr>
                        </tbody>
                      </table>
                      <div class="table-header">
                        <p><strong>Performance Details:</strong></p>
                        <p v-if="totalIntentCount !== null" class="metrics-total-text">
                          Total Intents: {{ totalIntentCount }}
                        </p>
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
                            <th>Class</th>
                            <th>Precision</th>
                            <th>Recall</th>
                            <th>F1-Score</th>
                            <th>Support</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(stats, key, index) in performance" :key="key">
                            <td>{{ index + 1 }}</td>
                            <td>{{ format(stats.precision) }}</td>
                            <td>{{ format(stats.recall) }}</td>
                            <td>{{ format(stats["f1-score"]) }}</td>
                            <td>{{ stats.support ?? "N/A" }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <div v-else>
                  <div class="no-model">
                    <button class="back-btn" @click="goBack">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="#000000"
                        viewBox="0 0 1024 1024"
                        stroke-width="1.5"
                        stroke="currentColor"
                        class="icon-svg"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"
                        />
                      </svg>
                      Back
                    </button>
                    <h2 class="text-center error-text">
                      Error Occurred! Cannot Load or Find the model. Please go back.
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import AppSidebar from "../components/AppSidebar.vue";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import { API_BASE_URL } from "../config/api";

const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();
const modelId = route.params.id;
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";

// Retrieve stored models from TrainingPage (mock persistence)
const model = ref();

const performance = ref();
const accuracy = ref();
const summary = ref();
const isLoading = ref(true);
const MODEL_TYPE_SGD = "sgdclassifier";
const MODEL_TYPE_XLMR = "xlmr";

const normalizeModelType = (rawType) => {
  const normalized = String(rawType ?? "").toLowerCase().trim();
  if (!normalized) {
    return "";
  }
  if (
    normalized === MODEL_TYPE_XLMR ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("deep") ||
    normalized.includes("transformer") ||
    normalized.includes("bert") ||
    normalized.includes("neural") ||
    normalized.includes("lstm")
  ) {
    return MODEL_TYPE_XLMR;
  }
  if (
    normalized === MODEL_TYPE_SGD ||
    normalized.includes("sgd") ||
    normalized.includes("sklearn")
  ) {
    return MODEL_TYPE_SGD;
  }
  return "";
};

const getModelTypeLabel = (rawType) => {
  const normalized = normalizeModelType(rawType);
  if (normalized === MODEL_TYPE_XLMR) {
    return "XLM-R";
  }
  if (normalized === MODEL_TYPE_SGD) {
    return "SGDClassifier";
  }
  return String(rawType || "N/A");
};

const normalizeHistoryEntry = (entry = {}) => ({
  timestamp: entry.timestamp || entry.updated_at || null,
  model_type: entry.model_type || entry.model_family || entry.classifier || "N/A",
  model_family: entry.model_family || entry.model_type || "N/A",
  classifier: entry.classifier || entry.model_type || "N/A",
  oversampler: entry.oversampler || "N/A",
  version: entry.version || "N/A",
  dataset_name: entry.dataset_name || "N/A",
  description: entry.description || "",
  parameters:
    entry.parameters && typeof entry.parameters === "object"
      ? entry.parameters
      : null,
});

const latestConfiguration = computed(() => {
  if (!model.value) {
    return null;
  }

  return normalizeHistoryEntry({
    timestamp: model.value.updated_at,
    model_type: model.value.model_type,
    model_family: model.value.model_type,
    classifier: model.value.classifier || model.value.model_type,
    oversampler: model.value.oversampler,
    version: model.value.version,
    dataset_name: model.value.dataset_name,
    description: model.value.description,
    parameters: model.value.parameters,
  });
});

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
  const latest = latestConfiguration.value || {};
  const modelValue = model.value || {};
  const latestParameters = toObject(latest.parameters);
  const modelParameters = toObject(modelValue.parameters);

  const normalizedModelType = normalizeModelType(
    latest.model_type ??
      latest.model_family ??
      latest.classifier ??
      modelValue.model_type
  );

  const dataConfig = pickFirstObject(
    latest.data_config,
    latestParameters.data_config,
    modelValue.data_config,
    modelParameters.data_config
  );

  const modelConfig = pickFirstObject(
    latest.model_config,
    latestParameters.model_config,
    modelValue.model_config,
    modelParameters.model_config,
    latestParameters.classifier,
    modelParameters.classifier
  );

  const trainingConfig = pickFirstObject(
    latest.training_config,
    latestParameters.training_config,
    modelValue.training_config,
    modelParameters.training_config
  );

  const oversamplerConfig = pickFirstObject(
    latest.oversampler_config,
    latestParameters.oversampler_config,
    modelValue.oversampler_config,
    modelParameters.oversampler
  );

  const payload = {};

  if (latest.dataset_name || modelValue.dataset_name) {
    payload.dataset_name = latest.dataset_name || modelValue.dataset_name;
  }
  if (modelValue.display_name || modelValue.name) {
    payload.display_name = modelValue.display_name || modelValue.name;
  }
  if (normalizedModelType) {
    payload.model_type = normalizedModelType;
  }

  const framework = String(latest.framework || modelValue.framework || "").trim();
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
  if (latest.version || modelValue.version) {
    payload.version = latest.version || modelValue.version;
  }
  if (latest.description || modelValue.description) {
    payload.description = latest.description || modelValue.description;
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
      latestConfiguration.value?.oversampler ??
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

onMounted(() => {
  //get model data from backend
  axios
    .get(
      `${API_BASE_URL}/models/${modelId}/?fetch_full=false`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
        withCredentials: true,
      }
    )
    .then((response) => {
      // Handle the response data
      model.value = response.data;
      isLoading.value = false;
    })
    .catch((error) => {
      console.error("There was an error fetching the model data!", error);
      if (error.response && error.response.status === 404) {
        model.value = ""; // Model not found
        isLoading.value = false;
      }
    });

  //get model metrics from backend
  axios
    .get(
      `${API_BASE_URL}/models/${modelId}/metrics`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
        withCredentials: true,
      }
    )
    .then((response) => {
      // Handle the response data
      accuracy.value = response.data.accuracy;
      summary.value = {
        "macro avg": response.data["macro avg"],
        "weighted avg": response.data["weighted avg"],
      };

      const data = { ...response.data };
      delete data.accuracy; // remove accuracy field once
      delete data["macro avg"]; // remove macro avg field once
      delete data["weighted avg"]; // remove weighted avg field once

      performance.value = data;
    })
    .catch((error) => {
      console.error("There was an error fetching the model data!", error);
    });
});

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

async function deleteModel() {
  const modelLabel =
    model.value?.display_name ||
    model.value?.name ||
    `${getModelTypeLabel(model.value?.model_type)} ${model.value?.model_id || ""}`.trim() ||
    "this model";
  const modelIdentifier = model.value?.model_id || modelId;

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
    await axios.delete(
      `${API_BASE_URL}/models/${modelIdentifier}/`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
        },
        withCredentials: true,
      }
    );
    try {
      await purgeChatHistoryForModel(API_BASE_URL, modelIdentifier);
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
    await alertDialog("Failed to delete model. Please try again.", {
      title: "Delete Model",
      variant: "error",
    });
  }
}

function goToChatWithModel() {
  const modelIdentifier = String(model.value?.model_id ?? modelId ?? "").trim();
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

<style scoped>
.fsa-shell {
  --bg-green: #5db973;
  --bg-green-dark: #52b16a;
  --panel: #ffffff;
  --white: #f6fff9;
  height: 100vh;
  background: linear-gradient(150deg, var(--bg-green), var(--bg-green-dark));
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shell-page-header {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  gap: 0;
  margin-bottom: 10px;
}

.header-brand {
  display: flex;
  width: 70px;
  align-items: center;
  justify-content: flex-start;
  padding: 0 10px 0;
}

.sidebar-logo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-left: 0;
  min-width: 0;
  position: relative;
  z-index: 20;
}

.mobile-login-icon-btn {
  display: none;
  width: 38px;
  height: 38px;
  border: 1px solid #ffffff;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
}

.mobile-login-icon-btn .mdi {
  font-size: 1.2rem;
  line-height: 1;
}

.header-title {
  margin: 0;
  color: #f1c259;
  font-size: clamp(1rem, 2vw, 1.35rem);
  font-weight: 700;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.header-title-short {
  display: none;
}

.fsa-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
}

.left-nav {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0 10px 12px;
}

.sidebar-top {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.nav-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-top: 0;
  padding: 0;
}

.nav-item {
  width: 100%;
  min-height: 72px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 7px 4px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.nav-item.active {
  background: #ffffff;
  color: #d2a64f;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.nav-icon :deep(svg) {
  width: 24px;
  height: 24px;
  display: block;
}

.nav-label {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
}

.login-btn {
  width: 100%;
  border: 1px solid #fff;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 8px 0;
  cursor: pointer;
}

.feature-stage {
  background: var(--panel);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: 0 10px 26px rgba(17, 48, 30, 0.12);
  min-height: 0;
  overflow: hidden;
}

.main-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 0;
  background: transparent;
  box-sizing: border-box;
  overflow: hidden;
}

.content-wrapper {
  background: transparent;
  box-shadow: none;
  border-radius: 0;
  padding: 0;
  padding-right: 10px;
  width: calc(100% + 10px);
  margin-right: -10px;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  box-sizing: border-box;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: #9ca3af #e5e7eb;
}

.content-wrapper::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.content-wrapper::-webkit-scrollbar-track {
  background: #e5e7eb;
  border-radius: 999px;
}

.content-wrapper::-webkit-scrollbar-thumb {
  background: #9ca3af;
  border-radius: 999px;
  border: 2px solid #e5e7eb;
}

.content-wrapper::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}

.model-page {
  min-height: 100%;
}

.detail-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  margin-top: 1.5rem;
}
.detail-card h3 {
  font-size: 1.1rem;
  color: #166534;
}
.detail-card p {
  margin: 0.5rem 0;
  font-size: 1rem;
  color: #374151;
}
.detail-card code {
  background-color: #e5e7eb;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.9rem;
}

.model-detail-grid {
  margin-top: 0.9rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem 2rem;
}

.model-detail-item {
  margin: 0 !important;
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  line-height: 1.45;
}

.model-detail-item strong {
  min-width: 125px;
  color: #1f2937;
}

.model-detail-full {
  grid-column: 1 / -1;
}

.config-description {
  margin: 0.65rem 0 0;
  font-size: 0.88rem;
  color: #4b5563;
}

.config-grid {
  margin-top: 0.65rem;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.config-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  background: #ffffff;
  overflow: hidden;
}

.config-card-title {
  margin: 0;
  padding: 0.5rem 0.7rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  color: #1f2937;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.config-json {
  margin: 0.65rem 0 0;
  padding: 0.75rem;
  border-radius: 0.375rem;
  background: #f3f4f6;
  color: #111827;
  font-size: 0.78rem;
  line-height: 1.45;
  overflow: auto;
}

.config-card .config-json {
  margin: 0;
  border-radius: 0;
  background: #ffffff;
}

/* Page Header & General Button Styles */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb; /* A light grey underline */
  padding-bottom: 1rem;
}

/* Button styles used within the header and elsewhere */

.form-input,
.form-select {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  box-sizing: border-box;
  background-color: #ffffff;
  color: #1f2937;
}
.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #166534; /* Green focus ring */
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
} /* Data Table Styles */
.table-responsive {
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #9ca3af #e5e7eb;
}

.table-responsive::-webkit-scrollbar {
  height: 10px;
}

.table-responsive::-webkit-scrollbar-track {
  background: #e5e7eb;
  border-radius: 999px;
}

.table-responsive::-webkit-scrollbar-thumb {
  background: #9ca3af;
  border-radius: 999px;
  border: 2px solid #e5e7eb;
}

.table-responsive::-webkit-scrollbar-thumb:hover {
  background: #6b7280;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
  margin-bottom: 2rem;
}
.data-table thead {
  background-color: #f3f4f6; /* Light grey table header */
}
.data-table th,
.data-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}
.data-table th {
  font-weight: 600;
  color: #374151;
}
.data-table tbody tr:hover {
  background-color: #f9fafb; /* Subtle hover effect for rows */
} /* Pagination Styles */

.metrics-table th:nth-child(n + 2),
.metrics-table td:nth-child(n + 2) {
  text-align: center;
}

.metrics-table {
  table-layout: fixed;
}

.metrics-table col.metrics-col-label {
  width: 170px;
}

.metrics-table th:first-child,
.metrics-table td:first-child {
  text-align: left;
}

.pagination-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #4b5563;
}
.pagination-buttons {
  display: flex;
  gap: 0.25rem;
}
.pagination-buttons button {
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.pagination-buttons button:hover:not(:disabled):not(.active) {
  background-color: #f3f4f6;
}
.pagination-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.pagination-buttons button.active {
  background-color: #166534; /* Green for the active page */
  border-color: #166534;
  color: white;
  font-weight: 600;
}

.table-header {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.75rem;
  margin-bottom: 1rem;
}

.metrics-total-text {
  margin: 0.35rem 0 0;
  font-size: 0.88rem;
  color: #4b5563;
}

.model-info {
  display: flex;
  justify-content: space-between;
}
.top-btn-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 0.75rem;
}

.model-header-actions {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.icon-only-button {
  width: 38px;
  min-width: 38px;
  min-height: 38px;
  padding: 0;
  justify-content: center !important;
  position: relative;
}

.icon-only-button[data-tooltip]:hover::after,
.icon-only-button[data-tooltip]:focus-visible::after {
  content: attr(data-tooltip);
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: calc(100% + 8px);
  background: #111827;
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  padding: 6px 8px;
  border-radius: 6px;
  pointer-events: none;
  z-index: 80;
}

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .header-brand {
    width: auto;
    justify-content: center;
    padding: 0 6px 0 0;
  }

  .top-controls {
    min-width: 0;
    overflow: hidden;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    align-content: start;
  }

  .left-nav {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    padding: 8px;
    gap: 10px;
  }

  .sidebar-top {
    width: auto;
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
  }

  .sidebar-logo {
    width: 52px;
    height: 52px;
  }

  .nav-list {
    flex-direction: row;
    align-items: center;
  }

  .nav-item {
    width: 80px;
    min-height: 58px;
  }

  .header-title {
    max-width: 100%;
    font-size: clamp(0.92rem, 2.8vw, 1.12rem);
  }

  .model-detail-grid {
    grid-template-columns: 1fr;
    gap: 0.7rem;
  }

  .model-detail-item strong {
    min-width: 118px;
  }

  .config-grid {
    grid-template-columns: 1fr;
  }

}

@media (max-width: 980px) and (min-width: 769px) {
  .mobile-login-icon-btn {
    display: inline-flex;
    width: auto;
    min-width: 94px;
    height: 38px;
    padding: 0 16px;
    border-radius: 10px;
  }

  .mobile-login-icon-btn .mdi {
    display: none;
  }

  .mobile-login-icon-btn::after {
    content: "Log In";
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1;
    color: #ffffff;
  }
}

@media (max-width: 768px) {
  .top-controls {
    justify-content: space-between;
    gap: 8px;
  }

  .mobile-login-icon-btn {
    display: inline-flex;
    width: 38px;
    min-width: 38px;
    height: 38px;
    padding: 0;
    border-radius: 999px;
  }

  .mobile-login-icon-btn::after {
    content: none;
  }

  .mobile-login-icon-btn .mdi {
    display: inline-flex;
    font-size: 1.2rem;
    line-height: 1;
  }

  .header-title-full {
    display: none;
  }

  .header-title-short {
    display: inline;
  }
}
</style>
