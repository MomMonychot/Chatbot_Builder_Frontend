<!-- File: src/views/DataList.vue | Purpose: Intent list page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          container-class="app-page-header app-page-header--title-centered datalist-page-header"
          left-class="app-page-header-left datalist-page-header-left"
          right-class="app-page-header-right datalist-top-actions-right datalist-page-header-right"
          title-class="app-page-title app-page-title--centered datalist-page-title"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="isEditingDatasetTitle ? '' : dbDetail.name"
          :title-tooltip="isEditingDatasetTitle ? '' : dbDetail.name"
          :show-info="false"
          :info-aria-label="t('page.information')"
          :info-title="t('dataListPage.infoTitle')"
          :info-lines="[
            t('dataListPage.pageInfo1'),
            t('dataListPage.pageInfo2'),
            t('dataListPage.pageInfo3'),
          ]"
          :show-back-button="true"
          @back="goBack"
        >
          <template #title-extra>
            <div class="datalist-title-rename" @click.stop>
              <button
                v-if="!isEditingDatasetTitle"
                type="button"
                class="datalist-title-edit-button"
                :aria-label="t('common.rename')"
                :title="t('common.rename')"
                @click.stop="startDatasetTitleEdit"
              >
                <AppIcon name="edit" />
              </button>
              <input
                v-else
                ref="datasetTitleInputRef"
                v-model="datasetTitleDraft"
                :size="
                  getStandardInlineRenameInputSize(
                    datasetTitleDraft,
                    dbDetail.name || currentDatasetName,
                  )
                "
                class="datalist-title-edit-input"
                type="text"
                :aria-label="t('common.rename')"
                @click.stop
                @blur="cancelDatasetTitleEdit"
                @keydown.enter.prevent="saveDatasetTitle"
                @keydown.esc.prevent="cancelDatasetTitleEdit"
              />
            </div>
          </template>
          <template #right>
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
                :title="t('dataListPage.importSupportTooltip')"
                @click.stop="triggerImportDataset"
              >
                {{ isImporting ? t("common.importing") : t("common.import") }}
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
                {{ isExporting ? t("common.exporting") : t("common.export") }}
                <AppIcon name="export" />
              </button>
              <div v-if="isExportMenuOpen" class="datalist-export-options">
                <button
                  type="button"
                  class="datalist-export-option"
                  :disabled="isExporting"
                  @click.stop="chooseExportFormat('json')"
                >
                  {{ t("common.json") }}
                </button>
                <button
                  type="button"
                  class="datalist-export-option"
                  :disabled="isExporting"
                  @click.stop="chooseExportFormat('xlsx')"
                >
                  {{ t("common.excel") }}
                </button>
                <button
                  type="button"
                  class="datalist-export-option"
                  :disabled="isExporting"
                  @click.stop="chooseExportFormat('csv')"
                >
                  {{ t("common.csv") }}
                </button>
              </div>
            </div>

          </template>
        </AppPageHeader>
        <div class="content-wrapper">
          <div class="data-list-page">
            <section class="data-list-section-card description-container">
              <header class="data-list-section-header data-list-section-header--compact">
                <h2 class="description-top">{{ t("dataListPage.datasetDescription") }}</h2>
              </header>
              <div
                class="data-list-description-body"
                :class="{
                  'is-editing': isEditingDatasetDescription,
                  'is-editable': !isEditingDatasetDescription,
                  'is-empty': !String(dbDetail.description || '').trim(),
                }"
                :role="isEditingDatasetDescription ? undefined : 'button'"
                :tabindex="isEditingDatasetDescription ? undefined : 0"
                :aria-label="
                  isEditingDatasetDescription
                    ? undefined
                    : t('dataListPage.datasetDescription')
                "
                @click="!isEditingDatasetDescription && startDatasetDescriptionEdit()"
                @keydown.enter="handleDatasetDescriptionKeydown"
                @keydown.space="handleDatasetDescriptionKeydown"
              >
                <p
                  v-if="!isEditingDatasetDescription"
                  class="description data-list-description-copy"
                  :class="{
                    'is-placeholder': !String(dbDetail.description || '').trim(),
                  }"
                >
                  {{
                    String(dbDetail.description || "").trim() ||
                    t("datasetPage.modal.descriptionPlaceholder")
                  }}
                </p>
                <textarea
                  v-else
                  ref="datasetDescriptionTextareaRef"
                  v-model="datasetDescriptionDraft"
                  class="data-list-description-editor"
                  rows="5"
                  :placeholder="t('datasetPage.modal.descriptionPlaceholder')"
                  @keydown.esc.prevent="cancelDatasetDescriptionEdit"
                ></textarea>
              </div>
              <div
                v-if="isEditingDatasetDescription"
                class="data-list-description-actions"
              >
                <button
                  type="button"
                  class="secondary-action-button compact"
                  :disabled="isSavingDatasetDescription"
                  @click="cancelDatasetDescriptionEdit"
                >
                  {{ t("common.cancel") }}
                </button>
                <button
                  type="button"
                  class="primary-action-button compact"
                  :disabled="isSavingDatasetDescription"
                  @click="saveDatasetDescription"
                >
                  {{
                    isSavingDatasetDescription
                      ? t("datasetPage.modal.saving")
                      : t("common.save")
                  }}
                </button>
              </div>
            </section>

            <section class="data-list-section-card data-list-intents-section">
              <header class="data-list-section-header datalist-page-actions">
                <h2 class="description-top">{{ t("dataListPage.intentsManagement") }}</h2>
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
                            <AppIcon name="chevron-down" />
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
                              <AppIcon
                                name="check"
                                :class="{
                                  visible: option.value === intentSearchMode,
                                }"
                              />
                            </button>
                          </div>
                        </div>

                        <HeaderSearchField
                          v-model="tagSearchQuery"
                          borderless
                          :aria-label="intentSearchAriaLabel"
                          :placeholder="intentSearchPlaceholder"
                          :show-leading-icon="false"
                          :show-trailing-search-button="true"
                          :trailing-button-aria-label="t('dataListPage.searchIntentsAria')"
                          @search-click="handleIntentSearchEnter"
                          @focus="openIntentSearchSuggestions"
                          @blur="handleIntentSearchBlur"
                          @escape="closeIntentSearchSuggestions"
                          @arrow-down="moveIntentSuggestion(1)"
                          @arrow-up="moveIntentSuggestion(-1)"
                          @enter="handleIntentSearchEnter"
                        />
                      </div>
                      <button
                        type="button"
                        class="primary-action-button datalist-add-intent-trigger"
                        @click="openTagModal(currentDatasetName)"
                      >
                        {{ t("dataListPage.addNewIntent") }}
                      </button>
                    </div>

                    <div v-if="showIntentSearchPopup" class="datalist-search-popup">
                      <div
                        v-if="isIntentSearchSuggestionLoading"
                        class="datalist-search-popup-state"
                      >
                        {{ t("dataListPage.searching") }}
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
                        <span
                          v-if="String(item.secondary || '').trim()"
                          class="datalist-search-popup-secondary"
                        >{{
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
                        {{ t("dataListPage.noMatchesFound") }}
                      </div>
                    </div>
                  </div>
                </div>
              </header>

              <div class="table-responsive">
                <DataTable
                  class="data-table prime-data-table"
                  :value="paginatedTagRows"
                  data-key="tag"
                  :row-class="getTagRowClass"
                >
                  <Column field="tag">
                    <template #header>
                      <button
                        type="button"
                        class="data-table-sort-button"
                        :class="{ 'is-active': isIntentSortFieldActive('tag') }"
                        :aria-label="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.intent'),
                            'tag',
                          )
                        "
                        :title="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.intent'),
                            'tag',
                          )
                        "
                        @click="toggleIntentTableSort('tag')"
                      >
                        <span class="data-table-sort-label">{{
                          t("dataListPage.table.intent")
                        }}</span>
                        <AppIcon
                          :name="getIntentSortIconName('tag')"
                          class="data-table-sort-icon"
                          :class="{ 'is-visible': isIntentSortFieldActive('tag') }"
                        />
                      </button>
                    </template>
                    <template #body="{ data }">
                      <span
                        class="intent-cell"
                        :ref="(el) => setIntentRowRef(data.tag, el)"
                        @click="openTagModal(currentDatasetName, data.tag)"
                      >
                        {{ data.tag }}
                      </span>
                    </template>
                  </Column>
                  <Column
                    field="createdAtRaw"
                    :header-style="{ textAlign: 'center' }"
                    :body-style="{ textAlign: 'center' }"
                  >
                    <template #header>
                      <button
                        type="button"
                        class="data-table-sort-button data-table-sort-button--centered"
                        :class="{
                          'is-active': isIntentSortFieldActive('createdAtRaw'),
                        }"
                        :aria-label="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.created'),
                            'createdAtRaw',
                          )
                        "
                        :title="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.created'),
                            'createdAtRaw',
                          )
                        "
                        @click="toggleIntentTableSort('createdAtRaw')"
                      >
                        <span class="data-table-sort-label">{{
                          t("dataListPage.table.created")
                        }}</span>
                        <AppIcon
                          :name="getIntentSortIconName('createdAtRaw')"
                          class="data-table-sort-icon"
                          :class="{
                            'is-visible': isIntentSortFieldActive('createdAtRaw'),
                          }"
                        />
                      </button>
                    </template>
                    <template #body="{ data }">
                      <span class="intent-meta-cell">
                        {{ formatIntentTimestamp(data.createdAtRaw) }}
                      </span>
                    </template>
                  </Column>
                  <Column
                    field="updatedAtRaw"
                    :header-style="{ textAlign: 'center' }"
                    :body-style="{ textAlign: 'center' }"
                  >
                    <template #header>
                      <button
                        type="button"
                        class="data-table-sort-button data-table-sort-button--centered"
                        :class="{
                          'is-active': isIntentSortFieldActive('updatedAtRaw'),
                        }"
                        :aria-label="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.updated'),
                            'updatedAtRaw',
                          )
                        "
                        :title="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.updated'),
                            'updatedAtRaw',
                          )
                        "
                        @click="toggleIntentTableSort('updatedAtRaw')"
                      >
                        <span class="data-table-sort-label">{{
                          t("dataListPage.table.updated")
                        }}</span>
                        <AppIcon
                          :name="getIntentSortIconName('updatedAtRaw')"
                          class="data-table-sort-icon"
                          :class="{
                            'is-visible': isIntentSortFieldActive('updatedAtRaw'),
                          }"
                        />
                      </button>
                    </template>
                    <template #body="{ data }">
                      <span class="intent-meta-cell">
                        {{ formatIntentTimestamp(data.updatedAtRaw) }}
                      </span>
                    </template>
                  </Column>
                  <Column
                    field="createdBy"
                    :header-style="{ textAlign: 'center' }"
                    :body-style="{ textAlign: 'center' }"
                  >
                    <template #header>
                      <button
                        type="button"
                        class="data-table-sort-button data-table-sort-button--centered"
                        :class="{
                          'is-active': isIntentSortFieldActive('createdBy'),
                        }"
                        :aria-label="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.createdBy'),
                            'createdBy',
                          )
                        "
                        :title="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.createdBy'),
                            'createdBy',
                          )
                        "
                        @click="toggleIntentTableSort('createdBy')"
                      >
                        <span class="data-table-sort-label">{{
                          t("dataListPage.table.createdBy")
                        }}</span>
                        <AppIcon
                          :name="getIntentSortIconName('createdBy')"
                          class="data-table-sort-icon"
                          :class="{
                            'is-visible': isIntentSortFieldActive('createdBy'),
                          }"
                        />
                      </button>
                    </template>
                    <template #body="{ data }">
                      <span class="intent-meta-cell">
                        {{ formatIntentMetaValue(data.createdBy) }}
                      </span>
                    </template>
                  </Column>
                  <Column
                    field="updatedBy"
                    :header-style="{ textAlign: 'center' }"
                    :body-style="{ textAlign: 'center' }"
                  >
                    <template #header>
                      <button
                        type="button"
                        class="data-table-sort-button data-table-sort-button--centered"
                        :class="{
                          'is-active': isIntentSortFieldActive('updatedBy'),
                        }"
                        :aria-label="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.updatedBy'),
                            'updatedBy',
                          )
                        "
                        :title="
                          getIntentColumnSortLabel(
                            t('dataListPage.table.updatedBy'),
                            'updatedBy',
                          )
                        "
                        @click="toggleIntentTableSort('updatedBy')"
                      >
                        <span class="data-table-sort-label">{{
                          t("dataListPage.table.updatedBy")
                        }}</span>
                        <AppIcon
                          :name="getIntentSortIconName('updatedBy')"
                          class="data-table-sort-icon"
                          :class="{
                            'is-visible': isIntentSortFieldActive('updatedBy'),
                          }"
                        />
                      </button>
                    </template>
                    <template #body="{ data }">
                      <span class="intent-meta-cell">
                        {{ formatIntentMetaValue(data.updatedBy) }}
                      </span>
                    </template>
                  </Column>
                  <Column
                    :header="t('dataListPage.table.action')"
                    class="table-actions-column"
                    :header-style="{ width: '1%', textAlign: 'center' }"
                    :body-style="{ textAlign: 'center' }"
                  >
                    <template #body="{ data }">
                      <div class="table-actions compact-icon-actions">
                        <AppIconActionButton
                          icon="edit"
                          @click="openTagModal(currentDatasetName, data.tag)"
                          :aria-label="t('dataListPage.actions.editIntent', { tag: data.tag })"
                        />
                        <AppIconActionButton
                          icon="delete"
                          variant="delete"
                          @click="handleDeleteTag(data.tag)"
                          :aria-label="t('dataListPage.actions.deleteIntent', { tag: data.tag })"
                        />
                      </div>
                    </template>
                  </Column>
                  <template #empty>
                    {{ t("dataListPage.table.noTags") }}
                  </template>
                </DataTable>
              </div>

              <div id="tag-pagination-controls" class="pagination-controls">
                <span>
                  {{
                    t("dataListPage.table.showingResults", {
                      start: startItem,
                      end: endItem,
                      total: filteredTags.length,
                    })
                  }}
                </span>

                <Paginator
                  v-if="totalPages > 1"
                  class="prime-paginator"
                  :first="startIndex"
                  :rows="tagsPerPage"
                  :total-records="filteredTags.length"
                  :page-link-size="3"
                  template="PrevPageLink PageLinks NextPageLink"
                  @page="onTagPageChange"
                />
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
 * Purpose: Intent-tag list page for one dataset (search, pagination, import/export, tag delete).
 * Used by: Route `/datasets/:name` (data list).
 * Created for: Keep dataset-level intent navigation and bulk actions separate from Dataform.
 */
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useRouter, useRoute, onBeforeRouteLeave } from "vue-router";
import { useI18n } from "vue-i18n";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Paginator from "primevue/paginator";
import {
  deleteDatasetIntentByTagApi,
  exportDatasetByNameApi,
  fetchDataListSearchSuggestionsApi,
  fetchDatasetByNameApi,
  importDatasetApi,
  previewDatasetImportApi,
  fetchDatasetIntentTagsApi,
  updateDatasetByNameApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  buildImportRequestParams,
  buildImportSuccessSummaryMessage,
} from "../composables/importPreviewSummary";
import { getStandardInlineRenameInputSize } from "../composables/inlineRename";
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
const { t, locale } = useI18n();

