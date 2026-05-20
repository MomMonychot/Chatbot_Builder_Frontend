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
          :container-class="[
            'app-page-header',
            'dataset-page-header',
            { 'filters-hidden': !isHeaderControlsVisible },
          ]"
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
            <div class="btn-container">
            <div
              v-show="isHeaderControlsVisible"
              class="dataset-header-controls-group"
            >
              <button
                type="button"
                class="dataset-controls-toggle"
                aria-expanded="true"
                :aria-label="t('datasetPage.hideControls')"
                :title="t('datasetPage.hideControls')"
                @click="toggleHeaderControlsVisibility"
              >
                <AppIcon name="chevron-right" />
              </button>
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
                  @click="setDatasetViewMode(option.value)"
                >
                  {{ option.label }}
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
                  <button
                    class="file-menu-item"
                    :disabled="isImporting || isExporting"
                    @click.stop="downloadTemplateFile('csv')"
                  >
                    {{ t("common.csv") }}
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
                accept=".json,.csv,.xlsx"
                class="visually-hidden"
                @change="handleImportDataset"
              />
              <button
                id="add-new-dataset-btn"
                class="add-dataset-button green-700"
                :aria-label="t('datasetPage.createDataset')"
                @click="addnewDataset"
              >
                {{ t("datasetPage.createDataset") }}
              </button>
            </div>
            <div
              v-show="!isHeaderControlsVisible"
              class="dataset-header-toggle-group"
            >
              <button
                type="button"
                class="dataset-controls-toggle"
                aria-expanded="false"
                :aria-label="t('datasetPage.showControls')"
                :title="t('datasetPage.showControls')"
                @click="toggleHeaderControlsVisibility"
              >
                <AppIcon name="chevron-left" />
              </button>
            </div>
          </div>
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
                v-else-if="datasetGroups.length === 0"
                class="empty-trained-models-message"
              >
                {{ datasetSearchEmptyMessage }}
              </div>
              <div v-else-if="datasetViewMode === 'list'" class="dataset-table-shell">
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
                      :header-style="{ width: '16rem' }"
                      :body-style="{ width: '16rem' }"
                    >
                      <template #header>
                        <div class="dataset-table-organization-header">
                          {{ t("userAccessPage.table.organization") }}
                        </div>
                      </template>
                      <template #body="{ data }">
                        <div class="dataset-table-organization-cell-wrap">
                          <span class="dataset-table-organization-cell">
                            {{ getDatasetScopeLabel(data) }}
                          </span>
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
                      :header="t('common.actions')"
                      class="table-actions-column"
                      :header-style="{ width: '1%', textAlign: 'center' }"
                      :body-style="{ textAlign: 'center' }"
                    >
                      <template #body="{ data }">
                        <div class="table-actions dataset-table-actions" @click.stop>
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
                              <div class="file-menu-wrapper export-menu" @click.stop>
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
                                    toggleExportMenu(getDatasetFormatKey(data), $event)
                                  "
                                />
                                <Teleport to="body">
                                  <div
                                  v-if="
                                    activeExportMenuKey === getDatasetFormatKey(data)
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
                                  <button
                                    type="button"
                                    class="dataset-export-option"
                                    :disabled="isImporting || isExporting"
                                    @click.stop="chooseExportFormat(data, 'csv')"
                                  >
                                    {{ t("common.csv") }}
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
              <div v-else class="dataset-groups">
                <section
                  v-for="group in datasetGroups"
                  :key="group.key"
                  class="dataset-group-block"
                >
                  <header
                    class="dataset-group-head"
                    :class="{ collapsed: isDatasetGroupHidden(group.key) }"
                  >
                    <div class="dataset-group-copy">
                      <h2>{{ group.title }}</h2>
                    </div>
                    <div class="dataset-group-head-actions">
                      <span
                        v-if="!isDatasetGroupHidden(group.key)"
                        class="dataset-group-count"
                      >
                        {{ formatLocalizedNumber(group.items.length) }}
                      </span>
                      <button
                        type="button"
                        class="dataset-group-collapse-button"
                        :aria-label="
                          isDatasetGroupHidden(group.key)
                            ? t('common.showHeader')
                            : t('common.hideHeader')
                        "
                        :aria-expanded="
                          String(!isDatasetGroupHidden(group.key))
                        "
                        @click="toggleDatasetGroupVisibility(group.key)"
                      >
                        <AppIcon
                          :name="
                            isDatasetGroupHidden(group.key)
                              ? 'chevron-right'
                              : 'chevron-down'
                          "
                        />
                      </button>
                    </div>
                  </header>
                  <div
                    v-if="
                      datasetViewMode === 'column' &&
                      !isDatasetGroupHidden(group.key)
                    "
                    class="dataset-group-scroller"
                    :class="{ 'menu-open': Boolean(activeExportMenuKey) }"
                    @wheel="handleDatasetRowWheel"
                  >
                    <div class="dataset-group-track">
                      <article
                        v-for="data in group.items"
                        :key="data.id"
                        @click="handleDatasetCardClick(data)"
                        @keydown.enter.self.prevent="handleDatasetCardClick(data)"
                        @keydown.space.self.prevent="handleDatasetCardClick(data)"
                        class="dataset-card dataset-row-card"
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
                              <button
                                type="button"
                                class="dataset-export-option"
                                :disabled="isImporting || isExporting"
                                @click.stop="chooseExportFormat(data, 'csv')"
                              >
                                {{ t("common.csv") }}
                              </button>
                              </div>
                            </Teleport>
                          </div>
                        </div>
                      </article>
                    </div>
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
          <h2 class="dataset-modal-title">
            {{ t("datasetPage.modal.addTitle") }}
          </h2>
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
          <div v-if="isAdmin" class="dataset-modal-field">
            <label class="dataset-modal-label" for="datasetVisibility">
              {{ t("datasetPage.scope.selectorLabel") }}
            </label>
            <select
              id="datasetVisibility"
              v-model="newDatasetVisibility"
              class="dataset-modal-input"
            >
              <option value="organization">
                {{ t("datasetPage.scope.organizationOption") }}
              </option>
              <option value="global">
                {{ t("datasetPage.scope.globalOption") }}
              </option>
            </select>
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
import AppPageHeader from "../components/ui/AppPageHeader.vue";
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
import { useAuthStore } from "../stores/auth";

