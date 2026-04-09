<!-- File: src/views/Dataset.vue | Purpose: Dataset management page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div
        class="main-container"
        :class="{ 'export-menu-open': Boolean(activeExportMenuKey) }"
      >
        <AppPageHeader
          :container-class="[
            'app-page-header',
            'dataset-page-header',
            { 'filters-hidden': !isHeaderControlsVisible },
          ]"
          left-class="app-page-header-left"
          right-class="app-page-header-right"
          title-class="app-page-title page-title-with-info"
          title="Dataset"
          info-aria-label="Dataset page information"
          info-title="Dataset"
          :info-lines="[
            'Create, duplicate, import, export, and delete datasets.',
            'Search mode supports dataset, intent, and pattern.',
            'Press Enter or click a suggestion to jump directly.',
          ]"
        >
          <template #right>
            <div class="btn-container">
            <div
              v-show="isHeaderControlsVisible"
              class="dataset-header-controls-group"
            >
              <div
                ref="datasetSearchBoxRef"
                class="header-search dataset-search-box"
              >
                <div class="dataset-search-controls-wrap">
                  <div class="dataset-search-controls">
                    <div
                      ref="datasetSearchModeMenuRef"
                      class="file-menu-wrapper dataset-search-mode-menu"
                      :class="{ 'menu-open': isDatasetSearchModeMenuOpen }"
                      @click.stop
                    >
                      <button
                        type="button"
                        class="dataset-search-mode-trigger"
                        :disabled="isDeepSearchingDatasets"
                        @click.stop="toggleDatasetSearchModeMenu"
                      >
                        <span>{{ selectedDatasetSearchMode.label }}</span>
                        <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
                      </button>

                      <div
                        v-if="isDatasetSearchModeMenuOpen"
                        class="file-menu dataset-search-mode-options"
                      >
                        <button
                          v-for="option in datasetSearchModeOptions"
                          :key="`dataset-search-mode-${option.value}`"
                          type="button"
                          class="file-menu-item dataset-search-mode-option"
                          :class="{
                            active: option.value === datasetSearchMode,
                          }"
                          @click.stop="selectDatasetSearchMode(option.value)"
                        >
                          <span>{{ option.label }}</span>
                          <i
                            class="mdi mdi-check"
                            :class="{
                              visible: option.value === datasetSearchMode,
                            }"
                            aria-hidden="true"
                          ></i>
                        </button>
                      </div>
                    </div>

                    <HeaderSearchField
                      v-model="datasetSearchQuery"
                      :aria-label="datasetSearchAriaLabel"
                      :placeholder="datasetSearchPlaceholder"
                      :disabled="isDeepSearchingDatasets"
                      :show-leading-icon="false"
                      :show-trailing-search-button="true"
                      trailing-button-aria-label="Search dataset"
                      @search-click="handleDatasetSearchEnter"
                      @enter="handleDatasetSearchEnter"
                      @focus="openDatasetSearchSuggestions"
                      @blur="handleDatasetSearchBlur"
                      @escape="closeDatasetSearchSuggestions"
                      @arrow-down="moveDatasetSuggestion(1)"
                      @arrow-up="moveDatasetSuggestion(-1)"
                    />
                  </div>
                </div>
                <div v-if="showDatasetSearchPopup" class="dataset-search-popup">
                  <div
                    v-if="isDatasetSearchSuggestionLoading"
                    class="dataset-search-popup-state"
                  >
                    Searching...
                  </div>
                  <button
                    v-for="(item, index) in datasetSearchSuggestions"
                    :key="`dataset-search-suggestion-${item.kind}-${item.path}`"
                    type="button"
                    class="dataset-search-popup-item"
                    :class="{
                      active: index === activeDatasetSearchSuggestionIndex,
                    }"
                    @mousedown.prevent="selectDatasetSearchSuggestion(item)"
                  >
                    <span class="dataset-search-popup-primary">{{
                      item.primary
                    }}</span>
                    <span class="dataset-search-popup-secondary">{{
                      item.secondary
                    }}</span>
                  </button>
                  <div
                    v-if="
                      !isDatasetSearchSuggestionLoading &&
                      datasetSearchSuggestions.length === 0 &&
                      datasetSearchQuery.trim()
                    "
                    class="dataset-search-popup-state"
                  >
                    No matches found.
                  </div>
                </div>
              </div>
              <div ref="templateMenuRef" class="file-menu-wrapper" @click.stop>
                <button
                  class="model-action-button action menu-toggle"
                  :disabled="isImporting || isExporting"
                  @click.stop="toggleTemplateMenu"
                >
                  Template
                  <AppIcon name="export" />
                </button>
                <div
                  v-if="isTemplateMenuOpen"
                  class="file-menu app-dropdown-menu app-dropdown-menu-full"
                >
                  <button
                    class="file-menu-item"
                    :disabled="isImporting || isExporting"
                    @click.stop="downloadTemplateFile('json')"
                  >
                    JSON
                  </button>
                  <button
                    class="file-menu-item"
                    :disabled="isImporting || isExporting"
                    @click.stop="downloadTemplateFile('xlsx')"
                  >
                    Excel
                  </button>
                  <button
                    class="file-menu-item"
                    :disabled="isImporting || isExporting"
                    @click.stop="downloadTemplateFile('csv')"
                  >
                    CSV
                  </button>
                </div>
              </div>
              <div class="file-menu-wrapper import-menu-wrapper" @click.stop>
                <button
                  class="model-action-button action menu-toggle import-support-tooltip"
                  data-tooltip="Supports: json, xlsx, csv"
                  :disabled="isImporting || isExporting"
                  @click.stop="triggerImportDataset"
                >
                  {{ isImporting ? "Importing..." : "Import" }}
                  <AppIcon name="import" />
                </button>
              </div>
              <input
                ref="datasetFileInputRef"
                type="file"
                accept=".json,.csv,.xlsx"
                class="visually-hidden"
                @change="handleImportDataset"
              />
              <button
                id="add-new-dataset-btn"
                class="add-dataset-button green-700"
                aria-label="Create dataset"
                @click="addnewDataset"
              >
                Create Dataset
              </button>
            </div>
            <div class="dataset-header-toggle-group">
              <PageTitleInfo
                v-if="!isHeaderControlsVisible"
                class="dataset-header-hidden-info"
                aria-label="Dataset controls information"
                title="Dataset controls"
                :lines="[
                  'Search supports Dataset, Intent, and Pattern modes.',
                  'Use Template/Import for json, xlsx, or csv files.',
                  'Menu button hides or shows search and action controls.',
                ]"
              />
              <button
                type="button"
                class="dataset-controls-toggle"
                :aria-expanded="isHeaderControlsVisible ? 'true' : 'false'"
                :aria-label="
                  isHeaderControlsVisible
                    ? 'Hide search and actions'
                    : 'Show search and actions'
                "
                :title="
                  isHeaderControlsVisible
                    ? 'Hide search and actions'
                    : 'Show search and actions'
                "
                @click="toggleHeaderControlsVisibility"
              >
                <i
                  class="mdi"
                  :class="
                    isHeaderControlsVisible ? 'mdi-menu-open' : 'mdi-menu'
                  "
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
          </template>
        </AppPageHeader>
        <div
          class="content-wrapper"
          :class="{ 'export-menu-open': Boolean(activeExportMenuKey) }"
        >
          <div class="dataset-content-body">
            <div v-if="isLoading" class="dataset-grid-container">
              <div v-for="n in 3" :key="n" class="skeleton-card">
                <div class="skeleton-line title"></div>
                <div class="skeleton-line text"></div>
                <div class="skeleton-line text short"></div>
                <div class="skeleton-line text"></div>
              </div>
            </div>
            <div
              v-else
              class="dataset-grid-container"
              :class="{ 'menu-open': Boolean(activeExportMenuKey) }"
            >
              <div
                v-if="datasets.length === 0"
                class="empty-trained-models-message"
              >
                No dataset yet. Start create a new dataset to begin.
              </div>
              <div
                v-else-if="filteredDatasets.length === 0"
                class="empty-trained-models-message"
              >
                {{ datasetSearchEmptyMessage }}
              </div>

              <a
                v-for="(data, index) in filteredDatasets"
                :key="index"
                @click="goPageDetail(data.name)"
                class="dataset-card"
                :class="{
                  'menu-open':
                    activeExportMenuKey === getDatasetFormatKey(data),
                }"
                role="article"
                :aria-labelledby="`dataset-name-${data.id}`"
              >
                <h3 :id="`dataset-name-${data.id}`" :title="data.name">
                  {{ data.name }}
                </h3>
                <p>
                  <strong>Number of Intent:</strong> {{ data.intent_count }}
                </p>
                <p>
                  <strong>Date:</strong>
                  {{ new Date(data.last_update).toLocaleDateString() }}
                </p>
                <p>
                  <strong>Last Update:</strong> {{ data.last_update_human }}
                </p>
                <div class="card-actions">
                  <!-- edit -->
                  <AppIconActionButton
                    icon="edit"
                    aria-label="Edit dataset"
                    tooltip="Edit"
                    @click.stop="openEditModal(data)"
                  />
                  <!-- delete -->
                  <AppIconActionButton
                    icon="delete"
                    variant="delete"
                    aria-label="Delete dataset"
                    tooltip="Delete"
                    @click.stop="handleDeleteDataset(data.name)"
                  />
                  <AppIconActionButton
                    icon="duplicate"
                    variant="action"
                    aria-label="Duplicate dataset"
                    tooltip="Duplicate"
                    @click.stop="handleDuplicateDataset(data.name)"
                  />
                  <div class="file-menu-wrapper export-menu" @click.stop>
                    <AppIconActionButton
                      icon="export"
                      variant="action"
                      :menu-toggle="true"
                      :extra-class="[
                        'export-trigger',
                        {
                          'tooltip-hidden':
                            activeExportMenuKey === getDatasetFormatKey(data),
                        },
                      ]"
                      aria-label="Export dataset"
                      tooltip="Export"
                      :disabled="isImporting || isExporting"
                      @click.stop="toggleExportMenu(getDatasetFormatKey(data))"
                    />
                    <div
                      v-if="activeExportMenuKey === getDatasetFormatKey(data)"
                      class="file-menu"
                    >
                      <button
                        class="file-menu-item"
                        :disabled="isImporting || isExporting"
                        @click.stop="chooseExportFormat(data.name, 'json')"
                      >
                        JSON
                      </button>
                      <button
                        class="file-menu-item"
                        :disabled="isImporting || isExporting"
                        @click.stop="chooseExportFormat(data.name, 'xlsx')"
                      >
                        Excel
                      </button>
                      <button
                        class="file-menu-item"
                        :disabled="isImporting || isExporting"
                        @click.stop="chooseExportFormat(data.name, 'csv')"
                      >
                        CSV
                      </button>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div
            v-if="isModalVisible"
            class="modal-overlay"
            @click.self="closeModal"
          >
            <div ref="modalContentRef" class="modal-content">
              <h2>{{ editingDataset ? "Edit Dataset" : "Add New Dataset" }}</h2>
              <form @submit.prevent="handleSubmit">
                <div class="form-group">
                  <label for="datasetName"
                    >Dataset Name
                    <RequiredMark />
                  </label>
                  <input
                    id="datasetName"
                    v-model="newDatasetName"
                    type="text"
                    required
                    placeholder="Enter dataset name"
                  />
                </div>
                <div class="form-group">
                  <label for="datasetDescription">Description</label>
                  <textarea
                    id="datasetDescription"
                    v-model="newDatasetDescription"
                    rows="4"
                    placeholder="Enter a brief description (optional)"
                  ></textarea>
                </div>
                <div class="modal-actions">
                  <button type="button" class="cancel-btn" @click="closeModal">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    class="submit-btn green-700"
                    :disabled="isSubmitting"
                  >
                    <span v-if="isSubmitting">Saving...</span>
                    <span v-else>{{
                      editingDataset ? "Update" : "Create"
                    }}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>

