<!-- File: src/views/Model.vue | Purpose: Model detail page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          container-class="app-page-header app-page-header--title-centered model-page-header"
          left-class="app-page-header-left model-top-actions-left model-page-header-left"
          right-class="app-page-header-right model-top-actions-right model-page-header-right"
          title-class="app-page-title app-page-title--centered model-page-title"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="modelPageTitle"
          :title-tooltip="modelPageTitle"
          :show-info="false"
          :info-aria-label="t('modelPage.infoAriaLabel')"
          :info-title="t('modelPage.infoTitle')"
          :info-lines="translateList('modelPage.infoLines')"
          :show-back-button="true"
          @back="goBack"
        />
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
                <section class="detail-card model-details-card">
                  <div class="model-details-header">
                    <h3 class="model-details-title">
                      {{ t("modelPage.modelDetails") }}
                    </h3>
                    <div class="model-header-actions compact-icon-actions">
                      <AppIconActionButton
                        icon="chat"
                        variant="action"
                        :aria-label="t('modelPage.useInChat')"
                        :tooltip="t('modelPage.chat')"
                        @click="goToChatWithModel"
                      />

                      <AppIconActionButton
                        icon="delete"
                        variant="delete"
                        :aria-label="t('modelPage.deleteModel')"
                        :tooltip="t('modelPage.deleteModel')"
                        @click="deleteModel"
                      />
                    </div>
                  </div>
                  <div class="model-detail-grid">
                    <p class="model-detail-item">
                      <strong>{{ t("modelPage.modelType") }}:</strong>
                      {{ getModelTypeLabel(model.model_type) }}
                    </p>
                    <p class="model-detail-item">
                      <strong>{{ t("modelPage.sourceDataset") }}:</strong>
                      <span
                        class="model-detail-value-text"
                        :title="model.dataset_name"
                      >
                        {{ model.dataset_name }}
                      </span>
                    </p>
                    <p class="model-detail-item">
                      <strong>{{ getModelScopeFieldLabel(model) }}:</strong>
                      {{ getModelScopeLabel(model) }}
                    </p>
                    <p class="model-detail-item">
                      <strong>{{ t("modelPage.version") }}:</strong>
                      {{
                        fullTrainingConfiguration.version ||
                        model.version ||
                        "N/A"
                      }}
                    </p>
                    <p class="model-detail-item">
                      <strong>{{ t("modelPage.totalIntents") }}:</strong>
                      {{ totalIntentCount ?? "N/A" }}
                    </p>
                    <p class="model-detail-item">
                      <strong>{{ t("modelPage.trainingDate") }}:</strong>
                      {{ formatDateTime(model.updated_at) }}
                    </p>
                    <div class="model-detail-item model-detail-config-item">
                      <strong>{{ t("modelPage.trainingConfiguration") }}:</strong>
                      <button
                        type="button"
                        class="metrics-toolbar-button config-detail-trigger"
                        @click.stop="openConfigurationDetailsModal"
                      >
                        {{ t("modelPage.details") }}
                      </button>
                    </div>
                  </div>
                </section>

                <Teleport to="body">
                  <div
                    v-if="isConfigurationDetailsModalOpen"
                    class="model-config-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    :aria-label="t('modelPage.trainingConfigurationDetails')"
                    @click.self="closeConfigurationDetailsModal"
                  >
                    <div class="model-config-modal">
                      <div class="model-config-modal-header">
                        <h3>{{ t("modelPage.trainingConfiguration") }}</h3>
                        <button
                          type="button"
                          class="model-config-modal-close"
                          :aria-label="t('modelPage.closeConfigurationDetails')"
                          @click="closeConfigurationDetailsModal"
                        >
                          <span class="app-close-glyph" aria-hidden="true"></span>
                        </button>
                      </div>
                      <div class="flex gap-4 border-b border-gray-200 mb-4 pb-2">
                        <button
                          type="button"
                          class="tab-btn px-4 py-2 font-medium text-sm transition-all border-b-2"
                          :class="configModalTab === 'grouped' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'"
                          @click="configModalTab = 'grouped'"
                        >
                          Parameters View
                        </button>
                        <button
                          type="button"
                          class="tab-btn px-4 py-2 font-medium text-sm transition-all border-b-2"
                          :class="configModalTab === 'raw' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'"
                          @click="configModalTab = 'raw'"
                        >
                          Raw JSON
                        </button>
                      </div>

                      <div v-if="hasTrainingConfiguration">
                        <!-- Grouped Parameters View -->
                        <div v-if="configModalTab === 'grouped'" class="space-y-4">
                          <div
                            v-if="isObjectWithKeys(fullTrainingConfiguration.model_config)"
                            class="config-card p-4 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <h4 class="text-sm font-bold text-green-800 border-b pb-1 mb-2">Model Config</h4>
                            <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                              <div v-for="(val, key) in fullTrainingConfiguration.model_config" :key="key" class="flex justify-between py-1 border-b border-slate-100">
                                <span class="font-medium text-slate-500">{{ key }}</span>
                                <span class="text-slate-800 font-semibold">{{ val }}</span>
                              </div>
                            </div>
                          </div>

                          <div
                            v-if="isObjectWithKeys(fullTrainingConfiguration.training_config)"
                            class="config-card p-4 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <h4 class="text-sm font-bold text-green-800 border-b pb-1 mb-2">Training Config</h4>
                            <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                              <div v-for="(val, key) in fullTrainingConfiguration.training_config" :key="key" class="flex justify-between py-1 border-b border-slate-100">
                                <span class="font-medium text-slate-500">{{ key }}</span>
                                <span class="text-slate-800 font-semibold">{{ val }}</span>
                              </div>
                            </div>
                          </div>

                          <div
                            v-if="isObjectWithKeys(fullTrainingConfiguration.imbalance_config)"
                            class="config-card p-4 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <h4 class="text-sm font-bold text-green-800 border-b pb-1 mb-2">Imbalance Config</h4>
                            <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                              <div v-for="(val, key) in fullTrainingConfiguration.imbalance_config" :key="key" class="flex justify-between py-1 border-b border-slate-100">
                                <span class="font-medium text-slate-500">{{ key }}</span>
                                <span class="text-slate-800 font-semibold">{{ val }}</span>
                              </div>
                            </div>
                          </div>

                          <div
                            v-if="isObjectWithKeys(fullTrainingConfiguration.data_config)"
                            class="config-card p-4 bg-slate-50 border border-slate-200 rounded-lg"
                          >
                            <h4 class="text-sm font-bold text-green-800 border-b pb-1 mb-2">Data Config</h4>
                            <div class="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                              <div v-for="(val, key) in fullTrainingConfiguration.data_config" :key="key" class="flex justify-between py-1 border-b border-slate-100">
                                <span class="font-medium text-slate-500">{{ key }}</span>
                                <span class="text-slate-800 font-semibold">{{ val }}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- Raw JSON View -->
                        <div v-else class="config-grid">
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.data_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">data_config</p>
                            <pre class="config-json">{{
                              formatJson(fullTrainingConfiguration.data_config)
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.model_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">model_config</p>
                            <pre class="config-json">{{
                              formatJson(fullTrainingConfiguration.model_config)
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.training_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">training_config</p>
                            <pre class="config-json">{{
                              formatJson(
                                fullTrainingConfiguration.training_config,
                              )
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.imbalance_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">imbalance_config</p>
                            <pre class="config-json">{{
                              formatJson(
                                fullTrainingConfiguration.imbalance_config,
                              )
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.oversampler_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">oversampler_config</p>
                            <pre class="config-json">{{
                              formatJson(
                                fullTrainingConfiguration.oversampler_config,
                              )
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.undersampler_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">undersampler_config</p>
                            <pre class="config-json">{{
                              formatJson(
                                fullTrainingConfiguration.undersampler_config,
                              )
                            }}</pre>
                          </div>
                          <div
                            v-if="
                              isObjectWithKeys(
                                fullTrainingConfiguration.hybridsampler_config,
                              )
                            "
                            class="config-card"
                          >
                            <p class="config-card-title">hybridsampler_config</p>
                            <pre class="config-json">{{
                              formatJson(
                                fullTrainingConfiguration.hybridsampler_config,
                              )
                            }}</pre>
                          </div>
                        </div>
                      </div>
                      <p v-else class="config-empty-state">
                        {{ t("modelPage.noConfiguration") }}
                      </p>
                      <div class="model-config-modal-footer">
                        <button
                          type="button"
                          class="metrics-toolbar-button"
                          @click="closeConfigurationDetailsModal"
                        >
                          {{ t("common.close") }}
                        </button>
                      </div>
                    </div>
                  </div>
                </Teleport>

                <section
                  v-if="modelSectionTabs.length > 0"
                  class="model-tabbed-section"
                >
                  <div class="page-segmented-tabs-wrap model-segmented-tabs-wrap">
                    <AppSegmentedTabs
                      v-model="activeModelTab"
                      :aria-label="t('modelPage.infoTitle')"
                      :options="modelSectionTabs"
                      root-class="model-section-tabs"
                    />
                  </div>
                  <div
                    v-if="performance"
                    v-show="activeModelTab === 'dashboard'"
                    class="detail-card section-container"
                  >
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
                    v-show="activeModelTab === 'matrix'"
                    class="detail-card section-container"
                  >
                    <div class="section-content performance-section-content">
                      <p
                        v-if="accuracy !== null"
                        class="performance-overall-accuracy"
                      >
                        {{ t("modelPage.overallAccuracy") }}: {{ (accuracy * 100).toFixed(2) }}%
                      </p>
                      <div class="table-responsive metrics-table-wrap">
                        <div class="table-header table-header-inline">
                          <p><strong>{{ t("modelPage.performanceSummary") }}:</strong></p>
                          <span
                            class="performance-summary-export-wrap"
                            :data-tooltip="t('common.export')"
                          >
                            <button
                              type="button"
                              class="metrics-toolbar-button menu-toggle icon-only-button performance-summary-export-btn"
                              :aria-label="t('modelPage.exportPerformanceSummary')"
                              :disabled="
                                !canExportPerformanceSummary ||
                                isExportingPerformanceSummaryPng
                              "
                              @click="handlePerformanceSummaryExportPng"
                            >
                              <AppIcon name="export" />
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
                              <th>{{ t("modelPage.avg") }}</th>
                              <th>{{ t("modelPage.precision") }}</th>
                              <th>{{ t("modelPage.recall") }}</th>
                              <th>{{ t("modelPage.f1Score") }}</th>
                              <th>{{ t("modelPage.support") }}</th>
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
                        <div class="table-header table-header-inline">
                          <p><strong>{{ t("modelPage.performanceDetails") }}:</strong></p>
                          <div class="performance-table-toolbar">
                            <div class="performance-search-input">
                              <AppIcon name="search" />
                              <input
                                v-model.trim="performanceSearchQuery"
                                type="text"
                                :placeholder="t('modelPage.searchClassOrIntent')"
                                :aria-label="t('modelPage.searchPerformanceDetails')"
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
                                <span>{{
                                  selectedPerformanceSortOptionLabel
                                }}</span>
                                <AppIcon name="chevron-down" />
                              </button>

                              <div
                                v-if="isPerformanceSortKeyMenuOpen"
                                class="file-menu performance-filter-options"
                              >
                                <button
                                  v-for="option in performanceSortOptions"
                                  :key="`perf-sort-${option.value}`"
                                  type="button"
                                  class="file-menu-item performance-filter-option"
                                  :class="{
                                    active: option.value === performanceSortKey,
                                  }"
                                  @click.stop="
                                    selectPerformanceSortKey(option.value)
                                  "
                                >
                                  <span>{{ option.label }}</span>
                                  <AppIcon
                                    name="check"
                                    :class="{
                                      visible:
                                        option.value === performanceSortKey,
                                    }"
                                  />
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              class="metrics-toolbar-button"
                              @click="togglePerformanceSortDirection"
                            >
                              {{
                                performanceSortDirection === "asc"
                                  ? t("modelPage.lowToHigh")
                                  : t("modelPage.highToLow")
                              }}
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
                                <AppIcon name="export" />
                                {{ t("common.export") }}
                                <AppIcon name="chevron-down" />
                              </button>

                              <div
                                v-if="isPerformanceExportMenuOpen"
                                class="file-menu"
                              >
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="
                                    selectPerformanceExportFormat('xlsx')
                                  "
                                >
                                  XLSX
                                </button>
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="
                                    selectPerformanceExportFormat('png')
                                  "
                                >
                                  PNG
                                </button>
                                <button
                                  class="file-menu-item"
                                  :disabled="!canExportPerformance"
                                  @click.stop="
                                    selectPerformanceExportFormat('csv')
                                  "
                                >
                                  CSV
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                        <table
                          class="data-table metrics-table metrics-detail-table"
                        >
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
                              <th>{{ t("modelPage.classLabel") }}</th>
                              <th>{{ t("modelPage.intent") }}</th>
                              <th>{{ t("modelPage.precision") }}</th>
                              <th>{{ t("modelPage.recall") }}</th>
                              <th>{{ t("modelPage.f1Score") }}</th>
                              <th>{{ t("modelPage.support") }}</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr
                              v-for="row in sortedPerformanceRows"
                              :key="`perf-${row.classId}-${row.label}`"
                            >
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
                            <p><strong>{{ t("modelPage.confusionMatrix") }}:</strong></p>
                            <div class="confusion-toolbar">
                              <label for="confusion-top-k">{{ t("modelPage.topIntents") }}</label>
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
                            {{ t("modelPage.confusionMatrixHelp") }}
                          </p>
                          <div class="confusion-table-wrap">
                            <table class="data-table confusion-table">
                              <thead>
                                <tr>
                                  <th class="confusion-sticky-col">{{ t("modelPage.intent") }}</th>
                                  <th
                                    v-for="column in confusionColumnHeaders"
                                    :key="`conf-col-${column.index}`"
                                  >
                                    C{{ column.classId }}
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr
                                  v-for="row in confusionDisplayRows"
                                  :key="`conf-row-${row.index}`"
                                >
                                  <td class="confusion-sticky-col">
                                    <span class="confusion-class-chip"
                                      >C{{ row.classId }}</span
                                    >
                                    <span class="confusion-intent-label">{{
                                      row.label
                                    }}</span>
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
                          {{ t("modelPage.noConfusionMatrix") }}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
              <div v-else>
                <div class="no-model">
                  <button class="back-btn" @click="goBack">
                    <AppIcon name="back" />
                    {{ t("common.back") }}
                  </button>
                  <h2 class="text-center error-text">
                    {{
                      modelLoadError ||
                      t("modelPage.loadErrorFallback")
                    }}
                  </h2>
                  <button class="back-btn" @click="loadModelData">{{ t("modelPage.retry") }}</button>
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
/**
 * Purpose: Model detail page (metadata, metrics dashboard, matrix, exports, and delete/chat actions).
 * Used by: Route `/model/:id`.
 * Created for: Give one complete inspection surface for trained model quality and configuration.
 */
import { computed, ref, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import IntentMetricsCharts from "../components/model/IntentMetricsCharts.vue";
import {
  deleteModelApi,
  fetchModelByIdApi,
  fetchModelMetricsApi,
  fetchTrainedModelsApi,
  fetchTrainedModelsFullApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { downloadBlob } from "../composables/fileDownload";
import {
  MODEL_TYPE_SGD,
  formatModelDisplayName,
  getModelTypeLabel,
  normalizeModelType,
} from "../composables/modelType";
import {
  buildMetricsOverview,
  buildPerformanceRows,
  buildTrainingConfiguration,
  extractModelList,
  filterPerformanceRows,
  findModelById,
  hasTrainingConfigurationSections,
  normalizeModelId,
  normalizePerformanceSearchQuery,
  parseMetricsPayload,
  resolveModelIdentifier,
  resolveTotalIntentCount,
  sortPerformanceRows,
  toFiniteNumber,
} from "../composables/modelDetailUtils";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import { useClickOutside } from "../composables/useClickOutside";
import { createStoredZipBlob } from "../composables/zipBlob";
import {
  CHAT_MODEL_SELECTION_STORAGE_KEY,
  MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
  MODEL_PAGE_ACTIVE_TAB_STORAGE_KEY,
} from "../composables/storageKeys";
import {
  readSessionStorageJson,
  writeLocalStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";

// router: Router instance used for navigation actions.
const router = useRouter();
// route: Current route object (params/query/path info).
const route = useRoute();
// i18n: Translate only user-facing page chrome, not technical metrics/config keys.
const { t, tm, rt } = useI18n();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog } = useAppDialog();

const translateList = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((item) => rt(item)) : [];
};

// Core model payload + metric payload.
const model = ref();

// performance: Reactive state bound to template behavior.
const performance = ref();
// accuracy: Reactive state bound to template behavior.
const accuracy = ref(null);
// summary: Reactive state bound to template behavior.
const summary = ref();
// isLoading: Reactive state bound to template behavior.
const isLoading = ref(true);
// isConfigurationDetailsModalOpen: Reactive state bound to template behavior.
const isConfigurationDetailsModalOpen = ref(false);
const configModalTab = ref("grouped");
// modelLoadError: Reactive state bound to template behavior.
const modelLoadError = ref("");
const activeModelTab = ref(
  String(readSessionStorageJson(MODEL_PAGE_ACTIVE_TAB_STORAGE_KEY, "dashboard") || "")
    .trim() === "matrix"
    ? "matrix"
    : "dashboard",
);
// performanceSearchQuery: Reactive state bound to template behavior.
const performanceSearchQuery = ref("");
// performanceSortKey: Reactive state bound to template behavior.
const performanceSortKey = ref("classId");
// performanceSortDirection: Reactive state bound to template behavior.
const performanceSortDirection = ref("asc");
// performanceSortKeyMenuRef: Reactive state bound to template behavior.
const performanceSortKeyMenuRef = ref(null);
// isPerformanceSortKeyMenuOpen: Reactive state bound to template behavior.
const isPerformanceSortKeyMenuOpen = ref(false);
// performanceExportMenuRef: Reactive state bound to template behavior.
const performanceExportMenuRef = ref(null);
// isPerformanceExportMenuOpen: Reactive state bound to template behavior.
const isPerformanceExportMenuOpen = ref(false);
// isExportingPerformanceSummaryPng: Reactive state bound to template behavior.
const isExportingPerformanceSummaryPng = ref(false);
// confusionMatrixValues: Reactive state bound to template behavior.
const confusionMatrixValues = ref([]);
// confusionMatrixLabels: Reactive state bound to template behavior.
const confusionMatrixLabels = ref([]);
// confusionTopK: Reactive state bound to template behavior.
const confusionTopK = ref(10);

// Sort controls for performance matrix table and chart export menus.
const performanceSortOptions = computed(() => [
  { value: "classId", label: t("modelPage.classId") },
  { value: "label", label: t("modelPage.intentName") },
  { value: "precision", label: t("modelPage.precision") },
  { value: "recall", label: t("modelPage.recall") },
  { value: "f1", label: t("modelPage.f1Score") },
  { value: "support", label: t("modelPage.support") },
]);

// confusionTopKOptions: Constant options/config data for this page.
const confusionTopKOptions = [5, 10, 20, 30];

// Canonical model id from route; guards empty/invalid ids.
const routeModelId = computed(() => normalizeModelId(route.params.id));

const resolveDisplayModelName = (rawName, rawType) =>
  formatModelDisplayName(rawName, rawType);

const resolveModelDisplayLabel = (modelValue) =>
  resolveDisplayModelName(
    modelValue?.display_name || modelValue?.name || "",
    modelValue?.model_type,
  );

const normalizeModelScopeVisibility = (value) =>
  String(value || "").trim().toLowerCase() === "global"
    ? "global"
    : "organization";

const getModelVisibility = (modelValue) =>
  normalizeModelScopeVisibility(
    modelValue?.visibility ??
      (Number(modelValue?.org_id) === 0 ? "global" : "organization"),
  );

const getModelOrganizationName = (modelValue) => {
  const explicitName = String(modelValue?.organization_name || "").trim();
  if (explicitName) {
    return explicitName;
  }

  if (getModelVisibility(modelValue) === "global") {
    return t("common.global");
  }

  const orgId = Number(modelValue?.org_id ?? 0);
  return orgId > 0
    ? t("common.organizationWithId", { id: orgId })
    : t("userAccessPage.table.organization");
};

const getModelScopeLabel = (modelValue) =>
  getModelVisibility(modelValue) === "global"
    ? t("common.global")
    : getModelOrganizationName(modelValue);

const getModelScopeFieldLabel = (modelValue) =>
  getModelVisibility(modelValue) === "global"
    ? t("common.scope")
    : t("userAccessPage.table.organization");

// modelPageTitle: Computed value derived from reactive state.
const modelPageTitle = computed(() => {
  const displayLabel = resolveModelDisplayLabel(model.value);
  if (displayLabel) {
    return displayLabel;
  }
  if (model.value) {
    return `${getModelTypeLabel(model.value.model_type)} ${model.value.model_id}`;
  }
  return t("modelPage.detailsTitle");
});

const modelSectionTabs = computed(() => {
  if (performance.value) {
    return [
      { value: "dashboard", label: t("modelPage.performanceDashboard") },
      { value: "matrix", label: t("modelPage.performanceMatrix") },
    ];
  }

  return [];
});

watch(performance, (value) => {
  if (!value) {
    activeModelTab.value = "dashboard";
    return;
  }

  if (activeModelTab.value !== "dashboard" && activeModelTab.value !== "matrix") {
    activeModelTab.value = "dashboard";
  }
});

watch(activeModelTab, (value) => {
  writeSessionStorageJson(MODEL_PAGE_ACTIVE_TAB_STORAGE_KEY, value);
});

// Apply/normalize metrics from backend into chart/table-ready state.
const applyMetricsPayload = (rawMetrics) => {
  const parsedMetrics = parseMetricsPayload(rawMetrics);
  if (!parsedMetrics) {
    return false;
  }

  accuracy.value = parsedMetrics.accuracy;
  summary.value = parsedMetrics.summary;
  performance.value = parsedMetrics.performance;
  confusionMatrixValues.value = parsedMetrics.confusionMatrixValues;
  confusionMatrixLabels.value = parsedMetrics.confusionMatrixLabels;

  return true;
};

// Derived model configuration and resolved labels used by detail cards.
const fullTrainingConfiguration = computed(() =>
  buildTrainingConfiguration(model.value || {}),
);

// hasTrainingConfiguration: Computed value derived from reactive state.
const hasTrainingConfiguration = computed(() => {
  return hasTrainingConfigurationSections(fullTrainingConfiguration.value);
});

// totalIntentCount: Computed value derived from reactive state.
const totalIntentCount = computed(() =>
  resolveTotalIntentCount(model.value, performance.value),
);

// performanceRows: Computed value derived from reactive state.
const performanceRows = computed(() => buildPerformanceRows(performance.value));

// normalizedPerformanceSearchQuery: Computed value derived from reactive state.
const normalizedPerformanceSearchQuery = computed(() =>
  normalizePerformanceSearchQuery(performanceSearchQuery.value),
);

// filteredPerformanceRows: Computed value derived from reactive state.
const filteredPerformanceRows = computed(() => {
  return filterPerformanceRows(
    performanceRows.value,
    normalizedPerformanceSearchQuery.value,
  );
});

// sortedPerformanceRows: Computed value derived from reactive state.
const sortedPerformanceRows = computed(() => {
  return sortPerformanceRows(
    filteredPerformanceRows.value,
    performanceSortKey.value || "classId",
    performanceSortDirection.value,
  );
});

// selectedPerformanceSortOptionLabel: Computed value derived from reactive state.
const selectedPerformanceSortOptionLabel = computed(() => {
  const matched = performanceSortOptions.value.find(
    (option) => option.value === performanceSortKey.value,
  );
  return matched?.label || t("modelPage.classId");
});

// canExportPerformance: Computed value derived from reactive state.
const canExportPerformance = computed(() => performanceRows.value.length > 0);

// Handle click-outside closing for floating menus.
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Performance Sort Menu
  if (
    isPerformanceSortKeyMenuOpen.value &&
    !performanceSortKeyMenuRef.value?.contains(target)
  ) {
    isPerformanceSortKeyMenuOpen.value = false;
  }

  // 2. Performance Export Menu
  if (
    isPerformanceExportMenuOpen.value &&
    !performanceExportMenuRef.value?.contains(target)
  ) {
    isPerformanceExportMenuOpen.value = false;
  }
});

// hasConfusionMatrix: Computed value derived from reactive state.
const hasConfusionMatrix = computed(
  () =>
    Array.isArray(confusionMatrixValues.value) &&
    confusionMatrixValues.value.length > 0 &&
    Array.isArray(confusionMatrixLabels.value) &&
    confusionMatrixLabels.value.length > 0,
);

// resolvedConfusionTopK: Computed value derived from reactive state.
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

// confusionMetaRows: Computed value derived from reactive state.
const confusionMetaRows = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return confusionMatrixLabels.value.map((label, index) => {
    const normalizedLabel = String(label || "");
    const matchedRow = performanceRows.value.find(
      (row) => row.label === normalizedLabel,
    );
    return {
      index,
      label: normalizedLabel,
      classId: matchedRow?.classId || index + 1,
      support: matchedRow?.support ?? 0,
    };
  });
});

// selectedConfusionMeta: Computed value derived from reactive state.
const selectedConfusionMeta = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return confusionMetaRows.value
    .slice()
    .sort((a, b) => {
      const supportDelta =
        toFiniteNumber(b.support, 0) - toFiniteNumber(a.support, 0);
      if (supportDelta !== 0) {
        return supportDelta;
      }
      return a.index - b.index;
    })
    .slice(0, resolvedConfusionTopK.value);
});

// confusionColumnHeaders: Computed value derived from reactive state.
const confusionColumnHeaders = computed(() => selectedConfusionMeta.value);

// confusionDisplayRows: Computed value derived from reactive state.
const confusionDisplayRows = computed(() => {
  if (!hasConfusionMatrix.value) {
    return [];
  }

  return selectedConfusionMeta.value.map((rowMeta) => {
    const matrixRow = confusionMatrixValues.value[rowMeta.index] || [];
    const cells = selectedConfusionMeta.value.map((columnMeta) => ({
      index: columnMeta.index,
      label: columnMeta.label,
      value: Math.max(
        0,
        Math.round(toFiniteNumber(matrixRow[columnMeta.index], 0)),
      ),
    }));

    return {
      index: rowMeta.index,
      classId: rowMeta.classId,
      label: rowMeta.label,
      cells,
    };
  });
});

// confusionMaxCellValue: Computed value derived from reactive state.
const confusionMaxCellValue = computed(() => {
  const values = confusionDisplayRows.value.flatMap((row) =>
    row.cells.map((cell) => cell.value),
  );
  const max = Math.max(...values, 0);
  return max > 0 ? max : 1;
});

// metricsOverview: Computed value derived from reactive state.
const metricsOverview = computed(() => {
  return buildMetricsOverview({
    summary: summary.value,
    accuracy: accuracy.value,
    performanceRows: performanceRows.value,
    totalIntentCount: totalIntentCount.value,
  });
});

// activeLoadSequence: Local state/helper used by this page.
let activeLoadSequence = 0;

// readModelSnapshot: Helper function used by this page.
const readModelSnapshot = (modelIdentifier) => {
  const targetId = normalizeModelId(modelIdentifier);
  if (!targetId) {
    return null;
  }

  const parsed = readSessionStorageJson(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, {});
  const entry = parsed && typeof parsed === "object" ? parsed[targetId] : null;
  return entry && typeof entry === "object" ? entry : null;
};

// writeModelSnapshot: Helper function used by this page.
const writeModelSnapshot = (modelIdentifier, payload) => {
  const targetId = normalizeModelId(modelIdentifier);
  if (!targetId || !payload || typeof payload !== "object") {
    return;
  }

  const existing = readSessionStorageJson(
    MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
    {},
  );
  const next = {
    ...(existing && typeof existing === "object" ? existing : {}),
    [targetId]: {
      ...payload,
      __cached_at: Date.now(),
    },
  };
  writeSessionStorageJson(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, next);
};

// loadModelData: Async helper function used by this page.
const loadModelData = async () => {
  const requestModelId = routeModelId.value;
  const sequence = ++activeLoadSequence;

  if (!requestModelId) {
    modelLoadError.value = t("modelPage.invalidModelId");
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
      const matched = findModelById(
        extractModelList(response?.data),
        requestModelId,
      );
      if (matched) {
        resolvedModel = matched;
      }
    } catch (error) {
      console.error("There was an error fetching models list!", error);
    }
  }

  try {
    const detailResponse = await fetchModelByIdApi(requestModelId, true, {
      timeout: 12000,
      withCredentials: false,
    });
    const detailModel = detailResponse?.data || null;
    if (detailModel && typeof detailModel === "object") {
      resolvedModel =
        resolvedModel && typeof resolvedModel === "object"
          ? { ...resolvedModel, ...detailModel }
          : detailModel;
    }
  } catch (error) {
    detailFetchError = error;
    console.error(
      "There was an error fetching the model detail endpoint!",
      error,
    );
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
      modelLoadError.value = t("modelPage.modelNotFound");
    } else if (detailFetchError) {
      modelLoadError.value = getApiErrorMessage(
        detailFetchError,
        t("modelPage.loadFailed"),
      );
    } else {
      modelLoadError.value = t("modelPage.unavailable");
    }
    return;
  }

  applyMetricsPayload(model.value?.metrics);

  try {
    const response = await fetchModelMetricsApi(requestModelId, {
      timeout: 12000,
    });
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
    isConfigurationDetailsModalOpen.value = false;
    loadModelData();
  },
  { immediate: true },
);

// format: Function handling page workflow.
function format(val) {
  return val != null ? val.toFixed(3) : "N/A";
}

// isObjectWithKeys: Helper used by configuration modal section rendering.
function isObjectWithKeys(value) {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length > 0
  );
}

