<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">Fintech Center of the Secretariat General of FSA</p>
      </div>
    </header>

    <div class="fsa-layout">
      <aside class="left-nav" aria-label="Primary Navigation">
        <div class="sidebar-top">
          <nav class="nav-list">
            <button
              v-for="item in navItems"
              :key="item.id"
              type="button"
              class="nav-item"
              :class="{ active: activeNavItem === item.id }"
              @click="goTo(item.id)"
            >
              <span class="nav-icon" v-html="item.icon" />
              <span class="nav-label">{{ item.label }}</span>
            </button>
          </nav>
        </div>

        <button type="button" class="login-btn">Log In</button>
      </aside>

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

const navItems = [
  {
    id: "chat",
    label: "Chat",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
  {
    id: "data",
    label: "Data",
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M56 16V48C56 52.42 45.25 56 32 56C18.75 56 8 52.42 8 48V16" stroke="currentColor" stroke-width="3.6"></path><path d="M56 16C56 20.42 45.25 24 32 24C18.75 24 8 20.42 8 16C8 11.58 18.75 8 32 8C45.25 8 56 11.58 56 16Z" stroke="currentColor" stroke-width="3.6"></path><path d="M56 32C56 36.42 45.25 40 32 40C18.75 40 8 36.42 8 32" stroke="currentColor" stroke-width="3.6"></path></svg>`,
  },
  {
    id: "training",
    label: "Training",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 22V11M19 7V2M12 22V17M12 13V2M5 22V11M5 7V2M3 11H7M17 11H21M10 13H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
];

const activeNavItem = computed(() => {
  const segment = route.path.split("/")[1];
  return segment === "" ? "data" : segment;
});

const goTo = (itemId) => {
  if (itemId === "data") {
    router.push("/");
    return;
  }
  router.push(`/${itemId}`);
};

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

const TEMPLATE_FILE_NAME = "dataset_template";
const DATASET_EXPORT_HEADERS = [
  "tag",
  "pattern",
  "static_response",
  "dynamic_response",
  "context_set",
  "context_filter",
];

const createDatasetTemplate = (datasetName = "sample_dataset") => ({
  name: datasetName,
  description: "Sample dataset template",
  intents: [
    {
      tag: "greeting_static",
      patterns: ["hello", "hi"],
      responses: ["Hello! How can I help you?", "Hi there!"],
      context_set: "",
      context_filter: "",
    },
    {
      tag: "organization_dynamic",
      patterns: ["tell me about your organization", "what is fsa"],
      responses: [
        {
          key: ["FSA", "Financial Services Authority"],
          values: ["Welcome to FSA. How can I help you today?"],
        },
        {
          key: ["GS-FSA", "General Secretariat of FSA"],
          values: ["Welcome to the General Secretariat of FSA."],
        },
      ],
      context_set: "",
      context_filter: "",
    },
  ],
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

const resolveDatasetPayloadSource = (rawPayload) => {
  if (Array.isArray(rawPayload)) {
    return {
      intents: rawPayload,
    };
  }

  if (!rawPayload || typeof rawPayload !== "object") {
    return {};
  }

  const sourceCandidates = [
    rawPayload,
    rawPayload.data,
    rawPayload.dataset,
    rawPayload.payload,
    rawPayload.result,
  ];

  for (const source of sourceCandidates) {
    if (source && typeof source === "object" && Array.isArray(source.intents)) {
      return source;
    }
  }

  if (Array.isArray(rawPayload.data)) {
    return {
      ...rawPayload,
      intents: rawPayload.data,
    };
  }

  return rawPayload;
};

const getDatasetNameCandidate = (source) =>
  String(
    source?.name ?? source?.dataset_name ?? source?.datasetName ?? ""
  ).trim();

const readDatasetNameFromPayload = (rawPayload) => {
  const sourceCandidates = [
    rawPayload,
    rawPayload?.data,
    rawPayload?.dataset,
    rawPayload?.payload,
    rawPayload?.result,
    rawPayload?.meta,
    rawPayload?.metadata,
  ];

  for (const source of sourceCandidates) {
    const candidate = getDatasetNameCandidate(source);
    if (candidate) {
      return candidate;
    }
  }

  return getDatasetNameCandidate(resolveDatasetPayloadSource(rawPayload));
};

const normalizeHeaderKey = (value) =>
  String(value || "")
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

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

const escapeCsvValue = (value) => {
  const raw = String(value ?? "");
  if (raw.includes('"')) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  if (raw.includes(",") || raw.includes("\n") || raw.includes("\r")) {
    return `"${raw}"`;
  }
  return raw;
};

const parseCsvRecords = (csvText, delimiter = ",") => {
  const rows = [];
  let currentCell = "";
  let currentRow = [];
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === delimiter) {
      currentRow.push(currentCell);
      currentCell = "";
      continue;
    }

    if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && nextChar === "\n") {
        i += 1;
      }
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      continue;
    }

    currentCell += char;
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows;
};

const parseCsvRows = (csvText) => {
  const firstLine = String(csvText || "").split(/\r?\n/, 1)[0] || "";
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ";" : ",";

  const records = parseCsvRecords(String(csvText || ""), delimiter).filter(
    (record) => record.some((cell) => String(cell || "").trim() !== "")
  );
  if (records.length === 0) {
    return [];
  }

  const headers = records[0].map((header) => normalizeHeaderKey(header));

  return records.slice(1).map((cells) => {
    const row = {};
    headers.forEach((header, index) => {
      row[header] = String(cells[index] ?? "").trim();
    });
    return row;
  });
};

const parseHtmlTableRows = (htmlText) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(htmlText || ""), "text/html");
  const tableRows = Array.from(doc.querySelectorAll("table tr"));
  if (tableRows.length === 0) {
    return [];
  }

  const headerCells = Array.from(
    tableRows[0].querySelectorAll("th, td")
  ).map((cell) => normalizeHeaderKey(cell.textContent || ""));

  if (headerCells.length === 0) {
    return [];
  }

  const rows = [];
  for (const tableRow of tableRows.slice(1)) {
    const cells = Array.from(tableRow.querySelectorAll("td"));
    if (cells.length === 0) {
      continue;
    }
    const row = {};
    headerCells.forEach((header, index) => {
      row[header] = String(cells[index]?.textContent || "").trim();
    });
    rows.push(row);
  }
  return rows;
};