<script setup>
/**
 * Purpose: Dataset landing page (create/edit/delete/duplicate/import/export + deep search).
 * Used by: Route `/dataset`.
 * Created for: Manage dataset-level operations and navigation to intent-level editing.
 */
import { useRouter } from "vue-router";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import PageTitleInfo from "../components/ui/PageTitleInfo.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import RequiredMark from "../components/ui/RequiredMark.vue";
import {
  createDatasetApi,
  deleteDatasetByNameApi,
  downloadDatasetTemplateApi,
  duplicateDatasetByNameApi,
  exportDatasetByNameApi,
  fetchDatasetSearchSuggestionsApi,
  fetchDatasetsApi,
  importDatasetApi,
  previewDatasetImportApi,
  updateDatasetByNameApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  buildImportRequestParams,
  buildImportSuccessSummaryMessage,
  getPreviewHasChangesValue,
  getPreviewSummaryPayload,
} from "../composables/importPreviewSummary";
import {
  buildImportConflictChoiceMessage,
  extractImportedDatasetNameFromImportResponse,
  getPreviewDatasetExists,
  getPreviewTargetDatasetName,
  normalizeJsonExportPayloadWithoutDatasetInfo,
  normalizeJsonImportFileForDatasetName,
  previewDatasetImportPayload,
} from "../composables/datasetImportFlow";
import {
  extractFileNameFromContentDisposition,
  getDatasetFileMimeType,
  sanitizeDownloadFileStem,
  triggerBrowserDownload,
} from "../composables/fileDownload";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { API_BASE_URL } from "../config/api";

// router: Router instance used for navigation actions.
const router = useRouter();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog, choiceDialog } = useAppDialog();

// Core modal/form state for dataset create/edit.
const isModalVisible = ref(false);
// modalContentRef: Reactive state bound to template behavior.
const modalContentRef = ref(null);
// newDatasetName: Reactive state bound to template behavior.
const newDatasetName = ref("");
// newDatasetDescription: Reactive state bound to template behavior.
const newDatasetDescription = ref("");
// editingDataset: Reactive state bound to template behavior.
const editingDataset = ref(null);
// datasets: Reactive state bound to template behavior.
const datasets = ref([]);
// isSubmitting: Reactive state bound to template behavior.
const isSubmitting = ref(false);
// isLoading: Reactive state bound to template behavior.
const isLoading = ref(true);

