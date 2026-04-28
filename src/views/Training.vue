<!-- File: src/views/Training.vue | Purpose: Training creation and training history page. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          :container-class="[
            'page-header',
            'app-page-header',
            'training-header',
            { 'filters-hidden': !isHeaderControlsVisible },
            { 'training-create-layout': isTrainingCreatePage },
          ]"
          :left-class="
            isTrainingCreatePage
              ? 'app-page-header-left training-create-header-left'
              : 'app-page-header-left'
          "
          :right-class="
            isTrainingCreatePage
              ? 'app-page-header-right training-create-header-right'
              : 'app-page-header-right header-action-slot'
          "
          :title-class="
            isTrainingCreatePage
              ? 'app-page-title app-page-title--centered page-title-with-info'
              : 'app-page-title app-page-title--flush page-title-with-info'
          "
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="trainingPageTitle"
          :show-info="!isTrainingCreatePage"
          :info-aria-label="t('page.information')"
          :info-title="t('trainModelPage.infoTitle')"
          :info-lines="isTrainingCreatePage ? [] : translateList('trainModelPage.infoLines')"
          :show-back-button="false"
        >
          <template v-if="isTrainingCreatePage" #left>
            <button
              type="button"
              class="secondary-action-button training-create-back-button"
              :disabled="isStartingTraining"
              @click="closeModal"
            >
              {{ t("common.back") }}
            </button>
          </template>

          <template v-if="isTrainingCreatePage" #right>
            <span class="training-create-back-spacer" aria-hidden="true">
              {{ t("common.back") }}
            </span>
          </template>

          <template v-else #right>
            <div v-show="isHeaderControlsVisible" class="header-controls-group">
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
              <div class="header-filter-controls">
                <div
                  ref="trainedModelFilterDropdownRef"
                  class="model-type-filter"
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
                    <AppIcon name="mdi-chevron-down" />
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
                      <span class="filter-option-label">{{ option.label }}</span>
                      <AppIcon
                        name="mdi-check"
                        class="filter-option-check"
                        :class="{
                          visible: option.value === trainedModelTypeFilter,
                        }"
                      />
                    </button>
                  </div>
                </div>
                <div
                  ref="datasetFilterDropdownRef"
                  class="model-type-filter dataset-sort-filter"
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
                    <AppIcon name="mdi-chevron-down" />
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
                      <span class="filter-option-label">{{ option.label }}</span>
                      <AppIcon
                        name="mdi-check"
                        class="filter-option-check"
                        :class="{
                          visible:
                            option.value === trainedModelDatasetFilter,
                        }"
                      />
                    </button>
                  </div>
                </div>
              </div>
              <button class="primary-action-button" @click="openTrainingModal">
                {{ t("trainModelPage.trainNewModel") }}
              </button>
            </div>
            <div class="training-header-toggle-group">
              <PageTitleInfo
                v-if="!isHeaderControlsVisible"
                class="header-controls-hidden-info"
                :aria-label="t('trainModelPage.hiddenControlsTitle')"
                :title="t('trainModelPage.hiddenControlsTitle')"
                :lines="translateList('trainModelPage.hiddenControlsLines')"
              />
              <button
                type="button"
                class="header-controls-toggle"
                :aria-expanded="isHeaderControlsVisible ? 'true' : 'false'"
                :aria-label="
                  isHeaderControlsVisible
                    ? t('trainModelPage.hideControls')
                    : t('trainModelPage.showControls')
                "
                :title="
                  isHeaderControlsVisible
                    ? t('trainModelPage.hideControls')
                    : t('trainModelPage.showControls')
                "
                @click="toggleHeaderControlsVisibility"
              >
                <AppIcon
                  :name="isHeaderControlsVisible ? 'chevron-right' : 'chevron-left'"
                />
              </button>
            </div>
          </template>
        </AppPageHeader>
        <div class="content-wrapper">
          <div class="training-page">
            <div
              v-if="isTrainingCreatePage"
              class="page-segmented-tabs-wrap training-segmented-tabs-wrap"
            >
              <AppSegmentedTabs
                v-model="activeTrainingCreateTab"
                :aria-label="t('trainModelPage.trainingTitle')"
                :options="trainingCreateTabs"
              />
            </div>
            <section
              v-if="!isTrainingCreatePage"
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
              <div v-else class="trained-model-rows">
                <div class="trained-model-row-block">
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
                      <h2>{{ t("trainModelPage.trainedModels") }}</h2>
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
                              ? 'mdi-sort-descending'
                              : 'mdi-sort-ascending'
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
                              ? 'mdi-chevron-right'
                              : 'mdi-chevron-down'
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
                    class="trained-model-row-scroller"
                    @wheel="handleModelRowWheel"
                  >
                    <div class="trained-model-row-track">
                      <article
                        v-for="(model, index) in filteredTrainedModels"
                        :key="resolveModelId(model) || `model-${index}`"
                        class="trained-model-card row-card"
                        tabindex="0"
                        @click="goToModelDetail(model)"
                        @keydown.enter="goToModelDetail(model)"
                        @keydown.space.prevent="goToModelDetail(model)"
                      >
                        <h3
                          class="trained-model-name"
                          :title="getTrainedModelPrimaryLabel(model)"
                        >
                          {{ getTrainedModelPrimaryLabel(model) }}
                        </h3>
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
                        <div class="trained-model-actions">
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
                <div class="trained-model-row-block recently-used-block">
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
                              ? 'mdi-chevron-right'
                              : 'mdi-chevron-down'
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
                        tabindex="0"
                        @click="goToModelDetail(model)"
                        @keydown.enter="goToModelDetail(model)"
                        @keydown.space.prevent="goToModelDetail(model)"
                      >
                        <h3
                          class="trained-model-name"
                          :title="getTrainedModelPrimaryLabel(model)"
                        >
                          {{ getTrainedModelPrimaryLabel(model) }}
                        </h3>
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
                        <div class="trained-model-actions">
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

            <section
              v-if="isTrainingCreatePage"
              class="training-create-page-section"
              :aria-label="t('trainModelPage.startTrainingAria')"
            >
              <TrainingConfigModal
                :visible="showModal"
                :as-page="true"
                :model-name="modelName"
                :selected-training-model="selectedTrainingModel"
                :selected-dataset="selectedDataset"
                :datasets="datasets"
                :training-config="trainingConfig"
                :training-model-options="trainingModelOptions"
                :show-advanced-training-config="showAdvancedTrainingConfig"
                :page-tab="activeTrainingCreateTab"
                :is-config-defaults-loading="isTrainingConfigPresetsLoading"
                :is-starting="isStartingTraining"
                @close="closeModal"
                @start="startTraining"
                @model-name-input="handleModelNameInput"
                @model-change="handleTrainingModelChange"
                @update:model-name="modelName = $event"
                @update:selected-training-model="
                  selectedTrainingModel = $event
                "
                @update:selected-dataset="handleTrainingDatasetChange"
                @update:show-advanced-training-config="
                  showAdvancedTrainingConfig = $event
                "
              />
            </section>

            <section
              v-if="isTrainingCreatePage"
              class="training-jobs-section"
              :aria-label="t('trainModelPage.jobsAria')"
            >
              <div
                class="training-jobs-head"
                :class="{ collapsed: isTrainingInfoHidden }"
              >
                <button
                  type="button"
                  class="row-title-button"
                  @click="toggleTrainingInfoVisibility"
                  :aria-expanded="String(!isTrainingInfoHidden)"
                  aria-controls="training-info-content"
                >
                  <h2>{{ trainingJobsSectionTitle }}</h2>
                </button>
                <div class="training-jobs-head-actions">
                  <button
                    v-if="
                      !isTrainingInfoHidden &&
                      completedJobsCount > 0 &&
                      hasActiveTrainingJobs
                    "
                    type="button"
                    class="secondary-action-button compact"
                    @click="clearCompletedTrainingJobs"
                  >
                    {{ t("trainModelPage.clearCompleted") }}
                  </button>
                  <button
                    v-if="!isTrainingInfoHidden && !hasActiveTrainingJobs"
                    type="button"
                    class="secondary-action-button compact"
                    @click="clearTrainingJobsHistory"
                  >
                    {{ t("trainModelPage.clearHistory") }}
                  </button>
                  <button
                    type="button"
                    class="row-collapse-button"
                    @click="toggleTrainingInfoVisibility"
                    :aria-label="
                      isTrainingInfoHidden
                        ? t('trainModelPage.showTrainingInfo')
                        : t('trainModelPage.hideTrainingInfo')
                    "
                    :aria-expanded="String(!isTrainingInfoHidden)"
                    aria-controls="training-info-content"
                  >
                    <AppIcon
                      :name="
                        isTrainingInfoHidden
                          ? 'mdi-chevron-right'
                          : 'mdi-chevron-down'
                      "
                    />
                  </button>
                </div>
              </div>

              <div
                v-if="!isTrainingInfoHidden && trainingJobs.length === 0"
                class="empty-training-jobs-message"
              >
                {{ t("trainModelPage.noTrainingHistory") }}
              </div>

              <div
                v-else-if="!isTrainingInfoHidden"
                id="training-info-content"
                class="training-jobs-table-wrap"
              >
                <table class="training-jobs-table">
                  <thead>
                    <tr>
                      <th>{{ t("trainModelPage.table.model") }}</th>
                      <th>{{ t("trainModelPage.table.dataset") }}</th>
                      <th>{{ t("trainModelPage.table.status") }}</th>
                      <th>{{ t("trainModelPage.table.progress") }}</th>
                      <th>{{ t("trainModelPage.table.elapsed") }}</th>
                      <th>{{ t("trainModelPage.table.started") }}</th>
                      <th>{{ t("trainModelPage.table.actions") }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <template
                      v-for="job in orderedTrainingJobs"
                      :key="job.localId"
                    >
                      <tr>
                        <td>
                          <span
                            class="job-model-name-ellipsis"
                            :title="job.modelName || '-'"
                          >
                            {{ job.modelName || "-" }}
                          </span>
                        </td>
                        <td :title="job.datasetName">
                          {{ job.datasetName || "-" }}
                        </td>
                        <td>
                          <div class="job-status-stack">
                            <span
                              class="job-state-chip"
                              :class="`state-${job.state}`"
                            >
                              {{ getJobStateLabel(job.state) }}
                            </span>
                            <span
                              v-if="shouldShowInlineJobStage(job)"
                              class="job-stage-line"
                              :title="formatJobStage(job)"
                            >
                              {{ formatJobStage(job) }}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div class="job-progress-stack">
                            <span class="job-progress-value">{{
                              formatJobProgress(job.progress)
                            }}</span>
                            <span class="job-progress-line">
                              <span
                                class="job-progress-line-fill"
                                :style="{
                                  width: `${normalizeJobProgress(job.progress)}%`,
                                }"
                              />
                            </span>
                          </div>
                        </td>
                        <td>{{ formatElapsedLabel(job.elapsedSeconds) }}</td>
                        <td>{{ formatJobStart(job.startedAt) }}</td>
                        <td>
                          <div class="job-actions">
                            <button
                              type="button"
                              class="secondary-action-button compact"
                              @click="toggleJobDetails(job.localId)"
                            >
                              {{
                                isJobDetailsOpen(job.localId)
                                  ? t("trainModelPage.actions.hide")
                                  : t("trainModelPage.actions.details")
                              }}
                            </button>
                            <button
                              v-if="isTrainingJobActive(job)"
                              type="button"
                              class="secondary-action-button compact danger-action-button"
                              :disabled="!job.taskId"
                              @click="
                                cancelTrainingJob(job.localId, { force: true })
                              "
                            >
                              {{
                                job.state === "canceling"
                                  ? t("trainModelPage.actions.canceling")
                                  : t("trainModelPage.actions.cancel")
                              }}
                            </button>
                            <button
                              v-else
                              type="button"
                              class="secondary-action-button compact job-remove-button"
                              @click="removeTrainingJob(job.localId)"
                            >
                              {{ t("trainModelPage.actions.delete") }}
                            </button>
                          </div>
                        </td>
                      </tr>
                      <tr
                        v-if="isJobDetailsOpen(job.localId)"
                        class="job-details-row"
                      >
                        <td colspan="7">
                          <div class="job-details-panel">
                            <div
                              class="training-progress-stepper"
                              :class="getJobStepperToneClass(job)"
                            >
                              <span class="training-progress-stepper-line" />
                              <span
                                class="training-progress-stepper-line-active"
                                :style="{
                                  width: `${getJobStepLineWidth(job)}%`,
                                }"
                              />
                              <div
                                v-for="(step, stepIndex) in getJobStepItems(
                                  job,
                                )"
                                :key="`${job.localId}-${stepIndex}`"
                                class="training-progress-stepper-item"
                                :class="{
                                  'is-active': step.status === 'active',
                                  'is-complete': step.status === 'complete',
                                  'is-error': step.status === 'error',
                                  'is-warning': step.status === 'warning',
                                }"
                              >
                                <span class="training-progress-stepper-dot">
                                  <AppIcon
                                    v-if="step.status === 'complete'"
                                    name="mdi-check"
                                  />
                                  <AppIcon
                                    v-else-if="step.status === 'error'"
                                    name="mdi-close"
                                  />
                                  <AppIcon
                                    v-else-if="step.status === 'warning'"
                                    name="mdi-alert"
                                  />
                                </span>
                                <span class="training-progress-stepper-label">{{
                                  step.label
                                }}</span>
                              </div>
                            </div>
                            <div class="job-details-meta">
                              <p class="job-details-meta-line">
                                <strong>{{ t("trainModelPage.table.taskId") }}:</strong>
                                {{ job.taskId || "-" }}
                              </p>
                              <p
                                v-if="job.error"
                                class="job-details-meta-line error"
                              >
                                <strong>{{ t("trainModelPage.table.error") }}:</strong>
                                {{ job.error }}
                              </p>
                            </div>
                            <div
                              v-if="
                                Array.isArray(job.history) &&
                                job.history.length > 0
                              "
                              class="job-history-block"
                            >
                              <p class="job-history-title">
                                {{ t("trainModelPage.table.timeline") }}
                              </p>
                              <ul class="job-history-list">
                                <li
                                  v-for="(entry, entryIndex) in job.history"
                                  :key="`${job.localId}-hist-${entryIndex}`"
                                >
                                  <span class="job-history-time">{{
                                    formatHistoryTime(entry.at)
                                  }}</span>
                                  <span class="job-history-text">{{
                                    entry.stage || getJobStateLabel(entry.state)
                                  }}</span>
                                </li>
                              </ul>
                            </div>
                          </div>
                        </td>
                      </tr>
                    </template>
                  </tbody>
                </table>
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
 * Purpose: Training page controller (new training form and training history table).
 * Used by: Route `/training`.
 * Created for: Manage end-to-end training lifecycle and persist training/recent-use state.
 */
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import TrainingConfigModal from "../components/training/TrainingConfigModal.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import PageTitleInfo from "../components/ui/PageTitleInfo.vue";
import {
  clearTrainingJobsApi,
  cancelTrainingApi,
  deleteTrainingJobApi,
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainingConfigDefaultsApi,
  fetchTrainingJobsApi,
  fetchTrainingStatusApi,
  fetchTrainedModelsApi,
  trainPreflightApi,
  startTrainingApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_BILSTM,
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  MODEL_TYPE_MNB,
  MODEL_TYPE_DNN,
  formatModelDisplayName,
  getModelTypeLabel,
} from "../composables/modelType";
import {
  classifyTrainedModelFamily,
  createEmptyTrainingPreset,
  getModelUpdatedTimestamp,
  normalizeTrainingPresetCollection,
  sanitizeModelName as sanitizeTrainingModelName,
  resolveModelId,
} from "../composables/trainingModelUtils";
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
import {
  TRAINING_ACTIVE_STATES,
  TRAINING_TERMINAL_STATES,
  formatElapsedLabel as formatElapsedLabelRaw,
  formatHistoryTime as formatHistoryTimeRaw,
  formatJobProgress as formatJobProgressRaw,
  formatJobStage,
  formatJobStart as formatJobStartRaw,
  getJobStateLabel,
  getJobStepItems,
  getJobStepLineWidth,
  getJobStepperToneClass,
  isTrainingJobActive,
  normalizeJobProgress,
  shouldShowInlineJobStage,
} from "../composables/trainingJobUtils";
// MAX_RECENTLY_USED_MODELS: Local state/helper used by this page.
const MAX_RECENTLY_USED_MODELS = 20;
const TRAINING_ROUTE_NAME = "training";
const TRAIN_MODEL_ROUTE_NAME = "trainModel";