const parseExcelXmlRows = (xmlText) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(xmlText || ""), "application/xml");
  if (doc.querySelector("parsererror")) {
    return [];
  }

  const rowNodes = Array.from(doc.getElementsByTagNameNS("*", "Row"));
  if (rowNodes.length === 0) {
    return [];
  }

  const readCells = (rowNode) =>
    Array.from(rowNode.children)
      .filter((node) => node.localName === "Cell")
      .map((cellNode) => {
        const dataNode = cellNode.getElementsByTagNameNS("*", "Data")[0];
        return String(dataNode?.textContent || "").trim();
      });

  const headers = readCells(rowNodes[0]).map((header) => normalizeHeaderKey(header));
  if (headers.length === 0) {
    return [];
  }

  const rows = [];
  for (const rowNode of rowNodes.slice(1)) {
    const cells = readCells(rowNode);
    if (cells.length === 0) {
      continue;
    }

    const row = {};
    headers.forEach((header, index) => {
      row[header] = String(cells[index] ?? "").trim();
    });

    if (Object.values(row).some((value) => String(value || "").trim() !== "")) {
      rows.push(row);
    }
  }

  return rows;
};

const readUint16LE = (source, offset) =>
  source[offset] | (source[offset + 1] << 8);

const readUint32LE = (source, offset) =>
  (source[offset] |
    (source[offset + 1] << 8) |
    (source[offset + 2] << 16) |
    (source[offset + 3] << 24)) >>>
  0;

const decodeUtf8Bytes = (bytes) => new TextDecoder("utf-8").decode(bytes);

const inflateRawBytes = async (compressedBytes) => {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Browser does not support compressed XLSX import.");
  }

  const stream = new Blob([compressedBytes]).stream().pipeThrough(
    new DecompressionStream("deflate-raw")
  );
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
};

const readZipEntries = async (arrayBuffer) => {
  const bytes = new Uint8Array(arrayBuffer);
  const entries = new Map();
  let offset = 0;

  while (offset + 30 <= bytes.length) {
    const signature = readUint32LE(bytes, offset);
    if (signature === 0x02014b50 || signature === 0x06054b50) {
      break;
    }
    if (signature !== 0x04034b50) {
      break;
    }

    const flags = readUint16LE(bytes, offset + 6);
    const compressionMethod = readUint16LE(bytes, offset + 8);
    const compressedSize = readUint32LE(bytes, offset + 18);
    const uncompressedSize = readUint32LE(bytes, offset + 22);
    const fileNameLength = readUint16LE(bytes, offset + 26);
    const extraFieldLength = readUint16LE(bytes, offset + 28);
    const headerSize = 30 + fileNameLength + extraFieldLength;
    const fileNameStart = offset + 30;
    const fileNameEnd = fileNameStart + fileNameLength;
    const fileDataStart = offset + headerSize;
    const fileDataEnd = fileDataStart + compressedSize;

    if (flags & 0x0008) {
      throw new Error("Unsupported XLSX ZIP structure.");
    }
    if (fileDataEnd > bytes.length) {
      break;
    }

    const fileName = decodeUtf8Bytes(bytes.slice(fileNameStart, fileNameEnd));
    const compressedData = bytes.slice(fileDataStart, fileDataEnd);

    let fileBytes;
    if (compressionMethod === 0) {
      fileBytes = compressedData;
    } else if (compressionMethod === 8) {
      fileBytes = await inflateRawBytes(compressedData);
    } else {
      throw new Error(`Unsupported ZIP compression method: ${compressionMethod}`);
    }

    if (
      Number.isFinite(uncompressedSize) &&
      uncompressedSize >= 0 &&
      fileBytes.length !== uncompressedSize
    ) {
      // Some ZIP producers can omit/zero sizes in edge cases; keep parsed bytes.
    }

    entries.set(fileName.replace(/^\/+/, ""), fileBytes);
    offset = fileDataEnd;
  }

  return entries;
};

