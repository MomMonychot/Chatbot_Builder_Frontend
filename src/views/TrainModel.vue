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
          right-class="app-page-header-right header-action-slot"
          title-class="app-page-title app-page-title--flush page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="trainingPageTitle"
          :info-aria-label="t('page.information')"
          :info-title="t('trainModelPage.infoTitle')"
          :info-lines="translateList('trainModelPage.infoLines')"
          :show-back-button="false"
        >
          <template #right>
            <div class="header-controls-stack">
              <div class="header-controls-group">
                <div
                  ref="headerActionMenuRef"
                  class="header-action-menu header-filter-popover"
                  @click.stop
                >
                  <button
                    type="button"
                    class="header-controls-toggle header-controls-filter-toggle"
                    :class="{ open: isHeaderActionMenuOpen }"
                    aria-haspopup="dialog"
                    :aria-expanded="String(isHeaderActionMenuOpen)"
                    :aria-label="t('trainModelPage.filters')"
                    :title="t('trainModelPage.filters')"
                    @click.stop="toggleHeaderActionMenu"
                  >
                    <AppIcon name="sort-filter" />
                  </button>

                  <div
                    v-if="isHeaderActionMenuOpen"
                    class="header-filter-popover-panel"
                    role="dialog"
                    :aria-label="t('trainModelPage.filters')"
                  >
                    <div class="header-filter-popover-fields">
                      <div
                        ref="datasetFilterDropdownRef"
                        class="model-type-filter dataset-sort-filter header-filter-popover-field"
                        :class="{
                          'header-filter-popover-field--open':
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
                        class="model-type-filter header-filter-popover-field"
                        :class="{
                          'header-filter-popover-field--open':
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

                    <div class="header-filter-popover-actions">
                      <button
                        type="button"
                        class="header-filter-popover-reset"
                        :disabled="!hasActiveTrainedModelPopupFilters"
                        @click.stop="resetTrainedModelPopupFilters"
                      >
                        {{ t("common.clearAll") }}
                      </button>
                    </div>
                  </div>
                </div>
                <div class="header-search training-search-box">
                  <div class="training-search-controls-wrap">
                    <div class="training-search-controls">
                      <HeaderSearchField
                        v-model="trainedModelSearchQuery"
                        :aria-label="t('trainModelPage.searchModels')"
                        :placeholder="t('trainModelPage.searchModels')"
                        :show-leading-icon="false"
                        :show-trailing-search-button="true"
                        :trailing-button-aria-label="
                          t('trainModelPage.searchModels')
                        "
                      />
                    </div>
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
                <div
                  ref="trainingStatusMenuRef"
                  class="header-action-menu training-status-menu"
                  @click.stop
                >
                  <button
                    type="button"
                    class="header-controls-toggle training-status-toggle"
                    :class="{
                      open: isTrainingStatusMenuOpen,
                      'has-active-training': activeTrainingJobsCount > 0,
                    }"
                    aria-haspopup="dialog"
                    :aria-expanded="String(isTrainingStatusMenuOpen)"
                    :aria-label="
                      t('trainModelPage.trainingNowTitle', {
                        count: formatLocalizedNumber(activeTrainingJobsCount),
                      })
                    "
                    :title="
                      t('trainModelPage.trainingNowTitle', {
                        count: formatLocalizedNumber(activeTrainingJobsCount),
                      })
                    "
                    @click.stop="toggleTrainingStatusMenu"
                  >
                    <span class="training-status-toggle-text">
                      {{ t("trainModelPage.trainingNow") }}
                    </span>
                    <span class="training-status-toggle-count">
                      {{ formatLocalizedNumber(activeTrainingJobsCount) }}
                    </span>
                  </button>

                  <div
                    v-if="isTrainingStatusMenuOpen"
                    class="training-status-popover-panel"
                    role="dialog"
                    :aria-label="t('trainModelPage.trainingStatusPopupTitle')"
                  >
                    <p
                      v-if="isTrainingStatusLoading && trainingJobs.length === 0"
                      class="training-status-state-text"
                    >
                      {{ t("common.loading") }}
                    </p>
                    <p
                      v-else-if="
                        trainingStatusLoadError && activeTrainingJobsCount === 0
                      "
                      class="
                        training-status-state-text
                        training-status-state-text--error
                      "
                    >
                      {{ trainingStatusLoadError }}
                    </p>
                    <p
                      v-else-if="activeTrainingJobsCount === 0"
                      class="training-status-state-text"
                    >
                      {{ t("trainModelPage.noActiveTrainingJobs") }}
                    </p>
                    <div v-else class="training-status-job-list">
                      <article
                        v-for="job in activeTrainingJobsPreview"
                        :key="job.localId"
                        class="training-status-job-card"
                      >
                        <div
                          class="training-status-job-head"
                          :class="{
                            'training-status-job-head--badge-only':
                              !String(job.modelName || '').trim(),
                          }"
                        >
                          <h4
                            v-if="String(job.modelName || '').trim()"
                            class="training-status-job-title"
                            :title="job.modelName || '-'"
                          >
                            {{ job.modelName }}
                          </h4>
                          <span
                            class="training-status-job-state"
                            :class="`state-${job.state}`"
                          >
                            {{ getJobStateLabel(job.state) }}
                          </span>
                        </div>
                        <p
                          v-if="String(job.datasetName || '').trim()"
                          class="training-status-job-meta"
                          :title="job.datasetName || '-'"
                        >
                          {{ job.datasetName }}
                        </p>
                        <div class="training-status-job-progress-row">
                          <span>{{ formatJobProgress(job.progress) }}</span>
                          <span>{{ formatElapsedLabel(job.elapsedSeconds) }}</span>
                        </div>
                        <span class="training-status-job-progress-line">
                          <span
                            class="training-status-job-progress-line-fill"
                            :style="{
                              width: `${normalizeJobProgress(job.progress)}%`,
                            }"
                          />
                        </span>
                      </article>

                      <p
                        v-if="activeTrainingJobsOverflowCount > 0"
                        class="training-status-more-text"
                      >
                        {{
                          t("trainModelPage.trainingStatusMore", {
                            count: formatLocalizedNumber(
                              activeTrainingJobsOverflowCount,
                            ),
                          })
                        }}
                      </p>
                    </div>

                    <div class="training-status-popover-actions">
                      <button
                        type="button"
                        class="secondary-action-button compact"
                        @click="goToTrainingHistory"
                      >
                        {{ t("trainModelPage.viewDetail") }}
                      </button>
                    </div>
                  </div>
                </div>
                <button class="primary-action-button" @click="openTrainingModal">
                  {{ t("trainModelPage.trainNewModel") }}
                </button>
              </div>
            </div>
          </template>
        </AppPageHeader>
        <div class="content-wrapper">
          <div class="training-page">
            <section
              class="trained-models-inline-section"
              :aria-label="t('trainModelPage.trainedModels')"
            >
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
                <section class="trained-model-list-section">
                  <div class="trained-model-table-shell">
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
                                    getStandardInlineRenameInputSize(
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
                          :header="t('common.actions')"
                          class="table-actions-column"
                          :header-style="{ width: '1%', textAlign: 'center' }"
                          :body-style="{ textAlign: 'center' }"
                        >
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
                            total: filteredTrainedModels.length,
                          })
                        }}
                      </span>
                      <Paginator
                        v-if="trainedModelTableTotalPages > 1"
                        class="prime-paginator trained-model-prime-paginator"
                        :rows="10"
                        :total-records="filteredTrainedModels.length"
                        :first="trainedModelTableStartIndex"
                        :page-link-size="3"
                        template="PrevPageLink PageLinks NextPageLink"
                        @page="onTrainedModelTablePageChange"
                      />
                    </div>
                  </div>
                </section>
                <section
                  class="trained-model-list-section trained-model-list-section--recent-card"
                >
                  <div class="trained-model-list-section-header">
                    <h2 class="trained-model-list-section-title">
                      {{ t("trainModelPage.recentlyUsed") }}
                    </h2>
                    <div class="trained-model-list-section-actions">
                      <span class="trained-model-list-section-count">
                        {{ formatLocalizedNumber(recentlyUsedModels.length) }}
                      </span>
                      <button
                        type="button"
                        class="secondary-action-button compact"
                        :disabled="recentlyUsedModels.length === 0"
                        @click="clearRecentlyUsedModels"
                      >
                        {{ t("trainModelPage.clear") }}
                      </button>
                    </div>
                  </div>
                  <div class="trained-model-table-shell trained-model-recent-table-shell">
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
                                    getStandardInlineRenameInputSize(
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
                          :header="t('common.actions')"
                          class="table-actions-column"
                          :header-style="{ width: '1%', textAlign: 'center' }"
                          :body-style="{ textAlign: 'center' }"
                        >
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
                      v-if="recentlyUsedModels.length > 0"
                      class="trained-model-pagination-controls"
                    >
                      <span>
                        {{
                          t("trainModelPage.table.showingRecentlyUsedResults", {
                            start: recentlyUsedModelTableStartItem,
                            end: recentlyUsedModelTableEndItem,
                            total: recentlyUsedModels.length,
                          })
                        }}
                      </span>
                      <Paginator
                        v-if="recentlyUsedModelTableTotalPages > 1"
                        class="prime-paginator trained-model-prime-paginator"
                        :rows="10"
                        :total-records="recentlyUsedModels.length"
                        :first="recentlyUsedModelTableStartIndex"
                        :page-link-size="3"
                        template="PrevPageLink PageLinks NextPageLink"
                        @page="onRecentlyUsedModelTablePageChange"
                      />
                    </div>
                  </div>
                </section>
              </div>
              <div v-else class="trained-model-rows">
                <div
                  class="trained-model-row-block"
                  :class="{
                    'is-single-group':
                      trainedModelViewMode === 'column' &&
                      hasSingleTrainedModelGroup,
                  }"
                >
                  <div
                    class="trained-model-row-head"
                    :class="{ collapsed: isTrainedModelsHidden }"
                  >
                    <button
                      type="button"
                      class="row-title-button"
                      @click="toggleTrainedModelsVisibility"
                      :aria-expanded="String(!isTrainedModelsHidden)"
                      aria-controls="trained-models-content"
                    >
                      <span class="row-title-copy">
                        <h2>{{ trainedModelSectionTitle }}</h2>
                      </span>
                    </button>
                    <div class="trained-model-row-head-actions">
                      <button
                        type="button"
                        class="row-sort-button"
                        :title="
                          t('trainModelPage.sortByDate', {
                            label: selectedTrainedModelSortLabel,
                          })
                        "
                        v-if="!isTrainedModelsHidden"
                        :aria-label="
                          t('trainModelPage.sortByDateAria', {
                            label: selectedTrainedModelSortLabel,
                          })
                        "
                        @click.stop="toggleTrainedModelDateSort"
                      >
                        <AppIcon
                          :name="
                            trainedModelDateSort === 'newest'
                              ? 'sort-descending'
                              : 'sort-ascending'
                          "
                        />
                      </button>
                      <span
                        v-if="!isTrainedModelsHidden"
                        class="trained-model-row-count"
                        >{{ formatLocalizedNumber(filteredTrainedModels.length) }}</span
                      >
                      <button
                        type="button"
                        class="row-collapse-button"
                        @click="toggleTrainedModelsVisibility"
                        :aria-label="
                          isTrainedModelsHidden
                            ? t('trainModelPage.showTrainedModels')
                            : t('trainModelPage.hideTrainedModels')
                        "
                        :aria-expanded="String(!isTrainedModelsHidden)"
                        aria-controls="trained-models-content"
                      >
                        <AppIcon
                          :name="
                            isTrainedModelsHidden
                              ? 'chevron-right'
                              : 'chevron-down'
                          "
                        />
                      </button>
                    </div>
                  </div>
                  <div
                    v-if="
                      !isTrainedModelsHidden &&
                      filteredTrainedModels.length === 0
                    "
                    id="trained-models-content"
                    class="empty-trained-models-message inline-empty"
                  >
                    {{ t("trainModelPage.noModelsMatch") }}
                  </div>
                  <div
                    v-else-if="!isTrainedModelsHidden"
                    id="trained-models-content"
                    :class="
                      hasSingleTrainedModelGroup
                        ? 'trained-model-row-scroller'
                        : 'trained-model-groups'
                    "
                    @wheel="hasSingleTrainedModelGroup ? handleModelRowWheel : undefined"
                  >
                    <div
                      v-if="hasSingleTrainedModelGroup"
                      class="trained-model-row-track"
                    >
                      <article
                        v-for="(model, index) in singleTrainedModelGroup?.items || []"
                        :key="resolveModelId(model) || `single-model-${index}`"
                        class="trained-model-card row-card"
                        :class="{
                          renaming: isModelBeingRenamed(
                            model,
                            `column-main:${singleTrainedModelGroup?.key || 'single'}`,
                          ),
                        }"
                        tabindex="0"
                        @click="
                          handleTrainedModelCardClick(
                            model,
                            `column-main:${singleTrainedModelGroup?.key || 'single'}`,
                          )
                        "
                        @keydown.enter="
                          handleTrainedModelCardClick(
                            model,
                            `column-main:${singleTrainedModelGroup?.key || 'single'}`,
                          )
                        "
                        @keydown.space.prevent="
                          handleTrainedModelCardClick(
                            model,
                            `column-main:${singleTrainedModelGroup?.key || 'single'}`,
                          )
                        "
                      >
                        <h3
                          v-if="
                            !isModelBeingRenamed(
                              model,
                              `column-main:${singleTrainedModelGroup?.key || 'single'}`,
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
                              getStandardInlineRenameInputSize(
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
                                `column-main:${singleTrainedModelGroup?.key || 'single'}`,
                              )
                            "
                            @keydown.enter.stop.prevent="
                              submitInlineModelRename(
                                model,
                                `column-main:${singleTrainedModelGroup?.key || 'single'}`,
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
                                `column-main:${singleTrainedModelGroup?.key || 'single'}`,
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
                    <section
                      v-else
                      v-for="group in trainedModelGroups"
                      :key="group.key"
                      class="trained-model-group-block"
                    >
                      <header
                        class="trained-model-group-head"
                      >
                        <div class="trained-model-group-copy">
                          <h3>{{ group.title }}</h3>
                        </div>
                        <span class="trained-model-group-count">
                          {{ formatLocalizedNumber(group.items.length) }}
                        </span>
                      </header>
                      <div
                        class="trained-model-row-scroller trained-model-group-scroller"
                        @wheel="handleModelRowWheel"
                      >
                        <div class="trained-model-row-track">
                          <article
                            v-for="(model, index) in group.items"
                            :key="resolveModelId(model) || `model-${index}`"
                            class="trained-model-card row-card"
                            :class="{
                              renaming: isModelBeingRenamed(
                                model,
                                `column-group:${group.key}`,
                              ),
                            }"
                            tabindex="0"
                            @click="
                              handleTrainedModelCardClick(
                                model,
                                `column-group:${group.key}`,
                              )
                            "
                            @keydown.enter="
                              handleTrainedModelCardClick(
                                model,
                                `column-group:${group.key}`,
                              )
                            "
                            @keydown.space.prevent="
                              handleTrainedModelCardClick(
                                model,
                                `column-group:${group.key}`,
                              )
                            "
                          >
                            <h3
                              v-if="!isModelBeingRenamed(model, `column-group:${group.key}`)"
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
                                  getStandardInlineRenameInputSize(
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
                                    `column-group:${group.key}`,
                                  )
                                "
                                @keydown.enter.stop.prevent="
                                  submitInlineModelRename(
                                    model,
                                    `column-group:${group.key}`,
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
                                    `column-group:${group.key}`,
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
                      </div>
                    </section>
                  </div>
                </div>
                <div
                  v-if="trainedModelViewMode === 'column'"
                  class="trained-model-row-block recently-used-block"
                >
                  <div
                    class="trained-model-row-head"
                    :class="{ collapsed: isRecentlyUsedHidden }"
                  >
                    <button
                      type="button"
                      class="row-title-button"
                      @click="toggleRecentlyUsedVisibility"
                      :aria-expanded="String(!isRecentlyUsedHidden)"
                      aria-controls="recently-used-content"
                    >
                      <h2>{{ t("trainModelPage.recentlyUsed") }}</h2>
                    </button>
                    <div class="trained-model-row-head-actions">
                      <span
                        v-if="!isRecentlyUsedHidden"
                        class="trained-model-row-count"
                        >{{ formatLocalizedNumber(recentlyUsedTotalCount) }}</span
                      >
                      <button
                        v-if="!isRecentlyUsedHidden"
                        type="button"
                        class="secondary-action-button compact"
                        :disabled="recentlyUsedTotalCount === 0"
                        @click="clearRecentlyUsedModels"
                      >
                        {{ t("trainModelPage.clear") }}
                      </button>
                      <button
                        type="button"
                        class="row-collapse-button"
                        @click="toggleRecentlyUsedVisibility"
                        :aria-label="
                          isRecentlyUsedHidden
                            ? t('trainModelPage.showRecentlyUsed')
                            : t('trainModelPage.hideRecentlyUsed')
                        "
                        :aria-expanded="String(!isRecentlyUsedHidden)"
                        aria-controls="recently-used-content"
                      >
                        <AppIcon
                          :name="
                            isRecentlyUsedHidden
                              ? 'chevron-right'
                              : 'chevron-down'
                          "
                        />
                      </button>
                    </div>
                  </div>
                  <div
                    v-if="
                      !isRecentlyUsedHidden && recentlyUsedModels.length === 0
                    "
                    id="recently-used-content"
                    class="empty-trained-models-message inline-empty"
                  >
                    {{ t("trainModelPage.noRecentlyUsed") }}
                  </div>
                  <div
                    v-else-if="!isRecentlyUsedHidden"
                    id="recently-used-content"
                    class="trained-model-row-scroller"
                    @wheel="handleModelRowWheel"
                  >
                    <div class="trained-model-row-track">
                      <article
                        v-for="(model, index) in recentlyUsedModels"
                        :key="resolveModelId(model) || `recent-model-${index}`"
                        class="trained-model-card row-card recently-used-card"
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
                              getStandardInlineRenameInputSize(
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
                  </div>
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
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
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
import { useAuthStore } from "../stores/auth";
import {
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainingJobsApi,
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
import {
  formatElapsedLabel,
  formatJobProgress,
  getJobStateLabel,
  isTrainingJobActive,
  normalizeJobProgress,
} from "../composables/trainingJobUtils";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import { purgeChatHistoryForModel } from "../composables/chatHistoryCleanup";
import {
  CHAT_MODEL_SELECTION_STORAGE_KEY,
  MODEL_DETAIL_SNAPSHOT_STORAGE_KEY,
  RECENTLY_USED_MODELS_STORAGE_KEY,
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
const TRAINING_STATUS_PREVIEW_LIMIT = 3;
const TRAINING_STATUS_POLL_INTERVAL_MS = 15000;

const router = useRouter();
const authStore = useAuthStore();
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
const isTrainingStatusMenuOpen = ref(false);
const isTrainingStatusLoading = ref(false);
const trainingStatusLoadError = ref("");
const trainedModelFilterDropdownRef = ref(null);
const datasetFilterDropdownRef = ref(null);
const headerActionMenuRef = ref(null);
const trainingStatusMenuRef = ref(null);
const recentlyUsedModelIds = ref([]);
const isTrainedModelsHidden = ref(false);
const isRecentlyUsedHidden = ref(false);
const trainedModelTableCurrentPage = ref(1);
const recentlyUsedModelTableCurrentPage = ref(1);
const trainingJobs = ref([]);

let trainingStatusPollerId = null;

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

const matchesTrainedModelPopupFilters = (
  model,
  {
    ignoreOrganization = false,
    ignoreDataset = false,
    ignoreType = false,
  } = {},
) => {
  const family = classifyTrainedModelFamily(model);
  const matchesOrganization =
    ignoreOrganization ||
    effectiveTrainedModelOrganizationFilter.value === "all" ||
    getRecordScopeKey(model) === effectiveTrainedModelOrganizationFilter.value;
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

  return active.subtitle ? `${active.label} - ${active.subtitle}` : active.label;
});

const hasActiveTrainedModelPopupFilters = computed(() => {
  return (
    trainedModelDatasetFilter.value !== "all" ||
    trainedModelTypeFilter.value !== "all"
  );
});

const hasSingleTrainedModelGroup = computed(
  () => trainedModelGroups.value.length === 1,
);

const activeTrainingJobs = computed(() =>
  [...trainingJobs.value]
    .filter((job) => isTrainingJobActive(job))
    .sort(
      (left, right) =>
        Number(right?.startedAt || 0) - Number(left?.startedAt || 0),
    ),
);

const activeTrainingJobsCount = computed(() => activeTrainingJobs.value.length);

const activeTrainingJobsPreview = computed(() =>
  activeTrainingJobs.value.slice(0, TRAINING_STATUS_PREVIEW_LIMIT),
);

const activeTrainingJobsOverflowCount = computed(() =>
  Math.max(
    0,
    activeTrainingJobsCount.value - activeTrainingJobsPreview.value.length,
  ),
);

const singleTrainedModelGroup = computed(() =>
  hasSingleTrainedModelGroup.value ? trainedModelGroups.value[0] || null : null,
);

const trainedModelSectionTitle = computed(() => {
  if (hasSingleTrainedModelGroup.value) {
    return (
      singleTrainedModelGroup.value?.title ||
      t("trainModelPage.trainedModels")
    );
  }
  return t("trainModelPage.trainedModels");
});

const setModelRenameInputRef = (element) => {
  if (element instanceof HTMLInputElement) {
    modelRenameInputRef.value = element;
  }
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
  const explicitName = String(record?.organization_name || "").trim();
  if (explicitName) {
    return explicitName;
  }

  if (getRecordVisibility(record) === "global") {
    return t("common.global");
  }

  const orgId = Number(record?.org_id ?? 0);
  return orgId > 0
    ? t("common.organizationWithId", { id: orgId })
    : t("userAccessPage.table.organization");
};

const getRecordScopeLabel = (record) =>
  getRecordVisibility(record) === "global"
    ? t("common.global")
    : getRecordOrganizationName(record);

const getRecordScopeKey = (record) =>
  getRecordVisibility(record) === "global"
    ? "global"
    : `org:${String(record?.org_id ?? "")}`;

const getTrainedModelGroupTitle = (model) =>
  getTrainedModelVisibility(model) === "global"
    ? t("trainModelPage.scope.globalGroupTitle")
    : t("trainModelPage.scope.organizationGroupTitle", {
      organization: getTrainedModelOrganizationName(model),
    });

const getTrainedModelGroupSubtitle = (model) =>
  getTrainedModelVisibility(model) === "global"
    ? t("trainModelPage.scope.globalGroupSubtitle")
    : t("trainModelPage.scope.organizationGroupSubtitle");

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

const showTrainedModelTableOrganizationColumn = computed(() => {
  const scopeKeys = new Set(
    filteredTrainedModels.value.map((model) => getTrainedModelScopeKey(model)),
  );
  return scopeKeys.size > 1;
});

const trainedModelTableTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(filteredTrainedModels.value.length / TRAINED_MODELS_PER_PAGE),
  ),
);

const trainedModelTableStartIndex = computed(
  () => (trainedModelTableCurrentPage.value - 1) * TRAINED_MODELS_PER_PAGE,
);

const trainedModelTableEndIndex = computed(
  () => trainedModelTableStartIndex.value + TRAINED_MODELS_PER_PAGE,
);

const paginatedTrainedModelRows = computed(() =>
  filteredTrainedModels.value.slice(
    trainedModelTableStartIndex.value,
    trainedModelTableEndIndex.value,
  ),
);

const trainedModelTableStartItem = computed(() =>
  filteredTrainedModels.value.length === 0
    ? 0
    : trainedModelTableStartIndex.value + 1,
);

const trainedModelTableEndItem = computed(() =>
  filteredTrainedModels.value.length === 0
    ? 0
    : Math.min(
      trainedModelTableEndIndex.value,
      filteredTrainedModels.value.length,
    ),
);

const recentlyUsedModelTableTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(recentlyUsedModels.value.length / TRAINED_MODELS_PER_PAGE),
  ),
);