const VIEW_MODE = "training";

// router: Router instance used for navigation actions.
const router = useRouter();
const { t, tm, rt, locale } = useI18n();
const translateList = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((item) => rt(item)) : [];
};

const isKhmerLocale = computed(
  () => String(locale.value || "").toLowerCase() === "km",
);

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

const localizeNumericText = (value) => String(value ?? "");

const formatJobProgress = (value) => localizeNumericText(formatJobProgressRaw(value));
const formatElapsedLabel = (seconds) =>
  localizeNumericText(formatElapsedLabelRaw(seconds));
const formatJobStart = (timestamp) =>
  isKhmerLocale.value
    ? formatLocalizedDateTime(timestamp)
    : formatJobStartRaw(timestamp);
const formatHistoryTime = (timestamp) =>
  isKhmerLocale.value
    ? localizeNumericText(formatHistoryTimeRaw(timestamp))
    : formatHistoryTimeRaw(timestamp);
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog } = useAppDialog();

// Main page state: datasets, trained models, and training modal controls.
const datasets = ref([]);
// trainedModels: Reactive state bound to template behavior.
const trainedModels = ref([]);
// showModal: Reactive state bound to template behavior.
const showModal = ref(false);
// modelName: Reactive state bound to template behavior.
const modelName = ref("");
// selectedDataset: Reactive state bound to template behavior.
const selectedDataset = ref("");
// isLoadingModels: Reactive state bound to template behavior.
const isLoadingModels = ref(true);
// trainedModelsLoadError: Reactive state bound to template behavior.
const trainedModelsLoadError = ref("");
// trainedModelSearchQuery: Reactive state bound to template behavior.
const trainedModelSearchQuery = ref("");
// deletingModelId: Reactive state bound to template behavior.
const deletingModelId = ref(null);