// Search box state and async suggestion lifecycle.
const datasetSearchQuery = ref("");
// datasetSearchBoxRef: Reactive state bound to template behavior.
const datasetSearchBoxRef = ref(null);
// showDatasetSearchSuggestions: Reactive state bound to template behavior.
const showDatasetSearchSuggestions = ref(false);
// datasetSearchSuggestions: Reactive state bound to template behavior.
const datasetSearchSuggestions = ref([]);
// activeDatasetSearchSuggestionIndex: Reactive state bound to template behavior.
const activeDatasetSearchSuggestionIndex = ref(-1);
// isDatasetSearchSuggestionLoading: Reactive state bound to template behavior.
const isDatasetSearchSuggestionLoading = ref(false);
// isDatasetSearchFocused: Reactive state bound to template behavior.
const isDatasetSearchFocused = ref(false);
// datasetSearchSuggestionRequestId: Reactive state bound to template behavior.
const datasetSearchSuggestionRequestId = ref(0);
// datasetSearchModeMenuRef: Reactive state bound to template behavior.
const datasetSearchModeMenuRef = ref(null);
// isDatasetSearchModeMenuOpen: Reactive state bound to template behavior.
const isDatasetSearchModeMenuOpen = ref(false);
// isHeaderControlsVisible: Reactive state bound to template behavior.
const isHeaderControlsVisible = ref(true);
// DATASET_HEADER_CONTROLS_VISIBILITY_KEY: Storage key for persisted header controls visibility.
const DATASET_HEADER_CONTROLS_VISIBILITY_KEY = "datasetHeaderControlsVisible";
// datasetSearchMode: Reactive state bound to template behavior.
const datasetSearchMode = ref("dataset");
// datasetFileInputRef: Reactive state bound to template behavior.
const datasetFileInputRef = ref(null);

// Import/export menu state and in-flight operation guards.
const supportedFileFormats = ["json", "xlsx", "csv"];
// templateMenuRef: Reactive state bound to template behavior.
const templateMenuRef = ref(null);
// isTemplateMenuOpen: Reactive state bound to template behavior.
const isTemplateMenuOpen = ref(false);
// activeExportMenuKey: Reactive state bound to template behavior.
const activeExportMenuKey = ref("");
// isImporting: Reactive state bound to template behavior.
const isImporting = ref(false);
// isExporting: Reactive state bound to template behavior.
const isExporting = ref(false);
// isDeepSearchingDatasets: Reactive state bound to template behavior.
const isDeepSearchingDatasets = ref(false);
// DATASET_SEARCH_SUGGESTION_LIMIT: Local state/helper used by this page.
const DATASET_SEARCH_SUGGESTION_LIMIT = 80;
// datasetSearchDebounceTimer: Local state/helper used by this page.
let datasetSearchDebounceTimer = null;

// Search mode controls which backend suggestion domain is queried.
const datasetSearchModeOptions = [
  {
    value: "dataset",
    label: "Dataset",
    placeholder: "Search datasets",
    ariaLabel: "Search datasets",
  },
  {
    value: "intent",
    label: "Intent",
    placeholder: "Search intent tags",
    ariaLabel: "Search intent tags",
  },
  {
    value: "pattern",
    label: "Pattern",
    placeholder: "Search patterns",
    ariaLabel: "Search patterns",
  },
];

// toggleHeaderControlsVisibility: Helper function used by this page.
const toggleHeaderControlsVisibility = () => {
  isHeaderControlsVisible.value = !isHeaderControlsVisible.value;
  persistHeaderControlsVisibility();
  if (!isHeaderControlsVisible.value) {
    closeDatasetSearchSuggestions();
    isDatasetSearchModeMenuOpen.value = false;
    isTemplateMenuOpen.value = false;
  }
};

// persistHeaderControlsVisibility: Save current visibility preference in localStorage.
const persistHeaderControlsVisibility = () => {
  try {
    localStorage.setItem(
      DATASET_HEADER_CONTROLS_VISIBILITY_KEY,
      isHeaderControlsVisible.value ? "1" : "0",
    );
  } catch (error) {
    console.warn(
      "Unable to persist dataset header controls visibility:",
      error,
    );
  }
};

// restoreHeaderControlsVisibility: Restore visibility preference with "hidden by default" fallback.
const restoreHeaderControlsVisibility = () => {
  let restoredValue = false;
  try {
    const rawValue = localStorage.getItem(
      DATASET_HEADER_CONTROLS_VISIBILITY_KEY,
    );
    if (rawValue === "1") {
      restoredValue = true;
    } else if (rawValue === "0") {
      restoredValue = false;
    } else {
      restoredValue = false;
    }
  } catch (error) {
    console.warn(
      "Unable to restore dataset header controls visibility:",
      error,
    );
    restoredValue = false;
  }

  isHeaderControlsVisible.value = restoredValue;
  if (!isHeaderControlsVisible.value) {
    closeDatasetSearchSuggestions();
    isDatasetSearchModeMenuOpen.value = false;
    isTemplateMenuOpen.value = false;
  }
};

// Derived UI labels/visibility for search and operation progress popup.
const selectedDatasetSearchMode = computed(() => {
  const matchedOption = datasetSearchModeOptions.find(
    (option) => option.value === datasetSearchMode.value,
  );
  return matchedOption || datasetSearchModeOptions[0];
});

// datasetSearchPlaceholder: Computed value derived from reactive state.
const datasetSearchPlaceholder = computed(() => {
  if (isDeepSearchingDatasets.value) {
    return `Searching ${selectedDatasetSearchMode.value.label.toLowerCase()}...`;
  }
  return selectedDatasetSearchMode.value.placeholder;
});

// datasetSearchAriaLabel: Computed value derived from reactive state.
const datasetSearchAriaLabel = computed(
  () => selectedDatasetSearchMode.value.ariaLabel,
);

// showDatasetSearchPopup: Computed value derived from reactive state.
const showDatasetSearchPopup = computed(() => {
  if (!showDatasetSearchSuggestions.value) {
    return false;
  }
  if (isDatasetSearchSuggestionLoading.value) {
    return true;
  }
  if (datasetSearchSuggestions.value.length > 0) {
    return true;
  }
  return Boolean(String(datasetSearchQuery.value || "").trim());
});

// clearDatasetSearchDebounce: Helper function used by this page.
const clearDatasetSearchDebounce = () => {
  if (!datasetSearchDebounceTimer) {
    return;
  }
  clearTimeout(datasetSearchDebounceTimer);
  datasetSearchDebounceTimer = null;
};

// scheduleDatasetSearchSuggestionsRefresh: Helper function used by this page.
const scheduleDatasetSearchSuggestionsRefresh = (delayMs = 180) => {
  clearDatasetSearchDebounce();
  datasetSearchDebounceTimer = window.setTimeout(
    () => {
      datasetSearchDebounceTimer = null;
      void refreshDatasetSearchSuggestions();
    },
    Math.max(0, Number(delayMs) || 0),
  );
};

