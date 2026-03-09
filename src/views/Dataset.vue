<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
              <div class="page-header dataset-page-header">
                <h1>Dataset</h1>
                <div ref="datasetSearchBoxRef" class="header-search dataset-search-box">
                  <HeaderSearchField
                    v-model="datasetSearchQuery"
                    aria-label="Search datasets"
                    :placeholder="
                      isDeepSearchingDatasets
                        ? 'Searching datasets...'
                        : 'Search datasets, intent tags, or patterns'
                    "
                    :disabled="isDeepSearchingDatasets"
                    @enter="handleDatasetSearchEnter"
                    @focus="openDatasetSearchSuggestions"
                    @blur="handleDatasetSearchBlur"
                    @escape="closeDatasetSearchSuggestions"
                    @arrow-down="moveDatasetSuggestion(1)"
                    @arrow-up="moveDatasetSuggestion(-1)"
                  />
                  <div v-if="showDatasetSearchSuggestions" class="dataset-search-popup">
                    <div v-if="isDatasetSearchSuggestionLoading" class="dataset-search-popup-state">
                      Searching...
                    </div>
                    <button
                      v-for="(item, index) in datasetSearchSuggestions"
                      :key="`dataset-search-suggestion-${item.kind}-${item.path}`"
                      type="button"
                      class="dataset-search-popup-item"
                      :class="{ active: index === activeDatasetSearchSuggestionIndex }"
                      @mousedown.prevent="selectDatasetSearchSuggestion(item)"
                    >
                      <span class="dataset-search-popup-primary">{{ item.primary }}</span>
                      <span class="dataset-search-popup-secondary">{{ item.secondary }}</span>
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
              <div class="btn-container">
                <div ref="templateMenuRef" class="file-menu-wrapper" @click.stop>
                  <button
                    class="model-action-button action menu-toggle"
                    :disabled="isImporting || isExporting"
                    @click.stop="toggleTemplateMenu"
                  >
                    Template <AppIcon name="export" />
                  </button>
                  <div v-if="isTemplateMenuOpen" class="file-menu">
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="downloadTemplateFile('json')">JSON</button>
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="downloadTemplateFile('xlsx')">Excel</button>
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="downloadTemplateFile('csv')">CSV</button>
                  </div>
                </div>
                <div
                  ref="importMenuRef"
                  class="file-menu-wrapper import-menu-wrapper"
                  @click.stop
                >
                  <button
                    class="model-action-button action menu-toggle"
                    :disabled="isImporting || isExporting"
                    @click.stop="toggleImportMenu"
                  >
                    {{ isImporting ? "Importing..." : "Import" }} <AppIcon name="import" />
                  </button>
                  <div v-if="isImportMenuOpen" class="file-menu">
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="triggerImportDataset('json')">JSON</button>
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="triggerImportDataset('xlsx')">Excel</button>
                    <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="triggerImportDataset('csv')">CSV</button>
                  </div>
                </div>
                <input
                  ref="datasetFileInputRef"
                  type="file"
                  accept=".json,.csv,.xlsx"
                  class="visually-hidden"
                  @change="handleImportDataset"
                />
                <button id="add-new-dataset-btn" class="add-dataset-button green-700" aria-label="Add new dataset"
                  @click="addnewDataset">
                  Add New Dataset
                </button>
              </div>
            </div>
            <div
              v-if="operationStatus.visible"
              class="transfer-progress-overlay"
              @click.self="handleOperationStatusOverlayClick"
            >
              <section
                class="transfer-progress"
                :class="`tone-${operationStatusTone}`"
                role="status"
                aria-live="polite"
              >
                <header class="transfer-progress-top">
                  <div class="transfer-progress-icon" :class="`tone-${operationStatusTone}`">
                    <i
                      v-if="operationStatusTone === 'success'"
                      class="mdi mdi-check"
                      aria-hidden="true"
                    />
                    <i
                      v-else-if="operationStatusTone === 'error'"
                      class="mdi mdi-alert-circle-outline"
                      aria-hidden="true"
                    />
                    <i
                      v-else-if="operationStatusTone === 'warning'"
                      class="mdi mdi-close-circle-outline"
                      aria-hidden="true"
                    />
                    <i v-else class="mdi mdi-progress-clock" aria-hidden="true" />
                  </div>

                  <div class="transfer-progress-copy">
                    <p class="transfer-progress-title">{{ operationDisplayTitle }}</p>
                  </div>

                  <button
                    v-if="!isOperationInFlight"
                    type="button"
                    class="transfer-close-btn"
                    aria-label="Close transfer progress"
                    @click="dismissOperationStatus"
                  >
                    <i class="mdi mdi-close" aria-hidden="true" />
                  </button>
                </header>

                <div class="transfer-progress-head">
                  <p class="transfer-progress-stage">{{ operationDisplayStage }}</p>
                  <span class="transfer-progress-value">
                    {{ operationProgressLabel }}
                  </span>
                </div>

                <div class="transfer-progress-track">
                  <span
                    class="transfer-progress-fill"
                    :class="{ indeterminate: operationStatus.indeterminate }"
                    :style="
                      operationStatus.indeterminate
                        ? undefined
                        : { width: `${operationStatus.percent ?? 0}%` }
                    "
                  />
                </div>

                <footer class="transfer-progress-foot">
                  <div class="transfer-progress-actions">
                    <button
                      v-if="isOperationCancelable"
                      type="button"
                      class="transfer-cancel-btn"
                      @click="cancelCurrentOperation"
                    >
                      Cancel
                    </button>
                    <button
                      v-if="isOperationInFlight"
                      type="button"
                      class="transfer-close-action-btn"
                      @click="dismissOperationStatus"
                    >
                      Run in background
                    </button>
                    <button
                      v-else
                      type="button"
                      class="transfer-close-action-btn"
                      @click="dismissOperationStatus"
                    >
                      Close
                    </button>
                  </div>
                </footer>
              </section>
            </div>
            <div>
              <div v-if="isLoading" class="dataset-grid-container">
                <div v-for="n in 3" :key="n" class="skeleton-card">
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line text"></div>
                  <div class="skeleton-line text short"></div>
                  <div class="skeleton-line text"></div>
                </div>
              </div>
              <div v-else class="dataset-grid-container">
                <div v-if="datasets.length === 0" class="empty-trained-models-message">
                  No dataset yet. Start create a new dataset to begin.
                </div>
                <div v-else-if="filteredDatasets.length === 0" class="empty-trained-models-message">
                  {{ datasetSearchEmptyMessage }}
                </div>

                <a
                  v-for="(data, index) in filteredDatasets"
                  :key="index"
                  @click="goPageDetail(data.name)"
                  class="dataset-card"
                  :class="{ 'menu-open': activeExportMenuKey === getDatasetFormatKey(data) }"
                  role="article"
                  :aria-labelledby="`dataset-name-${data.id}`"
                >
                  <h3 :id="`dataset-name-${data.id}`">{{ data.name }}</h3>
                  <p><strong>Number of Intent:</strong> {{ data.intent_count }}</p>
                  <p>
                    <strong>Date:</strong>
                    {{ new Date(data.last_update).toLocaleDateString() }}
                  </p>
                  <p><strong>Last Update:</strong> {{ data.last_update_human }}</p>
                  <div>
                    <div class="card-actions">
                      <!-- edit -->
                      <button
                        class="model-action-button icon-only-button"
                        aria-label="Edit dataset"
                        data-tooltip="Edit"
                        @click.stop="openEditModal(data)"
                      >
                        <AppIcon name="edit" />
                      </button>
                      <!-- delete -->
                      <button
                        class="model-action-button delete icon-only-button"
                        aria-label="Delete dataset"
                        data-tooltip="Delete"
                        @click.stop="handleDeleteDataset(data.name)"
                      >
                        <AppIcon name="delete" />
                      </button>
                      <button
                        class="model-action-button action icon-only-button"
                        aria-label="Duplicate dataset"
                        data-tooltip="Duplicate"
                        @click.stop="handleDuplicateDataset(data.name)"
                      >
                        <AppIcon name="duplicate" />
                      </button>
                      <div class="file-menu-wrapper export-menu" @click.stop>
                        <button
                          :class="[
                            'model-action-button action menu-toggle icon-only-button export-trigger',
                            {
                              'tooltip-hidden': activeExportMenuKey === getDatasetFormatKey(data),
                            },
                          ]"
                          aria-label="Export dataset"
                          data-tooltip="Export"
                          :disabled="isImporting || isExporting"
                          @click.stop="toggleExportMenu(getDatasetFormatKey(data))"
                        >
                          <AppIcon name="export" />
                        </button>
                        <div v-if="activeExportMenuKey === getDatasetFormatKey(data)" class="file-menu">
                          <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="chooseExportFormat(data.name, 'json')">JSON</button>
                          <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="chooseExportFormat(data.name, 'xlsx')">Excel</button>
                          <button class="file-menu-item" :disabled="isImporting || isExporting" @click.stop="chooseExportFormat(data.name, 'csv')">CSV</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </a>

              </div>
            </div>

            <div v-if="isModalVisible" class="modal-overlay" @click.self="closeModal">
              <div class="modal-content">
                <h2>{{ editingDataset ? "Edit Dataset" : "Add New Dataset" }}</h2>
                <form @submit.prevent="handleSubmit">
                  <div class="form-group">
                    <label for="datasetName">Dataset Name <RequiredMark /></label>
                    <input id="datasetName" v-model="newDatasetName" type="text" required placeholder="Enter dataset name" />
                  </div>
                  <div class="form-group">
                    <label for="datasetDescription">Description <RequiredMark /></label>
                    <textarea id="datasetDescription" v-model="newDatasetDescription" rows="4"
                      placeholder="Enter a brief description" required></textarea>
                  </div>
                  <div class="modal-actions">
                    <button type="button" class="cancel-btn" @click="closeModal">
                      Cancel
                    </button>
                    <button type="submit" class="submit-btn green-700" :disabled="isSubmitting">
                      <span v-if="isSubmitting">Saving...</span>
                      <span v-else>{{ editingDataset ? "Update" : "Create" }}</span>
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
import { useRouter } from "vue-router";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import RequiredMark from "../components/ui/RequiredMark.vue";
import {
  createDatasetApi,
  deleteDatasetByNameApi,
  downloadDatasetTemplateApi,
  duplicateDatasetByNameApi,
  exportDatasetByNameApi,
  fetchDatasetByNameApi,
  fetchDatasetIntentTagsApi,
  fetchDatasetsApi,
  importDatasetApi,
  updateDatasetByNameApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { API_BASE_URL } from "../config/api";

const router = useRouter();
const { alertDialog, confirmDialog } = useAppDialog();

const isModalVisible = ref(false);
const newDatasetName = ref("");
const newDatasetDescription = ref("");
const editingDataset = ref(null);
const datasets = ref([]);
const isSubmitting = ref(false);
const isLoading = ref(true);
const datasetSearchQuery = ref("");
const datasetSearchBoxRef = ref(null);
const showDatasetSearchSuggestions = ref(false);
const datasetSearchSuggestions = ref([]);
const activeDatasetSearchSuggestionIndex = ref(-1);
const isDatasetSearchSuggestionLoading = ref(false);
const isDatasetSearchFocused = ref(false);
const datasetSearchSuggestionRequestId = ref(0);
const datasetTagCacheByName = ref(new Map());
const datasetFileInputRef = ref(null);
const supportedFileFormats = ["json", "xlsx", "csv"];
const selectedImportFormat = ref("json");
const templateMenuRef = ref(null);
const importMenuRef = ref(null);
const isTemplateMenuOpen = ref(false);
const isImportMenuOpen = ref(false);
const activeExportMenuKey = ref("");
const isImporting = ref(false);
const isExporting = ref(false);
const isDeepSearchingDatasets = ref(false);
const operationStatus = ref({
  visible: false,
  title: "",
  stage: "",
  percent: 0,
  indeterminate: true,
  tone: "info",
});
let operationStatusHideTimer = null;
const currentOperationAbortController = ref(null);
const operationCanceledByUser = ref(false);
const OPERATION_CANCELED_CODE = "OPERATION_CANCELED_BY_USER";

const clearOperationStatusHideTimer = () => {
  if (!operationStatusHideTimer) {
    return;
  }
  clearTimeout(operationStatusHideTimer);
  operationStatusHideTimer = null;
};

const toProgressPercent = (rawValue) => {
  const asNumber = Number(rawValue);
  if (!Number.isFinite(asNumber)) {
    return null;
  }
  return Math.min(100, Math.max(0, Math.round(asNumber)));
};

const isRequestCanceledError = (error) => {
  const code = String(error?.code ?? "").trim();
  if (code === "ERR_CANCELED" || code === OPERATION_CANCELED_CODE) {
    return true;
  }
  const message = String(error?.message ?? "").toLowerCase();
  return message.includes("canceled") || message.includes("cancelled");
};

const showOperationStatus = ({
  title = "",
  stage = "",
  percent = null,
  indeterminate = true,
  tone = "",
}) => {
  clearOperationStatusHideTimer();
  const normalizedPercent = toProgressPercent(percent);
  operationStatus.value = {
    visible: true,
    title: String(title || "").trim(),
    stage: String(stage || "").trim(),
    percent: normalizedPercent,
    indeterminate: Boolean(indeterminate),
    tone: String(tone || "").trim().toLowerCase(),
  };
};

const dismissOperationStatus = () => {
  clearOperationStatusHideTimer();
  operationStatus.value.visible = false;
};

const hideOperationStatusSoon = (delayMs = 900) => {
  clearOperationStatusHideTimer();
  operationStatusHideTimer = setTimeout(() => {
    operationStatus.value.visible = false;
    operationStatusHideTimer = null;
  }, delayMs);
};

const isOperationCancelable = computed(
  () =>
    (isImporting.value || isExporting.value) &&
    !operationCanceledByUser.value &&
    !!currentOperationAbortController.value
);

const isOperationInFlight = computed(
  () => isImporting.value || isExporting.value || isSubmitting.value
);

const operationStatusTone = computed(() => {
  const explicitTone = String(operationStatus.value?.tone || "").toLowerCase().trim();
  if (explicitTone === "success" || explicitTone === "error" || explicitTone === "warning") {
    return explicitTone;
  }

  const stage = String(operationStatus.value?.stage || "").toLowerCase();
  if (stage.includes("fail") || stage.includes("error") || stage.includes("unsupported")) {
    return "error";
  }
  if (stage.includes("completed") || stage.includes("success")) {
    return "success";
  }
  if (stage.includes("cancel")) {
    return "warning";
  }
  return "info";
});

const operationDisplayTitle = computed(() => "Update Dataset");

const operationDisplayStage = computed(() => {
  const stageValue = String(operationStatus.value.stage || "").trim();
  const stage = stageValue.toLowerCase();

  if (!stage) {
    return operationStatusTone.value === "success"
      ? "Completed"
      : operationStatusTone.value === "error"
        ? "Failed"
        : operationStatusTone.value === "warning"
          ? "Canceled"
          : "Processing...";
  }

  if (stage.includes("upload")) return "Uploading file...";
  if (stage.includes("reading")) return "Reading file...";
  if (stage.includes("parsing")) return "Parsing data...";
  if (stage.includes("validating")) return "Validating data...";
  if (stage.includes("converting")) return "Converting data...";
  if (stage.includes("saving")) return "Saving dataset...";
  if (stage.includes("updating")) return "Updating dataset...";
  if (stage.includes("renaming")) return "Renaming dataset...";
  if (stage.includes("refreshing")) return "Refreshing dataset list...";
  if (stage.includes("removing old dataset")) return "Finalizing rename...";
  if (stage.includes("requesting export")) return "Requesting export...";
  if (stage.includes("downloading")) return "Downloading file...";
  if (stage.includes("preparing file download")) return "Preparing download...";
  if (stage.includes("preparing file")) return "Preparing file...";
  if (stage.includes("completed")) return "Completed";
  if (stage.includes("cancel")) return "Canceled";
  if (stage.includes("failed")) return "Failed";
  if (stage.includes("unsupported")) return "Unsupported file type";

  if (stageValue.length <= 52) {
    return stageValue;
  }
  return `${stageValue.slice(0, 49)}...`;
});

const operationProgressLabel = computed(() => {
  if (operationStatus.value.indeterminate) {
    return "Processing";
  }
  return `${operationStatus.value.percent ?? 0}%`;
});

const handleOperationStatusOverlayClick = () => {
  if (isOperationCancelable.value || isOperationInFlight.value) {
    return;
  }
  dismissOperationStatus();
};

const beginCancelableOperation = () => {
  clearOperationStatusHideTimer();
  operationCanceledByUser.value = false;
  currentOperationAbortController.value = new AbortController();
  return currentOperationAbortController.value;
};

const endCancelableOperation = () => {
  currentOperationAbortController.value = null;
  operationCanceledByUser.value = false;
};

const throwIfOperationCanceled = (signal) => {
  if (operationCanceledByUser.value || signal?.aborted) {
    const canceledError = new Error("Operation canceled by user.");
    canceledError.code = OPERATION_CANCELED_CODE;
    throw canceledError;
  }
};

const cancelCurrentOperation = () => {
  if (!isOperationCancelable.value) {
    return;
  }
  operationCanceledByUser.value = true;
  showOperationStatus({
    title: operationStatus.value.title || "Processing",
    stage: "Cancelling...",
    indeterminate: true,
    tone: "warning",
  });
  currentOperationAbortController.value?.abort();
};

const filteredDatasets = computed(() => {
  const query = datasetSearchQuery.value.trim().toLowerCase();

  if (!query) {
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
      String(value ?? "").toLowerCase().includes(query)
    );
  });
});