// currentDatasetName: Reactive state bound to route params for the current dataset.
const currentDatasetName = computed(() => String(route.params.name ?? ""));
const currentDatasetId = computed(() => parsePositiveInt(route.query.datasetId));

const buildDatasetApiConfig = () => {
  const datasetId = currentDatasetId.value;
  if (!datasetId) {
    return {};
  }
  return {
    params: {
      dataset_id: datasetId,
    },
  };
};

// Base dataset/tag state + UI refs for menus and search.
const dbDetail = ref({});
// rawData: Reactive state bound to template behavior.
const rawData = ref([]);
const isEditingDatasetTitle = ref(false);
const datasetTitleDraft = ref("");
const isSavingDatasetTitle = ref(false);
const datasetTitleInputRef = ref(null);
// isEditingDatasetDescription: Reactive state bound to template behavior.
const isEditingDatasetDescription = ref(false);
// datasetDescriptionDraft: Reactive state bound to template behavior.
const datasetDescriptionDraft = ref("");
// isSavingDatasetDescription: Reactive state bound to template behavior.
const isSavingDatasetDescription = ref(false);
// datasetDescriptionTextareaRef: Reactive state bound to template behavior.
const datasetDescriptionTextareaRef = ref(null);
// intentSearchBoxRef: Reactive state bound to template behavior.
const intentSearchBoxRef = ref(null);
// intentSearchModeMenuRef: Reactive state bound to template behavior.
const intentSearchModeMenuRef = ref(null);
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
const intentSearchModeOptions = computed(() => [
  {
    value: "intent",
    label: t("dataListPage.searchMode.intent"),
    placeholder: t("dataListPage.searchMode.intentPlaceholder"),
    ariaLabel: t("dataListPage.searchMode.intentAria"),
  },
  {
    value: "pattern",
    label: t("dataListPage.searchMode.pattern"),
    placeholder: t("dataListPage.searchMode.patternPlaceholder"),
    ariaLabel: t("dataListPage.searchMode.patternAria"),
  },
]);

