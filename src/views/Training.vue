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
            <div class="training-page">
              <div class="page-header training-header">
                <h1>Training Models</h1>
                <div class="header-search">
                  <label class="header-search-field" aria-label="Search training models">
                    <span class="header-search-icon" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2.5" />
                        <path d="M16 16L21 21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
                      </svg>
                    </span>
                    <input
                      v-model.trim="trainedModelSearchQuery"
                      type="search"
                      class="header-search-input"
                      placeholder="Search trained models"
                    />
                  </label>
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
                    v-for="model in filteredTrainedModels"
                    :key="model.model_id"
                    class="trained-model-card"
                    tabindex="0"
                    @click="goToModelDetail(model.model_id)"
                    @keydown.enter="goToModelDetail(model.model_id)"
                    @keydown.space.prevent="goToModelDetail(model.model_id)"
                  >
                    <h3 v-if="model.display_name">{{ model.display_name }}</h3>
                    <h3 v-else>{{ getModelTypeLabel(model.model_type) }} {{ model.model_id }}</h3>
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
                        <span class="icon-svg" v-html="chatIconSVG"></span>
                      </button>
                      <button
                        type="button"
                        class="model-action-button delete icon-only-button"
                        :disabled="deletingModelId === model.model_id"
                        @click.stop="deleteModel(model)"
                        @keydown.enter.stop
                        @keydown.space.stop
                        aria-label="Delete model"
                        data-tooltip="Delete"
                      >
                        <span class="icon-svg" v-html="trashIconSVG"></span>
                      </button>
                    </div>
                  </article>
                </div>
              </section>

              <div
                v-if="trainingProgressPopup.visible"
                class="training-progress-overlay"
                @click.self="handleTrainingProgressOverlayClick"
              >
                <section class="training-progress-popup" role="status" aria-live="polite">
                  <header class="training-progress-popup-head">
                    <h2>{{ trainingProgressTitle }}</h2>
                  </header>

                  <p
                    class="training-progress-popup-stage"
                    :class="trainingProgressToneClass"
                  >
                    {{ trainingProgressPopup.stage }}
                  </p>

                  <div
                    class="training-progress-stepper"
                    :class="{ error: trainingProgressHasError, warning: trainingProgressIsCanceled || trainingProgressIsCanceling }"
                  >
                    <span class="training-progress-stepper-line" />
                    <span
                      class="training-progress-stepper-line-active"
                      :style="{ width: `${trainingProgressStepLineWidth}%` }"
                    />

                    <div
                      v-for="(step, stepIndex) in trainingProgressStepItems"
                      :key="`training-step-${stepIndex}`"
                      class="training-progress-stepper-item"
                      :class="`is-${step.status}`"
                    >
                      <span class="training-progress-stepper-dot">
                        <i
                          v-if="step.status === 'complete'"
                          class="mdi mdi-check"
                          aria-hidden="true"
                        />
                        <i
                          v-else-if="step.status === 'error'"
                          class="mdi mdi-close"
                          aria-hidden="true"
                        />
                        <i
                          v-else-if="step.status === 'warning'"
                          class="mdi mdi-stop"
                          aria-hidden="true"
                        />
                      </span>
                      <span class="training-progress-stepper-label">{{ step.label }}</span>
                    </div>
                  </div>

                  <div class="training-progress-meta">
                    <p class="training-progress-meta-line">
                      Task ID: {{ trainingProgressPopup.taskId || "-" }}
                    </p>
                    <p
                      v-if="trainingProgressPopup.progress !== null"
                      class="training-progress-meta-line"
                    >
                      Progress: {{ trainingProgressPopup.progress }}%
                    </p>
                    <p class="training-progress-meta-line">
                      Elapsed: {{ trainingElapsedLabel }}
                    </p>
                  </div>

                  <div class="training-progress-actions">
                    <button
                      v-if="trainingProgressIsActive"
                      type="button"
                      class="secondary-action-button danger-action-button"
                      :disabled="trainingProgressPopup.state === 'canceling' || !trainingProgressPopup.taskId"
                      @click="cancelTrainingTask"
                    >
                      {{ trainingProgressPopup.state === "canceling" ? "Canceling..." : "Cancel" }}
                    </button>
                    <button
                      v-if="trainingProgressIsActive"
                      type="button"
                      class="secondary-action-button"
                      @click="hideTrainingProgressPopup"
                    >
                      Run in background
                    </button>
                    <button
                      v-else
                      type="button"
                      class="primary-action-button"
                      @click="closeTrainingProgressPopup"
                    >
                      Close
                    </button>
                  </div>
                </section>
              </div>

              <!-- Modal -->
              <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
                <div class="modal-content">
                  <div class="modal-header">
                    <h2>Start New Training</h2>
                  </div>
                  <div class="modal-body">
                    <div class="form-group">
                      <label>Model Display Name</label>
                      <input
                        v-model="modelName"
                        class="form-input"
                        placeholder="Set a name for your model"
                        @input="handleModelNameInput"
                      />
                    </div>
                    <div class="form-group">
                      <label>Select Model</label>
                      <select
                        v-model="selectedTrainingModel"
                        class="form-select"
                        @change="handleTrainingModelChange"
                      >
                        <option
                          v-for="option in trainingModelOptions"
                          :key="option.value"
                          :value="option.value"
                        >
                          {{ option.label }}
                        </option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label>Select Dataset</label>
                      <select v-model="selectedDataset" class="form-select">
                        <option value="">-- Please select a dataset --</option>
                        <option v-for="d in datasets" :key="d.id" :value="d.id">
                          {{ d.name }}
                        </option>
                      </select>
                    </div>
                    <div class="form-group">
                      <label>Description</label>
                      <input
                        v-model.trim="trainingConfig.description"
                        class="form-input"
                        placeholder="Describe this training setup"
                      />
                    </div>

                    <div class="advanced-config-toggle-wrap">
                      <button
                        type="button"
                        class="advanced-config-toggle"
                        :class="{ open: showAdvancedTrainingConfig }"
                        @click="showAdvancedTrainingConfig = !showAdvancedTrainingConfig"
                      >
                        <span class="advanced-config-toggle-main">
                          <i
                            class="mdi mdi-tune-variant advanced-config-leading"
                            aria-hidden="true"
                          />
                          <span class="advanced-config-toggle-label">
                            {{
                              showAdvancedTrainingConfig
                                ? "Hide Advanced Settings"
                                : "Advanced Settings"
                            }}
                          </span>
                        </span>
                        <span
                          class="advanced-config-toggle-state"
                          :class="{ active: showAdvancedTrainingConfig }"
                        >
                          {{ showAdvancedTrainingConfig ? "On" : "Default" }}
                        </span>
                        <i
                          class="mdi mdi-chevron-down advanced-config-chevron"
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <section
                      v-if="showAdvancedTrainingConfig"
                      class="hyperparameter-panel"
                      aria-label="Hyperparameter configuration"
                    >
                      <h3 class="hyperparameter-title">Configuration</h3>

                      <div
                        v-if="selectedTrainingModel === 'sgdclassifier'"
                        class="hyperparameter-grid"
                      >
                        <h4 class="config-section-title">Data Handling</h4>
                        <div class="form-group compact">
                          <label>Oversampler</label>
                          <select
                            v-model="trainingConfig.data_config.oversampler"
                            class="form-select"
                          >
                            <option value="none">None</option>
                            <option value="smote">SMOTE</option>
                          </select>
                        </div>
                        <div
                          v-if="trainingConfig.data_config.oversampler === 'smote'"
                          class="form-group compact"
                        >
                          <label>k_neighbors</label>
                          <input
                            v-model.number="trainingConfig.oversampler_config.k_neighbors"
                            class="form-input"
                            type="number"
                            min="1"
                          />
                        </div>
                        <div
                          v-if="trainingConfig.data_config.oversampler === 'smote'"
                          class="form-group compact"
                        >
                          <label>sampling_strategy</label>
                          <input
                            v-model="trainingConfig.oversampler_config.sampling_strategy"
                            class="form-input"
                            type="text"
                          />
                        </div>

                        <h4 class="config-section-title">Model Config</h4>
                        <div class="form-group compact">
                          <label>Loss</label>
                          <select
                            v-model="trainingConfig.model_config.loss"
                            class="form-select"
                          >
                            <option value="log_loss">log_loss</option>
                            <option value="hinge">hinge</option>
                          </select>
                        </div>
                        <div class="form-group compact">
                          <label>Random State</label>
                          <input
                            v-model.number="trainingConfig.model_config.random_state"
                            class="form-input"
                            type="number"
                          />
                        </div>

                        <h4 class="config-section-title">Training Config</h4>
                        <div class="form-group compact">
                          <label>Early Stopping</label>
                          <select
                            v-model="trainingConfig.training_config.early_stopping"
                            class="form-select"
                          >
                            <option :value="true">True</option>
                            <option :value="false">False</option>
                          </select>
                        </div>
                        <div class="form-group compact">
                          <label>n_jobs</label>
                          <input
                            v-model.number="trainingConfig.training_config.n_jobs"
                            class="form-input"
                            type="number"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Max Iter</label>
                          <input
                            v-model.number="trainingConfig.training_config.max_iter"
                            class="form-input"
                            type="number"
                            min="1"
                          />
                        </div>
                      </div>

                      <div v-else class="hyperparameter-grid">
                        <h4 class="config-section-title">Data Config</h4>
                        <div class="form-group compact">
                          <label>Max Sequence Length</label>
                          <input
                            v-model.number="trainingConfig.data_config.max_length"
                            class="form-input"
                            type="number"
                            min="8"
                            step="1"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Class Weight</label>
                          <select
                            v-model="trainingConfig.data_config.class_weight"
                            class="form-select"
                          >
                            <option value="none">None</option>
                            <option value="balanced">Balanced</option>
                          </select>
                        </div>

                        <h4 class="config-section-title">Model Config</h4>
                        <div class="form-group compact">
                          <label>Pretrained Model Name</label>
                          <select
                            v-model="trainingConfig.model_config.pretrained_model_name"
                            class="form-select"
                          >
                            <option value="xlm-roberta-base">xlm-roberta-base</option>
                            <option value="xlm-roberta-large">xlm-roberta-large</option>
                          </select>
                        </div>
                        <div class="form-group compact">
                          <label>Freeze Encoder</label>
                          <select
                            v-model="trainingConfig.model_config.freeze_encoder"
                            class="form-select"
                          >
                            <option :value="false">False</option>
                            <option :value="true">True</option>
                          </select>
                        </div>

                        <h4 class="config-section-title">Training Config</h4>
                        <div class="form-group compact">
                          <label>Learning Rate</label>
                          <input
                            v-model.number="trainingConfig.training_config.learning_rate"
                            class="form-input"
                            type="number"
                            min="0"
                            step="0.000001"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Batch Size</label>
                          <input
                            v-model.number="trainingConfig.training_config.batch_size"
                            class="form-input"
                            type="number"
                            min="1"
                            step="1"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Epochs</label>
                          <input
                            v-model.number="trainingConfig.training_config.epochs"
                            class="form-input"
                            type="number"
                            min="1"
                            step="1"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Weight Decay</label>
                          <input
                            v-model.number="trainingConfig.training_config.weight_decay"
                            class="form-input"
                            type="number"
                            min="0"
                            step="0.01"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Warmup Ratio</label>
                          <input
                            v-model.number="trainingConfig.training_config.warmup_ratio"
                            class="form-input"
                            type="number"
                            min="0"
                            max="1"
                            step="0.01"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Optimizer</label>
                          <select
                            v-model="trainingConfig.training_config.optimizer"
                            class="form-select"
                          >
                            <option value="adamw">adamw</option>
                            <option value="adam">adam</option>
                          </select>
                        </div>
                        <div class="form-group compact">
                          <label>Scheduler</label>
                          <select
                            v-model="trainingConfig.training_config.scheduler"
                            class="form-select"
                          >
                            <option value="linear">linear</option>
                            <option value="cosine">cosine</option>
                          </select>
                        </div>
                        <div class="form-group compact">
                          <label>Early Stopping Patience</label>
                          <input
                            v-model.number="trainingConfig.training_config.early_stopping_patience"
                            class="form-input"
                            type="number"
                            min="1"
                            step="1"
                          />
                        </div>
                        <div class="form-group compact">
                          <label>Gradient Clipping</label>
                          <input
                            v-model.number="trainingConfig.training_config.gradient_clipping"
                            class="form-input"
                            type="number"
                            min="0"
                            step="0.1"
                          />
                        </div>
                      </div>

                      <div class="form-group compact">
                        <label>Version</label>
                        <input
                          v-model.trim="trainingConfig.version"
                          class="form-input"
                          type="text"
                        />
                      </div>
                    </section>
                  </div>
                  <div class="modal-footer">
                    <button class="secondary-action-button" @click="closeModal">
                      Cancel
                    </button>
                    <button class="primary-action-button" @click="startTraining">
                      Start Training
                    </button>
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
import axios from "axios";
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppSidebar from "../components/AppSidebar.vue";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import { API_BASE_URL } from "../config/api";
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const chatIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 9.75h6.75M8.625 13.5h3.75m8.625-1.5c0 4.142-4.03 7.5-9 7.5a9.89 9.89 0 01-4.255-.949l-3.87.86.95-3.676A6.942 6.942 0 013 12c0-4.142 4.03-7.5 9-7.5s9 3.358 9 7.5z" /></svg>`;
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";