const datasetSearchEmptyMessage = computed(() => {
  const query = String(datasetSearchQuery.value || "").trim();
  if (!query) {
    return "No datasets match your search.";
  }
  if (isDeepSearchingDatasets.value) {
    return "Searching datasets, intent tags, and patterns...";
  }
  return 'No dataset names matched. Press Enter to search intent tags and patterns.';
});

const normalizeSearchText = (value) => String(value ?? "").trim().toLowerCase();

const normalizeSearchComparableText = (value) =>
  normalizeSearchText(value)
    .replace(/[_/.-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const tokenizeSearchText = (value) =>
  normalizeSearchComparableText(value)
    .split(" ")
    .map((token) => token.trim())
    .filter(Boolean);

const computeSubsequenceMatchScore = (queryText, targetText) => {
  const query = String(queryText || "");
  const target = String(targetText || "");
  if (!query || !target || query.length < 3 || target.length < query.length) {
    return 0;
  }

  let queryIndex = 0;
  let targetIndex = 0;
  let gaps = 0;
  while (queryIndex < query.length && targetIndex < target.length) {
    if (query[queryIndex] === target[targetIndex]) {
      queryIndex += 1;
    } else if (queryIndex > 0) {
      gaps += 1;
    }
    targetIndex += 1;
  }

  if (queryIndex < query.length) {
    return 0;
  }

  const coverage = query.length / target.length;
  const gapPenalty = Math.min(24, gaps);
  return Math.max(0, 120 + coverage * 80 - gapPenalty * 4);
};

const boundedEditDistance = (sourceText, targetText, maxDistance = 2) => {
  const source = String(sourceText || "");
  const target = String(targetText || "");
  const sourceLength = source.length;
  const targetLength = target.length;

  if (Math.abs(sourceLength - targetLength) > maxDistance) {
    return maxDistance + 1;
  }
  if (source === target) {
    return 0;
  }

  const previous = new Array(targetLength + 1);
  const current = new Array(targetLength + 1);
  for (let j = 0; j <= targetLength; j += 1) {
    previous[j] = j;
  }

  for (let i = 1; i <= sourceLength; i += 1) {
    current[0] = i;
    let minInRow = current[0];

    for (let j = 1; j <= targetLength; j += 1) {
      const substitutionCost = source[i - 1] === target[j - 1] ? 0 : 1;
      const value = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + substitutionCost
      );
      current[j] = value;
      if (value < minInRow) {
        minInRow = value;
      }
    }

    if (minInRow > maxDistance) {
      return maxDistance + 1;
    }

    for (let j = 0; j <= targetLength; j += 1) {
      previous[j] = current[j];
    }
  }

  return previous[targetLength];
};

const computeQueryTargetScore = (queryText, targetText) => {
  const queryComparable = normalizeSearchComparableText(queryText);
  const targetComparable = normalizeSearchComparableText(targetText);

  if (!queryComparable || !targetComparable) {
    return 0;
  }

  const queryTokens = tokenizeSearchText(queryComparable);
  const targetTokens = tokenizeSearchText(targetComparable);
  const targetTokenSet = new Set(targetTokens);
  const targetStartsWith = targetComparable.startsWith(queryComparable);

  let score = 0;
  if (targetComparable === queryComparable) {
    score += 1400;
  }
  if (targetStartsWith) {
    score += 1150;
  } else if (targetTokens.some((token) => token.startsWith(queryComparable))) {
    score += 980;
  } else if (targetComparable.includes(queryComparable)) {
    score += 860;
  }

  let matchedTokenCount = 0;
  let prefixTokenCount = 0;
  for (const token of queryTokens) {
    if (!token) {
      continue;
    }
    if (targetTokenSet.has(token)) {
      matchedTokenCount += 1;
      if (targetTokens.some((candidate) => candidate.startsWith(token))) {
        prefixTokenCount += 1;
      }
      continue;
    }
    const prefixFound = targetTokens.some((candidate) => candidate.startsWith(token));
    const includeFound = targetTokens.some((candidate) => candidate.includes(token));
    if (prefixFound) {
      matchedTokenCount += 1;
      prefixTokenCount += 1;
    } else if (includeFound) {
      matchedTokenCount += 1;
    }
  }

  if (queryTokens.length > 0) {
    const coverage = matchedTokenCount / queryTokens.length;
    score += coverage * 360;
    score += prefixTokenCount * 70;
    if (matchedTokenCount === queryTokens.length) {
      score += 140;
    }
  }

  score += computeSubsequenceMatchScore(queryComparable, targetComparable);

  if (queryComparable.length >= 3 && queryComparable.length <= 36 && targetComparable.length <= 48) {
    const distance = boundedEditDistance(queryComparable, targetComparable, 2);
    if (distance <= 2) {
      score += 250 - distance * 85;
    }
  }

  const lengthPenalty = Math.max(0, targetComparable.length - queryComparable.length) * 0.6;
  score -= lengthPenalty;

  return Math.max(0, Math.round(score));
};

const getSearchQueryParams = (value) => {
  const normalized = String(value ?? "").trim();
  return normalized ? { search: normalized } : {};
};

const buildDatasetSuggestionItem = (datasetName) => ({
  kind: "dataset",
  datasetName,
  tagName: "",
  primary: datasetName,
  secondary: "Dataset",
  path: datasetName,
});

const buildIntentSuggestionItem = (datasetName, tagName) => ({
  kind: "intent",
  datasetName,
  tagName,
  primary: `${datasetName}/${tagName}`,
  secondary: "Intent tag",
  path: `${datasetName}/${tagName}`,
});

const dedupeAndSortTags = (tags) => {
  const seen = new Set();
  const normalizedTags = [];
  for (const tag of tags) {
    const normalized = String(tag ?? "").trim();
    const normalizedKey = normalizeSearchText(normalized);
    if (!normalized || !normalizedKey || seen.has(normalizedKey)) {
      continue;
    }
    seen.add(normalizedKey);
    normalizedTags.push(normalized);
  }
  return normalizedTags.sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base", numeric: true })
  );
};

