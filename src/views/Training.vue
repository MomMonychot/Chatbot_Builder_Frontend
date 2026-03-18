<!-- File: src/views/Training.vue | Purpose: Training page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <div class="page-header training-header">
          <h1>Training Models</h1>
          <div class="header-search">
            <div class="training-search-controls">
              <HeaderSearchField v-model="trainedModelSearchQuery" aria-label="Search training models"
                placeholder="Search trained models" :show-leading-icon="false" :show-trailing-search-button="true"
                trailing-button-aria-label="Search training models" />
            </div>
          </div>
          <div class="header-action-slot">
            <div ref="trainedModelFilterDropdownRef" class="model-type-filter">
              <button type="button" class="filter-trigger" :class="{ open: isTrainedModelFilterMenuOpen }"
                aria-haspopup="listbox" :aria-expanded="isTrainedModelFilterMenuOpen"
                @click="toggleTrainedModelFilterMenu">
                <span class="filter-trigger-text">
                  {{ selectedTrainedModelFilterLabel }}
                </span>
                <i class="mdi mdi-chevron-down" aria-hidden="true" />
              </button>

              <div v-if="isTrainedModelFilterMenuOpen" class="filter-menu" role="listbox">
                <button v-for="option in trainedModelFilterOptions" :key="option.value" type="button"
                  class="filter-option" @click.stop="selectTrainedModelFilter(option.value)">
                  <span class="filter-option-label">{{ option.label }}</span>
                  <i class="mdi mdi-check filter-option-check"
                    :class="{ visible: option.value === trainedModelTypeFilter }" aria-hidden="true" />
                </button>
              </div>
            </div>
            <button class="primary-action-button" @click="openTrainingModal">
              Start New Training
            </button>
          </div>
        </div>
        <div class="content-wrapper">
          <div class="training-page">
            <section class="trained-models-inline-section" aria-label="Trained models">
              <div v-if="isLoadingModels" class="skeleton-container skeleton-row-container">
                <div v-for="n in 4" :key="n" class="skeleton-card skeleton-row-card">
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line text"></div>
                  <div class="skeleton-line text short"></div>
                </div>
              </div>
              <div v-else-if="trainedModelsLoadError" class="empty-trained-models-message">
                <p>{{ trainedModelsLoadError }}</p>
                <button type="button" class="retry-load-button" @click="fetchTrainedModels">
                  Retry
                </button>
              </div>
              <div v-else-if="trainedModels.length === 0" class="empty-trained-models-message">
                No models trained yet. Start a new training session to begin.
              </div>
              <div v-else class="trained-model-rows">
                <div class="trained-model-row-block">
                  <div class="trained-model-row-head" :class="{ collapsed: isTrainedModelsHidden }">
                    <button type="button" class="row-title-button" @click="toggleTrainedModelsVisibility"
                      :aria-expanded="String(!isTrainedModelsHidden)" aria-controls="trained-models-content">
                      <h2>Trained Models</h2>
                    </button>
                    <div class="trained-model-row-head-actions">
                    <button type="button" class="row-sort-button" :title="`Sort by date: ${selectedTrainedModelSortLabel}`"
                      v-if="!isTrainedModelsHidden"
                      :aria-label="`Sort by date (${selectedTrainedModelSortLabel}). Click to switch.`"
                      @click.stop="toggleTrainedModelDateSort">
                        <i class="mdi"
                          :class="trainedModelDateSort === 'newest'
                            ? 'mdi-sort-descending'
                            : 'mdi-sort-ascending'" aria-hidden="true" />
                      </button>
                      <span v-if="!isTrainedModelsHidden" class="trained-model-row-count">{{ filteredTrainedModels.length }}</span>
                      <button type="button" class="row-collapse-button" @click="toggleTrainedModelsVisibility"
                        :aria-label="isTrainedModelsHidden ? 'Show trained models' : 'Hide trained models'"
                        :aria-expanded="String(!isTrainedModelsHidden)" aria-controls="trained-models-content">
                        <i class="mdi" :class="isTrainedModelsHidden ? 'mdi-chevron-right' : 'mdi-chevron-down'" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div v-if="!isTrainedModelsHidden && filteredTrainedModels.length === 0" id="trained-models-content"
                    class="empty-trained-models-message inline-empty">
                    No training models match your search.
                  </div>
                  <div v-else-if="!isTrainedModelsHidden" id="trained-models-content" class="trained-model-row-scroller"
                    @wheel="handleModelRowWheel">
                    <div class="trained-model-row-track">
                      <article v-for="(model, index) in filteredTrainedModels"
                        :key="resolveModelId(model) || `model-${index}`" class="trained-model-card row-card" tabindex="0"
                        @click="goToModelDetail(model)" @keydown.enter="goToModelDetail(model)"
                        @keydown.space.prevent="goToModelDetail(model)">
                        <h3 v-if="model.display_name" class="trained-model-name" :title="model.display_name">
                          {{ model.display_name }}
                        </h3>
                        <h3 v-else class="trained-model-name"
                          :title="`${getModelTypeLabel(model.model_type)} ${resolveModelId(model)}`">
                          {{ getModelTypeLabel(model.model_type) }} {{ resolveModelId(model) }}
                        </h3>
                        <p class="trained-model-dataset-line">
                          <strong>Dataset:</strong>
                          <span class="trained-model-dataset-value" :title="model.dataset_name">
                            {{ model.dataset_name }}
                          </span>
                        </p>
                        <p>
                          <strong>Created:</strong>
                          {{ new Date(model.updated_at).toLocaleString() }}
                        </p>
                        <div class="trained-model-actions">
                          <button type="button" class="model-action-button action icon-only-button"
                            @click.stop="goToChatWithModel(model)" @keydown.enter.stop @keydown.space.stop
                            aria-label="Open in chat" data-tooltip="Chat">
                            <AppIcon name="chat" />
                          </button>
                          <button type="button" class="model-action-button delete icon-only-button"
                            :disabled="deletingModelId === resolveModelId(model)" @click.stop="deleteModel(model)"
                            @keydown.enter.stop @keydown.space.stop aria-label="Delete model" data-tooltip="Delete">
                            <AppIcon name="delete" />
                          </button>
                        </div>
                      </article>
                    </div>
                  </div>
                </div>
                <div class="trained-model-row-block recently-used-block">
                  <div class="trained-model-row-head" :class="{ collapsed: isRecentlyUsedHidden }">
                    <button type="button" class="row-title-button" @click="toggleRecentlyUsedVisibility"
                      :aria-expanded="String(!isRecentlyUsedHidden)" aria-controls="recently-used-content">
                      <h2>Recently Used</h2>
                    </button>
                    <div class="trained-model-row-head-actions">
                      <span v-if="!isRecentlyUsedHidden" class="trained-model-row-count">{{ recentlyUsedTotalCount }}</span>
                      <button v-if="!isRecentlyUsedHidden" type="button" class="secondary-action-button compact"
                        :disabled="recentlyUsedTotalCount === 0" @click="clearRecentlyUsedModels">
                        Clear
                      </button>
                      <button type="button" class="row-collapse-button" @click="toggleRecentlyUsedVisibility"
                        :aria-label="isRecentlyUsedHidden ? 'Show recently used models' : 'Hide recently used models'"
                        :aria-expanded="String(!isRecentlyUsedHidden)" aria-controls="recently-used-content">
                        <i class="mdi" :class="isRecentlyUsedHidden ? 'mdi-chevron-right' : 'mdi-chevron-down'" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div v-if="!isRecentlyUsedHidden && recentlyUsedModels.length === 0" id="recently-used-content"
                    class="empty-trained-models-message inline-empty">
                    No recently used models yet.
                  </div>
                  <div v-else-if="!isRecentlyUsedHidden" id="recently-used-content" class="trained-model-row-scroller"
                    @wheel="handleModelRowWheel">
                    <div class="trained-model-row-track">
                      <article v-for="(model, index) in recentlyUsedModels"
                        :key="resolveModelId(model) || `recent-model-${index}`" class="trained-model-card row-card recently-used-card"
                        tabindex="0" @click="goToModelDetail(model)" @keydown.enter="goToModelDetail(model)"
                        @keydown.space.prevent="goToModelDetail(model)">
                        <h3 v-if="model.display_name" class="trained-model-name" :title="model.display_name">
                          {{ model.display_name }}
                        </h3>
                        <h3 v-else class="trained-model-name"
                          :title="`${getModelTypeLabel(model.model_type)} ${resolveModelId(model)}`">
                          {{ getModelTypeLabel(model.model_type) }} {{ resolveModelId(model) }}
                        </h3>
                        <p class="trained-model-dataset-line">
                          <strong>Dataset:</strong>
                          <span class="trained-model-dataset-value" :title="model.dataset_name">
                            {{ model.dataset_name }}
                          </span>
                        </p>
                        <p>
                          <strong>Created:</strong>
                          {{ new Date(model.updated_at).toLocaleString() }}
                        </p>
                        <div class="trained-model-actions">
                          <button type="button" class="model-action-button action icon-only-button"
                            @click.stop="goToChatWithModel(model)" @keydown.enter.stop @keydown.space.stop
                            aria-label="Open in chat" data-tooltip="Chat">
                            <AppIcon name="chat" />
                          </button>
                          <button type="button" class="model-action-button delete icon-only-button"
                            :disabled="deletingModelId === resolveModelId(model)" @click.stop="deleteModel(model)"
                            @keydown.enter.stop @keydown.space.stop aria-label="Delete model" data-tooltip="Delete">
                            <AppIcon name="delete" />
                          </button>
                        </div>
                      </article>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section v-if="trainingJobs.length > 0" class="training-jobs-section" aria-label="Training jobs">
              <div class="training-jobs-head" :class="{ collapsed: isTrainingInfoHidden }">
                <button type="button" class="row-title-button" @click="toggleTrainingInfoVisibility"
                  :aria-expanded="String(!isTrainingInfoHidden)" aria-controls="training-info-content">
                  <h2>{{ trainingJobsSectionTitle }}</h2>
                </button>
                <div class="training-jobs-head-actions">
                  <button v-if="!isTrainingInfoHidden && completedJobsCount > 0 && hasActiveTrainingJobs" type="button"
                    class="secondary-action-button compact" @click="clearCompletedTrainingJobs">
                    Clear Completed
                  </button>
                  <button v-if="!isTrainingInfoHidden && !hasActiveTrainingJobs" type="button"
                    class="secondary-action-button compact"
                    @click="clearTrainingJobsHistory">
                    Clear History
                  </button>
                  <button type="button" class="row-collapse-button" @click="toggleTrainingInfoVisibility"
                    :aria-label="isTrainingInfoHidden ? 'Show training information' : 'Hide training information'"
                    :aria-expanded="String(!isTrainingInfoHidden)" aria-controls="training-info-content">
                    <i class="mdi" :class="isTrainingInfoHidden ? 'mdi-chevron-right' : 'mdi-chevron-down'" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div v-if="!isTrainingInfoHidden" id="training-info-content" class="training-jobs-table-wrap">
                <table class="training-jobs-table">
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Dataset</th>
                      <th>Status</th>
                      <th>Progress</th>
                      <th>Elapsed</th>
                      <th>Started</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template v-for="job in orderedTrainingJobs" :key="job.localId">
                      <tr>
                        <td>
                          <span class="job-model-name-ellipsis" :title="job.modelName || '-'">
                            {{ job.modelName || "-" }}
                          </span>
                        </td>
                        <td :title="job.datasetName">{{ job.datasetName || "-" }}</td>
                        <td>
                          <div class="job-status-stack">
                            <span class="job-state-chip" :class="`state-${job.state}`">
                              {{ getJobStateLabel(job.state) }}
                            </span>
                            <span v-if="shouldShowInlineJobStage(job)" class="job-stage-line" :title="formatJobStage(job)">
                              {{ formatJobStage(job) }}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div class="job-progress-stack">
                            <span class="job-progress-value">{{ formatJobProgress(job.progress) }}</span>
                            <span class="job-progress-line">
                              <span class="job-progress-line-fill"
                                :style="{ width: `${normalizeJobProgress(job.progress)}%` }" />
                            </span>
                          </div>
                        </td>
                        <td>{{ formatElapsedLabel(job.elapsedSeconds) }}</td>
                        <td>{{ formatJobStart(job.startedAt) }}</td>
                        <td>
                          <div class="job-actions">
                            <button type="button" class="secondary-action-button compact"
                              @click="toggleJobDetails(job.localId)">
                              {{ isJobDetailsOpen(job.localId) ? "Hide" : "Details" }}
                            </button>
                            <button v-if="isTrainingJobActive(job)" type="button"
                              class="secondary-action-button compact danger-action-button"
                              :disabled="!job.taskId" @click="cancelTrainingJob(job.localId)">
                              {{ job.state === "canceling" ? "Canceling..." : "Cancel" }}
                            </button>
                            <button v-else type="button"
                              class="secondary-action-button compact job-remove-button"
                              @click="removeTrainingJob(job.localId)">
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                      <tr v-if="isJobDetailsOpen(job.localId)" class="job-details-row">
                        <td colspan="7">
                          <div class="job-details-panel">
                            <div class="training-progress-stepper" :class="getJobStepperToneClass(job)">
                              <span class="training-progress-stepper-line" />
                              <span class="training-progress-stepper-line-active"
                                :style="{ width: `${getJobStepLineWidth(job)}%` }" />
                              <div v-for="(step, stepIndex) in getJobStepItems(job)"
                                :key="`${job.localId}-${stepIndex}`"
                                class="training-progress-stepper-item"
                                :class="{
                                  'is-active': step.status === 'active',
                                  'is-complete': step.status === 'complete',
                                  'is-error': step.status === 'error',
                                  'is-warning': step.status === 'warning',
                                }">
                                <span class="training-progress-stepper-dot">
                                  <i v-if="step.status === 'complete'" class="mdi mdi-check" aria-hidden="true" />
                                  <i v-else-if="step.status === 'error'" class="mdi mdi-close" aria-hidden="true" />
                                  <i v-else-if="step.status === 'warning'" class="mdi mdi-alert" aria-hidden="true" />
                                </span>
                                <span class="training-progress-stepper-label">{{ step.label }}</span>
                              </div>
                            </div>
                            <div class="job-details-meta">
                              <p class="job-details-meta-line"><strong>Task ID:</strong> {{ job.taskId || "-" }}</p>
                              <p v-if="job.error" class="job-details-meta-line error"><strong>Error:</strong> {{ job.error }}</p>
                            </div>
                            <div v-if="Array.isArray(job.history) && job.history.length > 0" class="job-history-block">
                              <p class="job-history-title">Timeline</p>
                              <ul class="job-history-list">
                                <li v-for="(entry, entryIndex) in job.history" :key="`${job.localId}-hist-${entryIndex}`">
                                  <span class="job-history-time">{{ formatHistoryTime(entry.at) }}</span>
                                  <span class="job-history-text">{{ entry.stage || getJobStateLabel(entry.state) }}</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
            </section>

            <TrainingConfigModal :visible="showModal" :model-name="modelName"
              :selected-training-model="selectedTrainingModel" :selected-dataset="selectedDataset" :datasets="datasets"
              :training-config="trainingConfig" :training-model-options="trainingModelOptions"
              :show-advanced-training-config="showAdvancedTrainingConfig" @close="closeModal" @start="startTraining"
              @model-name-input="handleModelNameInput" @model-change="handleTrainingModelChange"
              @update:model-name="modelName = $event" @update:selected-training-model="selectedTrainingModel = $event"
              @update:selected-dataset="selectedDataset = $event"
              @update:show-advanced-training-config="showAdvancedTrainingConfig = $event" />
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>