const parseXmlFromZipEntry = (entries, entryPath) => {
  const raw = entries.get(String(entryPath || "").replace(/^\/+/, ""));
  if (!raw) {
    return null;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(decodeUtf8Bytes(raw), "application/xml");
  if (doc.querySelector("parsererror")) {
    return null;
  }
  return doc;
};

const getWorksheetPathFromWorkbook = (entries) => {
  const workbookDoc = parseXmlFromZipEntry(entries, "xl/workbook.xml");
  if (!workbookDoc) {
    return "xl/worksheets/sheet1.xml";
  }

  const firstSheet = workbookDoc.getElementsByTagNameNS("*", "sheet")[0];
  const relationId =
    firstSheet?.getAttribute("r:id") || firstSheet?.getAttribute("id") || "";
  if (!relationId) {
    return "xl/worksheets/sheet1.xml";
  }

  const relsDoc = parseXmlFromZipEntry(entries, "xl/_rels/workbook.xml.rels");
  if (!relsDoc) {
    return "xl/worksheets/sheet1.xml";
  }

  const relations = Array.from(relsDoc.getElementsByTagNameNS("*", "Relationship"));
  const relationNode = relations.find((node) => node.getAttribute("Id") === relationId);
  const target = relationNode?.getAttribute("Target") || "";
  if (!target) {
    return "xl/worksheets/sheet1.xml";
  }

  if (target.startsWith("/")) {
    return target.replace(/^\/+/, "");
  }
  if (target.startsWith("xl/")) {
    return target;
  }
  return `xl/${target.replace(/^\/+/, "")}`;
};

const excelColumnRefToIndex = (cellRef) => {
  const letters = String(cellRef || "").match(/[A-Za-z]+/)?.[0] || "";
  if (!letters) {
    return -1;
  }

  let index = 0;
  for (let i = 0; i < letters.length; i += 1) {
    index = index * 26 + (letters.toUpperCase().charCodeAt(i) - 64);
  }
  return index - 1;
};

const readCellText = (cellNode, sharedStrings) => {
  const type = String(cellNode?.getAttribute("t") || "").toLowerCase();
  if (type === "inlinestr") {
    const inlineTextNodes = Array.from(cellNode.getElementsByTagNameNS("*", "t"));
    return inlineTextNodes.map((node) => node.textContent || "").join("");
  }

  const valueNode = cellNode?.getElementsByTagNameNS("*", "v")?.[0];
  const rawValue = String(valueNode?.textContent || "");
  if (type === "s") {
    const index = Number(rawValue);
    if (Number.isFinite(index) && index >= 0 && index < sharedStrings.length) {
      return String(sharedStrings[index] || "");
    }
    return "";
  }
  if (type === "b") {
    return rawValue === "1" ? "true" : "false";
  }
  return rawValue;
};

const parseXlsxRows = async (file) => {
  const buffer = await file.arrayBuffer();
  const entries = await readZipEntries(buffer);
  if (entries.size === 0) {
    return [];
  }

  const sharedStringsDoc = parseXmlFromZipEntry(entries, "xl/sharedStrings.xml");
  const sharedStrings = sharedStringsDoc
    ? Array.from(sharedStringsDoc.getElementsByTagNameNS("*", "si")).map((siNode) => {
        const textNodes = Array.from(siNode.getElementsByTagNameNS("*", "t"));
        return textNodes.map((node) => node.textContent || "").join("");
      })
    : [];

  const worksheetPath = getWorksheetPathFromWorkbook(entries);
  let worksheetDoc = parseXmlFromZipEntry(entries, worksheetPath);
  if (!worksheetDoc && worksheetPath !== "xl/worksheets/sheet1.xml") {
    worksheetDoc = parseXmlFromZipEntry(entries, "xl/worksheets/sheet1.xml");
  }
  if (!worksheetDoc) {
    const fallbackPath = Array.from(entries.keys()).find((entryPath) =>
      /^xl\/worksheets\/.+\.xml$/i.test(entryPath)
    );
    worksheetDoc = fallbackPath ? parseXmlFromZipEntry(entries, fallbackPath) : null;
  }
  if (!worksheetDoc) {
    return [];
  }

  const rowNodes = Array.from(worksheetDoc.getElementsByTagNameNS("*", "row"));
  if (rowNodes.length === 0) {
    return [];
  }

  const gridRows = rowNodes.map((rowNode) => {
    const rowValues = [];
    const cellNodes = Array.from(rowNode.getElementsByTagNameNS("*", "c"));

    cellNodes.forEach((cellNode) => {
      const cellRef = cellNode.getAttribute("r") || "";
      const indexFromRef = excelColumnRefToIndex(cellRef);
      const columnIndex = indexFromRef >= 0 ? indexFromRef : rowValues.length;
      const cellText = readCellText(cellNode, sharedStrings);

      while (rowValues.length < columnIndex) {
        rowValues.push("");
      }
      rowValues[columnIndex] = cellText;
    });

    return rowValues;
  });

  const headerRow = gridRows[0] || [];
  const headers = headerRow.map((headerCell) => normalizeHeaderKey(headerCell));
  if (headers.length === 0 || headers.every((header) => !header)) {
    return [];
  }

  return gridRows
    .slice(1)
    .map((rowCells) => {
      const row = {};
      headers.forEach((header, index) => {
        if (!header) {
          return;
        }
        row[header] = String(rowCells[index] ?? "").trim();
      });
      return row;
    })
    .filter((row) =>
      Object.values(row).some((value) => String(value || "").trim() !== "")
    );
};

const normalizeFlatRow = (row) => ({
  tag: String(
    row.tag ?? row.intent ?? row.name ?? row.label ?? ""
  ).trim(),
  pattern: String(row.pattern ?? row.patterns ?? row.example ?? "").trim(),
  context_set: String(
    row.context_set ?? row.content_set ?? row.contextset ?? row.context ?? ""
  ).trim(),
  context_filter: String(
    row.context_filter ??
      row.content_filter ??
      row.contextfilter ??
      row.filter ??
      ""
  ).trim(),
  static_response: String(
    row.static_response ?? row.response ?? row.responses ?? ""
  ).trim(),
  dynamic_response: String(
    row.dynamic_response ?? row.dynamic ?? ""
  ).trim(),
});

const toCleanString = (value) => String(value ?? "").trim();

const toCleanStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => toCleanString(item)).filter(Boolean);
  }

  const single = toCleanString(value);
  return single ? [single] : [];
};

const normalizeDynamicResponseItem = (rawItem) => {
  if (rawItem == null) {
    return null;
  }

  if (Array.isArray(rawItem)) {
    return rawItem
      .map((item) => normalizeDynamicResponseItem(item))
      .filter((item) => item != null);
  }

  if (typeof rawItem === "string") {
    const trimmed = rawItem.trim();
    if (!trimmed) {
      return null;
    }

    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        return normalizeDynamicResponseItem(parsed);
      } catch {
        // Keep original string when JSON parsing fails.
      }
    }

    return trimmed;
  }

  if (typeof rawItem !== "object") {
    const single = toCleanString(rawItem);
    return single || null;
  }

  const key = toCleanStringArray(
    rawItem.key ?? rawItem.keys ?? rawItem.entity ?? rawItem.entities
  );
  const values = toCleanStringArray(
    rawItem.values ?? rawItem.responses ?? rawItem.answer ?? rawItem.answers
  );

  const normalized = {
    ...rawItem,
    key,
    values,
  };

  return normalized;
};

