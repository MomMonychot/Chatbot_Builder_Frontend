<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="training-page">
              <div class="page-header training-header">
                <h1>Training Models</h1>
                <div class="header-search">
                  <HeaderSearchField
                    v-model="trainedModelSearchQuery"
                    aria-label="Search training models"
                    placeholder="Search trained models"
                  />
                </div>
                <div class="header-action-slot">
                  <div
                    ref="trainedModelFilterDropdownRef"
                    class="model-type-filter"
                  >
                    <button
                      type="button"
                      class="filter-trigger"
                      :class="{ open: isTrainedModelFilterMenuOpen }"
                      aria-haspopup="listbox"
                      :aria-expanded="isTrainedModelFilterMenuOpen"
                      @click="toggleTrainedModelFilterMenu"
                    >
                      <span class="filter-trigger-text">
                        {{ selectedTrainedModelFilterLabel }}
                      </span>
                      <i class="mdi mdi-chevron-down" aria-hidden="true" />
                    </button>

                    <div
                      v-if="isTrainedModelFilterMenuOpen"
                      class="filter-menu"
                      role="listbox"
                    >
                      <button
                        v-for="option in trainedModelFilterOptions"
                        :key="option.value"
                        type="button"
                        class="filter-option"
                        @click.stop="selectTrainedModelFilter(option.value)"
                      >
                        <span class="filter-option-label">{{ option.label }}</span>
                        <i
                          class="mdi mdi-check filter-option-check"
                          :class="{ visible: option.value === trainedModelTypeFilter }"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                  <button
                    v-if="currentSession"
                    class="secondary-action-button"
                    @click="showTrainingProgressPopup"
                  >
                    View Progress
                  </button>
                  <button
                    v-else
                    class="primary-action-button"
                    @click="openTrainingModal"
                  >
                    Start New Training
                  </button>
                </div>
              </div>

              <section class="trained-models-inline-section" aria-label="Trained models">
                <div v-if="isLoadingModels" class="skeleton-container">
                  <div v-for="n in 3" :key="n" class="skeleton-card">
                    <div class="skeleton-line title"></div>
                    <div class="skeleton-line text"></div>
                    <div class="skeleton-line text short"></div>
                  </div>
                </div>
                <div
                  v-else-if="trainedModelsLoadError"
                  class="empty-trained-models-message"
                >
                  <p>{{ trainedModelsLoadError }}</p>
                  <button
                    type="button"
                    class="retry-load-button"
                    @click="fetchTrainedModels"
                  >
                    Retry
                  </button>
                </div>
                <div
                  v-else-if="trainedModels.length === 0"
                  class="empty-trained-models-message"
                >
                  No models trained yet. Start a new training session to begin.
                </div>
                <div
                  v-else-if="filteredTrainedModels.length === 0"
                  class="empty-trained-models-message"
                >
                  No training models match your search.
                </div>
                <div v-else class="trained-models-grid">
                  <article
                    v-for="(model, index) in filteredTrainedModels"
                    :key="resolveModelId(model) || `model-${index}`"
                    class="trained-model-card"
                    tabindex="0"
                    @click="goToModelDetail(model)"
                    @keydown.enter="goToModelDetail(model)"
                    @keydown.space.prevent="goToModelDetail(model)"
                  >
                    <h3 v-if="model.display_name">{{ model.display_name }}</h3>
                    <h3 v-else>{{ getModelTypeLabel(model.model_type) }} {{ resolveModelId(model) }}</h3>
                    <p><strong>Dataset:</strong> {{ model.dataset_name }}</p>
                    <p>
                      <strong>Updated:</strong>
                      {{ new Date(model.updated_at).toLocaleString() }}
                    </p>
                    <div class="trained-model-actions">
                      <button
                        type="button"
                        class="model-action-button action icon-only-button"
                        @click.stop="goToChatWithModel(model)"
                        @keydown.enter.stop
                        @keydown.space.stop
                        aria-label="Open in chat"
                        data-tooltip="Chat"
                      >
                        <AppIcon name="chat" />
                      </button>
                      <button
                        type="button"
                        class="model-action-button delete icon-only-button"
                        :disabled="deletingModelId === resolveModelId(model)"
                        @click.stop="deleteModel(model)"
                        @keydown.enter.stop
                        @keydown.space.stop
                        aria-label="Delete model"
                        data-tooltip="Delete"
                      >
                        <AppIcon name="delete" />
                      </button>
                    </div>
                  </article>
                </div>
              </section>

              <TrainingProgressPopup
                :visible="trainingProgressPopup.visible"
                :title="trainingProgressTitle"
                :stage="trainingProgressPopup.stage"
                :tone-class="trainingProgressToneClass"
                :has-error="trainingProgressHasError"
                :is-canceled="trainingProgressIsCanceled"
                :is-canceling="trainingProgressIsCanceling"
                :step-items="trainingProgressStepItems"
                :step-line-width="trainingProgressStepLineWidth"
                :task-id="trainingProgressPopup.taskId"
                :progress="trainingProgressPopup.progress"
                :elapsed-label="trainingElapsedLabel"
                :is-active="trainingProgressIsActive"
                :state="trainingProgressPopup.state"
                @overlay-click="handleTrainingProgressOverlayClick"
                @cancel="cancelTrainingTask"
                @hide="hideTrainingProgressPopup"
                @close="closeTrainingProgressPopup"
              />

              <TrainingConfigModal
                :visible="showModal"
                :model-name="modelName"
                :selected-training-model="selectedTrainingModel"
                :selected-dataset="selectedDataset"
                :datasets="datasets"
                :training-config="trainingConfig"
                :training-model-options="trainingModelOptions"
                :show-advanced-training-config="showAdvancedTrainingConfig"
                @close="closeModal"
                @start="startTraining"
                @model-name-input="handleModelNameInput"
                @model-change="handleTrainingModelChange"
                @update:model-name="modelName = $event"
                @update:selected-training-model="selectedTrainingModel = $event"
                @update:selected-dataset="selectedDataset = $event"
                @update:show-advanced-training-config="showAdvancedTrainingConfig = $event"
              />
            </div>
          </div>
        </div>
      </main>
  </AppShell>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import TrainingConfigModal from "../components/training/TrainingConfigModal.vue";