const getStringArray = (value) =>
  Array.isArray(value)
    ? value
        .map((item) => String(item ?? "").trim())
        .filter(Boolean)
    : [];

const normalizeIntentRecord = (rawIntent, keyHint = "") => {
  if (typeof rawIntent === "string" || typeof rawIntent === "number") {
    const text = String(rawIntent).trim();
    return text
      ? {
          tag: text,
          patterns: [],
        }
      : null;
  }

  if (!rawIntent || typeof rawIntent !== "object") {
    return null;
  }

  const source =
    rawIntent.data && typeof rawIntent.data === "object" ? rawIntent.data : rawIntent;

  const tag = String(
    source.tag ?? source.name ?? source.intent ?? keyHint ?? ""
  ).trim();

  const patterns = [
    ...getStringArray(source.patterns),
    ...getStringArray(source.questions),
    ...getStringArray(source.utterances),
    ...getStringArray(source.examples),
    ...getStringArray(source.pattern),
    ...getStringArray(source.question),
    ...getStringArray(source.example),
  ];

  if (!tag && patterns.length === 0) {
    return null;
  }

  return {
    tag,
    patterns,
  };
};

const extractIntentRecordsFromDatasetPayload = (payload) => {
  const root = payload && typeof payload === "object" ? payload : {};
  const source = root?.data && typeof root.data === "object" ? root.data : root;

  const candidates = [
    source?.intents,
    source?.dataset?.intents,
    source?.data?.intents,
  ];

  const records = [];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        const normalized = normalizeIntentRecord(item);
        if (normalized) {
          records.push(normalized);
        }
      }
      if (records.length > 0) {
        return records;
      }
    }

    if (candidate && typeof candidate === "object") {
      for (const [key, value] of Object.entries(candidate)) {
        const normalized = normalizeIntentRecord(value, key);
        if (normalized) {
          records.push(normalized);
        }
      }
      if (records.length > 0) {
        return records;
      }
    }
  }

  return records;
};