<script setup>
/**
 * Purpose: Training page controller (new training, model cards, and training information table).
 * Used by: Route `/training`.
 * Created for: Manage end-to-end training lifecycle and persist training/recent-use state.
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import TrainingConfigModal from "../components/training/TrainingConfigModal.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import {
  clearTrainingJobsApi,
  cancelTrainingApi,
  deleteTrainingJobApi,
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainingConfigDefaultsApi,
  fetchTrainingJobsApi,
  fetchTrainingStatusApi,
  fetchTrainedModelsApi,
  startTrainingApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_SGD,
  MODEL_TYPE_XLMR,
  getModelTypeLabel,
} from "../composables/modelType";
import {
  classifyTrainedModelFamily,
  createDefaultModelName as createDefaultTrainingModelName,
  createEmptyTrainingPreset,
  getModelUpdatedTimestamp,
  normalizeTrainingPresetCollection,
  sanitizeModelName as sanitizeTrainingModelName,
  resolveModelId,
} from "../composables/trainingModelUtils";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import {
  CHAT_MODEL_SELECTION_STORAGE_KEY,
  MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
  RECENTLY_USED_MODELS_STORAGE_KEY,
} from "../composables/storageKeys";
import {
  readLocalStorageJson,
  readSessionStorageJson,
  writeLocalStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import {
  TRAINING_ACTIVE_STATES,
  TRAINING_TERMINAL_STATES,
  formatElapsedLabel,
  formatHistoryTime,
  formatJobProgress,
  formatJobStage,
  formatJobStart,
  getJobStateLabel,
  getJobStepItems,
  getJobStepLineWidth,
  getJobStepperToneClass,
  isTrainingJobActive,
  normalizeJobProgress,
  shouldShowInlineJobStage,
} from "../composables/trainingJobUtils";
// MAX_RECENTLY_USED_MODELS: Local state/helper used by this page.
const MAX_RECENTLY_USED_MODELS = 20;

// router: Router instance used for navigation actions.
const router = useRouter();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog } = useAppDialog();

// Main page state: datasets, trained models, and training modal controls.
const datasets = ref([]);
// trainedModels: Reactive state bound to template behavior.
const trainedModels = ref([]);
// showModal: Reactive state bound to template behavior.
const showModal = ref(false);
// modelName: Reactive state bound to template behavior.
const modelName = ref("");
// selectedDataset: Reactive state bound to template behavior.
const selectedDataset = ref("");
// isLoadingModels: Reactive state bound to template behavior.
const isLoadingModels = ref(true);
// trainedModelsLoadError: Reactive state bound to template behavior.
const trainedModelsLoadError = ref("");
// trainedModelSearchQuery: Reactive state bound to template behavior.
const trainedModelSearchQuery = ref("");
// deletingModelId: Reactive state bound to template behavior.
const deletingModelId = ref(null);

// selectedTrainingModel: Reactive state bound to template behavior.
const selectedTrainingModel = ref(MODEL_TYPE_SGD);
// showAdvancedTrainingConfig: Reactive state bound to template behavior.
const showAdvancedTrainingConfig = ref(false);
// isModelNameDirty: Reactive state bound to template behavior.
const isModelNameDirty = ref(false);
// autoGeneratedModelName: Reactive state bound to template behavior.
const autoGeneratedModelName = ref("");
// trainedModelTypeFilter: Reactive state bound to template behavior.
const trainedModelTypeFilter = ref("all");
// trainedModelDateSort: Reactive state bound to template behavior.
const trainedModelDateSort = ref("newest");
// isTrainedModelFilterMenuOpen: Reactive state bound to template behavior.
const isTrainedModelFilterMenuOpen = ref(false);
// trainedModelFilterDropdownRef: Reactive state bound to template behavior.
const trainedModelFilterDropdownRef = ref(null);
// trainingJobs: Reactive state bound to template behavior.
const trainingJobs = ref([]);
// expandedTrainingJobIds: Reactive state bound to template behavior.
const expandedTrainingJobIds = ref([]);
// trainingJobPollers: Local value/helper used by this page.
const trainingJobPollers = new Map();
// trainingElapsedTickerId: Reactive state bound to template behavior.
const trainingElapsedTickerId = ref(null);
// recentlyUsedModelIds: Reactive state bound to template behavior.
const recentlyUsedModelIds = ref([]);
// isTrainedModelsHidden: Reactive state bound to template behavior.
const isTrainedModelsHidden = ref(false);
// isRecentlyUsedHidden: Reactive state bound to template behavior.
const isRecentlyUsedHidden = ref(false);
// isTrainingInfoHidden: Reactive state bound to template behavior.
const isTrainingInfoHidden = ref(false);

// Select options for training model family and trained-model filter.
const trainingModelOptions = [
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_XLMR, label: "XLM-R" },
];

// trainedModelFilterOptions: Constant options/config data for this page.
const trainedModelFilterOptions = [
  { value: "all", label: "All Models" },
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_XLMR, label: "XLM-R" },
];

// selectedTrainedModelFilterLabel: Computed value derived from reactive state.
const selectedTrainedModelFilterLabel = computed(() => {
  const active = trainedModelFilterOptions.find(
    (option) => option.value === trainedModelTypeFilter.value
  );
  return active ? active.label : "All Models";
});

// selectedTrainedModelSortLabel: Computed value derived from reactive state.
const selectedTrainedModelSortLabel = computed(() => {
  return trainedModelDateSort.value === "oldest" ? "Oldest" : "Newest";
});

// Backend defaults normalized into editable config presets per model family.
const trainingConfigPresets = ref({
  [MODEL_TYPE_SGD]: createEmptyTrainingPreset(MODEL_TYPE_SGD),
  [MODEL_TYPE_XLMR]: createEmptyTrainingPreset(MODEL_TYPE_XLMR),
});

// applyBackendTrainingConfigPresets: Helper function used by this page.
const applyBackendTrainingConfigPresets = (payload) => {
  trainingConfigPresets.value = normalizeTrainingPresetCollection(payload);
};

// fetchTrainingConfigPresets: Async helper function used by this page.
const fetchTrainingConfigPresets = async () => {
  try {
    const response = await fetchTrainingConfigDefaultsApi({ timeout: 12000 });
    applyBackendTrainingConfigPresets(response?.data?.data);
  } catch (error) {
    console.error("Error fetching training config defaults:", error);
    applyBackendTrainingConfigPresets({});
  }
};

// cloneTrainingPreset: Helper function used by this page.
const cloneTrainingPreset = (modelKey) =>
  JSON.parse(
    JSON.stringify(
      trainingConfigPresets.value[modelKey] || trainingConfigPresets.value[MODEL_TYPE_SGD]
    )
  );

// trainingConfig: Reactive state bound to template behavior.
const trainingConfig = ref(cloneTrainingPreset(MODEL_TYPE_SGD));

// Trained model list filtered by type/search and sorted by selected date order.
const filteredTrainedModels = computed(() => {
  const query = trainedModelSearchQuery.value.trim().toLowerCase();
  const filtered = trainedModels.value.filter((model) => {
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

  const sorted = [...filtered].sort((left, right) => {
    const leftTime = getModelUpdatedTimestamp(left);
    const rightTime = getModelUpdatedTimestamp(right);
    if (trainedModelDateSort.value === "oldest") {
      return leftTime - rightTime;
    }
    return rightTime - leftTime;
  });

  return sorted;
});

// filteredTrainedModelIdSet: Computed value derived from reactive state.
const filteredTrainedModelIdSet = computed(
  () => new Set(filteredTrainedModels.value.map((model) => resolveModelId(model)).filter(Boolean))
);

// recentlyUsedModels: Computed value derived from reactive state.
const recentlyUsedModels = computed(() => {
  if (recentlyUsedModelIds.value.length === 0 || trainedModels.value.length === 0) {
    return [];
  }

  const modelsById = new Map(
    trainedModels.value
      .map((model) => [resolveModelId(model), model])
      .filter(([id]) => Boolean(id))
  );

  return recentlyUsedModelIds.value
    .map((modelId) => modelsById.get(modelId))
    .filter((model) => model && filteredTrainedModelIdSet.value.has(resolveModelId(model)));
});

// recentlyUsedTotalCount: Computed value derived from reactive state.
const recentlyUsedTotalCount = computed(() => recentlyUsedModelIds.value.length);

// Training information table metadata and ordering.
const trainingJobsSectionTitle = "Training Information";

// orderedTrainingJobs: Computed value derived from reactive state.
const orderedTrainingJobs = computed(() => {
  return [...trainingJobs.value].sort((left, right) => {
    const leftStartedAt = Number(left?.startedAt || 0);
    const rightStartedAt = Number(right?.startedAt || 0);
    return rightStartedAt - leftStartedAt;
  });
});

// hasActiveTrainingJobs: Computed value derived from reactive state.
const hasActiveTrainingJobs = computed(() =>
  trainingJobs.value.some((job) => isTrainingJobActive(job))
);

// completedJobsCount: Computed value derived from reactive state.
const completedJobsCount = computed(
  () =>
    trainingJobs.value.filter((job) =>
      TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase())
    ).length
);

// Local job id generator for UI tracking before backend task id is returned.
const createJobLocalId = () =>
  `job_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

// isJobDetailsOpen: Helper function used by this page.
const isJobDetailsOpen = (localId) => expandedTrainingJobIds.value.includes(localId);

// toggleJobDetails: Helper function used by this page.
const toggleJobDetails = (localId) => {
  if (!localId) return;
  if (isJobDetailsOpen(localId)) {
    expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
      (id) => id !== localId
    );
    return;
  }
  expandedTrainingJobIds.value = [...expandedTrainingJobIds.value, localId];
};

// getTrainingJob: Helper function used by this page.
const getTrainingJob = (localId) =>
  trainingJobs.value.find((job) => job.localId === localId);

// Polling lifecycle helpers for active training jobs.
const stopJobPolling = (localId) => {
  const pollerId = trainingJobPollers.get(localId);
  if (pollerId) {
    clearInterval(pollerId);
    trainingJobPollers.delete(localId);
  }
};

// stopAllJobPolling: Helper function used by this page.
const stopAllJobPolling = () => {
  trainingJobPollers.forEach((pollerId) => {
    clearInterval(pollerId);
  });
  trainingJobPollers.clear();
};

// ensureElapsedTicker: Helper function used by this page.
const ensureElapsedTicker = () => {
  if (trainingElapsedTickerId.value) {
    return;
  }

  trainingElapsedTickerId.value = setInterval(() => {
    const now = Date.now();
    let hasActive = false;

    trainingJobs.value = trainingJobs.value.map((job) => {
      const startedAt = Number(job?.startedAt || 0) || now;
      const isActive = isTrainingJobActive(job);

      if (isActive) {
        hasActive = true;
        return {
          ...job,
          elapsedSeconds: Math.max(0, Math.floor((now - startedAt) / 1000)),
        };
      }

      if (Number(job?.endedAt) > 0) {
        return {
          ...job,
          elapsedSeconds: Math.max(
            0,
            Math.floor((Number(job.endedAt) - startedAt) / 1000)
          ),
        };
      }

      return job;
    });

    if (!hasActive) {
      clearInterval(trainingElapsedTickerId.value);
      trainingElapsedTickerId.value = null;
    }
  }, 1000);
};

// Append timeline history while avoiding duplicate consecutive entries.
const appendJobHistory = (job, state, stage) => {
  const safeState = String(state || "").toLowerCase();
  const safeStage = String(stage || "").trim();

  if (!safeState && !safeStage) {
    return Array.isArray(job.history) ? job.history : [];
  }

  const existingHistory = Array.isArray(job.history) ? [...job.history] : [];
  const last = existingHistory[existingHistory.length - 1];
  const isDuplicate =
    last &&
    String(last.state || "") === safeState &&
    String(last.stage || "") === safeStage;

  if (!isDuplicate) {
    existingHistory.push({
      at: Date.now(),
      state: safeState,
      stage: safeStage,
    });
  }

  return existingHistory;
};

// Centralized patch function keeps derived fields (progress/elapsed/history) consistent.
const patchTrainingJob = (localId, patch) => {
  const index = trainingJobs.value.findIndex((job) => job.localId === localId);
  if (index < 0) {
    return;
  }

  const current = trainingJobs.value[index];
  const nextState = String(
    patch?.state !== undefined ? patch.state : current.state || "idle"
  ).toLowerCase();
  const nextStage =
    patch?.stage !== undefined ? String(patch.stage || "").trim() : current.stage || "";

  const normalizedProgress =
    patch?.progress === null || patch?.progress === undefined
      ? current.progress
      : normalizeJobProgress(patch.progress);

  const endedAtFromPatch = Number(patch?.endedAt || 0);
  const shouldSetEndedAt =
    TRAINING_TERMINAL_STATES.has(nextState) &&
    endedAtFromPatch <= 0 &&
    Number(current.endedAt || 0) <= 0;

  const endedAt = endedAtFromPatch > 0
    ? endedAtFromPatch
    : shouldSetEndedAt
      ? Date.now()
      : TRAINING_ACTIVE_STATES.has(nextState)
        ? 0
        : Number(current.endedAt || 0);

  const startedAt = Number(current.startedAt || Date.now());
  const elapsedSeconds = TRAINING_ACTIVE_STATES.has(nextState)
    ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    : endedAt > 0
      ? Math.max(0, Math.floor((endedAt - startedAt) / 1000))
      : Number(current.elapsedSeconds || 0);

  const patchedJob = {
    ...current,
    ...patch,
    state: nextState,
    stage: nextStage,
    progress: normalizedProgress,
    endedAt,
    elapsedSeconds,
  };

  patchedJob.history = appendJobHistory(patchedJob, nextState, nextStage);

  const nextJobs = [...trainingJobs.value];
  nextJobs.splice(index, 1, patchedJob);
  trainingJobs.value = nextJobs;

  if (TRAINING_ACTIVE_STATES.has(nextState)) {
    ensureElapsedTicker();
  } else if (!hasActiveTrainingJobs.value && trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// Create one local table row immediately when training is requested.
const createTrainingJob = ({ modelName: rawModelName, datasetName: rawDatasetName }) => {
  const localId = createJobLocalId();
  const startedAt = Date.now();
  const initialState = "starting";
  const initialStage = "Preparing training request...";

  const job = {
    localId,
    taskId: "",
    modelName: String(rawModelName || "").trim(),
    datasetName: String(rawDatasetName || "").trim(),
    state: initialState,
    stage: initialStage,
    progress: 8,
    startedAt,
    elapsedSeconds: 0,
    endedAt: 0,
    error: "",
    history: [
      {
        at: startedAt,
        state: initialState,
        stage: initialStage,
      },
    ],
  };

  trainingJobs.value = [job, ...trainingJobs.value];
  ensureElapsedTicker();

  return localId;
};

// Row-level/history-level clear actions for training information table.
const removeTrainingJob = async (localId) => {
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  if (isTrainingJobActive(target)) {
    await alertDialog("This training job is still running. Cancel it first.", {
      title: "Training Information",
      variant: "warning",
    });
    return;
  }

  const confirmed = await confirmDialog("Delete this training row from history?", {
    title: "Training Information",
    variant: "warning",
    confirmText: "Delete",
    cancelText: "Cancel",
  });
  if (!confirmed) {
    return;
  }

  if (target.taskId) {
    try {
      await deleteTrainingJobApi(target.taskId);
    } catch (error) {
      console.error("Failed to delete training job from backend history:", error);
      await alertDialog(
        getApiErrorMessage(error, "Unable to delete this training row right now."),
        {
          title: "Training Information",
          variant: "error",
        }
      );
      return;
    }
  }

  stopJobPolling(localId);
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => id !== localId
  );
  trainingJobs.value = trainingJobs.value.filter((job) => job.localId !== localId);
};

// clearCompletedTrainingJobs: Async helper function used by this page.
const clearCompletedTrainingJobs = async () => {
  const removableJobs = trainingJobs.value
    .filter((job) => TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase()))
    .map((job) => ({
      localId: job.localId,
      taskId: String(job.taskId || "").trim(),
    }));

  if (removableJobs.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(
    `Clear ${removableJobs.length} completed training job${removableJobs.length > 1 ? "s" : ""}?`,
    {
      title: "Training Information",
      variant: "warning",
      confirmText: "Clear",
      cancelText: "Cancel",
    }
  );
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(true);
  } catch (error) {
    console.error("Failed to clear completed training jobs from backend history:", error);
    await alertDialog(
      getApiErrorMessage(error, "Unable to clear completed training rows right now."),
      {
        title: "Training Information",
        variant: "error",
      }
    );
    return;
  }

  removableJobs.forEach((job) => stopJobPolling(job.localId));
  const removeIdSet = new Set(removableJobs.map((job) => job.localId));
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => !removeIdSet.has(id)
  );
  trainingJobs.value = trainingJobs.value.filter((job) => !removeIdSet.has(job.localId));
};

// clearTrainingJobsHistory: Async helper function used by this page.
const clearTrainingJobsHistory = async () => {
  if (trainingJobs.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog("Clear all training history rows?", {
    title: "Training Information",
    variant: "warning",
    confirmText: "Clear All",
    cancelText: "Cancel",
  });
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(false);
  } catch (error) {
    console.error("Failed to clear training job history from backend:", error);
    await alertDialog(
      getApiErrorMessage(error, "Unable to clear training history right now."),
      {
        title: "Training Information",
        variant: "error",
      }
    );
    return;
  }

  stopAllJobPolling();
  expandedTrainingJobIds.value = [];
  trainingJobs.value = [];
  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// normalizeTrainingJobHistory: Helper function used by this page.
const normalizeTrainingJobHistory = (entries) =>
  Array.isArray(entries)
    ? entries
      .filter((entry) => entry && typeof entry === "object")
      .map((entry) => ({
        at: Number(entry.at || 0),
        state: String(entry.state || "").toLowerCase(),
        stage: String(entry.stage || ""),
      }))
    : [];

// calculateTrainingJobElapsedSeconds: Helper function used by this page.
const calculateTrainingJobElapsedSeconds = ({ startedAt, endedAt, state, elapsedSeconds }) => {
  const safeStartedAt = Number(startedAt || Date.now()) || Date.now();
  const safeEndedAt = Number(endedAt || 0);
  const persistedElapsed = Number(elapsedSeconds || 0);

  if (safeEndedAt > 0) {
    return Math.max(0, Math.floor((safeEndedAt - safeStartedAt) / 1000));
  }

  if (TRAINING_ACTIVE_STATES.has(String(state || "").toLowerCase())) {
    return Math.max(0, Math.floor((Date.now() - safeStartedAt) / 1000));
  }

  return Math.max(0, persistedElapsed);
};

// normalizeTrainingJobRecord: Helper function used by this page.
const normalizeTrainingJobRecord = (item) => {
  const taskId = String(item?.task_id ?? item?.taskId ?? "").trim();
  const startedAt = Number(item?.started_at ?? item?.startedAt ?? Date.now()) || Date.now();
  const endedAt = Number(item?.ended_at ?? item?.endedAt ?? 0) || 0;
  const state = String(item?.state ?? item?.status ?? "idle").toLowerCase() || "idle";
  const progressValue =
    item?.progress === null || item?.progress === undefined
      ? null
      : normalizeJobProgress(item.progress);

  return {
    localId: taskId || createJobLocalId(),
    taskId,
    modelName: String(item?.model_name ?? item?.modelName ?? "").trim(),
    datasetName: String(item?.dataset_name ?? item?.datasetName ?? "").trim(),
    state,
    stage: String(item?.stage || "").trim(),
    progress: progressValue,
    startedAt,
    elapsedSeconds: calculateTrainingJobElapsedSeconds({
      startedAt,
      endedAt,
      state,
      elapsedSeconds: item?.elapsed_seconds ?? item?.elapsedSeconds ?? 0,
    }),
    endedAt,
    error: String(item?.error || "").trim(),
    history: normalizeTrainingJobHistory(item?.history),
  };
};

// applyBackendTrainingJobs: Helper function used by this page.
const applyBackendTrainingJobs = (records) => {
  const localOnlyJobs = trainingJobs.value.filter(
    (job) => !String(job?.taskId || "").trim()
  );
  const normalizedJobs = Array.isArray(records)
    ? records
      .filter((item) => item && typeof item === "object")
      .map(normalizeTrainingJobRecord)
    : [];

  trainingJobs.value = [...normalizedJobs, ...localOnlyJobs];
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter((localId) =>
    trainingJobs.value.some((job) => job.localId === localId)
  );

  if (trainingJobs.value.some((job) => TRAINING_ACTIVE_STATES.has(job.state))) {
    ensureElapsedTicker();
    return;
  }

  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// fetchTrainingJobs: Async helper function used by this page.
const fetchTrainingJobs = async () => {
  try {
    const response = await fetchTrainingJobsApi({ timeout: 12000 });
    applyBackendTrainingJobs(response?.data?.data);
  } catch (error) {
    console.error("Error fetching training jobs:", error);
  }
};

// restoreRecentlyUsedModelIds: Helper function used by this page.
const restoreRecentlyUsedModelIds = () => {
  const parsed = readLocalStorageJson(RECENTLY_USED_MODELS_STORAGE_KEY, []);
  if (!Array.isArray(parsed)) {
    recentlyUsedModelIds.value = [];
    return;
  }

  const uniqueIds = Array.from(
    new Set(
      parsed
        .map((item) => String(item ?? "").trim())
        .filter((item) => item.length > 0)
    )
  );

  recentlyUsedModelIds.value = uniqueIds.slice(0, MAX_RECENTLY_USED_MODELS);
};

// persistRecentlyUsedModelIds: Helper function used by this page.
const persistRecentlyUsedModelIds = () => {
  writeLocalStorageJson(
    RECENTLY_USED_MODELS_STORAGE_KEY,
    recentlyUsedModelIds.value.slice(0, MAX_RECENTLY_USED_MODELS)
  );
};

// pruneRecentlyUsedModelIds: Helper function used by this page.
const pruneRecentlyUsedModelIds = () => {
  if (recentlyUsedModelIds.value.length === 0) {
    return;
  }

  const existingIds = new Set(
    trainedModels.value
      .map((model) => resolveModelId(model))
      .filter((id) => id.length > 0)
  );

  const pruned = recentlyUsedModelIds.value.filter((modelId) => existingIds.has(modelId));
  if (pruned.length !== recentlyUsedModelIds.value.length) {
    recentlyUsedModelIds.value = pruned;
    persistRecentlyUsedModelIds();
  }
};

// markModelAsRecentlyUsed: Helper function used by this page.
const markModelAsRecentlyUsed = (modelId) => {
  const safeId = String(modelId || "").trim();
  if (!safeId) return;

  recentlyUsedModelIds.value = [
    safeId,
    ...recentlyUsedModelIds.value.filter((id) => id !== safeId),
  ].slice(0, MAX_RECENTLY_USED_MODELS);

  persistRecentlyUsedModelIds();
};

// toggleRecentlyUsedVisibility: Helper function used by this page.
const toggleRecentlyUsedVisibility = () => {
  isRecentlyUsedHidden.value = !isRecentlyUsedHidden.value;
};

// toggleTrainedModelsVisibility: Helper function used by this page.
const toggleTrainedModelsVisibility = () => {
  isTrainedModelsHidden.value = !isTrainedModelsHidden.value;
};

// toggleTrainingInfoVisibility: Helper function used by this page.
const toggleTrainingInfoVisibility = () => {
  isTrainingInfoHidden.value = !isTrainingInfoHidden.value;
};

// handleModelRowWheel: Helper function used by this page.
const handleModelRowWheel = (event) => {
  const scroller = event.currentTarget;
  if (!(scroller instanceof HTMLElement)) {
    return;
  }

  const canScrollHorizontally = scroller.scrollWidth > scroller.clientWidth + 1;
  if (!canScrollHorizontally) {
    return;
  }

  const deltaX = Number(event.deltaX) || 0;
  const deltaY = Number(event.deltaY) || 0;
  const intendedDelta =
    Math.abs(deltaX) > Math.abs(deltaY)
      ? deltaX
      : deltaY;

  if (intendedDelta === 0) {
    return;
  }

  const before = scroller.scrollLeft;
  scroller.scrollLeft += intendedDelta;
  if (scroller.scrollLeft !== before) {
    event.preventDefault();
  }
};

// clearRecentlyUsedModels: Async helper function used by this page.
const clearRecentlyUsedModels = async () => {
  if (recentlyUsedModelIds.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog("Clear recently used models?", {
    title: "Recently Used",
    variant: "warning",
    confirmText: "Clear",
    cancelText: "Cancel",
  });

  if (!confirmed) {
    return;
  }

  recentlyUsedModelIds.value = [];
  persistRecentlyUsedModelIds();
};

// fetchTrainedModels: Async helper function used by this page.
const fetchTrainedModels = async () => {
  isLoadingModels.value = true;
  trainedModelsLoadError.value = "";
  try {
    const response = await fetchTrainedModelsApi({ timeout: 12000 });
    trainedModels.value = response.data || [];
    pruneRecentlyUsedModelIds();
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

// fetchDatasets: Async helper function used by this page.
const fetchDatasets = async () => {
  try {
    const response = await fetchDatasetsApi({ timeout: 12000 });
    datasets.value = response.data.data;
  } catch (error) {
    console.error("Error fetching datasets:", error);
  }
};

// toggleTrainedModelFilterMenu: Helper function used by this page.
const toggleTrainedModelFilterMenu = () => {
  isTrainedModelFilterMenuOpen.value = !isTrainedModelFilterMenuOpen.value;
};

// selectTrainedModelFilter: Helper function used by this page.
const selectTrainedModelFilter = (value) => {
  trainedModelTypeFilter.value = value;
  isTrainedModelFilterMenuOpen.value = false;
};

// toggleTrainedModelDateSort: Helper function used by this page.
const toggleTrainedModelDateSort = () => {
  trainedModelDateSort.value = trainedModelDateSort.value === "newest" ? "oldest" : "newest";
};

// Handle all "click outside" logic for filters in the training page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Model Type Filter Menu
  if (isTrainedModelFilterMenuOpen.value && !trainedModelFilterDropdownRef.value?.contains(target)) {
    isTrainedModelFilterMenuOpen.value = false;
  }

});

onMounted(async () => {
  restoreRecentlyUsedModelIds();
  await fetchTrainingJobs();
  trainingJobs.value.forEach((job) => {
    if (TRAINING_ACTIVE_STATES.has(job.state) && job.taskId) {
      startPollingTrainingJob(job.localId);
    }
  });
  if (trainingJobs.value.some((job) => TRAINING_ACTIVE_STATES.has(job.state))) {
    ensureElapsedTicker();
  }
  fetchTrainingConfigPresets();
  fetchTrainedModels();
  fetchDatasets();
});

// applyTrainingModelPreset: Function handling page workflow.
function applyTrainingModelPreset(modelFamily, shouldAutoName = true) {
  trainingConfig.value = cloneTrainingPreset(modelFamily);

  if (shouldAutoName) {
    const generatedName = createDefaultTrainingModelName(modelFamily);
    modelName.value = generatedName;
    autoGeneratedModelName.value = generatedName;
    isModelNameDirty.value = false;
  }
}

// openTrainingModal: Function handling page workflow.
function openTrainingModal() {
  showModal.value = true;
  selectedDataset.value = "";
  selectedTrainingModel.value = MODEL_TYPE_SGD;
  showAdvancedTrainingConfig.value = false;
  applyTrainingModelPreset(MODEL_TYPE_SGD, true);
}

// handleModelNameInput: Function handling page workflow.
function handleModelNameInput() {
  isModelNameDirty.value = true;
}

// handleTrainingModelChange: Function handling page workflow.
function handleTrainingModelChange() {
  const shouldAutoName =
    !isModelNameDirty.value ||
    !modelName.value.trim() ||
    modelName.value === autoGeneratedModelName.value;

  applyTrainingModelPreset(selectedTrainingModel.value, shouldAutoName);
}

// closeModal: Function handling page workflow.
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


// startTraining: Async function handling page workflow.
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
    sanitizeTrainingModelName(modelName.value) ||
    createDefaultTrainingModelName(selectedTrainingModel.value);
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

  const localJobId = createTrainingJob({
    modelName: safeModelName,
    datasetName: dataset.name,
  });
  closeModal();

  try {
    const response = await startTrainingApi(requestPayload);

    const taskId = String(response?.data?.task_id ?? "").trim();
    if (!taskId) {
      throw new Error("Training task ID was not returned by backend.");
    }

    patchTrainingJob(localJobId, {
      taskId,
      state: "pending",
      stage: "Training request accepted. Waiting for backend worker...",
      progress: 12,
    });
    startPollingTrainingJob(localJobId);
  } catch (error) {
    console.error("Error starting training:", error);
    patchTrainingJob(localJobId, {
      state: "error",
      stage: getApiErrorMessage(
        error,
        `Failed to start training for "${safeModelName}". Please check configuration and try again.`
      ),
      progress: 100,
      error: getApiErrorMessage(error, ""),
    });
    stopJobPolling(localJobId);
  }
}

// startPollingTrainingJob: Function handling page workflow.
function startPollingTrainingJob(localId) {
  const target = getTrainingJob(localId);
  const taskId = String(target?.taskId || "").trim();
  if (!taskId) {
    return;
  }

  stopJobPolling(localId);
  const pollingInterval = 5000;

  const pollStatus = async () => {
    const currentJob = getTrainingJob(localId);
    const currentTaskId = String(currentJob?.taskId || "").trim();
    if (!currentJob || !currentTaskId) {
      stopJobPolling(localId);
      return;
    }

    try {
      const response = await fetchTrainingStatusApi(currentTaskId);
      const status = String(response?.data?.status ?? "").toUpperCase();
      const backendStage = String(response?.data?.stage ?? "").trim();
      const backendProgressRaw = Number(response?.data?.progress);
      const backendProgress = Number.isFinite(backendProgressRaw)
        ? Math.max(0, Math.min(100, Math.round(backendProgressRaw)))
        : null;

      if (status === "SUCCESS") {
        patchTrainingJob(localId, {
          state: "success",
          stage: backendStage || "Training completed successfully.",
          progress: 100,
        });
        stopJobPolling(localId);
        fetchTrainedModels();
        return;
      }

      if (status === "PENDING" || status === "RECEIVED") {
        patchTrainingJob(localId, {
          state: "pending",
          stage: backendStage || "Training job is queued. Waiting for worker...",
          progress: backendProgress ?? 20,
        });
        return;
      }

      if (status === "STARTED" || status === "RUNNING" || status === "PROGRESS") {
        patchTrainingJob(localId, {
          state: "running",
          stage: backendStage || "Training is running. Please wait...",
          progress: backendProgress ?? 65,
        });
        return;
      }

      if (status === "REVOKE_REQUESTED" || status === "CANCELING" || status === "CANCELLING") {
        patchTrainingJob(localId, {
          state: "canceling",
          stage: backendStage || "Cancel requested. Waiting for worker...",
          progress: backendProgress ?? currentJob.progress,
        });
        return;
      }

      if (status === "REVOKED") {
        patchTrainingJob(localId, {
          state: "canceled",
          stage: backendStage || "Training canceled.",
          progress: backendProgress ?? currentJob.progress ?? 0,
        });
        stopJobPolling(localId);
        return;
      }

      if (status === "FAILURE") {
        const errorDetails = String(response?.data?.error ?? "").trim();
        const lowerError = errorDetails.toLowerCase();
        const looksCanceled =
          lowerError.includes("revoke") ||
          lowerError.includes("terminate") ||
          lowerError.includes("cancel");

        patchTrainingJob(localId, {
          state: looksCanceled ? "canceled" : "failure",
          stage: looksCanceled
            ? backendStage || "Training canceled."
            : errorDetails
              ? `Training failed: ${errorDetails}`
              : backendStage || "Training failed. Please check backend logs.",
          progress: backendProgress ?? 100,
          error: errorDetails || "",
        });
        stopJobPolling(localId);
        return;
      }

      if (status === "ERROR") {
        patchTrainingJob(localId, {
          state: "error",
          stage: backendStage || "Training failed. Please check backend logs.",
          progress: backendProgress ?? 100,
        });
        stopJobPolling(localId);
        return;
      }

      patchTrainingJob(localId, {
        state: "running",
        stage: backendStage || `Current status: ${status || "UNKNOWN"}`,
        progress: backendProgress ?? currentJob.progress,
      });
    } catch (error) {
      console.error("Error fetching training status:", error);
      patchTrainingJob(localId, {
        state: "error",
        stage: "Unable to fetch training progress from backend. Please try again later.",
        progress: currentJob.progress ?? 100,
        error: getApiErrorMessage(error, ""),
      });
      stopJobPolling(localId);
    }
  };

  pollStatus();
  const poller = setInterval(pollStatus, pollingInterval);
  trainingJobPollers.set(localId, poller);
}

// cancelTrainingJob: Async function handling page workflow.
async function cancelTrainingJob(localId, options = {}) {
// Destructured helpers/state imported from a composable or utility.
  const { skipConfirm = false } = options;
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  const taskId = String(target.taskId || "").trim();
  if (!taskId || target.state === "canceling") {
    return;
  }

  if (!skipConfirm) {
    const confirmed = await confirmDialog("Are you sure you want to cancel this training task?", {
      title: "Cancel Training",
      variant: "warning",
      confirmText: "Cancel Task",
      cancelText: "Keep Running",
    });
    if (!confirmed) {
      return;
    }
  }

  patchTrainingJob(localId, {
    state: "canceling",
    stage: "Sending cancel request...",
    progress: target.progress,
  });

  try {
    const response = await cancelTrainingApi(taskId);
    const status = String(response?.data?.status ?? "").toUpperCase();
    if (status === "REVOKED") {
      patchTrainingJob(localId, {
        state: "canceled",
        stage: "Training canceled.",
        progress: target.progress ?? 0,
      });
      stopJobPolling(localId);
      return;
    }

    patchTrainingJob(localId, {
      state: "canceling",
      stage: "Cancel requested. Waiting for worker...",
      progress: target.progress,
    });
    startPollingTrainingJob(localId);
  } catch (error) {
    console.error("Failed to cancel training task:", error);
    await alertDialog(getApiErrorMessage(error, "Unable to cancel training task right now. Please try again."), {
      title: "Cancel Training",
      variant: "error",
    });
    patchTrainingJob(localId, {
      state: "running",
      stage: "Training is still running. Please wait...",
      progress: target.progress,
      error: getApiErrorMessage(error, ""),
    });
  }
}

onUnmounted(() => {
  stopAllJobPolling();
  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
});

// deleteModel: Async function handling page workflow.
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
    pruneRecentlyUsedModelIds();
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

// cacheModelDetailSnapshot: Function handling page workflow.
function cacheModelDetailSnapshot(modelId, modelPayload) {
  const existing = readSessionStorageJson(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, {});
  const next = {
    ...(existing && typeof existing === "object" ? existing : {}),
    [String(modelId)]: {
      ...(modelPayload && typeof modelPayload === "object" ? modelPayload : {}),
      __cached_at: Date.now(),
    },
  };
  writeSessionStorageJson(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, next);
}

// goToModelDetail: Function handling page workflow.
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

// goToChatWithModel: Function handling page workflow.
function goToChatWithModel(model) {
  const modelId = resolveModelId(model);
  if (!modelId) {
    return;
  }

  const family = classifyTrainedModelFamily(model);

  try {
    markModelAsRecentlyUsed(modelId);
    writeLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, {
      family,
      modelId,
    });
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