import TrainingProgressPopup from "../components/training/TrainingProgressPopup.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import {
  cancelTrainingApi,
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainingConfigDefaultsApi,
  fetchTrainingStatusApi,
  fetchTrainedModelsApi,
  startTrainingApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_SGD,
  MODEL_TYPE_XLMR,
  getModelTypeLabel,
  normalizeModelType as normalizeModelTypeBase,
} from "../composables/modelType";
import { useTrainingFlow } from "../composables/useTrainingFlow";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
const MODEL_DETAIL_SNAPSHOT_STORAGE_KEY = "fsa:model:detail-snapshots";

const router = useRouter();
const { alertDialog, confirmDialog } = useAppDialog();

// --- MOCK DATA ---
const datasets = ref([]);
const trainedModels = ref([]);
const currentSession = ref(null);
const showModal = ref(false);
const modelName = ref("");
const selectedDataset = ref("");
const isLoadingModels = ref(true);
const trainedModelsLoadError = ref("");
const trainedModelSearchQuery = ref("");
const deletingModelId = ref(null);

const selectedTrainingModel = ref(MODEL_TYPE_SGD);
const showAdvancedTrainingConfig = ref(false);
const isModelNameDirty = ref(false);
const autoGeneratedModelName = ref("");
const trainedModelTypeFilter = ref("all");
const isTrainedModelFilterMenuOpen = ref(false);
const trainedModelFilterDropdownRef = ref(null);

const trainingModelOptions = [
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_XLMR, label: "XLM-R" },
];

const trainedModelFilterOptions = [
  { value: "all", label: "All Models" },
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_XLMR, label: "XLM-R" },
];

const selectedTrainedModelFilterLabel = computed(() => {
  const active = trainedModelFilterOptions.find(
    (option) => option.value === trainedModelTypeFilter.value
  );
  return active ? active.label : "All Models";
});