const pushTagNameFromValue = (output, rawValue, keyHint = "") => {
  if (typeof rawValue === "string" || typeof rawValue === "number") {
    const text = String(rawValue).trim();
    if (text) {
      output.push(text);
    }
    return;
  }

  if (!rawValue || typeof rawValue !== "object") {
    return;
  }

  const directTag = String(
    rawValue.tag ??
      rawValue.tag_name ??
      rawValue.name ??
      rawValue.intent ??
      rawValue.label ??
      rawValue.title ??
      keyHint ??
      ""
  ).trim();
  if (directTag) {
    output.push(directTag);
  }

  if (rawValue.data && typeof rawValue.data === "object" && rawValue.data !== rawValue) {
    pushTagNameFromValue(output, rawValue.data, keyHint);
  }
};

const extractTagNamesFromAnyPayload = (payload) => {
  const root = payload && typeof payload === "object" ? payload : {};
  const visited = new Set();
  const candidates = [
    root,
    root?.data,
    root?.tags,
    root?.data?.tags,
    root?.intents,
    root?.data?.intents,
    root?.results,
    root?.data?.results,
  ];

  const names = [];

  for (const candidate of candidates) {
    if (!candidate || visited.has(candidate)) {
      continue;
    }
    visited.add(candidate);

    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        pushTagNameFromValue(names, item);
      }
      continue;
    }

    if (typeof candidate === "object") {
      for (const [key, value] of Object.entries(candidate)) {
        pushTagNameFromValue(names, value, key);
      }
    }
  }

  const unique = [];
  const seen = new Set();
  for (const name of names) {
    const normalized = normalizeSearchText(name);
    if (!normalized || seen.has(normalized)) {
      continue;
    }
    seen.add(normalized);
    unique.push(String(name).trim());
  }

  return unique;
};