// formatJson: Function handling page workflow.
function formatJson(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return t("modelPage.unableToRenderConfiguration");
  }
}

// formatDateTime: Function handling page workflow.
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

// openConfigurationDetailsModal: Function handling page workflow.
function openConfigurationDetailsModal() {
  isConfigurationDetailsModalOpen.value = true;
}

// closeConfigurationDetailsModal: Function handling page workflow.
function closeConfigurationDetailsModal() {
  isConfigurationDetailsModalOpen.value = false;
}

// togglePerformanceSortKeyMenu: Function handling page workflow.
function togglePerformanceSortKeyMenu() {
  isPerformanceSortKeyMenuOpen.value = !isPerformanceSortKeyMenuOpen.value;
  if (isPerformanceSortKeyMenuOpen.value) {
    isPerformanceExportMenuOpen.value = false;
  }
}

// selectPerformanceSortKey: Function handling page workflow.
function selectPerformanceSortKey(value) {
  performanceSortKey.value = String(value || "classId");
  isPerformanceSortKeyMenuOpen.value = false;
}

// togglePerformanceSortDirection: Function handling page workflow.
function togglePerformanceSortDirection() {
  performanceSortDirection.value =
    performanceSortDirection.value === "asc" ? "desc" : "asc";
}

// getPerformanceExportRows: Function handling page workflow.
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