// filteredDatasets: Computed value derived from reactive state.
const filteredDatasets = computed(() => {
  const query = datasetSearchQuery.value.trim().toLowerCase();
  const searchMode = datasetSearchMode.value;

  if (!query) {
    return datasets.value;
  }

  if (searchMode !== "dataset") {
    return datasets.value;
  }

  return datasets.value.filter((dataset) => {
    const searchableValues = [
      dataset.name,
      dataset.description,
      dataset.last_update_human,
      String(dataset.intent_count ?? ""),
    ];

    return searchableValues.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(query),
    );
  });
});

// datasetSearchEmptyMessage: Computed value derived from reactive state.
const datasetSearchEmptyMessage = computed(() => {
  const searchMode = datasetSearchMode.value;
  const query = String(datasetSearchQuery.value || "").trim();
  if (!query) {
    return "No datasets match your search.";
  }
  if (isDeepSearchingDatasets.value) {
    return `Searching ${selectedDatasetSearchMode.value.label.toLowerCase()}...`;
  }
  if (searchMode === "dataset") {
    return `No dataset matched "${query}".`;
  }
  if (searchMode === "intent") {
    return `No intent tag matched "${query}".`;
  }
  return `No pattern matched "${query}".`;
});

// normalizeSearchText: Helper function used by this page.
const normalizeSearchText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

// getSearchQueryParams: Helper function used by this page.
const getSearchQueryParams = (value) => {
  const normalized = String(value ?? "").trim();
  return normalized ? { search: normalized } : {};
};

// buildDatasetSuggestionItem: Helper function used by this page.
const buildDatasetSuggestionItem = (datasetName) => ({
  kind: "dataset",
  datasetName,
  tagName: "",
  primary: datasetName,
  secondary: "Dataset",
  path: datasetName,
});

// buildIntentSuggestionItem: Helper function used by this page.
const buildIntentSuggestionItem = (datasetName, tagName) => ({
  kind: "intent",
  datasetName,
  tagName,
  primary: tagName,
  secondary: `Dataset: ${datasetName}`,
  path: `${datasetName}/${tagName}`,
});

// buildPatternSuggestionItem: Helper function used by this page.
const buildPatternSuggestionItem = (datasetName, tagName, pattern) => ({
  kind: "pattern",
  datasetName,
  tagName,
  pattern,
  primary: pattern,
  secondary: `Dataset: ${datasetName} | Intent: ${tagName}`,
  path: `${datasetName}/${tagName}#${normalizeSearchText(pattern).slice(0, 120)}`,
});

// mapDatasetSearchSuggestionFromBackend: Helper function used by this page.
const mapDatasetSearchSuggestionFromBackend = (rawItem) => {
  if (!rawItem || typeof rawItem !== "object") {
    return null;
  }

  const kind = String(rawItem.kind || "")
    .trim()
    .toLowerCase();
  const datasetName = String(
    rawItem.dataset_name ?? rawItem.datasetName ?? "",
  ).trim();
  const tagName = String(rawItem.tag ?? rawItem.tag_name ?? "").trim();
  const pattern = String(rawItem.pattern ?? "").trim();

  if (!datasetName) {
    return null;
  }

  if (kind === "intent" && tagName) {
    return buildIntentSuggestionItem(datasetName, tagName);
  }

  if (kind === "pattern" && tagName && pattern) {
    return buildPatternSuggestionItem(datasetName, tagName, pattern);
  }

  return buildDatasetSuggestionItem(datasetName);
};

// refreshDatasetSearchSuggestions: Async helper function used by this page.
const refreshDatasetSearchSuggestions = async () => {
  const requestId = ++datasetSearchSuggestionRequestId.value;
  const queryText = String(datasetSearchQuery.value || "").trim();
  const searchMode = String(datasetSearchMode.value || "dataset")
    .trim()
    .toLowerCase();

  if (!queryText) {
    if (searchMode === "dataset") {
      datasetSearchSuggestions.value = datasets.value
        .map((dataset) => String(dataset?.name ?? "").trim())
        .filter(Boolean)
        .sort((a, b) =>
          a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }),
        )
        .slice(0, 12)
        .map((datasetName) => buildDatasetSuggestionItem(datasetName));
      activeDatasetSearchSuggestionIndex.value =
        datasetSearchSuggestions.value.length > 0 ? 0 : -1;
    } else {
      datasetSearchSuggestions.value = [];
      activeDatasetSearchSuggestionIndex.value = -1;
    }
    isDatasetSearchSuggestionLoading.value = false;
    return;
  }

  isDatasetSearchSuggestionLoading.value = true;
  try {
    const response = await fetchDatasetSearchSuggestionsApi(
      queryText,
      searchMode,
      DATASET_SEARCH_SUGGESTION_LIMIT,
      { timeout: 12000 },
    );
    if (requestId !== datasetSearchSuggestionRequestId.value) {
      return;
    }

    const suggestions = Array.isArray(response?.data?.data)
      ? response.data.data
      : [];
    datasetSearchSuggestions.value = suggestions
      .map((item) => mapDatasetSearchSuggestionFromBackend(item))
      .filter(Boolean);
    activeDatasetSearchSuggestionIndex.value =
      datasetSearchSuggestions.value.length > 0 ? 0 : -1;
  } catch {
    if (requestId !== datasetSearchSuggestionRequestId.value) {
      return;
    }
    datasetSearchSuggestions.value = [];
    activeDatasetSearchSuggestionIndex.value = -1;
  } finally {
    if (requestId !== datasetSearchSuggestionRequestId.value) {
      return;
    }
    isDatasetSearchSuggestionLoading.value = false;
  }
};

// goToIntentForm: Helper function used by this page.
const goToIntentForm = (datasetName, tagName, queryText = "", options = {}) => {
  const jumpPattern = String(options?.jumpPattern ?? "").trim();
  const query = {
    ...getSearchQueryParams(queryText),
    ...(jumpPattern ? { jumpPattern } : {}),
  };

  router.push({
    name: "dataForm",
    params: {
      dbName: datasetName,
      tag: tagName,
    },
    query,
  });
};

// goToIntentInDataList: Helper function used by this page.
const goToIntentInDataList = (datasetName, tagName) => {
  const normalizedDatasetName = String(datasetName ?? "").trim();
  const normalizedTagName = String(tagName ?? "").trim();
  if (!normalizedDatasetName || !normalizedTagName) {
    return;
  }

  router.push({
    name: "dataList",
    params: { name: normalizedDatasetName },
    query: {
      focusTag: normalizedTagName,
    },
  });
};

// toggleDatasetSearchModeMenu: Helper function used by this page.
const toggleDatasetSearchModeMenu = () => {
  if (isDeepSearchingDatasets.value) {
    return;
  }
  isDatasetSearchModeMenuOpen.value = !isDatasetSearchModeMenuOpen.value;
  if (isDatasetSearchModeMenuOpen.value) {
    closeDatasetSearchSuggestions();
    isTemplateMenuOpen.value = false;
    activeExportMenuKey.value = "";
  }
};