const findMatchingTagByName = async (datasetName, normalizedQuery) => {
  const response = await fetchDatasetIntentTagsApi(datasetName, { timeout: 12000 });
  let tags = extractTagNamesFromAnyPayload(response?.data);

  if (tags.length === 0) {
    try {
      const datasetResponse = await fetchDatasetByNameApi(datasetName, { timeout: 12000 });
      const intentRecords = extractIntentRecordsFromDatasetPayload(datasetResponse?.data);
      tags = intentRecords
        .map((record) => String(record?.tag || "").trim())
        .filter(Boolean);
    } catch {
      tags = [];
    }
  }

  return tags.find((tag) => normalizeSearchText(tag).includes(normalizedQuery)) || "";
};

const fetchIntentTagNamesForDataset = async (datasetName) => {
  const normalizedDatasetName = String(datasetName ?? "").trim();
  if (!normalizedDatasetName) {
    return [];
  }

  if (datasetTagCacheByName.value.has(normalizedDatasetName)) {
    return datasetTagCacheByName.value.get(normalizedDatasetName) || [];
  }

  let tags = [];
  try {
    const response = await fetchDatasetIntentTagsApi(normalizedDatasetName, { timeout: 12000 });
    tags = dedupeAndSortTags(extractTagNamesFromAnyPayload(response?.data));
  } catch {
    tags = [];
  }

  if (tags.length === 0) {
    try {
      const datasetResponse = await fetchDatasetByNameApi(normalizedDatasetName, { timeout: 12000 });
      const intentRecords = extractIntentRecordsFromDatasetPayload(datasetResponse?.data);
      tags = dedupeAndSortTags(
        intentRecords.map((record) => String(record?.tag ?? "").trim()).filter(Boolean)
      );
    } catch {
      tags = [];
    }
  }

  datasetTagCacheByName.value.set(normalizedDatasetName, tags);
  return tags;
};

const buildDatasetSearchSuggestions = (queryText) => {
  const rankedItems = [];
  const normalized = normalizeSearchText(queryText);
  const allDatasetNames = datasets.value
    .map((dataset) => String(dataset?.name ?? "").trim())
    .filter(Boolean);
  const uniquePaths = new Set();

  if (!normalized) {
    return allDatasetNames
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }))
      .slice(0, 12)
      .map((datasetName) => buildDatasetSuggestionItem(datasetName));
  }

  const hasDatasetAndTagQuery = normalized.includes("/");
  const [rawDatasetPart = "", rawTagPart = ""] = normalized
    .split("/")
    .map((part) => part.trim());

  for (const datasetName of allDatasetNames) {
    const datasetNormalized = normalizeSearchText(datasetName);
    const datasetScore = computeQueryTargetScore(queryText, datasetName);
    if (datasetScore > 0 || datasetNormalized.includes(normalized)) {
      const suggestion = buildDatasetSuggestionItem(datasetName);
      if (!uniquePaths.has(suggestion.path)) {
        uniquePaths.add(suggestion.path);
        rankedItems.push({
          ...suggestion,
          score: datasetScore + 80,
        });
      }
    }

    const datasetTags = datasetTagCacheByName.value.get(datasetName) || [];
    for (const tagName of datasetTags) {
      const tagNormalized = normalizeSearchText(tagName);
      if (!tagNormalized) {
        continue;
      }

      const tagScore = computeQueryTargetScore(queryText, tagName);
      const pathScore = computeQueryTargetScore(queryText, `${datasetName}/${tagName}`);
      const datasetComponentScore = computeQueryTargetScore(queryText, datasetName);
      const combinedScore =
        Math.max(tagScore * 1.18, pathScore, datasetComponentScore * 0.82) + 120;

      let scopedBoost = 0;
      if (hasDatasetAndTagQuery) {
        const datasetPartScore = rawDatasetPart
          ? computeQueryTargetScore(rawDatasetPart, datasetName)
          : 0;
        const tagPartScore = rawTagPart
          ? computeQueryTargetScore(rawTagPart, tagName)
          : 0;
        scopedBoost = datasetPartScore > 0 && tagPartScore > 0 ? 220 : 0;
      }

      if (combinedScore <= 0 && scopedBoost <= 0) {
        continue;
      }

      const suggestion = buildIntentSuggestionItem(datasetName, tagName);
      if (!uniquePaths.has(suggestion.path)) {
        uniquePaths.add(suggestion.path);
        rankedItems.push({
          ...suggestion,
          score: combinedScore + scopedBoost,
        });
      }
    }
  }

  rankedItems.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (a.kind !== b.kind) {
      return a.kind === "intent" ? -1 : 1;
    }
    return a.primary.localeCompare(b.primary, undefined, {
      sensitivity: "base",
      numeric: true,
    });
  });

  return rankedItems.slice(0, 80).map(({ score: _score, ...item }) => item);
};

const loadMissingDatasetTagCaches = async () => {
  const missingDatasetNames = datasets.value
    .map((dataset) => String(dataset?.name ?? "").trim())
    .filter(Boolean)
    .filter((datasetName) => !datasetTagCacheByName.value.has(datasetName));

  if (missingDatasetNames.length === 0) {
    return;
  }

  await Promise.allSettled(
    missingDatasetNames.map((datasetName) => fetchIntentTagNamesForDataset(datasetName))
  );
};

const refreshDatasetSearchSuggestions = async () => {
  const requestId = ++datasetSearchSuggestionRequestId.value;
  const queryText = String(datasetSearchQuery.value || "").trim();
  const normalizedQuery = normalizeSearchText(queryText);

  datasetSearchSuggestions.value = buildDatasetSearchSuggestions(queryText);
  activeDatasetSearchSuggestionIndex.value =
    datasetSearchSuggestions.value.length > 0 ? 0 : -1;

  if (!normalizedQuery) {
    isDatasetSearchSuggestionLoading.value = false;
    return;
  }

  const hasMissingCache = datasets.value.some((dataset) => {
    const datasetName = String(dataset?.name ?? "").trim();
    return datasetName && !datasetTagCacheByName.value.has(datasetName);
  });

  if (!hasMissingCache) {
    isDatasetSearchSuggestionLoading.value = false;
    return;
  }

  isDatasetSearchSuggestionLoading.value = true;
  await loadMissingDatasetTagCaches();

  if (requestId !== datasetSearchSuggestionRequestId.value) {
    return;
  }

  datasetSearchSuggestions.value = buildDatasetSearchSuggestions(queryText);
  activeDatasetSearchSuggestionIndex.value =
    datasetSearchSuggestions.value.length > 0 ? 0 : -1;
  isDatasetSearchSuggestionLoading.value = false;
};