// getPerformanceSummaryExportRows: Function handling page workflow.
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

// canExportPerformanceSummary: Computed value derived from reactive state.
const canExportPerformanceSummary = computed(
  () => getPerformanceSummaryExportRows().length > 0,
);

// escapeCsvField: Function handling page workflow.
function escapeCsvField(value) {
  const text = String(value ?? "");
  if (!/[",\n]/.test(text)) {
    return text;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

// exportPerformanceDetailsCsv: Function handling page workflow.
function exportPerformanceDetailsCsv() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  const header = [
    t("modelPage.classLabel"),
    t("modelPage.intent"),
    t("modelPage.precision"),
    t("modelPage.recall"),
    t("modelPage.f1Score"),
    t("modelPage.support"),
  ];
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
        .join(","),
    ),
  ];

  const csvContent = csvLines.join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const modelIdentifier =
    resolveModelIdentifier(model.value, routeModelId.value) || "model";
  downloadBlob(blob, `${modelIdentifier}-performance-details.csv`);
}

// escapeXml: Function handling page workflow.
function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// columnIndexToName: Function handling page workflow.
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

// buildXlsxSheetXml: Function handling page workflow.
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

// buildXlsxBlob: Function handling page workflow.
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
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  );
}

// exportPerformanceDetailsXlsx: Function handling page workflow.
function exportPerformanceDetailsXlsx() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    return;
  }

  const headers = [
    t("modelPage.classLabel"),
    t("modelPage.intent"),
    t("modelPage.precision"),
    t("modelPage.recall"),
    t("modelPage.f1Score"),
    t("modelPage.support"),
  ];
  const bodyRows = rows.map((row) => [
    row.classId,
    row.label,
    row.precision,
    row.recall,
    row.f1,
    row.support,
  ]);

  const blob = buildXlsxBlob(headers, bodyRows);
  const modelIdentifier =
    resolveModelIdentifier(model.value, routeModelId.value) || "model";
  downloadBlob(blob, `${modelIdentifier}-performance-details.xlsx`);
}