const {
  trainingProgressPopup,
  trainingStatusPollerId,
  trainingProgressIsActive,
  trainingProgressIsCanceling,
  trainingProgressIsCanceled,
  trainingProgressTitle,
  trainingProgressToneClass,
  trainingProgressHasError,
  trainingProgressStepItems,
  trainingProgressStepLineWidth,
  trainingElapsedLabel,
  resetTrainingProgressPopup,
  stopTrainingStatusPolling,
  startTrainingProgressPopup,
  updateTrainingProgress,
  finalizeTrainingProgress,
  hideTrainingProgressPopup,
  showTrainingProgressPopup,
  closeTrainingProgressPopup,
  handleTrainingProgressOverlayClick,
} = useTrainingFlow();

const normalizeModelType = (rawType) =>
  normalizeModelTypeBase(rawType, { defaultValue: MODEL_TYPE_SGD });

const resolveModelId = (model) => String(model?.model_id ?? model?.id ?? "").trim();

const createEmptyTrainingPreset = (modelKey = MODEL_TYPE_SGD) => ({
  model_type: modelKey,
  framework: modelKey === MODEL_TYPE_XLMR ? "pytorch" : "sklearn",
  data_config: {},
  model_config: {},
  training_config: {},
  oversampler_config: {},
  version: "1.0.0",
  description: "",
});

const trainingConfigPresets = ref({
  [MODEL_TYPE_SGD]: createEmptyTrainingPreset(MODEL_TYPE_SGD),
  [MODEL_TYPE_XLMR]: createEmptyTrainingPreset(MODEL_TYPE_XLMR),
});