// router: Router instance used for navigation actions.
const router = useRouter();
const { t, locale } = useI18n();
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog, choiceDialog } = useAppDialog();
const authStore = useAuthStore();
const isAdmin = computed(
  () => String(authStore.backendUser?.role || "").trim().toLowerCase() === "admin",
);
const currentUserOrgId = computed(() => Number(authStore.backendUser?.org_id || 0) || 0);

// Core create-modal state and inline rename state for dataset cards.
const isModalVisible = ref(false);
// newDatasetName: Reactive state bound to template behavior.
const newDatasetName = ref("");
// newDatasetDescription: Reactive state bound to template behavior.
const newDatasetDescription = ref("");
const newDatasetVisibility = ref("organization");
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
// isHeaderControlsVisible: Reactive state bound to template behavior.
const isHeaderControlsVisible = ref(true);
// DATASET_HEADER_CONTROLS_VISIBILITY_KEY: Storage key for persisted header controls visibility.
const DATASET_HEADER_CONTROLS_VISIBILITY_KEY = "datasetHeaderControlsVisible";
const DATASET_VIEW_MODE_STORAGE_KEY = "datasetViewMode";
// datasetSearchMode: Reactive state bound to template behavior.
const datasetSearchMode = ref("dataset");
const datasetViewMode = ref("column");
const datasetTableCurrentPage = ref(1);
const hiddenDatasetGroupKeys = ref([]);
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
const exportMenuStyle = ref({
  top: "0px",
  left: "0px",
  maxHeight: "240px",
  transform: "translateX(-50%)",
});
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
    return {
      top: "0px",
      left: "0px",
      maxHeight: "240px",
      transform: "translateX(-50%)",
    };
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
  activeExportMenuKey.value = "";
};

const handleFloatingExportMenuViewportChange = () => {
  if (activeExportMenuKey.value) {
    closeFloatingExportMenu();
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
  },
  {
    value: "list",
    label: t("datasetPage.viewMode.list"),
  },
]);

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
  activeExportMenuKey.value = "";
  activeDatasetTableActionMenuKey.value = "";
  persistDatasetViewMode();
};

const isDatasetGroupHidden = (groupKey) =>
  hiddenDatasetGroupKeys.value.includes(String(groupKey || ""));

const toggleDatasetGroupVisibility = (groupKey) => {
  const normalizedKey = String(groupKey || "").trim();
  if (!normalizedKey) {
    return;
  }

  hiddenDatasetGroupKeys.value = isDatasetGroupHidden(normalizedKey)
    ? hiddenDatasetGroupKeys.value.filter((key) => key !== normalizedKey)
    : [...hiddenDatasetGroupKeys.value, normalizedKey];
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
  const explicitName = String(dataset?.organization_name || "").trim();
  if (explicitName) {
    return explicitName;
  }

  if (getDatasetVisibility(dataset) === "global") {
    return t("common.global");
  }

  const orgId = Number(dataset?.org_id ?? 0);
  return orgId > 0
    ? t("common.organizationWithId", { id: orgId })
    : t("userAccessPage.table.organization");
};

const getDatasetScopeLabel = (dataset) =>
  getDatasetVisibility(dataset) === "global"
    ? t("common.global")
    : getDatasetOrganizationName(dataset);

