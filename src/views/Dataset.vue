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
            <div class="page-header dataset-page-header">
              <h1>Dataset</h1>
              <div class="header-search">
                <label class="header-search-field" aria-label="Search datasets">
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
                    v-model.trim="datasetSearchQuery"
                    type="search"
                    class="header-search-input"
                    placeholder="Search datasets"
                  />
                </label>
              </div>
              <div class="btn-container">
                <div ref="templateMenuRef" class="file-menu-wrapper" @click.stop>
                  <button
                    class="model-action-button action menu-toggle"
                    :disabled="isImporting || isExporting"
                    @click.stop="toggleTemplateMenu"
                  >
                    Template <span class="icon-svg" v-html="exportSVG"></span>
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
                    {{ isImporting ? "Importing..." : "Import" }} <span class="icon-svg" v-html="importSVG"></span>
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
                  accept=".json,.csv,.xlsx,.xls,.xml"
                  style="display: none"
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
                  No datasets match your search.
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
                        <span class="icon-svg" v-html="pencilIconSVG"></span>
                      </button>
                      <!-- delete -->
                      <button
                        class="model-action-button delete icon-only-button"
                        aria-label="Delete dataset"
                        data-tooltip="Delete"
                        @click.stop="handleDeleteDataset(data.name)"
                      >
                        <span class="icon-svg" v-html="trashIconSVG"></span>
                      </button>
                      <button
                        class="model-action-button action icon-only-button"
                        aria-label="Duplicate dataset"
                        data-tooltip="Duplicate"
                        @click.stop="handleDuplicateDataset(data.name)"
                      >
                        <span class="icon-svg" v-html="duplicatSVG"></span>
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
                          <span class="icon-svg" v-html="exportSVG"></span>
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
                    <label for="datasetName">Dataset Name <span style="color: red">*</span></label>
                    <input id="datasetName" v-model="newDatasetName" type="text" required placeholder="Enter dataset name" />
                  </div>
                  <div class="form-group">
                    <label for="datasetDescription">Description <span style="color: red">*</span></label>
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
    </div>
  </section>
</template>

<script setup>
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import { computed, onMounted, onUnmounted, ref } from "vue";
import AppSidebar from "../components/AppSidebar.vue";
import { useAppDialog } from "../composables/useAppDialog";
import { API_BASE_URL } from "../config/api";
const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const duplicatSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M6 11C6 8.17157 6 6.75736 6.87868 5.87868C7.75736 5 9.17157 5 12 5H15C17.8284 5 19.2426 5 20.1213 5.87868C21 6.75736 21 8.17157 21 11V16C21 18.8284 21 20.2426 20.1213 21.1213C19.2426 22 17.8284 22 15 22H12C9.17157 22 7.75736 22 6.87868 21.1213C6 20.2426 6 18.8284 6 16V11Z" stroke="#1C274C" stroke-width="1.5"></path> <path d="M6 19C4.34315 19 3 17.6569 3 16V10C3 6.22876 3 4.34315 4.17157 3.17157C5.34315 2 7.22876 2 11 2H15C16.6569 2 18 3.34315 18 5" stroke="#1C274C" stroke-width="1.5"></path> </g></svg>`
const exportSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M17 17H17.01M17.4 14H18C18.9319 14 19.3978 14 19.7654 14.1522C20.2554 14.3552 20.6448 14.7446 20.8478 15.2346C21 15.6022 21 16.0681 21 17C21 17.9319 21 18.3978 20.8478 18.7654C20.6448 19.2554 20.2554 19.6448 19.7654 19.8478C19.3978 20 18.9319 20 18 20H6C5.06812 20 4.60218 20 4.23463 19.8478C3.74458 19.6448 3.35523 19.2554 3.15224 18.7654C3 18.3978 3 17.9319 3 17C3 16.0681 3 15.6022 3.15224 15.2346C3.35523 14.7446 3.74458 14.3552 4.23463 14.1522C4.60218 14 5.06812 14 6 14H6.6M12 15V4M12 15L9 12M12 15L15 12" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`
const importSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M22 2L13.8 10.2" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M13 6.17004V11H17.83" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M11 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H15C20 22 22 20 22 15V13" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`

const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();
const shouldUseNgrokBypassHeader = /ngrok/i.test(API_BASE_URL);
const ngrokBypassHeaders = shouldUseNgrokBypassHeader
  ? { "ngrok-skip-browser-warning": "true" }
  : {};