const hasDynamicResponseContent = (item) => {
  if (typeof item === "string") {
    return item.trim().length > 0;
  }

  if (item && typeof item === "object") {
    const keyCount = Array.isArray(item.key) ? item.key.length : 0;
    const valueCount = Array.isArray(item.values) ? item.values.length : 0;
    if (keyCount > 0 || valueCount > 0) {
      return true;
    }

    return Object.entries(item).some(([field, value]) => {
      if (field === "key" || field === "values") {
        return false;
      }
      if (value == null) {
        return false;
      }
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return String(value).trim() !== "";
    });
  }

  return false;
};

const dynamicResponseToSignature = (item) => {
  if (typeof item === "string") {
    return `str:${item}`;
  }
  try {
    return `obj:${JSON.stringify(item)}`;
  } catch {
    return `fallback:${String(item)}`;
  }
};

const parseDynamicResponseCell = (rawCellValue) => {
  const text = toCleanString(rawCellValue);
  if (!text) {
    return [];
  }

  const normalized = normalizeDynamicResponseItem(text);
  if (Array.isArray(normalized)) {
    return normalized
      .map((item) => normalizeDynamicResponseItem(item))
      .filter((item) => hasDynamicResponseContent(item));
  }

  if (!hasDynamicResponseContent(normalized)) {
    return [];
  }

  return [normalized];
};

const dynamicResponseToFlatCell = (value) => {
  if (value == null) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

const rowsToDatasetPayload = (rows, datasetName, description = "") => {
  const groupedByTag = new Map();
  let activeTag = "";

  rows.forEach((rawRow) => {
    const row = normalizeFlatRow(rawRow);
    const resolvedTag = row.tag || activeTag;
    if (!resolvedTag) {
      return;
    }

    activeTag = resolvedTag;

    if (!groupedByTag.has(resolvedTag)) {
      groupedByTag.set(resolvedTag, {
        tag: resolvedTag,
        patterns: [],
        responses: {
          static: [],
          dynamic: [],
        },
        context_set: "",
        context_filter: "",
      });
    }

    const intent = groupedByTag.get(resolvedTag);
    if (row.context_set) {
      intent.context_set = row.context_set;
    }
    if (row.context_filter) {
      intent.context_filter = row.context_filter;
    }
    if (row.pattern && !intent.patterns.includes(row.pattern)) {
      intent.patterns.push(row.pattern);
    }
    if (row.static_response && !intent.responses.static.includes(row.static_response)) {
      intent.responses.static.push(row.static_response);
    }
    if (row.dynamic_response) {
      const parsedDynamicItems = parseDynamicResponseCell(row.dynamic_response);
      parsedDynamicItems.forEach((parsedDynamic) => {
        const signature = dynamicResponseToSignature(parsedDynamic);
        const exists = intent.responses.dynamic.some(
          (existing) => dynamicResponseToSignature(existing) === signature
        );
        if (!exists) {
          intent.responses.dynamic.push(parsedDynamic);
        }
      });
    }
  });

  return {
    name: sanitizeDatasetName(datasetName),
    description: description || "Imported dataset",
    intents: Array.from(groupedByTag.values()),
  };
};

const normalizeDatasetPayload = (rawPayload, fallbackName = "dataset") => {
  const payload = resolveDatasetPayloadSource(rawPayload);
  const intentsRaw = Array.isArray(payload?.intents) ? payload.intents : [];

  const intents = intentsRaw.map((intent, index) => {
    const tag = String(
      intent?.tag ?? intent?.intent ?? intent?.name ?? `intent_${index + 1}`
    ).trim();

    const patterns = Array.isArray(intent?.patterns)
      ? intent.patterns.map((item) => String(item || "").trim()).filter(Boolean)
      : [];

    const rawResponses = intent?.responses;
    const responseArray = Array.isArray(rawResponses) ? rawResponses : [];

    const staticFromObject = Array.isArray(rawResponses?.static)
      ? rawResponses.static
      : [];
    const dynamicFromObject = Array.isArray(rawResponses?.dynamic)
      ? rawResponses.dynamic
      : [];

    const staticFromArray = responseArray.filter(
      (item) => !(item && typeof item === "object")
    );
    const dynamicFromArray = responseArray.filter(
      (item) => item && typeof item === "object"
    );

    const staticResponses = [
      ...staticFromObject,
      ...staticFromArray,
      ...(typeof rawResponses === "string" ? [rawResponses] : []),
    ]
      .map((item) => toCleanString(item))
      .filter(Boolean);

    const dynamicCandidates = [
      ...dynamicFromObject,
      ...dynamicFromArray,
      ...(Array.isArray(intent?.dynamic_responses) ? intent.dynamic_responses : []),
      ...(Array.isArray(intent?.response_dicts) ? intent.response_dicts : []),
    ];

    const dynamicResponses = dynamicCandidates
      .map((item) => normalizeDynamicResponseItem(item))
      .filter((item) => hasDynamicResponseContent(item));

    const contextSet = String(
      intent?.context_set ?? intent?.content_set ?? intent?.contextSet ?? ""
    ).trim();
    const contextFilter = String(
      intent?.context_filter ??
        intent?.content_filter ??
        intent?.contextFilter ??
        ""
    ).trim();

    return {
      tag,
      patterns,
      responses: {
        static: staticResponses,
        dynamic: dynamicResponses,
      },
      context_set: contextSet,
      context_filter: contextFilter,
    };
  });

  return {
    name: sanitizeDatasetName(readDatasetNameFromPayload(rawPayload) || fallbackName),
    description: String(payload?.description || ""),
    intents,
  };
};

const datasetToFlatRows = (datasetPayload) => {
  const payload = normalizeDatasetPayload(datasetPayload, datasetPayload?.name || "dataset");
  const rows = [];

  payload.intents.forEach((intent) => {
    const patterns = intent.patterns.length > 0 ? intent.patterns : [""];
    const staticResponses =
      intent.responses.static.length > 0 ? intent.responses.static : [""];
    const dynamicResponses =
      intent.responses.dynamic.length > 0 ? intent.responses.dynamic : [""];
    const maxRows = Math.max(
      patterns.length,
      staticResponses.length,
      dynamicResponses.length,
      1
    );

    for (let index = 0; index < maxRows; index += 1) {
      rows.push({
        tag: index === 0 ? intent.tag : "",
        pattern: patterns[index] || "",
        static_response: staticResponses[index] || "",
        dynamic_response: dynamicResponseToFlatCell(dynamicResponses[index] || ""),
        context_set: index === 0 ? intent.context_set || "" : "",
        context_filter: index === 0 ? intent.context_filter || "" : "",
      });
    }
  });

  if (rows.length === 0) {
    rows.push({
      tag: "",
      pattern: "",
      static_response: "",
      dynamic_response: "",
      context_set: "",
      context_filter: "",
    });
  }

  return rows;
};

const rowsToCsv = (rows) => {
  const lines = [
    DATASET_EXPORT_HEADERS.join(","),
    ...rows.map((row) =>
      DATASET_EXPORT_HEADERS.map((header) =>
        escapeCsvValue(row[header] || "")
      ).join(",")
    ),
  ];
  return `${lines.join("\r\n")}\r\n`;
};

const utf8Encoder = new TextEncoder();

const encodeUtf8 = (value) => utf8Encoder.encode(String(value ?? ""));

const writeUint16LE = (target, offset, value) => {
  target[offset] = value & 0xff;
  target[offset + 1] = (value >>> 8) & 0xff;
};

const writeUint32LE = (target, offset, value) => {
  target[offset] = value & 0xff;
  target[offset + 1] = (value >>> 8) & 0xff;
  target[offset + 2] = (value >>> 16) & 0xff;
  target[offset + 3] = (value >>> 24) & 0xff;
};

const concatUint8Arrays = (chunks) => {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;
  chunks.forEach((chunk) => {
    output.set(chunk, offset);
    offset += chunk.length;
  });
  return output;
};

const crc32Table = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((value & 1) !== 0) {
        value = 0xedb88320 ^ (value >>> 1);
      } else {
        value >>>= 1;
      }
    }
    table[index] = value >>> 0;
  }
  return table;
})();