// selectDatasetSearchMode: Helper function used by this page.
const selectDatasetSearchMode = (nextMode) => {
  const normalizedNextMode = String(nextMode || "")
    .trim()
    .toLowerCase();
  const isSupported = datasetSearchModeOptions.some(
    (option) => option.value === normalizedNextMode,
  );
  if (!isSupported) {
    return;
  }
  datasetSearchMode.value = normalizedNextMode;
  isDatasetSearchModeMenuOpen.value = false;
  if (isDatasetSearchFocused.value) {
    showDatasetSearchSuggestions.value = true;
    scheduleDatasetSearchSuggestionsRefresh(0);
  } else {
    closeDatasetSearchSuggestions();
  }
};

// closeDatasetSearchSuggestions: Helper function used by this page.
const closeDatasetSearchSuggestions = () => {
  clearDatasetSearchDebounce();
  showDatasetSearchSuggestions.value = false;
  activeDatasetSearchSuggestionIndex.value = -1;
  isDatasetSearchSuggestionLoading.value = false;
  datasetSearchSuggestionRequestId.value += 1;
};

// openDatasetSearchSuggestions: Helper function used by this page.
const openDatasetSearchSuggestions = () => {
  isDatasetSearchFocused.value = true;
  isDatasetSearchModeMenuOpen.value = false;
  showDatasetSearchSuggestions.value = true;
  scheduleDatasetSearchSuggestionsRefresh(0);
};

// handleDatasetSearchBlur: Helper function used by this page.
const handleDatasetSearchBlur = () => {
  isDatasetSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = datasetSearchBoxRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    closeDatasetSearchSuggestions();
  }, 110);
};

// selectDatasetSearchSuggestion: Helper function used by this page.
const selectDatasetSearchSuggestion = (item) => {
  if (!item || typeof item !== "object") {
    return;
  }
  const queryText = String(datasetSearchQuery.value || "").trim();

  if (item.kind === "intent" && item.datasetName && item.tagName) {
    datasetSearchQuery.value = `${item.datasetName}/${item.tagName}`;
    closeDatasetSearchSuggestions();
    goToIntentInDataList(item.datasetName, item.tagName);
    return;
  }

  if (item.kind === "pattern" && item.datasetName && item.tagName) {
    datasetSearchQuery.value = item.pattern || queryText;
    closeDatasetSearchSuggestions();
    goToIntentForm(
      item.datasetName,
      item.tagName,
      queryText || item.pattern || item.tagName,
      { jumpPattern: item.pattern || queryText },
    );
    return;
  }

  if (item.datasetName) {
    datasetSearchQuery.value = item.datasetName;
    closeDatasetSearchSuggestions();
    goPageDetail(item.datasetName, queryText || item.datasetName);
  }
};

// moveDatasetSuggestion: Helper function used by this page.
const moveDatasetSuggestion = (direction) => {
  if (!showDatasetSearchSuggestions.value) {
    showDatasetSearchSuggestions.value = true;
  }

  const total = datasetSearchSuggestions.value.length;
  if (total === 0) {
    return;
  }

  const currentIndex = activeDatasetSearchSuggestionIndex.value;
  if (direction > 0) {
    activeDatasetSearchSuggestionIndex.value =
      currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    return;
  }

  activeDatasetSearchSuggestionIndex.value =
    currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
};

// handleDatasetSearchEnter: Async helper function used by this page.
const handleDatasetSearchEnter = async () => {
  if (isDeepSearchingDatasets.value || isLoading.value) {
    return;
  }

  const queryText = String(datasetSearchQuery.value || "").trim();
  const normalizedQuery = normalizeSearchText(queryText);
  const searchMode = String(datasetSearchMode.value || "dataset")
    .trim()
    .toLowerCase();
  if (!normalizedQuery) {
    closeDatasetSearchSuggestions();
    return;
  }

  if (
    showDatasetSearchSuggestions.value &&
    datasetSearchSuggestions.value.length > 0
  ) {
    const selectedIndex =
      activeDatasetSearchSuggestionIndex.value >= 0
        ? activeDatasetSearchSuggestionIndex.value
        : 0;
    const selectedItem = datasetSearchSuggestions.value[selectedIndex];
    if (selectedItem) {
      selectDatasetSearchSuggestion(selectedItem);
      return;
    }
  }

  isDeepSearchingDatasets.value = true;
  try {
    await refreshDatasetSearchSuggestions();
    if (datasetSearchSuggestions.value.length > 0) {
      selectDatasetSearchSuggestion(datasetSearchSuggestions.value[0]);
      return;
    }

    const noMatchMessage =
      searchMode === "intent"
        ? `No intent tag matched "${queryText}".`
        : searchMode === "pattern"
          ? `No pattern matched "${queryText}".`
          : `No dataset matched "${queryText}".`;
    await alertDialog(noMatchMessage, {
      title: "Search Dataset",
      variant: "warning",
    });
  } finally {
    isDeepSearchingDatasets.value = false;
    closeDatasetSearchSuggestions();
  }
};

// getDatasetFormatKey: Helper function used by this page.
const getDatasetFormatKey = (dataset) =>
  String(dataset?.id ?? dataset?.name ?? "");

// getFileExtension: Helper function used by this page.
const getFileExtension = (fileName) =>
  String(fileName || "")
    .toLowerCase()
    .split(".")
    .pop();

// getFileNameWithoutExtension: Helper function used by this page.
const getFileNameWithoutExtension = (fileName) =>
  String(fileName || "")
    .replace(/\.[^/.]+$/, "")
    .trim();

// normalizeDatasetNameInput: Helper function used by this page.
const normalizeDatasetNameInput = (name) => String(name || "").trim();

// toNonNegativeCount: Helper function used by this page.
const toNonNegativeCount = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return Math.floor(parsed);
};

// readSummarySectionByKeys: Helper function used by this page.
const readSummarySectionByKeys = (summary, keys = []) => {
  if (!summary || typeof summary !== "object") {
    return null;
  }
  for (const key of keys) {
    const candidate = summary?.[key];
    if (candidate && typeof candidate === "object") {
      return candidate;
    }
  }
  return null;
};

// readCountAndPresence: Helper function used by this page.
const readCountAndPresence = (summary, section, keys = []) => {
  for (const key of keys) {
    if (section && Object.prototype.hasOwnProperty.call(section, key)) {
      return { found: true, count: toNonNegativeCount(section[key]) };
    }
    if (summary && Object.prototype.hasOwnProperty.call(summary, key)) {
      return { found: true, count: toNonNegativeCount(summary[key]) };
    }
  }
  return { found: false, count: 0 };
};