// measureTruncatedText: Function handling page workflow.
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

const khmerExportFontFamily =
  "'Google Sans', 'Noto Sans Khmer', 'Khmer OS Siemreap', 'NotoSans_Regular', mef1, Arial, sans-serif";

// exportPerformanceDetailsPng: Async function handling page workflow.
async function exportPerformanceDetailsPng() {
  const rows = getPerformanceExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    await alertDialog(t("modelPage.performanceDetailsUnavailable"), {
      title: t("common.export"),
      variant: "warning",
    });
    return;
  }

  const columns = [
    { key: "classId", label: t("modelPage.classLabel"), width: 90, align: "center" },
    { key: "label", label: t("modelPage.intent"), width: 520, align: "left" },
    { key: "precision", label: t("modelPage.precision"), width: 130, align: "center" },
    { key: "recall", label: t("modelPage.recall"), width: 130, align: "center" },
    { key: "f1", label: t("modelPage.f1Score"), width: 130, align: "center" },
    { key: "support", label: t("modelPage.support"), width: 130, align: "center" },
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

  const modelIdentifier =
    resolveModelIdentifier(model.value, routeModelId.value) || "model";
  const exportedAt = new Date().toLocaleString();
  context.fillStyle = "#111827";
  context.font = `700 20px ${khmerExportFontFamily}`;
  context.fillText(t("modelPage.performanceDetails"), paddingX, paddingY + 24);
  context.font = `500 13px ${khmerExportFontFamily}`;
  context.fillStyle = "#4b5563";
  context.fillText(
    `Model: ${modelIdentifier} • Exported: ${exportedAt}`,
    paddingX,
    paddingY + 44,
  );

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
    context.font = `700 14px ${khmerExportFontFamily}`;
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
      let cellValue;
      if (
        column.key === "precision" ||
        column.key === "recall" ||
        column.key === "f1"
      ) {
        cellValue = Number(toFiniteNumber(row[column.key], 0)).toFixed(3);
      } else if (column.key === "support" || column.key === "classId") {
        cellValue = String(Math.round(toFiniteNumber(row[column.key], 0)));
      } else {
        cellValue = String(row[column.key] ?? "");
      }

      context.fillStyle = "#1f2937";
      context.font = `500 13px ${khmerExportFontFamily}`;
      if (column.align === "center") {
        const valueWidth = context.measureText(cellValue).width;
        const textX = cellX + (column.width - valueWidth) / 2;
        context.fillText(cellValue, textX, y + 25);
      } else {
        const truncated = measureTruncatedText(
          context,
          cellValue,
          column.width - textPadding * 2,
        );
        context.fillText(truncated, cellX + textPadding, y + 25);
      }
      cellX += column.width;
    });
  });

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png", 1),
  );
  if (!(blob instanceof Blob)) {
    throw new Error("Unable to export image.");
  }

  downloadBlob(blob, `${modelIdentifier}-performance-details.png`);
}