const isModalVisible = ref(false);
const newDatasetName = ref("");
const newDatasetDescription = ref("");
const editingDataset = ref(null);
const datasets = ref([]);
const isSubmitting = ref(false);
const isLoading = ref(true);
const datasetSearchQuery = ref("");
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
  if (typeof axios.isCancel === "function" && axios.isCancel(error)) {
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

const sanitizeDatasetName = (name) => {
  const normalized = String(name || "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");

  return normalized || "imported_dataset";
};

const ensureUniqueDatasetName = (preferredName) => {
  const baseName = sanitizeDatasetName(preferredName || "imported_dataset");
  const existingNames = new Set(
    datasets.value
      .map((dataset) => sanitizeDatasetName(dataset?.name))
      .filter(Boolean)
  );

  if (!existingNames.has(baseName)) {
    return baseName;
  }

  let suffix = 1;
  let candidate = `${baseName}_${suffix}`;
  while (existingNames.has(candidate)) {
    suffix += 1;
    candidate = `${baseName}_${suffix}`;
  }
  return candidate;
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
  const safeDatasetName = sanitizeDatasetName(datasetName);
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
  // Send multiple aliases so backend parsers with different field names still receive the dataset name.
  formData.append("dataset_name", safeDatasetName);
  formData.append("datasetName", safeDatasetName);
  formData.append("name", safeDatasetName);

  const params = {
    dataset_name: safeDatasetName,
    datasetName: safeDatasetName,
    name: safeDatasetName,
  };
  if (normalizedFormat) {
    params.format = normalizedFormat;
  }

  return axios.post(
    `${API_BASE_URL}/datasets/import`,
    formData,
    {
      params,
      headers: {
        ...ngrokBypassHeaders,
      },
      withCredentials: true,
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress) {
          onUploadProgress(progressEvent);
        }
      },
      signal,
    }
  );
};

const fetchDatasets = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(`${API_BASE_URL}/datasets`, {
      headers: {
        ...ngrokBypassHeaders,
      },
      withCredentials: true,
    });
    datasets.value = response.data.data || [];
  } catch (error) {
    console.error("Error fetching datasets:", error);
    datasets.value = [];
  } finally {
    isLoading.value = false;
  }
};

const handleDocumentClick = (event) => {
  const target = event.target;
  if (!(target instanceof Node)) {
    return;
  }

  if (templateMenuRef.value && !templateMenuRef.value.contains(target)) {
    isTemplateMenuOpen.value = false;
  }

  if (importMenuRef.value && !importMenuRef.value.contains(target)) {
    isImportMenuOpen.value = false;
  }

  if (target instanceof Element && !target.closest(".export-menu")) {
    activeExportMenuKey.value = "";
  }
};

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
  fetchDatasets();
});

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClick);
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

const DATASET_API_BASE = `${API_BASE_URL}/datasets`;

const datasetEndpoint = (datasetName, suffix = "") =>
  `${DATASET_API_BASE}/${encodeURIComponent(String(datasetName || "").trim())}${suffix}`;

const datasetRequestConfig = (extraConfig = {}) => {
  const { headers: extraHeaders = {}, ...rest } = extraConfig;
  return {
    headers: {
      ...ngrokBypassHeaders,
      ...extraHeaders,
    },
    withCredentials: true,
    ...rest,
  };
};

const extractDatasetErrorMessage = (error) => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const flattened = detail
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }
        if (item && typeof item === "object") {
          return item.msg || item.message || JSON.stringify(item);
        }
        return "";
      })
      .filter(Boolean)
      .join("; ")
      .trim();
    if (flattened) {
      return flattened;
    }
  }
  const message = String(
    error?.response?.data?.message ??
      error?.response?.data?.error ??
      error?.message ??
      ""
  ).trim();
  return message;
};