// Local string helpers used for search ranking and suggestion rendering.
const normalizeSearchText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const buildIntentRow = (item) => {
  if (item && typeof item === "object" && !Array.isArray(item)) {
    const tag = String(item.tag ?? item.name ?? item.intent ?? "").trim();
    return {
      tag,
      createdAtRaw: String(
        item.created_at ?? item.createdAt ?? item.created ?? "",
      ).trim(),
      updatedAtRaw: String(
        item.updated_at ??
          item.updatedAt ??
          item.last_update ??
          item.updated ??
          "",
      ).trim(),
      createdBy: String(
        item.created_by ?? item.createdBy ?? item.creator ?? "",
      ).trim(),
      updatedBy: String(
        item.updated_by ?? item.updatedBy ?? item.updater ?? "",
      ).trim(),
    };
  }

  return {
    tag: String(item ?? "").trim(),
    createdAtRaw: "",
    updatedAtRaw: "",
    createdBy: "",
    updatedBy: "",
  };
};

const getUiLocaleTag = () =>
  String(locale.value || "").toLowerCase() === "km" ? "km-KH" : "en-US";

const formatIntentTimestamp = (value) => {
  const normalized = String(value || "").trim();
  if (!normalized) {
    return "-";
  }

  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return normalized;
  }

  return new Intl.DateTimeFormat(getUiLocaleTag(), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};