const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();

// --- MOCK DATA ---
const datasets = ref([]);
const trainedModels = ref([]);
const currentSession = ref(null);
const showModal = ref(false);
const trainingStatusPollerId = ref(null);
const trainingElapsedTimerId = ref(null);
const trainingProgressPopup = ref({
  visible: false,
  state: "idle",
  stage: "",
  progress: null,
  modelName: "",
  datasetName: "",
  taskId: "",
  startedAt: 0,
  elapsedSeconds: 0,
});
const modelName = ref("");
const selectedDataset = ref("");
const isLoadingModels = ref(true);
const trainedModelSearchQuery = ref("");
const deletingModelId = ref(null);
const MODEL_TYPE_SGD = "sgdclassifier";
const MODEL_TYPE_XLMR = "xlmr";
const apiRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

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

const trainingProgressIsActive = computed(() =>
  ["starting", "pending", "running", "canceling"].includes(trainingProgressPopup.value.state)
);

const trainingProgressIsCanceling = computed(() =>
  trainingProgressPopup.value.state === "canceling"
);

const trainingProgressIsCanceled = computed(() =>
  ["canceled", "revoked"].includes(trainingProgressPopup.value.state)
);

const trainingProgressTitle = computed(() => {
  const state = trainingProgressPopup.value.state;
  if (state === "success") {
    return "Training Completed";
  }
  if (trainingProgressIsCanceling.value) {
    return "Canceling Training";
  }
  if (trainingProgressIsCanceled.value) {
    return "Training Canceled";
  }
  if (state === "failure" || state === "error") {
    return "Training Failed";
  }
  return "Training In Progress";
});