const getDatasetGroupTitle = (dataset) =>
  getDatasetVisibility(dataset) === "global"
    ? t("datasetPage.scope.globalGroupTitle")
    : t("datasetPage.scope.organizationGroupTitle", {
      organization: getDatasetOrganizationName(dataset),
    });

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

const datasetGroups = computed(() => {
  const groups = new Map();

  filteredDatasets.value.forEach((dataset) => {
    const visibility = getDatasetVisibility(dataset);
    const groupKey = getDatasetScopeKey(dataset);
    const existing = groups.get(groupKey);
    if (existing) {
      existing.items.push(dataset);
      return;
    }

    groups.set(groupKey, {
      key: groupKey,
      visibility,
      title: getDatasetGroupTitle(dataset),
      items: [dataset],
    });
  });

  return Array.from(groups.values()).sort((left, right) => {
    if (left.visibility === "global" && right.visibility !== "global") {
      return -1;
    }
    if (left.visibility !== "global" && right.visibility === "global") {
      return 1;
    }
    return left.title.localeCompare(right.title, undefined, {
      sensitivity: "base",
      numeric: true,
    });
  });
});

watch(datasetGroups, (groups) => {
  const validKeys = new Set(groups.map((group) => String(group.key || "")));
  hiddenDatasetGroupKeys.value = hiddenDatasetGroupKeys.value.filter((key) =>
    validKeys.has(key),
  );
});

const datasetTableRows = computed(() =>
  datasetGroups.value.flatMap((group) => group.items),
);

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
  const scopeKeys = new Set(
    datasetTableRows.value.map((dataset) => getDatasetScopeKey(dataset)),
  );
  return scopeKeys.size > 1;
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
  activeExportMenuKey.value = "";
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
    if (searchMode === "dataset") {
      datasetSearchSuggestions.value = datasets.value
        .map((dataset) => String(dataset?.name ?? "").trim())
        .filter(Boolean)
        .sort((a, b) =>
          a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }),
        )
        .slice(0, 12)
        .map((datasetName) => {
          const matchedDataset = datasets.value.find(
            (dataset) => String(dataset?.name || "").trim() === datasetName,
          );
          return buildDatasetSuggestionItem(datasetName, {
            datasetId: getDatasetId(matchedDataset),
            organizationName: getDatasetOrganizationName(matchedDataset),
            visibility: getDatasetVisibility(matchedDataset),
            secondary: getDatasetScopeLabel(matchedDataset),
          });
        });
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
    activeExportMenuKey.value = "";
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

  const conflictMessage = buildImportConflictChoiceMessage(
    buildImportSuccessSummaryMessage(previewPayload),
  );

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
  if (
    activeExportMenuKey.value &&
    !target.closest(".export-menu") &&
    !target.closest(".dataset-export-options--floating")
  ) {
    activeExportMenuKey.value = "";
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
  restoreHeaderControlsVisibility();
  restoreDatasetViewMode();
  fetchDatasets();
  window.addEventListener("resize", handleFloatingExportMenuViewportChange);
  document.addEventListener("scroll", handleFloatingExportMenuViewportChange, true);
});

onUnmounted(() => {
  clearDatasetSearchDebounce();
  window.removeEventListener("resize", handleFloatingExportMenuViewportChange);
  document.removeEventListener("scroll", handleFloatingExportMenuViewportChange, true);
});

const handleDatasetRowWheel = (event) => {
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
  const intendedDelta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;

  if (intendedDelta === 0) {
    return;
  }

  const before = scroller.scrollLeft;
  scroller.scrollLeft += intendedDelta;
  if (scroller.scrollLeft !== before) {
    event.preventDefault();
  }
};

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
const toggleExportMenu = (menuKey, event) => {
  if (isImporting.value || isExporting.value) {
    return;
  }
  if (activeExportMenuKey.value === menuKey) {
    closeFloatingExportMenu();
    return;
  }

  exportMenuStyle.value = buildFloatingExportMenuStyle(event?.currentTarget);
  activeExportMenuKey.value = menuKey;
  isTemplateMenuOpen.value = false;
  isDatasetSearchModeMenuOpen.value = false;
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

// updateDatasetMetadataByName: Async function handling page workflow.
async function updateDatasetMetadataByName(dataset, payload) {
  const requestBody = {
    name: payload.name,
    description: payload.description,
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
  activeExportMenuKey.value = "";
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
      await alertDialog(t("datasetPage.dialogs.duplicateSuccess"), {
        title: t("datasetPage.dialogs.duplicateTitle"),
        variant: "success",
      });
      await fetchDatasets();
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
  activeExportMenuKey.value = "";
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
      t("datasetPage.dialogs.importSuccess", {
        dataset: importedDatasetName,
      }),
    ];
    if (importSuccessSummary) {
      successMessageParts.push(importSuccessSummary);
    }
    await alertDialog(successMessageParts.join("\n\n"), {
      title: t("datasetPage.dialogs.importTitle"),
      variant: "success",
    });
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