// isPreviewImportContentValid: Helper function used by this page.
const isPreviewImportContentValid = (previewPayload) => {
  const summary = getPreviewSummaryPayload(previewPayload);
  if (!summary || typeof summary !== "object") {
    return getPreviewHasChangesValue(previewPayload);
  }

  const intentsSection = readSummarySectionByKeys(summary, [
    "intents",
    "intent",
  ]);
  const incomingIntentCount = readCountAndPresence(summary, intentsSection, [
    "incoming",
    "incoming_count",
    "incoming_intents",
    "intent_incoming",
    "file_intents",
  ]);
  if (incomingIntentCount.found) {
    return incomingIntentCount.count > 0;
  }

  const sections = [
    readSummarySectionByKeys(summary, ["intents", "intent"]),
    readSummarySectionByKeys(summary, ["patterns", "pattern"]),
    readSummarySectionByKeys(summary, [
      "static_responses",
      "responses_static",
      "static_response",
    ]),
    readSummarySectionByKeys(summary, [
      "dynamic_keys",
      "responses_dynamic_keys",
      "dynamic_key",
    ]),
    readSummarySectionByKeys(summary, [
      "dynamic_answers",
      "responses_dynamic_answers",
      "dynamic_answer",
    ]),
  ].filter(Boolean);

  const contentCounts = [
    "added",
    "updated",
    "unchanged",
    "incoming",
    "incoming_count",
  ];
  const hasAnyContent = sections.some((section) =>
    contentCounts.some((key) => toNonNegativeCount(section?.[key]) > 0),
  );

  if (hasAnyContent) {
    return true;
  }

  return getPreviewHasChangesValue(previewPayload);
};

// checkDatasetNameConflict: Async helper function used by this page.
const checkDatasetNameConflict = async (
  normalizedDatasetName,
  sourceNameKey = null,
) => {
  const hasNameConflict = datasets.value.some((dataset) => {
    const existingName = normalizeDatasetNameInput(dataset?.name);
    return (
      existingName === normalizedDatasetName &&
      (sourceNameKey === null || existingName !== sourceNameKey)
    );
  });

  if (hasNameConflict) {
    await alertDialog(
      `Dataset name "${normalizedDatasetName}" already exists.`,
      {
        title: "Dataset",
        variant: "warning",
      },
    );
    return true;
  }
  return false;
};

// doesDatasetNameExist: Helper function used by this page.
const doesDatasetNameExist = (datasetName, excludeName = "") => {
  const normalizedCandidate = normalizeDatasetNameInput(datasetName);
  const normalizedExclude = normalizeDatasetNameInput(excludeName);
  if (!normalizedCandidate) {
    return false;
  }
  return datasets.value.some((dataset) => {
    const existingName = normalizeDatasetNameInput(dataset?.name);
    if (!existingName) {
      return false;
    }
    if (normalizedExclude && existingName === normalizedExclude) {
      return false;
    }
    return existingName === normalizedCandidate;
  });
};

// resolveImportTargetDatasetName: Async helper function used by this page.
const resolveImportTargetDatasetName = async ({
  file,
  defaultName,
  format,
}) => {
  const normalizedDefaultName =
    normalizeDatasetNameInput(defaultName) || "imported_dataset";
  let targetDatasetName = normalizedDefaultName;
  let datasetExists = doesDatasetNameExist(normalizedDefaultName);
  let previewPayload = null;

  try {
    const preview = await previewDatasetImportPayload({
      file,
      datasetName: normalizedDefaultName,
      format,
      importMode: "update_existing",
      previewApi: previewDatasetImportApi,
    });
    previewPayload = preview;
    const previewTargetName = getPreviewTargetDatasetName(
      preview,
      normalizedDefaultName,
    );
    if (previewTargetName) {
      targetDatasetName = previewTargetName;
    }
    datasetExists = getPreviewDatasetExists(preview, datasetExists);
  } catch (error) {
    if (error?.response) {
      await alertDialog(
        getApiErrorMessage(
          error,
          "Dataset import preview failed. Please check file structure.",
        ),
        {
          title: "Import Dataset",
          variant: "error",
        },
      );
      return null;
    }
    // Keep import usable if preview endpoint is unavailable.
    console.warn(
      "Dataset import preview failed; fallback to local conflict check.",
      error,
    );
  }

  if (previewPayload && !isPreviewImportContentValid(previewPayload)) {
    await alertDialog(
      "Invalid or empty import content. Please use a valid dataset file with intents/patterns/responses.",
      {
        title: "Import Dataset",
        variant: "warning",
      },
    );
    return null;
  }

  if (!datasetExists) {
    const confirmedCreateNew = await confirmDialog(
      `Are you sure you want to import as new dataset "${targetDatasetName}"?`,
      {
        title: "Import Dataset",
        variant: "warning",
        confirmText: "Import",
        cancelText: "Cancel",
      },
    );
    if (!confirmedCreateNew) {
      return null;
    }
    return {
      datasetName: targetDatasetName,
      importMode: "create_copy",
      previewPayload: null,
    };
  }

  const conflictMessage = buildImportConflictChoiceMessage(
    buildImportSuccessSummaryMessage(previewPayload),
  );

  const conflictChoice = await choiceDialog(conflictMessage, {
    title: `Dataset "${targetDatasetName}" already exists`,
    variant: "warning",
    confirmText: "Update",
    denyText: "Create new",
    cancelText: "Cancel",
  });

  if (conflictChoice === "confirm") {
    const confirmedUpdate = await confirmDialog(
      `Are you sure you want to update dataset "${targetDatasetName}"?`,
      {
        title: "Import Dataset",
        variant: "warning",
        confirmText: "Update",
        cancelText: "Cancel",
      },
    );
    if (!confirmedUpdate) {
      return null;
    }
    return {
      datasetName: targetDatasetName,
      importMode: "update_existing",
      previewPayload,
    };
  }

  if (conflictChoice === "deny") {
    const confirmedCreate = await confirmDialog(
      `Are you sure you want to create new dataset from "${targetDatasetName}"?`,
      {
        title: "Import Dataset",
        variant: "warning",
        confirmText: "Create new",
        cancelText: "Cancel",
      },
    );
    if (!confirmedCreate) {
      return null;
    }
    return {
      datasetName: targetDatasetName,
      importMode: "create_copy",
      previewPayload: null,
    };
  }

  return null;
};

// uploadDatasetFile: Async helper function used by this page.
const uploadDatasetFile = async (file, datasetName, options = {}) => {
  const normalizedDatasetName = normalizeDatasetNameInput(datasetName);
  const requestedFormat = String(options.format || "")
    .trim()
    .toLowerCase();
  const normalizedFormat = supportedFileFormats.includes(requestedFormat)
    ? requestedFormat
    : "";
  const formData = new FormData();
  formData.append("file", file);

  if (normalizedDatasetName) {
    formData.append("dataset_name", normalizedDatasetName);
  }
  const importMode = String(options.importMode || "")
    .trim()
    .toLowerCase();
  const params = buildImportRequestParams({
    datasetName: normalizedDatasetName,
    format: normalizedFormat,
    importMode,
  });

  return importDatasetApi(formData, {
    params,
  });
};

// fetchDatasets: Async helper function used by this page.
const fetchDatasets = async () => {
  isLoading.value = true;
  try {
    const response = await fetchDatasetsApi();
    datasets.value = response.data.data || [];
    if (isDatasetSearchFocused.value && showDatasetSearchSuggestions.value) {
      scheduleDatasetSearchSuggestionsRefresh(0);
    }
  } catch (error) {
    console.error("Error fetching datasets:", error);
    datasets.value = [];
  } finally {
    isLoading.value = false;
  }
};