const trainingProgressToneClass = computed(() => {
  const state = trainingProgressPopup.value.state;
  if (state === "success") {
    return "success";
  }
  if (trainingProgressIsCanceling.value || trainingProgressIsCanceled.value) {
    return "warning";
  }
  if (state === "failure" || state === "error") {
    return "error";
  }
  return "info";
});

const trainingProgressHasError = computed(() =>
  ["failure", "error"].includes(trainingProgressPopup.value.state)
);

const trainingProgressActiveStepIndex = computed(() => {
  const state = trainingProgressPopup.value.state;
  if (
    state === "success" ||
    state === "failure" ||
    state === "error" ||
    trainingProgressIsCanceled.value
  ) {
    return 3;
  }
  if (state === "running" || state === "canceling") {
    return 2;
  }
  if (state === "pending") {
    return 1;
  }
  return 0;
});

const trainingProgressStepItems = computed(() => {
  const labels = [
    "Request",
    "Queue",
    "Train",
    trainingProgressIsCanceled.value ? "Canceled" : trainingProgressHasError.value ? "Failed" : "Done",
  ];

  const activeIndex = trainingProgressActiveStepIndex.value;
  const isSuccess = trainingProgressPopup.value.state === "success";

  return labels.map((label, index) => {
    let status = "pending";
    if (isSuccess) {
      status = "complete";
    } else if (trainingProgressHasError.value) {
      if (index < activeIndex) {
        status = "complete";
      } else if (index === activeIndex) {
        status = "error";
      }
    } else if (trainingProgressIsCanceled.value) {
      if (index < activeIndex) {
        status = "complete";
      } else if (index === activeIndex) {
        status = "warning";
      }
    } else {
      if (index < activeIndex) {
        status = "complete";
      } else if (index === activeIndex) {
        status = "active";
      }
    }

    return {
      label,
      status,
    };
  });
});