const recentlyUsedModelTableStartIndex = computed(
  () => (recentlyUsedModelTableCurrentPage.value - 1) * TRAINED_MODELS_PER_PAGE,
);

const recentlyUsedModelTableEndIndex = computed(
  () => recentlyUsedModelTableStartIndex.value + TRAINED_MODELS_PER_PAGE,
);

const paginatedRecentlyUsedModelRows = computed(() =>
  recentlyUsedModels.value.slice(
    recentlyUsedModelTableStartIndex.value,
    recentlyUsedModelTableEndIndex.value,
  ),
);

const recentlyUsedModelTableStartItem = computed(() =>
  recentlyUsedModels.value.length === 0
    ? 0
    : recentlyUsedModelTableStartIndex.value + 1,
);

const recentlyUsedModelTableEndItem = computed(() =>
  recentlyUsedModels.value.length === 0
    ? 0
    : Math.min(
      recentlyUsedModelTableEndIndex.value,
      recentlyUsedModels.value.length,
    ),
);

const trainedModelGroups = computed(() => {
  const groups = new Map();

  filteredTrainedModels.value.forEach((model) => {
    const visibility = getTrainedModelVisibility(model);
    const groupKey = getTrainedModelScopeKey(model);
    const existing = groups.get(groupKey);
    if (existing) {
      existing.items.push(model);
      return;
    }

    groups.set(groupKey, {
      key: groupKey,
      visibility,
      title: getTrainedModelGroupTitle(model),
      subtitle: getTrainedModelGroupSubtitle(model),
      items: [model],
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

const showRecentlyUsedModelTableOrganizationColumn = computed(() => {
  const scopeKeys = new Set(
    recentlyUsedModels.value.map((model) => getTrainedModelScopeKey(model)),
  );
  return scopeKeys.size > 1;
});

const recentlyUsedTotalCount = computed(
  () => recentlyUsedModelIds.value.length,
);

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

const toggleTrainedModelsVisibility = () => {
  isTrainedModelsHidden.value = !isTrainedModelsHidden.value;
};

const handleModelRowWheel = (event) => {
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

const resetTrainedModelPopupFilters = () => {
  trainedModelDatasetFilter.value = "all";
  trainedModelTypeFilter.value = "all";
  isDatasetFilterMenuOpen.value = false;
  isTrainedModelFilterMenuOpen.value = false;
};

const calculateTrainingJobElapsedSeconds = ({
  startedAt,
  endedAt,
  state,
  elapsedSeconds,
}) => {
  const safeStartedAt = Number(startedAt || Date.now()) || Date.now();
  const safeEndedAt = Number(endedAt || 0) || 0;
  const persistedElapsed = Number(elapsedSeconds || 0) || 0;

  if (safeEndedAt > 0) {
    return Math.max(0, Math.floor((safeEndedAt - safeStartedAt) / 1000));
  }

  if (isTrainingJobActive({ state })) {
    return Math.max(0, Math.floor((Date.now() - safeStartedAt) / 1000));
  }

  return Math.max(0, persistedElapsed);
};

const normalizeTrainingJobRecord = (item, index = 0) => {
  const taskId = String(item?.task_id ?? item?.taskId ?? "").trim();
  const startedAt =
    Number(item?.started_at ?? item?.startedAt ?? Date.now()) || Date.now();
  const endedAt = Number(item?.ended_at ?? item?.endedAt ?? 0) || 0;
  const state =
    String(item?.state ?? item?.status ?? "idle").trim().toLowerCase() || "idle";
  const modelName = formatModelDisplayName(
    String(item?.model_name ?? item?.modelName ?? "").trim(),
    item?.model_type ?? item?.modelType,
  );
  const datasetName = String(item?.dataset_name ?? item?.datasetName ?? "").trim();
  const progressValue =
    item?.progress === null || item?.progress === undefined
      ? null
      : normalizeJobProgress(item.progress);

  return {
    localId: taskId || `training-job-${startedAt}-${index}`,
    taskId,
    modelName,
    datasetName,
    state,
    stage: String(item?.stage || "").trim(),
    progress: progressValue,
    startedAt,
    endedAt,
    elapsedSeconds: calculateTrainingJobElapsedSeconds({
      startedAt,
      endedAt,
      state,
      elapsedSeconds: item?.elapsed_seconds ?? item?.elapsedSeconds ?? 0,
    }),
  };
};

const applyTrainingJobs = (records) => {
  trainingJobs.value = Array.isArray(records)
    ? records
        .filter((item) => item && typeof item === "object")
        .map((item, index) => normalizeTrainingJobRecord(item, index))
    : [];
};

const fetchTrainingJobs = async () => {
  if (isTrainingStatusLoading.value) {
    return;
  }

  isTrainingStatusLoading.value = true;
  try {
    const response = await fetchTrainingJobsApi({ timeout: 12000 });
    const records = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
        ? response.data
        : [];
    applyTrainingJobs(records);
    trainingStatusLoadError.value = "";
  } catch (error) {
    console.error("Failed to fetch training jobs for Train Model header:", error);
    trainingStatusLoadError.value = getApiErrorMessage(
      error,
      t("trainModelPage.trainingStatusLoadFailed"),
    );
  } finally {
    isTrainingStatusLoading.value = false;
  }
};

const startTrainingStatusPolling = () => {
  if (trainingStatusPollerId) {
    return;
  }

  trainingStatusPollerId = window.setInterval(() => {
    void fetchTrainingJobs();
  }, TRAINING_STATUS_POLL_INTERVAL_MS);
};

const stopTrainingStatusPolling = () => {
  if (!trainingStatusPollerId) {
    return;
  }

  clearInterval(trainingStatusPollerId);
  trainingStatusPollerId = null;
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
    isTrainingStatusMenuOpen.value &&
    !trainingStatusMenuRef.value?.contains(target)
  ) {
    isTrainingStatusMenuOpen.value = false;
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
  void fetchTrainingJobs();
  startTrainingStatusPolling();
});

onUnmounted(() => {
  stopTrainingStatusPolling();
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
  if (nextValue) {
    isTrainingStatusMenuOpen.value = false;
  }
  if (!nextValue) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
};

const toggleTrainingStatusMenu = () => {
  const nextValue = !isTrainingStatusMenuOpen.value;
  isTrainingStatusMenuOpen.value = nextValue;
  if (nextValue) {
    isHeaderActionMenuOpen.value = false;
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
    if (!trainingJobs.value.length && !isTrainingStatusLoading.value) {
      void fetchTrainingJobs();
    }
    return;
  }
};

const goToTrainingHistory = () => {
  isTrainingStatusMenuOpen.value = false;
  router.push({
    name: TRAINING_ROUTE_NAME,
    hash: "#training-history-section",
  });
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

async function submitInlineModelRename(model, context = "list-main") {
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
<style src="../styles/TrainModel.css"></style>
