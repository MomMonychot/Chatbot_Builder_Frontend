<!-- File: src/views/Training.vue | Purpose: Dedicated training page. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          :container-class="[
            'page-header',
            'app-page-header',
            'training-header',
            'training-create-layout',
          ]"
          left-class="app-page-header-left training-create-header-left"
          right-class="app-page-header-right training-create-header-right"
          title-class="app-page-title app-page-title--centered page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="trainingPageTitle"
          :show-info="false"
          :info-aria-label="t('page.information')"
          :info-title="t('trainModelPage.infoTitle')"
          :info-lines="[]"
          :show-back-button="false"
        >
          <template #left>
            <button
              type="button"
              class="secondary-action-button training-create-back-button"
              :disabled="isStartingTraining"
              @click="closeModal"
            >
              <AppIcon name="back" />
              {{ t("common.back") }}
            </button>
          </template>

          <template #right>
            <span class="training-create-back-spacer" aria-hidden="true">
              <AppIcon name="back" />
              {{ t("common.back") }}
            </span>
          </template>
        </AppPageHeader>
        <div class="content-wrapper">
          <div class="training-page">
            <div class="training-tabs-toolbar">
              <div class="page-segmented-tabs-wrap training-segmented-tabs-wrap">
                <AppSegmentedTabs
                  v-model="activeTrainingCreateTab"
                  :aria-label="t('trainModelPage.trainingTitle')"
                  :options="trainingCreateTabs"
                  root-class="training-create-tabs"
                />
              </div>
              <div
                v-if="activeTrainingCreateTab === 'advanced'"
                class="training-tabs-controls-group"
                :aria-label="t('training.savedConfigurations')"
              >
                <button
                  type="button"
                  class="
                    secondary-action-button
                    training-config-toolbar-button
                    training-config-save-button
                  "
                  :disabled="!canSaveTrainingConfigPreset"
                  :aria-label="t('training.saveConfiguration')"
                  :title="t('training.saveConfiguration')"
                  @click="openSaveTrainingConfigPresetModal"
                >
                  <AppIcon name="plus" size="sm" />
                </button>
                <div
                  ref="trainingConfigApplyMenuRef"
                  class="training-config-apply-dropdown"
                  :class="{ open: isTrainingConfigApplyMenuOpen }"
                >
                  <button
                    type="button"
                    class="
                      secondary-action-button
                      training-config-toolbar-button
                      training-config-apply-button
                    "
                    :disabled="!isTrainingConfigPresetsReady"
                    aria-haspopup="menu"
                    :aria-expanded="String(isTrainingConfigApplyMenuOpen)"
                    @click="toggleTrainingConfigApplyMenu"
                  >
                    {{ t("common.apply") }}
                  </button>
                  <div
                    v-if="isTrainingConfigApplyMenuOpen"
                    class="training-config-apply-menu"
                    role="menu"
                    :aria-label="t('training.savedConfigurations')"
                  >
                    <div class="training-config-apply-menu-head">
                      <p class="training-config-apply-menu-title">
                        {{ t("training.savedConfigurations") }}
                      </p>
                      <p class="training-config-apply-menu-subtitle">
                        {{
                          t("training.savedConfigurationsSubtitle", {
                            model: currentTrainingModelLabel,
                          })
                        }}
                      </p>
                    </div>
                    <span
                      class="training-config-apply-menu-divider"
                      aria-hidden="true"
                    />
                    <button
                      type="button"
                      class="training-config-apply-menu-option"
                      role="menuitem"
                      @click="applyDefaultTrainingConfigPreset"
                    >
                      <span class="training-config-apply-menu-option-label">
                        {{ t("training.defaultConfiguration") }}
                      </span>
                    </button>
                    <template
                      v-if="savedTrainingConfigPresetsForSelectedModel.length > 0"
                    >
                      <div
                        v-for="(
                          preset, presetIndex
                        ) in savedTrainingConfigPresetsForSelectedModel"
                        :key="preset.id"
                        class="training-config-apply-menu-saved-item"
                      >
                        <div class="training-config-apply-menu-saved-item-main">
                          <button
                            v-if="trainingConfigPresetRenameId !== preset.id"
                            type="button"
                            class="
                              training-config-apply-menu-option
                              training-config-apply-menu-option--saved
                            "
                            role="menuitem"
                            :title="preset.name"
                            @click="applySavedTrainingConfigPreset(preset)"
                          >
                            <span class="training-config-apply-menu-option-copy">
                              <span
                                class="
                                  training-config-apply-menu-option-label
                                  training-config-apply-menu-option-label--title
                                "
                              >
                                {{ preset.name }}
                              </span>
                              <span
                                class="training-config-apply-menu-option-subtitle"
                              >
                                {{
                                  t(
                                    "training.savedConfigurationItemSubtitle",
                                    {
                                      index:
                                        savedTrainingConfigPresetsForSelectedModel.length -
                                        presetIndex,
                                    },
                                  )
                                }}
                              </span>
                            </span>
                          </button>
                          <div
                            v-else
                            class="training-config-apply-menu-rename-block"
                          >
                            <span
                              class="
                                training-config-apply-menu-option-label
                                training-config-apply-menu-option-label--title
                                training-config-apply-menu-option-label--rename
                              "
                            >
                              <span
                                class="training-config-apply-menu-rename-sizer"
                                aria-hidden="true"
                              >
                                {{
                                  trainingConfigPresetRenameDraft || preset.name || " "
                                }}
                              </span>
                              <input
                                :id="`training-config-preset-rename-${preset.id}`"
                                v-model="trainingConfigPresetRenameDraft"
                                class="training-config-apply-menu-rename-input"
                                type="text"
                                :placeholder="
                                  t('training.saveConfigurationPlaceholder')
                                "
                                :aria-label="t('common.rename')"
                                :aria-invalid="
                                  trainingConfigPresetRenameError
                                    ? 'true'
                                    : 'false'
                                "
                                autocomplete="off"
                                @input="handleTrainingConfigPresetRenameInput"
                                @keydown.enter.prevent="
                                  commitTrainingConfigPresetRename(preset)
                                "
                                @keydown.esc.prevent="
                                  cancelTrainingConfigPresetRename
                                "
                              />
                            </span>
                            <p
                              v-if="!trainingConfigPresetRenameError"
                              class="
                                training-config-apply-menu-option-subtitle
                                training-config-apply-menu-option-subtitle--rename
                              "
                            >
                              {{
                                t("training.savedConfigurationItemSubtitle", {
                                  index:
                                    savedTrainingConfigPresetsForSelectedModel.length -
                                    presetIndex,
                                })
                              }}
                            </p>
                            <p
                              v-if="trainingConfigPresetRenameError"
                              class="training-config-apply-menu-rename-error"
                            >
                              {{ trainingConfigPresetRenameError }}
                            </p>
                          </div>
                        </div>
                        <div class="training-config-apply-menu-item-actions">
                          <template v-if="trainingConfigPresetRenameId === preset.id">
                            <button
                              type="button"
                              class="training-config-apply-menu-icon-button"
                              :aria-label="t('common.save')"
                              :title="t('common.save')"
                              @click.stop="commitTrainingConfigPresetRename(preset)"
                            >
                              <AppIcon name="check" size="sm" />
                            </button>
                            <button
                              type="button"
                              class="training-config-apply-menu-icon-button"
                              :aria-label="t('common.cancel')"
                              :title="t('common.cancel')"
                              @click.stop="cancelTrainingConfigPresetRename"
                            >
                              <AppIcon name="close" size="sm" />
                            </button>
                          </template>
                          <template v-else>
                            <button
                              type="button"
                              class="training-config-apply-menu-icon-button"
                              :aria-label="t('common.rename')"
                              :title="t('common.rename')"
                              @click.stop="startTrainingConfigPresetRename(preset)"
                            >
                              <AppIcon name="edit" size="sm" />
                            </button>
                            <button
                              type="button"
                              class="
                                training-config-apply-menu-icon-button
                                is-danger
                              "
                              :aria-label="t('common.delete')"
                              :title="t('common.delete')"
                              @click.stop="deleteTrainingConfigPreset(preset)"
                            >
                              <AppIcon name="delete" size="sm" />
                            </button>
                          </template>
                        </div>
                      </div>
                    </template>
                    <p
                      v-else
                      class="training-config-apply-menu-empty"
                    >
                      {{
                        t("training.noSavedConfigurations", {
                          model: currentTrainingModelLabel,
                        })
                      }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <Teleport to="body">
              <div
                v-if="isSaveTrainingConfigModalOpen"
                class="training-save-config-modal-overlay"
                role="dialog"
                aria-modal="true"
                :aria-label="t('training.saveConfigurationTitle')"
                @click.self="closeSaveTrainingConfigModal"
              >
                <div
                  class="training-save-config-modal"
                  @keydown.esc.prevent="closeSaveTrainingConfigModal"
                >
                  <div class="training-save-config-modal-header">
                    <h3>{{ t("training.saveConfigurationTitle") }}</h3>
                    <button
                      type="button"
                      class="training-save-config-modal-close"
                      :aria-label="t('common.cancel')"
                      @click="closeSaveTrainingConfigModal"
                    >
                      <span class="app-close-glyph" aria-hidden="true"></span>
                    </button>
                  </div>
                  <form
                    class="training-save-config-modal-form"
                    @submit.prevent="saveCurrentTrainingConfigPreset"
                  >
                    <div class="training-save-config-field">
                      <label for="training-save-config-model">
                        {{ t("training.model") }}
                      </label>
                      <input
                        id="training-save-config-model"
                        :value="currentTrainingModelLabel"
                        class="
                          form-input
                          training-save-config-input
                          training-save-config-input--readonly
                        "
                        type="text"
                        readonly
                        aria-readonly="true"
                        tabindex="-1"
                      />
                    </div>
                    <div class="training-save-config-field">
                      <label for="training-save-config-name">
                        {{ t("training.configurationName") }}
                      </label>
                      <input
                        id="training-save-config-name"
                        ref="saveTrainingConfigNameInputRef"
                        v-model="pendingTrainingConfigPresetName"
                        class="form-input training-save-config-input"
                        type="text"
                        :placeholder="t('training.saveConfigurationPlaceholder')"
                        :aria-invalid="
                          saveTrainingConfigNameError ? 'true' : 'false'
                        "
                        autocomplete="off"
                        @input="handleSaveTrainingConfigNameInput"
                      />
                      <p
                        v-if="saveTrainingConfigNameError"
                        class="training-save-config-field-error"
                      >
                        {{ saveTrainingConfigNameError }}
                      </p>
                    </div>
                    <div class="training-save-config-modal-footer">
                      <button
                        type="button"
                        class="secondary-action-button"
                        @click="closeSaveTrainingConfigModal"
                      >
                        {{ t("common.cancel") }}
                      </button>
                      <button type="submit" class="primary-action-button">
                        {{ t("common.save") }}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </Teleport>
            <section
              class="training-create-page-section"
              :aria-label="t('trainModelPage.startTrainingAria')"
            >
              <TrainingConfigModal
                :visible="showModal"
                :as-page="true"
                :model-name="modelName"
                :selected-training-model="selectedTrainingModel"
                :selected-dataset="selectedDataset"
                :datasets="datasets"
                :training-config="trainingConfig"
                :training-model-options="trainingModelOptions"
                :show-advanced-training-config="showAdvancedTrainingConfig"
                :page-tab="activeTrainingCreateTab"
                :is-config-defaults-loading="isTrainingConfigPresetsLoading"
                :is-starting="isStartingTraining"
                @close="closeModal"
                @start="startTraining"
                @model-name-input="handleModelNameInput"
                @model-change="handleTrainingModelChange"
                @update:model-name="modelName = $event"
                @update:selected-training-model="
                  selectedTrainingModel = $event
                "
                @update:selected-dataset="handleTrainingDatasetChange"
                @update:show-advanced-training-config="
                  showAdvancedTrainingConfig = $event
                "
              />
            </section>

            <section
              id="training-history-section"
              class="training-jobs-section"
              :aria-label="t('trainModelPage.jobsAria')"
            >
              <div
                class="training-jobs-head"
                :class="{ collapsed: isTrainingInfoHidden }"
              >
                <button
                  type="button"
                  class="row-title-button"
                  @click="toggleTrainingInfoVisibility"
                  :aria-expanded="String(!isTrainingInfoHidden)"
                  aria-controls="training-info-content"
                >
                  <h2>{{ trainingJobsSectionTitle }}</h2>
                </button>
                <div class="training-jobs-head-actions">
                  <button
                    v-if="
                      !isTrainingInfoHidden &&
                      completedJobsCount > 0 &&
                      hasActiveTrainingJobs
                    "
                    type="button"
                    class="secondary-action-button compact"
                    @click="clearCompletedTrainingJobs"
                  >
                    {{ t("trainModelPage.clearCompleted") }}
                  </button>
                  <button
                    v-if="!isTrainingInfoHidden && !hasActiveTrainingJobs"
                    type="button"
                    class="secondary-action-button compact"
                    @click="clearTrainingJobsHistory"
                  >
                    {{ t("trainModelPage.clearHistory") }}
                  </button>
                  <button
                    type="button"
                    class="row-collapse-button"
                    @click="toggleTrainingInfoVisibility"
                    :aria-label="
                      isTrainingInfoHidden
                        ? t('trainModelPage.showTrainingInfo')
                        : t('trainModelPage.hideTrainingInfo')
                    "
                    :aria-expanded="String(!isTrainingInfoHidden)"
                    aria-controls="training-info-content"
                  >
                    <AppIcon
                      :name="
                        isTrainingInfoHidden
                          ? 'chevron-right'
                          : 'chevron-down'
                      "
                    />
                  </button>
                </div>
              </div>

              <div
                v-if="!isTrainingInfoHidden && trainingJobs.length === 0"
                class="empty-training-jobs-message"
              >
                {{ t("trainModelPage.noTrainingHistory") }}
              </div>

              <div
                v-else-if="!isTrainingInfoHidden"
                id="training-info-content"
                class="training-jobs-table-wrap"
              >
                <table class="training-jobs-table">
                  <thead>
                    <tr>
                      <th>{{ t("trainModelPage.table.model") }}</th>
                      <th>{{ t("trainModelPage.table.dataset") }}</th>
                      <th>{{ t("trainModelPage.table.status") }}</th>
                      <th>{{ t("trainModelPage.table.progress") }}</th>
                      <th>{{ t("trainModelPage.table.elapsed") }}</th>
                      <th>{{ t("trainModelPage.table.started") }}</th>
                      <th>{{ t("trainModelPage.table.actions") }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template
                      v-for="job in orderedTrainingJobs"
                      :key="job.localId"
                    >
                      <tr>
                        <td>
                          <span
                            class="job-model-name-ellipsis"
                            :title="job.modelName || '-'"
                          >
                            {{ job.modelName || "-" }}
                          </span>
                        </td>
                        <td :title="job.datasetName">
                          {{ job.datasetName || "-" }}
                        </td>
                        <td>
                          <div class="job-status-stack">
                            <span
                              class="job-state-chip"
                              :class="`state-${job.state}`"
                            >
                              {{ getJobStateLabel(job.state) }}
                            </span>
                            <span
                              v-if="shouldShowInlineJobStage(job)"
                              class="job-stage-line"
                              :title="formatJobStage(job)"
                            >
                              {{ formatJobStage(job) }}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div class="job-progress-stack">
                            <span class="job-progress-value">{{
                              formatJobProgress(job.progress)
                            }}</span>
                            <span class="job-progress-line">
                              <span
                                class="job-progress-line-fill"
                                :style="{
                                  width: `${normalizeJobProgress(job.progress)}%`,
                                }"
                              />
                            </span>
                          </div>
                        </td>
                        <td>{{ formatElapsedLabel(job.elapsedSeconds) }}</td>
                        <td>{{ formatJobStart(job.startedAt) }}</td>
                        <td>
                          <div class="job-actions">
                            <button
                              type="button"
                              class="secondary-action-button compact"
                              @click="toggleJobDetails(job.localId)"
                            >
                              {{
                                isJobDetailsOpen(job.localId)
                                  ? t("trainModelPage.actions.hide")
                                  : t("trainModelPage.actions.details")
                              }}
                            </button>
                            <button
                              v-if="isTrainingJobActive(job)"
                              type="button"
                              class="secondary-action-button compact danger-action-button"
                              :disabled="!job.taskId"
                              @click="
                                cancelTrainingJob(job.localId, { force: true })
                              "
                            >
                              {{
                                job.state === "canceling"
                                  ? t("trainModelPage.actions.canceling")
                                  : t("trainModelPage.actions.cancel")
                              }}
                            </button>
                            <button
                              v-else
                              type="button"
                              class="secondary-action-button compact job-remove-button"
                              @click="removeTrainingJob(job.localId)"
                            >
                              {{ t("trainModelPage.clear") }}
                            </button>
                          </div>
                        </td>
                      </tr>
                      <tr
                        v-if="isJobDetailsOpen(job.localId)"
                        class="job-details-row"
                      >
                        <td colspan="7">
                          <div class="job-details-panel">
                            <div
                              class="training-progress-stepper"
                              :class="getJobStepperToneClass(job)"
                            >
                              <span class="training-progress-stepper-line" />
                              <span
                                class="training-progress-stepper-line-active"
                                :style="{
                                  width: `${getJobStepLineWidth(job)}%`,
                                }"
                              />
                              <div
                                v-for="(step, stepIndex) in getJobStepItems(
                                  job,
                                )"
                                :key="`${job.localId}-${stepIndex}`"
                                class="training-progress-stepper-item"
                                :class="{
                                  'is-active': step.status === 'active',
                                  'is-complete': step.status === 'complete',
                                  'is-error': step.status === 'error',
                                  'is-warning': step.status === 'warning',
                                }"
                              >
                                <span class="training-progress-stepper-dot">
                                  <AppIcon
                                    v-if="step.status === 'complete'"
                                    name="check"
                                  />
                                  <AppIcon
                                    v-else-if="step.status === 'error'"
                                    name="close"
                                  />
                                  <AppIcon
                                    v-else-if="step.status === 'warning'"
                                    name="alert-triangle"
                                  />
                                </span>
                                <span class="training-progress-stepper-label">{{
                                  step.label
                                }}</span>
                              </div>
                            </div>
                            <div class="job-details-meta">
                              <p class="job-details-meta-line">
                                <strong>{{ t("trainModelPage.table.taskId") }}:</strong>
                                {{ job.taskId || "-" }}
                              </p>
                              <p
                                v-if="job.error"
                                class="job-details-meta-line error"
                              >
                                <strong>{{ t("trainModelPage.table.error") }}:</strong>
                                {{ job.error }}
                              </p>
                            </div>
                            <div
                              v-if="
                                Array.isArray(job.history) &&
                                job.history.length > 0
                              "
                              class="job-history-block"
                            >
                              <p class="job-history-title">
                                {{ t("trainModelPage.table.timeline") }}
                              </p>
                              <ul class="job-history-list">
                                <li
                                  v-for="(entry, entryIndex) in job.history"
                                  :key="`${job.localId}-hist-${entryIndex}`"
                                >
                                  <span class="job-history-time">{{
                                    formatHistoryTime(entry.at)
                                  }}</span>
                                  <span class="job-history-text">{{
                                    entry.stage || getJobStateLabel(entry.state)
                                  }}</span>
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
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>