const trainingProgressStepLineWidth = computed(() => {
  const totalSteps = trainingProgressStepItems.value.length;
  if (totalSteps <= 1) {
    return 0;
  }

  if (
    trainingProgressPopup.value.state === "success" ||
    trainingProgressHasError.value ||
    trainingProgressIsCanceled.value
  ) {
    return 100;
  }

  const backendPercent = Number(trainingProgressPopup.value.progress);
  if (Number.isFinite(backendPercent) && backendPercent >= 0) {
    return Math.max(0, Math.min(100, Math.round(backendPercent)));
  }

  const ratio = trainingProgressActiveStepIndex.value / (totalSteps - 1);
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
});

const trainingElapsedLabel = computed(() => {
  const totalSeconds = Number(trainingProgressPopup.value.elapsedSeconds ?? 0);
  const safeSeconds = Number.isFinite(totalSeconds) && totalSeconds >= 0 ? totalSeconds : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

const normalizeModelType = (rawType) => {
  const normalized = String(rawType ?? "").toLowerCase().trim();
  if (!normalized) {
    return MODEL_TYPE_SGD;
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

  return MODEL_TYPE_SGD;
};

const getModelTypeLabel = (rawType) => {
  const normalized = normalizeModelType(rawType);
  return normalized === MODEL_TYPE_XLMR ? "XLM-R" : "SGDClassifier";
};

const trainingConfigPresets = {
  [MODEL_TYPE_SGD]: {
    model_type: MODEL_TYPE_SGD,
    framework: "sklearn",
    data_config: {
      oversampler: "smote",
      include_context_filtered: true,
    },
    model_config: {
      loss: "log_loss",
      random_state: 42,
    },
    training_config: {
      early_stopping: true,
      n_jobs: -1,
      max_iter: 1000,
    },
    oversampler_config: {
      k_neighbors: 1,
      sampling_strategy: "auto",
      random_state: 42,
    },
    version: "1.0.0",
    description: "SGD baseline with SMOTE",
  },
  [MODEL_TYPE_XLMR]: {
    model_type: MODEL_TYPE_XLMR,
    framework: "pytorch",
    data_config: {
      max_length: 64,
      class_weight: "balanced",
      include_context_filtered: true,
    },
    model_config: {
      pretrained_model_name: "xlm-roberta-base",
      freeze_encoder: false,
    },
    training_config: {
      learning_rate: 0.00002,
      batch_size: 16,
      epochs: 8,
      weight_decay: 0.01,
      warmup_ratio: 0.1,
      optimizer: "adamw",
      scheduler: "linear",
      early_stopping_patience: 3,
      gradient_clipping: 1,
    },
    oversampler_config: {},
    version: "1.0.0",
    description: "Fine-tuning XLM-R for Khmer FAQ",
  },
};

const cloneTrainingPreset = (modelKey) =>
  JSON.parse(
    JSON.stringify(trainingConfigPresets[modelKey] || trainingConfigPresets[MODEL_TYPE_SGD])
  );

const trainingConfig = ref(cloneTrainingPreset(MODEL_TYPE_SGD));

const classifyTrainedModelFamily = (model) => {
  const haystack = `${model?.model_type || ""} ${model?.display_name || ""} ${model?.model_id || ""}`
    .toLowerCase()
    .trim();

  return normalizeModelType(haystack);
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
      String(model.model_id ?? ""),
    ];

    const matchesSearch =
      !query ||
      searchableValues.some((value) =>
        String(value ?? "").toLowerCase().includes(query)
      );

    return matchesType && matchesSearch;
  });
});