// exportPerformanceSummaryPng: Async function handling page workflow.
async function exportPerformanceSummaryPng() {
  const rows = getPerformanceSummaryExportRows();
  if (!Array.isArray(rows) || rows.length === 0) {
    await alertDialog(t("modelPage.performanceSummaryUnavailable"), {
      title: t("common.export"),
      variant: "warning",
    });
    return;
  }

  const columns = [
    { key: "label", label: t("modelPage.avg"), width: 220, align: "left" },
    { key: "precision", label: t("modelPage.precision"), width: 150, align: "center" },
    { key: "recall", label: t("modelPage.recall"), width: 150, align: "center" },
    { key: "f1", label: t("modelPage.f1Score"), width: 150, align: "center" },
    { key: "support", label: t("modelPage.support"), width: 150, align: "center" },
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

  const modelIdentifier =
    resolveModelIdentifier(model.value, routeModelId.value) || "model";
  const exportedAt = new Date().toLocaleString();
  context.fillStyle = "#111827";
  context.font = `700 20px ${khmerExportFontFamily}`;
  context.fillText(t("modelPage.performanceSummary"), paddingX, paddingY + 24);
  context.font = `500 13px ${khmerExportFontFamily}`;
  context.fillStyle = "#4b5563";
  context.fillText(
    `Model: ${modelIdentifier} • Exported: ${exportedAt}`,
    paddingX,
    paddingY + 44,
  );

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
    context.font = `700 14px ${khmerExportFontFamily}`;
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
        cellValue =
          row.support === null
            ? "N/A"
            : String(Math.round(toFiniteNumber(row.support, 0)));
      } else if (
        column.key === "precision" ||
        column.key === "recall" ||
        column.key === "f1"
      ) {
        cellValue =
          row[column.key] === null
            ? "N/A"
            : Number(toFiniteNumber(row[column.key], 0)).toFixed(3);
      }

      context.fillStyle = "#1f2937";
      context.font = `500 13px ${khmerExportFontFamily}`;
      if (column.align === "center") {
        const valueWidth = context.measureText(cellValue).width;
        const textX = cellX + (column.width - valueWidth) / 2;
        context.fillText(cellValue, textX, y + 25);
      } else {
        const truncated = measureTruncatedText(
          context,
          cellValue,
          column.width - textPadding * 2,
        );
        context.fillText(truncated, cellX + textPadding, y + 25);
      }
      cellX += column.width;
    });
  });

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png", 1),
  );
  if (!(blob instanceof Blob)) {
    throw new Error("Unable to export image.");
  }

  downloadBlob(blob, `${modelIdentifier}-performance-summary.png`);
}