watch(
  () => datasetSearchQuery.value,
  () => {
    if (!isDatasetSearchFocused.value) {
      return;
    }
    showDatasetSearchSuggestions.value = true;
    scheduleDatasetSearchSuggestionsRefresh();
  },
);

watch(
  () => datasetSearchMode.value,
  () => {
    activeDatasetSearchSuggestionIndex.value = -1;
    if (!isDatasetSearchFocused.value) {
      closeDatasetSearchSuggestions();
      return;
    }
    showDatasetSearchSuggestions.value = true;
    scheduleDatasetSearchSuggestionsRefresh();
  },
);

// Handle all "click outside" logic for all elements in the dataset page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Top-level Dropdowns (Template & Import)
  if (isTemplateMenuOpen.value && !templateMenuRef.value?.contains(target)) {
    isTemplateMenuOpen.value = false;
  }
  if (
    isDatasetSearchModeMenuOpen.value &&
    !datasetSearchModeMenuRef.value?.contains(target)
  ) {
    isDatasetSearchModeMenuOpen.value = false;
  }

  // 2. Export Menus (Dataset Cards)
  if (activeExportMenuKey.value && !target.closest(".export-menu")) {
    activeExportMenuKey.value = "";
  }

  // 3. Search Suggestions
  if (
    showDatasetSearchSuggestions.value &&
    !datasetSearchBoxRef.value?.contains(target)
  ) {
    isDatasetSearchFocused.value = false;
    closeDatasetSearchSuggestions();
  }
});

onMounted(() => {
  restoreHeaderControlsVisibility();
  fetchDatasets();
});

onUnmounted(() => {
  clearDatasetSearchDebounce();
});

// toggleTemplateMenu: Helper function used by this page.
const toggleTemplateMenu = () => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  isTemplateMenuOpen.value = !isTemplateMenuOpen.value;
  if (isTemplateMenuOpen.value) {
    activeExportMenuKey.value = "";
    isDatasetSearchModeMenuOpen.value = false;
  }
};

// toggleExportMenu: Helper function used by this page.
const toggleExportMenu = (menuKey) => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  activeExportMenuKey.value =
    activeExportMenuKey.value === menuKey ? "" : menuKey;
  if (activeExportMenuKey.value) {
    isTemplateMenuOpen.value = false;
    isDatasetSearchModeMenuOpen.value = false;
  }
};
// openModal: Function handling page workflow.
function openModal() {
  isModalVisible.value = true;
}
// addnewDataset: Function handling page workflow.
function addnewDataset() {
  editingDataset.value = null;
  openModal();
}

// closeModal: Function handling page workflow.
function closeModal() {
  isModalVisible.value = false;
  // Reset form fields
  newDatasetName.value = "";
  newDatasetDescription.value = "";
}

// updateDatasetMetadataByName: Async function handling page workflow.
async function updateDatasetMetadataByName(datasetName, payload) {
  const requestBody = {
    name: payload.name,
    description: payload.description,
  };

  await updateDatasetByNameApi(datasetName, requestBody);
}