// selectedTrainingModel: Reactive state bound to template behavior.
const selectedTrainingModel = ref(MODEL_TYPE_SGD);
// showAdvancedTrainingConfig: Reactive state bound to template behavior.
const showAdvancedTrainingConfig = ref(false);
// isStartingTraining: Reactive state bound to template behavior.
const isStartingTraining = ref(false);
// isModelNameDirty: Reactive state bound to template behavior.
const isModelNameDirty = ref(false);
// autoGeneratedModelName: Reactive state bound to template behavior.
const autoGeneratedModelName = ref("");
// trainedModelTypeFilter: Reactive state bound to template behavior.
const trainedModelTypeFilter = ref("all");
// trainedModelDateSort: Reactive state bound to template behavior.
const trainedModelDateSort = ref("newest");
// trainedModelDatasetFilter: Reactive state bound to template behavior.
const trainedModelDatasetFilter = ref("all");
// isTrainedModelFilterMenuOpen: Reactive state bound to template behavior.
const isTrainedModelFilterMenuOpen = ref(false);
// isDatasetFilterMenuOpen: Reactive state bound to template behavior.
const isDatasetFilterMenuOpen = ref(false);
// isHeaderControlsVisible: Reactive state bound to template behavior.
const isHeaderControlsVisible = ref(true);
// trainedModelFilterDropdownRef: Reactive state bound to template behavior.
const trainedModelFilterDropdownRef = ref(null);
// datasetFilterDropdownRef: Reactive state bound to template behavior.
const datasetFilterDropdownRef = ref(null);
// trainingJobs: Reactive state bound to template behavior.
const trainingJobs = ref([]);
// expandedTrainingJobIds: Reactive state bound to template behavior.
const expandedTrainingJobIds = ref([]);
// trainingJobPollers: Local value/helper used by this page.
const trainingJobPollers = new Map();
// trainingElapsedTickerId: Reactive state bound to template behavior.
const trainingElapsedTickerId = ref(null);
// recentlyUsedModelIds: Reactive state bound to template behavior.
const recentlyUsedModelIds = ref([]);
// isTrainedModelsHidden: Reactive state bound to template behavior.
const isTrainedModelsHidden = ref(false);
// isRecentlyUsedHidden: Reactive state bound to template behavior.
const isRecentlyUsedHidden = ref(false);
// isTrainingInfoHidden: Reactive state bound to template behavior.
const isTrainingInfoHidden = ref(false);
const activeTrainingCreateTab = ref("selection");
// TRAINING_HEADER_CONTROLS_VISIBILITY_KEY: Storage key for persisted header controls visibility.
const TRAINING_HEADER_CONTROLS_VISIBILITY_KEY = "trainingHeaderControlsVisible";

const isTrainingCreatePage = computed(() => VIEW_MODE === "training");
const trainingPageTitle = computed(() => t("trainModelPage.trainingTitle"));
const trainingCreateTabs = computed(() => [
  {
    value: "selection",
    label: t("training.segmentedTabs.selection"),
  },
  {
    value: "advanced",
    label: t("training.segmentedTabs.advanced"),
  },
]);

// Select options for training model family and trained-model filter.
const trainingModelOptions = computed(() => [
  {
    value: MODEL_TYPE_SGD,
    label: "SGDClassifier",
    description: t("trainModelPage.modelOptions.sgd"),
  },
  {
    value: MODEL_TYPE_SVM,
    label: "SVM",
    description: t("trainModelPage.modelOptions.svm"),
  },
  {
    value: MODEL_TYPE_MNB,
    label: "MNB",
    description: t("trainModelPage.modelOptions.mnb"),
  },
  {
    value: MODEL_TYPE_DNN,
    label: "MLP",
    description: t("trainModelPage.modelOptions.mlp"),
  },
  {
    value: MODEL_TYPE_BILSTM,
    label: "BiLSTM",
    description: t("trainModelPage.modelOptions.bilstm"),
  },
]);

// trainedModelFilterOptions: Constant options/config data for this page.
const trainedModelFilterOptions = computed(() => [
  { value: "all", label: t("trainModelPage.allModels") },
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_SVM, label: "SVM" },
  { value: MODEL_TYPE_MNB, label: "MNB" },
  { value: MODEL_TYPE_DNN, label: "MLP" },
  { value: MODEL_TYPE_BILSTM, label: "BiLSTM" },
]);

// trainedModelDatasetFilterOptions: Computed value derived from reactive state.
const trainedModelDatasetFilterOptions = computed(() => {
  const datasetNamesFromDatasetList = datasets.value
    .map((item) => String(item?.name || "").trim())
    .filter((name) => name.length > 0);

  const datasetNamesFromTrainedModels = trainedModels.value
    .map((model) => String(model?.dataset_name || "").trim())
    .filter((name) => name.length > 0);

  const uniqueDatasetNames = Array.from(
    new Set([...datasetNamesFromDatasetList, ...datasetNamesFromTrainedModels]),
  ).sort((left, right) =>
    left.localeCompare(right, undefined, {
      sensitivity: "base",
      numeric: true,
    }),
  );

  return [
    { value: "all", label: t("trainModelPage.allDatasets") },
    ...uniqueDatasetNames.map((name) => ({ value: name, label: name })),
  ];
});

// selectedTrainedModelFilterLabel: Computed value derived from reactive state.
const selectedTrainedModelFilterLabel = computed(() => {
  const active = trainedModelFilterOptions.value.find(
    (option) => option.value === trainedModelTypeFilter.value,
  );
  return active ? active.label : t("trainModelPage.allModels");
});

// selectedTrainedModelSortLabel: Computed value derived from reactive state.
const selectedTrainedModelSortLabel = computed(() => {
  return trainedModelDateSort.value === "oldest"
    ? t("trainModelPage.oldest")
    : t("trainModelPage.newest");
});

// selectedTrainedModelDatasetFilterLabel: Computed value derived from reactive state.
const selectedTrainedModelDatasetFilterLabel = computed(() => {
  const active = trainedModelDatasetFilterOptions.value.find(
    (option) => option.value === trainedModelDatasetFilter.value,
  );
  return active ? active.label : t("trainModelPage.allDatasets");
});

// Backend defaults normalized into editable config presets per model family.
const trainingConfigPresets = ref({
  [MODEL_TYPE_SGD]: createEmptyTrainingPreset(MODEL_TYPE_SGD),
  [MODEL_TYPE_SVM]: createEmptyTrainingPreset(MODEL_TYPE_SVM),
  [MODEL_TYPE_MNB]: createEmptyTrainingPreset(MODEL_TYPE_MNB),
  [MODEL_TYPE_DNN]: createEmptyTrainingPreset(MODEL_TYPE_DNN),
  [MODEL_TYPE_BILSTM]: createEmptyTrainingPreset(MODEL_TYPE_BILSTM),
});
const isTrainingConfigPresetsReady = ref(false);
const isTrainingConfigPresetsLoading = ref(false);
let trainingConfigPresetsRequestPromise = null;

// applyBackendTrainingConfigPresets: Helper function used by this page.
const applyBackendTrainingConfigPresets = (payload) => {
  trainingConfigPresets.value = normalizeTrainingPresetCollection(payload);
};

// fetchTrainingConfigPresets: Async helper function used by this page.
const fetchTrainingConfigPresets = async () => {
  if (trainingConfigPresetsRequestPromise) {
    return trainingConfigPresetsRequestPromise;
  }

  isTrainingConfigPresetsLoading.value = true;
  trainingConfigPresetsRequestPromise = (async () => {
    try {
      const response = await fetchTrainingConfigDefaultsApi({ timeout: 12000 });
      applyBackendTrainingConfigPresets(response?.data?.data);
    } catch (error) {
      console.error("Error fetching training config defaults:", error);
      applyBackendTrainingConfigPresets({});
    } finally {
      isTrainingConfigPresetsReady.value = true;
      hydrateVisibleModalTrainingConfigIfNeeded();
      isTrainingConfigPresetsLoading.value = false;
      trainingConfigPresetsRequestPromise = null;
    }
  })();

  return trainingConfigPresetsRequestPromise;
};