async function updateDatasetMetadataByName(datasetName, payload) {
  const endpoint = datasetEndpoint(datasetName);
  const requestBody = {
    name: payload.name,
    dataset_name: payload.name,
    datasetName: payload.name,
    description: payload.description,
  };

  try {
    await axios.put(endpoint, requestBody, datasetRequestConfig());
    return;
  } catch (error) {
    const status = Number(error?.response?.status ?? 0);
    if (status !== 405) {
      throw error;
    }
  }

  await axios.patch(endpoint, requestBody, datasetRequestConfig());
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
    await axios.delete(datasetEndpoint(dbName), datasetRequestConfig());
    await alertDialog("Dataset deleted successfully!", {
      title: "Delete Dataset",
      variant: "success",
    });
    await fetchDatasets();
  } catch (error) {
    console.error("Dataset deletion failed:", error);
    await alertDialog("Dataset deletion failed. Please try again.", {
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
    const safeDatasetName = sanitizeDatasetName(newDatasetName.value);
    const normalizedDescription = String(newDatasetDescription.value || "").trim();

    if (!safeDatasetName) {
      dismissOperationStatus();
      await alertDialog("Dataset name is invalid.", {
        title: "Dataset",
        variant: "warning",
      });
      return;
    }

    newDatasetName.value = safeDatasetName;
    newDatasetDescription.value = normalizedDescription;
    pushSaveProgress("Validating dataset data...", 12);

    let successMessage = "Dataset created successfully!";

    if (isEditMode) {
      successMessage = "Dataset updated successfully!";
      const sourceName = String(editingDataset.value.name || "").trim();
      const sourceNameKey = sanitizeDatasetName(sourceName);
      const isRename = sourceName !== safeDatasetName;
      const hasNameConflict = datasets.value.some((dataset) => {
        const existingName = sanitizeDatasetName(dataset?.name);
        return existingName === safeDatasetName && existingName !== sourceNameKey;
      });

      if (hasNameConflict) {
        dismissOperationStatus();
        await alertDialog(`Dataset name "${safeDatasetName}" already exists.`, {
          title: "Dataset",
          variant: "warning",
        });
        return;
      }

      pushSaveProgress("Updating dataset metadata...", isRename ? 34 : 48);
      await updateDatasetMetadataByName(sourceName, {
        name: safeDatasetName,
        description: normalizedDescription,
      });
    } else {
      pushSaveProgress("Creating dataset...", 48);
      await axios.post(
        `${API_BASE_URL}/datasets`,
        {
          name: safeDatasetName,
          description: normalizedDescription,
        },
        datasetRequestConfig()
      );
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
    const detailMessage = extractDatasetErrorMessage(error);
    dismissOperationStatus();
    await alertDialog(
      detailMessage
        ? `Failed to save dataset: ${detailMessage}`
        : "Failed to save dataset. Please try again.",
      {
        title: "Dataset",
        variant: "error",
      }
    );
  } finally {
    isSubmitting.value = false;
  }
}
function goPageDetail(name) {
  router.push("/data-list/" + name);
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
    const res = await axios.post(
      datasetEndpoint(dbName, "/duplicate"),
      {},
      datasetRequestConfig()
    );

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
    await alertDialog("Dataset duplication failed.", {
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
  const exportTitle = `Exporting ${sanitizeDatasetName(dbName)}.${exportExtension}`;
  const fallbackFileName = `${sanitizeDatasetName(dbName)}.${exportExtension}`;
  showOperationStatus({
    title: exportTitle,
    stage: "Requesting export from server...",
    indeterminate: true,
  });

  try {
    const res = await axios.get(
      datasetEndpoint(dbName, "/export"),
      datasetRequestConfig({
        params: {
          format: normalizedFormat,
        },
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
      })
    );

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
    await alertDialog("Dataset export failed. Please try again.", {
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
    const response = await axios.get(
      `${API_BASE_URL}/datasets/template`,
      datasetRequestConfig({
        params: {
          format: selectedFormat,
          _ts: Date.now(), // avoid browser/ngrok cache for updated template files
        },
        responseType: "blob",
      })
    );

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
    await alertDialog("Template download failed. Please try again.", {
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

  const fileNameWithoutExt = sanitizeDatasetName(
    getFileNameWithoutExtension(file.name) || "imported_dataset"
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

  const defaultImportName = ensureUniqueDatasetName(fileNameWithoutExt);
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
    const detail =
      error?.response?.data?.detail ??
      error?.response?.data?.message ??
      error?.message ??
      "";
    const detailTextRaw =
      typeof detail === "string"
        ? detail
        : detail
          ? JSON.stringify(detail)
          : "";
    const detailText =
      !error?.response && String(detailTextRaw || "").toLowerCase().includes("network error")
        ? `Cannot connect to backend (${API_BASE_URL}). Please check backend server and CORS configuration.`
        : detailTextRaw;
    await alertDialog(
      detailText
        ? `Dataset import failed: ${detailText}`
        : "Dataset import failed. Please check the file structure and try again.",
      {
        title: "Import Dataset",
        variant: "error",
      }
    );
  } finally {
    isImporting.value = false;
    endCancelableOperation();
    if (input) {
      input.value = "";
    }
  }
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
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0;
  box-sizing: border-box;
  overflow: hidden;
}

.content-wrapper {
  background: transparent;
  box-shadow: none;
  border-radius: 0;
  padding: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.dataset-page-header {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(220px, clamp(260px, 30vw, 560px)) minmax(0, 1fr);
  align-items: center;
  gap: clamp(10px, 1.2vw, 16px);
  margin-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 14px;
}

.dataset-page-header h1 {
  margin: 0;
  color: #166534;
  font-size: clamp(1.45rem, 0.65vw + 1.2rem, 2rem);
  font-weight: 700;
  line-height: 1.15;
  flex-shrink: 0;
}

.transfer-progress-overlay {
  position: fixed;
  inset: 0;
  z-index: 1300;
  padding: 18px;
  background: rgba(15, 23, 42, 0.36);
  display: grid;
  place-items: center;
  animation: transfer-overlay-in 0.16s ease-out;
}

.transfer-progress {
  width: min(560px, calc(100vw - 36px));
  z-index: 1300;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #ffffff;
  padding: 16px 18px 14px;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.22);
  animation: transfer-popup-in 0.22s ease-out forwards;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.transfer-progress-top {
  display: flex;
  align-items: center;
  gap: 12px;
}

.transfer-progress-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #eff6ff;
  color: #2563eb;
}

.transfer-progress-icon i {
  font-size: 1.2rem;
}

.transfer-progress-copy {
  min-width: 0;
  flex: 1;
  min-height: 40px;
  display: flex;
  align-items: center;
}

.transfer-progress-title {
  margin: 0;
  color: #111827;
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.4;
  word-break: break-word;
}

.transfer-close-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #ffffff;
  color: #4b5563;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
}

.transfer-close-btn:hover,
.transfer-close-btn:focus-visible {
  border-color: #9ca3af;
  background: #f9fafb;
  color: #111827;
  outline: none;
}

.transfer-close-btn i {
  font-size: 1rem;
}

.transfer-progress-head {
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.transfer-progress-value {
  color: #334155;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  white-space: nowrap;
}

.transfer-progress-stage {
  margin: 0;
  color: #475569;
  font-size: 0.9rem;
  line-height: 1.45;
}

.transfer-progress-track {
  position: relative;
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
  margin-top: 10px;
}

.transfer-progress-fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #22c55e 0%, #16a34a 100%);
  transition: width 0.22s ease;
}

.transfer-progress-fill.indeterminate {
  width: 36%;
  animation: transfer-indeterminate 1.15s ease-in-out infinite;
}

.transfer-progress-foot {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.transfer-progress-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

.transfer-cancel-btn {
  min-height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid #fecaca;
  background: #fff1f2;
  color: #b91c1c;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.transfer-cancel-btn:hover,
.transfer-cancel-btn:focus-visible {
  background: #ffe4e6;
  border-color: #fda4af;
  color: #9f1239;
  outline: none;
}

.transfer-close-action-btn {
  min-height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.transfer-close-action-btn:hover,
.transfer-close-action-btn:focus-visible {
  background: #f8fafc;
  border-color: #94a3b8;
  color: #0f172a;
  outline: none;
}

.transfer-progress.tone-info .transfer-progress-icon {
  background: #ecfeff;
  color: #0369a1;
  border-color: #bae6fd;
}

.transfer-progress.tone-success .transfer-progress-icon {
  background: #ecfdf3;
  color: #166534;
  border-color: #bbf7d0;
}

.transfer-progress.tone-warning .transfer-progress-icon {
  background: #fff7ed;
  color: #b45309;
  border-color: #fed7aa;
}

.transfer-progress.tone-warning .transfer-progress-fill {
  background: linear-gradient(90deg, #f59e0b 0%, #d97706 100%);
}

.transfer-progress.tone-error .transfer-progress-icon {
  background: #fef2f2;
  color: #b91c1c;
  border-color: #fecaca;
}

.transfer-progress.tone-error .transfer-progress-fill {
  background: linear-gradient(90deg, #f87171 0%, #ef4444 100%);
}

@keyframes transfer-indeterminate {
  0% {
    left: -36%;
  }
  100% {
    left: 100%;
  }
}

@keyframes transfer-overlay-in {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

@keyframes transfer-popup-in {
  0% {
    opacity: 0;
    transform: translateY(12px) scale(0.975);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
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

.btn-container {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  justify-self: end;
}

.file-menu-wrapper {
  position: relative;
  display: inline-flex;
}

.menu-toggle {
  min-height: 42px;
}

.icon-only-button {
  width: 38px;
  min-width: 38px;
  min-height: 38px;
  padding: 0;
  justify-content: center !important;
  position: relative;
}

.icon-only-button[data-tooltip]:not(.tooltip-hidden):hover::after,
.icon-only-button[data-tooltip]:not(.tooltip-hidden):focus-visible::after {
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

.file-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 120px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #ffffff;
  padding: 6px;
  box-shadow: 0 10px 22px rgba(15, 23, 42, 0.12);
  z-index: 160;
}

.import-menu-wrapper .file-menu {
  width: 100%;
  min-width: 100%;
}

.file-menu-item {
  width: 100%;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #1f2937;
  text-align: left;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
  padding: 9px 10px;
  cursor: pointer;
}

.file-menu-item:hover,
.file-menu-item:focus-visible {
  background: #f3f4f6;
  outline: none;
}

.file-menu-item:disabled,
.dataset-page-header .model-action-button.action:disabled,
.export-trigger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  pointer-events: none;
}

.export-menu .file-menu {
  position: static;
  left: auto;
  right: auto;
  top: auto;
  bottom: auto;
  margin-top: 8px;
}

.export-menu {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
}

.model-action-button.action.export-trigger:hover,
.model-action-button.action.export-trigger:focus-visible,
.model-action-button.action.export-trigger.tooltip-hidden {
  background-color: #fff7ed;
  border-color: #fdba74;
  color: #c2410c;
}

.add-dataset-button {
  border: none;
}

.add-dataset-button:hover {
  background-color: #15803d;
}

.dataset-page-header .model-action-button.action,
.dataset-page-header .add-dataset-button {
  min-height: 42px;
  padding: 0 1.25rem;
  border-radius: 0.375rem;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
}

.dataset-grid-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.dataset-card {
  position: relative;
  z-index: 1;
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
  text-decoration: none;
  color: inherit;
}

.dataset-card.menu-open {
  z-index: 40;
}

.dataset-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.07),
    0 4px 6px -2px rgba(0, 0, 0, 0.04);
  /* transform: scale(1.03); */
}

.dataset-card h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #166534;
  margin-top: 0;
  margin-bottom: 0.5rem;
}

.dataset-card p {
  font-size: 0.875rem;
  color: #4b5563;
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.dataset-card p strong {
  color: #374151;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: #ffffff;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1),
    0 8px 10px -6px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 500px;
}

.modal-content h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #111827;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  box-sizing: border-box;
  /* Important for padding and width */
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.cancel-btn,
.submit-btn {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
}

.cancel-btn {
  background-color: #e5e7eb;
  color: #374151;
}

.cancel-btn:hover {
  background-color: #d1d5db;
}

.card-actions {
  margin-top: auto;
  /* Pushes the buttons to the bottom of the card */
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  gap: 0.5rem;
}

.green-700:disabled {
  background-color: #38a05ece !important;
  box-shadow: none;
  cursor: not-allowed;
}

.model-action-button {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center;
  gap: 0.45rem;
}

.model-action-button .icon-svg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  vertical-align: middle;
}

.dataset-page-header .model-action-button.action {
  justify-content: center;
}

.action-pannel {
  display: grid;
  padding-top: 10px;
  gap: 8px;
}

@media (max-width: 1280px) and (min-width: 981px) {
  .dataset-page-header {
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

  .dataset-page-header {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-start;
  }

  .header-search {
    order: 2;
    width: 100%;
  }

  .btn-container {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .file-menu-wrapper {
    max-width: 100%;
  }

  .file-menu {
    max-width: min(240px, calc(100vw - 44px));
  }

  .transfer-progress {
    width: min(520px, calc(100vw - 28px));
    padding: 14px;
    border-radius: 14px;
  }

  .transfer-progress-foot {
    flex-direction: column;
    align-items: flex-start;
  }

  .transfer-progress-actions {
    width: 100%;
    justify-content: flex-end;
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