const findMatchingTagByPattern = async (datasetName, normalizedQuery) => {
  const response = await fetchDatasetByNameApi(datasetName, { timeout: 12000 });
  const intentRecords = extractIntentRecordsFromDatasetPayload(response?.data);
  const matchedIntent = intentRecords.find((record) =>
    record.patterns.some((pattern) => normalizeSearchText(pattern).includes(normalizedQuery))
  );
  return String(matchedIntent?.tag ?? "").trim();
};

const goToIntentForm = (datasetName, tagName, queryText = "") => {
  router.push({
    name: "dataForm",
    params: {
      dbName: datasetName,
      tag: tagName,
    },
    query: getSearchQueryParams(queryText),
  });
};

const closeDatasetSearchSuggestions = () => {
  showDatasetSearchSuggestions.value = false;
  activeDatasetSearchSuggestionIndex.value = -1;
  isDatasetSearchSuggestionLoading.value = false;
  datasetSearchSuggestionRequestId.value += 1;
};

const openDatasetSearchSuggestions = () => {
  isDatasetSearchFocused.value = true;
  showDatasetSearchSuggestions.value = true;
  refreshDatasetSearchSuggestions();
};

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

const selectDatasetSearchSuggestion = (item) => {
  if (!item || typeof item !== "object") {
    return;
  }
  const queryText = String(datasetSearchQuery.value || "").trim();

  if (item.kind === "intent" && item.datasetName && item.tagName) {
    datasetSearchQuery.value = `${item.datasetName}/${item.tagName}`;
    closeDatasetSearchSuggestions();
    goToIntentForm(item.datasetName, item.tagName, queryText || item.tagName);
    return;
  }

  if (item.datasetName) {
    datasetSearchQuery.value = item.datasetName;
    closeDatasetSearchSuggestions();
    goPageDetail(item.datasetName, queryText || item.datasetName);
  }
};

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

const handleDatasetSearchEnter = async () => {
  if (isDeepSearchingDatasets.value || isLoading.value) {
    return;
  }

  const queryText = String(datasetSearchQuery.value || "").trim();
  const normalizedQuery = normalizeSearchText(queryText);
  if (!normalizedQuery) {
    closeDatasetSearchSuggestions();
    return;
  }

  if (showDatasetSearchSuggestions.value && datasetSearchSuggestions.value.length > 0) {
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

  const exactDataset = datasets.value.find(
    (dataset) => normalizeSearchText(dataset?.name) === normalizedQuery
  );
  if (exactDataset?.name) {
    goPageDetail(exactDataset.name, queryText);
    return;
  }

  const fuzzyDataset = datasets.value.find((dataset) =>
    normalizeSearchText(dataset?.name).includes(normalizedQuery)
  );
  if (fuzzyDataset?.name) {
    goPageDetail(fuzzyDataset.name, queryText);
    return;
  }

  isDeepSearchingDatasets.value = true;
  try {
    for (const dataset of datasets.value) {
      const datasetName = String(dataset?.name ?? "").trim();
      if (!datasetName) {
        continue;
      }

      let matchedTag = "";
      try {
        matchedTag = await findMatchingTagByName(datasetName, normalizedQuery);
      } catch {
        matchedTag = "";
      }

      if (matchedTag) {
        goToIntentForm(datasetName, matchedTag, queryText);
        return;
      }
    }

    for (const dataset of datasets.value) {
      const datasetName = String(dataset?.name ?? "").trim();
      if (!datasetName) {
        continue;
      }

      let matchedTag = "";
      try {
        matchedTag = await findMatchingTagByPattern(datasetName, normalizedQuery);
      } catch {
        matchedTag = "";
      }

      if (matchedTag) {
        goToIntentForm(datasetName, matchedTag, queryText);
        return;
      }
    }

    await alertDialog(`No dataset, intent tag, or pattern matched "${queryText}".`, {
      title: "Search Dataset",
      variant: "warning",
    });
  } finally {
    isDeepSearchingDatasets.value = false;
    if (isDatasetSearchFocused.value) {
      showDatasetSearchSuggestions.value = true;
      refreshDatasetSearchSuggestions();
    }
  }
};

const getDatasetFormatKey = (dataset) => String(dataset?.id ?? dataset?.name ?? "");

const getFileExtension = (fileName) =>
  String(fileName || "")
    .toLowerCase()
    .split(".")
    .pop();

const getFileNameWithoutExtension = (fileName) =>
  String(fileName || "")
    .replace(/\.[^/.]+$/, "")
    .trim();

const normalizeDatasetNameInput = (name) => String(name || "").trim();

const sanitizeDownloadFileStem = (name) => {
  const normalized = String(name || "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  return normalized || "dataset";
};

const triggerBrowserDownload = (fileName, payload, mimeType) => {
  const blob = new Blob([payload], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

const extractFileNameFromContentDisposition = (headerValue) => {
  const rawHeader = String(headerValue || "").trim();
  if (!rawHeader) {
    return "";
  }

  const utf8Match = rawHeader.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]).replace(/^\"|\"$/g, "");
    } catch {
      return utf8Match[1].replace(/^\"|\"$/g, "");
    }
  }

  const basicMatch = rawHeader.match(/filename=([^;]+)/i);
  if (basicMatch?.[1]) {
    return basicMatch[1].trim().replace(/^\"|\"$/g, "");
  }

  return "";
};

const uploadDatasetFile = async (file, datasetName, options = {}) => {
  const normalizedDatasetName = normalizeDatasetNameInput(datasetName);
  const onUploadProgress =
    typeof options.onUploadProgress === "function"
      ? options.onUploadProgress
      : null;
  const signal = options.signal;
  const requestedFormat = String(options.format || "")
    .trim()
    .toLowerCase();
  const normalizedFormat = supportedFileFormats.includes(requestedFormat)
    ? requestedFormat
    : "";
  const formData = new FormData();
  formData.append("file", file);

  const params = {};
  if (normalizedDatasetName) {
    formData.append("dataset_name", normalizedDatasetName);
    params.dataset_name = normalizedDatasetName;
  }
  if (normalizedFormat) {
    params.format = normalizedFormat;
  }

  return importDatasetApi(formData, {
    params,
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress) {
        onUploadProgress(progressEvent);
      }
    },
    signal,
  });
};

const fetchDatasets = async () => {
  isLoading.value = true;
  try {
    const response = await fetchDatasetsApi();
    datasets.value = response.data.data || [];
    const validDatasetNames = new Set(
      datasets.value.map((dataset) => String(dataset?.name ?? "").trim()).filter(Boolean)
    );
    for (const cachedName of datasetTagCacheByName.value.keys()) {
      if (!validDatasetNames.has(cachedName)) {
        datasetTagCacheByName.value.delete(cachedName);
      }
    }
    if (isDatasetSearchFocused.value && showDatasetSearchSuggestions.value) {
      refreshDatasetSearchSuggestions();
    }
  } catch (error) {
    console.error("Error fetching datasets:", error);
    datasets.value = [];
    datasetTagCacheByName.value.clear();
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
    refreshDatasetSearchSuggestions();
  }
);

useClickOutside(
  () => [templateMenuRef],
  () => {
    isTemplateMenuOpen.value = false;
  }
);

useClickOutside(
  () => [importMenuRef],
  () => {
    isImportMenuOpen.value = false;
  }
);

useClickOutside(
  () => [templateMenuRef, importMenuRef],
  (event) => {
    const target = event?.target;
    if (!(target instanceof Element)) {
      return;
    }
    if (!target.closest(".export-menu")) {
      activeExportMenuKey.value = "";
    }
  }
);

useClickOutside(
  () => [datasetSearchBoxRef],
  () => {
    isDatasetSearchFocused.value = false;
    closeDatasetSearchSuggestions();
  },
  {
    isActive: () => showDatasetSearchSuggestions.value,
  }
);

onMounted(() => {
  fetchDatasets();
});

onUnmounted(() => {
  currentOperationAbortController.value?.abort();
  endCancelableOperation();
  clearOperationStatusHideTimer();
});

const toggleTemplateMenu = () => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  isTemplateMenuOpen.value = !isTemplateMenuOpen.value;
  if (isTemplateMenuOpen.value) {
    isImportMenuOpen.value = false;
    activeExportMenuKey.value = "";
  }
};