const formatIntentMetaValue = (value) => {
  const normalized = String(value || "").trim();
  return normalized || "-";
};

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
const buildListStateStorageKey = () =>
  getDataListStateStorageKey(
    `${currentDatasetName.value}:${String(currentDatasetId.value || "")}`,
  );

// Persist/restore page state (page, mode, focused tag) across navigation.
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
// routeSearchModeQuery: Local value/helper used by this page.
const routeSearchModeQuery =
  typeof route.query.searchMode === "string" ? route.query.searchMode : "";
// routeSortQuery: Local value/helper used by this page.
const routeSortQuery =
  typeof route.query.sort === "string" ? route.query.sort : "";
// routeSortFieldQuery: Local value/helper used by this page.
const routeSortFieldQuery =
  typeof route.query.sortField === "string" ? route.query.sortField : "";
// routeFocusTagQuery: Local value/helper used by this page.
const routeFocusTagQuery =
  typeof route.query.focusTag === "string" ? route.query.focusTag : "";

const INTENT_SORT_FIELDS = [
  "tag",
  "createdAtRaw",
  "updatedAtRaw",
  "createdBy",
  "updatedBy",
];

const normalizeIntentSortField = (value) => {
  const normalizedField = String(value || "").trim();
  return INTENT_SORT_FIELDS.includes(normalizedField) ? normalizedField : "";
};

const isIntentDateSortField = (field) =>
  field === "createdAtRaw" || field === "updatedAtRaw";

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

// getResolvedSortOrder: Helper function used by this page.
const getResolvedSortOrder = () => {
  const routeSort = String(routeSortQuery || "")
    .trim()
    .toLowerCase();
  if (routeSort === "asc" || routeSort === "desc") {
    return routeSort;
  }

  const storedSort = String(storedListState.sortOrder ?? "")
    .trim()
    .toLowerCase();
  if (storedSort === "asc" || storedSort === "desc") {
    return storedSort;
  }

  return "asc";
};