const computeCrc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = crc32Table[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const createStoredZipArchive = (entries) => {
  const localEntries = [];
  const centralEntries = [];
  let localOffset = 0;

  entries.forEach((entry) => {
    const fileNameBytes = encodeUtf8(entry.name);
    const fileBytes =
      entry.data instanceof Uint8Array ? entry.data : encodeUtf8(entry.data);
    const fileCrc = computeCrc32(fileBytes);
    const fileSize = fileBytes.length;
    const offsetOfLocalHeader = localOffset;

    const localHeader = new Uint8Array(30);
    writeUint32LE(localHeader, 0, 0x04034b50);
    writeUint16LE(localHeader, 4, 20);
    writeUint16LE(localHeader, 6, 0);
    writeUint16LE(localHeader, 8, 0);
    writeUint16LE(localHeader, 10, 0);
    writeUint16LE(localHeader, 12, 0x0021);
    writeUint32LE(localHeader, 14, fileCrc);
    writeUint32LE(localHeader, 18, fileSize);
    writeUint32LE(localHeader, 22, fileSize);
    writeUint16LE(localHeader, 26, fileNameBytes.length);
    writeUint16LE(localHeader, 28, 0);

    localEntries.push(localHeader, fileNameBytes, fileBytes);
    localOffset += localHeader.length + fileNameBytes.length + fileBytes.length;

    const centralHeader = new Uint8Array(46);
    writeUint32LE(centralHeader, 0, 0x02014b50);
    writeUint16LE(centralHeader, 4, 20);
    writeUint16LE(centralHeader, 6, 20);
    writeUint16LE(centralHeader, 8, 0);
    writeUint16LE(centralHeader, 10, 0);
    writeUint16LE(centralHeader, 12, 0);
    writeUint16LE(centralHeader, 14, 0x0021);
    writeUint32LE(centralHeader, 16, fileCrc);
    writeUint32LE(centralHeader, 20, fileSize);
    writeUint32LE(centralHeader, 24, fileSize);
    writeUint16LE(centralHeader, 28, fileNameBytes.length);
    writeUint16LE(centralHeader, 30, 0);
    writeUint16LE(centralHeader, 32, 0);
    writeUint16LE(centralHeader, 34, 0);
    writeUint16LE(centralHeader, 36, 0);
    writeUint32LE(centralHeader, 38, 0);
    writeUint32LE(centralHeader, 42, offsetOfLocalHeader);

    centralEntries.push(centralHeader, fileNameBytes);
  });

  const localBytes = concatUint8Arrays(localEntries);
  const centralBytes = concatUint8Arrays(centralEntries);
  const endOfCentralDirectory = new Uint8Array(22);
  writeUint32LE(endOfCentralDirectory, 0, 0x06054b50);
  writeUint16LE(endOfCentralDirectory, 4, 0);
  writeUint16LE(endOfCentralDirectory, 6, 0);
  writeUint16LE(endOfCentralDirectory, 8, entries.length);
  writeUint16LE(endOfCentralDirectory, 10, entries.length);
  writeUint32LE(endOfCentralDirectory, 12, centralBytes.length);
  writeUint32LE(endOfCentralDirectory, 16, localBytes.length);
  writeUint16LE(endOfCentralDirectory, 20, 0);

  return concatUint8Arrays([localBytes, centralBytes, endOfCentralDirectory]);
};

const toExcelColumnName = (columnIndex) => {
  let value = columnIndex + 1;
  let columnName = "";

  while (value > 0) {
    const remainder = (value - 1) % 26;
    columnName = String.fromCharCode(65 + remainder) + columnName;
    value = Math.floor((value - 1) / 26);
  }

  return columnName;
};

const escapeWorksheetText = (value) =>
  String(value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const rowsToXlsxBytes = (rows) => {
  const matrixRows = [
    DATASET_EXPORT_HEADERS,
    ...rows.map((row) =>
      DATASET_EXPORT_HEADERS.map((header) => String(row?.[header] ?? ""))
    ),
  ];

  const worksheetRowsXml = matrixRows
    .map((cells, rowIndex) => {
      const rowNumber = rowIndex + 1;
      const cellsXml = cells
        .map((cellValue, columnIndex) => {
          const cellRef = `${toExcelColumnName(columnIndex)}${rowNumber}`;
          return `<c r="${cellRef}" t="inlineStr"><is><t xml:space="preserve">${escapeWorksheetText(
            cellValue
          )}</t></is></c>`;
        })
        .join("");
      return `<row r="${rowNumber}">${cellsXml}</row>`;
    })
    .join("");

  const lastColumn = toExcelColumnName(DATASET_EXPORT_HEADERS.length - 1);
  const worksheetDimension = `A1:${lastColumn}${matrixRows.length}`;
  const worksheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="${worksheetDimension}"/>
  <sheetData>${worksheetRowsXml}</sheetData>
</worksheet>`;

  const files = [
    {
      name: "[Content_Types].xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,
    },
    {
      name: "xl/workbook.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Dataset" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    },
    {
      name: "xl/styles.xml",
      data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="1">
    <font>
      <sz val="11"/>
      <name val="Calibri"/>
      <family val="2"/>
    </font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1">
    <border><left/><right/><top/><bottom/><diagonal/></border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`,
    },
    {
      name: "xl/worksheets/sheet1.xml",
      data: worksheetXml,
    },
  ];

  return createStoredZipArchive(files);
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

const normalizeDynamicGroupForBackend = (rawItem) => {
  const normalized = normalizeDynamicResponseItem(rawItem);
  if (!normalized) {
    return null;
  }

  if (typeof normalized === "string") {
    return {
      key: [],
      values: [normalized],
    };
  }

  const key = toCleanStringArray(normalized.key ?? normalized.keys);
  const values = toCleanStringArray(
    normalized.values ??
      normalized.responses ??
      normalized.answer ??
      normalized.answers
  );

  if (key.length === 0 && values.length === 0) {
    return null;
  }

  return {
    key,
    values,
  };
};

const buildBackendResponses = (intent) => {
  const staticResponses = toCleanStringArray(intent?.responses?.static);
  const dynamicResponses = Array.isArray(intent?.responses?.dynamic)
    ? intent.responses.dynamic
        .map((item) => normalizeDynamicGroupForBackend(item))
        .filter(Boolean)
    : [];

  if (dynamicResponses.length > 0) {
    return dynamicResponses;
  }

  return staticResponses;
};

const buildBackendImportPayload = (normalizedDatasetPayload, contextFieldStyle = "content") => {
  const normalized = normalizeDatasetPayload(
    normalizedDatasetPayload,
    normalizedDatasetPayload?.name || "dataset"
  );

  const useContextKeys = contextFieldStyle === "context";
  const safeDatasetName = sanitizeDatasetName(normalized.name);

  return {
    name: safeDatasetName,
    dataset_name: safeDatasetName,
    datasetName: safeDatasetName,
    description: normalized.description,
    intents: normalized.intents.map((intent) => {
      const payloadIntent = {
        tag: intent.tag,
        patterns: Array.isArray(intent.patterns) ? intent.patterns : [],
        responses: buildBackendResponses(intent),
      };

      const contextSet = String(intent.context_set ?? "").trim();
      const contextFilter = String(intent.context_filter ?? "").trim();

      if (useContextKeys) {
        payloadIntent.context_set = contextSet;
        payloadIntent.context_filter = contextFilter;
      } else {
        payloadIntent.content_set = contextSet;
        payloadIntent.content_filter = contextFilter;
      }

      return payloadIntent;
    }),
  };
};

const uploadDatasetJsonPayload = async (
  datasetPayload,
  datasetName,
  options = {}
) => {
  const payloadString = JSON.stringify(datasetPayload, null, 2);
  const jsonFile = new File(
    [payloadString],
    `${sanitizeDatasetName(datasetName)}.json`,
    { type: "application/json" }
  );

  return uploadDatasetFile(jsonFile, datasetName, options);
};

const buildImportPayloadVariants = (basePayload) => {
  const safeName = sanitizeDatasetName(
    basePayload?.dataset_name ?? basePayload?.name ?? "imported_dataset"
  );

  return [
    basePayload,
    {
      ...basePayload,
      data: basePayload,
      dataset_name: safeName,
      datasetName: safeName,
      name: safeName,
    },
    {
      ...basePayload,
      dataset: basePayload,
      dataset_name: safeName,
      datasetName: safeName,
      name: safeName,
    },
  ];
};

const tryUploadPayloadVariants = async (
  variants,
  datasetName,
  options = {}
) => {
  let lastError = null;

  for (const variant of variants) {
    try {
      return await uploadDatasetJsonPayload(variant, datasetName, options);
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status !== 400 && status !== 422) {
        throw error;
      }
      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }
};

const downloadDatasetByFormat = (datasetPayload, format, fileNameBase) => {
  const normalizedPayload = normalizeDatasetPayload(datasetPayload, fileNameBase);
  if (format === "json") {
    const jsonPayload = buildBackendImportPayload(normalizedPayload, "context");
    triggerBrowserDownload(
      `${fileNameBase}.json`,
      JSON.stringify(jsonPayload, null, 2),
      "application/json"
    );
    return;
  }

  const rows = datasetToFlatRows(normalizedPayload);
  if (format === "csv") {
    triggerBrowserDownload(`${fileNameBase}.csv`, rowsToCsv(rows), "text/csv;charset=utf-8");
    return;
  }

  triggerBrowserDownload(
    `${fileNameBase}.xlsx`,
    rowsToXlsxBytes(rows),
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
};

const uploadDatasetFile = async (file, datasetName, options = {}) => {
  const safeDatasetName = sanitizeDatasetName(datasetName);
  const onUploadProgress =
    typeof options.onUploadProgress === "function"
      ? options.onUploadProgress
      : null;
  const signal = options.signal;
  const formData = new FormData();
  formData.append("file", file);
  // Send multiple aliases so backend parsers with different field names still receive the dataset name.
  formData.append("dataset_name", safeDatasetName);
  formData.append("datasetName", safeDatasetName);
  formData.append("name", safeDatasetName);

  return axios.post(
    `${API_BASE_URL}/datasets/import`,
    formData,
    {
      params: {
        dataset_name: safeDatasetName,
        datasetName: safeDatasetName,
        name: safeDatasetName,
      },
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

const uploadDatasetPayload = async (
  datasetPayload,
  datasetName,
  options = {}
) => {
  const normalized = normalizeDatasetPayload(datasetPayload, datasetName);
  const shouldAutoRename = options.allowAutoRename !== false;
  const requestedDatasetName = sanitizeDatasetName(datasetName || normalized.name);
  const targetDatasetName = shouldAutoRename
    ? sanitizeDatasetName(ensureUniqueDatasetName(requestedDatasetName))
    : requestedDatasetName;
  normalized.name = targetDatasetName;
  const contentFieldPayload = buildBackendImportPayload(normalized, "content");
  const contentVariants = buildImportPayloadVariants(contentFieldPayload);

  try {
    return await tryUploadPayloadVariants(
      contentVariants,
      targetDatasetName,
      options
    );
  } catch (contentError) {
    const status = Number(contentError?.response?.status ?? 0);
    if (status !== 400 && status !== 422) {
      throw contentError;
    }

    const contextFieldPayload = buildBackendImportPayload(normalized, "context");
    const contextVariants = buildImportPayloadVariants(contextFieldPayload);
    return tryUploadPayloadVariants(
      contextVariants,
      targetDatasetName,
      options
    );
  }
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
  editingDataset.value = false;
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
    if (![400, 404, 405, 422].includes(status)) {
      throw error;
    }
  }

  await axios.patch(endpoint, requestBody, datasetRequestConfig());
}

async function renameDatasetByClone(
  sourceName,
  targetName,
  description,
  options = {}
) {
  const onStage =
    typeof options.onStage === "function" ? options.onStage : null;
  const onUploadProgress =
    typeof options.onUploadProgress === "function"
      ? options.onUploadProgress
      : undefined;

  onStage?.("Exporting current dataset...", 56);
  const exportResponse = await axios.get(
    datasetEndpoint(sourceName, "/export"),
    datasetRequestConfig()
  );

  const normalizedPayload = normalizeDatasetPayload(exportResponse.data, targetName);
  normalizedPayload.name = targetName;
  normalizedPayload.description = String(
    description || normalizedPayload.description || ""
  ).trim();

  onStage?.("Uploading renamed dataset...", 64);
  await uploadDatasetPayload(normalizedPayload, targetName, {
    allowAutoRename: false,
    onUploadProgress,
  });

  onStage?.("Removing old dataset...", 94);
  await axios.delete(datasetEndpoint(sourceName), datasetRequestConfig());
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

      if (isRename) {
        try {
          pushSaveProgress("Updating dataset metadata...", 34);
          await updateDatasetMetadataByName(sourceName, {
            name: safeDatasetName,
            description: normalizedDescription,
          });
        } catch (renameError) {
          const status = Number(renameError?.response?.status ?? 0);
          if (![400, 404, 405, 409, 422].includes(status)) {
            throw renameError;
          }
          pushSaveProgress("Renaming dataset and syncing data...", 48);
          await renameDatasetByClone(
            sourceName,
            safeDatasetName,
            normalizedDescription,
            {
              onStage: (stage, percent) => {
                pushSaveProgress(stage, percent);
              },
              onUploadProgress: (progressEvent) => {
                const total = Number(progressEvent?.total ?? 0);
                const loaded = Number(progressEvent?.loaded ?? 0);

                if (total > 0) {
                  const percent = Math.min(92, Math.max(66, 66 + (loaded / total) * 24));
                  pushSaveProgress("Uploading renamed dataset...", percent);
                  return;
                }

                pushSaveProgress("Uploading renamed dataset...", null);
              },
            }
          );
        }
      } else {
        pushSaveProgress("Updating dataset metadata...", 48);
        await updateDatasetMetadataByName(sourceName, {
          name: safeDatasetName,
          description: normalizedDescription,
        });
      }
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
  showOperationStatus({
    title: exportTitle,
    stage: "Requesting export from server...",
    indeterminate: true,
  });

    try {
      const res = await axios.get(
      datasetEndpoint(dbName, "/export"),
      datasetRequestConfig({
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

    showOperationStatus({
      title: exportTitle,
      stage: "Preparing file download...",
      percent: 95,
      indeterminate: false,
    });
    downloadDatasetByFormat(res.data, normalizedFormat, sanitizeDatasetName(dbName));
    throwIfOperationCanceled(operationController.signal);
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

function downloadTemplateFile(format = "json") {
  const selectedFormat = supportedFileFormats.includes(format) ? format : "json";
  const templatePayload = createDatasetTemplate();
  isTemplateMenuOpen.value = false;
  downloadDatasetByFormat(templatePayload, selectedFormat, TEMPLATE_FILE_NAME);
}

const getImportAcceptByFormat = (format) => {
  if (format === "json") {
    return ".json,application/json";
  }
  if (format === "csv") {
    return ".csv,text/csv";
  }
  return ".xlsx,.xls,.xml,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/xml,text/xml";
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
    stage: "Preparing file...",
    percent: 4,
    indeterminate: false,
  });

  try {
    if (extension === "json") {
      showOperationStatus({
        title: importTitle,
        stage: "Reading JSON file...",
        percent: 12,
        indeterminate: false,
      });
      const text = await file.text();
      throwIfOperationCanceled(operationController.signal);
      showOperationStatus({
        title: importTitle,
        stage: "Parsing JSON structure...",
        percent: 22,
        indeterminate: false,
      });
      const rawPayload = JSON.parse(text);
      const payloadName = readDatasetNameFromPayload(rawPayload);
      const preferredName = payloadName
        ? sanitizeDatasetName(payloadName)
        : defaultImportName;
      const targetImportName = ensureUniqueDatasetName(preferredName);
      const normalized = normalizeDatasetPayload(rawPayload, targetImportName);
      normalized.name = targetImportName;
      showOperationStatus({
        title: importTitle,
        stage: "Validating dataset rows...",
        percent: 32,
        indeterminate: false,
      });
      throwIfOperationCanceled(operationController.signal);
      await uploadDatasetPayload(normalized, targetImportName, {
        onUploadProgress: updateUploadProgress,
        signal: operationController.signal,
      });
    } else if (extension === "csv") {
      showOperationStatus({
        title: importTitle,
        stage: "Reading CSV file...",
        percent: 12,
        indeterminate: false,
      });
      const text = await file.text();
      throwIfOperationCanceled(operationController.signal);
      const rows = parseCsvRows(text);
      showOperationStatus({
        title: importTitle,
        stage: "Converting CSV rows...",
        percent: 30,
        indeterminate: false,
      });
      const normalized = rowsToDatasetPayload(
        rows,
        defaultImportName,
        "Imported from CSV file"
      );
      throwIfOperationCanceled(operationController.signal);
      await uploadDatasetPayload(normalized, defaultImportName, {
        onUploadProgress: updateUploadProgress,
        signal: operationController.signal,
      });
    } else if (extension === "xml") {
      showOperationStatus({
        title: importTitle,
        stage: "Reading Excel XML file...",
        percent: 12,
        indeterminate: false,
      });
      const text = await file.text();
      throwIfOperationCanceled(operationController.signal);
      const rows = parseExcelXmlRows(text);
      showOperationStatus({
        title: importTitle,
        stage: "Converting spreadsheet rows...",
        percent: 30,
        indeterminate: false,
      });
      const normalized = rowsToDatasetPayload(
        rows,
        defaultImportName,
        "Imported from Excel XML file"
      );
      throwIfOperationCanceled(operationController.signal);
      await uploadDatasetPayload(normalized, defaultImportName, {
        onUploadProgress: updateUploadProgress,
        signal: operationController.signal,
      });
    } else if (extension === "xlsx") {
      showOperationStatus({
        title: importTitle,
        stage: "Reading Excel file...",
        percent: 12,
        indeterminate: false,
      });
      let rows = [];
      try {
        rows = await parseXlsxRows(file);
      } catch (xlsxParseError) {
        console.warn("Falling back to raw XLSX upload:", xlsxParseError);
        rows = [];
      }
      throwIfOperationCanceled(operationController.signal);
      if (rows.length > 0) {
        showOperationStatus({
          title: importTitle,
          stage: "Converting spreadsheet rows...",
          percent: 30,
          indeterminate: false,
        });
        const normalized = rowsToDatasetPayload(
          rows,
          defaultImportName,
          "Imported from Excel file"
        );
        throwIfOperationCanceled(operationController.signal);
        await uploadDatasetPayload(normalized, defaultImportName, {
          onUploadProgress: updateUploadProgress,
          signal: operationController.signal,
        });
      } else {
        await uploadDatasetFile(file, defaultImportName, {
          onUploadProgress: updateUploadProgress,
          signal: operationController.signal,
        });
      }
    } else if (extension === "xls") {
      showOperationStatus({
        title: importTitle,
        stage: "Reading Excel file...",
        percent: 12,
        indeterminate: false,
      });
      const text = await file.text();
      throwIfOperationCanceled(operationController.signal);
      const rows = parseHtmlTableRows(text);
      if (rows.length > 0) {
        showOperationStatus({
          title: importTitle,
          stage: "Converting spreadsheet rows...",
          percent: 30,
          indeterminate: false,
        });
        const normalized = rowsToDatasetPayload(
          rows,
          defaultImportName,
          "Imported from Excel file"
        );
        throwIfOperationCanceled(operationController.signal);
        await uploadDatasetPayload(normalized, defaultImportName, {
          onUploadProgress: updateUploadProgress,
          signal: operationController.signal,
        });
      } else {
        await uploadDatasetFile(file, defaultImportName, {
          onUploadProgress: updateUploadProgress,
          signal: operationController.signal,
        });
      }
    } else {
      showOperationStatus({
        title: importTitle,
        stage: "Unsupported file type.",
        indeterminate: true,
        tone: "error",
      });
      dismissOperationStatus();
      await alertDialog("Unsupported file type. Please use JSON, Excel, or CSV.", {
        title: "Import Dataset",
        variant: "error",
      });
      return;
    }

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
  grid-template-columns: minmax(0, 1fr) minmax(280px, 420px) minmax(0, 1fr);
  align-items: center;
  gap: 16px;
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
}

.header-search-field {
  width: 100%;
  height: 42px;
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
  padding-left: 12px;
  color: #9ca3af;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.header-search-icon svg {
  width: 18px;
  height: 18px;
}

.header-search-input {
  width: 100%;
  height: 100%;
  border: none;
  padding: 0 14px 0 12px;
  font-size: 0.95rem;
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

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .header-brand {
    width: 100%;
    justify-content: flex-start;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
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
    width: 68px;
    height: 68px;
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
</style>
