<!-- File: src/views/Dataset.vue | Purpose: Dataset management page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div
        class="main-container"
        :class="{
          'export-menu-open':
            Boolean(activeExportMenuKey) ||
            Boolean(activeDatasetTableActionMenuKey),
        }"
      >
        <AppPageHeader
          :container-class="['app-page-header', 'dataset-page-header']"
          left-class="app-page-header-left"
          right-class="app-page-header-right"
          title-class="app-page-title app-page-title--flush page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="t('datasetPage.pageTitle')"
          :info-aria-label="t('page.information')"
          :info-title="t('datasetPage.pageTitle')"
          :info-lines="[
            t('datasetPage.pageInfo1'),
            t('datasetPage.pageInfo2'),
            t('datasetPage.pageInfo3'),
          ]"
        >
          <template #right>
            <button
              id="add-new-dataset-btn"
              class="add-dataset-button green-700"
              :aria-label="t('datasetPage.createDataset')"
              @click="addnewDataset"
            >
              {{ t("datasetPage.createDataset") }}
            </button>
          </template>
        </AppPageHeader>
        <div
          class="content-wrapper"
          :class="{
            'export-menu-open':
              Boolean(activeExportMenuKey) ||
              Boolean(activeDatasetTableActionMenuKey),
          }"
        >
          <section class="dataset-controls-panel">
            <div class="btn-container">
              <div class="dataset-header-controls-group">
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
                          <AppIcon name="chevron-down" />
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
                            <AppIcon
                              name="check"
                              :class="{
                                visible: option.value === datasetSearchMode,
                              }"
                            />
                          </button>
                        </div>
                      </div>

                      <HeaderSearchField
                        v-model="datasetSearchQuery"
                        borderless
                        :aria-label="datasetSearchAriaLabel"
                        :placeholder="datasetSearchPlaceholder"
                        :disabled="isDeepSearchingDatasets"
                        :show-leading-icon="false"
                        :show-trailing-search-button="true"
                        :trailing-button-aria-label="t('datasetPage.searchDatasetAria')"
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
                      {{ t("datasetPage.searchPopup.searching") }}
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
                      <span
                        v-if="String(item.secondary || '').trim()"
                        class="dataset-search-popup-secondary"
                      >{{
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
                      {{ t("common.noMatchesFound") }}
                    </div>
                  </div>
                </div>
                <div class="file-menu-wrapper merge-dataset-wrapper" @click.stop>
                  <button
                    class="model-action-button action menu-toggle import-support-tooltip merge-dataset-action"
                    :data-tooltip="t('datasetPage.merge.action')"
                    :disabled="
                      isImporting ||
                      isExporting ||
                      isLoading ||
                      !hasMergeDatasetPairAvailable
                    "
                    @click.stop="openMergeDatasetModal"
                  >
                    {{ t("datasetPage.merge.shortAction") }}
                    <AppIcon name="merge" />
                  </button>
                </div>
                <div
                  class="dataset-view-mode-toggle"
                  role="tablist"
                  :aria-label="t('datasetPage.viewMode.label')"
                >
                  <button
                    v-for="option in datasetViewModeOptions"
                    :key="`dataset-view-mode-${option.value}`"
                    type="button"
                    class="dataset-view-mode-button"
                    :class="{ active: option.value === datasetViewMode }"
                    role="tab"
                    :aria-selected="String(option.value === datasetViewMode)"
                    :aria-label="option.label"
                    :title="option.label"
                    @click="setDatasetViewMode(option.value)"
                  >
                    <AppIcon :name="option.icon" />
                    <span class="sr-only">{{ option.label }}</span>
                  </button>
                </div>
                <div ref="templateMenuRef" class="file-menu-wrapper" @click.stop>
                  <button
                    class="model-action-button action menu-toggle"
                    :disabled="isImporting || isExporting"
                    @click.stop="toggleTemplateMenu"
                  >
                    {{ t("datasetPage.template") }}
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
                      {{ t("common.json") }}
                    </button>
                    <button
                      class="file-menu-item"
                      :disabled="isImporting || isExporting"
                      @click.stop="downloadTemplateFile('xlsx')"
                    >
                      {{ t("common.excel") }}
                    </button>
                  </div>
                </div>
                <div class="file-menu-wrapper import-menu-wrapper" @click.stop>
                  <button
                    class="model-action-button action menu-toggle import-support-tooltip"
                    :data-tooltip="t('datasetPage.importSupportTooltip')"
                    :disabled="isImporting || isExporting"
                    @click.stop="triggerImportDataset"
                  >
                    {{ isImporting ? t("common.importing") : t("common.import") }}
                    <AppIcon name="import" />
                  </button>
                </div>
                <input
                  ref="datasetFileInputRef"
                  type="file"
                  accept=".json,.xlsx"
                  class="visually-hidden"
                  @change="handleImportDataset"
                />
              </div>
            </div>
          </section>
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
                {{ t("datasetPage.emptyState") }}
              </div>
              <div
                v-else-if="sortedFilteredDatasets.length === 0"
                class="empty-trained-models-message"
              >
                {{ datasetSearchEmptyMessage }}
              </div>
              <div
                v-else-if="datasetViewMode === 'list'"
                class="dataset-tabbed-browser"
              >
                <div
                  v-if="datasetOrganizationTabOptions.length > 0"
                  class="page-segmented-tabs-wrap dataset-org-tabs-wrap"
                >
                  <AppSegmentedTabs
                    v-model="activeDatasetOrganizationTabKey"
                    :aria-label="t('userAccessPage.table.organization')"
                    :options="datasetOrganizationTabOptions"
                    root-class="dataset-organization-tabs"
                  />
                </div>
                <section
                  v-if="activeDatasetOrganizationTab"
                  class="dataset-tab-panel dataset-tab-panel--table"
                >
                  <header class="dataset-tab-panel-head">
                    <div class="dataset-tab-panel-copy">
                      <h2>{{ activeDatasetOrganizationTab.title }}</h2>
                    </div>
                    <span class="dataset-group-count">
                      {{
                        formatLocalizedNumber(
                          activeDatasetOrganizationTab.items.length,
                        )
                      }}
                    </span>
                  </header>
                  <div
                    v-if="activeDatasetOrganizationTab.items.length === 0"
                    class="empty-trained-models-message dataset-tab-panel-empty"
                  >
                    {{ t("datasetPage.noDatasetsToDisplay") }}
                  </div>
                  <div v-else class="dataset-table-shell dataset-table-shell--tabbed">
                    <div
                      class="table-responsive dataset-table-wrap"
                      :class="{
                        'menu-open':
                          Boolean(activeExportMenuKey) ||
                          Boolean(activeDatasetTableActionMenuKey),
                      }"
                    >
                      <DataTable
                        class="data-table prime-data-table dataset-table"
                        :class="{
                          'dataset-table--with-organization':
                            showDatasetTableOrganizationColumn,
                        }"
                        :value="paginatedDatasetTableRows"
                        data-key="id"
                        :row-class="getDatasetTableRowClass"
                      >
                        <Column field="name">
                          <template #header>
                            <div class="dataset-table-name-header">
                              {{ t("datasetPage.modal.datasetName") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <div class="dataset-table-name-cell">
                              <button
                                v-if="!isDatasetBeingRenamed(data)"
                                type="button"
                                class="dataset-table-name-button"
                                :title="data.name"
                                @click="handleDatasetCardClick(data)"
                              >
                                {{ data.name }}
                              </button>
                              <div
                                v-else
                                class="dataset-table-rename-form"
                                @click.stop
                              >
                                <input
                                  :ref="setDatasetRenameInputRef"
                                  v-model="inlineRenameDatasetName"
                                  :size="
                                    getStandardInlineRenameInputSize(
                                      inlineRenameDatasetName,
                                      data.name,
                                    )
                                  "
                                  class="dataset-card-rename-input dataset-table-rename-input"
                                  type="text"
                                  :aria-label="t('common.rename')"
                                  @click.stop
                                  @blur="handleInlineDatasetRenameBlur(data)"
                                  @keydown.enter.stop.prevent="
                                    submitInlineDatasetRename(data)
                                  "
                                  @keydown.esc.stop.prevent="cancelInlineDatasetRename()"
                                />
                              </div>
                            </div>
                          </template>
                        </Column>
                        <Column
                          v-if="showDatasetTableOrganizationColumn"
                          field="organization"
                          :header-style="{ width: '16rem', textAlign: 'center' }"
                          :body-style="{ width: '16rem', textAlign: 'center' }"
                        >
                          <template #header>
                            <div class="dataset-table-organization-header">
                              {{ t("common.type") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <div class="dataset-table-organization-cell-wrap">
                              <div class="file-menu-wrapper" @click.stop>
                                <!-- If admin: clickable standard status pill dropdown -->
                                <button
                                  v-if="isAdmin"
                                  type="button"
                                  class="get-api-status-pill"
                                  :class="{ 'is-disabled': getDatasetVisibility(data) !== 'global' }"
                                  @click.stop="toggleVisibilityMenu(data.id, $event)"
                                >
                                  <span>{{ getDatasetVisibility(data) === 'global' ? t("common.public") : t("common.private") }}</span>
                                  <span class="visibility-chevron">&#9662;</span>
                                </button>
                                <!-- If not admin: normal static status pill -->
                                <span
                                  v-else
                                  class="get-api-status-pill"
                                  :class="{ 'is-disabled': getDatasetVisibility(data) !== 'global' }"
                                >
                                  {{ getDatasetVisibility(data) === 'global' ? t("common.public") : t("common.private") }}
                                </span>

                                <!-- Standard Pop up dropdown for admin -->
                                <div
                                  v-if="activeVisibilityMenuDatasetId === data.id"
                                  class="file-menu app-dropdown-menu visibility-dropdown-menu"
                                >
                                  <button
                                    type="button"
                                    class="file-menu-item"
                                    :class="{ active: getDatasetVisibility(data) === 'global' }"
                                    @click="changeDatasetVisibility(data, 'global')"
                                  >
                                    {{ t("common.public") }}
                                  </button>
                                  <button
                                    type="button"
                                    class="file-menu-item"
                                    :class="{ active: getDatasetVisibility(data) !== 'global' }"
                                    @click="changeDatasetVisibility(data, 'private')"
                                  >
                                    {{ t("common.private") }}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </template>
                        </Column>
                        <Column
                          field="intent_count"
                          :header-style="{ width: '8.5rem', textAlign: 'center' }"
                          :body-style="{ width: '8.5rem', textAlign: 'center' }"
                        >
                          <template #header>
                            <div class="dataset-table-metric-header">
                              {{ t("datasetPage.card.numberOfIntent") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <div class="dataset-table-metric-cell">
                              {{ formatLocalizedNumber(data.intent_count) }}
                            </div>
                          </template>
                        </Column>
                        <Column
                          field="last_update"
                          :header-style="{ width: '11rem', textAlign: 'center' }"
                          :body-style="{ width: '11rem', textAlign: 'center' }"
                        >
                          <template #header>
                            <div class="dataset-table-metric-header">
                              {{ t("datasetPage.card.date") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <span class="dataset-table-meta-cell">
                              {{ formatLocalizedDate(data.last_update) }}
                            </span>
                          </template>
                        </Column>
                        <Column
                          field="last_update_human"
                          :header-style="{ width: '11rem', textAlign: 'center' }"
                          :body-style="{ width: '11rem', textAlign: 'center' }"
                        >
                          <template #header>
                            <div class="dataset-table-metric-header">
                              {{ t("datasetPage.card.lastUpdate") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <span class="dataset-table-meta-cell">
                              {{
                                formatLocalizedRelativeTime(
                                  data.last_update,
                                  data.last_update_human,
                                )
                              }}
                            </span>
                          </template>
                        </Column>
                        <Column
                          class="table-actions-column"
                          :header-style="{ width: '1%', textAlign: 'center' }"
                          :body-style="{ textAlign: 'center' }"
                        >
                          <template #header>
                            <div class="dataset-table-metric-header">
                              {{ t("common.actions") }}
                            </div>
                          </template>
                          <template #body="{ data }">
                            <div
                              class="table-actions dataset-table-actions"
                              @click.stop
                            >
                              <div
                                class="file-menu-wrapper dataset-table-actions-menu"
                                :class="{
                                  'menu-open':
                                    activeDatasetTableActionMenuKey ===
                                      getDatasetTableActionMenuKey(data) ||
                                    isDatasetBeingRenamed(data),
                                }"
                                @click.stop
                              >
                                <button
                                  v-if="
                                    activeDatasetTableActionMenuKey !==
                                      getDatasetTableActionMenuKey(data) &&
                                    !isDatasetBeingRenamed(data)
                                  "
                                  type="button"
                                  class="dataset-table-actions-toggle"
                                  :aria-label="t('common.actions')"
                                  :title="t('common.actions')"
                                  :disabled="isImporting || isExporting"
                                  @click.stop="
                                    toggleDatasetTableActionMenu(
                                      getDatasetTableActionMenuKey(data),
                                    )
                                  "
                                >
                                  <AppIcon name="ellipsis" />
                                </button>
                                <div
                                  v-else
                                  class="dataset-table-actions-inline compact-icon-actions"
                                >
                                  <AppIconActionButton
                                    icon="edit"
                                    :aria-label="t('common.rename')"
                                    :tooltip="t('common.rename')"
                                    @click.stop="
                                      activeDatasetTableActionMenuKey = '';
                                      startInlineDatasetRename(data)
                                    "
                                  />
                                  <AppIconActionButton
                                    icon="delete"
                                    variant="delete"
                                    :aria-label="t('datasetPage.card.delete')"
                                    :tooltip="t('datasetPage.card.delete')"
                                    @click.stop="
                                      activeDatasetTableActionMenuKey = '';
                                      handleDeleteDataset(data)
                                    "
                                  />
                                  <AppIconActionButton
                                    icon="duplicate"
                                    variant="action"
                                    :aria-label="t('datasetPage.card.duplicate')"
                                    :tooltip="t('datasetPage.card.duplicate')"
                                    @click.stop="
                                      activeDatasetTableActionMenuKey = '';
                                      handleDuplicateDataset(data)
                                    "
                                  />
                                  <div
                                    class="file-menu-wrapper export-menu"
                                    @click.stop
                                  >
                                    <AppIconActionButton
                                      icon="export"
                                      variant="action"
                                      :menu-toggle="true"
                                      :extra-class="[
                                        'export-trigger',
                                        {
                                          'tooltip-hidden':
                                            activeExportMenuKey ===
                                            getDatasetFormatKey(data),
                                        },
                                      ]"
                                      :aria-label="t('datasetPage.card.export')"
                                      :tooltip="t('datasetPage.card.export')"
                                      :disabled="isImporting || isExporting"
                                      @click.stop="
                                        toggleExportMenu(
                                          getDatasetFormatKey(data),
                                          $event,
                                        )
                                      "
                                    />
                                    <Teleport to="body">
                                      <div
                                        v-if="
                                          activeExportMenuKey ===
                                          getDatasetFormatKey(data)
                                        "
                                        class="dataset-export-options dataset-export-options--floating"
                                        :style="exportMenuStyle"
                                        role="menu"
                                      >
                                        <button
                                          type="button"
                                          class="dataset-export-option"
                                          :disabled="isImporting || isExporting"
                                          @click.stop="chooseExportFormat(data, 'json')"
                                        >
                                          {{ t("common.json") }}
                                        </button>
                                        <button
                                          type="button"
                                          class="dataset-export-option"
                                          :disabled="isImporting || isExporting"
                                          @click.stop="chooseExportFormat(data, 'xlsx')"
                                        >
                                          {{ t("common.excel") }}
                                        </button>
                                      </div>
                                    </Teleport>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </template>
                        </Column>
                        <template #empty>
                          {{ datasetSearchEmptyMessage }}
                        </template>
                      </DataTable>
                    </div>
                    <div class="pagination-controls dataset-pagination-controls">
                      <span>
                        {{
                          t("datasetPage.table.showingResults", {
                            start: datasetTableStartItem,
                            end: datasetTableEndItem,
                            total: datasetTableRows.length,
                          })
                        }}
                      </span>

                      <Paginator
                        v-if="datasetTableTotalPages > 1"
                        class="prime-paginator dataset-prime-paginator"
                        :first="datasetTableStartIndex"
                        :rows="datasetsPerPage"
                        :total-records="datasetTableRows.length"
                        :page-link-size="3"
                        template="PrevPageLink PageLinks NextPageLink"
                        @page="onDatasetTablePageChange"
                      />
                    </div>
                  </div>
                </section>
              </div>
              <div v-else class="dataset-tabbed-browser">
                <div
                  v-if="datasetOrganizationTabOptions.length > 0"
                  class="page-segmented-tabs-wrap dataset-org-tabs-wrap"
                >
                  <AppSegmentedTabs
                    v-model="activeDatasetOrganizationTabKey"
                    :aria-label="t('userAccessPage.table.organization')"
                    :options="datasetOrganizationTabOptions"
                    root-class="dataset-organization-tabs"
                  />
                </div>
                <section
                  v-if="activeDatasetOrganizationTab"
                  class="dataset-tab-panel"
                >
                  <header class="dataset-tab-panel-head">
                    <div class="dataset-tab-panel-copy">
                      <h2>{{ activeDatasetOrganizationTab.title }}</h2>
                    </div>
                    <span class="dataset-group-count">
                      {{
                        formatLocalizedNumber(
                          activeDatasetOrganizationTab.items.length,
                        )
                      }}
                    </span>
                  </header>
                  <div
                    v-if="activeDatasetOrganizationTab.items.length === 0"
                    class="empty-trained-models-message dataset-tab-panel-empty"
                  >
                    {{ t("datasetPage.noDatasetsToDisplay") }}
                  </div>
                  <div v-else class="dataset-tab-panel-grid">
                    <article
                      v-for="data in activeDatasetOrganizationTab.items"
                      :key="data.id"
                      @click="handleDatasetCardClick(data)"
                      @keydown.enter.self.prevent="handleDatasetCardClick(data)"
                      @keydown.space.self.prevent="handleDatasetCardClick(data)"
                      class="dataset-card dataset-grid-card"
                      :class="{
                        renaming: isDatasetBeingRenamed(data),
                        'menu-open':
                          activeExportMenuKey === getDatasetFormatKey(data),
                      }"
                      role="button"
                      tabindex="0"
                      :aria-labelledby="`dataset-name-${data.id}`"
                    >
                      <div class="dataset-card-title-wrap">
                        <h3
                          v-if="!isDatasetBeingRenamed(data)"
                          :id="`dataset-name-${data.id}`"
                          :title="data.name"
                        >
                          {{ data.name }}
                        </h3>
                        <div
                          v-else
                          class="dataset-card-rename-form"
                          @click.stop
                        >
                          <input
                            :id="`dataset-name-${data.id}`"
                            :ref="setDatasetRenameInputRef"
                            v-model="inlineRenameDatasetName"
                            :size="
                              getStandardInlineRenameInputSize(
                                inlineRenameDatasetName,
                                data.name,
                              )
                            "
                            class="dataset-card-rename-input"
                            type="text"
                            :aria-label="t('common.rename')"
                            @click.stop
                            @blur="handleInlineDatasetRenameBlur(data)"
                            @keydown.enter.stop.prevent="
                              submitInlineDatasetRename(data)
                            "
                            @keydown.esc.stop.prevent="cancelInlineDatasetRename()"
                          />
                        </div>
                        <div class="file-menu-wrapper" @click.stop>
                          <!-- If admin: clickable chip button dropdown -->
                          <button
                            v-if="isAdmin"
                            type="button"
                            class="dataset-card-scope-chip"
                            :class="{ 'private-scope': getDatasetVisibility(data) !== 'global' }"
                            @click.stop="toggleVisibilityMenu(data.id, $event)"
                          >
                            {{ getDatasetVisibility(data) === 'global' ? t("common.global") : t("common.private") }}
                            <span class="visibility-chevron">&#9662;</span>
                          </button>
                          <!-- If not admin: normal static chip -->
                          <span
                            v-else
                            class="dataset-card-scope-chip"
                            :class="{ 'private-scope': getDatasetVisibility(data) !== 'global' }"
                          >
                            {{ getDatasetVisibility(data) === 'global' ? t("common.global") : t("common.private") }}
                          </span>

                          <!-- Standard Pop up dropdown for admin -->
                          <div
                            v-if="activeVisibilityMenuDatasetId === data.id"
                            class="file-menu app-dropdown-menu visibility-dropdown-menu"
                          >
                            <button
                              type="button"
                              class="file-menu-item"
                              :class="{ active: getDatasetVisibility(data) === 'global' }"
                              @click="changeDatasetVisibility(data, 'global')"
                            >
                              {{ t("common.global") }}
                            </button>
                            <button
                              type="button"
                              class="file-menu-item"
                              :class="{ active: getDatasetVisibility(data) !== 'global' }"
                              @click="changeDatasetVisibility(data, 'private')"
                            >
                              {{ t("common.private") }}
                            </button>
                          </div>
                        </div>
                      </div>
                      <p>
                        <strong>{{ t("datasetPage.card.numberOfIntent") }}:</strong>
                        {{ formatLocalizedNumber(data.intent_count) }}
                      </p>
                      <p>
                        <strong>{{ t("datasetPage.card.date") }}:</strong>
                        {{ formatLocalizedDate(data.last_update) }}
                      </p>
                      <p>
                        <strong>{{ t("datasetPage.card.lastUpdate") }}:</strong>
                        {{
                          formatLocalizedRelativeTime(
                            data.last_update,
                            data.last_update_human,
                          )
                        }}
                      </p>
                      <div class="card-actions compact-icon-actions">
                        <AppIconActionButton
                          icon="edit"
                          :aria-label="t('common.rename')"
                          :tooltip="t('common.rename')"
                          @click.stop="startInlineDatasetRename(data)"
                        />
                        <AppIconActionButton
                          icon="delete"
                          variant="delete"
                          :aria-label="t('datasetPage.card.delete')"
                          :tooltip="t('datasetPage.card.delete')"
                          @click.stop="handleDeleteDataset(data)"
                        />
                        <AppIconActionButton
                          icon="duplicate"
                          variant="action"
                          :aria-label="t('datasetPage.card.duplicate')"
                          :tooltip="t('datasetPage.card.duplicate')"
                          @click.stop="handleDuplicateDataset(data)"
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
                            :aria-label="t('datasetPage.card.export')"
                            :tooltip="t('datasetPage.card.export')"
                            :disabled="isImporting || isExporting"
                            @click.stop="
                              toggleExportMenu(getDatasetFormatKey(data), $event)
                            "
                          />
                          <Teleport to="body">
                            <div
                              v-if="activeExportMenuKey === getDatasetFormatKey(data)"
                              class="dataset-export-options dataset-export-options--floating"
                              :style="exportMenuStyle"
                              role="menu"
                            >
                              <button
                                type="button"
                                class="dataset-export-option"
                                :disabled="isImporting || isExporting"
                                @click.stop="chooseExportFormat(data, 'json')"
                              >
                                {{ t("common.json") }}
                              </button>
                              <button
                                type="button"
                                class="dataset-export-option"
                                :disabled="isImporting || isExporting"
                                @click.stop="chooseExportFormat(data, 'xlsx')"
                              >
                                {{ t("common.excel") }}
                              </button>
                            </div>
                          </Teleport>
                        </div>
                      </div>
                    </article>
                  </div>
                </section>
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  </AppShell>
  <Teleport to="body">
    <div
      v-if="isModalVisible"
      class="dataset-modal-overlay"
      @click.self="closeModal"
    >
      <section
        class="dataset-modal-content"
        role="dialog"
        aria-modal="true"
        :aria-label="t('datasetPage.modal.addTitle')"
      >
        <header class="dataset-modal-header">
          <div class="dataset-modal-copy">
            <h2 class="dataset-modal-title">
              {{ t("datasetPage.modal.addTitle") }}
            </h2>
          </div>
          <button
            type="button"
            class="dataset-modal-close"
            :aria-label="t('common.cancel')"
            @click="closeModal"
          >
            <AppIcon name="close" size="sm" />
          </button>
        </header>
        <form class="dataset-modal-form" @submit.prevent="handleSubmit">
          <div class="dataset-modal-field">
            <label class="dataset-modal-label" for="datasetName">
              {{ t("datasetPage.modal.datasetName") }}
              <RequiredMark />
            </label>
            <input
              id="datasetName"
              v-model="newDatasetName"
              class="dataset-modal-input"
              type="text"
              required
              :placeholder="t('datasetPage.modal.datasetNamePlaceholder')"
            />
          </div>
          <div class="dataset-modal-field">
            <label class="dataset-modal-label" for="datasetDescription">
              {{ t("datasetPage.modal.description") }}
            </label>
            <textarea
              id="datasetDescription"
              v-model="newDatasetDescription"
              class="dataset-modal-textarea"
              rows="4"
              :placeholder="t('datasetPage.modal.descriptionPlaceholder')"
            ></textarea>
          </div>
          <div class="dataset-modal-actions">
            <button
              type="button"
              class="secondary-action-button dataset-modal-cancel"
              @click="closeModal"
            >
              {{ t("common.cancel") }}
            </button>
            <button
              type="submit"
              class="primary-action-button dataset-modal-submit"
              :disabled="isSubmitting"
            >
              <span v-if="isSubmitting">{{
                t("datasetPage.modal.saving")
              }}</span>
              <span v-else>{{ t("common.create") }}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  </Teleport>
  <Teleport to="body">
    <div
      v-if="isMergeModalVisible"
      class="dataset-modal-overlay"
    >
      <section
        class="dataset-modal-content dataset-merge-modal-content"
        role="dialog"
        aria-modal="true"
        :aria-label="t('datasetPage.merge.title')"
      >
        <header class="dataset-modal-header">
          <div class="dataset-modal-copy">
            <h2 class="dataset-modal-title">
              {{ t("datasetPage.merge.title") }}
            </h2>
          </div>
          <button
            type="button"
            class="dataset-modal-close"
            :aria-label="t('common.cancel')"
            @click="closeMergeDatasetModal"
          >
            <AppIcon name="close" size="sm" />
          </button>
        </header>
        <div class="dataset-modal-form dataset-merge-modal-form">
          <div
            v-if="!hasMergeDatasetPairAvailable"
            class="dataset-merge-empty-state"
          >
            {{ t("datasetPage.merge.emptyState") }}
          </div>
          <template v-else>
            <div class="dataset-merge-field-grid">
              <div class="dataset-modal-field">
                <label class="dataset-modal-label" for="mergeDatasetSourceA">
                  {{ t("datasetPage.merge.sourceDatasetA") }}
                  <RequiredMark />
                </label>
                <AppDropdownSelect
                  id="mergeDatasetSourceA"
                  v-model="mergeSourceDatasetAId"
                  :options="mergeSourceDatasetAOptions"
                  :placeholder="t('datasetPage.merge.selectDataset')"
                  :aria-label="t('datasetPage.merge.sourceDatasetA')"
                  description-display="stacked"
                />
              </div>
              <div class="dataset-modal-field">
                <label class="dataset-modal-label" for="mergeDatasetSourceB">
                  {{ t("datasetPage.merge.sourceDatasetB") }}
                  <RequiredMark />
                </label>
                <AppDropdownSelect
                  id="mergeDatasetSourceB"
                  v-model="mergeSourceDatasetBId"
                  :options="mergeSourceDatasetBOptions"
                  :placeholder="t('datasetPage.merge.selectDataset')"
                  :aria-label="t('datasetPage.merge.sourceDatasetB')"
                  :disabled="mergeSourceDatasetBOptions.length === 0"
                  description-display="stacked"
                />
              </div>
            </div>

            <div class="dataset-modal-field">
              <label class="dataset-modal-label" for="mergeDatasetName">
                {{ t("datasetPage.merge.mergedDatasetName") }}
                <RequiredMark />
              </label>
              <input
                id="mergeDatasetName"
                v-model="mergeDatasetName"
                class="dataset-modal-input"
                type="text"
                :placeholder="t('datasetPage.merge.mergedDatasetNamePlaceholder')"
                @input="markMergeDatasetNameDirty"
              />
            </div>

            <div class="dataset-modal-field">
              <label class="dataset-modal-label" for="mergeDatasetDescription">
                {{ t("datasetPage.merge.description") }}
              </label>
              <textarea
                id="mergeDatasetDescription"
                v-model="mergeDatasetDescription"
                class="dataset-modal-textarea dataset-merge-description"
                rows="3"
                :placeholder="t('datasetPage.merge.descriptionPlaceholder')"
                @input="markMergeDatasetDescriptionDirty"
              ></textarea>
            </div>

            <div class="dataset-merge-modal-actions dataset-merge-modal-actions--preview">
              <button
                type="button"
                class="secondary-action-button dataset-modal-cancel"
                @click="closeMergeDatasetModal"
              >
                {{ t("common.cancel") }}
              </button>
              <button
                type="button"
                class="primary-action-button dataset-modal-submit"
                :disabled="!canPreviewMergeDatasets || isMergePreviewLoading"
                @click="handlePreviewMergeDatasets"
              >
                <span v-if="isMergePreviewLoading">
                  {{ t("datasetPage.merge.previewLoading") }}
                </span>
                <span v-else>
                  {{ t("datasetPage.merge.previewAction") }}
                </span>
              </button>
            </div>
          </template>
        </div>
      </section>
    </div>
  </Teleport>
  <Teleport to="body">
    <div
      v-if="isMergePreviewModalVisible"
      class="dataset-modal-overlay"
    >
      <section
        class="dataset-modal-content dataset-merge-modal-content dataset-merge-preview-modal-content"
        role="dialog"
        aria-modal="true"
        :aria-label="t('datasetPage.merge.previewTitle')"
      >
        <header class="dataset-modal-header">
          <div class="dataset-modal-copy">
            <h2 class="dataset-modal-title">
              {{ t("datasetPage.merge.previewTitle") }}
            </h2>
            <p class="dataset-modal-subtitle">
              {{ mergePreviewTargetName }}
            </p>
          </div>
          <button
            type="button"
            class="dataset-modal-close"
            :aria-label="t('common.close')"
            @click="closeMergeDatasetModal"
          >
            <AppIcon name="close" size="sm" />
          </button>
        </header>
        <div class="dataset-modal-form dataset-merge-modal-form dataset-merge-preview-modal-form">
          <section
            v-if="mergePreviewPayload"
            class="dataset-merge-preview"
          >
            <div class="dataset-merge-summary-grid">
              <article
                v-for="card in mergeSummaryCards"
                :key="card.key"
                class="dataset-merge-summary-card"
              >
                <span class="dataset-merge-summary-label">{{ card.label }}</span>
                <strong class="dataset-merge-summary-value">{{ card.value }}</strong>
              </article>
            </div>

            <div class="dataset-merge-preview-section">
              <div class="dataset-merge-preview-section-head">
                <h4>{{ t("datasetPage.merge.previewListTitle") }}</h4>
                <span>{{ mergePreviewItems.length }}</span>
              </div>
              <div
                v-if="mergePreviewItems.length === 0"
                class="dataset-merge-preview-empty"
              >
                {{ t("datasetPage.merge.previewEmpty") }}
              </div>
              <div v-else class="dataset-merge-preview-list">
                <article
                  v-for="item in mergePreviewItems"
                  :key="item.key"
                  class="dataset-merge-preview-card"
                >
                  <div class="dataset-merge-preview-card-head">
                    <strong>{{ item.title }}</strong>
                    <span>{{ item.badge }}</span>
                  </div>
                  <p
                    v-if="item.sourceSummary"
                    class="dataset-merge-preview-card-tags"
                  >
                    {{ item.sourceSummary }}
                  </p>
                  <ul
                    v-if="item.detailLines.length > 0"
                    class="dataset-merge-preview-card-lines"
                  >
                    <li
                      v-for="(line, lineIndex) in item.detailLines"
                      :key="`${item.key}-line-${lineIndex}`"
                    >
                      {{ line }}
                    </li>
                  </ul>
                </article>
              </div>
            </div>

            <div class="dataset-merge-modal-actions">
              <button
                type="button"
                class="secondary-action-button dataset-modal-cancel"
                @click="returnToMergeDatasetModal"
              >
                {{ t("common.back") }}
              </button>
              <button
                type="button"
                class="primary-action-button dataset-modal-submit"
                :disabled="!canApplyMergeDatasets || isApplyingMerge"
                @click="handleApplyMergeDatasets"
              >
                <span v-if="isApplyingMerge">
                  {{ t("datasetPage.merge.merging") }}
                </span>
                <span v-else>
                  {{ t("datasetPage.merge.mergeAction") }}
                </span>
              </button>
            </div>
          </section>
        </div>
      </section>
    </div>
  </Teleport>
</template>

<script setup>
/**
 * Purpose: Dataset landing page (create/edit/delete/duplicate/import/export + deep search).
 * Used by: Route `/dataset`.
 * Created for: Manage dataset-level operations and navigation to intent-level editing.
 */
import { useRouter } from "vue-router";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppDropdownSelect from "../components/ui/AppDropdownSelect.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import RequiredMark from "../components/ui/RequiredMark.vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Paginator from "primevue/paginator";
import {
  createDatasetApi,
  deleteDatasetByNameApi,
  downloadDatasetTemplateApi,
  duplicateDatasetByNameApi,
  exportDatasetByNameApi,
  fetchDatasetSearchSuggestionsApi,
  fetchDatasetsApi,
  importDatasetApi,
  mergeDatasetsApi,
  previewMergeDatasetsApi,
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
import { getStandardInlineRenameInputSize } from "../composables/inlineRename";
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
import {
  readSessionStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import { DATASET_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY } from "../composables/storageKeys";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { API_BASE_URL } from "../config/api";
import { useConfiguredAuthStore } from "../auth/runtime/store";

// router: Router instance used for navigation actions.
const router = useRouter();
const { t, locale } = useI18n();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog, choiceDialog } = useAppDialog();
const authStore = useConfiguredAuthStore();
const currentUserOrgId = computed(() => Number(authStore.backendUser?.org_id || 0) || 0);

// Core create-modal state and inline rename state for dataset cards.
const isModalVisible = ref(false);
// newDatasetName: Reactive state bound to template behavior.
const newDatasetName = ref("");
// newDatasetDescription: Reactive state bound to template behavior.
const newDatasetDescription = ref("");
const newDatasetVisibility = ref("organization");
const isMergeModalVisible = ref(false);
const isMergePreviewModalVisible = ref(false);
const mergeSourceDatasetAId = ref("");
const mergeSourceDatasetBId = ref("");
const mergeDatasetName = ref("");
const mergeDatasetDescription = ref("");
const isMergeNameDirty = ref(false);
const isMergeDescriptionDirty = ref(false);
const isMergePreviewLoading = ref(false);
const isApplyingMerge = ref(false);
const mergePreviewPayload = ref(null);
// inlineRenameDatasetKey: Reactive state bound to template behavior.
const inlineRenameDatasetKey = ref("");
// inlineRenameDatasetName: Reactive state bound to template behavior.
const inlineRenameDatasetName = ref("");
// isInlineRenameSubmitting: Reactive state bound to template behavior.
const isInlineRenameSubmitting = ref(false);
// datasetRenameInputRef: Reactive state bound to template behavior.
const datasetRenameInputRef = ref(null);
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
const DATASET_VIEW_MODE_STORAGE_KEY = "datasetViewMode";
// datasetSearchMode: Reactive state bound to template behavior.
const datasetSearchMode = ref("dataset");
const datasetViewMode = ref("column");
const datasetTableCurrentPage = ref(1);
const activeDatasetOrganizationTabKey = ref(
  String(readSessionStorageJson(DATASET_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, "") || "").trim(),
);
// datasetFileInputRef: Reactive state bound to template behavior.
const datasetFileInputRef = ref(null);

// Import/export menu state and in-flight operation guards.
const supportedFileFormats = ["json", "xlsx"];
// templateMenuRef: Reactive state bound to template behavior.
const templateMenuRef = ref(null);
// isTemplateMenuOpen: Reactive state bound to template behavior.
const isTemplateMenuOpen = ref(false);
// activeExportMenuKey: Reactive state bound to template behavior.
const activeExportMenuKey = ref("");
const activeExportMenuTriggerEl = ref(null);
const getDefaultFloatingExportMenuStyle = () => ({
  top: "0px",
  left: "0px",
  maxHeight: "240px",
  transform: "translateX(-50%)",
});
const exportMenuStyle = ref(getDefaultFloatingExportMenuStyle());
let floatingExportMenuAnimationFrame = 0;
const activeDatasetTableActionMenuKey = ref("");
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

const buildFloatingExportMenuStyle = (triggerElement) => {
  const rect = triggerElement?.getBoundingClientRect?.();
  if (!rect) {
    return getDefaultFloatingExportMenuStyle();
  }

  const estimatedMenuWidth = 96;
  const viewportPadding = 16;
  const preferredMaxHeight = 220;
  const availableBelow = Math.max(140, window.innerHeight - rect.bottom - viewportPadding - 8);
  const availableAbove = Math.max(140, rect.top - viewportPadding - 8);
  const shouldOpenUpward = availableBelow < 170 && availableAbove > availableBelow;
  const centeredLeft = rect.left + rect.width / 2;
  const clampedLeft = Math.min(
    window.innerWidth - viewportPadding - estimatedMenuWidth / 2,
    Math.max(viewportPadding + estimatedMenuWidth / 2, centeredLeft),
  );

  return {
    top: `${Math.round(shouldOpenUpward ? rect.top - 8 : rect.bottom + 8)}px`,
    left: `${Math.round(clampedLeft)}px`,
    maxHeight: `${Math.round(
      Math.min(preferredMaxHeight, shouldOpenUpward ? availableAbove : availableBelow),
    )}px`,
    transform: shouldOpenUpward ? "translate(-50%, -100%)" : "translateX(-50%)",
  };
};

const closeFloatingExportMenu = () => {
  if (floatingExportMenuAnimationFrame) {
    window.cancelAnimationFrame(floatingExportMenuAnimationFrame);
    floatingExportMenuAnimationFrame = 0;
  }
  activeExportMenuKey.value = "";
  activeExportMenuTriggerEl.value = null;
};

const syncFloatingExportMenuPosition = () => {
  if (!activeExportMenuKey.value) {
    return;
  }
  const triggerElement = activeExportMenuTriggerEl.value;
  if (!(triggerElement instanceof HTMLElement) || !triggerElement.isConnected) {
    closeFloatingExportMenu();
    return;
  }
  exportMenuStyle.value = buildFloatingExportMenuStyle(triggerElement);
};

const scheduleFloatingExportMenuPositionSync = () => {
  if (!activeExportMenuKey.value) {
    return;
  }
  if (floatingExportMenuAnimationFrame) {
    window.cancelAnimationFrame(floatingExportMenuAnimationFrame);
  }
  floatingExportMenuAnimationFrame = window.requestAnimationFrame(() => {
    floatingExportMenuAnimationFrame = 0;
    syncFloatingExportMenuPosition();
  });
};

const handleFloatingExportMenuViewportChange = () => {
  if (activeExportMenuKey.value) {
    scheduleFloatingExportMenuPositionSync();
  }
};

// Search mode controls which backend suggestion domain is queried.
const datasetSearchModeOptions = computed(() => [
  {
    value: "dataset",
    label: t("datasetPage.searchMode.dataset"),
    placeholder: t("datasetPage.searchMode.datasetPlaceholder"),
    ariaLabel: t("datasetPage.searchMode.datasetAria"),
  },
  {
    value: "intent",
    label: t("datasetPage.searchMode.intent"),
    placeholder: t("datasetPage.searchMode.intentPlaceholder"),
    ariaLabel: t("datasetPage.searchMode.intentAria"),
  },
  {
    value: "pattern",
    label: t("datasetPage.searchMode.pattern"),
    placeholder: t("datasetPage.searchMode.patternPlaceholder"),
    ariaLabel: t("datasetPage.searchMode.patternAria"),
  },
]);

const datasetViewModeOptions = computed(() => [
  {
    value: "column",
    label: t("datasetPage.viewMode.column"),
    icon: "grid",
  },
  {
    value: "list",
    label: t("datasetPage.viewMode.list"),
    icon: "list",
  },
]);

const persistDatasetViewMode = () => {
  try {
    localStorage.setItem(DATASET_VIEW_MODE_STORAGE_KEY, datasetViewMode.value);
  } catch (error) {
    console.warn("Unable to persist dataset view mode:", error);
  }
};

const restoreDatasetViewMode = () => {
  let restoredValue = "column";
  try {
    const rawValue = String(
      localStorage.getItem(DATASET_VIEW_MODE_STORAGE_KEY) || "",
    ).trim();
    restoredValue = rawValue === "list" ? "list" : "column";
  } catch (error) {
    console.warn("Unable to restore dataset view mode:", error);
  }

  datasetViewMode.value = restoredValue;
};

const setDatasetViewMode = (nextValue) => {
  const normalizedValue = nextValue === "list" ? "list" : "column";
  if (datasetViewMode.value === normalizedValue) {
    return;
  }
  datasetViewMode.value = normalizedValue;
  closeFloatingExportMenu();
  activeDatasetTableActionMenuKey.value = "";
  persistDatasetViewMode();
};

// Derived UI labels/visibility for search and operation progress popup.
const selectedDatasetSearchMode = computed(() => {
  const matchedOption = datasetSearchModeOptions.value.find(
    (option) => option.value === datasetSearchMode.value,
  );
  return matchedOption || datasetSearchModeOptions.value[0];
});

// datasetSearchPlaceholder: Computed value derived from reactive state.
const datasetSearchPlaceholder = computed(() => {
  if (isDeepSearchingDatasets.value) {
    return t("datasetPage.searchPopup.stateSearching", {
      mode: selectedDatasetSearchMode.value.label,
    });
  }
  return selectedDatasetSearchMode.value.placeholder;
});

// datasetSearchAriaLabel: Computed value derived from reactive state.
const datasetSearchAriaLabel = computed(
  () => selectedDatasetSearchMode.value.ariaLabel,
);

// showDatasetSearchPopup: Computed value derived from reactive state.
const showDatasetSearchPopup = computed(() => {
  const queryText = String(datasetSearchQuery.value || "").trim();
  if (!queryText) {
    return false;
  }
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
      dataset.organization_name,
      getDatasetScopeLabel(dataset),
      dataset.description,
      dataset.last_update_human,
      formatLocalizedDate(dataset.last_update),
      formatLocalizedRelativeTime(dataset.last_update, dataset.last_update_human),
      String(dataset.intent_count ?? ""),
      formatLocalizedNumber(dataset.intent_count),
    ];

    return searchableValues.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(query),
    );
  });
});

const normalizeDatasetVisibility = (value) =>
  String(value || "").trim().toLowerCase() === "global"
    ? "global"
    : "organization";

const getDatasetVisibility = (dataset) =>
  normalizeDatasetVisibility(
    dataset?.visibility ?? (Number(dataset?.org_id) === 0 ? "global" : "organization"),
  );

const getDatasetScopeKey = (dataset) =>
  getDatasetVisibility(dataset) === "global"
    ? "global"
    : `org:${String(dataset?.org_id ?? "")}`;

const getDatasetId = (dataset) => {
  const value = Number(dataset?.id ?? 0);
  return Number.isFinite(value) && value > 0 ? value : null;
};

const getDatasetOrganizationName = (dataset) => {
  if (getDatasetVisibility(dataset) === "global") {
    return t("common.global");
  }

  const orgId = Number(dataset?.org_id ?? 0);
  return getDatasetOrganizationDisplayName(dataset?.organization_name, {
    orgId,
    presetValues: getDatasetOrganizationPresetValuesForOrgId(orgId),
    fallbackLabel:
      orgId === currentUserOrgId.value
        ? String(authStore.backendUser?.organization_name || "").trim()
        : "",
  });
};

const getDatasetScopeLabel = (dataset) =>
  getDatasetVisibility(dataset) === "global"
    ? t("common.global")
    : getDatasetOrganizationName(dataset);

const getDatasetApiParams = (dataset) => {
  const datasetId = getDatasetId(dataset);
  return datasetId ? { dataset_id: datasetId } : {};
};

const buildDatasetRouteQuery = (dataset, extraQuery = {}) => {
  const query = {
    ...extraQuery,
  };

  const datasetId = getDatasetId(dataset);
  if (datasetId) {
    query.datasetId = String(datasetId);
  }

  return query;
};

const getCreateDatasetScopeKey = () =>
  normalizeDatasetVisibility(newDatasetVisibility.value) === "global"
    ? "global"
    : `org:${String(currentUserOrgId.value || "")}`;

const compareDatasetLabels = (leftValue, rightValue) =>
  String(leftValue ?? "").localeCompare(String(rightValue ?? ""), undefined, {
    sensitivity: "base",
    numeric: true,
  });

const getDatasetUpdatedTimestamp = (dataset) => {
  const timestamp = new Date(dataset?.last_update ?? "").getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

const compareDatasetRecords = (leftDataset, rightDataset) => {
  const leftIsGlobal = getDatasetVisibility(leftDataset) === "global";
  const rightIsGlobal = getDatasetVisibility(rightDataset) === "global";
  if (leftIsGlobal !== rightIsGlobal) {
    return leftIsGlobal ? 1 : -1;
  }

  const labelComparison = compareDatasetLabels(
    leftDataset?.name,
    rightDataset?.name,
  );
  if (labelComparison !== 0) {
    return labelComparison;
  }

  return (
    getDatasetUpdatedTimestamp(rightDataset) -
    getDatasetUpdatedTimestamp(leftDataset)
  );
};

const sortedFilteredDatasets = computed(() =>
  [...filteredDatasets.value].sort(compareDatasetRecords),
);

const buildDefaultMergedDatasetName = (datasetA, datasetB) => {
  const leftName = normalizeDatasetNameInput(datasetA?.name) || "dataset_a";
  const rightName = normalizeDatasetNameInput(datasetB?.name) || "dataset_b";
  return `Merge ${leftName} & ${rightName}`;
};

const buildDefaultMergedDatasetDescription = (datasetA, datasetB) => {
  const leftName = normalizeDatasetNameInput(datasetA?.name) || "dataset_a";
  const rightName = normalizeDatasetNameInput(datasetB?.name) || "dataset_b";
  return `Merged from ${leftName} and ${rightName}`;
};

const compareDatasetsForMerge = (leftDataset, rightDataset) => {
  const leftIsGlobal = getDatasetVisibility(leftDataset) === "global";
  const rightIsGlobal = getDatasetVisibility(rightDataset) === "global";
  if (leftIsGlobal !== rightIsGlobal) {
    return leftIsGlobal ? -1 : 1;
  }

  const updatedTimestampDiff =
    getDatasetUpdatedTimestamp(rightDataset) -
    getDatasetUpdatedTimestamp(leftDataset);
  if (updatedTimestampDiff !== 0) {
    return updatedTimestampDiff;
  }

  const leftId = Number(getDatasetId(leftDataset) || 0);
  const rightId = Number(getDatasetId(rightDataset) || 0);
  if (leftId !== rightId) {
    return rightId - leftId;
  }

  return compareDatasetLabels(leftDataset?.name, rightDataset?.name);
};

const datasetsSortedForMerge = computed(() =>
  [...datasets.value].sort(compareDatasetsForMerge),
);

const getMergeDatasetPartnerCount = (dataset) => {
  if (!dataset) {
    return 0;
  }

  const currentId = getDatasetId(dataset);
  const currentScopeKey = getDatasetScopeKey(dataset);
  return datasetsSortedForMerge.value.filter((candidate) => {
    const candidateId = getDatasetId(candidate);
    if (!candidateId || candidateId === currentId) {
      return false;
    }
    return getDatasetScopeKey(candidate) === currentScopeKey;
  }).length;
};

const mergeDatasetCandidates = computed(() =>
  datasetsSortedForMerge.value.filter(
    (dataset) => getMergeDatasetPartnerCount(dataset) > 0,
  ),
);

const hasMergeDatasetPairAvailable = computed(
  () => mergeDatasetCandidates.value.length > 0,
);

const mergeSourceDatasetAOptions = computed(() => {
  const selectedBId = Number(mergeSourceDatasetBId.value || 0);
  const selectedDatasetB =
    datasets.value.find((dataset) => getDatasetId(dataset) === selectedBId) ||
    null;
  const selectedScopeKey = selectedDatasetB
    ? getDatasetScopeKey(selectedDatasetB)
    : "";

  return mergeDatasetCandidates.value
    .filter((dataset) => {
      const datasetId = getDatasetId(dataset);
      if (!datasetId || datasetId === selectedBId) {
        return false;
      }
      if (!selectedDatasetB) {
        return true;
      }
      return getDatasetScopeKey(dataset) === selectedScopeKey;
    })
    .map((dataset) => ({
      value: String(getDatasetId(dataset)),
      label: dataset.name,
      description: getDatasetOrganizationName(dataset),
    }));
});

const selectedMergeDatasetA = computed(() => {
  const targetId = Number(mergeSourceDatasetAId.value || 0);
  return (
    datasets.value.find((dataset) => getDatasetId(dataset) === targetId) || null
  );
});

const mergeSourceDatasetBOptions = computed(() => {
  const selectedDatasetA = selectedMergeDatasetA.value;
  if (!selectedDatasetA) {
    return [];
  }

  const selectedAId = getDatasetId(selectedDatasetA);
  const selectedScopeKey = getDatasetScopeKey(selectedDatasetA);

  return datasetsSortedForMerge.value
    .filter((dataset) => {
      const datasetId = getDatasetId(dataset);
      if (!datasetId || datasetId === selectedAId) {
        return false;
      }
      return getDatasetScopeKey(dataset) === selectedScopeKey;
    })
    .map((dataset) => ({
      value: String(getDatasetId(dataset)),
      label: dataset.name,
      description: getDatasetOrganizationName(dataset),
    }));
});

const selectedMergeDatasetB = computed(() => {
  const targetId = Number(mergeSourceDatasetBId.value || 0);
  return (
    datasets.value.find((dataset) => getDatasetId(dataset) === targetId) || null
  );
});

const mergePreviewData = computed(() => mergePreviewPayload.value || null);
const mergePreviewSummary = computed(
  () => mergePreviewData.value?.summary || {},
);
const mergePreviewMergedIntents = computed(
  () => mergePreviewData.value?.changes?.merged_intents || [],
);
const mergePreviewSourceAOnly = computed(
  () => mergePreviewData.value?.changes?.source_a_only_intents || [],
);
const mergePreviewSourceBOnly = computed(
  () => mergePreviewData.value?.changes?.source_b_only_intents || [],
);
const getMergePreviewBadgeLabel = (matchType) => {
  const normalizedMatchType = String(matchType || "").trim().toLowerCase();
  const mergedLabel = t("datasetPage.merge.previewBadge.merged");

  if (normalizedMatchType === "same_tag") {
    return `${mergedLabel} · ${t("datasetPage.merge.summary.sameTag")}`;
  }

  if (normalizedMatchType === "exact_logic") {
    return `${mergedLabel} · ${t("datasetPage.merge.summary.differentTag")}`;
  }

  return mergedLabel;
};

const mergePreviewItems = computed(() => {
  const mergedItems = mergePreviewMergedIntents.value.map((item, index) => ({
    key: `merged-${index}-${String(item?.final_tag || "").trim() || "intent"}`,
    title: item?.final_tag || "-",
    badge: getMergePreviewBadgeLabel(item?.match_type),
    sourceSummary: `${t("datasetPage.merge.fromLabel")} ${item?.source_a_tag || "-"} ${t(
      "datasetPage.merge.andLabel",
    )} ${item?.source_b_tag || "-"}`,
    detailLines: [
      `${t("datasetPage.merge.patternsAdded")}: ${formatMergePreviewList(
        item?.patterns_added,
      )}`,
      `${t("datasetPage.merge.staticResponsesAdded")}: ${formatMergePreviewList(
        item?.static_responses_added,
      )}`,
      `${t("datasetPage.merge.dynamicResponsesAdded")}: ${formatMergeDynamicPreviewList(
        item?.dynamic_responses_added,
      )}`,
      `${t("datasetPage.merge.contextResolution")}: ${formatMergeContextResolution(
        item?.context_resolution,
      )}`,
    ],
  }));

  const sourceAOnlyItems = mergePreviewSourceAOnly.value.map((item, index) => ({
    key: `source-a-${index}-${String(item?.tag || "").trim() || "intent"}`,
    title: item?.tag || "-",
    badge: t("datasetPage.merge.previewBadge.sourceA"),
    sourceSummary: t("datasetPage.merge.previewKeepSourceA"),
    detailLines: [t("datasetPage.merge.previewCopiedAsIs")],
  }));

  const sourceBOnlyItems = mergePreviewSourceBOnly.value.map((item, index) => ({
    key: `source-b-${index}-${String(item?.tag || "").trim() || "intent"}`,
    title: item?.tag || "-",
    badge: t("datasetPage.merge.previewBadge.sourceB"),
    sourceSummary: t("datasetPage.merge.previewKeepSourceB"),
    detailLines: [t("datasetPage.merge.previewCopiedAsIs")],
  }));

  return [...mergedItems, ...sourceAOnlyItems, ...sourceBOnlyItems];
});
const mergePreviewTargetName = computed(
  () =>
    String(
      mergePreviewData.value?.target_dataset_name ||
        mergePreviewData.value?.merged_dataset?.name ||
        mergeDatasetName.value ||
        "",
    ).trim(),
);

const mergeSummaryCards = computed(() => [
  {
    key: "matched",
    label: t("datasetPage.merge.summary.matched"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.matched_merged_intents || 0,
    ),
  },
  {
    key: "sourceAOnly",
    label: t("datasetPage.merge.summary.sourceAOnly"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.source_a_only_intents || 0,
    ),
  },
  {
    key: "sourceBOnly",
    label: t("datasetPage.merge.summary.sourceBOnly"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.source_b_only_intents || 0,
    ),
  },
  {
    key: "sameTag",
    label: t("datasetPage.merge.summary.sameTag"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.same_tag_merged_intents || 0,
    ),
  },
  {
    key: "differentTag",
    label: t("datasetPage.merge.summary.differentTag"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.different_tag_exact_match_merged_intents || 0,
    ),
  },
  {
    key: "result",
    label: t("datasetPage.merge.summary.result"),
    value: formatLocalizedNumber(
      mergePreviewSummary.value?.result_intents || 0,
    ),
  },
]);

const canPreviewMergeDatasets = computed(() => {
  if (!selectedMergeDatasetA.value || !selectedMergeDatasetB.value) {
    return false;
  }
  return Boolean(normalizeDatasetNameInput(mergeDatasetName.value));
});

const canApplyMergeDatasets = computed(() => {
  if (!mergePreviewData.value) {
    return false;
  }
  return canPreviewMergeDatasets.value;
});

const getCurrentUserOrganizationName = () => {
  return getDatasetOrganizationDisplayName(
    authStore.backendUser?.organization_name,
    {
      orgId: currentUserOrgId.value,
      presetValues: authStore.backendUser?.organization_preset_values,
    },
  );
};

const truncateDatasetOrganizationLabel = (value, maxLength = 16) => {
  const normalized = String(value || "").trim();
  if (!normalized || normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(1, maxLength - 3)).trimEnd()}...`;
};

const DATASET_ORGANIZATION_SHORT_NAME_PRESET_ALIASES = {
  fsa: [
    "fsa",
    "nbfsa",
    "non-bank financial services authority",
    "non bank financial services authority",
    "អ.ស.ហ.",
    "អាជ្ញាធរសេវាហិរញ្ញវត្ថុមិនមែនធនាគារ",
  ],
};

const normalizeDatasetOrganizationPresetAlias = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[._]/g, "")
    .replace(/\s+/g, " ");

const getDatasetOrganizationPresetValuesForOrgId = (orgId) =>
  Number(orgId ?? 0) === currentUserOrgId.value
    ? Array.isArray(authStore.backendUser?.organization_preset_values)
      ? authStore.backendUser.organization_preset_values
      : []
    : [];

const resolveDatasetOrganizationPresetKey = (organizationName, options = {}) => {
  const candidateValues = [
    ...(
      Array.isArray(options?.presetValues)
        ? options.presetValues
        : []
    ),
    organizationName,
  ]
    .map((value) => normalizeDatasetOrganizationPresetAlias(value))
    .filter(Boolean);

  if (candidateValues.length === 0) {
    return "";
  }

  return (
    Object.entries(DATASET_ORGANIZATION_SHORT_NAME_PRESET_ALIASES).find(
      ([presetKey, aliases]) => {
        const normalizedAliases = [
          presetKey,
          ...aliases,
        ].map((alias) => normalizeDatasetOrganizationPresetAlias(alias));

        return candidateValues.some((candidate) =>
          normalizedAliases.includes(candidate),
        );
      },
    )?.[0] || ""
  );
};

const getShortDatasetOrganizationLabel = (organizationName, options = {}) => {
  const normalized = String(organizationName || "").trim().replace(/\s+/g, " ");
  const orgId = Number(options?.orgId ?? 0) || 0;

  if (!normalized) {
    return orgId > 0 ? `Org ${orgId}` : t("userAccessPage.table.organization");
  }

  const presetKey = resolveDatasetOrganizationPresetKey(normalized, {
    presetValues: options?.presetValues,
  });
  if (presetKey) {
    const translationKey = `common.organizationShortNames.${presetKey}`;
    const translatedPresetLabel = t(translationKey);
    if (translatedPresetLabel && translatedPresetLabel !== translationKey) {
      return translatedPresetLabel;
    }
  }

  if (/^organization\s+\d+$/i.test(normalized)) {
    return orgId > 0 ? `Org ${orgId}` : truncateDatasetOrganizationLabel(normalized);
  }

  if (normalized.length <= 14) {
    return normalized;
  }

  const words = normalized.split(/[\s/-]+/).filter(Boolean);
  if (words.length >= 2) {
    const initials = words
      .slice(0, 4)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
    if (initials.length >= 2) {
      return initials;
    }
  }

  return truncateDatasetOrganizationLabel(normalized, 14);
};

const getDatasetOrganizationDisplayName = (organizationName, options = {}) => {
  const normalized = String(organizationName || "").trim().replace(/\s+/g, " ");
  const orgId = Number(options?.orgId ?? 0) || 0;
  const fallbackLabel = String(options?.fallbackLabel || "").trim();

  const resolvedName =
    normalized ||
    fallbackLabel ||
    (orgId > 0
      ? t("common.organizationWithId", { id: orgId })
      : t("userAccessPage.table.organization"));

  const presetKey = resolveDatasetOrganizationPresetKey(resolvedName, {
    presetValues: options?.presetValues,
  });
  if (presetKey) {
    const translationKey = `common.organizationDisplayNames.${presetKey}`;
    const translatedPresetLabel = t(translationKey);
    if (translatedPresetLabel && translatedPresetLabel !== translationKey) {
      return translatedPresetLabel;
    }
  }

  return resolvedName;
};

const datasetOrganizationTabs = computed(() => {
  const globalDatasets = [];
  const organizationGroups = new Map();

  sortedFilteredDatasets.value.forEach((dataset) => {
    if (getDatasetVisibility(dataset) === "global") {
      globalDatasets.push(dataset);
      return;
    }

    const groupKey = getDatasetScopeKey(dataset);
    const orgId = Number(dataset?.org_id ?? 0) || 0;
    if (!organizationGroups.has(groupKey)) {
      organizationGroups.set(groupKey, {
        key: groupKey,
        orgId,
        title: getDatasetOrganizationName(dataset),
        items: [],
      });
    }

    organizationGroups.get(groupKey).items.push(dataset);
  });

  const resolvedTabs = Array.from(organizationGroups.values())
    .map((group) => {
      const presetValues = getDatasetOrganizationPresetValuesForOrgId(group.orgId);
      const title = String(group.title || "").trim() || (
        group.orgId === currentUserOrgId.value
          ? getCurrentUserOrganizationName()
          : t("common.organizationWithId", { id: group.orgId })
      );

      return {
        key: group.key,
        orgId: group.orgId || null,
        title,
        label: getShortDatasetOrganizationLabel(title, {
          orgId: group.orgId,
          presetValues,
        }),
        items: [...group.items].sort(compareDatasetRecords),
      };
    })
    .sort((leftTab, rightTab) => {
      const leftIsCurrent = leftTab.orgId === currentUserOrgId.value;
      const rightIsCurrent = rightTab.orgId === currentUserOrgId.value;
      if (leftIsCurrent !== rightIsCurrent) {
        return leftIsCurrent ? -1 : 1;
      }

      return compareDatasetLabels(leftTab.title, rightTab.title);
    });

  const showAllTab = sortedFilteredDatasets.value.length > 0
    ? {
      key: "all",
      orgId: null,
      title: t("common.showAll"),
      label: t("common.showAll"),
      items: [...sortedFilteredDatasets.value],
    }
    : null;

  if (globalDatasets.length > 0) {
    const globalTab = {
      key: "global",
      orgId: null,
      title: t("common.global"),
      label: t("common.global"),
      items: [...globalDatasets].sort(compareDatasetRecords),
    };

    if (resolvedTabs.length === 0) {
      resolvedTabs.push(globalTab);
    } else {
      resolvedTabs.unshift(globalTab);
    }
  }

  if (showAllTab) {
    if (resolvedTabs.length === 0) {
      resolvedTabs.push(showAllTab);
    } else {
      resolvedTabs.unshift(showAllTab);
    }
  }

  const labelCounts = new Map();
  resolvedTabs.forEach((tab) => {
    labelCounts.set(tab.label, (labelCounts.get(tab.label) || 0) + 1);
  });

  return resolvedTabs.map((tab) => ({
    ...tab,
    label:
      labelCounts.get(tab.label) > 1
        ? truncateDatasetOrganizationLabel(tab.title)
        : tab.label,
  }));
});

const datasetOrganizationTabOptions = computed(() =>
  datasetOrganizationTabs.value.map((tab) => ({
    value: tab.key,
    label: tab.label,
    activeLabel: tab.title,
    title: tab.title,
  })),
);

const activeDatasetOrganizationTab = computed(() =>
  datasetOrganizationTabs.value.find(
    (tab) => tab.key === activeDatasetOrganizationTabKey.value,
  ) ||
  datasetOrganizationTabs.value[0] ||
  null,
);

watch(
  datasetOrganizationTabs,
  (tabs) => {
    if (tabs.length === 0) {
      activeDatasetOrganizationTabKey.value = "";
      return;
    }

    const activeKey = String(activeDatasetOrganizationTabKey.value || "");
    if (tabs.some((tab) => tab.key === activeKey)) {
      return;
    }

    const preferredTab =
      tabs.find((tab) => tab.key === "all") ||
      tabs.find((tab) => tab.key === "global") ||
      tabs.find((tab) => tab.orgId === currentUserOrgId.value) ||
      tabs[0];
    activeDatasetOrganizationTabKey.value = preferredTab?.key || "";
  },
  { immediate: true },
);

watch(activeDatasetOrganizationTabKey, (value) => {
  writeSessionStorageJson(DATASET_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, value);
  closeFloatingExportMenu();
  activeDatasetTableActionMenuKey.value = "";
  cancelInlineDatasetRename(true);
  datasetTableCurrentPage.value = 1;
});

const datasetTableRows = computed(() => activeDatasetOrganizationTab.value?.items || []);

const datasetsPerPage = 10;

const datasetTableTotalPages = computed(() =>
  Math.max(1, Math.ceil(datasetTableRows.value.length / datasetsPerPage)),
);

const datasetTableStartIndex = computed(() => {
  const currentPage = Math.min(
    datasetTableCurrentPage.value,
    datasetTableTotalPages.value,
  );
  return (currentPage - 1) * datasetsPerPage;
});

const datasetTableEndIndex = computed(
  () => datasetTableStartIndex.value + datasetsPerPage,
);

const paginatedDatasetTableRows = computed(() =>
  datasetTableRows.value.slice(
    datasetTableStartIndex.value,
    datasetTableEndIndex.value,
  ),
);

const datasetTableStartItem = computed(() =>
  datasetTableRows.value.length > 0 ? datasetTableStartIndex.value + 1 : 0,
);

const datasetTableEndItem = computed(() =>
  Math.min(datasetTableEndIndex.value, datasetTableRows.value.length),
);

const showDatasetTableOrganizationColumn = computed(() => {
  return true;
});

const getDatasetTableRowClass = (dataset) => ({
  "dataset-table-row--renaming": isDatasetBeingRenamed(dataset),
  "dataset-table-row--menu-open":
    activeDatasetTableActionMenuKey.value ===
      getDatasetTableActionMenuKey(dataset) ||
    activeExportMenuKey.value === getDatasetFormatKey(dataset),
});

const getDatasetTableActionMenuKey = (dataset) =>
  `dataset-table-actions:${getDatasetFormatKey(dataset)}`;

const toggleDatasetTableActionMenu = (menuKey) => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  const shouldOpen = activeDatasetTableActionMenuKey.value !== menuKey;
  activeDatasetTableActionMenuKey.value =
    shouldOpen ? menuKey : "";
  closeFloatingExportMenu();
  if (shouldOpen) {
    isTemplateMenuOpen.value = false;
    isDatasetSearchModeMenuOpen.value = false;
  }
};

const onDatasetTablePageChange = (event) => {
  const pageIndex = Number(event?.page);
  if (!Number.isFinite(pageIndex) || pageIndex < 0) {
    return;
  }
  datasetTableCurrentPage.value = pageIndex + 1;
};

watch(datasetTableTotalPages, (pages) => {
  if (datasetTableCurrentPage.value > pages) {
    datasetTableCurrentPage.value = pages;
  }
  if (datasetTableCurrentPage.value < 1) {
    datasetTableCurrentPage.value = 1;
  }
});

watch([datasetSearchQuery, datasetSearchMode, datasetViewMode], () => {
  datasetTableCurrentPage.value = 1;
});

const isKhmerLocale = () => String(locale.value || "").toLowerCase() === "km";

const getUiLocaleTag = () => "en-US";

const formatLocalizedNumber = (value) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return String(value ?? "");
  }
  return new Intl.NumberFormat(getUiLocaleTag()).format(numericValue);
};

const formatLocalizedDate = (value) => {
  if (!value) {
    return "";
  }
  const dateValue = new Date(value);
  if (Number.isNaN(dateValue.getTime())) {
    return String(value);
  }
  if (isKhmerLocale()) {
    const month = String(dateValue.getMonth() + 1).padStart(2, "0");
    const day = String(dateValue.getDate()).padStart(2, "0");
    const year = String(dateValue.getFullYear());
    return `${month}/${day}/${year}`;
  }
  return new Intl.DateTimeFormat(getUiLocaleTag()).format(dateValue);
};

const KHMER_RELATIVE_UNITS = {
  second: "វិនាទី",
  minute: "នាទី",
  hour: "ម៉ោង",
  day: "ថ្ងៃ",
  week: "សប្ដាហ៍",
  month: "ខែ",
  year: "ឆ្នាំ",
};

const formatKhmerRelativeTime = (roundedDuration, unit) => {
  const absValue = Math.max(0, Math.abs(Math.round(roundedDuration)));
  const numberText = String(absValue);
  const unitText = KHMER_RELATIVE_UNITS[unit] || KHMER_RELATIVE_UNITS.day;
  if (roundedDuration <= 0) {
    return `${numberText} ${unitText}មុន`;
  }
  return `ក្នុង ${numberText} ${unitText}`;
};

const formatLocalizedRelativeTime = (value, fallbackValue = "") => {
  if (!value) {
    return String(fallbackValue ?? "");
  }
  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) {
    return String(fallbackValue ?? "");
  }

  const diffSeconds = Math.round((timestamp - Date.now()) / 1000);
  const divisions = [
    { amount: 60, unit: "second" },
    { amount: 60, unit: "minute" },
    { amount: 24, unit: "hour" },
    { amount: 7, unit: "day" },
    { amount: 4.34524, unit: "week" },
    { amount: 12, unit: "month" },
    { amount: Number.POSITIVE_INFINITY, unit: "year" },
  ];

  let duration = diffSeconds;
  let unit = "second";

  for (const division of divisions) {
    if (Math.abs(duration) < division.amount) {
      unit = division.unit;
      break;
    }
    duration /= division.amount;
  }

  const roundedDuration = Math.round(duration);
  if (isKhmerLocale()) {
    return formatKhmerRelativeTime(roundedDuration, unit);
  }
  return new Intl.RelativeTimeFormat(getUiLocaleTag(), {
    numeric: "always",
  }).format(roundedDuration, unit);
};

// datasetSearchEmptyMessage: Computed value derived from reactive state.
const datasetSearchEmptyMessage = computed(() => {
  const searchMode = datasetSearchMode.value;
  const query = String(datasetSearchQuery.value || "").trim();
  if (!query) {
    return t("datasetPage.searchPopup.stateNoDatasets");
  }
  if (isDeepSearchingDatasets.value) {
    return t("datasetPage.searchPopup.stateSearching", {
      mode: selectedDatasetSearchMode.value.label,
    });
  }
  if (searchMode === "dataset") {
    return t("datasetPage.searchPopup.noDatasetMatch", { query });
  }
  if (searchMode === "intent") {
    return t("datasetPage.searchPopup.noIntentMatch", { query });
  }
  return t("datasetPage.searchPopup.noPatternMatch", { query });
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
const buildDatasetSuggestionItem = (datasetName, options = {}) => ({
  kind: "dataset",
  datasetName,
  datasetId: options.datasetId ?? null,
  organizationName: String(options.organizationName || "").trim(),
  visibility: normalizeDatasetVisibility(options.visibility),
  tagName: "",
  primary: datasetName,
  secondary: String(options.secondary || "").trim(),
  path: datasetName,
});

// buildIntentSuggestionItem: Helper function used by this page.
const buildIntentSuggestionItem = (datasetName, tagName, options = {}) => ({
  kind: "intent",
  datasetName,
  datasetId: options.datasetId ?? null,
  organizationName: String(options.organizationName || "").trim(),
  visibility: normalizeDatasetVisibility(options.visibility),
  tagName,
  primary: tagName,
  secondary: [t("datasetPage.searchPopup.datasetIntentSecondary", {
    dataset: datasetName,
  }), String(options.scopeLabel || "").trim()]
    .filter(Boolean)
    .join(" · "),
  path: `${datasetName}/${tagName}`,
});

// buildPatternSuggestionItem: Helper function used by this page.
const buildPatternSuggestionItem = (datasetName, tagName, pattern, options = {}) => ({
  kind: "pattern",
  datasetName,
  datasetId: options.datasetId ?? null,
  organizationName: String(options.organizationName || "").trim(),
  visibility: normalizeDatasetVisibility(options.visibility),
  tagName,
  pattern,
  primary: pattern,
  secondary: [t("datasetPage.searchPopup.datasetPatternSecondary", {
    dataset: datasetName,
    tag: tagName,
  }), String(options.scopeLabel || "").trim()]
    .filter(Boolean)
    .join(" · "),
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
  const datasetId = Number(rawItem.dataset_id ?? rawItem.datasetId ?? 0) || null;
  const organizationName = String(
    rawItem.organization_name ?? rawItem.organizationName ?? "",
  ).trim();
  const visibility = normalizeDatasetVisibility(
    rawItem.visibility ?? rawItem.scope,
  );
  const scopeLabel = visibility === "global"
    ? t("common.global")
    : organizationName || getDatasetOrganizationName(rawItem);
  const tagName = String(rawItem.tag ?? rawItem.tag_name ?? "").trim();
  const pattern = String(rawItem.pattern ?? "").trim();

  if (!datasetName) {
    return null;
  }

  if (kind === "intent" && tagName) {
    return buildIntentSuggestionItem(datasetName, tagName, {
      datasetId,
      organizationName,
      visibility,
      scopeLabel,
    });
  }

  if (kind === "pattern" && tagName && pattern) {
    return buildPatternSuggestionItem(datasetName, tagName, pattern, {
      datasetId,
      organizationName,
      visibility,
      scopeLabel,
    });
  }

  return buildDatasetSuggestionItem(datasetName, {
    datasetId,
    organizationName,
    visibility,
    secondary: scopeLabel,
  });
};

// refreshDatasetSearchSuggestions: Async helper function used by this page.
const refreshDatasetSearchSuggestions = async () => {
  const requestId = ++datasetSearchSuggestionRequestId.value;
  const queryText = String(datasetSearchQuery.value || "").trim();
  const searchMode = String(datasetSearchMode.value || "dataset")
    .trim()
    .toLowerCase();

  if (!queryText) {
    datasetSearchSuggestions.value = [];
    activeDatasetSearchSuggestionIndex.value = -1;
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
    if (requestId === datasetSearchSuggestionRequestId.value) {
      isDatasetSearchSuggestionLoading.value = false;
    }
  }
};

// goToIntentForm: Helper function used by this page.
const goToIntentForm = (datasetName, tagName, queryText = "", options = {}) => {
  const jumpPattern = String(options?.jumpPattern ?? "").trim();
  const query = {
    ...getSearchQueryParams(queryText),
    ...(jumpPattern ? { jumpPattern } : {}),
  };
  if (options?.datasetId) {
    query.datasetId = String(options.datasetId);
  }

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
const goToIntentInDataList = (datasetName, tagName, options = {}) => {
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
      ...(options?.datasetId ? { datasetId: String(options.datasetId) } : {}),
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
    closeFloatingExportMenu();
  }
};

// selectDatasetSearchMode: Helper function used by this page.
const selectDatasetSearchMode = (nextMode) => {
  const normalizedNextMode = String(nextMode || "")
    .trim()
    .toLowerCase();
  const isSupported = datasetSearchModeOptions.value.some(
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
  if (!String(datasetSearchQuery.value || "").trim()) {
    closeDatasetSearchSuggestions();
    return;
  }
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
    goToIntentInDataList(item.datasetName, item.tagName, {
      datasetId: item.datasetId,
    });
    return;
  }

  if (item.kind === "pattern" && item.datasetName && item.tagName) {
    datasetSearchQuery.value = item.pattern || queryText;
    closeDatasetSearchSuggestions();
    goToIntentForm(
      item.datasetName,
      item.tagName,
      queryText || item.pattern || item.tagName,
      {
        jumpPattern: item.pattern || queryText,
        datasetId: item.datasetId,
      },
    );
    return;
  }

  if (item.datasetName) {
    datasetSearchQuery.value = item.datasetName;
    closeDatasetSearchSuggestions();
    goPageDetail(item, queryText || item.datasetName);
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
        ? t("datasetPage.searchPopup.noIntentMatch", { query: queryText })
        : searchMode === "pattern"
          ? t("datasetPage.searchPopup.noPatternMatch", { query: queryText })
          : t("datasetPage.searchPopup.noDatasetMatch", { query: queryText });
    await alertDialog(noMatchMessage, {
      title: t("datasetPage.searchPopup.title"),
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

const getInlineRenameDatasetKey = (dataset) =>
  String(dataset?.id ?? dataset?.name ?? "");

const isDatasetBeingRenamed = (dataset) =>
  getInlineRenameDatasetKey(dataset) === inlineRenameDatasetKey.value;

const setDatasetRenameInputRef = (element) => {
  datasetRenameInputRef.value = element;
};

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
  datasetContext = null,
) => {
  const targetScopeKey =
    typeof datasetContext === "string"
      ? datasetContext
      : datasetContext
        ? getDatasetScopeKey(datasetContext)
        : getCreateDatasetScopeKey();
  const hasNameConflict = datasets.value.some((dataset) => {
    const existingName = normalizeDatasetNameInput(dataset?.name);
    const existingScopeKey = getDatasetScopeKey(dataset);
    return (
      existingName === normalizedDatasetName &&
      existingScopeKey === targetScopeKey &&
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
          t("datasetPage.dialogs.importPreviewFailed"),
        ),
        {
          title: t("datasetPage.dialogs.importTitle"),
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
      t("datasetPage.dialogs.invalidImportContent"),
      {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "warning",
      },
    );
    return null;
  }

  if (!datasetExists) {
    const confirmedCreateNew = await confirmDialog(
      t("datasetPage.dialogs.importConfirm", {
        dataset: targetDatasetName,
      }),
      {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "warning",
        confirmText: t("datasetPage.dialogs.importAction"),
        cancelText: t("common.cancel"),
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

  const conflictMessage = buildImportConflictChoiceMessage({
    summaryText: buildImportSuccessSummaryMessage(previewPayload),
  });

  const conflictChoice = await choiceDialog(conflictMessage, {
    title: t("datasetPage.dialogs.datasetExistsTitle", {
      dataset: targetDatasetName,
    }),
    variant: "warning",
    confirmText: t("common.update"),
    denyText: t("datasetPage.dialogs.createNewAction"),
    cancelText: t("common.cancel"),
  });

  if (conflictChoice === "confirm") {
    const confirmedUpdate = await confirmDialog(
      t("datasetPage.dialogs.updateConfirm", {
        dataset: targetDatasetName,
      }),
      {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "warning",
        confirmText: t("common.update"),
        cancelText: t("common.cancel"),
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
      t("datasetPage.dialogs.createNewConfirm", {
        dataset: targetDatasetName,
      }),
      {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "warning",
        confirmText: t("datasetPage.dialogs.createNewAction"),
        cancelText: t("common.cancel"),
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

const resetMergePreviewState = () => {
  mergePreviewPayload.value = null;
};

const markMergeDatasetNameDirty = () => {
  isMergeNameDirty.value = true;
};

const markMergeDatasetDescriptionDirty = () => {
  isMergeDescriptionDirty.value = true;
};

const syncMergeDatasetDrafts = () => {
  const datasetA = selectedMergeDatasetA.value;
  const datasetB = selectedMergeDatasetB.value;
  const defaultName =
    datasetA && datasetB ? buildDefaultMergedDatasetName(datasetA, datasetB) : "";
  const defaultDescription =
    datasetA && datasetB
      ? buildDefaultMergedDatasetDescription(datasetA, datasetB)
      : "";

  if (!isMergeNameDirty.value) {
    mergeDatasetName.value = defaultName;
  }
  if (!isMergeDescriptionDirty.value) {
    mergeDatasetDescription.value = defaultDescription;
  }
};

const resetMergeDatasetModalState = () => {
  const defaultSourceA = mergeDatasetCandidates.value[0] || null;
  const defaultSourceB = defaultSourceA
    ? datasetsSortedForMerge.value.find(
        (dataset) =>
          getDatasetId(dataset) !== getDatasetId(defaultSourceA) &&
          getDatasetScopeKey(dataset) === getDatasetScopeKey(defaultSourceA),
      ) || null
    : null;

  mergeSourceDatasetAId.value = defaultSourceA
    ? String(getDatasetId(defaultSourceA))
    : "";
  mergeSourceDatasetBId.value = defaultSourceB
    ? String(getDatasetId(defaultSourceB))
    : "";
  isMergeNameDirty.value = false;
  isMergeDescriptionDirty.value = false;
  syncMergeDatasetDrafts();
  resetMergePreviewState();
};

const openMergeDatasetModal = () => {
  if (!hasMergeDatasetPairAvailable.value) {
    return;
  }
  resetMergeDatasetModalState();
  isMergeModalVisible.value = true;
  isMergePreviewModalVisible.value = false;
};

const closeMergeDatasetModal = () => {
  isMergeModalVisible.value = false;
  isMergePreviewModalVisible.value = false;
  mergeSourceDatasetAId.value = "";
  mergeSourceDatasetBId.value = "";
  mergeDatasetName.value = "";
  mergeDatasetDescription.value = "";
  isMergeNameDirty.value = false;
  isMergeDescriptionDirty.value = false;
  isMergePreviewLoading.value = false;
  isApplyingMerge.value = false;
  resetMergePreviewState();
};

const returnToMergeDatasetModal = () => {
  isMergePreviewModalVisible.value = false;
  isMergeModalVisible.value = true;
};

const formatMergePreviewList = (values) => {
  if (!Array.isArray(values) || values.length === 0) {
    return t("datasetPage.merge.none");
  }
  return values
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(", ");
};

const formatMergeDynamicPreviewList = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    return t("datasetPage.merge.none");
  }

  return items
    .map((item) => {
      const keys = Array.isArray(item?.key) ? item.key.filter(Boolean).join(", ") : "";
      const values = Array.isArray(item?.values_added)
        ? item.values_added.filter(Boolean).join(", ")
        : "";
      if (keys && values) {
        return `${keys}: ${values}`;
      }
      return keys || values || "";
    })
    .filter(Boolean)
    .join(" | ");
};

const formatMergeContextResolution = (value) => {
  if (!value || typeof value !== "object") {
    return t("datasetPage.merge.none");
  }

  const contextSet = value.context_set;
  const contextFilter = value.context_filter;
  const parts = [];

  if (contextSet?.status) {
    parts.push(
      `${t("datasetPage.merge.contextSetLabel")}: ${t(
        `datasetPage.merge.contextStatus.${contextSet.status}`,
      )}${contextSet.resolved_value ? ` (${contextSet.resolved_value})` : ""}`,
    );
  }

  if (contextFilter?.status) {
    parts.push(
      `${t("datasetPage.merge.contextFilterLabel")}: ${t(
        `datasetPage.merge.contextStatus.${contextFilter.status}`,
      )}${contextFilter.resolved_value ? ` (${contextFilter.resolved_value})` : ""}`,
    );
  }

  return parts.join(" | ") || t("datasetPage.merge.none");
};

const buildMergeDatasetsPayload = () => ({
  source_dataset_ids: [
    Number(mergeSourceDatasetAId.value || 0),
    Number(mergeSourceDatasetBId.value || 0),
  ],
  merged_dataset_name: normalizeDatasetNameInput(mergeDatasetName.value),
  description: String(mergeDatasetDescription.value || "").trim(),
});

const handlePreviewMergeDatasets = async () => {
  if (!canPreviewMergeDatasets.value || isMergePreviewLoading.value) {
    return;
  }

  isMergePreviewLoading.value = true;
  try {
    const response = await previewMergeDatasetsApi(buildMergeDatasetsPayload());
    mergePreviewPayload.value = response?.data?.data || null;
    if (mergePreviewPayload.value) {
      isMergeModalVisible.value = false;
      isMergePreviewModalVisible.value = true;
    }
  } catch (error) {
    console.error("Dataset merge preview failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.merge.previewFailed")),
      {
        title: t("datasetPage.merge.dialogTitle"),
        variant: "error",
      },
    );
  } finally {
    isMergePreviewLoading.value = false;
  }
};

const handleApplyMergeDatasets = async () => {
  if (!canApplyMergeDatasets.value || isApplyingMerge.value) {
    return;
  }

  const sourceDatasetA = selectedMergeDatasetA.value;
  const sourceDatasetB = selectedMergeDatasetB.value;
  if (!sourceDatasetA || !sourceDatasetB) {
    return;
  }

  isApplyingMerge.value = true;
  try {
    const payload = buildMergeDatasetsPayload();
    const response = await mergeDatasetsApi(payload);
    const mergedDataset = response?.data?.data?.dataset || {};
    const mergedDatasetName =
      String(mergedDataset?.name || payload.merged_dataset_name || "").trim() ||
      t("datasetPage.merge.title");

    await fetchDatasets();
    closeMergeDatasetModal();

    await alertDialog(
      t("datasetPage.merge.success", { dataset: mergedDatasetName }),
      {
        title: t("datasetPage.merge.dialogTitle"),
        variant: "success",
      },
    );

    const shouldDeleteSources = await confirmDialog(
      t("datasetPage.merge.deleteSourcesConfirm", {
        datasetA: sourceDatasetA.name,
        datasetB: sourceDatasetB.name,
      }),
      {
        title: t("datasetPage.merge.deleteSourcesTitle"),
        variant: "warning",
        confirmText: t("common.delete"),
        cancelText: t("datasetPage.merge.keepSourcesAction"),
      },
    );

    if (!shouldDeleteSources) {
      return;
    }

    const failedDeletes = [];
    for (const dataset of [sourceDatasetA, sourceDatasetB]) {
      try {
        await deleteDatasetByNameApi(dataset.name, {
          params: getDatasetApiParams(dataset),
        });
      } catch (error) {
        console.error("Failed to delete merged source dataset:", error);
        failedDeletes.push(dataset.name);
      }
    }

    await fetchDatasets();

    if (failedDeletes.length > 0) {
      await alertDialog(
        t("datasetPage.merge.deleteSourcesPartialFailed", {
          datasets: failedDeletes.join(", "),
        }),
        {
          title: t("datasetPage.merge.deleteSourcesTitle"),
          variant: "warning",
        },
      );
      return;
    }

    await alertDialog(t("datasetPage.merge.deleteSourcesSuccess"), {
      title: t("datasetPage.merge.deleteSourcesTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Dataset merge failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.merge.mergeFailed")),
      {
        title: t("datasetPage.merge.dialogTitle"),
        variant: "error",
      },
    );
  } finally {
    isApplyingMerge.value = false;
  }
};

watch(mergeSourceDatasetAOptions, (options) => {
  if (!isMergeModalVisible.value) {
    return;
  }
  const selectedValue = String(mergeSourceDatasetAId.value || "");
  if (options.some((option) => String(option.value) === selectedValue)) {
    return;
  }
  mergeSourceDatasetAId.value = options[0]?.value || "";
});

watch(mergeSourceDatasetBOptions, (options) => {
  if (!isMergeModalVisible.value) {
    return;
  }
  const selectedValue = String(mergeSourceDatasetBId.value || "");
  if (options.some((option) => String(option.value) === selectedValue)) {
    return;
  }
  mergeSourceDatasetBId.value = options[0]?.value || "";
});

watch([selectedMergeDatasetA, selectedMergeDatasetB], () => {
  syncMergeDatasetDrafts();
});

watch(
  [
    mergeSourceDatasetAId,
    mergeSourceDatasetBId,
    mergeDatasetName,
    mergeDatasetDescription,
  ],
  () => {
    resetMergePreviewState();
  },
);

watch(
  () => datasetSearchQuery.value,
  () => {
    if (!isDatasetSearchFocused.value) {
      return;
    }
    if (!String(datasetSearchQuery.value || "").trim()) {
      closeDatasetSearchSuggestions();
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
    if (!String(datasetSearchQuery.value || "").trim()) {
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
  if (
    activeExportMenuKey.value &&
    !target.closest(".export-menu") &&
    !target.closest(".dataset-export-options--floating")
  ) {
    closeFloatingExportMenu();
  }
  if (
    activeDatasetTableActionMenuKey.value &&
    !target.closest(".dataset-table-actions-menu")
  ) {
    activeDatasetTableActionMenuKey.value = "";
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
  restoreDatasetViewMode();
  fetchDatasets();
  window.addEventListener("resize", handleFloatingExportMenuViewportChange);
  document.addEventListener("scroll", handleFloatingExportMenuViewportChange, true);
  document.addEventListener("click", handleGlobalClick);
});

onUnmounted(() => {
  clearDatasetSearchDebounce();
  if (floatingExportMenuAnimationFrame) {
    window.cancelAnimationFrame(floatingExportMenuAnimationFrame);
    floatingExportMenuAnimationFrame = 0;
  }
  window.removeEventListener("resize", handleFloatingExportMenuViewportChange);
  document.removeEventListener("scroll", handleFloatingExportMenuViewportChange, true);
  document.removeEventListener("click", handleGlobalClick);
});

// toggleTemplateMenu: Helper function used by this page.
const toggleTemplateMenu = () => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  isTemplateMenuOpen.value = !isTemplateMenuOpen.value;
  if (isTemplateMenuOpen.value) {
    closeFloatingExportMenu();
    isDatasetSearchModeMenuOpen.value = false;
  }
};

// toggleExportMenu: Helper function used by this page.
const toggleExportMenu = (menuKey, event) => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  if (activeExportMenuKey.value === menuKey) {
    closeFloatingExportMenu();
    return;
  }

  activeExportMenuTriggerEl.value =
    event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  exportMenuStyle.value = buildFloatingExportMenuStyle(
    activeExportMenuTriggerEl.value,
  );
  activeExportMenuKey.value = menuKey;
  isTemplateMenuOpen.value = false;
  isDatasetSearchModeMenuOpen.value = false;
  nextTick(() => {
    syncFloatingExportMenuPosition();
  });
};
// openModal: Function handling page workflow.
function openModal() {
  isModalVisible.value = true;
}
// addnewDataset: Function handling page workflow.
function addnewDataset() {
  openModal();
}

// closeModal: Function handling page workflow.
function closeModal() {
  isModalVisible.value = false;
  // Reset form fields
  newDatasetName.value = "";
  newDatasetDescription.value = "";
  newDatasetVisibility.value = "organization";
}

const isAdmin = computed(() => {
  const role = String(authStore.backendUser?.role || "").trim().toLowerCase();
  return role === "admin" || role === "superadmin";
});

const activeVisibilityMenuDatasetId = ref(null);

function toggleVisibilityMenu(datasetId, event) {
  event.stopPropagation();
  if (activeVisibilityMenuDatasetId.value === datasetId) {
    activeVisibilityMenuDatasetId.value = null;
  } else {
    activeVisibilityMenuDatasetId.value = datasetId;
    closeFloatingExportMenu();
    isTemplateMenuOpen.value = false;
    isDatasetSearchModeMenuOpen.value = false;
    activeDatasetTableActionMenuKey.value = "";
  }
}

function closeVisibilityMenu() {
  activeVisibilityMenuDatasetId.value = null;
}

const handleGlobalClick = (event) => {
  if (!event.target.closest(".file-menu-wrapper")) {
    closeVisibilityMenu();
  }
};

async function changeDatasetVisibility(dataset, nextVisibility) {
  try {
    closeVisibilityMenu();
    await updateDatasetMetadataByName(dataset, {
      name: dataset.name,
      description: dataset.description,
      visibility: nextVisibility,
    });
    await fetchDatasets();
  } catch (error) {
    console.error("Failed to update dataset visibility:", error);
    await alertDialog(
      getApiErrorMessage(error, "Failed to update dataset visibility."),
      {
        title: t("datasetPage.dialogs.datasetTitle"),
      }
    );
  }
}

// updateDatasetMetadataByName: Async function handling page workflow.
async function updateDatasetMetadataByName(dataset, payload) {
  const requestBody = {
    name: payload.name ?? dataset.name,
    description: payload.description ?? dataset.description,
    visibility: payload.visibility ?? dataset.visibility,
  };

  await updateDatasetByNameApi(dataset.name, requestBody, {
    params: getDatasetApiParams(dataset),
  });
}

function cancelInlineDatasetRename(force = false) {
  if (isInlineRenameSubmitting.value && !force) {
    return;
  }
  inlineRenameDatasetKey.value = "";
  inlineRenameDatasetName.value = "";
}

async function startInlineDatasetRename(dataset) {
  if (!dataset) {
    return;
  }
  inlineRenameDatasetKey.value = getInlineRenameDatasetKey(dataset);
  inlineRenameDatasetName.value = String(dataset.name || "").trim();
  closeFloatingExportMenu();
  activeDatasetTableActionMenuKey.value = "";
  await nextTick();
  datasetRenameInputRef.value?.focus?.();
  datasetRenameInputRef.value?.select?.();
}

function handleInlineDatasetRenameBlur(dataset) {
  window.setTimeout(() => {
    if (!isDatasetBeingRenamed(dataset) || isInlineRenameSubmitting.value) {
      return;
    }
    cancelInlineDatasetRename();
  }, 120);
}

async function submitInlineDatasetRename(dataset) {
  if (!dataset || isInlineRenameSubmitting.value) {
    return;
  }

  isInlineRenameSubmitting.value = true;

  const sourceName = normalizeDatasetNameInput(dataset.name);
  const normalizedDatasetName = normalizeDatasetNameInput(
    inlineRenameDatasetName.value,
  );

  if (!normalizedDatasetName) {
    try {
      await alertDialog(t("datasetPage.dialogs.nameRequired"), {
        title: t("datasetPage.dialogs.datasetTitle"),
        variant: "warning",
      });
      await nextTick();
      datasetRenameInputRef.value?.focus?.();
    } finally {
      isInlineRenameSubmitting.value = false;
    }
    return;
  }

  if (normalizedDatasetName === sourceName) {
    isInlineRenameSubmitting.value = false;
    cancelInlineDatasetRename(true);
    return;
  }

  try {
    if (await checkDatasetNameConflict(normalizedDatasetName, sourceName, dataset)) {
      await nextTick();
      datasetRenameInputRef.value?.focus?.();
      datasetRenameInputRef.value?.select?.();
      return;
    }

    await updateDatasetMetadataByName(dataset, {
      name: normalizedDatasetName,
      description: String(dataset.description || "").trim(),
    });

    datasets.value = datasets.value.map((item) => {
      if (getInlineRenameDatasetKey(item) !== getInlineRenameDatasetKey(dataset)) {
        return item;
      }
      return {
        ...item,
        name: normalizedDatasetName,
      };
    });

    cancelInlineDatasetRename(true);
  } catch (error) {
    console.error("Dataset rename failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.saveFailed")),
      {
        title: t("datasetPage.dialogs.datasetTitle"),
        variant: "error",
      },
    );
    await nextTick();
    datasetRenameInputRef.value?.focus?.();
    datasetRenameInputRef.value?.select?.();
  } finally {
    isInlineRenameSubmitting.value = false;
  }
}

function handleDatasetCardClick(dataset) {
  if (inlineRenameDatasetKey.value) {
    return;
  }
  goPageDetail(dataset);
}

// handleDeleteDataset: Async function handling page workflow.
async function handleDeleteDataset(dataset) {
  const dbName = String(dataset?.name || "").trim();
  const confirmed = await confirmDialog(
    t("datasetPage.dialogs.deleteConfirm"),
    {
      title: t("datasetPage.dialogs.deleteTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await deleteDatasetByNameApi(dbName, {
      params: getDatasetApiParams(dataset),
    });
    await alertDialog(t("datasetPage.dialogs.deleteSuccess"), {
      title: t("datasetPage.dialogs.deleteTitle"),
      variant: "success",
    });
    await fetchDatasets();
  } catch (error) {
    console.error("Dataset deletion failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.deleteFailed")),
      {
        title: t("datasetPage.dialogs.deleteTitle"),
        variant: "error",
      },
    );
  }
}

// handleSubmit: Async function handling page workflow.
async function handleSubmit() {
  if (isSubmitting.value) return;
  if (!newDatasetName.value) {
    await alertDialog(t("datasetPage.dialogs.nameRequired"), {
      title: t("datasetPage.dialogs.datasetTitle"),
      variant: "warning",
    });
    return;
  }

  isSubmitting.value = true;

  try {
    const normalizedDatasetName = normalizeDatasetNameInput(
      newDatasetName.value,
    );
    const normalizedDescription = String(
      newDatasetDescription.value || "",
    ).trim();

    if (!normalizedDatasetName) {
      await alertDialog(t("datasetPage.dialogs.nameInvalid"), {
        title: t("datasetPage.dialogs.datasetTitle"),
        variant: "warning",
      });
      return;
    }

    if (await checkDatasetNameConflict(normalizedDatasetName, null, getCreateDatasetScopeKey())) {
      return;
    }

    newDatasetName.value = normalizedDatasetName;
    newDatasetDescription.value = normalizedDescription;
    newDatasetVisibility.value = normalizeDatasetVisibility(newDatasetVisibility.value);
    await createDatasetApi({
      name: normalizedDatasetName,
      description: normalizedDescription,
      visibility: newDatasetVisibility.value,
    });

    await fetchDatasets();
    closeModal();
    await alertDialog(t("datasetPage.dialogs.created"), {
      title: t("datasetPage.dialogs.datasetTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to save dataset:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.saveFailed")),
      {
        title: t("datasetPage.dialogs.datasetTitle"),
        variant: "error",
      },
    );
  } finally {
    isSubmitting.value = false;
  }
}
// goPageDetail: Function handling page workflow.
function goPageDetail(datasetOrSuggestion, queryText = "") {
  const datasetName = String(
    datasetOrSuggestion?.datasetName ?? datasetOrSuggestion?.name ?? datasetOrSuggestion ?? "",
  ).trim();
  router.push({
    name: "dataList",
    params: { name: datasetName },
    query: buildDatasetRouteQuery(
      datasetOrSuggestion,
      getSearchQueryParams(queryText),
    ),
  });
}
// handleDuplicateDataset: Async function handling page workflow.
async function handleDuplicateDataset(dataset) {
  const dbName = String(dataset?.name || "").trim();
  const confirmed = await confirmDialog(
    t("datasetPage.dialogs.duplicateConfirm"),
    {
      title: t("datasetPage.dialogs.duplicateTitle"),
      variant: "warning",
      confirmText: t("datasetPage.dialogs.duplicateAction"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    const res = await duplicateDatasetByNameApi(dbName, {
      params: getDatasetApiParams(dataset),
    });

    if (res.status >= 200 && res.status < 300) {
      await fetchDatasets();
      await alertDialog(t("datasetPage.dialogs.duplicateSuccess"), {
        title: t("datasetPage.dialogs.duplicateTitle"),
        variant: "success",
      });
    } else {
      await alertDialog(t("datasetPage.dialogs.duplicateFailed"), {
        title: t("datasetPage.dialogs.duplicateTitle"),
        variant: "error",
      });
    }
  } catch (error) {
    console.error("Dataset duplication failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.duplicateFailed")),
      {
        title: t("datasetPage.dialogs.duplicateTitle"),
        variant: "error",
      },
    );
  }
}

// handleExportDataset: Async function handling page workflow.
async function handleExportDataset(dataset, exportFormat = "json") {
  const dbName = String(dataset?.name || "").trim();
  if (isImporting.value) {
    await alertDialog(t("datasetPage.dialogs.exportWaitImport"), {
      title: t("datasetPage.dialogs.exportTitle"),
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
    normalizedFormat === "xlsx" ? t("common.excel") : normalizedFormat.toUpperCase();

  const confirmed = await confirmDialog(
    t("datasetPage.dialogs.exportConfirm", {
      dataset: dbName,
      format: exportFormatLabel,
    }),
    {
      title: t("datasetPage.dialogs.exportTitle"),
      variant: "warning",
      confirmText: t("common.export"),
      cancelText: t("common.cancel"),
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
      params: {
        ...getDatasetApiParams(dataset),
      },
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
    await alertDialog(t("common.exported"), {
      title: t("datasetPage.dialogs.exportTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Dataset export failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.exportFailed")),
      {
        title: t("datasetPage.dialogs.exportTitle"),
        variant: "error",
      },
    );
  } finally {
    isExporting.value = false;
  }
}

// chooseExportFormat: Async function handling page workflow.
async function chooseExportFormat(dataset, format) {
  closeFloatingExportMenu();
  activeDatasetTableActionMenuKey.value = "";
  await handleExportDataset(dataset, format);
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
    await alertDialog(t("common.downloaded"), {
      title: t("datasetPage.dialogs.templateTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Template download failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("datasetPage.dialogs.templateFailed")),
      {
        title: t("datasetPage.dialogs.templateTitle"),
        variant: "error",
      },
    );
  }
}

// IMPORT_FILE_ACCEPT: Local value/helper used by this page.
const IMPORT_FILE_ACCEPT =
  ".json,.xlsx,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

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
    await alertDialog(t("datasetPage.dialogs.unsupportedFileType"), {
      title: t("datasetPage.dialogs.importTitle"),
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
      await alertDialog(t("datasetPage.dialogs.invalidJson"), {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "error",
      });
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
    await alertDialog(
      t("datasetPage.dialogs.importSuccess", {
        dataset: importedDatasetName,
      }),
      {
        title: t("datasetPage.dialogs.importTitle"),
        variant: "success",
      },
    );
  } catch (error) {
    console.error("Dataset import failed:", error);
    const fallbackMessage = !error?.response
      ? t("datasetPage.dialogs.importBackendUnavailable", {
          url: API_BASE_URL,
        })
      : t("datasetPage.dialogs.importFailed");
    await alertDialog(getApiErrorMessage(error, fallbackMessage), {
      title: t("datasetPage.dialogs.importTitle"),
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