// cloneTrainingPreset: Helper function used by this page.
const cloneTrainingPreset = (modelKey) =>
  JSON.parse(
    JSON.stringify(
      trainingConfigPresets.value[modelKey] ||
        trainingConfigPresets.value[MODEL_TYPE_SGD],
    ),
  );

// trainingConfig: Reactive state bound to template behavior.
const trainingConfig = ref(cloneTrainingPreset(MODEL_TYPE_SGD));

const VERSION_PATTERN = /^(\d+)(?:\.(\d+))?/;

const parseMajorMinorVersion = (rawValue) => {
  const text = String(rawValue || "").trim();
  const match = VERSION_PATTERN.exec(text);
  if (!match) return null;

  const major = Number.parseInt(match[1], 10);
  const minor = Number.parseInt(match[2] || "0", 10);
  if (!Number.isFinite(major) || !Number.isFinite(minor)) {
    return null;
  }
  return { major, minor };
};

const compareMajorMinor = (left, right) => {
  if (left.major !== right.major) {
    return left.major - right.major;
  }
  return left.minor - right.minor;
};

const resolveSelectedDatasetName = () => {
  const selectedId = String(selectedDataset.value || "").trim();
  if (!selectedId) return "";
  const dataset = datasets.value.find(
    (item) => String(item?.id ?? "") === selectedId,
  );
  return String(dataset?.name || "").trim();
};

const resolveNextVersionForCurrentContext = (modelFamily) => {
  const normalizedFamily = String(modelFamily || MODEL_TYPE_SGD)
    .trim()
    .toLowerCase();
  const selectedDatasetName = resolveSelectedDatasetName();

  const matchingModels = trainedModels.value.filter((model) => {
    const family = classifyTrainedModelFamily(model);
    if (family !== normalizedFamily) {
      return false;
    }
    if (!selectedDatasetName) {
      return true;
    }
    return String(model?.dataset_name || "").trim() === selectedDatasetName;
  });

  let highest = null;
  matchingModels.forEach((model) => {
    const parsed = parseMajorMinorVersion(model?.version);
    if (!parsed) return;
    if (!highest || compareMajorMinor(parsed, highest) > 0) {
      highest = parsed;
    }
  });

  if (!highest) {
    return "1.0";
  }
  return `${highest.major}.${highest.minor + 1}`;
};

function createDefaultTrainingModelName(modelFamily = MODEL_TYPE_SGD) {
  const normalizedFamily = String(modelFamily || MODEL_TYPE_SGD)
    .trim()
    .toLowerCase();
  const displayFamily =
    normalizedFamily === MODEL_TYPE_DNN ? "mlp" : normalizedFamily;
  const versionText =
    String(trainingConfig.value?.version || "").trim() || "1.0";
  return (
    sanitizeTrainingModelName(`${displayFamily}-v${versionText}`) ||
    `${displayFamily}-v${versionText}`
  );
}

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

const isUsingAutoModelName = () =>
  !isModelNameDirty.value ||
  !String(modelName.value || "").trim() ||
  String(modelName.value || "").trim() ===
    String(autoGeneratedModelName.value || "").trim();

const refreshAutoVersionAndName = (shouldAutoName = true) => {
  const nextVersion = resolveNextVersionForCurrentContext(
    selectedTrainingModel.value,
  );
  trainingConfig.value.version = nextVersion;
  if (!shouldAutoName) return;

  const generatedName = createDefaultTrainingModelName(
    selectedTrainingModel.value,
  );
  modelName.value = generatedName;
  autoGeneratedModelName.value = generatedName;
  isModelNameDirty.value = false;
};

const hasPresetSectionData = (value) =>
  Boolean(value) &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

function hydrateVisibleModalTrainingConfigIfNeeded() {
  if (!showModal.value || !isTrainingConfigPresetsReady.value) {
    return;
  }

  const current = trainingConfig.value || {};
  const alreadyHydrated =
    hasPresetSectionData(current.model_config) ||
    hasPresetSectionData(current.training_config) ||
    hasPresetSectionData(current.imbalance_config) ||
    hasPresetSectionData(current.oversampler_config) ||
    hasPresetSectionData(current.undersampler_config) ||
    hasPresetSectionData(current.hybridsampler_config) ||
    hasPresetSectionData(current.data_config);

  if (alreadyHydrated) {
    return;
  }

  const selectedModelKey =
    String(selectedTrainingModel.value || "").trim() || MODEL_TYPE_SGD;
  const previousVersion = String(current.version || "").trim();
  const previousDescription = String(current.description || "").trim();

  trainingConfig.value = cloneTrainingPreset(selectedModelKey);
  if (previousVersion) {
    trainingConfig.value.version = previousVersion;
  }
  if (previousDescription) {
    trainingConfig.value.description = previousDescription;
  }

  refreshAutoVersionAndName(isUsingAutoModelName());
}

// Trained model list filtered by type/search and sorted by selected date order.
const filteredTrainedModels = computed(() => {
  const query = trainedModelSearchQuery.value.trim().toLowerCase();
  const filtered = trainedModels.value.filter((model) => {
    const family = classifyTrainedModelFamily(model);
    const matchesType =
      trainedModelTypeFilter.value === "all" ||
      family === trainedModelTypeFilter.value;
    const datasetName = String(model?.dataset_name || "").trim();
    const matchesDataset =
      trainedModelDatasetFilter.value === "all" ||
      datasetName === trainedModelDatasetFilter.value;

    const searchableValues = [
      model.display_name,
      getFormattedModelDisplayName(model),
      model.model_type,
      model.dataset_name,
      resolveModelId(model),
    ];

    const matchesSearch =
      !query ||
      searchableValues.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      );

    return matchesType && matchesDataset && matchesSearch;
  });

  const sorted = [...filtered].sort((left, right) => {
    const leftTime = getModelUpdatedTimestamp(left);
    const rightTime = getModelUpdatedTimestamp(right);
    if (trainedModelDateSort.value === "oldest") {
      return leftTime - rightTime;
    }
    return rightTime - leftTime;
  });

  return sorted;
});

// filteredTrainedModelIdSet: Computed value derived from reactive state.
const filteredTrainedModelIdSet = computed(
  () =>
    new Set(
      filteredTrainedModels.value
        .map((model) => resolveModelId(model))
        .filter(Boolean),
    ),
);

// recentlyUsedModels: Computed value derived from reactive state.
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

// recentlyUsedTotalCount: Computed value derived from reactive state.
const recentlyUsedTotalCount = computed(
  () => recentlyUsedModelIds.value.length,
);

// Training information table metadata and ordering.
const trainingJobsSectionTitle = computed(() =>
  t("trainModelPage.trainingHistory"),
);

// orderedTrainingJobs: Computed value derived from reactive state.
const orderedTrainingJobs = computed(() => {
  return [...trainingJobs.value].sort((left, right) => {
    const leftStartedAt = Number(left?.startedAt || 0);
    const rightStartedAt = Number(right?.startedAt || 0);
    return rightStartedAt - leftStartedAt;
  });
});

// hasActiveTrainingJobs: Computed value derived from reactive state.
const hasActiveTrainingJobs = computed(() =>
  trainingJobs.value.some((job) => isTrainingJobActive(job)),
);

// completedJobsCount: Computed value derived from reactive state.
const completedJobsCount = computed(
  () =>
    trainingJobs.value.filter((job) =>
      TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase()),
    ).length,
);