// getResolvedSortField: Helper function used by this page.
const getResolvedSortField = () => {
  const routeSortField = normalizeIntentSortField(routeSortFieldQuery);
  if (routeSortField) {
    return routeSortField;
  }

  const storedSortField = normalizeIntentSortField(storedListState.sortField);
  if (storedSortField) {
    return storedSortField;
  }

  return "tag";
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

const getTagRowClass = (rowData) =>
  isFocusedIntentTag(rowData?.tag) ? "intent-row-focus" : "";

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

  const targetIndex = filteredTags.value.findIndex(
    (tagRow) => normalizeSearchText(tagRow?.tag) === normalizedFocusTag,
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
      fetchDatasetIntentTagsApi(
        currentDatasetName.value,
        buildDatasetApiConfig(),
      ),
      fetchDatasetByNameApi(
        currentDatasetName.value,
        buildDatasetApiConfig(),
      ),
    ]);
    const datasetPayload = (() => {
      const payload =
        datasetResponse?.data?.data ?? datasetResponse?.data ?? {};
      return payload && typeof payload === "object" ? payload : {};
    })();
    const rawTagList = Array.isArray(tagResponse?.data?.data)
      ? tagResponse.data.data
      : [];
    const tagList = rawTagList.map((item) => buildIntentRow(item)).filter((item) => item.tag);
    rawData.value = tagList;
    dbDetail.value = datasetPayload;
    await alignFocusedIntentRow();
    startFocusedIntentTimer();
  } catch (error) {
    rawData.value = [];
    dbDetail.value = {
      name: currentDatasetName.value,
      description: "",
    };
    await alertDialog(
      getApiErrorMessage(
        error,
        t("dataListPage.dialogs.loadFailed"),
      ),
      {
        title: t("dataListPage.dialogs.datasetTitle"),
        variant: "error",
      },
    );
  }
};

const startDatasetDescriptionEdit = async () => {
  datasetDescriptionDraft.value = String(dbDetail.value?.description || "");
  isEditingDatasetDescription.value = true;
  await nextTick();
  if (datasetDescriptionTextareaRef.value instanceof HTMLTextAreaElement) {
    datasetDescriptionTextareaRef.value.focus();
    datasetDescriptionTextareaRef.value.select();
  }
};

const startDatasetTitleEdit = async () => {
  if (isSavingDatasetTitle.value) {
    return;
  }

  datasetTitleDraft.value = String(
    dbDetail.value?.name || currentDatasetName.value || "",
  );
  isEditingDatasetTitle.value = true;
  await nextTick();
  if (datasetTitleInputRef.value instanceof HTMLInputElement) {
    datasetTitleInputRef.value.focus();
    datasetTitleInputRef.value.select();
  }
};

const cancelDatasetTitleEdit = (force = false) => {
  if (isSavingDatasetTitle.value && !force) {
    return;
  }

  isEditingDatasetTitle.value = false;
  datasetTitleDraft.value = "";
};

const saveDatasetTitle = async () => {
  if (isSavingDatasetTitle.value) {
    return;
  }

  const sourceName = String(currentDatasetName.value || "").trim();
  const normalizedDatasetName = String(datasetTitleDraft.value || "").trim();

  if (!normalizedDatasetName) {
    await alertDialog(t("datasetPage.dialogs.nameRequired"), {
      title: t("dataListPage.dialogs.datasetTitle"),
      variant: "warning",
    });
    await nextTick();
    if (datasetTitleInputRef.value instanceof HTMLInputElement) {
      datasetTitleInputRef.value.focus();
      datasetTitleInputRef.value.select();
    }
    return;
  }

  if (!sourceName) {
    await alertDialog(t("datasetPage.dialogs.nameInvalid"), {
      title: t("dataListPage.dialogs.datasetTitle"),
      variant: "warning",
    });
    return;
  }

  if (normalizedDatasetName === String(dbDetail.value?.name || "").trim()) {
    cancelDatasetTitleEdit();
    return;
  }

  isSavingDatasetTitle.value = true;
  try {
    await updateDatasetByNameApi(
      sourceName,
      {
        name: normalizedDatasetName,
        description: String(dbDetail.value?.description || ""),
      },
      buildDatasetApiConfig(),
    );

    dbDetail.value = {
      ...dbDetail.value,
      name: normalizedDatasetName,
    };
    cancelDatasetTitleEdit(true);

    await router.replace({
      name: route.name || "dataList",
      params: {
        ...route.params,
        name: normalizedDatasetName,
      },
      query: {
        ...route.query,
      },
    });
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.saveFailed")),
      {
        title: t("dataListPage.dialogs.datasetTitle"),
        variant: "error",
      },
    );
    await nextTick();
    if (datasetTitleInputRef.value instanceof HTMLInputElement) {
      datasetTitleInputRef.value.focus();
      datasetTitleInputRef.value.select();
    }
  } finally {
    isSavingDatasetTitle.value = false;
  }
};