// handlePerformanceSummaryExportPng: Async function handling page workflow.
async function handlePerformanceSummaryExportPng() {
  if (isExportingPerformanceSummaryPng.value) {
    return;
  }
  isExportingPerformanceSummaryPng.value = true;
  try {
    await exportPerformanceSummaryPng();
  } catch (error) {
    console.error("Failed to export performance summary image:", error);
    await alertDialog(
      getApiErrorMessage(error, t("modelPage.performanceSummaryExportFailed")),
      {
        title: t("common.export"),
        variant: "error",
      },
    );
  } finally {
    isExportingPerformanceSummaryPng.value = false;
  }
}

// togglePerformanceExportMenu: Function handling page workflow.
function togglePerformanceExportMenu() {
  if (!canExportPerformance.value) {
    return;
  }
  isPerformanceSortKeyMenuOpen.value = false;
  isPerformanceExportMenuOpen.value = !isPerformanceExportMenuOpen.value;
}

// selectPerformanceExportFormat: Async function handling page workflow.
async function selectPerformanceExportFormat(format) {
  isPerformanceExportMenuOpen.value = false;
  await handlePerformanceExport(format);
}

// handlePerformanceExport: Async function handling page workflow.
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
      await alertDialog(
        getApiErrorMessage(
          error,
          t("modelPage.performanceDetailsExportFailed"),
        ),
        {
          title: t("common.export"),
          variant: "error",
        },
      );
    }
  }
}