// handleDeleteDataset: Async function handling page workflow.
async function handleDeleteDataset(dbName) {
  const confirmed = await confirmDialog(
    "Are you sure you want to delete this dataset?",
    {
      title: "Delete Dataset",
      variant: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await deleteDatasetByNameApi(dbName);
    await alertDialog("Dataset deleted successfully!", {
      title: "Delete Dataset",
      variant: "success",
    });
    await fetchDatasets();
  } catch (error) {
    console.error("Dataset deletion failed:", error);
    await alertDialog(
      getApiErrorMessage(error, "Dataset deletion failed. Please try again."),
      {
        title: "Delete Dataset",
        variant: "error",
      },
    );
  }
}

// openEditModal: Function handling page workflow.
function openEditModal(dataset) {
  // Set the item to be edited
  editingDataset.value = dataset;

  // Pre-fill the form fields with the dataset's current data
  newDatasetName.value = dataset.name;
  // Assuming a description might exist or you want to add one
  newDatasetDescription.value = dataset.description || "";

  // Open the modal
  openModal();
}

// handleSubmit: Async function handling page workflow.
async function handleSubmit() {
  if (isSubmitting.value) return;
  if (!newDatasetName.value) {
    await alertDialog("Dataset name is required.", {
      title: "Dataset",
      variant: "warning",
    });
    return;
  }

  isSubmitting.value = true;
  const isEditMode = Boolean(editingDataset.value);

  try {
    const normalizedDatasetName = normalizeDatasetNameInput(
      newDatasetName.value,
    );
    const normalizedDescription = String(
      newDatasetDescription.value || "",
    ).trim();

    if (!normalizedDatasetName) {
      await alertDialog("Dataset name is invalid.", {
        title: "Dataset",
        variant: "warning",
      });
      return;
    }

    if (
      await checkDatasetNameConflict(
        normalizedDatasetName,
        isEditMode ? editingDataset.value.name : null,
      )
    ) {
      return;
    }

    newDatasetName.value = normalizedDatasetName;
    newDatasetDescription.value = normalizedDescription;

    let successMessage = "Dataset created successfully!";

    if (isEditMode) {
      successMessage = "Dataset updated successfully!";
      const sourceName = String(editingDataset.value.name || "").trim();
      const isRename = sourceName !== normalizedDatasetName;

      await updateDatasetMetadataByName(sourceName, {
        name: normalizedDatasetName,
        description: normalizedDescription,
      });
    } else {
      await createDatasetApi({
        name: normalizedDatasetName,
        description: normalizedDescription,
      });
    }

    await fetchDatasets();
    closeModal();
    await alertDialog(successMessage, {
      title: "Dataset",
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to save dataset:", error);
    await alertDialog(
      getApiErrorMessage(error, "Failed to save dataset. Please try again."),
      {
        title: "Dataset",
        variant: "error",
      },
    );
  } finally {
    isSubmitting.value = false;
  }
}
// goPageDetail: Function handling page workflow.
function goPageDetail(name, queryText = "") {
  router.push({
    name: "dataList",
    params: { name },
    query: getSearchQueryParams(queryText),
  });
}
// handleDuplicateDataset: Async function handling page workflow.
async function handleDuplicateDataset(dbName) {
  const confirmed = await confirmDialog(
    "Are you sure you want to duplicate this dataset?",
    {
      title: "Duplicate Dataset",
      variant: "warning",
      confirmText: "Duplicate",
      cancelText: "Cancel",
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    const res = await duplicateDatasetByNameApi(dbName);

    if (res.status >= 200 && res.status < 300) {
      await alertDialog("Dataset duplicated successfully!", {
        title: "Duplicate Dataset",
        variant: "success",
      });
      await fetchDatasets();
    } else {
      await alertDialog("Dataset duplication failed.", {
        title: "Duplicate Dataset",
        variant: "error",
      });
    }
  } catch (error) {
    console.error("Dataset duplication failed:", error);
    await alertDialog(
      getApiErrorMessage(error, "Dataset duplication failed."),
      {
        title: "Duplicate Dataset",
        variant: "error",
      },
    );
  }
}

// handleExportDataset: Async function handling page workflow.
async function handleExportDataset(dbName, exportFormat = "json") {
  if (isImporting.value) {
    await alertDialog("Please wait for the current import to finish.", {
      title: "Export Dataset",
      variant: "warning",
    });
    return;
  }
  if (isExporting.value) {
    return;
  }

  const normalizedFormat = supportedFileFormats.includes(exportFormat)
    ? exportFormat
    : "json";
  const exportFormatLabel =
    normalizedFormat === "xlsx" ? "Excel" : normalizedFormat.toUpperCase();

  const confirmed = await confirmDialog(
    `Export "${dbName}" as ${exportFormatLabel}?`,
    {
      title: "Export Dataset",
      variant: "warning",
      confirmText: "Export",
      cancelText: "Cancel",
    },
  );
  if (!confirmed) {
    return;
  }

  isExporting.value = true;
  const exportExtension = normalizedFormat;
  const fallbackFileName = `${sanitizeDownloadFileStem(dbName)}.${exportExtension}`;

  try {
    const res = await exportDatasetByNameApi(dbName, normalizedFormat, {
      responseType: "blob",
    });

    const fileName =
      extractFileNameFromContentDisposition(
        res?.headers?.["content-disposition"],
      ) || fallbackFileName;
    const mimeType =
      String(res?.headers?.["content-type"] || "").trim() ||
      getDatasetFileMimeType(normalizedFormat);
    const downloadPayload =
      normalizedFormat === "json"
        ? await normalizeJsonExportPayloadWithoutDatasetInfo(res.data)
        : res.data;
    triggerBrowserDownload(fileName, downloadPayload, mimeType);
  } catch (error) {
    console.error("Dataset export failed:", error);
    await alertDialog(
      getApiErrorMessage(error, "Dataset export failed. Please try again."),
      {
        title: "Export Dataset",
        variant: "error",
      },
    );
  } finally {
    isExporting.value = false;
  }
}

// chooseExportFormat: Async function handling page workflow.
async function chooseExportFormat(dbName, format) {
  activeExportMenuKey.value = "";
  await handleExportDataset(dbName, format);
}

// downloadTemplateFile: Async function handling page workflow.
async function downloadTemplateFile(format = "json") {
  if (isImporting.value || isExporting.value) {
    return;
  }
  const selectedFormat = supportedFileFormats.includes(format)
    ? format
    : "json";
  isTemplateMenuOpen.value = false;

  const fallbackFileName = `dataset_template.${selectedFormat}`;

  try {
    const response = await downloadDatasetTemplateApi(selectedFormat, {
      params: {
        _ts: Date.now(), // avoid browser/ngrok cache for updated template files
      },
      responseType: "blob",
    });

    const fileName =
      extractFileNameFromContentDisposition(
        response?.headers?.["content-disposition"],
      ) || fallbackFileName;

    const mimeType =
      String(response?.headers?.["content-type"] || "").trim() ||
      getDatasetFileMimeType(selectedFormat);

    const downloadPayload =
      selectedFormat === "json"
        ? await normalizeJsonExportPayloadWithoutDatasetInfo(response.data)
        : response.data;

    triggerBrowserDownload(fileName, downloadPayload, mimeType);
  } catch (error) {
    console.error("Template download failed:", error);
    await alertDialog(
      getApiErrorMessage(error, "Template download failed. Please try again."),
      {
        title: "Download Template",
        variant: "error",
      },
    );
  }
}

// IMPORT_FILE_ACCEPT: Local value/helper used by this page.
const IMPORT_FILE_ACCEPT =
  ".json,.csv,.xlsx,application/json,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// triggerImportDataset: Function handling page workflow.
function triggerImportDataset() {
  if (isImporting.value || isExporting.value) {
    return;
  }

  const input = datasetFileInputRef.value;
  if (!input) {
    return;
  }
  input.setAttribute("accept", IMPORT_FILE_ACCEPT);
  input.click();
}

// handleImportDataset: Async function handling page workflow.
async function handleImportDataset(event) {
  const input = event?.target;
  const file = input?.files?.[0];
  if (!file) {
    return;
  }
  if (isImporting.value || isExporting.value) {
    if (input) {
      input.value = "";
    }
    return;
  }

  const fileNameWithoutExt = normalizeDatasetNameInput(
    getFileNameWithoutExtension(file.name),
  );

  const extension = getFileExtension(file.name);
  const normalizedFormat = supportedFileFormats.includes(extension)
    ? extension
    : "";
  if (!normalizedFormat) {
    if (input) {
      input.value = "";
    }
    await alertDialog("Unsupported file type. Please use JSON, CSV, or XLSX.", {
      title: "Import Dataset",
      variant: "error",
    });
    return;
  }

  const defaultImportName = fileNameWithoutExt || "imported_dataset";
  let importFile = file;
  if (normalizedFormat === "json") {
    try {
      importFile = await normalizeJsonImportFileForDatasetName({
        file,
        datasetName: defaultImportName,
      });
    } catch {
      if (input) {
        input.value = "";
      }
      await alertDialog(
        "Invalid JSON file. Please check file content and try again.",
        {
          title: "Import Dataset",
          variant: "error",
        },
      );
      return;
    }
  }

  const importTarget = await resolveImportTargetDatasetName({
    file: importFile,
    defaultName: defaultImportName,
    format: normalizedFormat,
  });
  if (!importTarget) {
    if (input) {
      input.value = "";
    }
    return;
  }
  const targetImportName = importTarget.datasetName;
  const importSuccessSummary = buildImportSuccessSummaryMessage(
    importTarget.previewPayload,
  );

  isImporting.value = true;

  try {
    const importResponse = await uploadDatasetFile(
      importFile,
      targetImportName,
      {
        format: normalizedFormat,
        importMode: importTarget.importMode,
      },
    );
    const importedDatasetName = extractImportedDatasetNameFromImportResponse(
      importResponse,
      targetImportName,
    );

    await fetchDatasets();
    const successMessageParts = [
      `Dataset "${importedDatasetName}" imported successfully!`,
    ];
    if (importSuccessSummary) {
      successMessageParts.push(importSuccessSummary);
    }
    await alertDialog(successMessageParts.join("\n\n"), {
      title: "Import Dataset",
      variant: "success",
    });
  } catch (error) {
    console.error("Dataset import failed:", error);
    const fallbackMessage = !error?.response
      ? `Cannot connect to backend (${API_BASE_URL}). Please check backend server and CORS configuration.`
      : "Dataset import failed. Please check the file structure and try again.";
    await alertDialog(getApiErrorMessage(error, fallbackMessage), {
      title: "Import Dataset",
      variant: "error",
    });
  } finally {
    isImporting.value = false;
    if (input) {
      input.value = "";
    }
  }
}
</script>

<style scoped src="../styles/Dataset.css"></style>