<script setup>
/**
 * Purpose: Dedicated training page controller.
 * Used by: Route `/training`
 * Created for: Manage training creation and training job history.
 */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import TrainingConfigModal from "../components/training/TrainingConfigModal.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import { useConfiguredAuthStore } from "../auth/runtime/store";
import {
  clearTrainingJobsApi,
  cancelTrainingApi,
  deleteTrainingJobApi,
  fetchDatasetsApi,
  fetchTrainingConfigDefaultsApi,
  fetchTrainingJobsApi,
  fetchTrainingStatusApi,
  fetchTrainedModelsApi,
  trainPreflightApi,
  startTrainingApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_BILSTM,
  MODEL_TYPE_DNN,
  MODEL_TYPE_MNB,
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  formatModelDisplayName,
  getModelTypeLabel,
} from "../composables/modelType";
import {
  classifyTrainedModelFamily,
  createEmptyTrainingPreset,
  normalizeTrainingPresetCollection,
  sanitizeModelName as sanitizeTrainingModelName,
} from "../composables/trainingModelUtils";
import { useAppDialog } from "../composables/useAppDialog";
import {
  readLocalStorageJson,
  readSessionStorageJson,
  writeLocalStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import { getTrainingPageDraftStorageKey } from "../composables/storageKeys";
import {
  TRAINING_ACTIVE_STATES,
  TRAINING_TERMINAL_STATES,
  formatElapsedLabel as formatElapsedLabelRaw,
  formatHistoryTime as formatHistoryTimeRaw,
  formatJobProgress as formatJobProgressRaw,
  formatJobStage,
  formatJobStart as formatJobStartRaw,
  getJobStateLabel,
  getJobStepItems,
  getJobStepLineWidth,
  getJobStepperToneClass,
  isTrainingJobActive,
  normalizeJobProgress,
  shouldShowInlineJobStage,
} from "../composables/trainingJobUtils";

const TRAIN_MODEL_ROUTE_NAME = "trainModel";
const TRAINING_USER_CONFIG_PRESETS_STORAGE_KEY =
  "fsa:training:user-config-presets:v1";
const MAX_SAVED_TRAINING_CONFIGS_PER_MODEL = 3;

const router = useRouter();
const authStore = useConfiguredAuthStore();
const route = useRoute();
const { t, locale } = useI18n();
const { alertDialog, confirmDialog } = useAppDialog();

const isKhmerLocale = computed(
  () => String(locale.value || "").toLowerCase() === "km",
);

const formatLocalizedNumber = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return String(value ?? "");
  }

  return new Intl.NumberFormat("en-US").format(parsed);
};