const normalizeTrainingPresetPayload = (rawPreset, modelKey) => {
  const source = rawPreset && typeof rawPreset === "object" ? rawPreset : {};
  return {
    model_type: normalizeModelType(source.model_type ?? modelKey),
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

const applyBackendTrainingConfigPresets = (payload) => {
  const source = payload && typeof payload === "object" ? payload : {};
  trainingConfigPresets.value = {
    [MODEL_TYPE_SGD]: normalizeTrainingPresetPayload(source[MODEL_TYPE_SGD], MODEL_TYPE_SGD),
    [MODEL_TYPE_XLMR]: normalizeTrainingPresetPayload(source[MODEL_TYPE_XLMR], MODEL_TYPE_XLMR),
  };
};

const fetchTrainingConfigPresets = async () => {
  try {
    const response = await fetchTrainingConfigDefaultsApi({ timeout: 12000 });
    applyBackendTrainingConfigPresets(response?.data?.data);
  } catch (error) {
    console.error("Error fetching training config defaults:", error);
    applyBackendTrainingConfigPresets({});
  }
};

const cloneTrainingPreset = (modelKey) =>
  JSON.parse(
    JSON.stringify(
      trainingConfigPresets.value[modelKey] || trainingConfigPresets.value[MODEL_TYPE_SGD]
    )
  );

const trainingConfig = ref(cloneTrainingPreset(MODEL_TYPE_SGD));

const classifyTrainedModelFamily = (model) => {
  return normalizeModelType(model?.model_type ?? model?.classifier);
};

const filteredTrainedModels = computed(() => {
  const query = trainedModelSearchQuery.value.trim().toLowerCase();
  return trainedModels.value.filter((model) => {
    const family = classifyTrainedModelFamily(model);
    const matchesType =
      trainedModelTypeFilter.value === "all" ||
      family === trainedModelTypeFilter.value;

    const searchableValues = [
      model.display_name,
      model.model_type,
      model.dataset_name,
      resolveModelId(model),
    ];

    const matchesSearch =
      !query ||
      searchableValues.some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

    return matchesType && matchesSearch;
  });
});

const fetchTrainedModels = async () => {
  isLoadingModels.value = true;
  trainedModelsLoadError.value = "";
  try {
    const response = await fetchTrainedModelsApi({ timeout: 12000 });
    trainedModels.value = response.data || [];
  } catch (error) {
    console.error("Error fetching trained models:", error);
    trainedModels.value = [];
    trainedModelsLoadError.value = getApiErrorMessage(
      error,
      "Unable to load training models. Please check backend connection and retry."
    );
  } finally {
    isLoadingModels.value = false;
  }
};

const fetchDatasets = async () => {
  try {
    const response = await fetchDatasetsApi({ timeout: 12000 });
    datasets.value = response.data.data;
  } catch (error) {
    console.error("Error fetching datasets:", error);
  }
};

const toggleTrainedModelFilterMenu = () => {
  isTrainedModelFilterMenuOpen.value = !isTrainedModelFilterMenuOpen.value;
};

const selectTrainedModelFilter = (value) => {
  trainedModelTypeFilter.value = value;
  isTrainedModelFilterMenuOpen.value = false;
};

useClickOutside(
  () => [trainedModelFilterDropdownRef],
  () => {
    isTrainedModelFilterMenuOpen.value = false;
  }
);

onMounted(() => {
  fetchTrainingConfigPresets();
  fetchTrainedModels();
  fetchDatasets();
});

function createDefaultModelName(modelFamily = selectedTrainingModel.value) {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(
    now.getMinutes()
  ).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;

  const prefix = normalizeModelType(modelFamily) === MODEL_TYPE_XLMR ? "xlmr-model" : "sgd-model";
  return `${prefix}-${stamp}`;
}

function sanitizeModelName(rawName) {
  const normalized = `${rawName || ""}`
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  return normalized.slice(0, 64);
}

function applyTrainingModelPreset(modelFamily, shouldAutoName = true) {
  trainingConfig.value = cloneTrainingPreset(modelFamily);

  if (shouldAutoName) {
    const generatedName = createDefaultModelName(modelFamily);
    modelName.value = generatedName;
    autoGeneratedModelName.value = generatedName;
    isModelNameDirty.value = false;
  }
}

function openTrainingModal() {
  showModal.value = true;
  selectedDataset.value = "";
  selectedTrainingModel.value = MODEL_TYPE_SGD;
  showAdvancedTrainingConfig.value = false;
  applyTrainingModelPreset(MODEL_TYPE_SGD, true);
}

function handleModelNameInput() {
  isModelNameDirty.value = true;
}

function handleTrainingModelChange() {
  const shouldAutoName =
    !isModelNameDirty.value ||
    !modelName.value.trim() ||
    modelName.value === autoGeneratedModelName.value;

  applyTrainingModelPreset(selectedTrainingModel.value, shouldAutoName);
}

function closeModal() {
  showModal.value = false;
  modelName.value = "";
  selectedDataset.value = "";
  selectedTrainingModel.value = MODEL_TYPE_SGD;
  showAdvancedTrainingConfig.value = false;
  trainingConfig.value = cloneTrainingPreset(MODEL_TYPE_SGD);
  isModelNameDirty.value = false;
  autoGeneratedModelName.value = "";
}


async function startTraining() {
  if (!selectedTrainingModel.value || !selectedDataset.value) {
    await alertDialog("Please select a model type and dataset.", {
      title: "Start Training",
      variant: "warning",
    });
    return;
  }

  const dataset = datasets.value.find(
    (d) => String(d.id) === String(selectedDataset.value)
  );

  if (!dataset) {
    await alertDialog("Selected dataset was not found.", {
      title: "Start Training",
      variant: "error",
    });
    return;
  }

  const safeModelName =
    sanitizeModelName(modelName.value) || createDefaultModelName(selectedTrainingModel.value);
  modelName.value = safeModelName;

  const requestConfig = JSON.parse(JSON.stringify(trainingConfig.value));

  const trainingDescription =
    String(requestConfig.description || "").trim() ||
    `${getModelTypeLabel(selectedTrainingModel.value)} model trained with ${dataset.name}`;

  const requestPayload = {
    dataset_name: dataset.name,
    display_name: safeModelName,
    model_type: selectedTrainingModel.value,
    framework: requestConfig.framework,
    data_config: requestConfig.data_config || {},
    model_config: requestConfig.model_config || {},
    training_config: requestConfig.training_config || {},
    oversampler_config: requestConfig.oversampler_config || {},
    version: requestConfig.version || "1.0.0",
    description: trainingDescription,
  };

  currentSession.value = {
    modelName: safeModelName,
    datasetName: dataset.name,
    taskId: "",
  };
  startTrainingProgressPopup(currentSession.value);
  closeModal();

  try {
    const response = await startTrainingApi(requestPayload);

    const taskId = String(response?.data?.task_id ?? "").trim();
    if (!taskId) {
      throw new Error("Training task ID was not returned by backend.");
    }

    currentSession.value = {
      ...currentSession.value,
      taskId,
    };
    trainingProgressPopup.value.taskId = taskId;
    updateTrainingProgress(
      "Training request accepted. Waiting for backend worker...",
      "pending",
      12
    );
    checkTrainingStatus(taskId);
  } catch (error) {
    console.error("Error starting training:", error);
    finalizeTrainingProgress(
      getApiErrorMessage(
        error,
        `Failed to start training for "${currentSession.value.modelName}". Please check configuration and try again.`
      ),
      "error"
    );
    stopTrainingStatusPolling();
    currentSession.value = null;
  }

}

function checkTrainingStatus(taskId) {
  stopTrainingStatusPolling();

  const pollingInterval = 5000;

  const pollStatus = async () => {
    try {
      const response = await fetchTrainingStatusApi(taskId);

      const status = String(response?.data?.status ?? "").toUpperCase();
      const backendStage = String(response?.data?.stage ?? "").trim();
      const backendProgressRaw = Number(response?.data?.progress);
      const backendProgress = Number.isFinite(backendProgressRaw)
        ? Math.max(0, Math.min(100, Math.round(backendProgressRaw)))
        : null;

      if (status === "SUCCESS") {
        finalizeTrainingProgress(
          backendStage || "Training completed successfully.",
          "success",
          100
        );
        stopTrainingStatusPolling();
        currentSession.value = null;
        fetchTrainedModels();
        return;
      }

      if (status === "PENDING" || status === "RECEIVED") {
        updateTrainingProgress(
          backendStage || "Training job is queued. Waiting for worker...",
          "pending",
          backendProgress ?? 20
        );
        return;
      }

      if (status === "STARTED" || status === "RUNNING" || status === "PROGRESS") {
        updateTrainingProgress(
          backendStage || "Training is running. Please wait...",
          "running",
          backendProgress ?? 65
        );
        return;
      }

      if (status === "REVOKE_REQUESTED" || status === "CANCELING" || status === "CANCELLING") {
        updateTrainingProgress(
          backendStage || "Cancel requested. Waiting for worker...",
          "canceling",
          backendProgress ?? trainingProgressPopup.value.progress
        );
        return;
      }

      if (status === "REVOKED") {
        finalizeTrainingProgress(
          backendStage || "Training canceled.",
          "canceled",
          backendProgress ?? trainingProgressPopup.value.progress ?? 0
        );
        stopTrainingStatusPolling();
        currentSession.value = null;
        return;
      }

      if (status === "FAILURE") {
        const errorDetails = String(response?.data?.error ?? "").trim();
        const lowerError = errorDetails.toLowerCase();
        const looksCanceled =
          lowerError.includes("revoke") ||
          lowerError.includes("terminate") ||
          lowerError.includes("cancel");

        if (looksCanceled) {
          finalizeTrainingProgress(
            backendStage || "Training canceled.",
            "canceled",
            backendProgress ?? trainingProgressPopup.value.progress ?? 0
          );
        } else {
          finalizeTrainingProgress(
            errorDetails
              ? `Training failed: ${errorDetails}`
              : backendStage || "Training failed. Please check backend logs.",
            "failure",
            backendProgress ?? 100
          );
        }
        stopTrainingStatusPolling();
        currentSession.value = null;
        return;
      }

      if (status === "ERROR") {
        finalizeTrainingProgress(
          backendStage || "Training failed. Please check backend logs.",
          "error",
          backendProgress ?? 100
        );
        stopTrainingStatusPolling();
        currentSession.value = null;
        return;
      }

      updateTrainingProgress(
        backendStage || `Current status: ${status || "UNKNOWN"}`,
        "running",
        backendProgress ?? trainingProgressPopup.value.progress
      );
    } catch (error) {
      console.error("Error fetching training status:", error);
      finalizeTrainingProgress(
        "Unable to fetch training progress from backend. Please try again later.",
        "error",
        trainingProgressPopup.value.progress
      );
      stopTrainingStatusPolling();
      currentSession.value = null;
    }
  };

  pollStatus();
  trainingStatusPollerId.value = setInterval(pollStatus, pollingInterval);
}

async function cancelTrainingTask() {
  const taskId = String(trainingProgressPopup.value.taskId ?? "").trim();
  if (!taskId || trainingProgressPopup.value.state === "canceling") {
    return;
  }

  const confirmed = await confirmDialog("Are you sure you want to cancel this training task?", {
    title: "Cancel Training",
    variant: "warning",
    confirmText: "Cancel Task",
    cancelText: "Keep Running",
  });
  if (!confirmed) {
    return;
  }

  updateTrainingProgress(
    "Sending cancel request...",
    "canceling",
    trainingProgressPopup.value.progress
  );

  try {
    const response = await cancelTrainingApi(taskId);

    const status = String(response?.data?.status ?? "").toUpperCase();
    if (status === "REVOKED") {
      finalizeTrainingProgress("Training canceled.", "canceled", trainingProgressPopup.value.progress);
      stopTrainingStatusPolling();
      currentSession.value = null;
      return;
    }

    updateTrainingProgress(
      "Cancel requested. Waiting for worker...",
      "canceling",
      trainingProgressPopup.value.progress
    );
    checkTrainingStatus(taskId);
  } catch (error) {
    console.error("Failed to cancel training task:", error);
    await alertDialog(getApiErrorMessage(error, "Unable to cancel training task right now. Please try again."), {
      title: "Cancel Training",
      variant: "error",
    });
    updateTrainingProgress(
      "Training is still running. Please wait...",
      "running",
      trainingProgressPopup.value.progress
    );
  }
}

async function deleteModel(model) {
  const modelId = resolveModelId(model);
  const modelName = model.display_name
    ? model.display_name
    : `${getModelTypeLabel(model.model_type)} ${modelId}`;

  if (!modelId) {
    await alertDialog("Model ID is missing.", {
      title: "Delete Model",
      variant: "error",
    });
    return;
  }

  const confirmed = await confirmDialog(
    `Are you sure you want to delete "${modelName}"?`,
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

  if (deletingModelId.value === modelId) {
    return;
  }

  deletingModelId.value = modelId;

  try {
    await deleteModelApi(modelId);
    try {
      await purgeChatHistoryForModel(modelId);
    } catch (cleanupError) {
      console.warn("Failed to remove related chat history after model delete.", cleanupError);
    }

    trainedModels.value = trainedModels.value.filter(
      (trainedModel) => resolveModelId(trainedModel) !== modelId
    );
    await alertDialog(`Model "${modelName}" deleted successfully.`, {
      title: "Delete Model",
      variant: "success",
    });
  } catch (error) {
    console.error("Error deleting model:", error);
    await alertDialog(
      getApiErrorMessage(error, `Failed to delete model "${modelName}".`),
      {
      title: "Delete Model",
      variant: "error",
      }
    );
  } finally {
    deletingModelId.value = null;
  }
}

function cacheModelDetailSnapshot(modelId, modelPayload) {
  try {
    const existingRaw = sessionStorage.getItem(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};
    const next = {
      ...(existing && typeof existing === "object" ? existing : {}),
      [String(modelId)]: {
        ...(modelPayload && typeof modelPayload === "object" ? modelPayload : {}),
        __cached_at: Date.now(),
      },
    };
    sessionStorage.setItem(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep navigation working even if storage is unavailable.
  }
}

function goToModelDetail(modelOrId) {
  const modelId =
    modelOrId && typeof modelOrId === "object"
      ? resolveModelId(modelOrId)
      : String(modelOrId ?? "").trim();

  if (!modelId) {
    return;
  }

  if (modelOrId && typeof modelOrId === "object") {
    cacheModelDetailSnapshot(modelId, modelOrId);
  }

  router.push(`/model/${modelId}`);
}

function goToChatWithModel(model) {
  const modelId = resolveModelId(model);
  if (!modelId) {
    return;
  }

  const family = classifyTrainedModelFamily(model);

  try {
    localStorage.setItem(
      CHAT_MODEL_SELECTION_STORAGE_KEY,
      JSON.stringify({
        family,
        modelId,
      })
    );
  } catch {
    // Keep navigation working even if localStorage is unavailable.
  }

  const query = {
    model_id: modelId,
    new_chat: "1",
  };
  if (family) {
    query.family = family;
  }

  router.push({
    path: "/chat",
    query,
  });
}

</script>
<style src="../styles/Training.css"></style>