const toggleImportMenu = () => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  isImportMenuOpen.value = !isImportMenuOpen.value;
  if (isImportMenuOpen.value) {
    isTemplateMenuOpen.value = false;
    activeExportMenuKey.value = "";
  }
};

const toggleExportMenu = (menuKey) => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  activeExportMenuKey.value =
    activeExportMenuKey.value === menuKey ? "" : menuKey;
  if (activeExportMenuKey.value) {
    isTemplateMenuOpen.value = false;
    isImportMenuOpen.value = false;
  }
};
function openModal() {
  isModalVisible.value = true;
}
function addnewDataset() {
  editingDataset.value = null;
  openModal();
}

function closeModal() {
  isModalVisible.value = false;
  // Reset form fields
  newDatasetName.value = "";
  newDatasetDescription.value = "";
}

async function updateDatasetMetadataByName(datasetName, payload) {
  const requestBody = {
    name: payload.name,
    description: payload.description,
  };

  await updateDatasetByNameApi(datasetName, requestBody);
}


async function handleDeleteDataset(dbName) {
  const confirmed = await confirmDialog(
    "Are you sure you want to delete this dataset?",
    {
      title: "Delete Dataset",
      variant: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
    }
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
    await alertDialog(getApiErrorMessage(error, "Dataset deletion failed. Please try again."), {
      title: "Delete Dataset",
      variant: "error",
    });
  }
}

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
  const saveOperationTitle = isEditMode
    ? "Saving dataset update"
    : "Saving new dataset";
  const pushSaveProgress = (stage, percent = null, tone = "") => {
    showOperationStatus({
      title: saveOperationTitle,
      stage,
      percent,
      indeterminate: percent === null,
      tone,
    });
  };

  try {
    const normalizedDatasetName = normalizeDatasetNameInput(newDatasetName.value);
    const normalizedDescription = String(newDatasetDescription.value || "").trim();

    if (!normalizedDatasetName) {
      dismissOperationStatus();
      await alertDialog("Dataset name is invalid.", {
        title: "Dataset",
        variant: "warning",
      });
      return;
    }

    newDatasetName.value = normalizedDatasetName;
    newDatasetDescription.value = normalizedDescription;
    pushSaveProgress("Validating dataset data...", 12);

    let successMessage = "Dataset created successfully!";

    if (isEditMode) {
      successMessage = "Dataset updated successfully!";
      const sourceName = String(editingDataset.value.name || "").trim();
      const isRename = sourceName !== normalizedDatasetName;

      pushSaveProgress("Updating dataset metadata...", isRename ? 34 : 48);
      await updateDatasetMetadataByName(sourceName, {
        name: normalizedDatasetName,
        description: normalizedDescription,
      });
    } else {
      pushSaveProgress("Creating dataset...", 48);
      await createDatasetApi({
        name: normalizedDatasetName,
        description: normalizedDescription,
      });
    }

    pushSaveProgress("Refreshing dataset list...", 96);
    await fetchDatasets();
    pushSaveProgress("Save completed.", 100, "success");
    closeModal();
    dismissOperationStatus();
    await alertDialog(successMessage, {
      title: "Dataset",
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to save dataset:", error);
    dismissOperationStatus();
    await alertDialog(getApiErrorMessage(error, "Failed to save dataset. Please try again."), {
      title: "Dataset",
      variant: "error",
    });
  } finally {
    isSubmitting.value = false;
  }
}
function goPageDetail(name, queryText = "") {
  router.push({
    name: "dataList",
    params: { name },
    query: getSearchQueryParams(queryText),
  });
}
async function handleDuplicateDataset(dbName) {
  const confirmed = await confirmDialog(
    "Are you sure you want to duplicate this dataset?",
    {
      title: "Duplicate Dataset",
      variant: "warning",
      confirmText: "Duplicate",
      cancelText: "Cancel",
    }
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
    await alertDialog(getApiErrorMessage(error, "Dataset duplication failed."), {
      title: "Duplicate Dataset",
      variant: "error",
    });
  }
}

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
  const exportFormatLabel = normalizedFormat === "xlsx" ? "Excel" : normalizedFormat.toUpperCase();

  const confirmed = await confirmDialog(
    `Export "${dbName}" as ${exportFormatLabel}?`,
    {
      title: "Export Dataset",
      variant: "warning",
      confirmText: "Export",
      cancelText: "Cancel",
    }
  );
  if (!confirmed) {
    return;
  }

  isExporting.value = true;
  const operationController = beginCancelableOperation();
  const exportExtension = normalizedFormat;
  const exportTitle = `Exporting ${sanitizeDownloadFileStem(dbName)}.${exportExtension}`;
  const fallbackFileName = `${sanitizeDownloadFileStem(dbName)}.${exportExtension}`;
  showOperationStatus({
    title: exportTitle,
    stage: "Requesting export from server...",
    indeterminate: true,
  });

  try {
    const res = await exportDatasetByNameApi(dbName, normalizedFormat, {
      responseType: "blob",
      signal: operationController.signal,
      onDownloadProgress: (progressEvent) => {
        const total = Number(progressEvent?.total ?? 0);
        const loaded = Number(progressEvent?.loaded ?? 0);
        if (total > 0) {
          const percent = Math.min(90, Math.max(8, (loaded / total) * 90));
          showOperationStatus({
            title: exportTitle,
            stage: "Downloading export data...",
            percent,
            indeterminate: false,
          });
          return;
        }

        showOperationStatus({
          title: exportTitle,
          stage: "Downloading export data...",
          indeterminate: true,
        });
      },
    });

    throwIfOperationCanceled(operationController.signal);
    showOperationStatus({
      title: exportTitle,
      stage: "Preparing file download...",
      percent: 95,
      indeterminate: false,
    });
    const fileName =
      extractFileNameFromContentDisposition(res?.headers?.["content-disposition"]) ||
      fallbackFileName;
    const mimeType = String(res?.headers?.["content-type"] || "").trim() || (
      normalizedFormat === "xlsx"
        ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        : normalizedFormat === "csv"
          ? "text/csv;charset=utf-8"
          : "application/json"
    );
    triggerBrowserDownload(fileName, res.data, mimeType);
    showOperationStatus({
      title: exportTitle,
      stage: "Export completed.",
      percent: 100,
      indeterminate: false,
      tone: "success",
    });
    hideOperationStatusSoon();
  } catch (error) {
    if (isRequestCanceledError(error)) {
      showOperationStatus({
        title: exportTitle,
        stage: "Export canceled.",
        indeterminate: true,
        tone: "warning",
      });
      hideOperationStatusSoon(700);
      return;
    }

    console.error("Dataset export failed:", error);
    showOperationStatus({
      title: exportTitle,
      stage: "Export failed.",
      indeterminate: true,
      tone: "error",
    });
    hideOperationStatusSoon(1400);
    await alertDialog(getApiErrorMessage(error, "Dataset export failed. Please try again."), {
      title: "Export Dataset",
      variant: "error",
    });
  } finally {
    isExporting.value = false;
    endCancelableOperation();
  }
}