// const intervalId = ref(null);

const fetchTrainedModels = async () => {
  isLoadingModels.value = true;
  try {
    const response = await axios.get(
      `${API_BASE_URL}/models/?fetch_full=false`,
      apiRequestConfig
    );
    trainedModels.value = response.data || [];
  } catch (error) {
    console.error("Error fetching trained models:", error);
  } finally {
    isLoadingModels.value = false;
  }
};

const fetchDatasets = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/datasets/`,
      apiRequestConfig
    );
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

const handleDocumentClick = (event) => {
  const target = event.target;
  if (!(target instanceof Node)) {
    return;
  }

  if (
    trainedModelFilterDropdownRef.value &&
    !trainedModelFilterDropdownRef.value.contains(target)
  ) {
    isTrainedModelFilterMenuOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
  fetchTrainedModels();
  fetchDatasets();
});

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClick);
  if (trainingStatusPollerId.value) {
    clearInterval(trainingStatusPollerId.value);
    trainingStatusPollerId.value = null;
  }
  if (trainingElapsedTimerId.value) {
    clearInterval(trainingElapsedTimerId.value);
    trainingElapsedTimerId.value = null;
  }
});

// --- Timer ---

function resetTrainingProgressPopup() {
  trainingProgressPopup.value = {
    visible: false,
    state: "idle",
    stage: "",
    progress: null,
    modelName: "",
    datasetName: "",
    taskId: "",
    startedAt: 0,
    elapsedSeconds: 0,
  };
}

function stopTrainingStatusPolling() {
  if (trainingStatusPollerId.value) {
    clearInterval(trainingStatusPollerId.value);
    trainingStatusPollerId.value = null;
  }
}

function startTrainingElapsedTimer() {
  if (trainingElapsedTimerId.value) {
    clearInterval(trainingElapsedTimerId.value);
  }
  trainingElapsedTimerId.value = setInterval(() => {
    if (!trainingProgressPopup.value.startedAt) {
      trainingProgressPopup.value.elapsedSeconds = 0;
      return;
    }
    trainingProgressPopup.value.elapsedSeconds = Math.max(
      0,
      Math.floor((Date.now() - trainingProgressPopup.value.startedAt) / 1000)
    );
  }, 1000);
}

function stopTrainingElapsedTimer() {
  if (trainingElapsedTimerId.value) {
    clearInterval(trainingElapsedTimerId.value);
    trainingElapsedTimerId.value = null;
  }
}

function startTrainingProgressPopup(session) {
  trainingProgressPopup.value.visible = true;
  trainingProgressPopup.value.state = "starting";
  trainingProgressPopup.value.stage = "Submitting training request...";
  trainingProgressPopup.value.progress = 3;
  trainingProgressPopup.value.modelName = String(session?.modelName ?? "");
  trainingProgressPopup.value.datasetName = String(session?.datasetName ?? "");
  trainingProgressPopup.value.taskId = "";
  trainingProgressPopup.value.startedAt = Date.now();
  trainingProgressPopup.value.elapsedSeconds = 0;
  startTrainingElapsedTimer();
}

function updateTrainingProgress(
  stage,
  state = trainingProgressPopup.value.state,
  progress = trainingProgressPopup.value.progress
) {
  trainingProgressPopup.value.stage = stage;
  trainingProgressPopup.value.state = state;
  const safeProgress = Number(progress);
  if (Number.isFinite(safeProgress)) {
    trainingProgressPopup.value.progress = Math.max(0, Math.min(100, Math.round(safeProgress)));
  }
}

function finalizeTrainingProgress(stage, state, progress = trainingProgressPopup.value.progress) {
  trainingProgressPopup.value.stage = stage;
  trainingProgressPopup.value.state = state;
  const safeProgress = Number(progress);
  trainingProgressPopup.value.progress = Number.isFinite(safeProgress)
    ? Math.max(0, Math.min(100, Math.round(safeProgress)))
    : trainingProgressPopup.value.progress;
  trainingProgressPopup.value.visible = true;
  stopTrainingElapsedTimer();
}

function hideTrainingProgressPopup() {
  trainingProgressPopup.value.visible = false;
}

function showTrainingProgressPopup() {
  if (!trainingProgressPopup.value.stage) {
    return;
  }
  trainingProgressPopup.value.visible = true;
}

function closeTrainingProgressPopup() {
  if (trainingProgressIsActive.value) {
    hideTrainingProgressPopup();
    return;
  }
  resetTrainingProgressPopup();
}

function handleTrainingProgressOverlayClick() {
  if (trainingProgressIsActive.value) {
    hideTrainingProgressPopup();
    return;
  }
  closeTrainingProgressPopup();
}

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
  if (
    selectedTrainingModel.value !== MODEL_TYPE_SGD ||
    requestConfig?.data_config?.oversampler === "none"
  ) {
    requestConfig.oversampler_config = {};
  }

  const requestDataConfig = {
    ...(requestConfig.data_config || {}),
  };
  if (
    requestDataConfig.include_context_filtered === undefined &&
    requestDataConfig.include_contextual_intents === undefined &&
    requestDataConfig.only_contextless === undefined
  ) {
    requestDataConfig.include_context_filtered = true;
  }

  const trainingDescription =
    String(requestConfig.description || "").trim() ||
    `${getModelTypeLabel(selectedTrainingModel.value)} model trained with ${dataset.name}`;

  const requestPayload = {
    dataset_name: dataset.name,
    display_name: safeModelName,
    model_type: normalizeModelType(selectedTrainingModel.value),
    framework: requestConfig.framework,
    data_config: requestDataConfig,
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
    const response = await axios.post(
      `${API_BASE_URL}/train-intent/`,
      requestPayload,
      apiRequestConfig
    );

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
      `Failed to start training for "${currentSession.value.modelName}". Please check configuration and try again.`,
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
      const response = await axios.get(
        `${API_BASE_URL}/train-intent/status/${taskId}`,
        apiRequestConfig
      );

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
    const response = await axios.post(
      `${API_BASE_URL}/train-intent/cancel/${encodeURIComponent(taskId)}`,
      {},
      apiRequestConfig
    );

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
    await alertDialog("Unable to cancel training task right now. Please try again.", {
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
  const modelName = model.display_name
    ? model.display_name
    : `${getModelTypeLabel(model.model_type)} ${model.model_id}`;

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

  if (deletingModelId.value === model.model_id) {
    return;
  }

  deletingModelId.value = model.model_id;

  try {
    await axios.delete(
      `${API_BASE_URL}/models/${model.model_id}/`,
      apiRequestConfig
    );
    try {
      await purgeChatHistoryForModel(API_BASE_URL, model.model_id);
    } catch (cleanupError) {
      console.warn("Failed to remove related chat history after model delete.", cleanupError);
    }

    trainedModels.value = trainedModels.value.filter(
      (trainedModel) => trainedModel.model_id !== model.model_id
    );
    await alertDialog(`Model "${modelName}" deleted successfully.`, {
      title: "Delete Model",
      variant: "success",
    });
  } catch (error) {
    console.error("Error deleting model:", error);
    await alertDialog(`Failed to delete model "${modelName}".`, {
      title: "Delete Model",
      variant: "error",
    });
  } finally {
    deletingModelId.value = null;
  }
}

function goToModelDetail(modelId) {
  router.push(`/model/${modelId}`);
}

function goToChatWithModel(model) {
  const modelId = String(model?.model_id ?? "").trim();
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

// onUnmounted(() => clearInterval(intervalId.value));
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
  min-height: 0;
  height: 100%;
  overflow-y: auto;
}

.training-page {
  min-height: 100%;
}

/* Spinner Animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 3px solid rgba(22, 101, 52, 0.2); /* Light green */
  border-top-color: #166534; /* Dark Green */
  animation: spin 0.9s linear infinite;
  vertical-align: middle;
  margin-left: 0.75rem;
}
.training-progress-overlay {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.44);
  display: grid;
  place-items: center;
  z-index: 2100;
  padding: 14px;
}

.training-progress-popup {
  width: min(560px, 100%);
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.22);
  padding: 1rem 1rem 0.95rem;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.training-progress-popup-head h2 {
  margin: 0;
  color: #111827;
  font-size: clamp(1.08rem, 0.35vw + 0.98rem, 1.24rem);
  font-weight: 700;
  line-height: 1.3;
}

.training-progress-popup-stage {
  margin: 0.48rem 0 0.82rem;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.4;
}

.training-progress-popup-stage.info {
  color: #1e40af;
}

.training-progress-popup-stage.success {
  color: #14532d;
}

.training-progress-popup-stage.warning {
  color: #b45309;
}

.training-progress-popup-stage.error {
  color: #991b1b;
}

.training-progress-stepper {
  position: relative;
  margin-top: 2px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: start;
  gap: 0;
}

.training-progress-stepper-line,
.training-progress-stepper-line-active {
  position: absolute;
  top: 10px;
  left: 0;
  height: 2px;
  border-radius: 999px;
}

.training-progress-stepper-line {
  width: 100%;
  background: #d1d5db;
}

.training-progress-stepper-line-active {
  width: 0;
  background: linear-gradient(90deg, #15803d, #22c55e);
  transition: width 0.28s ease;
}

.training-progress-stepper.error .training-progress-stepper-line-active {
  background: linear-gradient(90deg, #f59e0b, #ef4444);
}

.training-progress-stepper.warning .training-progress-stepper-line-active {
  background: linear-gradient(90deg, #f59e0b, #f97316);
}

.training-progress-stepper-item {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.training-progress-stepper-dot {
  width: 22px;
  height: 22px;
  border-radius: 999px;
  border: 2px solid #cbd5e1;
  background: #ffffff;
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  transition: all 0.2s ease;
}

.training-progress-stepper-item.is-active .training-progress-stepper-dot {
  border-color: #16a34a;
  box-shadow: 0 0 0 4px rgba(22, 163, 74, 0.16);
}

.training-progress-stepper-item.is-complete .training-progress-stepper-dot {
  border-color: #16a34a;
  background: #16a34a;
}

.training-progress-stepper-item.is-error .training-progress-stepper-dot {
  border-color: #ef4444;
  background: #ef4444;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.16);
}

.training-progress-stepper-item.is-warning .training-progress-stepper-dot {
  border-color: #f59e0b;
  background: #f59e0b;
  box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.16);
}

.training-progress-stepper-label {
  font-size: 0.76rem;
  line-height: 1.2;
  text-align: center;
  color: #94a3b8;
  font-weight: 600;
  white-space: nowrap;
}

.training-progress-stepper-item.is-active .training-progress-stepper-label,
.training-progress-stepper-item.is-complete .training-progress-stepper-label {
  color: #166534;
}

.training-progress-stepper-item.is-error .training-progress-stepper-label {
  color: #b91c1c;
}

.training-progress-stepper-item.is-warning .training-progress-stepper-label {
  color: #b45309;
}

.training-progress-meta {
  margin-top: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.training-progress-meta-line {
  margin: 0;
  color: #374151;
  font-size: 0.92rem;
  line-height: 1.45;
  word-break: break-word;
  font-weight: 400;
}

.training-progress-actions {
  margin-top: 0.95rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
}

.trained-models-inline-section {
  margin: 0 0 2rem;
}

.trained-models-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 0.75rem;
}

.trained-model-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.2s ease-in-out;
  display: flex;
  flex-direction: column;
  cursor: pointer;
}

.trained-model-card:hover,
.trained-model-card:focus-visible {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.07),
    0 4px 6px -2px rgba(0, 0, 0, 0.04);
  outline: none;
}

.trained-model-card h3 {
  margin-top: 0;
  margin-bottom: 0.5rem;
  color: #166534;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: 1.4;
  word-break: break-word;
}

.trained-model-card p {
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
  line-height: 1.4;
  color: #4b5563;
}

.trained-model-card p strong {
  color: #374151;
}

.trained-model-actions {
  margin-top: auto;
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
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

.trained-model-actions .model-action-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.empty-trained-models-message {
  padding: 2rem;
  border: 1px dashed #d1d5db;
  border-radius: 0.5rem;
  background-color: #f9fafb;
  color: #6b7280;
  font-size: 0.9rem;
  text-align: center;
}

.skeleton-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 0.75rem;
}

.skeleton-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.25rem;
  background-color: #f9fafb;
}

.skeleton-line {
  height: 0.68rem;
  border-radius: 0.35rem;
  margin-bottom: 0.5rem;
  background: linear-gradient(90deg, #eceff3 25%, #f4f6f8 37%, #eceff3 63%);
  background-size: 400% 100%;
  animation: skeleton-shimmer 1.2s ease infinite;
}

.skeleton-line.title {
  height: 0.92rem;
  width: 70%;
}

.skeleton-line.text.short {
  width: 58%;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: 0 0;
  }
}

/* Training Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(17, 24, 39, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}
.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem 2rem;
  width: 100%;
  max-width: 700px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
.modal-header {
  margin-bottom: 1.5rem;
}
.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
}
.modal-body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.advanced-config-toggle-wrap {
  margin-top: -0.15rem;
}

.advanced-config-toggle {
  width: 100%;
  min-height: 46px;
  border: 1px solid #d1d5db;
  border-radius: 0.7rem;
  background: #ffffff;
  color: #111827;
  padding: 0.58rem 0.78rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease,
    background-color 0.15s ease, color 0.15s ease;
}

.advanced-config-toggle-main {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.advanced-config-leading {
  color: #6b7280;
  font-size: 1rem;
  flex-shrink: 0;
}

.advanced-config-toggle-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.advanced-config-toggle:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.advanced-config-toggle.open {
  border-color: #166534;
  background: #f0fdf4;
}

.advanced-config-toggle.open .advanced-config-leading {
  color: #166534;
}

.advanced-config-toggle:focus-visible {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.15);
}

.advanced-config-toggle-state {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 68px;
  height: 26px;
  padding: 0 0.55rem;
  border-radius: 999px;
  border: 1px solid #d1d5db;
  background: #f9fafb;
  color: #6b7280;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1;
}

.advanced-config-toggle-state.active {
  border-color: #86efac;
  background: #dcfce7;
  color: #166534;
}

.advanced-config-chevron {
  color: #6b7280;
  font-size: 1.05rem;
  transition: transform 0.15s ease, color 0.15s ease;
  flex-shrink: 0;
}

.advanced-config-toggle.open .advanced-config-chevron {
  transform: rotate(180deg);
  color: #166534;
}

.hyperparameter-panel {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background: #f9fafb;
  padding: 1rem;
}

.hyperparameter-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
}

.hyperparameter-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem 1rem;
}

.config-section-title {
  grid-column: 1 / -1;
  margin: 0.15rem 0 0.1rem;
  padding-top: 0.35rem;
  border-top: 1px dashed #d1d5db;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: #166534;
}

.config-section-title:first-child {
  border-top: 0;
  padding-top: 0;
}

.form-group.compact {
  margin-bottom: 0;
}

.form-group.compact label {
  display: inline-block;
  margin-bottom: 0.3rem;
}

.modal-footer {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* Page Header & General Button Styles */
.training-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, clamp(260px, 30vw, 560px)) minmax(0, 1fr);
  align-items: center;
  gap: clamp(10px, 1.2vw, 16px);
  margin-bottom: 16px;
  border-bottom: 1px solid #e5e7eb; /* A light grey underline */
  padding-bottom: 14px;
}

.training-header h1 {
  margin: 0;
  color: #166534;
  font-size: clamp(1.45rem, 0.65vw + 1.2rem, 2rem);
  font-weight: 700;
  line-height: 1.15;
  flex-shrink: 0;
}

.header-search {
  width: 100%;
  min-width: 0;
  --search-height: clamp(34px, calc(30px + 0.8vw), 44px);
  --search-icon-size: clamp(15px, calc(13px + 0.35vw), 18px);
  --search-icon-pad-start: clamp(9px, calc(8px + 0.35vw), 12px);
  --search-input-pad-start: clamp(8px, calc(7px + 0.3vw), 12px);
  --search-input-pad-end: clamp(9px, calc(8px + 0.4vw), 14px);
  --search-font-size: clamp(0.86rem, calc(0.78rem + 0.22vw), 0.96rem);
}

.header-search-field {
  width: 100%;
  height: var(--search-height);
  min-height: 36px;
  border: 1px solid #d1d5db;
  border-radius: 999px;
  background: #ffffff;
  display: flex;
  align-items: center;
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.header-search-icon {
  width: auto;
  min-width: 0;
  height: 100%;
  padding-left: var(--search-icon-pad-start);
  color: #9ca3af;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.header-search-icon svg {
  width: var(--search-icon-size);
  height: var(--search-icon-size);
}

.header-search-input {
  width: 100%;
  height: 100%;
  border: none;
  padding: 0 var(--search-input-pad-end) 0 var(--search-input-pad-start);
  font-size: var(--search-font-size);
  color: #111827;
  background: transparent;
}

.header-search-input::placeholder {
  color: #9ca3af;
}

.header-search-field:focus-within {
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.15);
}

.header-search-input:focus {
  outline: none;
}

.header-action-slot {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.65rem;
  min-width: 220px;
  flex-shrink: 0;
}

.model-type-filter {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.filter-trigger {
  min-height: 42px;
  padding: 0 0.9rem;
  width: max-content;
  max-width: min(360px, calc(100vw - 48px));
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  background: #ffffff;
  color: #374151;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.filter-trigger-text {
  display: block;
  white-space: nowrap;
}

.filter-trigger i {
  color: #6b7280;
  font-size: 1.05rem;
  transition: transform 0.15s ease, color 0.15s ease;
}

.filter-trigger.open i {
  transform: rotate(180deg);
}

.filter-trigger:hover {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.filter-trigger:hover i {
  color: #15803d;
}

.filter-trigger:focus-visible {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.15);
}

.filter-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 8px);
  z-index: 45;
  width: max-content;
  min-width: 100%;
  max-width: min(420px, calc(100vw - 48px));
  background: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  padding: 6px;
  box-shadow: 0 10px 22px rgba(15, 23, 42, 0.12);
}

.filter-option {
  width: 100%;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #1f2937;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 8px 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.filter-option-label {
  white-space: nowrap;
}

.filter-option-check {
  font-size: 1rem;
  color: #166534;
  opacity: 0;
}

.filter-option-check.visible {
  opacity: 1;
}

.filter-option:hover,
.filter-option:focus-visible {
  background: #e5e7eb;
  outline: none;
}

/* Button styles used within the header and elsewhere */
.primary-action-button,
.secondary-action-button,
.danger-action-button {
  background-color: #166534; /* Default to primary green */
  color: white;
  min-height: 42px;
  padding: 0 1.25rem;
  border-radius: 0.375rem;
  border: 1px solid transparent;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease-in-out;
}

.secondary-action-button {
  background-color: #ffffff;
  color: #374151;
  border-color: #d1d5db;
}

.danger-action-button {
  background-color: #ffffff;
  color: #b91c1c;
  border-color: #fecaca;
}

.danger-action-button:hover,
.danger-action-button:focus-visible {
  background-color: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.danger-action-button:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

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
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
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

@media (max-width: 1280px) and (min-width: 981px) {
  .training-header {
    grid-template-columns: minmax(0, 1fr) minmax(220px, 1fr) auto;
  }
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

  .hyperparameter-grid {
    grid-template-columns: 1fr;
  }

  .training-header {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-start;
  }

  .header-search {
    order: 2;
    width: 100%;
  }

  .header-action-slot {
    order: 3;
    width: 100%;
    min-width: 0;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 0.6rem;
  }

  .model-type-filter {
    width: auto;
  }

  .filter-trigger {
    width: max-content;
    max-width: 100%;
  }

  .filter-menu {
    max-width: 100%;
  }

  .training-progress-stepper-label {
    font-size: 0.7rem;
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

@media (max-width: 480px) {
  .header-search {
    --search-height: 36px;
    --search-icon-size: 16px;
    --search-icon-pad-start: 10px;
    --search-input-pad-start: 8px;
    --search-input-pad-end: 10px;
  }
}
</style>