// Local job id generator for UI tracking before backend task id is returned.
const createJobLocalId = () =>
  `job_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

// isJobDetailsOpen: Helper function used by this page.
const isJobDetailsOpen = (localId) =>
  expandedTrainingJobIds.value.includes(localId);

// toggleJobDetails: Helper function used by this page.
const toggleJobDetails = (localId) => {
  if (!localId) return;
  if (isJobDetailsOpen(localId)) {
    expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
      (id) => id !== localId,
    );
    return;
  }
  expandedTrainingJobIds.value = [...expandedTrainingJobIds.value, localId];
};

// getTrainingJob: Helper function used by this page.
const getTrainingJob = (localId) =>
  trainingJobs.value.find((job) => job.localId === localId);

// Polling lifecycle helpers for active training jobs.
const stopJobPolling = (localId) => {
  const pollerId = trainingJobPollers.get(localId);
  if (pollerId) {
    clearInterval(pollerId);
    trainingJobPollers.delete(localId);
  }
};

// stopAllJobPolling: Helper function used by this page.
const stopAllJobPolling = () => {
  trainingJobPollers.forEach((pollerId) => {
    clearInterval(pollerId);
  });
  trainingJobPollers.clear();
};

// ensureElapsedTicker: Helper function used by this page.
const ensureElapsedTicker = () => {
  if (trainingElapsedTickerId.value) {
    return;
  }

  trainingElapsedTickerId.value = setInterval(() => {
    const now = Date.now();
    let hasActive = false;

    trainingJobs.value = trainingJobs.value.map((job) => {
      const startedAt = Number(job?.startedAt || 0) || now;
      const isActive = isTrainingJobActive(job);

      if (isActive) {
        hasActive = true;
        return {
          ...job,
          elapsedSeconds: Math.max(0, Math.floor((now - startedAt) / 1000)),
        };
      }

      if (Number(job?.endedAt) > 0) {
        return {
          ...job,
          elapsedSeconds: Math.max(
            0,
            Math.floor((Number(job.endedAt) - startedAt) / 1000),
          ),
        };
      }

      return job;
    });

    if (!hasActive) {
      clearInterval(trainingElapsedTickerId.value);
      trainingElapsedTickerId.value = null;
    }
  }, 1000);
};

// Append timeline history while avoiding duplicate consecutive entries.
const appendJobHistory = (job, state, stage) => {
  const safeState = String(state || "").toLowerCase();
  const safeStage = String(stage || "").trim();

  if (!safeState && !safeStage) {
    return Array.isArray(job.history) ? job.history : [];
  }

  const existingHistory = Array.isArray(job.history) ? [...job.history] : [];
  const last = existingHistory[existingHistory.length - 1];
  const isDuplicate =
    last &&
    String(last.state || "") === safeState &&
    String(last.stage || "") === safeStage;

  if (!isDuplicate) {
    existingHistory.push({
      at: Date.now(),
      state: safeState,
      stage: safeStage,
    });
  }

  return existingHistory;
};

// Centralized patch function keeps derived fields (progress/elapsed/history) consistent.
const patchTrainingJob = (localId, patch) => {
  const index = trainingJobs.value.findIndex((job) => job.localId === localId);
  if (index < 0) {
    return;
  }

  const current = trainingJobs.value[index];
  const nextState = String(
    patch?.state !== undefined ? patch.state : current.state || "idle",
  ).toLowerCase();
  const nextStage =
    patch?.stage !== undefined
      ? String(patch.stage || "").trim()
      : current.stage || "";

  const normalizedProgress =
    patch?.progress === null || patch?.progress === undefined
      ? current.progress
      : normalizeJobProgress(patch.progress);

  const endedAtFromPatch = Number(patch?.endedAt || 0);
  const shouldSetEndedAt =
    TRAINING_TERMINAL_STATES.has(nextState) &&
    endedAtFromPatch <= 0 &&
    Number(current.endedAt || 0) <= 0;

  const endedAt =
    endedAtFromPatch > 0
      ? endedAtFromPatch
      : shouldSetEndedAt
        ? Date.now()
        : TRAINING_ACTIVE_STATES.has(nextState)
          ? 0
          : Number(current.endedAt || 0);

  const startedAt = Number(current.startedAt || Date.now());
  const elapsedSeconds = TRAINING_ACTIVE_STATES.has(nextState)
    ? Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    : endedAt > 0
      ? Math.max(0, Math.floor((endedAt - startedAt) / 1000))
      : Number(current.elapsedSeconds || 0);

  const cancelRequested =
    patch?.cancelRequested !== undefined
      ? Boolean(patch.cancelRequested)
      : TRAINING_TERMINAL_STATES.has(nextState)
        ? false
        : Boolean(current.cancelRequested);

  const patchedJob = {
    ...current,
    ...patch,
    state: nextState,
    stage: nextStage,
    cancelRequested,
    progress: normalizedProgress,
    endedAt,
    elapsedSeconds,
  };

  patchedJob.history = appendJobHistory(patchedJob, nextState, nextStage);

  const nextJobs = [...trainingJobs.value];
  nextJobs.splice(index, 1, patchedJob);
  trainingJobs.value = nextJobs;

  if (TRAINING_ACTIVE_STATES.has(nextState)) {
    ensureElapsedTicker();
  } else if (!hasActiveTrainingJobs.value && trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// Create one local table row immediately when training is requested.
const createTrainingJob = ({
  modelName: rawModelName,
  datasetName: rawDatasetName,
  modelType: rawModelType,
}) => {
  const localId = createJobLocalId();
  const startedAt = Date.now();
  const initialState = "starting";
  const initialStage = t("trainModelPage.stages.preparingRequest");

  const job = {
    localId,
    taskId: "",
    modelName: formatModelDisplayName(
      String(rawModelName || "").trim(),
      rawModelType,
    ),
    datasetName: String(rawDatasetName || "").trim(),
    state: initialState,
    stage: initialStage,
    cancelRequested: false,
    progress: 8,
    startedAt,
    elapsedSeconds: 0,
    endedAt: 0,
    error: "",
    history: [
      {
        at: startedAt,
        state: initialState,
        stage: initialStage,
      },
    ],
  };

  trainingJobs.value = [job, ...trainingJobs.value];
  ensureElapsedTicker();

  return localId;
};

// Row-level/history-level clear actions for training information table.
const removeTrainingJob = async (localId) => {
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  if (isTrainingJobActive(target)) {
    await alertDialog(t("trainModelPage.dialogs.runningDeleteBlocked"), {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
    });
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.deleteRowConfirm"),
    {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  if (target.taskId) {
    try {
      await deleteTrainingJobApi(target.taskId);
    } catch (error) {
      console.error(
        "Failed to delete training job from backend history:",
        error,
      );
      await alertDialog(
        getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.deleteRowFailed"),
        ),
        {
          title: t("trainModelPage.dialogs.infoTitle"),
          variant: "error",
        },
      );
      return;
    }
  }

  stopJobPolling(localId);
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => id !== localId,
  );
  trainingJobs.value = trainingJobs.value.filter(
    (job) => job.localId !== localId,
  );
};

// clearCompletedTrainingJobs: Async helper function used by this page.
const clearCompletedTrainingJobs = async () => {
  const removableJobs = trainingJobs.value
    .filter((job) =>
      TRAINING_TERMINAL_STATES.has(String(job?.state || "").toLowerCase()),
    )
    .map((job) => ({
      localId: job.localId,
      taskId: String(job.taskId || "").trim(),
    }));

  if (removableJobs.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(
    t("trainModelPage.dialogs.clearCompletedConfirm", {
      count: formatLocalizedNumber(removableJobs.length),
      suffix: removableJobs.length > 1 ? "s" : "",
    }),
    {
      title: t("trainModelPage.dialogs.infoTitle"),
      variant: "warning",
      confirmText: t("trainModelPage.clear"),
      cancelText: t("common.cancel"),
    },
  );
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(true);
  } catch (error) {
    console.error(
      "Failed to clear completed training jobs from backend history:",
      error,
    );
    await alertDialog(
      getApiErrorMessage(
        error,
        t("trainModelPage.dialogs.clearCompletedFailed"),
      ),
      {
        title: t("trainModelPage.dialogs.infoTitle"),
        variant: "error",
      },
    );
    return;
  }

  removableJobs.forEach((job) => stopJobPolling(job.localId));
  const removeIdSet = new Set(removableJobs.map((job) => job.localId));
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (id) => !removeIdSet.has(id),
  );
  trainingJobs.value = trainingJobs.value.filter(
    (job) => !removeIdSet.has(job.localId),
  );
};

// clearTrainingJobsHistory: Async helper function used by this page.
const clearTrainingJobsHistory = async () => {
  if (trainingJobs.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(t("trainModelPage.dialogs.clearHistoryConfirm"), {
    title: t("trainModelPage.dialogs.infoTitle"),
    variant: "warning",
    confirmText: t("common.clearAll"),
    cancelText: t("common.cancel"),
  });
  if (!confirmed) {
    return;
  }

  try {
    await clearTrainingJobsApi(false);
  } catch (error) {
    console.error("Failed to clear training job history from backend:", error);
    await alertDialog(
      getApiErrorMessage(error, t("trainModelPage.dialogs.clearHistoryFailed")),
      {
        title: t("trainModelPage.dialogs.infoTitle"),
        variant: "error",
      },
    );
    return;
  }

  stopAllJobPolling();
  expandedTrainingJobIds.value = [];
  trainingJobs.value = [];
  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// normalizeTrainingJobHistory: Helper function used by this page.
const normalizeTrainingJobHistory = (entries) =>
  Array.isArray(entries)
    ? entries
        .filter((entry) => entry && typeof entry === "object")
        .map((entry) => ({
          at: Number(entry.at || 0),
          state: String(entry.state || "").toLowerCase(),
          stage: String(entry.stage || ""),
        }))
    : [];

// calculateTrainingJobElapsedSeconds: Helper function used by this page.
const calculateTrainingJobElapsedSeconds = ({
  startedAt,
  endedAt,
  state,
  elapsedSeconds,
}) => {
  const safeStartedAt = Number(startedAt || Date.now()) || Date.now();
  const safeEndedAt = Number(endedAt || 0);
  const persistedElapsed = Number(elapsedSeconds || 0);

  if (safeEndedAt > 0) {
    return Math.max(0, Math.floor((safeEndedAt - safeStartedAt) / 1000));
  }

  if (TRAINING_ACTIVE_STATES.has(String(state || "").toLowerCase())) {
    return Math.max(0, Math.floor((Date.now() - safeStartedAt) / 1000));
  }

  return Math.max(0, persistedElapsed);
};

// normalizeTrainingJobRecord: Helper function used by this page.
const normalizeTrainingJobRecord = (item) => {
  const taskId = String(item?.task_id ?? item?.taskId ?? "").trim();
  const startedAt =
    Number(item?.started_at ?? item?.startedAt ?? Date.now()) || Date.now();
  const endedAt = Number(item?.ended_at ?? item?.endedAt ?? 0) || 0;
  const state =
    String(item?.state ?? item?.status ?? "idle").toLowerCase() || "idle";
  const progressValue =
    item?.progress === null || item?.progress === undefined
      ? null
      : normalizeJobProgress(item.progress);

  return {
    localId: taskId || createJobLocalId(),
    taskId,
    modelName: formatModelDisplayName(
      String(item?.model_name ?? item?.modelName ?? "").trim(),
      item?.model_type ?? item?.modelType,
    ),
    datasetName: String(item?.dataset_name ?? item?.datasetName ?? "").trim(),
    state,
    stage: String(item?.stage || "").trim(),
    cancelRequested: false,
    progress: progressValue,
    startedAt,
    elapsedSeconds: calculateTrainingJobElapsedSeconds({
      startedAt,
      endedAt,
      state,
      elapsedSeconds: item?.elapsed_seconds ?? item?.elapsedSeconds ?? 0,
    }),
    endedAt,
    error: String(item?.error || "").trim(),
    history: normalizeTrainingJobHistory(item?.history),
  };
};

// applyBackendTrainingJobs: Helper function used by this page.
const applyBackendTrainingJobs = (records) => {
  const localOnlyJobs = trainingJobs.value.filter(
    (job) => !String(job?.taskId || "").trim(),
  );
  const normalizedJobs = Array.isArray(records)
    ? records
        .filter((item) => item && typeof item === "object")
        .map(normalizeTrainingJobRecord)
    : [];

  trainingJobs.value = [...normalizedJobs, ...localOnlyJobs];
  expandedTrainingJobIds.value = expandedTrainingJobIds.value.filter(
    (localId) => trainingJobs.value.some((job) => job.localId === localId),
  );

  if (trainingJobs.value.some((job) => TRAINING_ACTIVE_STATES.has(job.state))) {
    ensureElapsedTicker();
    return;
  }

  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
};

// fetchTrainingJobs: Async helper function used by this page.
const fetchTrainingJobs = async () => {
  try {
    const response = await fetchTrainingJobsApi({ timeout: 12000 });
    applyBackendTrainingJobs(response?.data?.data);
  } catch (error) {
    console.error("Error fetching training jobs:", error);
  }
};

// restoreRecentlyUsedModelIds: Helper function used by this page.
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

// persistRecentlyUsedModelIds: Helper function used by this page.
const persistRecentlyUsedModelIds = () => {
  writeLocalStorageJson(
    RECENTLY_USED_MODELS_STORAGE_KEY,
    recentlyUsedModelIds.value.slice(0, MAX_RECENTLY_USED_MODELS),
  );
};

// pruneRecentlyUsedModelIds: Helper function used by this page.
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

// markModelAsRecentlyUsed: Helper function used by this page.
const markModelAsRecentlyUsed = (modelId) => {
  const safeId = String(modelId || "").trim();
  if (!safeId) return;

  recentlyUsedModelIds.value = [
    safeId,
    ...recentlyUsedModelIds.value.filter((id) => id !== safeId),
  ].slice(0, MAX_RECENTLY_USED_MODELS);

  persistRecentlyUsedModelIds();
};

// toggleRecentlyUsedVisibility: Helper function used by this page.
const toggleRecentlyUsedVisibility = () => {
  isRecentlyUsedHidden.value = !isRecentlyUsedHidden.value;
};

// toggleTrainedModelsVisibility: Helper function used by this page.
const toggleTrainedModelsVisibility = () => {
  isTrainedModelsHidden.value = !isTrainedModelsHidden.value;
};

// toggleTrainingInfoVisibility: Helper function used by this page.
const toggleTrainingInfoVisibility = () => {
  isTrainingInfoHidden.value = !isTrainingInfoHidden.value;
};

// handleModelRowWheel: Helper function used by this page.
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

// clearRecentlyUsedModels: Async helper function used by this page.
const clearRecentlyUsedModels = async () => {
  if (recentlyUsedModelIds.value.length === 0) {
    return;
  }

  const confirmed = await confirmDialog(t("trainModelPage.dialogs.clearRecentlyUsedConfirm"), {
    title: t("trainModelPage.recentlyUsed"),
    variant: "warning",
    confirmText: t("trainModelPage.clear"),
    cancelText: t("common.cancel"),
  });

  if (!confirmed) {
    return;
  }

  recentlyUsedModelIds.value = [];
  persistRecentlyUsedModelIds();
};

// fetchTrainedModels: Async helper function used by this page.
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

// fetchDatasets: Async helper function used by this page.
const fetchDatasets = async () => {
  try {
    const response = await fetchDatasetsApi({ timeout: 12000 });
    datasets.value = response.data.data;
  } catch (error) {
    console.error("Error fetching datasets:", error);
  }
};

// toggleTrainedModelFilterMenu: Helper function used by this page.
const toggleTrainedModelFilterMenu = () => {
  if (!isTrainedModelFilterMenuOpen.value) {
    isDatasetFilterMenuOpen.value = false;
  }
  isTrainedModelFilterMenuOpen.value = !isTrainedModelFilterMenuOpen.value;
};

// selectTrainedModelFilter: Helper function used by this page.
const selectTrainedModelFilter = (value) => {
  trainedModelTypeFilter.value = value;
  isTrainedModelFilterMenuOpen.value = false;
};

// toggleTrainedModelDateSort: Helper function used by this page.
const toggleTrainedModelDateSort = () => {
  trainedModelDateSort.value =
    trainedModelDateSort.value === "newest" ? "oldest" : "newest";
};

// toggleDatasetFilterMenu: Helper function used by this page.
const toggleDatasetFilterMenu = () => {
  if (!isDatasetFilterMenuOpen.value) {
    isTrainedModelFilterMenuOpen.value = false;
  }
  isDatasetFilterMenuOpen.value = !isDatasetFilterMenuOpen.value;
};

// toggleHeaderControlsVisibility: Helper function used by this page.
const toggleHeaderControlsVisibility = () => {
  isHeaderControlsVisible.value = !isHeaderControlsVisible.value;
  persistHeaderControlsVisibility();
  if (!isHeaderControlsVisible.value) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
};

// persistHeaderControlsVisibility: Save current visibility preference in localStorage.
const persistHeaderControlsVisibility = () => {
  try {
    localStorage.setItem(
      TRAINING_HEADER_CONTROLS_VISIBILITY_KEY,
      isHeaderControlsVisible.value ? "1" : "0",
    );
  } catch (error) {
    console.warn(
      "Unable to persist training header controls visibility:",
      error,
    );
  }
};

// restoreHeaderControlsVisibility: Restore visibility preference with "hidden by default" fallback.
const restoreHeaderControlsVisibility = () => {
  let restoredValue = false;
  try {
    const rawValue = localStorage.getItem(
      TRAINING_HEADER_CONTROLS_VISIBILITY_KEY,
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
      "Unable to restore training header controls visibility:",
      error,
    );
    restoredValue = false;
  }

  isHeaderControlsVisible.value = restoredValue;
  if (!isHeaderControlsVisible.value) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
};

// selectDatasetFilter: Helper function used by this page.
const selectDatasetFilter = (value) => {
  trainedModelDatasetFilter.value = value;
  isDatasetFilterMenuOpen.value = false;
};

// Handle all "click outside" logic for filters in the training page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Model Type Filter Menu
  if (
    isTrainedModelFilterMenuOpen.value &&
    !trainedModelFilterDropdownRef.value?.contains(target)
  ) {
    isTrainedModelFilterMenuOpen.value = false;
  }

  // 2. Dataset Filter Menu
  if (
    isDatasetFilterMenuOpen.value &&
    !datasetFilterDropdownRef.value?.contains(target)
  ) {
    isDatasetFilterMenuOpen.value = false;
  }
});

onMounted(async () => {
  restoreHeaderControlsVisibility();
  restoreRecentlyUsedModelIds();
  await fetchTrainingJobs();
  trainingJobs.value.forEach((job) => {
    if (TRAINING_ACTIVE_STATES.has(job.state) && job.taskId) {
      startPollingTrainingJob(job.localId);
    }
  });
  if (trainingJobs.value.some((job) => TRAINING_ACTIVE_STATES.has(job.state))) {
    ensureElapsedTicker();
  }
  fetchTrainingConfigPresets();
  fetchTrainedModels();
  fetchDatasets();

  if (isTrainingCreatePage.value) {
    prepareTrainingFormForNewSession();
  }
});

watch(isTrainingCreatePage, (isCreatePage) => {
  if (isCreatePage) {
    prepareTrainingFormForNewSession();
    return;
  }
  showModal.value = false;
});

watch([trainedModels, datasets], () => {
  const selectedDatasetStillExists =
    trainedModelDatasetFilterOptions.value.some(
      (option) => option.value === trainedModelDatasetFilter.value,
    );
  if (!selectedDatasetStillExists) {
    trainedModelDatasetFilter.value = "all";
  }

  if (!showModal.value) {
    return;
  }
  refreshAutoVersionAndName(isUsingAutoModelName());
});

// applyTrainingModelPreset: Function handling page workflow.
function applyTrainingModelPreset(modelFamily, shouldAutoName = true) {
  trainingConfig.value = cloneTrainingPreset(modelFamily);
  refreshAutoVersionAndName(shouldAutoName);
}

// openTrainingModal: Function handling page workflow.
function resetTrainingFormState() {
  modelName.value = "";
  selectedDataset.value = "";
  selectedTrainingModel.value = MODEL_TYPE_SGD;
  showAdvancedTrainingConfig.value = false;
  activeTrainingCreateTab.value = "selection";
  trainingConfig.value = cloneTrainingPreset(MODEL_TYPE_SGD);
  isModelNameDirty.value = false;
  autoGeneratedModelName.value = "";
}

function prepareTrainingFormForNewSession() {
  if (
    !isTrainingConfigPresetsReady.value &&
    !isTrainingConfigPresetsLoading.value
  ) {
    fetchTrainingConfigPresets();
  }
  showModal.value = true;
  resetTrainingFormState();
  applyTrainingModelPreset(MODEL_TYPE_SGD, true);
  hydrateVisibleModalTrainingConfigIfNeeded();
}

// openTrainingModal: Function handling page workflow.
function openTrainingModal() {
  if (!isTrainingCreatePage.value) {
    router.push({ name: TRAINING_ROUTE_NAME });
    return;
  }
  prepareTrainingFormForNewSession();
}

// handleModelNameInput: Function handling page workflow.
function handleModelNameInput() {
  isModelNameDirty.value = true;
}

// handleTrainingModelChange: Function handling page workflow.
function handleTrainingModelChange() {
  const shouldAutoName = isUsingAutoModelName();
  applyTrainingModelPreset(selectedTrainingModel.value, shouldAutoName);
}

// handleTrainingDatasetChange: Function handling page workflow.
function handleTrainingDatasetChange(value) {
  selectedDataset.value = value;
  refreshAutoVersionAndName(isUsingAutoModelName());
}

// closeModal: Function handling page workflow.
function closeModal(force = false) {
  if (isStartingTraining.value && !force) {
    return;
  }
  if (isTrainingCreatePage.value) {
    resetTrainingFormState();
    showModal.value = false;
    router.push({ name: TRAIN_MODEL_ROUTE_NAME });
    return;
  }
  showModal.value = false;
  resetTrainingFormState();
}

// startTraining: Async function handling page workflow.
async function startTraining() {
  if (isStartingTraining.value) {
    return;
  }

  if (!selectedTrainingModel.value || !selectedDataset.value) {
    await alertDialog(t("trainModelPage.dialogs.selectionRequired"), {
      title: t("trainModelPage.dialogs.startTitle"),
      variant: "warning",
    });
    return;
  }

  const dataset = datasets.value.find(
    (d) => String(d.id) === String(selectedDataset.value),
  );

  if (!dataset) {
    await alertDialog(t("trainModelPage.dialogs.selectedDatasetMissing"), {
      title: t("trainModelPage.dialogs.startTitle"),
      variant: "error",
    });
    return;
  }

  const safeModelName =
    sanitizeTrainingModelName(modelName.value) ||
    createDefaultTrainingModelName(selectedTrainingModel.value);
  const formattedModelName = formatModelDisplayName(
    safeModelName,
    selectedTrainingModel.value,
  );
  modelName.value = formattedModelName;

  const requestConfig = JSON.parse(JSON.stringify(trainingConfig.value));
  requestConfig.version =
    String(requestConfig.version || "").trim() ||
    resolveNextVersionForCurrentContext(selectedTrainingModel.value);

  const trainingDescription =
    String(requestConfig.description || "").trim() ||
    t("trainModelPage.dialogs.defaultDescription", {
      model: getModelTypeLabel(selectedTrainingModel.value),
      dataset: dataset.name,
    });

  const requestPayload = {
    dataset_name: dataset.name,
    display_name: formattedModelName,
    model_type: selectedTrainingModel.value,
    framework: requestConfig.framework,
    data_config: requestConfig.data_config || {},
    model_config: requestConfig.model_config || {},
    training_config: requestConfig.training_config || {},
    imbalance_config: requestConfig.imbalance_config || {},
    oversampler_config: requestConfig.oversampler_config || {},
    undersampler_config: requestConfig.undersampler_config || {},
    hybridsampler_config: requestConfig.hybridsampler_config || {},
    version: requestConfig.version,
    description: trainingDescription,
  };

  isStartingTraining.value = true;
  try {
    try {
      const preflightResponse = await trainPreflightApi(requestPayload);
      const preflight = preflightResponse?.data || {};
      if (!Boolean(preflight.ready)) {
        const issues = Array.isArray(preflight.issues)
          ? preflight.issues.filter((item) => String(item || "").trim())
          : [];
        const detailText =
          issues.length > 0
            ? issues.join("\n")
            : t("trainModelPage.dialogs.preflightFailed");

        await alertDialog(detailText, {
          title: t("trainModelPage.dialogs.preflightTitle"),
          variant: "warning",
        });
        return;
      }
    } catch (error) {
      await alertDialog(
        getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.preflightUnavailable"),
        ),
        {
          title: t("trainModelPage.dialogs.preflightTitle"),
          variant: "error",
        },
      );
      return;
    }

    const localJobId = createTrainingJob({
      modelName: formattedModelName,
      datasetName: dataset.name,
      modelType: selectedTrainingModel.value,
    });
    if (isTrainingCreatePage.value) {
      resetTrainingFormState();
      showModal.value = true;
      hydrateVisibleModalTrainingConfigIfNeeded();
    } else {
      closeModal(true);
    }

    try {
      const response = await startTrainingApi(requestPayload);

      const taskId = String(response?.data?.task_id ?? "").trim();
      if (!taskId) {
        throw new Error(t("trainModelPage.dialogs.taskIdMissing"));
      }

      patchTrainingJob(localJobId, {
        taskId,
        state: "pending",
        stage: t("trainModelPage.stages.requestAccepted"),
        progress: 12,
      });
      startPollingTrainingJob(localJobId);
    } catch (error) {
      console.error("Error starting training:", error);
      patchTrainingJob(localJobId, {
        state: "error",
        stage: getApiErrorMessage(
          error,
          t("trainModelPage.dialogs.startFailed", { model: safeModelName }),
        ),
        progress: 100,
        error: getApiErrorMessage(error, ""),
      });
      stopJobPolling(localJobId);
    }
  } finally {
    isStartingTraining.value = false;
  }
}

// startPollingTrainingJob: Function handling page workflow.
function startPollingTrainingJob(localId) {
  const target = getTrainingJob(localId);
  const taskId = String(target?.taskId || "").trim();
  if (!taskId) {
    return;
  }

  stopJobPolling(localId);
  const pollingInterval = 5000;

  const pollStatus = async () => {
    const currentJob = getTrainingJob(localId);
    const currentTaskId = String(currentJob?.taskId || "").trim();
    if (!currentJob || !currentTaskId) {
      stopJobPolling(localId);
      return;
    }

    try {
      const response = await fetchTrainingStatusApi(currentTaskId);
      const status = String(response?.data?.status ?? "").toUpperCase();
      const backendStage = String(response?.data?.stage ?? "").trim();
      const backendProgressRaw = Number(response?.data?.progress);
      const backendProgress = Number.isFinite(backendProgressRaw)
        ? Math.max(0, Math.min(100, Math.round(backendProgressRaw)))
        : null;
      const isCancelRequested = Boolean(currentJob.cancelRequested);

      if (status === "SUCCESS") {
        const completedAfterCancel = isCancelRequested;
        patchTrainingJob(localId, {
          state: "success",
          stage: completedAfterCancel
            ? backendStage ||
              t("trainModelPage.stages.completedBeforeCancel")
            : backendStage || t("trainModelPage.stages.completed"),
          cancelRequested: false,
          progress: 100,
        });
        stopJobPolling(localId);
        fetchTrainedModels();
        return;
      }

      if (status === "PENDING" || status === "RECEIVED") {
        if (isCancelRequested) {
          cancelTrainingApi(currentTaskId, { force: true }).catch(() => {});
        }
        patchTrainingJob(localId, {
          state: isCancelRequested ? "canceling" : "pending",
          stage: isCancelRequested
            ? backendStage || t("trainModelPage.stages.cancelRequested")
            : backendStage || t("trainModelPage.stages.queued"),
          progress:
            backendProgress ?? (isCancelRequested ? currentJob.progress : 20),
        });
        return;
      }

      if (
        status === "STARTED" ||
        status === "RUNNING" ||
        status === "PROGRESS"
      ) {
        if (isCancelRequested) {
          cancelTrainingApi(currentTaskId, { force: true }).catch(() => {});
        }
        patchTrainingJob(localId, {
          state: isCancelRequested ? "canceling" : "running",
          stage: isCancelRequested
            ? backendStage || t("trainModelPage.stages.cancelRequested")
            : backendStage || t("trainModelPage.stages.running"),
          progress:
            backendProgress ?? (isCancelRequested ? currentJob.progress : 65),
        });
        return;
      }

      if (
        status === "REVOKE_REQUESTED" ||
        status === "CANCELING" ||
        status === "CANCELLING"
      ) {
        patchTrainingJob(localId, {
          state: "canceling",
          stage: backendStage || t("trainModelPage.stages.cancelRequested"),
          cancelRequested: true,
          progress: backendProgress ?? currentJob.progress,
        });
        return;
      }

      if (status === "REVOKED") {
        patchTrainingJob(localId, {
          state: "canceled",
          stage: backendStage || t("trainModelPage.stages.canceled"),
          cancelRequested: false,
          progress: backendProgress ?? currentJob.progress ?? 0,
        });
        stopJobPolling(localId);
        return;
      }

      if (status === "FAILURE") {
        const errorDetails = String(response?.data?.error ?? "").trim();
        const lowerError = errorDetails.toLowerCase();
        const looksCanceled =
          lowerError.includes("revoke") ||
          lowerError.includes("terminate") ||
          lowerError.includes("cancel");

        patchTrainingJob(localId, {
          state: looksCanceled ? "canceled" : "failure",
          stage: looksCanceled
            ? backendStage || t("trainModelPage.stages.canceled")
            : errorDetails
              ? t("trainModelPage.stages.failedWithError", {
                  error: errorDetails,
                })
              : backendStage || t("trainModelPage.stages.failedLogs"),
          cancelRequested: false,
          progress: backendProgress ?? 100,
          error: errorDetails || "",
        });
        stopJobPolling(localId);
        return;
      }

      if (status === "ERROR") {
        patchTrainingJob(localId, {
          state: "error",
          stage: backendStage || t("trainModelPage.stages.failedLogs"),
          cancelRequested: false,
          progress: backendProgress ?? 100,
        });
        stopJobPolling(localId);
        return;
      }

      patchTrainingJob(localId, {
        state: isCancelRequested ? "canceling" : "running",
        stage: isCancelRequested
          ? backendStage || t("trainModelPage.stages.cancelRequested")
          : backendStage ||
            t("trainModelPage.stages.currentStatus", {
              status: status || "UNKNOWN",
            }),
        progress: backendProgress ?? currentJob.progress,
      });
    } catch (error) {
      console.error("Error fetching training status:", error);
      patchTrainingJob(localId, {
        state: "error",
        stage: t("trainModelPage.stages.progressFetchFailed"),
        progress: currentJob.progress ?? 100,
        error: getApiErrorMessage(error, ""),
      });
      stopJobPolling(localId);
    }
  };

  pollStatus();
  const poller = setInterval(pollStatus, pollingInterval);
  trainingJobPollers.set(localId, poller);
}

// cancelTrainingJob: Async function handling page workflow.
async function cancelTrainingJob(localId, options = {}) {
  // Destructured helpers/state imported from a composable or utility.
  const { skipConfirm = false, force = true } = options;
  const target = getTrainingJob(localId);
  if (!target) {
    return;
  }

  const taskId = String(target.taskId || "").trim();
  if (!taskId || (target.state === "canceling" && !force)) {
    return;
  }

  if (!skipConfirm) {
    const confirmed = await confirmDialog(
      force
        ? t("trainModelPage.dialogs.cancelNow")
        : t("trainModelPage.dialogs.cancelConfirm"),
      {
        title: t("trainModelPage.dialogs.cancelTitle"),
        variant: "warning",
        confirmText: t("trainModelPage.dialogs.cancelTask"),
        cancelText: t("trainModelPage.dialogs.keepRunning"),
      },
    );
    if (!confirmed) {
      return;
    }
  }

  patchTrainingJob(localId, {
    state: "canceling",
    stage: t("trainModelPage.stages.sendingCancel"),
    cancelRequested: true,
    progress: target.progress,
  });

  try {
    const response = await cancelTrainingApi(taskId, { force });
    const status = String(response?.data?.status ?? "").toUpperCase();
    const message = String(response?.data?.message ?? "").trim();
    const stageText = message || t("trainModelPage.stages.cancelRequested");

    if (
      status === "REVOKED" ||
      status === "CANCELED" ||
      status === "CANCELLED"
    ) {
      patchTrainingJob(localId, {
        state: "canceled",
        stage: t("trainModelPage.stages.canceled"),
        cancelRequested: false,
        progress: target.progress ?? 0,
      });
      stopJobPolling(localId);
      return;
    }

    if (status === "SUCCESS") {
      patchTrainingJob(localId, {
        state: "success",
        stage: t("trainModelPage.stages.completedBeforeCancel"),
        cancelRequested: false,
        progress: 100,
      });
      stopJobPolling(localId);
      fetchTrainedModels();
      return;
    }

    if (status === "FAILURE" || status === "ERROR") {
      patchTrainingJob(localId, {
        state: "failure",
        stage: stageText || t("trainModelPage.stages.failedCancel"),
        cancelRequested: false,
        progress: target.progress ?? 100,
      });
      stopJobPolling(localId);
      return;
    }

    patchTrainingJob(localId, {
      state: "canceling",
      stage: stageText,
      cancelRequested: true,
      progress: target.progress,
    });
    startPollingTrainingJob(localId);
  } catch (error) {
    console.error("Failed to cancel training task:", error);
    await alertDialog(
      getApiErrorMessage(
        error,
        t("trainModelPage.dialogs.cancelFailed"),
      ),
      {
        title: t("trainModelPage.dialogs.cancelTitle"),
        variant: "error",
      },
    );
    patchTrainingJob(localId, {
      state: String(target.state || "running").toLowerCase(),
      stage:
        String(target.state || "").toLowerCase() === "pending"
          ? t("trainModelPage.stages.queued")
          : t("trainModelPage.stages.stillRunning"),
      cancelRequested: false,
      progress: target.progress,
      error: getApiErrorMessage(error, ""),
    });
  }
}

onUnmounted(() => {
  stopAllJobPolling();
  if (trainingElapsedTickerId.value) {
    clearInterval(trainingElapsedTickerId.value);
    trainingElapsedTickerId.value = null;
  }
});

// deleteModel: Async function handling page workflow.
async function deleteModel(model) {
  const modelId = resolveModelId(model);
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
  if (!confirmed) {
    return;
  }

  if (deletingModelId.value === modelId) {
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
    await alertDialog(t("trainModelPage.dialogs.deleteModelSuccess", { model: modelName }), {
      title: t("trainModelPage.dialogs.deleteModelTitle"),
      variant: "success",
    });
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

// cacheModelDetailSnapshot: Function handling page workflow.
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

// goToModelDetail: Function handling page workflow.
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

// goToChatWithModel: Function handling page workflow.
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
<style src="../styles/Training.css"></style>