async function chooseExportFormat(dbName, format) {
  activeExportMenuKey.value = "";
  await handleExportDataset(dbName, format);
}

async function downloadTemplateFile(format = "json") {
  if (isImporting.value || isExporting.value) {
    return;
  }
  const selectedFormat = supportedFileFormats.includes(format) ? format : "json";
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
      extractFileNameFromContentDisposition(response?.headers?.["content-disposition"]) ||
      fallbackFileName;

    const mimeType = String(response?.headers?.["content-type"] || "").trim() || (
      selectedFormat === "xlsx"
        ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        : selectedFormat === "csv"
          ? "text/csv;charset=utf-8"
          : "application/json"
    );

    triggerBrowserDownload(fileName, response.data, mimeType);
  } catch (error) {
    console.error("Template download failed:", error);
    await alertDialog(getApiErrorMessage(error, "Template download failed. Please try again."), {
      title: "Download Template",
      variant: "error",
    });
  }
}

const getImportAcceptByFormat = (format) => {
  if (format === "json") {
    return ".json,application/json";
  }
  if (format === "csv") {
    return ".csv,text/csv";
  }
  return ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
};

function triggerImportDataset(format = "json") {
  if (isImporting.value || isExporting.value) {
    return;
  }
  const selectedFormat = supportedFileFormats.includes(format) ? format : "json";
  selectedImportFormat.value = selectedFormat;
  isImportMenuOpen.value = false;

  const input = datasetFileInputRef.value;
  if (!input) {
    return;
  }
  input.setAttribute("accept", getImportAcceptByFormat(selectedFormat));
  input.click();
}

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
    getFileNameWithoutExtension(file.name)
  );
  const extension = getFileExtension(file.name);
  const fallbackFormat = supportedFileFormats.includes(selectedImportFormat.value)
    ? selectedImportFormat.value
    : "";
  const normalizedFormat = supportedFileFormats.includes(extension)
    ? extension
    : fallbackFormat;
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
  const importTitle = `Importing ${file.name || "dataset file"}`;
  const updateUploadProgress = (progressEvent) => {
    const total = Number(progressEvent?.total ?? 0);
    const loaded = Number(progressEvent?.loaded ?? 0);
    if (total > 0) {
      const percent = Math.min(96, Math.max(10, 10 + (loaded / total) * 86));
      showOperationStatus({
        title: importTitle,
        stage: "Uploading file to server...",
        percent,
        indeterminate: false,
      });
      return;
    }

    showOperationStatus({
      title: importTitle,
      stage: "Uploading file to server...",
      indeterminate: true,
    });
  };

  isImporting.value = true;
  const operationController = beginCancelableOperation();
  showOperationStatus({
    title: importTitle,
    stage: "Uploading file to server...",
    percent: 8,
    indeterminate: true,
  });

  try {
    await uploadDatasetFile(file, defaultImportName, {
      format: normalizedFormat,
      onUploadProgress: updateUploadProgress,
      signal: operationController.signal,
    });

    showOperationStatus({
      title: importTitle,
      stage: "Import completed.",
      percent: 100,
      indeterminate: false,
      tone: "success",
    });
    await fetchDatasets();
    dismissOperationStatus();
    await alertDialog("Dataset imported successfully!", {
      title: "Import Dataset",
      variant: "success",
    });
  } catch (error) {
    if (isRequestCanceledError(error)) {
      showOperationStatus({
        title: importTitle,
        stage: "Import canceled.",
        indeterminate: true,
        tone: "warning",
      });
      hideOperationStatusSoon(700);
      return;
    }

    console.error("Dataset import failed:", error);
    showOperationStatus({
      title: importTitle,
      stage: "Import failed.",
      indeterminate: true,
      tone: "error",
    });
    dismissOperationStatus();
    const fallbackMessage = !error?.response
      ? `Cannot connect to backend (${API_BASE_URL}). Please check backend server and CORS configuration.`
      : "Dataset import failed. Please check the file structure and try again.";
    await alertDialog(getApiErrorMessage(error, fallbackMessage), {
      title: "Import Dataset",
      variant: "error",
    });
  } finally {
    isImporting.value = false;
    endCancelableOperation();
    if (input) {
      input.value = "";
    }
  }
}
</script>

<style scoped src="../styles/Dataset.css"></style>
