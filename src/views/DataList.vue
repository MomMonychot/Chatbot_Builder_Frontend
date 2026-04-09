<!-- File: src/views/DataList.vue | Purpose: Intent list page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <div class="content-wrapper">
          <div class="data-list-page">
            <div class="datalist-top-actions">
              <div class="datalist-top-actions-left">
                <button @click="goBack()" class="back-btn">
                  <AppIcon name="back" />
                  Back
                </button>
              </div>
              <AppPageTitle
                root-tag="h1"
                root-class="top-title datalist-inline-title page-title-with-info"
                :show-heading-element="false"
                :wrap-title-text-in-span="true"
                :title="dbDetail.name"
                :title-tooltip="dbDetail.name"
                info-aria-label="Data list page information"
                info-title="Data List"
                :info-lines="[
                  'Manage intent tags for the current dataset.',
                  'Search by intent or pattern and jump to matched location.',
                  'Use import/export for dataset content updates.',
                ]"
              />
              <div class="datalist-top-actions-right">
                <div class="datalist-import-menu" @click.stop>
                  <input
                    ref="datalistFileInputRef"
                    type="file"
                    accept=".json,.csv,.xlsx"
                    class="visually-hidden"
                    @change="handleImportFileSelected"
                  />
                  <button
                    type="button"
                    class="secondary-action-button datalist-import-trigger"
                    :disabled="isImporting || isExporting"
                    title="Supports: json, xlsx, csv"
                    @click.stop="triggerImportDataset"
                  >
                    {{ isImporting ? "Importing..." : "Import" }}
                    <AppIcon name="import" />
                  </button>
                </div>

                <div
                  ref="datalistExportMenuRef"
                  class="datalist-export-menu"
                  @click.stop
                >
                  <button
                    type="button"
                    class="secondary-action-button datalist-export-trigger"
                    :disabled="isExporting || isImporting"
                    @click.stop="toggleExportMenu"
                  >
                    {{ isExporting ? "Exporting..." : "Export" }}
                    <AppIcon name="export" />
                  </button>
                  <div v-if="isExportMenuOpen" class="datalist-export-options">
                    <button
                      type="button"
                      class="datalist-export-option"
                      :disabled="isExporting"
                      @click.stop="chooseExportFormat('json')"
                    >
                      JSON
                    </button>
                    <button
                      type="button"
                      class="datalist-export-option"
                      :disabled="isExporting"
                      @click.stop="chooseExportFormat('xlsx')"
                    >
                      Excel
                    </button>
                    <button
                      type="button"
                      class="datalist-export-option"
                      :disabled="isExporting"
                      @click.stop="chooseExportFormat('csv')"
                    >
                      CSV
                    </button>
                  </div>
                </div>

                <button
                  @click="openTagModal(dbName)"
                  class="primary-action-button"
                >
                  Add New Intent
                </button>
              </div>
            </div>

            <div class="description-container">
              <p class="description-top">Dataset Description:</p>
              <p class="description text-center">
                &nbsp;&nbsp;
                {{ dbDetail.description }}
              </p>
            </div>

            <div class="page-header datalist-page-actions">
              <p class="description-top">Intents Management:</p>
            </div>
            <!-- Search -->
            <div class="table-controls">
              <div
                ref="intentSearchBoxRef"
                class="header-search datalist-search-box"
              >
                <div class="datalist-search-controls-wrap">
                  <div class="datalist-search-controls">
                    <div
                      ref="intentSearchModeMenuRef"
                      class="datalist-search-mode-menu"
                      :class="{ 'menu-open': isIntentSearchModeMenuOpen }"
                      @click.stop
                    >
                      <button
                        type="button"
                        class="datalist-search-mode-trigger"
                        @click.stop="toggleIntentSearchModeMenu"
                      >
                        <span>{{ selectedIntentSearchMode.label }}</span>
                        <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
                      </button>

                      <div
                        v-if="isIntentSearchModeMenuOpen"
                        class="datalist-search-mode-options"
                      >
                        <button
                          v-for="option in intentSearchModeOptions"
                          :key="`intent-search-mode-${option.value}`"
                          type="button"
                          class="datalist-search-mode-option"
                          :class="{ active: option.value === intentSearchMode }"
                          @click.stop="selectIntentSearchMode(option.value)"
                        >
                          <span>{{ option.label }}</span>
                          <i
                            class="mdi mdi-check"
                            :class="{
                              visible: option.value === intentSearchMode,
                            }"
                            aria-hidden="true"
                          ></i>
                        </button>
                      </div>
                    </div>

                    <HeaderSearchField
                      v-model="tagSearchQuery"
                      :aria-label="intentSearchAriaLabel"
                      :placeholder="intentSearchPlaceholder"
                      :show-leading-icon="false"
                      :show-trailing-search-button="true"
                      trailing-button-aria-label="Search intents"
                      @search-click="handleIntentSearchEnter"
                      @focus="openIntentSearchSuggestions"
                      @blur="handleIntentSearchBlur"
                      @escape="closeIntentSearchSuggestions"
                      @arrow-down="moveIntentSuggestion(1)"
                      @arrow-up="moveIntentSuggestion(-1)"
                      @enter="handleIntentSearchEnter"
                    />
                  </div>
                  <div
                    ref="dataListSearchHelpRef"
                    class="datalist-search-help-wrap"
                    @click.stop
                  >
                    <button
                      type="button"
                      class="datalist-search-help-btn"
                      aria-label="Intent search help"
                      @click.stop="toggleDataListSearchHelp"
                    >
                      <AppIcon name="info" />
                    </button>
                    <div
                      v-if="isDataListSearchHelpOpen"
                      class="search-help-popover search-help-popover--datalist"
                    >
                      <p class="search-help-title">Search help</p>
                      <ul>
                        <li>
                          <strong>Intent:</strong> search intent tag names.
                        </li>
                        <li><strong>Pattern:</strong> search pattern text.</li>
                        <li>
                          Press <strong>Enter</strong> to jump to the first
                          match.
                        </li>
                        <li>
                          Click a suggestion to jump directly to that location.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div v-if="showIntentSearchPopup" class="datalist-search-popup">
                  <div
                    v-if="isIntentSearchSuggestionLoading"
                    class="datalist-search-popup-state"
                  >
                    Searching...
                  </div>
                  <button
                    v-for="(item, index) in intentSearchSuggestions"
                    :key="`intent-search-${item.kind}-${item.tag}-${index}`"
                    type="button"
                    class="datalist-search-popup-item"
                    :class="{ active: index === activeIntentSuggestionIndex }"
                    @mousedown.prevent="selectIntentSearchSuggestion(item)"
                  >
                    <span class="datalist-search-popup-primary">{{
                      item.primary
                    }}</span>
                    <span class="datalist-search-popup-secondary">{{
                      item.secondary
                    }}</span>
                  </button>
                  <div
                    v-if="
                      !isIntentSearchSuggestionLoading &&
                      intentSearchSuggestions.length === 0 &&
                      tagSearchQuery.trim()
                    "
                    class="datalist-search-popup-state"
                  >
                    No matches found.
                  </div>
                </div>
              </div>
            </div>
            <!-- Table -->
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Intent</th>
                    <th class="table-actions-column">&nbsp;</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(tag, index) in paginatedTags"
                    :key="index"
                    :class="{ 'intent-row-focus': isFocusedIntentTag(tag) }"
                    :ref="(el) => setIntentRowRef(tag, el)"
                  >
                    <td @click="openTagModal(dbName, tag)" class="intent-cell">
                      {{ tag }}
                    </td>
                    <td class="table-actions">
                      <AppIconActionButton
                        icon="edit"
                        :icon-only="false"
                        @click="openTagModal(dbName, tag)"
                        :aria-label="`Edit ${tag}`"
                      />
                      <AppIconActionButton
                        icon="delete"
                        :icon-only="false"
                        variant="delete"
                        @click="handleDeleteTag(tag)"
                        :aria-label="`Delete ${tag}`"
                      />
                    </td>
                  </tr>
                  <tr v-if="paginatedTags.length === 0">
                    <td colspan="2">No tags found.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div id="tag-pagination-controls" class="pagination-controls">
              <span>
                Showing {{ startItem }} to {{ endItem }} of
                {{ filteredTags.length }} results
              </span>

              <div class="pagination-buttons" v-if="totalPages > 1">
                <button
                  class="pagination-btn"
                  :disabled="tagCurrentPage === 1"
                  @click="goPrev"
                  aria-label="Previous page"
                >
                  &lt;
                </button>

                <button
                  v-for="i in visiblePages"
                  :key="i"
                  class="pagination-btn"
                  :class="{ active: i === tagCurrentPage }"
                  @click="tagCurrentPage = i"
                  :aria-label="`Go to page ${i}`"
                  :aria-current="i === tagCurrentPage ? 'page' : 'false'"
                >
                  {{ i }}
                </button>

                <button
                  class="pagination-btn"
                  :disabled="tagCurrentPage === totalPages"
                  @click="goNext"
                  aria-label="Next page"
                >
                  &gt;
                </button>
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
 * Purpose: Intent-tag list page for one dataset (search, pagination, import/export, tag delete).
 * Used by: Route `/datasets/:name` (data list).
 * Created for: Keep dataset-level intent navigation and bulk actions separate from Dataform.
 */
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageTitle from "../components/ui/AppPageTitle.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import {
  deleteDatasetIntentByTagApi,
  exportDatasetByNameApi,
  fetchDataListSearchSuggestionsApi,
  fetchDatasetByNameApi,
  importDatasetApi,
  previewDatasetImportApi,
  fetchDatasetIntentTagsApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  buildImportRequestParams,
  buildImportSuccessSummaryMessage,
} from "../composables/importPreviewSummary";
import {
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
import { parsePositiveInt } from "../composables/numberParsing";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { getDataListStateStorageKey } from "../composables/storageKeys";
import {
  readSessionStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
// router: Router instance used for navigation actions.
const router = useRouter();
// route: Current route object (params/query/path info).
const route = useRoute();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog } = useAppDialog();

// dbName: Local state/helper used by this page.
const dbName = String(route.params.name ?? "");

// Base dataset/tag state + UI refs for menus and search.
const dbDetail = ref({});
// rawData: Reactive state bound to template behavior.
const rawData = ref([]);
// intentSearchBoxRef: Reactive state bound to template behavior.
const intentSearchBoxRef = ref(null);
// intentSearchModeMenuRef: Reactive state bound to template behavior.
const intentSearchModeMenuRef = ref(null);
// dataListSearchHelpRef: Reactive state bound to template behavior.
const dataListSearchHelpRef = ref(null);
// datalistExportMenuRef: Reactive state bound to template behavior.
const datalistExportMenuRef = ref(null);
// datalistFileInputRef: Reactive state bound to template behavior.
const datalistFileInputRef = ref(null);
// showIntentSearchSuggestions: Reactive state bound to template behavior.
const showIntentSearchSuggestions = ref(false);
// intentSearchSuggestions: Reactive state bound to template behavior.
const intentSearchSuggestions = ref([]);
// activeIntentSuggestionIndex: Reactive state bound to template behavior.
const activeIntentSuggestionIndex = ref(-1);
// intentSearchSuggestionRequestId: Reactive state bound to template behavior.
const intentSearchSuggestionRequestId = ref(0);
// isIntentSearchSuggestionLoading: Reactive state bound to template behavior.
const isIntentSearchSuggestionLoading = ref(false);
// isIntentSearchFocused: Reactive state bound to template behavior.
const isIntentSearchFocused = ref(false);
// isIntentSearchModeMenuOpen: Reactive state bound to template behavior.
const isIntentSearchModeMenuOpen = ref(false);
// isDataListSearchHelpOpen: Reactive state bound to template behavior.
const isDataListSearchHelpOpen = ref(false);
// isExportMenuOpen: Reactive state bound to template behavior.
const isExportMenuOpen = ref(false);
// isImporting: Reactive state bound to template behavior.
const isImporting = ref(false);
// isExporting: Reactive state bound to template behavior.
const isExporting = ref(false);
// supportedImportFormats: Constant options/config data for this page.
const supportedImportFormats = ["json", "xlsx", "csv"];
// supportedExportFormats: Constant options/config data for this page.
const supportedExportFormats = ["json", "xlsx", "csv"];
// intentSearchDebounceTimer: Local state/helper used by this page.
let intentSearchDebounceTimer = null;

// Search mode: intent tag search or pattern search.
const intentSearchModeOptions = [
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

// toggleDataListSearchHelp: Helper function used by this page.
const toggleDataListSearchHelp = () => {
  isDataListSearchHelpOpen.value = !isDataListSearchHelpOpen.value;
  if (isDataListSearchHelpOpen.value) {
    isIntentSearchModeMenuOpen.value = false;
  }
};

// Local string helpers used for search ranking and suggestion rendering.
const normalizeSearchText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

// getFileExtension: Helper function used by this page.
const getFileExtension = (fileName) => {
  const normalizedName = String(fileName || "").trim();
  const lastDotIndex = normalizedName.lastIndexOf(".");
  if (lastDotIndex < 0) {
    return "";
  }
  return normalizedName
    .slice(lastDotIndex + 1)
    .trim()
    .toLowerCase();
};

// getFileNameWithoutExtension: Helper function used by this page.
const getFileNameWithoutExtension = (fileName) => {
  const normalizedName = String(fileName || "").trim();
  if (!normalizedName) {
    return "";
  }
  const lastDotIndex = normalizedName.lastIndexOf(".");
  if (lastDotIndex <= 0) {
    return normalizedName;
  }
  return normalizedName.slice(0, lastDotIndex).trim();
};

// normalizeDatasetIdentifier: Helper function used by this page.
const normalizeDatasetIdentifier = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

// truncateText: Helper function used by this page.
const truncateText = (value, maxLength = 72) => {
  const text = String(value ?? "").trim();
  if (!text) {
    return "";
  }
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3)}...`;
};

// buildListStateStorageKey: Helper function used by this page.
const buildListStateStorageKey = () => getDataListStateStorageKey(dbName);

// Persist/restore page state (query, page, mode, focused tag) across navigation.
const readStoredListState = () => {
  const parsed = readSessionStorageJson(buildListStateStorageKey(), {});
  if (!parsed || typeof parsed !== "object") {
    return {};
  }
  return parsed;
};

// storedListState: Local value/helper used by this page.
const storedListState = readStoredListState();
// routePageQuery: Local value/helper used by this page.
const routePageQuery = parsePositiveInt(route.query.page);
// routeSearchQuery: Local value/helper used by this page.
const routeSearchQuery =
  typeof route.query.search === "string" ? route.query.search : "";
// routeSearchModeQuery: Local value/helper used by this page.
const routeSearchModeQuery =
  typeof route.query.searchMode === "string" ? route.query.searchMode : "";
// routeFocusTagQuery: Local value/helper used by this page.
const routeFocusTagQuery =
  typeof route.query.focusTag === "string" ? route.query.focusTag : "";

// getResolvedSearchMode: Helper function used by this page.
const getResolvedSearchMode = () => {
  const routeMode = String(routeSearchModeQuery || "")
    .trim()
    .toLowerCase();
  if (routeMode === "intent" || routeMode === "pattern") {
    return routeMode;
  }

  const storedMode = String(storedListState.searchMode ?? "")
    .trim()
    .toLowerCase();
  if (storedMode === "intent" || storedMode === "pattern") {
    return storedMode;
  }

  return "intent";
};

// focusedIntentTag: Reactive state bound to template behavior.
const focusedIntentTag = ref(String(routeFocusTagQuery || "").trim());
// isFocusedIntentActive: Reactive state bound to template behavior.
const isFocusedIntentActive = ref(Boolean(focusedIntentTag.value));
// intentRowRefs: Reactive state bound to template behavior.
const intentRowRefs = ref({});
// focusedIntentHighlightTimer: Local state/helper used by this page.
let focusedIntentHighlightTimer = null;

// DOM ref registry allows scroll-to-intent behavior after search/enter.
const setIntentRowRef = (tag, element) => {
  const key = normalizeSearchText(tag);
  if (!key) {
    return;
  }

  if (element) {
    intentRowRefs.value[key] = element;
    return;
  }

  delete intentRowRefs.value[key];
};

// isFocusedIntentTag: Helper function used by this page.
const isFocusedIntentTag = (tag) =>
  isFocusedIntentActive.value &&
  normalizeSearchText(tag) === normalizeSearchText(focusedIntentTag.value);

// clearFocusedIntentTimer: Helper function used by this page.
const clearFocusedIntentTimer = () => {
  if (!focusedIntentHighlightTimer) {
    return;
  }
  clearTimeout(focusedIntentHighlightTimer);
  focusedIntentHighlightTimer = null;
};

// startFocusedIntentTimer: Helper function used by this page.
const startFocusedIntentTimer = () => {
  if (!focusedIntentTag.value) {
    isFocusedIntentActive.value = false;
    return;
  }

  isFocusedIntentActive.value = true;
  clearFocusedIntentTimer();
  focusedIntentHighlightTimer = setTimeout(() => {
    isFocusedIntentActive.value = false;
    focusedIntentHighlightTimer = null;
  }, 3000);
};

// alignFocusedIntentRow: Async helper function used by this page.
const alignFocusedIntentRow = async () => {
  const normalizedFocusTag = normalizeSearchText(focusedIntentTag.value);
  if (!normalizedFocusTag || rawData.value.length === 0) {
    return;
  }

  const targetIndex = rawData.value.findIndex(
    (tag) => normalizeSearchText(tag) === normalizedFocusTag,
  );
  if (targetIndex < 0) {
    return;
  }

  const targetPage = Math.floor(targetIndex / tagsPerPage) + 1;
  if (tagCurrentPage.value !== targetPage) {
    tagCurrentPage.value = targetPage;
  }

  await nextTick();
  const targetRow = intentRowRefs.value[normalizedFocusTag];
  if (targetRow && typeof targetRow.scrollIntoView === "function") {
    targetRow.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
};

// Fetch dataset metadata + intent tag list from backend.
const loadDataListData = async () => {
  try {
    // Destructured helpers/state imported from a composable or utility.
    const [tagResponse, datasetResponse] = await Promise.all([
      fetchDatasetIntentTagsApi(dbName),
      fetchDatasetByNameApi(dbName),
    ]);
    const datasetPayload = (() => {
      const payload =
        datasetResponse?.data?.data ?? datasetResponse?.data ?? {};
      return payload && typeof payload === "object" ? payload : {};
    })();
    const rawTagList = Array.isArray(tagResponse?.data?.data)
      ? tagResponse.data.data
      : [];
    const tagList = rawTagList
      .map((item) => {
        if (typeof item === "string" || typeof item === "number") {
          return String(item).trim();
        }
        if (item && typeof item === "object") {
          return String(item.tag ?? item.name ?? item.intent ?? "").trim();
        }
        return "";
      })
      .filter(Boolean);

    rawData.value = tagList;
    dbDetail.value = datasetPayload;
    await alignFocusedIntentRow();
    startFocusedIntentTimer();
  } catch (error) {
    rawData.value = [];
    dbDetail.value = {
      name: dbName,
      description: "",
    };
    await alertDialog(
      getApiErrorMessage(
        error,
        "Failed to load dataset details. Please try again.",
      ),
      {
        title: "Dataset",
        variant: "error",
      },
    );
  }
};

onMounted(() => {
  void loadDataListData();
});

onUnmounted(() => {
  clearIntentSearchDebounce();
  clearFocusedIntentTimer();
});

// Search + pagination state.
const tagsPerPage = 10;
// tagCurrentPage: Reactive state bound to template behavior.
const tagCurrentPage = ref(
  routePageQuery ?? parsePositiveInt(storedListState.page) ?? 1,
);
// maxVisiblePages: Local value/helper used by this page.
const maxVisiblePages = 3;
// tagSearchQuery: Reactive state bound to template behavior.
const tagSearchQuery = ref(
  routeSearchQuery || String(storedListState.search ?? ""),
);
// intentSearchMode: Reactive state bound to template behavior.
const intentSearchMode = ref(getResolvedSearchMode());

// selectedIntentSearchMode: Computed value derived from reactive state.
const selectedIntentSearchMode = computed(() => {
  const found = intentSearchModeOptions.find(
    (option) => option.value === intentSearchMode.value,
  );
  return found || intentSearchModeOptions[0];
});

// intentSearchPlaceholder: Computed value derived from reactive state.
const intentSearchPlaceholder = computed(
  () => selectedIntentSearchMode.value.placeholder,
);

// intentSearchAriaLabel: Computed value derived from reactive state.
const intentSearchAriaLabel = computed(
  () => selectedIntentSearchMode.value.ariaLabel,
);

// showIntentSearchPopup: Computed value derived from reactive state.
const showIntentSearchPopup = computed(() => {
  if (!showIntentSearchSuggestions.value) {
    return false;
  }
  if (intentSearchSuggestions.value.length > 0) {
    return true;
  }
  return Boolean(String(tagSearchQuery.value || "").trim());
});

// mapDataListSearchSuggestionFromBackend: Helper function used by this page.
const mapDataListSearchSuggestionFromBackend = (rawItem) => {
  if (!rawItem || typeof rawItem !== "object") {
    return null;
  }

  const kind = String(rawItem.kind || "")
    .trim()
    .toLowerCase();
  const tag = String(rawItem.tag ?? rawItem.tag_name ?? "").trim();
  const pattern = String(rawItem.pattern ?? "").trim();
  if (!tag) {
    return null;
  }

  if (kind === "pattern" && pattern) {
    return {
      kind: "pattern",
      tag,
      pattern,
      primary: truncateText(pattern, 96),
      secondary: `Dataset: ${dbName} | Intent: ${tag}`,
    };
  }

  return {
    kind: "intent",
    tag,
    pattern: "",
    primary: tag,
    secondary: `Dataset: ${dbName}`,
  };
};

// focusIntentTagInTable: Async helper function used by this page.
const focusIntentTagInTable = async (tag) => {
  const normalizedTag = String(tag ?? "").trim();
  if (!normalizedTag) {
    return;
  }

  closeIntentSearchSuggestions();
  tagSearchQuery.value = "";
  focusedIntentTag.value = normalizedTag;
  isFocusedIntentActive.value = true;
  await alignFocusedIntentRow();
  startFocusedIntentTimer();
};

// clearIntentSearchDebounce: Helper function used by this page.
const clearIntentSearchDebounce = () => {
  if (!intentSearchDebounceTimer) {
    return;
  }
  clearTimeout(intentSearchDebounceTimer);
  intentSearchDebounceTimer = null;
};

// scheduleIntentSearchSuggestionsRefresh: Helper function used by this page.
const scheduleIntentSearchSuggestionsRefresh = (delayMs = 180) => {
  clearIntentSearchDebounce();
  intentSearchDebounceTimer = window.setTimeout(
    () => {
      intentSearchDebounceTimer = null;
      void refreshIntentSearchSuggestions();
    },
    Math.max(0, Number(delayMs) || 0),
  );
};

// toggleIntentSearchModeMenu: Helper function used by this page.
const toggleIntentSearchModeMenu = () => {
  isIntentSearchModeMenuOpen.value = !isIntentSearchModeMenuOpen.value;
  if (isIntentSearchModeMenuOpen.value) {
    isDataListSearchHelpOpen.value = false;
    closeIntentSearchSuggestions();
    isExportMenuOpen.value = false;
  }
};

// triggerImportDataset: Helper function used by this page.
const triggerImportDataset = () => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  const input = datalistFileInputRef.value;
  if (!input) {
    return;
  }
  input.value = "";
  input.click();
};

// toggleExportMenu: Helper function used by this page.
const toggleExportMenu = () => {
  if (isExporting.value || isImporting.value) {
    return;
  }
  isExportMenuOpen.value = !isExportMenuOpen.value;
  if (isExportMenuOpen.value) {
    isDataListSearchHelpOpen.value = false;
    isIntentSearchModeMenuOpen.value = false;
    closeIntentSearchSuggestions();
  }
};

// handleImportFileSelected: Async helper function used by this page.
const handleImportFileSelected = async (event) => {
  const input = event?.target;
  const file = input?.files?.[0];
  if (!file) {
    return;
  }

  const datasetName = String(dbDetail.value?.name || dbName || "").trim();
  if (!datasetName) {
    await alertDialog("Dataset name is missing. Please reload and try again.", {
      title: "Import Dataset",
      variant: "warning",
    });
    return;
  }

  const detectedFormat = getFileExtension(file.name);
  if (!supportedImportFormats.includes(detectedFormat)) {
    await alertDialog("Unsupported file type. Please use JSON, CSV, or XLSX.", {
      title: "Import Dataset",
      variant: "warning",
    });
    if (input) {
      input.value = "";
    }
    return;
  }

  const fileNameWithoutExtension = getFileNameWithoutExtension(file.name);
  if (
    normalizeDatasetIdentifier(fileNameWithoutExtension) !==
    normalizeDatasetIdentifier(datasetName)
  ) {
    await alertDialog(
      `File name "${fileNameWithoutExtension}" does not match current dataset "${datasetName}". Please use the matching dataset file.`,
      {
        title: "Import Dataset",
        variant: "warning",
      },
    );
    if (input) {
      input.value = "";
    }
    return;
  }

  let importFile = file;
  if (detectedFormat === "json") {
    try {
      importFile = await normalizeJsonImportFileForDatasetName({
        file,
        datasetName,
      });
    } catch {
      await alertDialog(
        "Invalid JSON file. Please check file content and try again.",
        {
          title: "Import Dataset",
          variant: "error",
        },
      );
      if (input) {
        input.value = "";
      }
      return;
    }
  }

  const confirmedUpdate = await confirmDialog(
    `Are you sure you want to update dataset "${datasetName}"?`,
    {
      title: "Import Dataset",
      variant: "warning",
      confirmText: "Update",
      cancelText: "Cancel",
    },
  );
  if (!confirmedUpdate) {
    if (input) {
      input.value = "";
    }
    return;
  }
  const targetDatasetName = datasetName;
  let previewPayload = null;
  try {
    previewPayload = await previewDatasetImportPayload({
      file: importFile,
      datasetName: targetDatasetName,
      format: detectedFormat,
      importMode: "update_existing",
      previewApi: previewDatasetImportApi,
    });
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
      if (input) {
        input.value = "";
      }
      return;
    }
    console.warn(
      "Import preview failed on DataList; continue with direct update import.",
      error,
    );
  }

  isImporting.value = true;
  try {
    const formData = new FormData();
    formData.append("file", importFile);
    formData.append("dataset_name", targetDatasetName);

    const response = await importDatasetApi(formData, {
      params: buildImportRequestParams({
        datasetName: targetDatasetName,
        format: detectedFormat,
        importMode: "update_existing",
      }),
    });

    await loadDataListData();
    const successMessageParts = [
      response?.data?.message ||
        `Dataset "${targetDatasetName}" imported successfully.`,
    ];
    const successSummary = buildImportSuccessSummaryMessage(previewPayload);
    if (successSummary) {
      successMessageParts.push(successSummary);
    }
    await alertDialog(successMessageParts.join("\n\n"), {
      title: "Import Dataset",
      variant: "success",
    });
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, "Dataset import failed. Please try again."),
      {
        title: "Import Dataset",
        variant: "error",
      },
    );
  } finally {
    isImporting.value = false;
    if (input) {
      input.value = "";
    }
  }
};

// handleExportDataset: Async helper function used by this page.
const handleExportDataset = async (format = "json") => {
  if (isExporting.value) {
    return;
  }

  const normalizedFormat = supportedExportFormats.includes(format)
    ? format
    : "json";
  const datasetName = String(dbDetail.value?.name || dbName || "").trim();
  if (!datasetName) {
    await alertDialog("Dataset name is missing. Please reload and try again.", {
      title: "Export Dataset",
      variant: "warning",
    });
    return;
  }

  const exportLabel =
    normalizedFormat === "xlsx" ? "Excel" : normalizedFormat.toUpperCase();
  const confirmed = await confirmDialog(
    `Export "${datasetName}" as ${exportLabel}?`,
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
  try {
    const response = await exportDatasetByNameApi(
      datasetName,
      normalizedFormat,
      {
        responseType: "blob",
      },
    );

    const fallbackFileName = `${sanitizeDownloadFileStem(datasetName)}.${normalizedFormat}`;
    const fileName =
      extractFileNameFromContentDisposition(
        response?.headers?.["content-disposition"],
      ) || fallbackFileName;
    const mimeType =
      String(response?.headers?.["content-type"] || "").trim() ||
      getDatasetFileMimeType(normalizedFormat);

    const downloadPayload =
      normalizedFormat === "json"
        ? await normalizeJsonExportPayloadWithoutDatasetInfo(response.data)
        : response.data;

    triggerBrowserDownload(fileName, downloadPayload, mimeType);
  } catch (error) {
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
};

// chooseExportFormat: Async helper function used by this page.
const chooseExportFormat = async (format) => {
  isExportMenuOpen.value = false;
  await handleExportDataset(format);
};

// selectIntentSearchMode: Helper function used by this page.
const selectIntentSearchMode = (nextMode) => {
  const normalizedNextMode = String(nextMode || "")
    .trim()
    .toLowerCase();
  if (normalizedNextMode !== "intent" && normalizedNextMode !== "pattern") {
    return;
  }

  intentSearchMode.value = normalizedNextMode;
  isIntentSearchModeMenuOpen.value = false;
  if (isIntentSearchFocused.value) {
    showIntentSearchSuggestions.value = true;
    scheduleIntentSearchSuggestionsRefresh(0);
  } else {
    closeIntentSearchSuggestions();
  }
};

// refreshIntentSearchSuggestions: Async helper function used by this page.
const refreshIntentSearchSuggestions = async () => {
  const requestId = ++intentSearchSuggestionRequestId.value;
  const queryText = String(tagSearchQuery.value || "").trim();
  if (!queryText) {
    intentSearchSuggestions.value = [];
    activeIntentSuggestionIndex.value = -1;
    isIntentSearchSuggestionLoading.value = false;
    return;
  }

  isIntentSearchSuggestionLoading.value = true;
  try {
    const response = await fetchDataListSearchSuggestionsApi(
      dbName,
      queryText,
      intentSearchMode.value,
      80,
      { timeout: 12000 },
    );
    if (requestId !== intentSearchSuggestionRequestId.value) {
      return;
    }
    const suggestions = Array.isArray(response?.data?.data)
      ? response.data.data
      : [];
    intentSearchSuggestions.value = suggestions
      .map((item) => mapDataListSearchSuggestionFromBackend(item))
      .filter(Boolean);
    activeIntentSuggestionIndex.value =
      intentSearchSuggestions.value.length > 0 ? 0 : -1;
  } catch {
    if (requestId !== intentSearchSuggestionRequestId.value) {
      return;
    }
    intentSearchSuggestions.value = [];
    activeIntentSuggestionIndex.value = -1;
  } finally {
    if (requestId !== intentSearchSuggestionRequestId.value) {
      return;
    }
    isIntentSearchSuggestionLoading.value = false;
  }
};

// closeIntentSearchSuggestions: Helper function used by this page.
const closeIntentSearchSuggestions = () => {
  clearIntentSearchDebounce();
  showIntentSearchSuggestions.value = false;
  activeIntentSuggestionIndex.value = -1;
  isIntentSearchSuggestionLoading.value = false;
  intentSearchSuggestionRequestId.value += 1;
};

// openIntentSearchSuggestions: Helper function used by this page.
const openIntentSearchSuggestions = () => {
  isIntentSearchFocused.value = true;
  isIntentSearchModeMenuOpen.value = false;
  isDataListSearchHelpOpen.value = false;
  showIntentSearchSuggestions.value = true;
  scheduleIntentSearchSuggestionsRefresh(0);
};

// handleIntentSearchBlur: Helper function used by this page.
const handleIntentSearchBlur = () => {
  isIntentSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = intentSearchBoxRef.value;
    const modeMenu = intentSearchModeMenuRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    if (modeMenu && modeMenu.contains(document.activeElement)) {
      return;
    }
    closeIntentSearchSuggestions();
  }, 110);
};

// selectIntentSearchSuggestion: Helper function used by this page.
const selectIntentSearchSuggestion = (item) => {
  if (!item || !item.tag) {
    return;
  }

  if (item.kind === "pattern") {
    openTagModal(dbName, item.tag, {
      jumpPattern: String(item.pattern ?? tagSearchQuery.value ?? "").trim(),
      searchText: String(item.pattern ?? tagSearchQuery.value ?? "").trim(),
    });
    closeIntentSearchSuggestions();
    return;
  }

  void focusIntentTagInTable(item.tag);
};

// moveIntentSuggestion: Helper function used by this page.
const moveIntentSuggestion = (direction) => {
  if (!showIntentSearchSuggestions.value) {
    showIntentSearchSuggestions.value = true;
  }
  const total = intentSearchSuggestions.value.length;
  if (total === 0) {
    return;
  }

  const currentIndex = activeIntentSuggestionIndex.value;
  if (direction > 0) {
    activeIntentSuggestionIndex.value =
      currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    return;
  }

  activeIntentSuggestionIndex.value =
    currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
};

// handleIntentSearchEnter: Async helper function used by this page.
const handleIntentSearchEnter = async () => {
  if (
    showIntentSearchSuggestions.value &&
    intentSearchSuggestions.value.length > 0
  ) {
    const targetIndex =
      activeIntentSuggestionIndex.value >= 0
        ? activeIntentSuggestionIndex.value
        : 0;
    const selected = intentSearchSuggestions.value[targetIndex];
    if (selected) {
      selectIntentSearchSuggestion(selected);
      return;
    }
  }

  const queryText = String(tagSearchQuery.value || "").trim();
  if (!queryText) {
    closeIntentSearchSuggestions();
    return;
  }

  await refreshIntentSearchSuggestions();
  if (intentSearchSuggestions.value.length > 0) {
    selectIntentSearchSuggestion(intentSearchSuggestions.value[0]);
    return;
  }

  closeIntentSearchSuggestions();
};

// filteredTags: Computed value derived from reactive state.
const filteredTags = computed(() => {
  // Keep table list stable: search is used for jump/suggestions only.
  return rawData.value;
});

// totalPages: Computed value derived from reactive state.
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredTags.value.length / tagsPerPage)),
);

// startIndex: Computed value derived from reactive state.
const startIndex = computed(() => {
  const currentPage = Math.min(tagCurrentPage.value, totalPages.value); // clamp
  return (currentPage - 1) * tagsPerPage;
});
// endIndex: Computed value derived from reactive state.
const endIndex = computed(() => startIndex.value + tagsPerPage);

// paginatedTags: Computed value derived from reactive state.
const paginatedTags = computed(() =>
  filteredTags.value.slice(startIndex.value, endIndex.value),
);

// startItem: Computed value derived from reactive state.
const startItem = computed(() =>
  filteredTags.value.length > 0 ? startIndex.value + 1 : 0,
);
// endItem: Computed value derived from reactive state.
const endItem = computed(() =>
  Math.min(endIndex.value, filteredTags.value.length),
);

// Compute the sliding window of visible pages
const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = tagCurrentPage.value;
  // State/helper used by this page.
  let start, end;

  if (total <= maxVisiblePages) {
    start = 1;
    end = total;
  } else {
    const buffer = Math.floor(maxVisiblePages / 2);
    if (current - buffer <= 1) {
      start = 1;
      end = maxVisiblePages;
    } else if (current + buffer >= total) {
      start = total - maxVisiblePages + 1;
      end = total;
    } else {
      start = current - buffer;
      end = current + buffer;
    }
  }

  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// Methods for previous/next buttons
function goPrev() {
  if (tagCurrentPage.value > 1) tagCurrentPage.value--;
}
// goNext: Function handling page workflow.
function goNext() {
  if (tagCurrentPage.value < totalPages.value) tagCurrentPage.value++;
}

// buildListQuery: Helper function used by this page.
const buildListQuery = () => {
  const query = {};
  const page = Math.max(1, parsePositiveInt(tagCurrentPage.value) ?? 1);
  if (page > 1) {
    query.page = String(page);
  }

  const search = String(tagSearchQuery.value ?? "").trim();
  if (search) {
    query.search = search;
  }

  const mode = String(intentSearchMode.value || "intent")
    .trim()
    .toLowerCase();
  if (mode === "pattern") {
    query.searchMode = "pattern";
  }

  return query;
};

// persistListState: Helper function used by this page.
const persistListState = () => {
  writeSessionStorageJson(buildListStateStorageKey(), {
    page: tagCurrentPage.value,
    search: tagSearchQuery.value,
    searchMode: intentSearchMode.value,
  });
};

// syncListStateToRoute: Helper function used by this page.
const syncListStateToRoute = () => {
  const nextQuery = buildListQuery();
  const currentPageQuery =
    typeof route.query.page === "string" ? route.query.page : "";
  const currentSearchQuery =
    typeof route.query.search === "string" ? route.query.search : "";
  const currentSearchModeQuery =
    typeof route.query.searchMode === "string" ? route.query.searchMode : "";
  const nextPageQuery =
    typeof nextQuery.page === "string" ? nextQuery.page : "";
  const nextSearchQuery =
    typeof nextQuery.search === "string" ? nextQuery.search : "";
  const nextSearchModeQuery =
    typeof nextQuery.searchMode === "string" ? nextQuery.searchMode : "";

  if (
    currentPageQuery === nextPageQuery &&
    currentSearchQuery === nextSearchQuery &&
    currentSearchModeQuery === nextSearchModeQuery
  ) {
    return;
  }

  router
    .replace({
      path: route.path,
      query: nextQuery,
    })
    .catch(() => {
      // Ignore duplicate navigation.
    });
};

watch(totalPages, (pages) => {
  if (tagCurrentPage.value > pages) {
    tagCurrentPage.value = pages;
  }
  if (tagCurrentPage.value < 1) {
    tagCurrentPage.value = 1;
  }
});

watch([tagCurrentPage, tagSearchQuery, intentSearchMode], () => {
  persistListState();
  syncListStateToRoute();
  if (isIntentSearchFocused.value) {
    showIntentSearchSuggestions.value = true;
    scheduleIntentSearchSuggestionsRefresh();
  }
});

// Handle all "click outside" logic for search suggestions in the data list page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (
    isIntentSearchModeMenuOpen.value &&
    !intentSearchModeMenuRef.value?.contains(target)
  ) {
    isIntentSearchModeMenuOpen.value = false;
  }
  if (
    isDataListSearchHelpOpen.value &&
    !dataListSearchHelpRef.value?.contains(target)
  ) {
    isDataListSearchHelpOpen.value = false;
  }

  if (
    isExportMenuOpen.value &&
    !datalistExportMenuRef.value?.contains(target)
  ) {
    isExportMenuOpen.value = false;
  }

  // 1. Intent Search Suggestions
  if (
    showIntentSearchSuggestions.value &&
    !intentSearchBoxRef.value?.contains(target)
  ) {
    isIntentSearchFocused.value = false;
    closeIntentSearchSuggestions();
  }
});

// openTagModal: Function handling page workflow.
function openTagModal(dbName, tagName = null, options = {}) {
  const jumpPattern = String(options?.jumpPattern ?? "").trim();
  const searchText = String(options?.searchText ?? "").trim();
  const query = {
    ...buildListQuery(),
  };

  if (searchText) {
    query.search = searchText;
  }

  if (jumpPattern) {
    query.jumpPattern = jumpPattern;
  }

  router.push({
    name: "dataForm",
    params: {
      dbName,
      tag: tagName ?? undefined,
    },
    query,
  });
}
// handleDeleteTag: Async function handling page workflow.
async function handleDeleteTag(tagName) {
  const confirmed = await confirmDialog(
    `Are you sure you want to delete the tag "${tagName}"?`,
    {
      title: "Delete Intent",
      variant: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    const response = await deleteDatasetIntentByTagApi(dbName, tagName);
    if (response.status === 200) {
      await alertDialog(
        response.data.message || "Intent deleted successfully.",
        {
          title: "Delete Intent",
          variant: "success",
        },
      );
      rawData.value = rawData.value.filter((d) => d !== tagName);
    } else {
      await alertDialog("Failed to delete tag. Please try again.", {
        title: "Delete Intent",
        variant: "error",
      });
    }
  } catch (error) {
    if (error?.response?.status === 404) {
      await alertDialog("Tag not found or already deleted.", {
        title: "Delete Intent",
        variant: "warning",
      });
      rawData.value = rawData.value.filter((d) => d !== tagName);
      return;
    }
    console.error("Failed to delete tag:", error);
    await alertDialog(
      getApiErrorMessage(error, "Failed to delete tag. Please try again."),
      {
        title: "Delete Intent",
        variant: "error",
      },
    );
  }
}
// goBack: Helper function used by this page.
const goBack = () => {
  router.push("/");
};
</script>

<style scoped src="../styles/DataList.css"></style>
