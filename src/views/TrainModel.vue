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
            { 'filters-hidden': !isHeaderControlsVisible },
          ]"
          left-class="app-page-header-left"
          right-class="app-page-header-right header-action-slot"
          title-class="app-page-title app-page-title--flush page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="trainingPageTitle"
          :show-info="true"
          :info-aria-label="t('page.information')"
          :info-title="t('trainModelPage.infoTitle')"
          :info-lines="translateList('trainModelPage.infoLines')"
          :show-back-button="false"
        >
          <template #right>
            <div v-show="isHeaderControlsVisible" class="header-controls-group">
              <button
                type="button"
                class="header-controls-toggle"
                aria-expanded="true"
                :aria-label="t('trainModelPage.hideControls')"
                :title="t('trainModelPage.hideControls')"
                @click="toggleHeaderControlsVisibility"
              >
                <AppIcon name="chevron-right" />
              </button>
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
            <div
              v-show="!isHeaderControlsVisible"
              class="training-header-toggle-group"
            >
              <PageTitleInfo
                class="header-controls-hidden-info"
                :aria-label="t('trainModelPage.hiddenControlsTitle')"
                :title="t('trainModelPage.hiddenControlsTitle')"
                :lines="translateList('trainModelPage.hiddenControlsLines')"
              />
              <button
                type="button"
                class="header-controls-toggle"
                aria-expanded="false"
                :aria-label="t('trainModelPage.showControls')"
                :title="t('trainModelPage.showControls')"
                @click="toggleHeaderControlsVisibility"
              >
                <AppIcon name="chevron-left" />
              </button>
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
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import PageTitleInfo from "../components/ui/PageTitleInfo.vue";
import {
  deleteModelApi,
  fetchDatasetsApi,
  fetchTrainedModelsApi,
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
} from "../composables/storageKeys";
import {
  readLocalStorageJson,
  readSessionStorageJson,
  writeLocalStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";

const MAX_RECENTLY_USED_MODELS = 20;
const TRAINING_ROUTE_NAME = "training";
const TRAIN_MODEL_HEADER_CONTROLS_VISIBILITY_KEY =
  "trainModelHeaderControlsVisible";

const router = useRouter();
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
const trainedModelTypeFilter = ref("all");
const trainedModelDateSort = ref("newest");
const trainedModelDatasetFilter = ref("all");
const isTrainedModelFilterMenuOpen = ref(false);
const isDatasetFilterMenuOpen = ref(false);
const isHeaderControlsVisible = ref(true);
const trainedModelFilterDropdownRef = ref(null);
const datasetFilterDropdownRef = ref(null);
const recentlyUsedModelIds = ref([]);
const isTrainedModelsHidden = ref(false);
const isRecentlyUsedHidden = ref(false);

const trainingPageTitle = computed(() => t("trainModelPage.modelsTitle"));

const trainedModelFilterOptions = computed(() => [
  { value: "all", label: t("trainModelPage.allModels") },
  { value: MODEL_TYPE_SGD, label: "SGDClassifier" },
  { value: MODEL_TYPE_SVM, label: "SVM" },
  { value: MODEL_TYPE_MNB, label: "MNB" },
  { value: MODEL_TYPE_DNN, label: "MLP" },
  { value: MODEL_TYPE_BILSTM, label: "BiLSTM" },
]);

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
  return active ? active.label : t("trainModelPage.allDatasets");
});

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

  return [...filtered].sort((left, right) => {
    const leftTime = getModelUpdatedTimestamp(left);
    const rightTime = getModelUpdatedTimestamp(right);
    if (trainedModelDateSort.value === "oldest") {
      return leftTime - rightTime;
    }
    return rightTime - leftTime;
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

const persistHeaderControlsVisibility = () => {
  try {
    localStorage.setItem(
      TRAIN_MODEL_HEADER_CONTROLS_VISIBILITY_KEY,
      isHeaderControlsVisible.value ? "1" : "0",
    );
  } catch (error) {
    console.warn(
      "Unable to persist train-model header controls visibility:",
      error,
    );
  }
};

const toggleHeaderControlsVisibility = () => {
  isHeaderControlsVisible.value = !isHeaderControlsVisible.value;
  persistHeaderControlsVisibility();
  if (!isHeaderControlsVisible.value) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
};

const restoreHeaderControlsVisibility = () => {
  let restoredValue = false;
  try {
    const rawValue = localStorage.getItem(
      TRAIN_MODEL_HEADER_CONTROLS_VISIBILITY_KEY,
    );
    restoredValue = rawValue === "1";
  } catch (error) {
    console.warn(
      "Unable to restore train-model header controls visibility:",
      error,
    );
  }

  isHeaderControlsVisible.value = restoredValue;
  if (!isHeaderControlsVisible.value) {
    isTrainedModelFilterMenuOpen.value = false;
    isDatasetFilterMenuOpen.value = false;
  }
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
});

onMounted(() => {
  restoreHeaderControlsVisibility();
  restoreRecentlyUsedModelIds();
  fetchTrainedModels();
  fetchDatasets();
});

watch([trainedModels, datasets], () => {
  const selectedDatasetStillExists =
    trainedModelDatasetFilterOptions.value.some(
      (option) => option.value === trainedModelDatasetFilter.value,
    );
  if (!selectedDatasetStillExists) {
    trainedModelDatasetFilter.value = "all";
  }
});

function openTrainingModal() {
  router.push({ name: TRAINING_ROUTE_NAME });
}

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