// getConfusionCellStyle: Function handling page workflow.
function getConfusionCellStyle(value) {
  const numericValue = Math.max(0, toFiniteNumber(value, 0));
  const ratio = Math.max(
    0,
    Math.min(1, numericValue / confusionMaxCellValue.value),
  );
  const alpha = ratio === 0 ? 0.06 : 0.16 + ratio * 0.66;
  return {
    backgroundColor: `rgba(22, 101, 52, ${alpha.toFixed(3)})`,
    color: ratio > 0.56 ? "#ffffff" : "#1f2937",
    fontWeight: ratio > 0.72 ? "700" : "500",
  };
}

// deleteModel: Async function handling page workflow.
async function deleteModel() {
  const modelIdentifier = resolveModelIdentifier(
    model.value,
    routeModelId.value,
  );
  const modelLabel =
    resolveModelDisplayLabel(model.value) ||
    model.value?.name ||
    `${getModelTypeLabel(model.value?.model_type)} ${modelIdentifier}`.trim() ||
    "this model";

  if (!modelIdentifier) {
    await alertDialog(t("modelPage.modelIdentifierMissing"), {
      title: t("modelPage.deleteModel"),
      variant: "error",
    });
    return;
  }

  const confirmed = await confirmDialog(
    t("modelPage.deleteConfirm", { model: modelLabel }),
    {
      title: t("modelPage.deleteModel"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await deleteModelApi(modelIdentifier);
    try {
      await purgeChatHistoryForModel(modelIdentifier);
    } catch (cleanupError) {
      console.warn(
        "Failed to remove related chat history after model delete.",
        cleanupError,
      );
    }
    await alertDialog(t("modelPage.deleteSuccess"), {
      title: t("modelPage.deleteModel"),
      variant: "success",
    });
    router.push("/train-model");
  } catch (error) {
    console.error("Failed to delete model:", error);
    await alertDialog(
      getApiErrorMessage(error, t("modelPage.deleteFailed")),
      {
        title: t("modelPage.deleteModel"),
        variant: "error",
      },
    );
  }
}

// goToChatWithModel: Function handling page workflow.
function goToChatWithModel() {
  const modelIdentifier = resolveModelIdentifier(
    model.value,
    routeModelId.value,
  );
  if (!modelIdentifier) {
    return;
  }

  const family = normalizeModelType(
    model.value?.model_type ?? model.value?.classifier,
  );
  const payload = {
    family: family || MODEL_TYPE_SGD,
    modelId: modelIdentifier,
  };

  writeLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, payload);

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

// goBack: Function handling page workflow.
function goBack() {
  router.push("/train-model");
}
</script>

<style scoped src="../styles/Model.css"></style>
