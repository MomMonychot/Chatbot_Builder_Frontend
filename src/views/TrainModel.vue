<!-- File: src/views/TrainModel.vue | Purpose: Dedicated trained models page. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          :container-class="[
            'page-header',
            'app-page-header',
            'training-header',
          ]"
          left-class="app-page-header-left"
          right-class="app-page-header-right"
          title-class="app-page-title app-page-title--flush page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="trainingPageTitle"
          :info-aria-label="t('page.information')"
          :info-title="t('trainModelPage.infoTitle')"
          :info-lines="translateList('trainModelPage.infoLines')"
          :show-back-button="false"
        >
          <template #right>
            <button class="primary-action-button" @click="openTrainingModal">
              {{ t("trainModelPage.trainNewModel") }}
            </button>
          </template>
        </AppPageHeader>
        <div class="content-wrapper">
          <div class="training-page">
            <section
              class="trained-models-inline-section"
              :aria-label="t('trainModelPage.trainedModels')"
            >
              <section class="training-controls-panel">
                <div class="training-controls-row">
                  <div class="training-header-controls-group">
                    <div
                      ref="trainedModelSearchBoxRef"
                      class="header-search training-search-box"
                    >
                      <div class="training-search-controls-wrap">
                        <div class="training-search-controls">
                          <HeaderSearchField
                            v-model="trainedModelSearchQuery"
                            borderless
                            :aria-label="t('trainModelPage.searchModels')"
                            :placeholder="t('trainModelPage.searchModels')"
                            :show-leading-icon="false"
                            :show-trailing-search-button="true"
                            :trailing-button-aria-label="
                              t('trainModelPage.searchModels')
                            "
                            @search-click="handleTrainedModelSearchEnter"
                            @enter="handleTrainedModelSearchEnter"
                            @focus="openTrainedModelSearchSuggestions"
                            @blur="handleTrainedModelSearchBlur"
                            @escape="closeTrainedModelSearchSuggestions"
                            @arrow-down="moveTrainedModelSuggestion(1)"
                            @arrow-up="moveTrainedModelSuggestion(-1)"
                          />
                        </div>
                      </div>
                      <div
                        v-if="showTrainedModelSearchPopup"
                        class="training-search-popup"
                      >
                        <div
                          v-if="isLoadingModels"
                          class="training-search-popup-state"
                        >
                          {{ t("common.loading") }}
                        </div>
                        <button
                          v-for="(item, index) in trainedModelSearchSuggestions"
                          :key="`trained-model-search-suggestion-${item.id}-${item.primary}`"
                          type="button"
                          class="training-search-popup-item"
                          :class="{
                            active: index === activeTrainedModelSearchSuggestionIndex,
                          }"
                          @mousedown.prevent="
                            selectTrainedModelSearchSuggestion(item)
                          "
                        >
                          <span class="training-search-popup-primary">{{
                            item.primary
                          }}</span>
                          <span
                            v-if="String(item.secondary || '').trim()"
                            class="training-search-popup-secondary"
                          >{{
                            item.secondary
                          }}</span>
                        </button>
                        <div
                          v-if="
                            !isLoadingModels &&
                            trainedModelSearchSuggestions.length === 0 &&
                            trainedModelSearchQuery.trim()
                          "
                          class="training-search-popup-state"
                        >
                          {{ t("common.noMatchesFound") }}
                        </div>
                      </div>
                    </div>
                    <div class="training-toolbar-actions">
                      <div
                        ref="headerActionMenuRef"
                        class="header-action-menu training-filter-wrap"
                        @click.stop
                      >
                        <button
                          type="button"
                          class="header-controls-toggle header-controls-filter-toggle"
                          :class="{ open: isHeaderActionMenuOpen }"
                          aria-haspopup="true"
                          :aria-expanded="String(isHeaderActionMenuOpen)"
                          :aria-label="t('trainModelPage.filters')"
                          :title="t('trainModelPage.filters')"
                          @click.stop="toggleHeaderActionMenu"
                        >
                          <AppIcon name="sort-filter" />
                        </button>
                        <div
                          v-if="isHeaderActionMenuOpen"
                          class="training-filter-inline"
                          role="group"
                          :aria-label="t('trainModelPage.filters')"
                        >
                          <div class="training-filter-fields">
                            <div
                              ref="datasetFilterDropdownRef"
                              class="model-type-filter dataset-sort-filter training-filter-field"
                              :class="{
                                'training-filter-field--open':
                                  isDatasetFilterMenuOpen,
                              }"
                            >
                              <button
                                type="button"
                                class="filter-trigger dataset-sort-trigger"
                                :class="{ open: isDatasetFilterMenuOpen }"
                                aria-haspopup="listbox"
                                :aria-expanded="isDatasetFilterMenuOpen"
                                :title="
                                  t('trainModelPage.filterByDataset', {
                                    label: selectedTrainedModelDatasetFilterLabel,
                                  })
                                "
                                :aria-label="
                                  t('trainModelPage.filterByDatasetAria', {
                                    label: selectedTrainedModelDatasetFilterLabel,
                                  })
                                "
                                @click="toggleDatasetFilterMenu"
                              >
                                <span class="filter-trigger-text">
                                  {{ selectedTrainedModelDatasetFilterLabel }}
                                </span>
                                <AppIcon name="chevron-down" />
                              </button>

                              <div
                                v-if="isDatasetFilterMenuOpen"
                                class="filter-menu"
                                role="listbox"
                              >
                                <div class="filter-menu-title">
                                  {{ t("trainModelPage.datasetFilterMenuTitle") }}
                                </div>
                                <button
                                  v-for="option in trainedModelDatasetFilterOptions"
                                  :key="option.value"
                                  type="button"
                                  class="filter-option"
                                  :class="{
                                    active: option.value === trainedModelDatasetFilter,
                                  }"
                                  :aria-selected="
                                    String(option.value === trainedModelDatasetFilter)
                                  "
                                  @click.stop="selectDatasetFilter(option.value)"
                                >
                                  <span class="filter-option-copy">
                                    <span class="filter-option-label">{{
                                      option.label
                                    }}</span>
                                    <span
                                      v-if="option.subtitle"
                                      class="filter-option-subtitle"
                                    >
                                      {{ option.subtitle }}
                                    </span>
                                  </span>
                                  <AppIcon
                                    name="check"
                                    class="filter-option-check"
                                    :class="{
                                      visible:
                                        option.value === trainedModelDatasetFilter,
                                    }"
                                  />
                                </button>
                              </div>
                            </div>

                            <div
                              ref="trainedModelFilterDropdownRef"
                              class="model-type-filter training-filter-field"
                              :class="{
                                'training-filter-field--open':
                                  isTrainedModelFilterMenuOpen,
                              }"
                            >
                              <button
                                type="button"
                                class="filter-trigger"
                                :class="{ open: isTrainedModelFilterMenuOpen }"
                                aria-haspopup="listbox"
                                :aria-expanded="isTrainedModelFilterMenuOpen"
                                @click="toggleTrainedModelFilterMenu"
                              >
                                <span class="filter-trigger-text">
                                  {{ selectedTrainedModelFilterLabel }}
                                </span>
                                <AppIcon name="chevron-down" />
                              </button>

                              <div
                                v-if="isTrainedModelFilterMenuOpen"
                                class="filter-menu"
                                role="listbox"
                              >
                                <div class="filter-menu-title">
                                  {{ t("trainModelPage.modelFilterMenuTitle") }}
                                </div>
                                <button
                                  v-for="option in trainedModelFilterOptions"
                                  :key="option.value"
                                  type="button"
                                  class="filter-option"
                                  :class="{
                                    active: option.value === trainedModelTypeFilter,
                                  }"
                                  :aria-selected="
                                    String(option.value === trainedModelTypeFilter)
                                  "
                                  @click.stop="selectTrainedModelFilter(option.value)"
                                >
                                  <span class="filter-option-label">{{
                                    option.label
                                  }}</span>
                                  <AppIcon
                                    name="check"
                                    class="filter-option-check"
                                    :class="{
                                      visible: option.value === trainedModelTypeFilter,
                                    }"
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            class="header-controls-toggle training-sort-toggle"
                            :title="
                              t('trainModelPage.sortByDate', {
                                label: selectedTrainedModelSortLabel,
                              })
                            "
                            :aria-label="
                              t('trainModelPage.sortByDateAria', {
                                label: selectedTrainedModelSortLabel,
                              })
                            "
                            @click="toggleTrainedModelDateSort"
                          >
                            <AppIcon
                              :name="
                                trainedModelDateSort === 'newest'
                                  ? 'sort-descending'
                                  : 'sort-ascending'
                              "
                            />
                          </button>
                          <button
                            type="button"
                            class="header-controls-toggle recently-used-toolbar-toggle"
                            :class="{ open: !isRecentlyUsedHidden }"
                            :aria-expanded="String(!isRecentlyUsedHidden)"
                            aria-controls="trained-model-recently-used-panel"
                            :aria-label="
                              !isRecentlyUsedHidden
                                ? t('trainModelPage.hideRecentlyUsed')
                                : t('trainModelPage.showRecentlyUsed')
                            "
                            :title="
                              !isRecentlyUsedHidden
                                ? t('trainModelPage.hideRecentlyUsed')
                                : t('trainModelPage.showRecentlyUsed')
                            "
                            @click="toggleRecentlyUsedVisibility"
                          >
                            <AppIcon name="history" />
                          </button>
                        </div>
                      </div>
                      <div
                        class="trained-model-view-mode-toggle"
                        role="tablist"
                        :aria-label="t('trainModelPage.viewMode.label')"
                      >
                        <button
                          v-for="option in trainedModelViewModeOptions"
                          :key="`trained-model-view-mode-${option.value}`"
                          type="button"
                          class="trained-model-view-mode-button"
                          :class="{ active: option.value === trainedModelViewMode }"
                          role="tab"
                          :aria-selected="String(option.value === trainedModelViewMode)"
                          :aria-label="option.label"
                          :title="option.label"
                          @click="setTrainedModelViewMode(option.value)"
                        >
                          <AppIcon :name="option.icon" />
                          <span class="sr-only">{{ option.label }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
              <div
                v-if="isLoadingModels"
                class="skeleton-container skeleton-row-container"
              >
                <div
                  v-for="n in 4"
                  :key="n"
                  class="skeleton-card skeleton-row-card"
                >
                  <div class="skeleton-line title"></div>
                  <div class="skeleton-line text"></div>
                  <div class="skeleton-line text short"></div>
                </div>
              </div>
              <div
                v-else-if="trainedModelsLoadError"
                class="empty-trained-models-message"
              >
                <p>{{ trainedModelsLoadError }}</p>
                <button
                  type="button"
                  class="retry-load-button"
                  @click="fetchTrainedModels"
                >
                  {{ t("trainModelPage.retry") }}
                </button>
              </div>
              <div
                v-else-if="trainedModels.length === 0"
                class="empty-trained-models-message"
              >
                {{ t("trainModelPage.noModelsYet") }}
              </div>
              <div
                v-else-if="trainedModelViewMode === 'list'"
                class="trained-model-table-stack"
              >
                <div
                  v-if="filteredTrainedModels.length === 0"
                  class="empty-trained-models-message inline-empty"
                >
                  {{ t("trainModelPage.noModelsMatch") }}
                </div>
                <div v-else class="trained-model-tabbed-browser">
                  <div
                    v-if="trainedModelOrganizationTabOptions.length > 0"
                    class="page-segmented-tabs-wrap trained-model-org-tabs-wrap"
                  >
                    <AppSegmentedTabs
                      v-model="activeTrainedModelOrganizationTabKey"
                      :aria-label="t('userAccessPage.table.organization')"
                      :options="trainedModelOrganizationTabOptions"
                      root-class="trained-model-organization-tabs"
                    />
                  </div>
                  <section
                    v-if="!isRecentlyUsedHidden"
                    id="trained-model-recently-used-panel"
                    class="trained-model-tab-panel trained-model-tab-panel--recently-used trained-model-tab-panel--list"
                  >
                    <header class="trained-model-tab-panel-head">
                      <div class="trained-model-tab-panel-copy">
                        <h2>{{ t("trainModelPage.recentlyUsed") }}</h2>
                      </div>
                      <div class="trained-model-recent-panel-actions">
                        <span class="trained-model-group-count">
                          {{
                            formatLocalizedNumber(recentlyUsedPanelModelCount)
                          }}
                        </span>
                        <button
                          type="button"
                          class="secondary-action-button compact"
                          :disabled="recentlyUsedPanelModelCount === 0"
                          @click="clearRecentlyUsedModels"
                        >
                          {{ t("trainModelPage.clear") }}
                        </button>
                      </div>
                    </header>
                    <div
                      v-if="recentlyUsedPanelModelCount === 0"
                      class="empty-trained-models-message trained-model-recent-panel-empty"
                    >
                      {{ t("trainModelPage.noRecentlyUsed") }}
                    </div>
                    <div
                      v-else
                      class="trained-model-table-shell trained-model-table-shell--tabbed trained-model-recent-table-shell"
                    >
                      <div class="trained-model-table-wrap">
                        <DataTable
                          :value="paginatedRecentlyUsedModelRows"
                          class="trained-model-table"
                          :class="{
                            'trained-model-table--with-organization':
                              showRecentlyUsedModelTableOrganizationColumn,
                          }"
                          data-key="id"
                          :row-class="(data) => getTrainedModelTableRowClass(data, 'list-recent')"
                          responsive-layout="scroll"
                        >
                          <Column field="display_name">
                            <template #header>
                              <div class="trained-model-table-name-header">
                                {{ t("trainModelPage.table.model") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-name-cell">
                                <button
                                  v-if="!isModelBeingRenamed(data, 'list-recent')"
                                  type="button"
                                  class="trained-model-table-name-button"
                                  :title="getTrainedModelPrimaryLabel(data)"
                                  @click="goToModelDetail(data)"
                                >
                                  {{ getTrainedModelPrimaryLabel(data) }}
                                </button>
                                <div
                                  v-else
                                  class="trained-model-table-rename-form"
                                  @click.stop
                                >
                                  <input
                                    :ref="setModelRenameInputRef"
                                    v-model="inlineRenameModelName"
                                    :size="
                                      getInlineModelRenameInputSize(
                                        inlineRenameModelName,
                                        getTrainedModelPrimaryLabel(data),
                                      )
                                    "
                                    class="trained-model-card-rename-input trained-model-table-rename-input"
                                    type="text"
                                    :aria-label="t('common.rename')"
                                    @click.stop
                                    @blur="handleInlineModelRenameBlur(data, 'list-recent')"
                                    @keydown.enter.stop.prevent="
                                      submitInlineModelRename(data, 'list-recent')
                                    "
                                    @keydown.esc.stop.prevent="cancelInlineModelRename()"
                                  />
                                </div>
                              </div>
                            </template>
                          </Column>
                          <Column
                            v-if="showRecentlyUsedModelTableOrganizationColumn"
                            field="organization_name"
                            :header-style="{ width: '16rem' }"
                            :body-style="{ width: '16rem' }"
                          >
                            <template #header>
                              <div class="trained-model-table-organization-header">
                                {{ t("userAccessPage.table.organization") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-organization-cell-wrap">
                                <span
                                  class="trained-model-table-organization-cell"
                                  :title="getTrainedModelScopeLabel(data)"
                                >
                                  {{ getTrainedModelScopeLabel(data) }}
                                </span>
                              </div>
                            </template>
                          </Column>
                          <Column field="dataset_name">
                            <template #header>
                              <div class="trained-model-table-dataset-header">
                                {{ t("trainModelPage.table.dataset") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-dataset-cell-wrap">
                                <span
                                  class="trained-model-table-dataset-cell"
                                  :title="data.dataset_name"
                                >
                                  {{ data.dataset_name }}
                                </span>
                              </div>
                            </template>
                          </Column>
                          <Column
                            field="model_type"
                            :header-style="{ width: '9rem', textAlign: 'center' }"
                            :body-style="{ width: '9rem', textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("trainModelPage.table.type") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-metric-cell">
                                {{ getModelTypeLabel(data.model_type) }}
                              </div>
                            </template>
                          </Column>
                          <Column
                            field="updated_at"
                            :header-style="{ width: '12rem', textAlign: 'center' }"
                            :body-style="{ width: '12rem', textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("trainModelPage.table.created") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <span class="trained-model-table-meta-cell">
                                {{ formatLocalizedDateTime(data.updated_at) }}
                              </span>
                            </template>
                          </Column>
                          <Column
                            class="table-actions-column"
                            :header-style="{ width: '1%', textAlign: 'center' }"
                            :body-style="{ textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("common.actions") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="table-actions trained-model-table-actions" @click.stop>
                                <div
                                  class="file-menu-wrapper trained-model-table-actions-menu"
                                  :class="{
                                    'menu-open':
                                      activeTrainedModelTableActionMenuKey ===
                                      getTrainedModelTableActionMenuKey(data, 'list-recent'),
                                  }"
                                  @click.stop
                                >
                                  <button
                                    v-if="
                                      activeTrainedModelTableActionMenuKey !==
                                      getTrainedModelTableActionMenuKey(data, 'list-recent')
                                    "
                                    type="button"
                                    class="trained-model-table-actions-toggle"
                                    :aria-label="t('common.actions')"
                                    :title="t('common.actions')"
                                    @click.stop="
                                      toggleTrainedModelTableActionMenu(
                                        getTrainedModelTableActionMenuKey(data, 'list-recent'),
                                      )
                                    "
                                  >
                                    <AppIcon name="ellipsis" />
                                  </button>
                                  <div
                                    v-else
                                    class="trained-model-table-actions-inline compact-icon-actions"
                                  >
                                    <AppIconActionButton
                                      icon="edit"
                                      :aria-label="t('common.rename')"
                                      :tooltip="t('common.rename')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        startInlineModelRename(data, 'list-recent')
                                      "
                                    />
                                    <AppIconActionButton
                                      icon="chat"
                                      variant="action"
                                      :aria-label="t('trainModelPage.openInChat')"
                                      :tooltip="t('trainModelPage.chat')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        goToChatWithModel(data)
                                      "
                                    />
                                    <AppIconActionButton
                                      icon="delete"
                                      variant="delete"
                                      :disabled="deletingModelId === resolveModelId(data)"
                                      :aria-label="t('trainModelPage.deleteModel')"
                                      :tooltip="t('common.delete')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        deleteModel(data)
                                      "
                                    />
                                  </div>
                                </div>
                              </div>
                            </template>
                          </Column>
                          <template #empty>
                            {{ t("trainModelPage.noRecentlyUsed") }}
                          </template>
                        </DataTable>
                      </div>
                      <div
                        v-if="recentlyUsedPanelModelCount > 0"
                        class="trained-model-pagination-controls"
                      >
                        <span>
                          {{
                            t("trainModelPage.table.showingRecentlyUsedResults", {
                              start: recentlyUsedModelTableStartItem,
                              end: recentlyUsedModelTableEndItem,
                              total: recentlyUsedPanelModelCount,
                            })
                          }}
                        </span>
                        <Paginator
                          v-if="recentlyUsedModelTableTotalPages > 1"
                          class="prime-paginator trained-model-prime-paginator"
                          :rows="10"
                          :total-records="recentlyUsedPanelModelCount"
                          :first="recentlyUsedModelTableStartIndex"
                          :page-link-size="3"
                          template="PrevPageLink PageLinks NextPageLink"
                          @page="onRecentlyUsedModelTablePageChange"
                        />
                      </div>
                    </div>
                  </section>
                  <section
                    v-if="activeTrainedModelOrganizationTab"
                    class="trained-model-tab-panel trained-model-tab-panel--table trained-model-tab-panel--list"
                  >
                    <header class="trained-model-tab-panel-head">
                      <div class="trained-model-tab-panel-copy">
                        <h2>{{ activeTrainedModelOrganizationTab.title }}</h2>
                      </div>
                      <span class="trained-model-group-count">
                        {{
                          formatLocalizedNumber(
                            activeTrainedModelOrganizationTab.items.length,
                          )
                        }}
                      </span>
                    </header>
                    <div
                      v-if="activeTrainedModelOrganizationTab.items.length === 0"
                      class="empty-trained-models-message trained-model-recent-panel-empty"
                    >
                      {{ t("trainModelPage.noModelsToDisplay") }}
                    </div>
                    <div v-else class="trained-model-table-shell trained-model-table-shell--tabbed">
                      <div class="trained-model-table-wrap">
                        <DataTable
                          :value="paginatedTrainedModelRows"
                          class="trained-model-table"
                          :class="{
                            'trained-model-table--with-organization':
                              showTrainedModelTableOrganizationColumn,
                          }"
                          data-key="id"
                          :row-class="(data) => getTrainedModelTableRowClass(data, 'list-main')"
                          responsive-layout="scroll"
                        >
                          <Column field="display_name">
                            <template #header>
                              <div class="trained-model-table-name-header">
                                {{ t("trainModelPage.table.model") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-name-cell">
                                <button
                                  v-if="!isModelBeingRenamed(data, 'list-main')"
                                  type="button"
                                  class="trained-model-table-name-button"
                                  :title="getTrainedModelPrimaryLabel(data)"
                                  @click="goToModelDetail(data)"
                                >
                                  {{ getTrainedModelPrimaryLabel(data) }}
                                </button>
                                <div
                                  v-else
                                  class="trained-model-table-rename-form"
                                  @click.stop
                                >
                                  <input
                                    :ref="setModelRenameInputRef"
                                    v-model="inlineRenameModelName"
                                    :size="
                                      getInlineModelRenameInputSize(
                                        inlineRenameModelName,
                                        getTrainedModelPrimaryLabel(data),
                                      )
                                    "
                                    class="trained-model-card-rename-input trained-model-table-rename-input"
                                    type="text"
                                    :aria-label="t('common.rename')"
                                    @click.stop
                                    @blur="handleInlineModelRenameBlur(data, 'list-main')"
                                    @keydown.enter.stop.prevent="
                                      submitInlineModelRename(data, 'list-main')
                                    "
                                    @keydown.esc.stop.prevent="cancelInlineModelRename()"
                                  />
                                </div>
                              </div>
                            </template>
                          </Column>
                          <Column
                            v-if="showTrainedModelTableOrganizationColumn"
                            field="organization_name"
                            :header-style="{ width: '16rem' }"
                            :body-style="{ width: '16rem' }"
                          >
                            <template #header>
                              <div class="trained-model-table-organization-header">
                                {{ t("userAccessPage.table.organization") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-organization-cell-wrap">
                                <span
                                  class="trained-model-table-organization-cell"
                                  :title="getTrainedModelScopeLabel(data)"
                                >
                                  {{ getTrainedModelScopeLabel(data) }}
                                </span>
                              </div>
                            </template>
                          </Column>
                          <Column field="dataset_name">
                            <template #header>
                              <div class="trained-model-table-dataset-header">
                                {{ t("trainModelPage.table.dataset") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-dataset-cell-wrap">
                                <span
                                  class="trained-model-table-dataset-cell"
                                  :title="data.dataset_name"
                                >
                                  {{ data.dataset_name }}
                                </span>
                              </div>
                            </template>
                          </Column>
                          <Column
                            field="model_type"
                            :header-style="{ width: '9rem', textAlign: 'center' }"
                            :body-style="{ width: '9rem', textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("trainModelPage.table.type") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="trained-model-table-metric-cell">
                                {{ getModelTypeLabel(data.model_type) }}
                              </div>
                            </template>
                          </Column>
                          <Column
                            field="updated_at"
                            :header-style="{ width: '12rem', textAlign: 'center' }"
                            :body-style="{ width: '12rem', textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("trainModelPage.table.created") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <span class="trained-model-table-meta-cell">
                                {{ formatLocalizedDateTime(data.updated_at) }}
                              </span>
                            </template>
                          </Column>
                          <Column
                            class="table-actions-column"
                            :header-style="{ width: '1%', textAlign: 'center' }"
                            :body-style="{ textAlign: 'center' }"
                          >
                            <template #header>
                              <div class="trained-model-table-metric-header">
                                {{ t("common.actions") }}
                              </div>
                            </template>
                            <template #body="{ data }">
                              <div class="table-actions trained-model-table-actions" @click.stop>
                                <div
                                  class="file-menu-wrapper trained-model-table-actions-menu"
                                  :class="{
                                    'menu-open':
                                      activeTrainedModelTableActionMenuKey ===
                                      getTrainedModelTableActionMenuKey(data, 'list-main'),
                                  }"
                                  @click.stop
                                >
                                  <button
                                    v-if="
                                      activeTrainedModelTableActionMenuKey !==
                                      getTrainedModelTableActionMenuKey(data, 'list-main')
                                    "
                                    type="button"
                                    class="trained-model-table-actions-toggle"
                                    :aria-label="t('common.actions')"
                                    :title="t('common.actions')"
                                    @click.stop="
                                      toggleTrainedModelTableActionMenu(
                                        getTrainedModelTableActionMenuKey(data, 'list-main'),
                                      )
                                    "
                                  >
                                    <AppIcon name="ellipsis" />
                                  </button>
                                  <div
                                    v-else
                                    class="trained-model-table-actions-inline compact-icon-actions"
                                  >
                                    <AppIconActionButton
                                      icon="edit"
                                      :aria-label="t('common.rename')"
                                      :tooltip="t('common.rename')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        startInlineModelRename(data, 'list-main')
                                      "
                                    />
                                    <AppIconActionButton
                                      icon="chat"
                                      variant="action"
                                      :aria-label="t('trainModelPage.openInChat')"
                                      :tooltip="t('trainModelPage.chat')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        goToChatWithModel(data)
                                      "
                                    />
                                    <AppIconActionButton
                                      icon="delete"
                                      variant="delete"
                                      :disabled="deletingModelId === resolveModelId(data)"
                                      :aria-label="t('trainModelPage.deleteModel')"
                                      :tooltip="t('common.delete')"
                                      @click.stop="
                                        activeTrainedModelTableActionMenuKey = '';
                                        deleteModel(data)
                                      "
                                    />
                                  </div>
                                </div>
                              </div>
                            </template>
                          </Column>
                          <template #empty>
                            {{ t("trainModelPage.noModelsMatch") }}
                          </template>
                        </DataTable>
                      </div>
                      <div class="trained-model-pagination-controls">
                        <span>
                          {{
                            t("trainModelPage.table.showingResults", {
                              start: trainedModelTableStartItem,
                              end: trainedModelTableEndItem,
                              total: trainedModelTableRows.length,
                            })
                          }}
                        </span>
                        <Paginator
                          v-if="trainedModelTableTotalPages > 1"
                          class="prime-paginator trained-model-prime-paginator"
                          :rows="10"
                          :total-records="trainedModelTableRows.length"
                          :first="trainedModelTableStartIndex"
                          :page-link-size="3"
                          template="PrevPageLink PageLinks NextPageLink"
                          @page="onTrainedModelTablePageChange"
                        />
                      </div>
                    </div>
                  </section>
                </div>
              </div>
              <div v-else class="trained-model-rows">
                <div
                  v-if="filteredTrainedModels.length === 0"
                  class="empty-trained-models-message inline-empty"
                >
                  {{ t("trainModelPage.noModelsMatch") }}
                </div>
                <div v-else class="trained-model-tabbed-browser">
                  <div
                    v-if="trainedModelOrganizationTabOptions.length > 0"
                    class="page-segmented-tabs-wrap trained-model-org-tabs-wrap"
                  >
                    <AppSegmentedTabs
                      v-model="activeTrainedModelOrganizationTabKey"
                      :aria-label="t('userAccessPage.table.organization')"
                      :options="trainedModelOrganizationTabOptions"
                      root-class="trained-model-organization-tabs"
                    />
                  </div>
                  <section
                    v-if="!isRecentlyUsedHidden"
                    id="trained-model-recently-used-panel"
                    class="trained-model-tab-panel trained-model-tab-panel--recently-used"
                  >
                    <header class="trained-model-tab-panel-head">
                      <div class="trained-model-tab-panel-copy">
                        <h2>{{ t("trainModelPage.recentlyUsed") }}</h2>
                      </div>
                      <div class="trained-model-recent-panel-actions">
                        <span class="trained-model-group-count">
                          {{
                            formatLocalizedNumber(recentlyUsedPanelModelCount)
                          }}
                        </span>
                        <button
                          type="button"
                          class="secondary-action-button compact"
                          :disabled="recentlyUsedPanelModelCount === 0"
                          @click="clearRecentlyUsedModels"
                        >
                          {{ t("trainModelPage.clear") }}
                        </button>
                      </div>
                    </header>
                    <div
                      v-if="recentlyUsedPanelModelCount === 0"
                      class="empty-trained-models-message trained-model-recent-panel-empty"
                    >
                      {{ t("trainModelPage.noRecentlyUsed") }}
                    </div>
                    <template v-else>
                      <div class="trained-model-tab-panel-grid">
                        <article
                          v-for="(model, index) in paginatedRecentlyUsedModelRows"
                          :key="resolveModelId(model) || `recent-model-${index}`"
                          class="trained-model-card trained-model-grid-card"
                          :class="{
                            renaming: isModelBeingRenamed(model, 'column-recent'),
                          }"
                          tabindex="0"
                          @click="handleTrainedModelCardClick(model, 'column-recent')"
                          @keydown.enter="
                            handleTrainedModelCardClick(model, 'column-recent')
                          "
                          @keydown.space.prevent="
                            handleTrainedModelCardClick(model, 'column-recent')
                          "
                        >
                          <h3
                            v-if="!isModelBeingRenamed(model, 'column-recent')"
                            class="trained-model-name"
                            :title="getTrainedModelPrimaryLabel(model)"
                          >
                            {{ getTrainedModelPrimaryLabel(model) }}
                          </h3>
                          <div
                            v-else
                            class="trained-model-card-rename-form"
                            @click.stop
                          >
                            <input
                              :ref="setModelRenameInputRef"
                              v-model="inlineRenameModelName"
                              :size="
                                getInlineModelRenameInputSize(
                                  inlineRenameModelName,
                                  getTrainedModelPrimaryLabel(model),
                                )
                              "
                              class="trained-model-card-rename-input"
                              type="text"
                              :aria-label="t('common.rename')"
                              @click.stop
                              @blur="handleInlineModelRenameBlur(model, 'column-recent')"
                              @keydown.enter.stop.prevent="
                                submitInlineModelRename(model, 'column-recent')
                              "
                              @keydown.esc.stop.prevent="cancelInlineModelRename()"
                            />
                          </div>
                          <p class="trained-model-dataset-line">
                            <strong>{{ t("trainModelPage.dataset") }}:</strong>
                            <span
                              class="trained-model-dataset-value"
                              :title="model.dataset_name"
                            >
                              {{ model.dataset_name }}
                            </span>
                          </p>
                          <p>
                            <strong>{{ t("trainModelPage.created") }}:</strong>
                            {{ formatLocalizedDateTime(model.updated_at) }}
                          </p>
                          <div class="trained-model-actions compact-icon-actions">
                            <AppIconActionButton
                              icon="edit"
                              variant="action"
                              @click.stop="startInlineModelRename(model, 'column-recent')"
                              @keydown-enter.stop
                              @keydown-space.stop
                              :aria-label="t('common.rename')"
                              :tooltip="t('common.rename')"
                            />
                            <AppIconActionButton
                              icon="chat"
                              variant="action"
                              @click.stop="goToChatWithModel(model)"
                              @keydown-enter.stop
                              @keydown-space.stop
                              :aria-label="t('trainModelPage.openInChat')"
                              :tooltip="t('trainModelPage.chat')"
                            />
                            <AppIconActionButton
                              icon="delete"
                              variant="delete"
                              :disabled="
                                deletingModelId === resolveModelId(model)
                              "
                              @click.stop="deleteModel(model)"
                              @keydown-enter.stop
                              @keydown-space.stop
                              :aria-label="t('trainModelPage.deleteModel')"
                              :tooltip="t('common.delete')"
                            />
                          </div>
                        </article>
                      </div>
                      <div
                        v-if="recentlyUsedModelTableTotalPages > 1"
                        class="trained-model-pagination-controls trained-model-pagination-controls--panel"
                      >
                        <Paginator
                          class="prime-paginator trained-model-prime-paginator"
                          :rows="10"
                          :total-records="recentlyUsedPanelModelCount"
                          :first="recentlyUsedModelTableStartIndex"
                          :page-link-size="3"
                          template="PrevPageLink PageLinks NextPageLink"
                          @page="onRecentlyUsedModelTablePageChange"
                        />
                      </div>
                    </template>
                  </section>
                  <section
                    v-if="activeTrainedModelOrganizationTab"
                    class="trained-model-tab-panel"
                  >
                    <header class="trained-model-tab-panel-head">
                      <div class="trained-model-tab-panel-copy">
                        <h2>{{ activeTrainedModelOrganizationTab.title }}</h2>
                      </div>
                      <span class="trained-model-group-count">
                        {{
                          formatLocalizedNumber(
                            activeTrainedModelOrganizationTab.items.length,
                          )
                        }}
                      </span>
                    </header>
                    <div
                      v-if="activeTrainedModelOrganizationTab.items.length === 0"
                      class="empty-trained-models-message trained-model-recent-panel-empty"
                    >
                      {{ t("trainModelPage.noModelsToDisplay") }}
                    </div>
                    <div v-else class="trained-model-tab-panel-grid">
                      <article
                        v-for="(model, index) in activeTrainedModelOrganizationTab.items"
                        :key="resolveModelId(model) || `model-${index}`"
                        class="trained-model-card trained-model-grid-card"
                        :class="{
                          renaming: isModelBeingRenamed(
                            model,
                            `column-tab:${activeTrainedModelOrganizationTab.key}`,
                          ),
                        }"
                        tabindex="0"
                        @click="
                          handleTrainedModelCardClick(
                            model,
                            `column-tab:${activeTrainedModelOrganizationTab.key}`,
                          )
                        "
                        @keydown.enter="
                          handleTrainedModelCardClick(
                            model,
                            `column-tab:${activeTrainedModelOrganizationTab.key}`,
                          )
                        "
                        @keydown.space.prevent="
                          handleTrainedModelCardClick(
                            model,
                            `column-tab:${activeTrainedModelOrganizationTab.key}`,
                          )
                        "
                      >
                        <h3
                          v-if="
                            !isModelBeingRenamed(
                              model,
                              `column-tab:${activeTrainedModelOrganizationTab.key}`,
                            )
                          "
                          class="trained-model-name"
                          :title="getTrainedModelPrimaryLabel(model)"
                        >
                          {{ getTrainedModelPrimaryLabel(model) }}
                        </h3>
                        <div
                          v-else
                          class="trained-model-card-rename-form"
                          @click.stop
                        >
                          <input
                            :ref="setModelRenameInputRef"
                            v-model="inlineRenameModelName"
                            :size="
                              getInlineModelRenameInputSize(
                                inlineRenameModelName,
                                getTrainedModelPrimaryLabel(model),
                              )
                            "
                            class="trained-model-card-rename-input"
                            type="text"
                            :aria-label="t('common.rename')"
                            @click.stop
                            @blur="
                              handleInlineModelRenameBlur(
                                model,
                                `column-tab:${activeTrainedModelOrganizationTab.key}`,
                              )
                            "
                            @keydown.enter.stop.prevent="
                              submitInlineModelRename(
                                model,
                                `column-tab:${activeTrainedModelOrganizationTab.key}`,
                              )
                            "
                            @keydown.esc.stop.prevent="cancelInlineModelRename()"
                          />
                        </div>
                        <p class="trained-model-dataset-line">
                          <strong>{{ t("trainModelPage.dataset") }}:</strong>
                          <span
                            class="trained-model-dataset-value"
                            :title="model.dataset_name"
                          >
                            {{ model.dataset_name }}
                          </span>
                        </p>
                        <p>
                          <strong>{{ t("trainModelPage.created") }}:</strong>
                          {{ formatLocalizedDateTime(model.updated_at) }}
                        </p>
                        <div class="trained-model-actions compact-icon-actions">
                          <AppIconActionButton
                            icon="edit"
                            variant="action"
                            @click.stop="
                              startInlineModelRename(
                                model,
                                `column-tab:${activeTrainedModelOrganizationTab.key}`,
                              )
                            "
                            @keydown-enter.stop
                            @keydown-space.stop
                            :aria-label="t('common.rename')"
                            :tooltip="t('common.rename')"
                          />
                          <AppIconActionButton
                            icon="chat"
                            variant="action"
                            @click.stop="goToChatWithModel(model)"
                            @keydown-enter.stop
                            @keydown-space.stop
                            :aria-label="t('trainModelPage.openInChat')"
                            :tooltip="t('trainModelPage.chat')"
                          />
                          <AppIconActionButton
                            icon="delete"
                            variant="delete"
                            :disabled="
                              deletingModelId === resolveModelId(model)
                            "
                            @click.stop="deleteModel(model)"
                            @keydown-enter.stop
                            @keydown-space.stop
                            :aria-label="t('trainModelPage.deleteModel')"
                            :tooltip="t('common.delete')"
                          />
                        </div>
                      </article>
                    </div>
                  </section>
                </div>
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
 * Purpose: Dedicated trained-models page controller.
 * Used by: Route `/train-model`
 * Created for: Manage trained model discovery, filters, and recently used models.
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import Paginator from "primevue/paginator";
import AppShell from "../components/AppShell.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import { useConfiguredAuthStore } from "../auth/runtime/store";
import {
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainedModelsApi,
  updateModelApi,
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
  getModelUpdatedTimestamp,
  resolveModelId,
} from "../composables/trainingModelUtils";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import {
  CHAT_MODEL_SELECTION_STORAGE_KEY,
  MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
  RECENTLY_USED_MODELS_STORAGE_KEY,
  TRAIN_MODEL_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY,
} from "../composables/storageKeys";
import {
  readLocalStorageJson,
  readSessionStorageJson,
  writeLocalStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";

const MAX_RECENTLY_USED_MODELS = 20;
const TRAINING_ROUTE_NAME = "training";
const TRAIN_MODEL_VIEW_MODE_STORAGE_KEY = "trainModelViewMode";
const TRAINED_MODELS_PER_PAGE = 10;

const router = useRouter();
const authStore = useConfiguredAuthStore();
const { t, tm, rt } = useI18n();
const { alertDialog, confirmDialog } = useAppDialog();

const translateList = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((item) => rt(item)) : [];
};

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

const datasets = ref([]);
const trainedModels = ref([]);
const isLoadingModels = ref(true);
const trainedModelsLoadError = ref("");
const trainedModelSearchQuery = ref("");
const trainedModelSearchBoxRef = ref(null);
const showTrainedModelSearchSuggestions = ref(false);
const activeTrainedModelSearchSuggestionIndex = ref(-1);
const isTrainedModelSearchFocused = ref(false);
const deletingModelId = ref(null);
const activeTrainedModelTableActionMenuKey = ref("");
const inlineRenameModelContextKey = ref("");
const inlineRenameModelName = ref("");
const isInlineModelRenameSubmitting = ref(false);
const modelRenameInputRef = ref(null);
const trainedModelTypeFilter = ref("all");
const trainedModelDateSort = ref("newest");
const trainedModelDatasetFilter = ref("all");
const trainedModelViewMode = ref("column");
const isTrainedModelFilterMenuOpen = ref(false);
const isDatasetFilterMenuOpen = ref(false);
const isHeaderActionMenuOpen = ref(false);
const trainedModelFilterDropdownRef = ref(null);
const datasetFilterDropdownRef = ref(null);
const headerActionMenuRef = ref(null);
const activeTrainedModelOrganizationTabKey = ref(
  String(
    readSessionStorageJson(TRAIN_MODEL_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, "") || "",
  ).trim(),
);
const recentlyUsedModelIds = ref([]);
const isRecentlyUsedHidden = ref(true);
const trainedModelTableCurrentPage = ref(1);
const recentlyUsedModelTableCurrentPage = ref(1);

const trainingPageTitle = computed(() => t("trainModelPage.modelsTitle"));
const isAdmin = computed(
  () => String(authStore.backendUser?.role || "").trim().toLowerCase() === "admin",
);
const currentUserOrgId = computed(
  () => Number(authStore.backendUser?.org_id || 0) || 0,
);
const effectiveTrainedModelOrganizationFilter = computed(() => {
  return !isAdmin.value && currentUserOrgId.value > 0
    ? `org:${String(currentUserOrgId.value)}`
    : "all";
});

const BASE_TRAINED_MODEL_FILTER_OPTIONS = [
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_SVM, label: "SVM" },
  { value: MODEL_TYPE_MNB, label: "MNB" },
  { value: MODEL_TYPE_DNN, label: "MLP" },
  { value: MODEL_TYPE_BILSTM, label: "BiLSTM" },
];
const TRAINED_MODEL_SEARCH_SUGGESTION_LIMIT = 12;

const matchesTrainedModelPopupFilters = (
  model,
  {
    ignoreOrganization = false,
    ignoreDataset = false,
    ignoreType = false,
  } = {},
) => {
  const family = classifyTrainedModelFamily(model);
  const modelScopeKey = getRecordScopeKey(model);
  const organizationFilter = effectiveTrainedModelOrganizationFilter.value;
  const matchesOrganization =
    ignoreOrganization ||
    organizationFilter === "all" ||
    modelScopeKey === organizationFilter ||
    (
      organizationFilter !== "all" &&
      String(organizationFilter).startsWith("org:") &&
      getRecordVisibility(model) === "global"
    );
  const matchesDataset =
    ignoreDataset ||
    trainedModelDatasetFilter.value === "all" ||
    getDatasetFilterValue(model) === trainedModelDatasetFilter.value;
  const matchesType =
    ignoreType ||
    trainedModelTypeFilter.value === "all" ||
    family === trainedModelTypeFilter.value;

  return matchesOrganization && matchesDataset && matchesType;
};

const trainedModelFilterOptions = computed(() => {
  const availableFamilies = new Set(
    trainedModels.value
      .filter((model) =>
        matchesTrainedModelPopupFilters(model, {
          ignoreType: true,
        }),
      )
      .map((model) => classifyTrainedModelFamily(model))
      .filter(Boolean),
  );

  return [
    { value: "all", label: t("trainModelPage.allModels") },
    ...BASE_TRAINED_MODEL_FILTER_OPTIONS.filter((option) =>
      availableFamilies.has(option.value),
    ),
  ];
});

const trainedModelDatasetFilterOptions = computed(() => {
  const optionsByValue = new Map();

  const registerDatasetOption = (record) => {
    const value = getDatasetFilterValue(record);
    const name = String(record?.dataset_name ?? record?.name ?? "").trim();
    if (!value || !name || optionsByValue.has(value)) {
      return;
    }

    optionsByValue.set(value, {
      value,
      label: name,
      subtitle: getRecordScopeLabel(record),
    });
  };

  trainedModels.value
    .filter((model) =>
      matchesTrainedModelPopupFilters(model, {
        ignoreDataset: true,
      }),
    )
    .forEach(registerDatasetOption);

  const normalizedOptions = Array.from(optionsByValue.values()).sort(
    (left, right) =>
      left.label.localeCompare(right.label, undefined, {
        sensitivity: "base",
        numeric: true,
      }),
  );

  return [
    { value: "all", label: t("trainModelPage.allDatasets") },
    ...normalizedOptions,
  ];
});

const trainedModelViewModeOptions = computed(() => [
  {
    value: "column",
    label: t("trainModelPage.viewMode.column"),
    icon: "grid",
  },
  {
    value: "list",
    label: t("trainModelPage.viewMode.list"),
    icon: "list",
  },
]);

const selectedTrainedModelFilterLabel = computed(() => {
  const active = trainedModelFilterOptions.value.find(
    (option) => option.value === trainedModelTypeFilter.value,
  );
  return active ? active.label : t("trainModelPage.allModels");
});

const selectedTrainedModelSortLabel = computed(() => {
  return trainedModelDateSort.value === "oldest"
    ? t("trainModelPage.oldest")
    : t("trainModelPage.newest");
});

const selectedTrainedModelDatasetFilterLabel = computed(() => {
  const active = trainedModelDatasetFilterOptions.value.find(
    (option) => option.value === trainedModelDatasetFilter.value,
  );
  if (!active) {
    return t("trainModelPage.allDatasets");
  }

  return active.label;
});

const getCurrentUserOrganizationName = () =>
  getTrainedModelOrganizationDisplayName(
    authStore.backendUser?.organization_name,
    {
      orgId: currentUserOrgId.value,
      presetValues: authStore.backendUser?.organization_preset_values,
    },
  );

const truncateTrainedModelOrganizationLabel = (value, maxLength = 16) => {
  const normalized = String(value || "").trim();
  if (!normalized || normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(1, maxLength - 3)).trimEnd()}...`;
};

const TRAINED_MODEL_ORGANIZATION_PRESET_ALIASES = {
  fsa: [
    "fsa",
    "nbfsa",
    "non-bank financial services authority",
    "non bank financial services authority",
    "អ.ស.ហ.",
    "អាជ្ញាធរសេវាហិរញ្ញវត្ថុមិនមែនធនាគារ",
  ],
};

const normalizeTrainedModelOrganizationPresetAlias = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[._]/g, "")
    .replace(/\s+/g, " ");

const getTrainedModelOrganizationPresetValuesForOrgId = (orgId) =>
  Number(orgId ?? 0) === currentUserOrgId.value
    ? Array.isArray(authStore.backendUser?.organization_preset_values)
      ? authStore.backendUser.organization_preset_values
      : []
    : [];

const resolveTrainedModelOrganizationPresetKey = (organizationName, options = {}) => {
  const candidateValues = [
    ...(
      Array.isArray(options?.presetValues)
        ? options.presetValues
        : []
    ),
    organizationName,
  ]
    .map((value) => normalizeTrainedModelOrganizationPresetAlias(value))
    .filter(Boolean);

  if (candidateValues.length === 0) {
    return "";
  }

  return (
    Object.entries(TRAINED_MODEL_ORGANIZATION_PRESET_ALIASES).find(
      ([presetKey, aliases]) => {
        const normalizedAliases = [
          presetKey,
          ...aliases,
        ].map((alias) => normalizeTrainedModelOrganizationPresetAlias(alias));

        return candidateValues.some((candidate) =>
          normalizedAliases.includes(candidate),
        );
      },
    )?.[0] || ""
  );
};

const getShortTrainedModelOrganizationLabel = (organizationName, options = {}) => {
  const normalized = String(organizationName || "").trim().replace(/\s+/g, " ");
  const orgId = Number(options?.orgId ?? 0) || 0;

  if (!normalized) {
    return orgId > 0 ? `Org ${orgId}` : t("userAccessPage.table.organization");
  }

  const presetKey = resolveTrainedModelOrganizationPresetKey(normalized, {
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
    return orgId > 0 ? `Org ${orgId}` : truncateTrainedModelOrganizationLabel(normalized);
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

  return truncateTrainedModelOrganizationLabel(normalized, 14);
};

const getTrainedModelOrganizationDisplayName = (organizationName, options = {}) => {
  const normalized = String(organizationName || "").trim().replace(/\s+/g, " ");
  const orgId = Number(options?.orgId ?? 0) || 0;
  const fallbackLabel = String(options?.fallbackLabel || "").trim();

  const resolvedName =
    normalized ||
    fallbackLabel ||
    (orgId > 0
      ? t("common.organizationWithId", { id: orgId })
      : t("userAccessPage.table.organization"));

  const presetKey = resolveTrainedModelOrganizationPresetKey(resolvedName, {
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

const setModelRenameInputRef = (element) => {
  if (element instanceof HTMLInputElement) {
    modelRenameInputRef.value = element;
  }
};

const getInlineModelRenameInputSize = (value, fallback = "") => {
  const resolvedValue = String(value || fallback || "").trim();
  return Math.max(4, Math.min(resolvedValue.length + 3, 52));
};

const getInlineRenameModelContextKey = (model, context = "list-main") =>
  `${context}:${resolveModelId(model)}`;

const isModelBeingRenamed = (model, context = "list-main") =>
  getInlineRenameModelContextKey(model, context) ===
  inlineRenameModelContextKey.value;

const getFormattedModelDisplayName = (model) =>
  formatModelDisplayName(
    model?.display_name ?? "",
    model?.model_type ?? model?.classifier,
  );

const getTrainedModelPrimaryLabel = (model) => {
  const displayName = getFormattedModelDisplayName(model);
  if (displayName) {
    return displayName;
  }
  return `${getModelTypeLabel(model?.model_type)} ${resolveModelId(model)}`.trim();
};

const getRecordVisibility = (record) =>
  normalizeModelVisibility(
    record?.visibility ?? (Number(record?.org_id) === 0 ? "global" : "organization"),
  );

const getRecordOrganizationName = (record) => {
  if (getRecordVisibility(record) === "global") {
    return t("common.global");
  }

  const orgId = Number(record?.org_id ?? 0);
  return getTrainedModelOrganizationDisplayName(record?.organization_name, {
    orgId,
    presetValues: getTrainedModelOrganizationPresetValuesForOrgId(orgId),
    fallbackLabel:
      orgId === currentUserOrgId.value
        ? String(authStore.backendUser?.organization_name || "").trim()
        : "",
  });
};

const getRecordScopeLabel = (record) =>
  getRecordVisibility(record) === "global"
    ? t("common.global")
    : getRecordOrganizationName(record);

const getRecordScopeKey = (record) =>
  getRecordVisibility(record) === "global"
    ? "global"
    : `org:${String(record?.org_id ?? "")}`;

const getDatasetFilterValue = (record) => {
  const datasetId = Number(record?.dataset_id ?? record?.id ?? 0);
  if (Number.isInteger(datasetId) && datasetId > 0) {
    return `dataset:${datasetId}`;
  }

  const datasetName = String(record?.dataset_name ?? record?.name ?? "").trim();
  if (!datasetName) {
    return "";
  }

  return `name:${datasetName.toLowerCase()}`;
};

const normalizeModelVisibility = (value) =>
  String(value || "").trim().toLowerCase() === "global"
    ? "global"
    : "organization";

const getTrainedModelVisibility = (model) =>
  normalizeModelVisibility(
    model?.visibility ?? (Number(model?.org_id) === 0 ? "global" : "organization"),
  );

const getTrainedModelOrganizationName = (model) => {
  return getRecordOrganizationName(model);
};

const getTrainedModelScopeLabel = (model) =>
  getRecordScopeLabel(model);

const getTrainedModelScopeKey = (model) =>
  getRecordScopeKey(model);

const getTrainedModelTableActionMenuKey = (model, context = "list-main") =>
  `trained-model-table-actions:${context}:${resolveModelId(model)}`;

const getTrainedModelTableRowClass = (model, context = "list-main") => ({
  "trained-model-table-row--renaming": isModelBeingRenamed(model, context),
  "trained-model-table-row--menu-open":
    activeTrainedModelTableActionMenuKey.value ===
    getTrainedModelTableActionMenuKey(model, context),
});

const toggleTrainedModelTableActionMenu = (menuKey) => {
  activeTrainedModelTableActionMenuKey.value =
    activeTrainedModelTableActionMenuKey.value === menuKey
      ? ""
      : menuKey;
};

const filteredTrainedModels = computed(() => {
  const query = trainedModelSearchQuery.value.trim().toLowerCase();
  const filtered = trainedModels.value.filter((model) => {
    const searchableValues = [
      model.display_name,
      getFormattedModelDisplayName(model),
      model.model_type,
      model.dataset_name,
      model.organization_name,
      getTrainedModelScopeLabel(model),
      `${String(model?.dataset_name || "").trim()} - ${getTrainedModelScopeLabel(model)}`,
      resolveModelId(model),
    ];

    const matchesSearch =
      !query ||
      searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      );

    return matchesTrainedModelPopupFilters(model) && matchesSearch;
  });

  return [...filtered].sort((left, right) => {
    const leftTime = getModelUpdatedTimestamp(left);
    const rightTime = getModelUpdatedTimestamp(right);
    if (trainedModelDateSort.value === "oldest") {
      return leftTime - rightTime;
    }
    return rightTime - leftTime;
  });
});

const trainedModelSearchSuggestions = computed(() => {
  const queryText = String(trainedModelSearchQuery.value || "").trim();
  if (!queryText) {
    return [];
  }

  return filteredTrainedModels.value
    .slice(0, TRAINED_MODEL_SEARCH_SUGGESTION_LIMIT)
    .map((model) => ({
      id: resolveModelId(model) || "",
      primary: getTrainedModelPrimaryLabel(model),
      secondary: getTrainedModelScopeLabel(model),
      model,
    }));
});

const showTrainedModelSearchPopup = computed(() =>
  showTrainedModelSearchSuggestions.value &&
  Boolean(String(trainedModelSearchQuery.value || "").trim()),
);

const showTrainedModelTableOrganizationColumn = computed(() => {
  const scopeKeys = new Set(
    trainedModelTableRows.value.map((model) => getTrainedModelScopeKey(model)),
  );
  return scopeKeys.size > 1;
});

const trainedModelTableTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(trainedModelTableRows.value.length / TRAINED_MODELS_PER_PAGE),
  ),
);

const trainedModelTableStartIndex = computed(
  () => (trainedModelTableCurrentPage.value - 1) * TRAINED_MODELS_PER_PAGE,
);

const trainedModelTableEndIndex = computed(
  () => trainedModelTableStartIndex.value + TRAINED_MODELS_PER_PAGE,
);

const paginatedTrainedModelRows = computed(() =>
  trainedModelTableRows.value.slice(
    trainedModelTableStartIndex.value,
    trainedModelTableEndIndex.value,
  ),
);

const trainedModelTableStartItem = computed(() =>
  trainedModelTableRows.value.length === 0
    ? 0
    : trainedModelTableStartIndex.value + 1,
);

const trainedModelTableEndItem = computed(() =>
  trainedModelTableRows.value.length === 0
    ? 0
    : Math.min(
      trainedModelTableEndIndex.value,
      trainedModelTableRows.value.length,
    ),
);

const recentlyUsedModelTableTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(recentlyUsedPanelModels.value.length / TRAINED_MODELS_PER_PAGE),
  ),
);

const recentlyUsedModelTableStartIndex = computed(
  () => (recentlyUsedModelTableCurrentPage.value - 1) * TRAINED_MODELS_PER_PAGE,
);

const recentlyUsedModelTableEndIndex = computed(
  () => recentlyUsedModelTableStartIndex.value + TRAINED_MODELS_PER_PAGE,
);

const paginatedRecentlyUsedModelRows = computed(() =>
  recentlyUsedPanelModels.value.slice(
    recentlyUsedModelTableStartIndex.value,
    recentlyUsedModelTableEndIndex.value,
  ),
);

const recentlyUsedModelTableStartItem = computed(() =>
  recentlyUsedPanelModels.value.length === 0
    ? 0
    : recentlyUsedModelTableStartIndex.value + 1,
);

const recentlyUsedModelTableEndItem = computed(() =>
  recentlyUsedPanelModels.value.length === 0
    ? 0
    : Math.min(
      recentlyUsedModelTableEndIndex.value,
      recentlyUsedPanelModels.value.length,
    ),
);

const trainedModelOrganizationTabs = computed(() => {
  const globalModels = [];
  const organizationGroups = new Map();

  filteredTrainedModels.value.forEach((model) => {
    if (getTrainedModelVisibility(model) === "global") {
      globalModels.push(model);
      return;
    }

    const groupKey = getTrainedModelScopeKey(model);
    const orgId = Number(model?.org_id ?? 0) || 0;
    if (!organizationGroups.has(groupKey)) {
      organizationGroups.set(groupKey, {
        key: groupKey,
        orgId,
        title: getTrainedModelOrganizationName(model),
        items: [],
      });
    }

    organizationGroups.get(groupKey).items.push(model);
  });

  const resolvedTabs = Array.from(organizationGroups.values())
    .map((group) => {
      const presetValues = getTrainedModelOrganizationPresetValuesForOrgId(group.orgId);
      const title = String(group.title || "").trim() || (
        group.orgId === currentUserOrgId.value
          ? getCurrentUserOrganizationName()
          : t("common.organizationWithId", { id: group.orgId })
      );

      return {
        key: group.key,
        orgId: group.orgId || null,
        title,
        label: getShortTrainedModelOrganizationLabel(title, {
          orgId: group.orgId,
          presetValues,
        }),
        items: [...group.items],
      };
    })
    .sort((leftTab, rightTab) => {
      const leftIsCurrent = leftTab.orgId === currentUserOrgId.value;
      const rightIsCurrent = rightTab.orgId === currentUserOrgId.value;
      if (leftIsCurrent !== rightIsCurrent) {
        return leftIsCurrent ? -1 : 1;
      }

      return leftTab.title.localeCompare(rightTab.title, undefined, {
        sensitivity: "base",
        numeric: true,
      });
    });

  const globalTab = {
    key: "global",
    orgId: null,
    title: t("common.global"),
    label: t("common.global"),
    items: [...globalModels],
  };

  const showAllTab = {
    key: "all",
    orgId: null,
    title: t("common.showAll"),
    label: t("common.showAll"),
    items: [...filteredTrainedModels.value],
  };

  if (resolvedTabs.length === 0) {
    resolvedTabs.push(globalTab);
  } else {
    resolvedTabs.unshift(globalTab);
  }

  if (resolvedTabs.length === 0) {
    resolvedTabs.push(showAllTab);
  } else {
    resolvedTabs.unshift(showAllTab);
  }

  const labelCounts = new Map();
  resolvedTabs.forEach((tab) => {
    labelCounts.set(tab.label, (labelCounts.get(tab.label) || 0) + 1);
  });

  return resolvedTabs.map((tab) => ({
    ...tab,
    label:
      labelCounts.get(tab.label) > 1
        ? truncateTrainedModelOrganizationLabel(tab.title)
        : tab.label,
  }));
});

const trainedModelOrganizationTabOptions = computed(() =>
  trainedModelOrganizationTabs.value.map((tab) => ({
    value: tab.key,
    label: tab.label,
    activeLabel: tab.title,
    title: tab.title,
  })),
);

const activeTrainedModelOrganizationTab = computed(() =>
  trainedModelOrganizationTabs.value.find(
    (tab) => tab.key === activeTrainedModelOrganizationTabKey.value,
  ) ||
  trainedModelOrganizationTabs.value[0] ||
  null,
);

const trainedModelTableRows = computed(
  () => activeTrainedModelOrganizationTab.value?.items || [],
);

const filteredTrainedModelIdSet = computed(
  () =>
    new Set(
      filteredTrainedModels.value
        .map((model) => resolveModelId(model))
        .filter(Boolean),
    ),
);

const recentlyUsedModels = computed(() => {
  if (
    recentlyUsedModelIds.value.length === 0 ||
    trainedModels.value.length === 0
  ) {
    return [];
  }

  const modelsById = new Map(
    trainedModels.value
      .map((model) => [resolveModelId(model), model])
      .filter(([id]) => Boolean(id)),
  );

  return recentlyUsedModelIds.value
    .map((modelId) => modelsById.get(modelId))
    .filter(
      (model) =>
        model && filteredTrainedModelIdSet.value.has(resolveModelId(model)),
    );
});

const recentlyUsedPanelModels = computed(() => {
  const activeTabKey = String(activeTrainedModelOrganizationTabKey.value || "").trim();

  if (!activeTabKey || activeTabKey === "all") {
    return recentlyUsedModels.value;
  }

  return recentlyUsedModels.value.filter(
    (model) => getTrainedModelScopeKey(model) === activeTabKey,
  );
});

const recentlyUsedPanelModelCount = computed(
  () => recentlyUsedPanelModels.value.length,
);

const showRecentlyUsedModelTableOrganizationColumn = computed(() => {
  const scopeKeys = new Set(
    recentlyUsedPanelModels.value.map((model) => getTrainedModelScopeKey(model)),
  );
  return scopeKeys.size > 1;
});

const restoreRecentlyUsedModelIds = () => {
  const parsed = readLocalStorageJson(RECENTLY_USED_MODELS_STORAGE_KEY, []);
  if (!Array.isArray(parsed)) {
    recentlyUsedModelIds.value = [];
    return;
  }

  const uniqueIds = Array.from(
    new Set(
      parsed
        .map((item) => String(item ?? "").trim())
        .filter((item) => item.length > 0),
    ),
  );

  recentlyUsedModelIds.value = uniqueIds.slice(0, MAX_RECENTLY_USED_MODELS);
};

const persistRecentlyUsedModelIds = () => {
  writeLocalStorageJson(
    RECENTLY_USED_MODELS_STORAGE_KEY,
    recentlyUsedModelIds.value.slice(0, MAX_RECENTLY_USED_MODELS),
  );
};

const pruneRecentlyUsedModelIds = () => {
  if (recentlyUsedModelIds.value.length === 0) {
    return;
  }

  const existingIds = new Set(
    trainedModels.value
      .map((model) => resolveModelId(model))
      .filter((id) => id.length > 0),
  );

  const pruned = recentlyUsedModelIds.value.filter((modelId) =>
    existingIds.has(modelId),
  );
  if (pruned.length !== recentlyUsedModelIds.value.length) {
    recentlyUsedModelIds.value = pruned;
    persistRecentlyUsedModelIds();
  }
};

const markModelAsRecentlyUsed = (modelId) => {
  const safeId = String(modelId || "").trim();
  if (!safeId) return;

  recentlyUsedModelIds.value = [
    safeId,
    ...recentlyUsedModelIds.value.filter((id) => id !== safeId),
  ].slice(0, MAX_RECENTLY_USED_MODELS);

  persistRecentlyUsedModelIds();
};

const toggleRecentlyUsedVisibility = () => {
  isRecentlyUsedHidden.value = !isRecentlyUsedHidden.value;
};

const clearRecentlyUsedModels = async () => {
  if (recentlyUsedModelIds.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.clearRecentlyUsedConfirm"),
    {
      title: t("trainModelPage.recentlyUsed"),
      variant: "warning",
      confirmText: t("trainModelPage.clear"),
      cancelText: t("common.cancel"),
    },
  );

  if (!confirmed) {
    return;
  }

  recentlyUsedModelIds.value = [];
  persistRecentlyUsedModelIds();
};

const fetchTrainedModels = async () => {
  isLoadingModels.value = true;
  trainedModelsLoadError.value = "";
  try {
    const response = await fetchTrainedModelsApi({ timeout: 12000 });
    trainedModels.value = response.data || [];
    pruneRecentlyUsedModelIds();
  } catch (error) {
    console.error("Error fetching trained models:", error);
    trainedModels.value = [];
    trainedModelsLoadError.value = getApiErrorMessage(
      error,
      t("trainModelPage.dialogs.loadModelsFailed"),
    );
  } finally {
    isLoadingModels.value = false;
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

const toggleTrainedModelFilterMenu = () => {
  if (!isTrainedModelFilterMenuOpen.value) {
    isDatasetFilterMenuOpen.value = false;
  }
  isTrainedModelFilterMenuOpen.value = !isTrainedModelFilterMenuOpen.value;
};

const selectTrainedModelFilter = (value) => {
  trainedModelTypeFilter.value = value;
  isTrainedModelFilterMenuOpen.value = false;
};

const toggleTrainedModelDateSort = () => {
  trainedModelDateSort.value =
    trainedModelDateSort.value === "newest" ? "oldest" : "newest";
};

const toggleDatasetFilterMenu = () => {
  if (!isDatasetFilterMenuOpen.value) {
    isTrainedModelFilterMenuOpen.value = false;
  }
  isDatasetFilterMenuOpen.value = !isDatasetFilterMenuOpen.value;
};

const closeTrainedModelSearchSuggestions = () => {
  showTrainedModelSearchSuggestions.value = false;
  activeTrainedModelSearchSuggestionIndex.value = -1;
};

const openTrainedModelSearchSuggestions = () => {
  isTrainedModelSearchFocused.value = true;
  if (!String(trainedModelSearchQuery.value || "").trim()) {
    closeTrainedModelSearchSuggestions();
    return;
  }

  showTrainedModelSearchSuggestions.value = true;
  activeTrainedModelSearchSuggestionIndex.value =
    trainedModelSearchSuggestions.value.length > 0 ? 0 : -1;
};

const handleTrainedModelSearchBlur = () => {
  isTrainedModelSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = trainedModelSearchBoxRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    closeTrainedModelSearchSuggestions();
  }, 110);
};

const selectTrainedModelSearchSuggestion = (item) => {
  if (!item || typeof item !== "object" || !item.model) {
    return;
  }

  trainedModelSearchQuery.value = item.primary || "";
  closeTrainedModelSearchSuggestions();
  goToModelDetail(item.model);
};

const moveTrainedModelSuggestion = (direction) => {
  if (!showTrainedModelSearchPopup.value) {
    openTrainedModelSearchSuggestions();
  }

  const total = trainedModelSearchSuggestions.value.length;
  if (total === 0) {
    return;
  }

  const currentIndex = activeTrainedModelSearchSuggestionIndex.value;
  if (direction > 0) {
    activeTrainedModelSearchSuggestionIndex.value =
      currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    return;
  }

  activeTrainedModelSearchSuggestionIndex.value =
    currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
};

const handleTrainedModelSearchEnter = () => {
  if (isLoadingModels.value) {
    return;
  }

  const queryText = String(trainedModelSearchQuery.value || "").trim();
  if (!queryText) {
    closeTrainedModelSearchSuggestions();
    return;
  }

  if (trainedModelSearchSuggestions.value.length === 0) {
    return;
  }

  const selectedIndex =
    activeTrainedModelSearchSuggestionIndex.value >= 0
      ? activeTrainedModelSearchSuggestionIndex.value
      : 0;
  const selectedItem = trainedModelSearchSuggestions.value[selectedIndex];
  if (selectedItem) {
    selectTrainedModelSearchSuggestion(selectedItem);
  }
};

const persistTrainedModelViewMode = () => {
  try {
    localStorage.setItem(
      TRAIN_MODEL_VIEW_MODE_STORAGE_KEY,
      trainedModelViewMode.value,
    );
  } catch (error) {
    console.warn("Unable to persist trained model view mode:", error);
  }
};

const restoreTrainedModelViewMode = () => {
  let restoredValue = "column";
  try {
    const rawValue = String(
      localStorage.getItem(TRAIN_MODEL_VIEW_MODE_STORAGE_KEY) || "",
    ).trim();
    if (rawValue === "column" || rawValue === "list") {
      restoredValue = rawValue;
    }
  } catch (error) {
    console.warn("Unable to restore trained model view mode:", error);
  }

  trainedModelViewMode.value = restoredValue;
};

const setTrainedModelViewMode = (value) => {
  const normalizedValue = value === "list" ? "list" : "column";
  if (trainedModelViewMode.value === normalizedValue) {
    return;
  }
  trainedModelViewMode.value = normalizedValue;
  trainedModelTableCurrentPage.value = 1;
  persistTrainedModelViewMode();
};

const onTrainedModelTablePageChange = (event) => {
  const pageIndex = Number(event?.page);
  if (!Number.isFinite(pageIndex) || pageIndex < 0) {
    return;
  }
  trainedModelTableCurrentPage.value = pageIndex + 1;
};

const onRecentlyUsedModelTablePageChange = (event) => {
  const pageIndex = Number(event?.page);
  if (!Number.isFinite(pageIndex) || pageIndex < 0) {
    return;
  }
  recentlyUsedModelTableCurrentPage.value = pageIndex + 1;
};

const selectDatasetFilter = (value) => {
  trainedModelDatasetFilter.value = value;
  isDatasetFilterMenuOpen.value = false;
};

useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (
    isTrainedModelFilterMenuOpen.value &&
    !trainedModelFilterDropdownRef.value?.contains(target)
  ) {
    isTrainedModelFilterMenuOpen.value = false;
  }

  if (
    isDatasetFilterMenuOpen.value &&
    !datasetFilterDropdownRef.value?.contains(target)
  ) {
    isDatasetFilterMenuOpen.value = false;
  }

  if (
    isHeaderActionMenuOpen.value &&
    !headerActionMenuRef.value?.contains(target)
  ) {
    isHeaderActionMenuOpen.value = false;
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }

  if (
    activeTrainedModelTableActionMenuKey.value &&
    !target.closest(".trained-model-table-actions-menu")
  ) {
    activeTrainedModelTableActionMenuKey.value = "";
  }
});

watch(
  [
    trainedModels,
    datasets,
    effectiveTrainedModelOrganizationFilter,
    trainedModelTypeFilter,
    trainedModelDatasetFilter,
  ],
  () => {
    const selectedDatasetStillExists =
      trainedModelDatasetFilterOptions.value.some(
        (option) => option.value === trainedModelDatasetFilter.value,
      );
    if (!selectedDatasetStillExists) {
      trainedModelDatasetFilter.value = "all";
    }

    const selectedTypeStillExists = trainedModelFilterOptions.value.some(
      (option) => option.value === trainedModelTypeFilter.value,
    );
    if (!selectedTypeStillExists) {
      trainedModelTypeFilter.value = "all";
    }
  },
);

onMounted(() => {
  restoreTrainedModelViewMode();
  restoreRecentlyUsedModelIds();
  fetchTrainedModels();
  fetchDatasets();
});

watch(
  trainedModelOrganizationTabs,
  (tabs) => {
    if (tabs.length === 0) {
      activeTrainedModelOrganizationTabKey.value = "";
      return;
    }

    const activeKey = String(activeTrainedModelOrganizationTabKey.value || "");
    if (tabs.some((tab) => tab.key === activeKey)) {
      return;
    }

    const preferredTab =
      tabs.find((tab) => tab.key === "all") ||
      tabs.find((tab) => tab.key === "global") ||
      tabs.find((tab) => tab.orgId === currentUserOrgId.value) ||
      tabs[0];
    activeTrainedModelOrganizationTabKey.value = preferredTab?.key || "";
  },
  { immediate: true },
);

watch(trainedModelSearchQuery, (query) => {
  const normalizedQuery = String(query || "").trim();
  if (!normalizedQuery) {
    closeTrainedModelSearchSuggestions();
    return;
  }

  if (isTrainedModelSearchFocused.value) {
    showTrainedModelSearchSuggestions.value = true;
    activeTrainedModelSearchSuggestionIndex.value =
      trainedModelSearchSuggestions.value.length > 0 ? 0 : -1;
  }
});

watch(trainedModelSearchSuggestions, (items) => {
  if (!showTrainedModelSearchSuggestions.value) {
    return;
  }

  if (items.length === 0) {
    activeTrainedModelSearchSuggestionIndex.value = -1;
    return;
  }

  if (
    activeTrainedModelSearchSuggestionIndex.value < 0 ||
    activeTrainedModelSearchSuggestionIndex.value >= items.length
  ) {
    activeTrainedModelSearchSuggestionIndex.value = 0;
  }
});

watch(activeTrainedModelOrganizationTabKey, (value) => {
  writeSessionStorageJson(TRAIN_MODEL_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, value);
  activeTrainedModelTableActionMenuKey.value = "";
  cancelInlineModelRename(true);
  trainedModelTableCurrentPage.value = 1;
  recentlyUsedModelTableCurrentPage.value = 1;
});

watch(
  [
    trainedModelSearchQuery,
    effectiveTrainedModelOrganizationFilter,
    trainedModelTypeFilter,
    trainedModelDatasetFilter,
    trainedModelDateSort,
    trainedModelViewMode,
  ],
  () => {
    trainedModelTableCurrentPage.value = 1;
    recentlyUsedModelTableCurrentPage.value = 1;
  },
);

watch(trainedModelTableTotalPages, (pageCount) => {
  if (trainedModelTableCurrentPage.value > pageCount) {
    trainedModelTableCurrentPage.value = pageCount;
  }
  if (trainedModelTableCurrentPage.value < 1) {
    trainedModelTableCurrentPage.value = 1;
  }
});

watch(recentlyUsedModelTableTotalPages, (pageCount) => {
  if (recentlyUsedModelTableCurrentPage.value > pageCount) {
    recentlyUsedModelTableCurrentPage.value = pageCount;
  }
  if (recentlyUsedModelTableCurrentPage.value < 1) {
    recentlyUsedModelTableCurrentPage.value = 1;
  }
});

function openTrainingModal() {
  router.push({ name: TRAINING_ROUTE_NAME });
}

const toggleHeaderActionMenu = () => {
  const nextValue = !isHeaderActionMenuOpen.value;
  isHeaderActionMenuOpen.value = nextValue;
  if (!nextValue) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
};

function cancelInlineModelRename(force = false) {
  if (isInlineModelRenameSubmitting.value && !force) {
    return;
  }
  inlineRenameModelContextKey.value = "";
  inlineRenameModelName.value = "";
}

async function startInlineModelRename(model, context = "list-main") {
  const modelId = resolveModelId(model);
  if (!model || !modelId) {
    return;
  }

  inlineRenameModelContextKey.value = getInlineRenameModelContextKey(
    model,
    context,
  );
  inlineRenameModelName.value = String(
    model.display_name || getTrainedModelPrimaryLabel(model) || "",
  ).trim();
  activeTrainedModelTableActionMenuKey.value = "";
  await nextTick();
  modelRenameInputRef.value?.focus?.();
  modelRenameInputRef.value?.select?.();
}

function handleInlineModelRenameBlur(model, context = "list-main") {
  window.setTimeout(() => {
    if (
      !isModelBeingRenamed(model, context) ||
      isInlineModelRenameSubmitting.value
    ) {
      return;
    }
    cancelInlineModelRename();
  }, 120);
}

function updateTrainedModelRecord(modelId, nextData) {
  trainedModels.value = trainedModels.value.map((entry) =>
    resolveModelId(entry) === modelId ? { ...entry, ...nextData } : entry,
  );
}

async function submitInlineModelRename(model) {
  const modelId = resolveModelId(model);
  if (!model || !modelId || isInlineModelRenameSubmitting.value) {
    return;
  }

  isInlineModelRenameSubmitting.value = true;

  const normalizedSourceName = String(
    model.display_name || getTrainedModelPrimaryLabel(model) || "",
  ).trim();
  const normalizedTargetName = String(inlineRenameModelName.value || "").trim();

  if (!normalizedTargetName) {
    try {
      await alertDialog(t("trainModelPage.dialogs.modelNameRequired"), {
        title: t("trainModelPage.dialogs.renameModelTitle"),
        variant: "warning",
      });
      await nextTick();
      modelRenameInputRef.value?.focus?.();
    } finally {
      isInlineModelRenameSubmitting.value = false;
    }
    return;
  }

  if (normalizedTargetName === normalizedSourceName) {
    isInlineModelRenameSubmitting.value = false;
    cancelInlineModelRename(true);
    return;
  }

  try {
    const response = await updateModelApi(modelId, {
      display_name: normalizedTargetName,
    });
    updateTrainedModelRecord(modelId, response?.data || {
      display_name: normalizedTargetName,
    });
    cancelInlineModelRename(true);
  } catch (error) {
    console.error("Model rename failed:", error);
    await alertDialog(
      getApiErrorMessage(error, t("trainModelPage.dialogs.renameModelFailed")),
      {
        title: t("trainModelPage.dialogs.renameModelTitle"),
        variant: "error",
      },
    );
    await nextTick();
    modelRenameInputRef.value?.focus?.();
    modelRenameInputRef.value?.select?.();
  } finally {
    isInlineModelRenameSubmitting.value = false;
  }
}

function handleTrainedModelCardClick(model, context = "list-main") {
  if (isModelBeingRenamed(model, context)) {
    return;
  }
  goToModelDetail(model);
}

async function deleteModel(model) {
  const modelId = resolveModelId(model);
  activeTrainedModelTableActionMenuKey.value = "";
  const modelName = model.display_name
    ? formatModelDisplayName(model.display_name, model.model_type)
    : `${getModelTypeLabel(model.model_type)} ${modelId}`;

  if (!modelId) {
    await alertDialog(t("trainModelPage.dialogs.modelIdMissing"), {
      title: t("trainModelPage.dialogs.deleteModelTitle"),
      variant: "error",
    });
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.deleteModelConfirm", { model: modelName }),
    {
      title: t("trainModelPage.dialogs.deleteModelTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed || deletingModelId.value === modelId) {
    return;
  }

  deletingModelId.value = modelId;

  try {
    await deleteModelApi(modelId);
    try {
      await purgeChatHistoryForModel(modelId);
    } catch (cleanupError) {
      console.warn(
        "Failed to remove related chat history after model delete.",
        cleanupError,
      );
    }

    trainedModels.value = trainedModels.value.filter(
      (trainedModel) => resolveModelId(trainedModel) !== modelId,
    );
    pruneRecentlyUsedModelIds();
    await alertDialog(
      t("trainModelPage.dialogs.deleteModelSuccess", { model: modelName }),
      {
        title: t("trainModelPage.dialogs.deleteModelTitle"),
        variant: "success",
      },
    );
  } catch (error) {
    console.error("Error deleting model:", error);
    await alertDialog(
      getApiErrorMessage(
        error,
        t("trainModelPage.dialogs.deleteModelFailed", { model: modelName }),
      ),
      {
        title: t("trainModelPage.dialogs.deleteModelTitle"),
        variant: "error",
      },
    );
  } finally {
    deletingModelId.value = null;
  }
}

function cacheModelDetailSnapshot(modelId, modelPayload) {
  const existing = readSessionStorageJson(
    MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
    {},
  );
  const next = {
    ...(existing && typeof existing === "object" ? existing : {}),
    [String(modelId)]: {
      ...(modelPayload && typeof modelPayload === "object" ? modelPayload : {}),
      __cached_at: Date.now(),
    },
  };
  writeSessionStorageJson(MODEL_DETAIL_SNAPSHOT_STORAGE_KEY, next);
}

function goToModelDetail(modelOrId) {
  const modelId =
    modelOrId && typeof modelOrId === "object"
      ? resolveModelId(modelOrId)
      : String(modelOrId ?? "").trim();
  if (!modelId) {
    return;
  }

  if (modelOrId && typeof modelOrId === "object") {
    cacheModelDetailSnapshot(modelId, modelOrId);
  }

  router.push(`/model/${modelId}`);
}

function goToChatWithModel(model) {
  const modelId = resolveModelId(model);
  if (!modelId) {
    return;
  }

  const family = classifyTrainedModelFamily(model);

  try {
    markModelAsRecentlyUsed(modelId);
    writeLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, {
      family,
      modelId,
    });
  } catch {
    // Keep navigation working even if localStorage is unavailable.
  }

  const query = {
    model_id: modelId,
    new_chat: "1",
  };
  if (family) {
    query.family = family;
  }

  router.push({
    path: "/chat",
    query,
  });
}
</script>
<style scoped src="../styles/TrainModel.css"></style>