const formatLocalizedDateTime = (value) => {
  if (!value) {
    return "-";
  }
  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return String(value);
  }

  return parsedDate.toLocaleString("en-US");
};

const localizeNumericText = (value) => String(value ?? "");
const formatJobProgress = (value) => localizeNumericText(formatJobProgressRaw(value));
const formatElapsedLabel = (seconds) =>
  localizeNumericText(formatElapsedLabelRaw(seconds));
const formatJobStart = (timestamp) =>
  isKhmerLocale.value
    ? formatLocalizedDateTime(timestamp)
    : formatJobStartRaw(timestamp);
const formatHistoryTime = (timestamp) =>
  isKhmerLocale.value
    ? localizeNumericText(formatHistoryTimeRaw(timestamp))
    : formatHistoryTimeRaw(timestamp);

const isPlainObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const cloneValue = (value, fallback = {}) => {
  try {
    return JSON.parse(JSON.stringify(value ?? fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
};

const normalizePresetSection = (value) =>
  isPlainObject(value) ? cloneValue(value, {}) : {};

const buildReusableTrainingConfigSnapshot = (config) => ({
  framework: String(config?.framework || "").trim(),
  data_config: normalizePresetSection(config?.data_config),
  model_config: normalizePresetSection(config?.model_config),
  training_config: normalizePresetSection(config?.training_config),
  imbalance_config: normalizePresetSection(config?.imbalance_config),
  oversampler_config: normalizePresetSection(config?.oversampler_config),
  undersampler_config: normalizePresetSection(config?.undersampler_config),
  hybridsampler_config: normalizePresetSection(config?.hybridsampler_config),
});

const normalizeSavedTrainingConfigPreset = (item, modelType) => {
  const id = String(item?.id || "").trim();
  const name = String(item?.name || "").trim();
  if (!id || !name) {
    return null;
  }

  return {
    id,
    name,
    modelType: String(modelType || "").trim(),
    savedAt: Number(item?.savedAt || Date.now()) || Date.now(),
    config: buildReusableTrainingConfigSnapshot(item?.config || {}),
  };
};

const normalizeSavedTrainingConfigStore = (rawValue) => {
  if (!isPlainObject(rawValue)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(rawValue).map(([ownerKey, ownerValue]) => {
      if (!isPlainObject(ownerValue)) {
        return [ownerKey, {}];
      }

      const normalizedOwnerValue = Object.fromEntries(
        Object.entries(ownerValue).map(([modelType, presets]) => {
          const normalizedPresets = Array.isArray(presets)
            ? presets
                .map((item) => normalizeSavedTrainingConfigPreset(item, modelType))
                .filter(Boolean)
                .sort((left, right) => Number(right.savedAt) - Number(left.savedAt))
                .slice(0, MAX_SAVED_TRAINING_CONFIGS_PER_MODEL)
            : [];

          return [modelType, normalizedPresets];
        }),
      );

      return [ownerKey, normalizedOwnerValue];
    }),
  );
};

const scrollToTrainingHistorySection = async (behavior = "smooth") => {
  await nextTick();
  window.requestAnimationFrame(() => {
    document
      .getElementById("training-history-section")
      ?.scrollIntoView({ behavior, block: "start" });
  });
};

const datasets = ref([]);
const trainedModels = ref([]);
const showModal = ref(false);
const modelName = ref("");
const selectedDataset = ref("");
const selectedTrainingModel = ref(MODEL_TYPE_DNN);
const showAdvancedTrainingConfig = ref(false);
const isStartingTraining = ref(false);
const isModelNameDirty = ref(false);
const autoGeneratedModelName = ref("");
const trainingJobs = ref([]);
const expandedTrainingJobIds = ref([]);
const trainingJobPollers = new Map();
const trainingElapsedTickerId = ref(null);
const isTrainingInfoHidden = ref(false);
const activeTrainingCreateTab = ref("selection");
const savedTrainingConfigStore = ref({});

const trainingPageTitle = computed(() => t("trainModelPage.trainingTitle"));
const currentTrainingPresetOwnerKey = computed(() => {
  const backendUserId = Number(authStore.backendUser?.id || 0);
  if (backendUserId > 0) {
    return `user:${backendUserId}`;
  }

  const fallbackIdentity = String(
    authStore.backendUser?.email ||
      authStore.backendUser?.username ||
      authStore.backendUser?.display_name ||
      "default",
  ).trim();

  return `user:${fallbackIdentity || "default"}`;
});
const VISIBLE_TRAINING_MODEL_ORDER = [
  MODEL_TYPE_DNN,
  MODEL_TYPE_BILSTM,
  MODEL_TYPE_SGD,
];
const TRAINING_MODEL_OPTION_META = {
  [MODEL_TYPE_DNN]: {
    label: "MLP",
    descriptionKey: "trainModelPage.modelOptions.mlp",
  },
  [MODEL_TYPE_BILSTM]: {
    label: "BiLSTM",
    descriptionKey: "trainModelPage.modelOptions.bilstm",
  },
  [MODEL_TYPE_SGD]: {
    label: "SGDClassifier",
    descriptionKey: "trainModelPage.modelOptions.sgd",
  },
};
const trainingCreateTabs = computed(() => [
  {
    value: "selection",
    label: t("training.segmentedTabs.selection"),
  },
  {
    value: "advanced",
    label: t("training.segmentedTabs.advanced"),
  },
]);

const trainingModelOptions = computed(() =>
  VISIBLE_TRAINING_MODEL_ORDER.map((modelType) => ({
    value: modelType,
    label: TRAINING_MODEL_OPTION_META[modelType].label,
    description: t(TRAINING_MODEL_OPTION_META[modelType].descriptionKey),
  })),
);

const currentTrainingModelLabel = computed(
  () => getModelTypeLabel(selectedTrainingModel.value) || "Model",
);
const trainingPageDraftStorageKey = computed(() =>
  getTrainingPageDraftStorageKey(currentTrainingPresetOwnerKey.value),
);

const savedTrainingConfigPresetsForSelectedModel = computed(() => {
  const ownerPresets = savedTrainingConfigStore.value?.[
    currentTrainingPresetOwnerKey.value
  ];
  if (!isPlainObject(ownerPresets)) {
    return [];
  }

  const modelPresets = ownerPresets[selectedTrainingModel.value];
  return Array.isArray(modelPresets) ? modelPresets : [];
});

const canSaveTrainingConfigPreset = computed(
  () => showModal.value && isTrainingConfigPresetsReady.value,
);
const isTrainingConfigApplyMenuOpen = ref(false);
const trainingConfigApplyMenuRef = ref(null);
const trainingConfigPresetRenameId = ref("");
const trainingConfigPresetRenameDraft = ref("");
const trainingConfigPresetRenameError = ref("");
const isSaveTrainingConfigModalOpen = ref(false);
const pendingTrainingConfigPresetName = ref("");
const saveTrainingConfigNameError = ref("");
const saveTrainingConfigNameInputRef = ref(null);

const trainingConfigPresets = ref({
  [MODEL_TYPE_SGD]: createEmptyTrainingPreset(MODEL_TYPE_SGD),
  [MODEL_TYPE_SVM]: createEmptyTrainingPreset(MODEL_TYPE_SVM),
  [MODEL_TYPE_MNB]: createEmptyTrainingPreset(MODEL_TYPE_MNB),
  [MODEL_TYPE_DNN]: createEmptyTrainingPreset(MODEL_TYPE_DNN),
  [MODEL_TYPE_BILSTM]: createEmptyTrainingPreset(MODEL_TYPE_BILSTM),
});
const isTrainingConfigPresetsReady = ref(false);
const isTrainingConfigPresetsLoading = ref(false);
let trainingConfigPresetsRequestPromise = null;

const applyBackendTrainingConfigPresets = (payload) => {
  trainingConfigPresets.value = normalizeTrainingPresetCollection(payload);
};

const fetchTrainingConfigPresets = async () => {
  if (trainingConfigPresetsRequestPromise) {
    return trainingConfigPresetsRequestPromise;
  }

  isTrainingConfigPresetsLoading.value = true;
  trainingConfigPresetsRequestPromise = (async () => {
    try {
      const response = await fetchTrainingConfigDefaultsApi({ timeout: 12000 });
      applyBackendTrainingConfigPresets(response?.data?.data);
    } catch (error) {
      console.error("Error fetching training config defaults:", error);
      applyBackendTrainingConfigPresets({});
    } finally {
      isTrainingConfigPresetsReady.value = true;
      hydrateVisibleModalTrainingConfigIfNeeded();
      isTrainingConfigPresetsLoading.value = false;
      trainingConfigPresetsRequestPromise = null;
    }
  })();

  return trainingConfigPresetsRequestPromise;
};

const cloneTrainingPreset = (modelKey) =>
  JSON.parse(
    JSON.stringify(
      trainingConfigPresets.value[modelKey] ||
        trainingConfigPresets.value[MODEL_TYPE_SGD],
    ),
  );

const trainingConfig = ref(cloneTrainingPreset(MODEL_TYPE_DNN));

const createTrainingPageDraftSnapshot = () => ({
  activeTrainingCreateTab:
    activeTrainingCreateTab.value === "advanced" ? "advanced" : "selection",
  modelName: String(modelName.value || ""),
  selectedDataset: String(selectedDataset.value || ""),
  selectedTrainingModel: String(selectedTrainingModel.value || MODEL_TYPE_SGD),
  showAdvancedTrainingConfig: Boolean(showAdvancedTrainingConfig.value),
  isModelNameDirty: Boolean(isModelNameDirty.value),
  autoGeneratedModelName: String(autoGeneratedModelName.value || ""),
  trainingConfig: JSON.parse(JSON.stringify(trainingConfig.value || {})),
});

const clearTrainingPageDraft = () => {
  try {
    sessionStorage.removeItem(trainingPageDraftStorageKey.value);
  } catch {
    // Keep the training page usable even if sessionStorage is blocked.
  }
};

const persistTrainingPageDraft = () => {
  if (!showModal.value) {
    return;
  }

  writeSessionStorageJson(
    trainingPageDraftStorageKey.value,
    createTrainingPageDraftSnapshot(),
  );
};

const restoreTrainingPageDraft = () => {
  const savedDraft = readSessionStorageJson(
    trainingPageDraftStorageKey.value,
    null,
  );
  if (!savedDraft || typeof savedDraft !== "object") {
    return false;
  }

  const normalizedModelType = VISIBLE_TRAINING_MODEL_ORDER.includes(
    String(savedDraft.selectedTrainingModel || "").trim(),
  )
    ? String(savedDraft.selectedTrainingModel || "").trim()
    : MODEL_TYPE_SGD;

  activeTrainingCreateTab.value =
    String(savedDraft.activeTrainingCreateTab || "").trim() === "advanced"
      ? "advanced"
      : "selection";
  modelName.value = String(savedDraft.modelName || "");
  selectedDataset.value = String(savedDraft.selectedDataset || "");
  selectedTrainingModel.value = normalizedModelType;
  showAdvancedTrainingConfig.value = Boolean(
    savedDraft.showAdvancedTrainingConfig,
  );
  isModelNameDirty.value = Boolean(savedDraft.isModelNameDirty);
  autoGeneratedModelName.value = String(savedDraft.autoGeneratedModelName || "");
  trainingConfig.value =
    savedDraft.trainingConfig &&
    typeof savedDraft.trainingConfig === "object" &&
    !Array.isArray(savedDraft.trainingConfig)
      ? JSON.parse(JSON.stringify(savedDraft.trainingConfig))
      : cloneTrainingPreset(normalizedModelType);
  showModal.value = true;
  return true;
};

const VERSION_PATTERN = /^(\d+)(?:\.(\d+))?/;

const parseMajorMinorVersion = (rawValue) => {
  const text = String(rawValue || "").trim();
  const match = VERSION_PATTERN.exec(text);
  if (!match) return null;

  const major = Number.parseInt(match[1], 10);
  const minor = Number.parseInt(match[2] || "0", 10);
  if (!Number.isFinite(major) || !Number.isFinite(minor)) {
    return null;
  }
  return { major, minor };
};

const toPositiveInteger = (value) => {
  const numericValue = Number(value);
  return Number.isInteger(numericValue) && numericValue > 0 ? numericValue : null;
};

const compareMajorMinor = (left, right) => {
  if (left.major !== right.major) {
    return left.major - right.major;
  }
  return left.minor - right.minor;
};

const resolveSelectedDatasetRecord = () => {
  const selectedId = String(selectedDataset.value || "").trim();
  if (!selectedId) return null;
  return (
    datasets.value.find((item) => String(item?.id ?? "") === selectedId) || null
  );
};

const resolveSelectedDatasetName = () => {
  const dataset = resolveSelectedDatasetRecord();
  return String(dataset?.name || "").trim();
};

const resolveNextVersionForCurrentContext = (modelFamily) => {
  const normalizedFamily = String(modelFamily || MODEL_TYPE_SGD)
    .trim()
    .toLowerCase();
  const selectedDatasetRecord = resolveSelectedDatasetRecord();
  const selectedDatasetId = toPositiveInteger(selectedDatasetRecord?.id);
  const selectedDatasetName = resolveSelectedDatasetName();

  const matchingModels = trainedModels.value.filter((model) => {
    const family = classifyTrainedModelFamily(model);
    if (family !== normalizedFamily) {
      return false;
    }
    if (!selectedDatasetRecord) {
      return true;
    }
    const modelDatasetId = toPositiveInteger(model?.dataset_id);
    if (selectedDatasetId && modelDatasetId) {
      return modelDatasetId === selectedDatasetId;
    }
    return String(model?.dataset_name || "").trim() === selectedDatasetName;
  });

  let highest = null;
  matchingModels.forEach((model) => {
    const parsed = parseMajorMinorVersion(model?.version);
    if (!parsed) return;
    if (!highest || compareMajorMinor(parsed, highest) > 0) {
      highest = parsed;
    }
  });

  if (!highest) {
    return "1.0";
  }
  return `${highest.major}.${highest.minor + 1}`;
};

function createDefaultTrainingModelName(modelFamily = MODEL_TYPE_SGD) {
  const normalizedFamily = String(modelFamily || MODEL_TYPE_SGD)
    .trim()
    .toLowerCase();
  const displayFamily =
    normalizedFamily === MODEL_TYPE_DNN ? "mlp" : normalizedFamily;
  const versionText =
    String(trainingConfig.value?.version || "").trim() || "1.0";
  return (
    sanitizeTrainingModelName(`${displayFamily}-v${versionText}`) ||
    `${displayFamily}-v${versionText}`
  );
}

const isUsingAutoModelName = () =>
  !isModelNameDirty.value ||
  !String(modelName.value || "").trim() ||
  String(modelName.value || "").trim() ===
    String(autoGeneratedModelName.value || "").trim();

const refreshAutoVersionAndName = (shouldAutoName = true) => {
  trainingConfig.value.version = resolveNextVersionForCurrentContext(
    selectedTrainingModel.value,
  );
  if (!shouldAutoName) {
    return;
  }

  const generatedName = createDefaultTrainingModelName(
    selectedTrainingModel.value,
  );
  modelName.value = generatedName;
  autoGeneratedModelName.value = generatedName;
  isModelNameDirty.value = false;
};

const hasPresetSectionData = (value) =>
  Boolean(value) &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

function hydrateVisibleModalTrainingConfigIfNeeded() {
  if (!showModal.value || !isTrainingConfigPresetsReady.value) {
    return;
  }

  const current = trainingConfig.value || {};
  const alreadyHydrated =
    hasPresetSectionData(current.model_config) ||
    hasPresetSectionData(current.training_config) ||
    hasPresetSectionData(current.imbalance_config) ||
    hasPresetSectionData(current.oversampler_config) ||
    hasPresetSectionData(current.undersampler_config) ||
    hasPresetSectionData(current.hybridsampler_config) ||
    hasPresetSectionData(current.data_config);

  if (alreadyHydrated) {
    return;
  }

  const selectedModelKey =
    String(selectedTrainingModel.value || "").trim() || MODEL_TYPE_SGD;
  const previousVersion = String(current.version || "").trim();
  const previousDescription = String(current.description || "").trim();

  trainingConfig.value = cloneTrainingPreset(selectedModelKey);
  if (previousVersion) {
    trainingConfig.value.version = previousVersion;
  }
  if (previousDescription) {
    trainingConfig.value.description = previousDescription;
  }

  refreshAutoVersionAndName(isUsingAutoModelName());
}

const persistSavedTrainingConfigStore = () => {
  writeLocalStorageJson(
    TRAINING_USER_CONFIG_PRESETS_STORAGE_KEY,
    savedTrainingConfigStore.value,
  );
};

const restoreSavedTrainingConfigStore = () => {
  savedTrainingConfigStore.value = normalizeSavedTrainingConfigStore(
    readLocalStorageJson(TRAINING_USER_CONFIG_PRESETS_STORAGE_KEY, {}),
  );
};

const updateSavedTrainingConfigPresetsForModel = (modelType, nextPresets) => {
  const ownerKey = currentTrainingPresetOwnerKey.value;
  const normalizedModelType = String(modelType || MODEL_TYPE_SGD).trim();
  const normalizedPresets = Array.isArray(nextPresets)
    ? nextPresets
        .map((item) => normalizeSavedTrainingConfigPreset(item, normalizedModelType))
        .filter(Boolean)
        .sort((left, right) => Number(right.savedAt) - Number(left.savedAt))
        .slice(0, MAX_SAVED_TRAINING_CONFIGS_PER_MODEL)
    : [];

  savedTrainingConfigStore.value = normalizeSavedTrainingConfigStore({
    ...savedTrainingConfigStore.value,
    [ownerKey]: {
      ...(isPlainObject(savedTrainingConfigStore.value?.[ownerKey])
        ? savedTrainingConfigStore.value[ownerKey]
        : {}),
      [normalizedModelType]: normalizedPresets,
    },
  });
  persistSavedTrainingConfigStore();
};

const buildSavedTrainingConfigPresetRecord = (name) => ({
  id: `training-preset-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  name: String(name || "").trim(),
  modelType: String(selectedTrainingModel.value || MODEL_TYPE_SGD).trim(),
  savedAt: Date.now(),
  config: buildReusableTrainingConfigSnapshot(trainingConfig.value),
});

const closeSaveTrainingConfigModal = () => {
  isSaveTrainingConfigModalOpen.value = false;
  pendingTrainingConfigPresetName.value = "";
  saveTrainingConfigNameError.value = "";
};

const showTrainingConfigLimitAlert = async () => {
  await alertDialog(
    t("training.saveConfigurationLimitReachedAlert", {
      model: currentTrainingModelLabel.value,
      max: formatLocalizedNumber(MAX_SAVED_TRAINING_CONFIGS_PER_MODEL),
    }),
    {
      title: t("training.saveConfigurationTitle"),
      variant: "warning",
      confirmText: t("common.ok"),
    },
  );
};

const openSaveTrainingConfigPresetModal = async () => {
  if (!canSaveTrainingConfigPreset.value) {
    return;
  }

  if (
    savedTrainingConfigPresetsForSelectedModel.value.length >=
    MAX_SAVED_TRAINING_CONFIGS_PER_MODEL
  ) {
    closeTrainingConfigApplyMenu();
    await showTrainingConfigLimitAlert();
    return;
  }

  closeTrainingConfigApplyMenu();
  pendingTrainingConfigPresetName.value = "";
  saveTrainingConfigNameError.value = "";
  isSaveTrainingConfigModalOpen.value = true;
  await nextTick();
  saveTrainingConfigNameInputRef.value?.focus?.();
};

const handleSaveTrainingConfigNameInput = () => {
  if (saveTrainingConfigNameError.value) {
    saveTrainingConfigNameError.value = "";
  }
};

const saveCurrentTrainingConfigPreset = async () => {
  if (!canSaveTrainingConfigPreset.value) {
    return;
  }

  const normalizedName = String(pendingTrainingConfigPresetName.value || "").trim();
  if (!normalizedName) {
    saveTrainingConfigNameError.value = t("training.saveConfigurationNameRequired");
    await nextTick();
    saveTrainingConfigNameInputRef.value?.focus?.();
    return;
  }

  const existingPresets = [...savedTrainingConfigPresetsForSelectedModel.value];
  const matchingPresetIndex = existingPresets.findIndex(
    (item) => String(item?.name || "").trim().toLowerCase() === normalizedName.toLowerCase(),
  );

  if (matchingPresetIndex >= 0) {
    const existingPreset = existingPresets[matchingPresetIndex];
    existingPresets[matchingPresetIndex] = {
      ...buildSavedTrainingConfigPresetRecord(normalizedName),
      id: existingPreset.id,
    };
    updateSavedTrainingConfigPresetsForModel(
      selectedTrainingModel.value,
      existingPresets,
    );
    closeSaveTrainingConfigModal();
    return;
  }

  if (existingPresets.length >= MAX_SAVED_TRAINING_CONFIGS_PER_MODEL) {
    closeSaveTrainingConfigModal();
    await nextTick();
    await showTrainingConfigLimitAlert();
    return;
  }

  updateSavedTrainingConfigPresetsForModel(
    selectedTrainingModel.value,
    existingPresets.concat(buildSavedTrainingConfigPresetRecord(normalizedName)),
  );
  closeSaveTrainingConfigModal();
};

const closeTrainingConfigApplyMenu = () => {
  isTrainingConfigApplyMenuOpen.value = false;
  trainingConfigPresetRenameId.value = "";
  trainingConfigPresetRenameDraft.value = "";
  trainingConfigPresetRenameError.value = "";
};

const toggleTrainingConfigApplyMenu = () => {
  if (!isTrainingConfigPresetsReady.value) {
    return;
  }
  isTrainingConfigApplyMenuOpen.value = !isTrainingConfigApplyMenuOpen.value;
};

const applyTrainingConfigSnapshot = (snapshot) => {
  const shouldAutoName = isUsingAutoModelName();
  const currentDescription = String(
    trainingConfig.value?.description || "",
  ).trim();
  const nextConfig = {
    ...cloneTrainingPreset(selectedTrainingModel.value),
    ...buildReusableTrainingConfigSnapshot(snapshot || {}),
  };

  trainingConfig.value = {
    ...nextConfig,
    version: resolveNextVersionForCurrentContext(selectedTrainingModel.value),
    description: currentDescription,
  };
  refreshAutoVersionAndName(shouldAutoName);
  closeTrainingConfigApplyMenu();
};

const applyDefaultTrainingConfigPreset = () => {
  applyTrainingConfigSnapshot(cloneTrainingPreset(selectedTrainingModel.value));
};

const applySavedTrainingConfigPreset = (preset) => {
  applyTrainingConfigSnapshot(preset?.config || {});
};

const focusTrainingConfigPresetRenameInput = async (presetId) => {
  await nextTick();
  const root = trainingConfigApplyMenuRef.value;
  if (!(root instanceof HTMLElement) || !presetId) {
    return;
  }

  const renameInput = root.querySelector(
    `#training-config-preset-rename-${String(presetId)}`,
  );
  if (renameInput instanceof HTMLInputElement) {
    renameInput.focus({ preventScroll: true });
    renameInput.select();
  }
};

const startTrainingConfigPresetRename = async (preset) => {
  const presetId = String(preset?.id || "").trim();
  if (!presetId) {
    return;
  }

  trainingConfigPresetRenameId.value = presetId;
  trainingConfigPresetRenameDraft.value = String(preset?.name || "").trim();
  trainingConfigPresetRenameError.value = "";
  await focusTrainingConfigPresetRenameInput(presetId);
};

const cancelTrainingConfigPresetRename = () => {
  trainingConfigPresetRenameId.value = "";
  trainingConfigPresetRenameDraft.value = "";
  trainingConfigPresetRenameError.value = "";
};

const handleTrainingConfigPresetRenameInput = () => {
  if (trainingConfigPresetRenameError.value) {
    trainingConfigPresetRenameError.value = "";
  }
};

const commitTrainingConfigPresetRename = async (preset) => {
  const presetId = String(preset?.id || "").trim();
  if (!presetId) {
    return;
  }

  const normalizedName = String(trainingConfigPresetRenameDraft.value || "").trim();
  if (!normalizedName) {
    trainingConfigPresetRenameError.value = t(
      "training.saveConfigurationNameRequired",
    );
    await focusTrainingConfigPresetRenameInput(presetId);
    return;
  }

  const duplicatePreset = savedTrainingConfigPresetsForSelectedModel.value.find(
    (item) =>
      String(item?.id || "").trim() !== presetId &&
      String(item?.name || "").trim().toLowerCase() === normalizedName.toLowerCase(),
  );
  if (duplicatePreset) {
    trainingConfigPresetRenameError.value = t(
      "training.configurationNameAlreadyExists",
      { name: duplicatePreset.name || normalizedName },
    );
    await focusTrainingConfigPresetRenameInput(presetId);
    return;
  }

  const nextPresets = savedTrainingConfigPresetsForSelectedModel.value.map((item) =>
    String(item?.id || "").trim() === presetId
      ? {
          ...item,
          name: normalizedName,
        }
      : item,
  );
  updateSavedTrainingConfigPresetsForModel(
    selectedTrainingModel.value,
    nextPresets,
  );
  cancelTrainingConfigPresetRename();
};

const deleteTrainingConfigPreset = async (preset) => {
  const presetId = String(preset?.id || "").trim();
  if (!presetId) {
    return;
  }

  const confirmed = await confirmDialog(
    t("training.deleteSavedConfigurationConfirm", {
      name: String(preset?.name || "").trim(),
    }),
    {
      title: t("training.deleteSavedConfigurationTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  updateSavedTrainingConfigPresetsForModel(
    selectedTrainingModel.value,
    savedTrainingConfigPresetsForSelectedModel.value.filter(
      (item) => String(item?.id || "").trim() !== presetId,
    ),
  );

  if (trainingConfigPresetRenameId.value === presetId) {
    cancelTrainingConfigPresetRename();
  }
};

const trainingJobsSectionTitle = computed(() =>
  t("trainModelPage.trainingHistory"),
);

const orderedTrainingJobs = computed(() => {
  return [...trainingJobs.value].sort((left, right) => {
    const leftStartedAt = Number(left?.startedAt || 0);
    const rightStartedAt = Number(right?.startedAt || 0);
    return rightStartedAt - leftStartedAt;
  });
});

const hasActiveTrainingJobs = computed(() =>
  trainingJobs.value.some((job) => isTrainingJobActive(job)),
);

const completedJobsCount = computed(
  () =>
    trainingJobs.value.filter((job) =>
      TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase()),
    ).length,
);

const createJobLocalId = () =>
  `job_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

const isJobDetailsOpen = (localId) =>
  expandedTrainingJobIds.value.includes(localId);

const toggleJobDetails = (localId) => {
  if (!localId) return;
  if (isJobDetailsOpen(localId)) {
    expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
      (id) => id !== localId,
    );
    return;
  }
  expandedTrainingJobIds.value = [...expandedTrainingJobIds.value, localId];
};

const getTrainingJob = (localId) =>
  trainingJobs.value.find((job) => job.localId === localId);

const stopJobPolling = (localId) => {
  const pollerId = trainingJobPollers.get(localId);
  if (pollerId) {
    clearInterval(pollerId);
    trainingJobPollers.delete(localId);
  }
};

const stopAllJobPolling = () => {
  trainingJobPollers.forEach((pollerId) => {
    clearInterval(pollerId);
  });
  trainingJobPollers.clear();
};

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
            Math.floor((Number(job.endedAt) - startedAt) / 1000),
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

const patchTrainingJob = (localId, patch) => {
  const index = trainingJobs.value.findIndex((job) => job.localId === localId);
  if (index < 0) {
    return;
  }

  const current = trainingJobs.value[index];
  const nextState = String(
    patch?.state !== undefined ? patch.state : current.state || "idle",
  ).toLowerCase();
  const nextStage =
    patch?.stage !== undefined
      ? String(patch.stage || "").trim()
      : current.stage || "";

  const normalizedProgress =
    patch?.progress === null || patch?.progress === undefined
      ? current.progress
      : normalizeJobProgress(patch.progress);

  const endedAtFromPatch = Number(patch?.endedAt || 0);
  const shouldSetEndedAt =
    TRAINING_TERMINAL_STATES.has(nextState) &&
    endedAtFromPatch <= 0 &&
    Number(current.endedAt || 0) <= 0;

  const endedAt =
    endedAtFromPatch > 0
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

  const cancelRequested =
    patch?.cancelRequested !== undefined
      ? Boolean(patch.cancelRequested)
      : TRAINING_TERMINAL_STATES.has(nextState)
        ? false
        : Boolean(current.cancelRequested);

  const patchedJob = {
    ...current,
    ...patch,
    state: nextState,
    stage: nextStage,
    cancelRequested,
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

const createTrainingJob = ({
  modelName: rawModelName,
  datasetName: rawDatasetName,
  modelType: rawModelType,
}) => {
  const localId = createJobLocalId();
  const startedAt = Date.now();
  const initialState = "starting";
  const initialStage = t("trainModelPage.stages.preparingRequest");

  const job = {
    localId,
    taskId: "",
    modelName: formatModelDisplayName(
      String(rawModelName || "").trim(),
      rawModelType,
    ),
    datasetName: String(rawDatasetName || "").trim(),
    state: initialState,
    stage: initialStage,
    cancelRequested: false,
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

const removeTrainingJob = async (localId) => {
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  if (isTrainingJobActive(target)) {
    await alertDialog(t("trainModelPage.dialogs.runningDeleteBlocked"), {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
    });
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.deleteRowConfirm"),
    {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
      confirmText: t("trainModelPage.clear"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  if (target.taskId) {
    try {
      await deleteTrainingJobApi(target.taskId);
    } catch (error) {
      console.error(
        "Failed to delete training job from backend history:",
        error,
      );
      await alertDialog(
        getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.deleteRowFailed"),
        ),
        {
          title: t("trainModelPage.dialogs.infoTitle"),
          variant: "error",
        },
      );
      return;
    }
  }

  stopJobPolling(localId);
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => id !== localId,
  );
  trainingJobs.value = trainingJobs.value.filter(
    (job) => job.localId !== localId,
  );
};

const clearCompletedTrainingJobs = async () => {
  const removableJobs = trainingJobs.value
    .filter((job) =>
      TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase()),
    )
    .map((job) => ({
      localId: job.localId,
      taskId: String(job.taskId || "").trim(),
    }));

  if (removableJobs.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.clearCompletedConfirm", {
      count: formatLocalizedNumber(removableJobs.length),
      suffix: removableJobs.length > 1 ? "s" : "",
    }),
    {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
      confirmText: t("trainModelPage.clear"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(true);
  } catch (error) {
    console.error(
      "Failed to clear completed training jobs from backend history:",
      error,
    );
    await alertDialog(
      getApiErrorMessage(
        error,
        t("trainModelPage.dialogs.clearCompletedFailed"),
      ),
      {
        title: t("trainModelPage.dialogs.infoTitle"),
        variant: "error",
      },
    );
    return;
  }

  removableJobs.forEach((job) => stopJobPolling(job.localId));
  const removeIdSet = new Set(removableJobs.map((job) => job.localId));
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => !removeIdSet.has(id),
  );
  trainingJobs.value = trainingJobs.value.filter(
    (job) => !removeIdSet.has(job.localId),
  );
};

const clearTrainingJobsHistory = async () => {
  if (trainingJobs.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.clearHistoryConfirm"),
    {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
      confirmText: t("common.clearAll"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(false);
  } catch (error) {
    console.error("Failed to clear training job history from backend:", error);
    await alertDialog(
      getApiErrorMessage(error, t("trainModelPage.dialogs.clearHistoryFailed")),
      {
        title: t("trainModelPage.dialogs.infoTitle"),
        variant: "error",
      },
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

const calculateTrainingJobElapsedSeconds = ({
  startedAt,
  endedAt,
  state,
  elapsedSeconds,
}) => {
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

const normalizeTrainingJobRecord = (item) => {
  const taskId = String(item?.task_id ?? item?.taskId ?? "").trim();
  const startedAt =
    Number(item?.started_at ?? item?.startedAt ?? Date.now()) || Date.now();
  const endedAt = Number(item?.ended_at ?? item?.endedAt ?? 0) || 0;
  const state =
    String(item?.state ?? item?.status ?? "idle").toLowerCase() || "idle";
  const progressValue =
    item?.progress === null || item?.progress === undefined
      ? null
      : normalizeJobProgress(item.progress);

  return {
    localId: taskId || createJobLocalId(),
    taskId,
    modelName: formatModelDisplayName(
      String(item?.model_name ?? item?.modelName ?? "").trim(),
      item?.model_type ?? item?.modelType,
    ),
    datasetName: String(item?.dataset_name ?? item?.datasetName ?? "").trim(),
    state,
    stage: String(item?.stage || "").trim(),
    cancelRequested: false,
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

const applyBackendTrainingJobs = (records) => {
  const localOnlyJobs = trainingJobs.value.filter(
    (job) => !String(job?.taskId || "").trim(),
  );
  const normalizedJobs = Array.isArray(records)
    ? records
        .filter((item) => item && typeof item === "object")
        .map(normalizeTrainingJobRecord)
    : [];

  trainingJobs.value = [...normalizedJobs, ...localOnlyJobs];
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (localId) => trainingJobs.value.some((job) => job.localId === localId),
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

const fetchTrainingJobs = async () => {
  try {
    const response = await fetchTrainingJobsApi({ timeout: 12000 });
    applyBackendTrainingJobs(response?.data?.data);
  } catch (error) {
    console.error("Error fetching training jobs:", error);
  }
};

const toggleTrainingInfoVisibility = () => {
  isTrainingInfoHidden.value = !isTrainingInfoHidden.value;
};

const fetchTrainedModels = async () => {
  try {
    const response = await fetchTrainedModelsApi({ timeout: 12000 });
    trainedModels.value = response.data || [];
  } catch (error) {
    console.error("Error fetching trained models:", error);
    trainedModels.value = [];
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

function applyTrainingModelPreset(modelFamily, shouldAutoName = true) {
  trainingConfig.value = cloneTrainingPreset(modelFamily);
  refreshAutoVersionAndName(shouldAutoName);
}

function resetTrainingFormState() {
  modelName.value = "";
  selectedDataset.value = "";
  selectedTrainingModel.value = MODEL_TYPE_DNN;
  showAdvancedTrainingConfig.value = false;
  activeTrainingCreateTab.value = "selection";
  trainingConfig.value = cloneTrainingPreset(MODEL_TYPE_DNN);
  isModelNameDirty.value = false;
  autoGeneratedModelName.value = "";
}

function prepareTrainingFormForNewSession() {
  if (
    !isTrainingConfigPresetsReady.value &&
    !isTrainingConfigPresetsLoading.value
  ) {
    fetchTrainingConfigPresets();
  }
  if (!restoreTrainingPageDraft()) {
    showModal.value = true;
    resetTrainingFormState();
    applyTrainingModelPreset(MODEL_TYPE_DNN, true);
  }
  hydrateVisibleModalTrainingConfigIfNeeded();
}

function handleModelNameInput() {
  isModelNameDirty.value = true;
}

function handleTrainingModelChange() {
  applyTrainingModelPreset(
    selectedTrainingModel.value,
    isUsingAutoModelName(),
  );
  closeTrainingConfigApplyMenu();
  closeSaveTrainingConfigModal();
}

function handleTrainingDatasetChange(value) {
  selectedDataset.value = value;
  refreshAutoVersionAndName(isUsingAutoModelName());
}

function closeModal(force = false) {
  if (isStartingTraining.value && !force) {
    return;
  }

  clearTrainingPageDraft();
  resetTrainingFormState();
  showModal.value = false;
  closeTrainingConfigApplyMenu();
  closeSaveTrainingConfigModal();
  router.push({ name: TRAIN_MODEL_ROUTE_NAME });
}

const handleTrainingPagePointerDown = (event) => {
  if (!isTrainingConfigApplyMenuOpen.value) {
    return;
  }

  const menuRoot = trainingConfigApplyMenuRef.value;
  const target = event?.target;
  if (menuRoot instanceof HTMLElement && target instanceof Node) {
    if (menuRoot.contains(target)) {
      return;
    }
  }

  closeTrainingConfigApplyMenu();
};

const handleTrainingPageKeydown = (event) => {
  if (event?.key === "Escape") {
    closeTrainingConfigApplyMenu();
  }
};

async function startTraining() {
  if (isStartingTraining.value) {
    return;
  }

  if (!selectedTrainingModel.value || !selectedDataset.value) {
    await alertDialog(t("trainModelPage.dialogs.selectionRequired"), {
      title: t("trainModelPage.dialogs.startTitle"),
      variant: "warning",
    });
    return;
  }

  const dataset = resolveSelectedDatasetRecord();
  if (!dataset) {
    await alertDialog(t("trainModelPage.dialogs.selectedDatasetMissing"), {
      title: t("trainModelPage.dialogs.startTitle"),
      variant: "error",
    });
    return;
  }

  const safeModelName =
    sanitizeTrainingModelName(modelName.value) ||
    createDefaultTrainingModelName(selectedTrainingModel.value);
  const formattedModelName = formatModelDisplayName(
    safeModelName,
    selectedTrainingModel.value,
  );
  modelName.value = formattedModelName;

  const requestConfig = JSON.parse(JSON.stringify(trainingConfig.value));
  requestConfig.version =
    String(requestConfig.version || "").trim() ||
    resolveNextVersionForCurrentContext(selectedTrainingModel.value);

  const trainingDescription =
    String(requestConfig.description || "").trim() ||
    t("trainModelPage.dialogs.defaultDescription", {
      model: getModelTypeLabel(selectedTrainingModel.value),
      dataset: dataset.name,
    });

  const requestPayload = {
    dataset_name: dataset.name,
    dataset_id: toPositiveInteger(dataset.id),
    display_name: formattedModelName,
    model_type: selectedTrainingModel.value,
    framework: requestConfig.framework,
    data_config: requestConfig.data_config || {},
    model_config: requestConfig.model_config || {},
    training_config: requestConfig.training_config || {},
    imbalance_config: requestConfig.imbalance_config || {},
    oversampler_config: requestConfig.oversampler_config || {},
    undersampler_config: requestConfig.undersampler_config || {},
    hybridsampler_config: requestConfig.hybridsampler_config || {},
    version: requestConfig.version,
    description: trainingDescription,
  };

  isStartingTraining.value = true;
  try {
    try {
      const preflightResponse = await trainPreflightApi(requestPayload);
      const preflight = preflightResponse?.data || {};
      if (!preflight.ready) {
        const issues = Array.isArray(preflight.issues)
          ? preflight.issues.filter((item) => String(item || "").trim())
          : [];
        const detailText =
          issues.length > 0
            ? issues.join("\n")
            : t("trainModelPage.dialogs.preflightFailed");

        await alertDialog(detailText, {
          title: t("trainModelPage.dialogs.preflightTitle"),
          variant: "warning",
        });
        return;
      }
    } catch (error) {
      await alertDialog(
        getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.preflightUnavailable"),
        ),
        {
          title: t("trainModelPage.dialogs.preflightTitle"),
          variant: "error",
        },
      );
      return;
    }

    const localJobId = createTrainingJob({
      modelName: formattedModelName,
      datasetName: dataset.name,
      modelType: selectedTrainingModel.value,
    });
    resetTrainingFormState();
    showModal.value = true;
    hydrateVisibleModalTrainingConfigIfNeeded();

    try {
      const response = await startTrainingApi(requestPayload);
      const taskId = String(response?.data?.task_id ?? "").trim();
      if (!taskId) {
        throw new Error(t("trainModelPage.dialogs.taskIdMissing"));
      }

      patchTrainingJob(localJobId, {
        taskId,
        state: "pending",
        stage: t("trainModelPage.stages.requestAccepted"),
        progress: 12,
      });
      startPollingTrainingJob(localJobId);
    } catch (error) {
      console.error("Error starting training:", error);
      patchTrainingJob(localJobId, {
        state: "error",
        stage: getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.startFailed", { model: safeModelName }),
        ),
        progress: 100,
        error: getApiErrorMessage(error, ""),
      });
      stopJobPolling(localJobId);
    }
  } finally {
    isStartingTraining.value = false;
  }
}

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
      const isCancelRequested = Boolean(currentJob.cancelRequested);

      if (status === "SUCCESS") {
        patchTrainingJob(localId, {
          state: "success",
          stage: isCancelRequested
            ? backendStage || t("trainModelPage.stages.completedBeforeCancel")
            : backendStage || t("trainModelPage.stages.completed"),
          cancelRequested: false,
          progress: 100,
        });
        stopJobPolling(localId);
        fetchTrainedModels();
        return;
      }

      if (status === "PENDING" || status === "RECEIVED") {
        if (isCancelRequested) {
          cancelTrainingApi(currentTaskId, { force: true }).catch(() => {});
        }
        patchTrainingJob(localId, {
          state: isCancelRequested ? "canceling" : "pending",
          stage: isCancelRequested
            ? backendStage || t("trainModelPage.stages.cancelRequested")
            : backendStage || t("trainModelPage.stages.queued"),
          progress:
            backendProgress ?? (isCancelRequested ? currentJob.progress : 20),
        });
        return;
      }

      if (
        status === "STARTED" ||
        status === "RUNNING" ||
        status === "PROGRESS"
      ) {
        if (isCancelRequested) {
          cancelTrainingApi(currentTaskId, { force: true }).catch(() => {});
        }
        patchTrainingJob(localId, {
          state: isCancelRequested ? "canceling" : "running",
          stage: isCancelRequested
            ? backendStage || t("trainModelPage.stages.cancelRequested")
            : backendStage || t("trainModelPage.stages.running"),
          progress:
            backendProgress ?? (isCancelRequested ? currentJob.progress : 65),
        });
        return;
      }

      if (
        status === "REVOKE_REQUESTED" ||
        status === "CANCELING" ||
        status === "CANCELLING"
      ) {
        patchTrainingJob(localId, {
          state: "canceling",
          stage: backendStage || t("trainModelPage.stages.cancelRequested"),
          cancelRequested: true,
          progress: backendProgress ?? currentJob.progress,
        });
        return;
      }

      if (status === "REVOKED") {
        patchTrainingJob(localId, {
          state: "canceled",
          stage: backendStage || t("trainModelPage.stages.canceled"),
          cancelRequested: false,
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
            ? backendStage || t("trainModelPage.stages.canceled")
            : errorDetails
              ? t("trainModelPage.stages.failedWithError", {
                  error: errorDetails,
                })
              : backendStage || t("trainModelPage.stages.failedLogs"),
          cancelRequested: false,
          progress: backendProgress ?? 100,
          error: errorDetails || "",
        });
        stopJobPolling(localId);
        return;
      }

      if (status === "ERROR") {
        patchTrainingJob(localId, {
          state: "error",
          stage: backendStage || t("trainModelPage.stages.failedLogs"),
          cancelRequested: false,
          progress: backendProgress ?? 100,
        });
        stopJobPolling(localId);
        return;
      }

      patchTrainingJob(localId, {
        state: isCancelRequested ? "canceling" : "running",
        stage: isCancelRequested
          ? backendStage || t("trainModelPage.stages.cancelRequested")
          : backendStage ||
            t("trainModelPage.stages.currentStatus", {
              status: status || "UNKNOWN",
            }),
        progress: backendProgress ?? currentJob.progress,
      });
    } catch (error) {
      console.error("Error fetching training status:", error);
      patchTrainingJob(localId, {
        state: "error",
        stage: t("trainModelPage.stages.progressFetchFailed"),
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

async function cancelTrainingJob(localId, options = {}) {
  const { skipConfirm = false, force = true } = options;
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  const taskId = String(target.taskId || "").trim();
  if (!taskId || (target.state === "canceling" && !force)) {
    return;
  }

  if (!skipConfirm) {
    const confirmed = await confirmDialog(
      force
        ? t("trainModelPage.dialogs.cancelNow")
        : t("trainModelPage.dialogs.cancelConfirm"),
      {
        title: t("trainModelPage.dialogs.cancelTitle"),
        variant: "warning",
        confirmText: t("trainModelPage.dialogs.cancelTask"),
        cancelText: t("trainModelPage.dialogs.keepRunning"),
      },
    );
    if (!confirmed) {
      return;
    }
  }

  patchTrainingJob(localId, {
    state: "canceling",
    stage: t("trainModelPage.stages.sendingCancel"),
    cancelRequested: true,
    progress: target.progress,
  });

  try {
    const response = await cancelTrainingApi(taskId, { force });
    const status = String(response?.data?.status ?? "").toUpperCase();
    const message = String(response?.data?.message ?? "").trim();
    const stageText = message || t("trainModelPage.stages.cancelRequested");

    if (
      status === "REVOKED" ||
      status === "CANCELED" ||
      status === "CANCELLED"
    ) {
      patchTrainingJob(localId, {
        state: "canceled",
        stage: t("trainModelPage.stages.canceled"),
        cancelRequested: false,
        progress: target.progress ?? 0,
      });
      stopJobPolling(localId);
      return;
    }

    if (status === "SUCCESS") {
      patchTrainingJob(localId, {
        state: "success",
        stage: t("trainModelPage.stages.completedBeforeCancel"),
        cancelRequested: false,
        progress: 100,
      });
      stopJobPolling(localId);
      fetchTrainedModels();
      return;
    }

    if (status === "FAILURE" || status === "ERROR") {
      patchTrainingJob(localId, {
        state: "failure",
        stage: stageText || t("trainModelPage.stages.failedCancel"),
        cancelRequested: false,
        progress: target.progress ?? 100,
      });
      stopJobPolling(localId);
      return;
    }

    patchTrainingJob(localId, {
      state: "canceling",
      stage: stageText,
      cancelRequested: true,
      progress: target.progress,
    });
    startPollingTrainingJob(localId);
  } catch (error) {
    console.error("Failed to cancel training task:", error);
    await alertDialog(
      getApiErrorMessage(error, t("trainModelPage.dialogs.cancelFailed")),
      {
        title: t("trainModelPage.dialogs.cancelTitle"),
        variant: "error",
      },
    );
    patchTrainingJob(localId, {
      state: String(target.state || "running").toLowerCase(),
      stage:
        String(target.state || "").toLowerCase() === "pending"
          ? t("trainModelPage.stages.queued")
          : t("trainModelPage.stages.stillRunning"),
      cancelRequested: false,
      progress: target.progress,
      error: getApiErrorMessage(error, ""),
    });
  }
}

onMounted(async () => {
  document.addEventListener("pointerdown", handleTrainingPagePointerDown);
  document.addEventListener("keydown", handleTrainingPageKeydown);
  restoreSavedTrainingConfigStore();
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
  prepareTrainingFormForNewSession();

  if (route.hash === "#training-history-section") {
    await scrollToTrainingHistorySection("auto");
  }
});

watch([trainedModels, datasets], () => {
  if (!showModal.value) {
    return;
  }
  refreshAutoVersionAndName(isUsingAutoModelName());
});

watch(
  [activeTrainingCreateTab, selectedTrainingModel],
  () => {
    closeTrainingConfigApplyMenu();
    closeSaveTrainingConfigModal();
  },
);

watch(
  [
    showModal,
    activeTrainingCreateTab,
    modelName,
    selectedDataset,
    selectedTrainingModel,
    showAdvancedTrainingConfig,
    isModelNameDirty,
    autoGeneratedModelName,
    trainingConfig,
  ],
  () => {
    persistTrainingPageDraft();
  },
  { deep: true },
);

watch(
  () => route.hash,
  async (hash) => {
    if (hash !== "#training-history-section") {
      return;
    }
    await scrollToTrainingHistorySection();
  },
);

onUnmounted(() => {
  document.removeEventListener("pointerdown", handleTrainingPagePointerDown);
  document.removeEventListener("keydown", handleTrainingPageKeydown);
  stopAllJobPolling();
  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
});
</script>
<style src="../styles/Training.css"></style>