const cancelDatasetDescriptionEdit = (force = false) => {
  if (isSavingDatasetDescription.value && !force) {
    return;
  }
  isEditingDatasetDescription.value = false;
  datasetDescriptionDraft.value = "";
};

const handleDatasetDescriptionKeydown = (event) => {
  if (
    isEditingDatasetDescription.value ||
    event.target !== event.currentTarget
  ) {
    return;
  }

  event.preventDefault();
  startDatasetDescriptionEdit();
};

const saveDatasetDescription = async () => {
  if (isSavingDatasetDescription.value) {
    return;
  }

  const sourceName = String(currentDatasetName.value || "").trim();
  const normalizedDescription = String(datasetDescriptionDraft.value || "").trim();

  if (!sourceName) {
    await alertDialog(t("datasetPage.dialogs.nameInvalid"), {
      title: t("datasetPage.dialogs.datasetTitle"),
      variant: "warning",
    });
    return;
  }

  if (normalizedDescription === String(dbDetail.value?.description || "").trim()) {
    cancelDatasetDescriptionEdit();
    return;
  }

  const confirmed = await confirmDialog(
    t("dataListPage.dialogs.descriptionSaveConfirm", {
      dataset: sourceName,
    }),
    {
      title: t("dataListPage.dialogs.datasetTitle"),
      variant: "warning",
      confirmText: t("common.save"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  isSavingDatasetDescription.value = true;
  try {
    await updateDatasetByNameApi(
      sourceName,
      {
        name: sourceName,
        description: normalizedDescription,
      },
      buildDatasetApiConfig(),
    );

    dbDetail.value = {
      ...dbDetail.value,
      description: normalizedDescription,
    };
    cancelDatasetDescriptionEdit(true);
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.saveFailed")),
      {
        title: t("datasetPage.dialogs.datasetTitle"),
        variant: "error",
      },
    );
    await nextTick();
    if (datasetDescriptionTextareaRef.value instanceof HTMLTextAreaElement) {
      datasetDescriptionTextareaRef.value.focus();
      datasetDescriptionTextareaRef.value.select();
    }
  } finally {
    isSavingDatasetDescription.value = false;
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
// tagSearchQuery: Reactive state bound to template behavior.
const tagSearchQuery = ref("");
// intentSearchMode: Reactive state bound to template behavior.
const intentSearchMode = ref(getResolvedSearchMode());
// intentSortField: Reactive state bound to template behavior.
const intentSortField = ref(getResolvedSortField());
// intentSortOrder: Reactive state bound to template behavior.
const intentSortOrder = ref(getResolvedSortOrder());

// selectedIntentSearchMode: Computed value derived from reactive state.
const selectedIntentSearchMode = computed(() => {
  const found = intentSearchModeOptions.value.find(
    (option) => option.value === intentSearchMode.value,
  );
  return found || intentSearchModeOptions.value[0];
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
      secondary: t("dataListPage.suggestions.patternSecondary", {
        tag,
      }),
    };
  }

  return {
    kind: "intent",
    tag,
    pattern: "",
    primary: tag,
    secondary: "",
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

  const datasetName = String(
    dbDetail.value?.name || currentDatasetName.value || "",
  ).trim();
  if (!datasetName) {
    await alertDialog(t("dataListPage.dialogs.missingDatasetName"), {
      title: t("dataListPage.dialogs.importTitle"),
      variant: "warning",
    });
    return;
  }

  const detectedFormat = getFileExtension(file.name);
  if (!supportedImportFormats.includes(detectedFormat)) {
    await alertDialog(t("dataListPage.dialogs.unsupportedFileType"), {
      title: t("dataListPage.dialogs.importTitle"),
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
      t("dataListPage.dialogs.fileNameMismatch", {
        fileName: fileNameWithoutExtension,
        dataset: datasetName,
      }),
      {
        title: t("dataListPage.dialogs.importTitle"),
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
      await alertDialog(t("dataListPage.dialogs.invalidJson"), {
        title: t("dataListPage.dialogs.importTitle"),
        variant: "error",
      });
      if (input) {
        input.value = "";
      }
      return;
    }
  }

  const confirmedUpdate = await confirmDialog(
    t("dataListPage.dialogs.updateConfirm", { dataset: datasetName }),
    {
      title: t("dataListPage.dialogs.importTitle"),
      variant: "warning",
      confirmText: t("common.update"),
      cancelText: t("common.cancel"),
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
      previewApi: (formData, config = {}) =>
        previewDatasetImportApi(formData, {
          ...buildDatasetApiConfig(),
          ...config,
          params: {
            ...(buildDatasetApiConfig().params || {}),
            ...(config.params || {}),
          },
        }),
    });
  } catch (error) {
    if (error?.response) {
      await alertDialog(
        getApiErrorMessage(
          error,
          t("dataListPage.dialogs.importPreviewFailed"),
        ),
        {
          title: t("dataListPage.dialogs.importTitle"),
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
        ...buildDatasetApiConfig().params,
      }),
    });

    await loadDataListData();
    const successMessageParts = [
      response?.data?.message ||
        t("dataListPage.dialogs.importSuccess", { dataset: targetDatasetName }),
    ];
    const successSummary = buildImportSuccessSummaryMessage(previewPayload);
    if (successSummary) {
      successMessageParts.push(successSummary);
    }
    await alertDialog(successMessageParts.join("\n\n"), {
      title: t("dataListPage.dialogs.importTitle"),
      variant: "success",
    });
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, t("dataListPage.dialogs.importFailed")),
      {
        title: t("dataListPage.dialogs.importTitle"),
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
  const datasetName = String(
    dbDetail.value?.name || currentDatasetName.value || "",
  ).trim();
  if (!datasetName) {
    await alertDialog(t("dataListPage.dialogs.missingDatasetName"), {
      title: t("dataListPage.dialogs.exportTitle"),
      variant: "warning",
    });
    return;
  }

  const exportLabel =
    normalizedFormat === "xlsx" ? t("common.excel") : normalizedFormat.toUpperCase();
  const confirmed = await confirmDialog(
    t("dataListPage.dialogs.exportConfirm", {
      dataset: datasetName,
      format: exportLabel,
    }),
    {
      title: t("dataListPage.dialogs.exportTitle"),
      variant: "warning",
      confirmText: t("common.export"),
      cancelText: t("common.cancel"),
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
        ...buildDatasetApiConfig(),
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
      getApiErrorMessage(error, t("dataListPage.dialogs.exportFailed")),
      {
        title: t("dataListPage.dialogs.exportTitle"),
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

const isIntentSortFieldActive = (field) =>
  intentSortField.value === normalizeIntentSortField(field);

const getIntentSortIconName = (field) => {
  if (!isIntentSortFieldActive(field)) {
    return "sort-ascending";
  }

  return intentSortOrder.value === "desc"
    ? "sort-descending"
    : "sort-ascending";
};

const getIntentColumnSortLabel = (label, field) => {
  const normalizedLabel = String(label || "").trim();
  if (!isIntentSortFieldActive(field)) {
    return normalizedLabel;
  }

  if (isIntentDateSortField(field)) {
    return `${normalizedLabel}: ${t(
      intentSortOrder.value === "desc"
        ? "dataListPage.sort.newest"
        : "dataListPage.sort.oldest",
    )}`;
  }

  return `${normalizedLabel}: ${t(
    intentSortOrder.value === "desc"
      ? "dataListPage.sort.desc"
      : "dataListPage.sort.asc",
  )}`;
};

const toggleIntentTableSort = (field) => {
  const normalizedField = normalizeIntentSortField(field);
  if (!normalizedField) {
    return;
  }

  if (intentSortField.value === normalizedField) {
    intentSortOrder.value = intentSortOrder.value === "desc" ? "asc" : "desc";
  } else {
    intentSortField.value = normalizedField;
    intentSortOrder.value = isIntentDateSortField(normalizedField)
      ? "desc"
      : "asc";
  }

  tagCurrentPage.value = 1;
  void alignFocusedIntentRow();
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
      currentDatasetName.value,
      queryText,
      intentSearchMode.value,
      80,
      {
        ...buildDatasetApiConfig(),
        timeout: 12000,
      },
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
    if (requestId === intentSearchSuggestionRequestId.value) {
      isIntentSearchSuggestionLoading.value = false;
    }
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
    openTagModal(currentDatasetName.value, item.tag, {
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
  // Search remains for jump/suggestions only.
  return [...rawData.value].sort((left, right) => {
    const currentField = normalizeIntentSortField(intentSortField.value) || "tag";
    let comparison;

    if (currentField === "createdAtRaw" || currentField === "updatedAtRaw") {
      const leftTimestamp = Date.parse(String(left?.[currentField] ?? "").trim());
      const rightTimestamp = Date.parse(String(right?.[currentField] ?? "").trim());
      const hasLeftTimestamp = Number.isFinite(leftTimestamp);
      const hasRightTimestamp = Number.isFinite(rightTimestamp);

      if (hasLeftTimestamp && hasRightTimestamp) {
        comparison = leftTimestamp - rightTimestamp;
      } else if (hasLeftTimestamp) {
        comparison = 1;
      } else if (hasRightTimestamp) {
        comparison = -1;
      } else {
        comparison = String(left?.[currentField] ?? "").localeCompare(
          String(right?.[currentField] ?? ""),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          },
        );
      }
    } else {
      comparison = String(left?.[currentField] ?? "").localeCompare(
        String(right?.[currentField] ?? ""),
        undefined,
        {
          numeric: true,
          sensitivity: "base",
        },
      );
    }

    if (comparison === 0 && currentField !== "tag") {
      comparison = String(left?.tag ?? "").localeCompare(
        String(right?.tag ?? ""),
        undefined,
        {
          numeric: true,
          sensitivity: "base",
        },
      );
    }

    return intentSortOrder.value === "desc" ? comparison * -1 : comparison;
  });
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

const paginatedTagRows = computed(() => paginatedTags.value);

// onTagPageChange: Function handling paginator page workflow.
const onTagPageChange = (event) => {
  const pageIndex = Number(event?.page);
  if (!Number.isFinite(pageIndex) || pageIndex < 0) {
    return;
  }
  tagCurrentPage.value = pageIndex + 1;
};

// startItem: Computed value derived from reactive state.
const startItem = computed(() =>
  filteredTags.value.length > 0 ? startIndex.value + 1 : 0,
);
// endItem: Computed value derived from reactive state.
const endItem = computed(() =>
  Math.min(endIndex.value, filteredTags.value.length),
);

// buildListQuery: Helper function used by this page.
const buildListQuery = () => {
  const query = {};
  if (currentDatasetId.value) {
    query.datasetId = String(currentDatasetId.value);
  }
  const page = Math.max(1, parsePositiveInt(tagCurrentPage.value) ?? 1);
  if (page > 1) {
    query.page = String(page);
  }

  const mode = String(intentSearchMode.value || "intent")
    .trim()
    .toLowerCase();
  if (mode === "pattern") {
    query.searchMode = "pattern";
  }

  const sort = String(intentSortOrder.value || "asc")
    .trim()
    .toLowerCase();
  if (sort === "desc") {
    query.sort = "desc";
  }

  const sortField = normalizeIntentSortField(intentSortField.value);
  if (sortField && sortField !== "tag") {
    query.sortField = sortField;
  }

  return query;
};

// persistListState: Helper function used by this page.
const persistListState = () => {
  writeSessionStorageJson(buildListStateStorageKey(), {
    page: tagCurrentPage.value,
    searchMode: intentSearchMode.value,
    sortField: intentSortField.value,
    sortOrder: intentSortOrder.value,
  });
};

// syncListStateToRoute: Helper function used by this page.
const syncListStateToRoute = () => {
  const nextQuery = buildListQuery();
  const currentPageQuery =
    typeof route.query.page === "string" ? route.query.page : "";
  const currentSearchModeQuery =
    typeof route.query.searchMode === "string" ? route.query.searchMode : "";
  const currentSortQuery =
    typeof route.query.sort === "string" ? route.query.sort : "";
  const currentSortFieldQuery =
    typeof route.query.sortField === "string" ? route.query.sortField : "";
  const nextPageQuery =
    typeof nextQuery.page === "string" ? nextQuery.page : "";
  const nextSearchModeQuery =
    typeof nextQuery.searchMode === "string" ? nextQuery.searchMode : "";
  const nextSortQuery =
    typeof nextQuery.sort === "string" ? nextQuery.sort : "";
  const nextSortFieldQuery =
    typeof nextQuery.sortField === "string" ? nextQuery.sortField : "";

  if (
    currentPageQuery === nextPageQuery &&
    currentSearchModeQuery === nextSearchModeQuery &&
    currentSortQuery === nextSortQuery &&
    currentSortFieldQuery === nextSortFieldQuery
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

watch(
  [
    tagCurrentPage,
    tagSearchQuery,
    intentSearchMode,
    intentSortField,
    intentSortOrder,
  ],
  () => {
    persistListState();
    syncListStateToRoute();
    if (isIntentSearchFocused.value) {
      showIntentSearchSuggestions.value = true;
      scheduleIntentSearchSuggestionsRefresh();
    }
  },
);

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
  const query = {
    ...buildListQuery(),
  };

  if (jumpPattern) {
    query.jumpPattern = jumpPattern;
  }

  router.push({
    name: "dataForm",
    params: {
      dbName,
      tag: tagName ?? undefined,
    },
    query: {
      ...query,
      ...(currentDatasetId.value ? { datasetId: String(currentDatasetId.value) } : {}),
    },
  });
}
// handleDeleteTag: Async function handling page workflow.
async function handleDeleteTag(tagName) {
  const confirmed = await confirmDialog(
    t("dataListPage.dialogs.deleteConfirm", { tag: tagName }),
    {
      title: t("dataListPage.dialogs.deleteTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    const response = await deleteDatasetIntentByTagApi(
      currentDatasetName.value,
      tagName,
      buildDatasetApiConfig(),
    );
    if (response.status === 200) {
      await alertDialog(
        response.data.message || t("dataListPage.dialogs.deleteSuccess"),
        {
          title: t("dataListPage.dialogs.deleteTitle"),
          variant: "success",
        },
      );
      rawData.value = rawData.value.filter((d) => d?.tag !== tagName);
    } else {
      await alertDialog(t("dataListPage.dialogs.deleteFailed"), {
        title: t("dataListPage.dialogs.deleteTitle"),
        variant: "error",
      });
    }
  } catch (error) {
    if (error?.response?.status === 404) {
      await alertDialog(t("dataListPage.dialogs.deleteMissing"), {
        title: t("dataListPage.dialogs.deleteTitle"),
        variant: "warning",
      });
      rawData.value = rawData.value.filter((d) => d?.tag !== tagName);
      return;
    }
    console.error("Failed to delete tag:", error);
    await alertDialog(
      getApiErrorMessage(error, t("dataListPage.dialogs.deleteFailed")),
      {
        title: t("dataListPage.dialogs.deleteTitle"),
        variant: "error",
      },
    );
  }
}
// goBack: Helper function used by this page.
const goBack = () => {
  router.push({ name: "data" });
};

onBeforeRouteLeave(() => {
  // Keep DataList search temporary; do not carry it to next navigation.
  tagSearchQuery.value = "";
  closeIntentSearchSuggestions();
  persistListState();
});
</script>

<style scoped src="../styles/DataList.css"></style>
