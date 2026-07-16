<!-- File: src/views/Dataform.vue | Purpose: Intent editor page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          container-class="app-page-header app-page-header--title-centered dataform-page-header"
          left-class="app-page-header-left dataform-top-actions-left dataform-page-header-left"
          right-class="app-page-header-right dataform-top-actions-right dataform-page-header-right"
          title-class="app-page-title app-page-title--centered dataform-page-title"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="
            isEditMode
              ? t('dataFormPage.editTitle')
              : t('dataFormPage.addTitle')
          "
          :show-info="false"
          :info-aria-label="t('page.information')"
          :info-title="t('dataFormPage.infoTitle')"
          :info-lines="translateList('dataFormPage.infoLines')"
          :show-back-button="true"
          @back="cancelEdit"
        >
          <template #left>
            <button
              v-if="showPatternJumpButton"
              type="button"
              class="dataform-search-jump-btn"
              :aria-label="t('dataFormPage.jumpToPatternSearch')"
              @click="jumpToPatternSearch"
            >
              <AppIcon name="search" />
            </button>
          </template>

          <template #right>
            <button
              class="dataform-header-action-button dataform-header-action-button--secondary"
              @click="cancelEdit"
              type="button"
            >
              {{ t("common.cancel") }}
            </button>
            <button
              type="submit"
              form="intent-form"
              class="dataform-header-action-button dataform-header-action-button--primary"
              :disabled="isSaving"
            >
              {{ t("common.save") }}
            </button>
          </template>
        </AppPageHeader>
        <div ref="contentWrapperRef" class="content-wrapper">
          <div class="data-form-page">
            <form
              id="intent-form"
              @submit.prevent="isEditMode ? updateTag() : saveTag()"
            >
              <div class="form-container">
                <section class="form-section section-container dataform-intent-info-section">
                  <div class="section-header section-header--static">
                    <h3 class="title">{{ t("dataFormPage.intentInfo") }}</h3>
                  </div>
                  <div class="form-group">
                    <div class="section-content">
                      <label for="tag-name-input" class="label">
                        <h4>
                          {{ t("dataFormPage.tagName") }}
                          <RequiredMark />
                        </h4>
                      </label>
                      <input
                        id="tag-name-input"
                        class="form-input"
                        type="text"
                        :placeholder="t('dataFormPage.tagNamePlaceholder')"
                        v-model="currentTag.name"
                        required
                      />
                      <label for="tag-name-input" class="label">
                        <h4>{{ t("dataFormPage.contextSet") }}</h4>
                      </label>
                      <input
                        id="tag-name-input"
                        class="form-input"
                        type="text"
                        :placeholder="t('dataFormPage.contextSetPlaceholder')"
                        v-model="currentTag.context_set"
                      />
                      <label for="tag-name-input" class="label">
                        <h4>{{ t("dataFormPage.contextFilter") }}</h4>
                      </label>
                      <input
                        id="tag-name-input"
                        class="form-input"
                        type="text"
                        :placeholder="t('dataFormPage.contextFilterPlaceholder')"
                        v-model="currentTag.context_filter"
                      />
                    </div>
                  </div>
                </section>

                <section class="dataform-tabbed-section">
                  <div class="dataform-tabs-toolbar">
                    <div class="page-segmented-tabs-wrap dataform-segmented-tabs-wrap">
                      <AppSegmentedTabs
                        v-model="activeFormTab"
                        :aria-label="t('dataFormPage.infoTitle')"
                        :options="dataformSectionTabs"
                        root-class="dataform-section-tabs"
                      />
                    </div>

                    <div class="dataform-tabs-controls-group">
                      <div
                        v-if="activeFormTab === 'questions'"
                        ref="questionPresetMenuRef"
                        class="question-preset-sort-menu"
                        @click.stop
                      >
                        <button
                          type="button"
                          class="question-preset-sort-btn"
                          :class="{ open: isQuestionPresetMenuOpen }"
                          :aria-label="
                            t('dataFormPage.sortPatternsByPreset', {
                              label: selectedQuestionPresetLabel,
                            })
                          "
                          @click.stop="toggleQuestionPresetMenu"
                        >
                          <AppIcon name="sort-filter" />
                        </button>

                        <div
                          v-if="isQuestionPresetMenuOpen"
                          class="question-preset-sort-options"
                        >
                          <button
                            type="button"
                            class="question-preset-sort-option"
                            :class="{ active: !selectedQuestionPresetId }"
                            @click.stop="selectQuestionPreset('')"
                          >
                            <span>{{ t("dataFormPage.defaultOrder") }}</span>
                            <AppIcon
                              name="check"
                              :class="{ visible: !selectedQuestionPresetId }"
                            />
                          </button>
                          <button
                            v-for="preset in keyPresets"
                            :key="`question-sort-${preset.id}`"
                            type="button"
                            class="question-preset-sort-option"
                            :class="{
                              active: preset.id === selectedQuestionPresetId,
                            }"
                            @click.stop="selectQuestionPreset(preset.id)"
                          >
                            <span>{{ preset.label }}</span>
                            <AppIcon
                              name="check"
                              :class="{
                                visible:
                                  preset.id === selectedQuestionPresetId,
                              }"
                            />
                          </button>
                        </div>
                      </div>

                      <div
                        v-if="activeFormTab === 'answers'"
                        class="dataform-response-mode-wrap"
                      >
                        <span class="dataform-response-mode-title">
                          {{ t("dataFormPage.responseType") }}
                        </span>
                        <button
                          type="button"
                          class="dataform-response-mode-switch"
                          :class="{ 'is-dynamic': isDynamic }"
                          :aria-label="t('dataFormPage.responseType')"
                          :aria-pressed="String(isDynamic)"
                          @click="isDynamic = !isDynamic"
                        >
                          <span
                            class="dataform-response-mode-option"
                            :class="{ 'is-active': !isDynamic }"
                          >
                            {{ t("dataFormPage.static") }}
                          </span>
                          <span
                            class="dataform-response-mode-option"
                            :class="{ 'is-active': isDynamic }"
                          >
                            {{ t("dataFormPage.dynamic") }}
                          </span>
                          <span
                            aria-hidden="true"
                            class="dataform-response-mode-thumb"
                          />
                        </button>
                      </div>

                      <div
                        ref="patternSearchBoxRef"
                        class="pattern-search-wrapper dataform-pattern-search-toolbar"
                      >
                        <div class="dataform-pattern-search-row">
                          <div class="dataform-pattern-search-controls">
                            <div
                              ref="dataformSearchModeMenuRef"
                              class="dataform-search-mode-menu"
                              :class="{ 'menu-open': isDataformSearchModeMenuOpen }"
                              @click.stop
                            >
                              <button
                                type="button"
                                class="dataform-search-mode-trigger"
                                @click.stop="toggleDataformSearchModeMenu"
                              >
                                <span>{{ selectedDataformSearchMode.label }}</span>
                                <AppIcon name="chevron-down" />
                              </button>

                              <div
                                v-if="isDataformSearchModeMenuOpen"
                                class="dataform-search-mode-options"
                              >
                                <button
                                  v-for="option in dataformSearchModeOptions"
                                  :key="`dataform-search-mode-${option.value}`"
                                  type="button"
                                  class="dataform-search-mode-option"
                                  :class="{
                                    active: option.value === dataformSearchMode,
                                  }"
                                  @click.stop="
                                    selectDataformSearchMode(option.value)
                                  "
                                >
                                  <span>{{ option.label }}</span>
                                  <AppIcon
                                    name="check"
                                    :class="{
                                      visible: option.value === dataformSearchMode,
                                    }"
                                  />
                                </button>
                              </div>
                            </div>

                            <HeaderSearchField
                              v-model="patternSearchQuery"
                              borderless
                              :aria-label="dataformSearchAriaLabel"
                              :placeholder="dataformSearchPlaceholder"
                              :show-leading-icon="false"
                              :show-trailing-search-button="true"
                              :trailing-button-aria-label="dataformSearchAriaLabel"
                              @search-click="handlePatternSearchEnter"
                              @enter="handlePatternSearchEnter"
                              @focus="openPatternSearchSuggestions"
                              @blur="handlePatternSearchBlur"
                              @escape="closePatternSearchSuggestions"
                              @arrow-down="movePatternSuggestion(1)"
                              @arrow-up="movePatternSuggestion(-1)"
                            />
                          </div>
                        </div>

                        <div
                          v-if="showPatternSearchPopup"
                          class="dataform-pattern-search-popup"
                        >
                          <button
                            v-for="(item, index) in patternSearchSuggestions"
                            :key="`pattern-search-suggestion-${item.index}-${index}`"
                            type="button"
                            class="dataform-pattern-search-popup-item"
                            :class="{
                              active:
                                index === activePatternSearchSuggestionIndex,
                            }"
                            @mousedown.prevent="
                              selectPatternSearchSuggestion(item)
                            "
                          >
                            <span class="dataform-pattern-search-popup-primary">{{
                              item.primary
                            }}</span>
                            <span
                              class="dataform-pattern-search-popup-secondary"
                              >{{ item.secondary }}</span
                            >
                          </button>
                          <div
                            v-if="
                              patternSearchSuggestions.length === 0 &&
                              patternSearchQuery.trim()
                            "
                            class="dataform-pattern-search-popup-state"
                          >
                            {{ t("common.noMatchesFound") }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Questions -->
                  <div
                    v-show="activeFormTab === 'questions'"
                    class="form-section section-container dataform-tab-panel"
                  >
                    <div class="section-content">
                      <div id="questions-list">
                        <div v-for="item in allQuestions" :key="item.index">
                          <div :ref="(el) => setQuestionItemRef(item.index, el)">
                            <h4>
                              {{
                                t("dataFormPage.question", {
                                  number: item.index + 1,
                                })
                              }}
                            </h4>
                            <div class="question-item">
                              <textarea
                                class="form-input"
                                v-model="currentTag.questions[item.index]"
                                :placeholder="
                                  t('dataFormPage.questionPlaceholder')
                                "
                                required
                                @keydown.enter.prevent="handleQuestionEnter(item.index)"
                              ></textarea>
                              <button
                                type="button"
                                class="delete-item-btn"
                                @click="removeQuestion(item.index)"
                              >
                                <span class="app-close-glyph" aria-hidden="true"></span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        class="add-more-btn"
                        @click="addQuestion"
                        type="button"
                      >
                        {{ t("dataFormPage.addQuestion") }}
                      </button>
                    </div>
                  </div>

                  <!-- Response Type -->
                  <div
                    v-show="activeFormTab === 'answers'"
                    class="form-section section-container dataform-tab-panel"
                  >
                    <div class="section-content">
                      <!-- Normal Answers -->
                      <div v-if="!isDynamic">
                        <div id="answers-list">
                          <div
                            v-for="(answer, index) in currentTag.answers"
                            :key="index"
                            :ref="(el) => setStaticAnswerItemRef(index, el)"
                          >
                            <h4>
                              {{
                                t("dataFormPage.answer", {
                                  number: index + 1,
                                })
                              }}
                            </h4>
                            <div class="answer-item">
                              <div class="textBox">
                                <TiptapEditor
                                  v-model="currentTag.answers[index]"
                                  :placeholder="
                                    t('dataFormPage.answerPlaceholder')
                                  "
                                  @enter-pressed="handleStaticAnswerEnter(index)"
                                />
                              </div>
                              <button
                                type="button"
                                class="delete-item-btn"
                                @click="removeAnswer(index)"
                              >
                                <span class="app-close-glyph" aria-hidden="true"></span>
                              </button>
                            </div>
                          </div>
                        </div>
                        <button
                          class="add-more-btn"
                          @click="addAnswer"
                          type="button"
                        >
                          {{ t("dataFormPage.addAnswer") }}
                        </button>
                      </div>

                      <!-- Dynamic Answers -->
                      <div v-else>
                        <div class="response-groups-container">
                          <div
                            v-for="(group, gIndex) in currentTag.answerGroups"
                            :key="gIndex"
                            class="response-group-card section-container"
                            :class="{
                              collapsed: collapsedGroups.includes(gIndex),
                            }"
                          >
                            <div
                              class="response-group-header section-header"
                              @click="toggleGroup(gIndex)"
                            >
                              <h3>
                                {{
                                  t("dataFormPage.group", {
                                    number: gIndex + 1,
                                  })
                                }}
                              </h3>
                              <div class="header-actions">
                                <button
                                  type="button"
                                  class="delete-item-btn delete-group-btn"
                                  @click.stop="removeGroup(gIndex)"
                                >
                                  <span class="app-close-glyph" aria-hidden="true"></span>
                                </button>
                                <span class="section-toggle-icon">
                                  <AppIcon name="chevronDown" />
                                </span>
                              </div>
                            </div>
                            <div class="response-group-body section-content">
                              <!-- Keys -->
                              <div class="keys-section">
                                <h3>{{ t("dataFormPage.keys") }}</h3>
                                <div class="key-presets-toolbar">
                                  <span class="key-presets-label">
                                    {{ t("dataFormPage.quickPresets") }}
                                  </span>
                                  <div class="preset-toggle-switch-container">
                                    <label class="preset-tickbox-label">
                                      <input
                                        type="checkbox"
                                        v-model="allowMultiPresetAdd"
                                        class="preset-tickbox-input"
                                      />
                                      <span>{{ t("dataFormPage.multiple") }}</span>
                                    </label>
                                    <div
                                      class="question-preset-help-wrap key-presets-help-wrap"
                                      @click.stop
                                    >
                                      <button
                                        type="button"
                                        class="question-preset-help-btn"
                                        :aria-label="
                                          t('dataFormPage.quickPresetsHelp')
                                        "
                                        @click.stop="toggleKeyPresetHelp(gIndex)"
                                      >
                                        <AppIcon name="info" />
                                      </button>
                                      <div
                                        v-if="isKeyPresetHelpVisible(gIndex)"
                                        class="search-help-popover search-help-popover--dataform key-presets-help-popover key-presets-help-popover--right"
                                      >
                                        <p class="search-help-title">
                                          {{ t("dataFormPage.quickPresetsTitle") }}
                                        </p>
                                        <ul>
                                          <li
                                            v-for="line in translateList('dataFormPage.quickPresetsLines')"
                                            :key="line"
                                          >
                                            {{ line }}
                                          </li>
                                        </ul>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div class="key-presets">
                                  <button
                                    v-for="preset in keyPresets"
                                    :key="preset.id"
                                    type="button"
                                    class="key-preset-chip"
                                    :class="{
                                      active: isPresetSelected(gIndex, preset.id),
                                    }"
                                    @click="toggleKeyPreset(gIndex, preset.id)"
                                  >
                                    {{ preset.label }}
                                  </button>
                                </div>
                                <div class="keys-list">
                                <div
                                  v-for="(k, kIndex) in group.key"
                                  :key="kIndex"
                                  class="key-item"
                                  :ref="(el) => setGroupKeyItemRef(gIndex, kIndex, el)"
                                >
                                  <input
                                    class="form-input"
                                    v-model="
                                        currentTag.answerGroups[gIndex].key[
                                          kIndex
                                        ]
                                      "
                                      :placeholder="
                                        t('dataFormPage.keyPlaceholder')
                                      "
                                      @keydown.enter.prevent="handleKeyEnter(gIndex, kIndex)"
                                    />
                                    <button
                                      class="delete-item-btn"
                                      @click="removeKey(gIndex, kIndex)"
                                    >
                                      <span class="app-close-glyph" aria-hidden="true"></span>
                                    </button>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  class="add-more-btn"
                                  @click="addKey(gIndex)"
                                >
                                  {{ t("dataFormPage.addKey") }}
                                </button>
                              </div>
                              <!-- Answers -->
                              <div class="answers-section">
                                <h3>{{ t("dataFormPage.responses") }}</h3>
                                <div class="answers-list">
                                  <div
                                    v-for="(ans, aIndex) in group.values"
                                    :key="aIndex"
                                    class="answer-item"
                                    :ref="(el) => setGroupAnswerItemRef(gIndex, aIndex, el)"
                                  >
                                    <div class="textBox">
                                      <TiptapEditor
                                        v-model="
                                          currentTag.answerGroups[gIndex].values[
                                            aIndex
                                          ]
                                        "
                                        :placeholder="
                                          t('dataFormPage.answerPlaceholder')
                                        "
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      class="delete-item-btn"
                                      @click="removeGroupAnswer(gIndex, aIndex)"
                                    >
                                      <span class="app-close-glyph" aria-hidden="true"></span>
                                    </button>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  class="add-more-btn"
                                  @click="addGroupAnswer(gIndex)"
                                >
                                  {{ t("dataFormPage.addAnswer") }}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                        <button
                          class="add-more-btn mt-3"
                          @click="addGroup"
                          type="button"
                        >
                          {{ t("dataFormPage.addResponseGroup") }}
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>
<script setup>
/**
 * Purpose: Intent editor page for one dataset tag (patterns + static/dynamic responses + contexts).
 * Used by: Route `/dataform/...` for create/update intent.
 * Created for: Centralize intent authoring workflow with validation and quick presets.
 */
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import TiptapEditor from "../components/ui/TiptapEditor.vue";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import RequiredMark from "../components/ui/RequiredMark.vue";
import {
  createDatasetIntentsApi,
  fetchDatasetIntentByTagApi,
  updateDatasetIntentByTagApi,
  fetchOrganizationsApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { parsePositiveInt } from "../composables/numberParsing";
import {
  readSessionStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import { DATAFORM_ACTIVE_TAB_STORAGE_KEY } from "../composables/storageKeys";
import { useAppDialog } from "../composables/useAppDialog";
import { useConfiguredAuthStore } from "../auth/runtime/store";

// router: Router instance used for navigation actions.
const router = useRouter(); // for go to other page
// route: Current route object (params/query/path info).
const route = useRoute(); // for accessing route parameters
const authStore = useConfiguredAuthStore();
const { t, tm, rt } = useI18n();
const translateList = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((item) => rt(item)) : [];
};
const activeFormTab = ref(
  String(readSessionStorageJson(DATAFORM_ACTIVE_TAB_STORAGE_KEY, "questions") || "")
    .trim() === "answers"
    ? "answers"
    : "questions",
);
const dataformSectionTabs = computed(() => [
  { value: "questions", label: t("dataFormPage.patterns") },
  { value: "answers", label: t("dataFormPage.responses") },
]);
// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog } = useAppDialog();

// Standardized alert wrapper for intent-level actions.
const showIntentNotice = (message, variant = "info") =>
  alertDialog(message, {
    title: t("dataFormPage.dialogs.intentTitle"),
    variant,
  });

// Route-derived mode and saved snapshot for change detection.
const tagName = route.params.tag ?? "";
// isEditMode: Local value/helper used by this page.
const isEditMode = !!tagName;
// originalData: Reactive state bound to template behavior.
const originalData = ref({});
// isSaving: Reactive state bound to template behavior.
const isSaving = ref(false);

// Core intent payload bound to the form.
const currentTag = ref({
  name: "",
  responseType: "normal",
  questions: [""], //patterns
  answers: [""], //responses
  answerGroups: [], //for dynamic responses
  context_set: "",
  context_filter: "",
});
// dbName: Local value/helper used by this page.
const dbName = String(
  route.params.dbName ?? window.location.pathname.split("/")[2] ?? "",
);
const currentDatasetId = computed(() => parsePositiveInt(route.query.datasetId));

const buildDatasetApiConfig = () => {
  const datasetId = currentDatasetId.value;
  return datasetId
    ? {
        params: {
          dataset_id: datasetId,
        },
      }
    : {};
};

// Pattern search + suggestion state.
const patternSearchQuery = ref("");
// contentWrapperRef: Reactive state bound to template behavior.
const contentWrapperRef = ref(null);
// patternSearchBoxRef: Reactive state bound to template behavior.
const patternSearchBoxRef = ref(null);
// dataformSearchModeMenuRef: Reactive state bound to template behavior.
const dataformSearchModeMenuRef = ref(null);
// showPatternJumpButton: Reactive state bound to template behavior.
const showPatternJumpButton = ref(false);
// showPatternSearchSuggestions: Reactive state bound to template behavior.
const showPatternSearchSuggestions = ref(false);
// patternSearchSuggestions: Reactive state bound to template behavior.
const patternSearchSuggestions = ref([]);
// activePatternSearchSuggestionIndex: Reactive state bound to template behavior.
const activePatternSearchSuggestionIndex = ref(-1);
// isPatternSearchFocused: Reactive state bound to template behavior.
const isPatternSearchFocused = ref(false);
// dataformSearchMode: Reactive state bound to template behavior.
const dataformSearchMode = ref("pattern");
// isDataformSearchModeMenuOpen: Reactive state bound to template behavior.
const isDataformSearchModeMenuOpen = ref(false);
// questionPresetMenuRef: Reactive state bound to template behavior.
const questionPresetMenuRef = ref(null);
// isQuestionPresetMenuOpen: Reactive state bound to template behavior.
const isQuestionPresetMenuOpen = ref(false);
// keyPresetHelpOpenGroupIndex: Reactive state bound to template behavior.
const keyPresetHelpOpenGroupIndex = ref(-1);
// selectedQuestionPresetId: Reactive state bound to template behavior.
const selectedQuestionPresetId = ref("");
// questionItemRefs: Reactive state bound to template behavior.
const questionItemRefs = ref({});
// staticAnswerItemRefs: Reactive state bound to template behavior.
const staticAnswerItemRefs = ref({});
// groupAnswerItemRefs: Reactive state bound to template behavior.
const groupAnswerItemRefs = ref({});
// groupKeyItemRefs: Reactive state bound to template behavior.
const groupKeyItemRefs = ref({});

// Normalization utilities used by search/preset ranking.
const normalizeSearchText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const dataformSearchModeOptions = computed(() => [
  {
    value: "pattern",
    label: t("dataFormPage.searchMode.pattern"),
    placeholder: t("dataFormPage.searchMode.patternPlaceholder"),
    ariaLabel: t("dataFormPage.searchMode.patternAria"),
  },
  {
    value: "answer",
    label: t("dataFormPage.searchMode.answer"),
    placeholder: t("dataFormPage.searchMode.answerPlaceholder"),
    ariaLabel: t("dataFormPage.searchMode.answerAria"),
  },
  {
    value: "key",
    label: t("dataFormPage.searchMode.key"),
    placeholder: t("dataFormPage.searchMode.keyPlaceholder"),
    ariaLabel: t("dataFormPage.searchMode.keyAria"),
  },
]);

const selectedDataformSearchMode = computed(
  () =>
    dataformSearchModeOptions.value.find(
      (option) => option.value === dataformSearchMode.value,
    ) || dataformSearchModeOptions.value[0],
);

const dataformSearchPlaceholder = computed(
  () => selectedDataformSearchMode.value.placeholder,
);

const dataformSearchAriaLabel = computed(
  () => selectedDataformSearchMode.value.ariaLabel,
);

// truncateText: Helper function used by this page.
const truncateText = (value, maxLength = 90) => {
  const text = String(value ?? "").trim();
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
};

// selectedQuestionPreset: Computed value derived from reactive state.
const selectedQuestionPreset = computed(
  () =>
    keyPresets.value.find(
      (preset) => preset.id === selectedQuestionPresetId.value,
    ) || null,
);

// selectedQuestionPresetLabel: Computed value derived from reactive state.
const selectedQuestionPresetLabel = computed(
  () => selectedQuestionPreset.value?.label || t("dataFormPage.defaultOrder"),
);

// isKeyPresetHelpVisible: Helper function used by this page.
const isKeyPresetHelpVisible = (groupIndex) =>
  keyPresetHelpOpenGroupIndex.value === groupIndex;

// toggleKeyPresetHelp: Helper function used by this page.
const toggleKeyPresetHelp = (groupIndex) => {
  keyPresetHelpOpenGroupIndex.value =
    keyPresetHelpOpenGroupIndex.value === groupIndex ? -1 : groupIndex;

  if (keyPresetHelpOpenGroupIndex.value >= 0) {
    isDataformSearchModeMenuOpen.value = false;
    isQuestionPresetMenuOpen.value = false;
    closePatternSearchSuggestions();
  }
};

// Rendered pattern list; optionally reordered by selected quick preset.
const allQuestions = computed(() => {
  const questions = currentTag.value.questions.map((q, index) => ({
    q,
    index,
  }));
  const selectedPreset = selectedQuestionPreset.value;
  if (
    !selectedPreset ||
    !Array.isArray(selectedPreset.values) ||
    selectedPreset.values.length === 0
  ) {
    return questions;
  }

  const presetTokens = selectedPreset.values
    .map((value) => normalizeSearchText(value))
    .filter(Boolean);
  if (presetTokens.length === 0) {
    return questions;
  }

  const scoredQuestions = questions.map((item) => {
    const normalizedQuestion = normalizeSearchText(item.q);
    const matchedTokenIndex = presetTokens.findIndex((token) =>
      normalizedQuestion.includes(token),
    );

    return {
      ...item,
      sortRank: matchedTokenIndex >= 0 ? 0 : 1,
      sortTokenPosition:
        matchedTokenIndex >= 0
          ? normalizedQuestion.indexOf(presetTokens[matchedTokenIndex])
          : 9999,
    };
  });

  scoredQuestions.sort((a, b) => {
    if (a.sortRank !== b.sortRank) {
      return a.sortRank - b.sortRank;
    }
    if (a.sortTokenPosition !== b.sortTokenPosition) {
      return a.sortTokenPosition - b.sortTokenPosition;
    }
    return a.index - b.index;
  });

  return scoredQuestions.map(({ q, index }) => ({ q, index }));
});

// showPatternSearchPopup: Computed value derived from reactive state.
const showPatternSearchPopup = computed(() => {
  if (!showPatternSearchSuggestions.value) {
    return false;
  }
  return Boolean(String(patternSearchQuery.value || "").trim());
});

const normalizeRichTextSearchText = (value) =>
  normalizeSearchText(
    String(value ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " "),
  );

const toPlainSearchText = (value) =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const buildGroupSearchLabel = (groupIndex, itemLabel) =>
  `${t("dataFormPage.group", { number: groupIndex + 1 })} / ${itemLabel}`;

const buildPatternSearchSuggestions = () => {
  const query = normalizeSearchText(patternSearchQuery.value);
  const suggestions = [];
  const appendSuggestion = (payload) => {
    const rawValue = String(payload.rawValue ?? "").trim();
    const searchableValue = String(payload.searchableValue ?? "").trim();
    if (!rawValue || !searchableValue) {
      return;
    }

    const matchIndex = query ? searchableValue.indexOf(query) : 0;
    if (query && matchIndex < 0) {
      return;
    }

    suggestions.push({
      ...payload,
      primary: truncateText(rawValue, 100),
      rank: matchIndex === 0 ? 0 : 1,
      position: matchIndex >= 0 ? matchIndex : 9999,
    });
  };

  if (dataformSearchMode.value === "pattern") {
    for (let index = 0; index < currentTag.value.questions.length; index += 1) {
      const pattern = String(currentTag.value.questions[index] ?? "").trim();
      appendSuggestion({
        targetType: "question",
        index,
        rawValue: pattern,
        searchableValue: normalizeSearchText(pattern),
        secondary: t("dataFormPage.question", { number: index + 1 }),
      });
    }
  } else if (dataformSearchMode.value === "answer") {
    if (isDynamic.value) {
      for (
        let groupIndex = 0;
        groupIndex < currentTag.value.answerGroups.length;
        groupIndex += 1
      ) {
        const values = Array.isArray(currentTag.value.answerGroups[groupIndex]?.values)
          ? currentTag.value.answerGroups[groupIndex].values
          : [];
        for (let answerIndex = 0; answerIndex < values.length; answerIndex += 1) {
          appendSuggestion({
            targetType: "group-answer",
            groupIndex,
            answerIndex,
            rawValue: toPlainSearchText(values[answerIndex]),
            searchableValue: normalizeRichTextSearchText(values[answerIndex]),
            secondary: buildGroupSearchLabel(
              groupIndex,
              t("dataFormPage.answer", { number: answerIndex + 1 }),
            ),
          });
        }
      }
    } else {
      for (let index = 0; index < currentTag.value.answers.length; index += 1) {
        appendSuggestion({
          targetType: "static-answer",
          index,
          rawValue: toPlainSearchText(currentTag.value.answers[index]),
          searchableValue: normalizeRichTextSearchText(currentTag.value.answers[index]),
          secondary: t("dataFormPage.answer", { number: index + 1 }),
        });
      }
    }
  } else if (dataformSearchMode.value === "key" && isDynamic.value) {
    for (
      let groupIndex = 0;
      groupIndex < currentTag.value.answerGroups.length;
      groupIndex += 1
    ) {
      const keys = Array.isArray(currentTag.value.answerGroups[groupIndex]?.key)
        ? currentTag.value.answerGroups[groupIndex].key
        : [];
      for (let keyIndex = 0; keyIndex < keys.length; keyIndex += 1) {
        const keyValue = String(keys[keyIndex] ?? "").trim();
        appendSuggestion({
          targetType: "group-key",
          groupIndex,
          keyIndex,
          rawValue: keyValue,
          searchableValue: normalizeSearchText(keyValue),
          secondary: buildGroupSearchLabel(
            groupIndex,
            t("dataFormPage.key", { number: keyIndex + 1 }),
          ),
        });
      }
    }
  }

  suggestions.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (a.position !== b.position) return a.position - b.position;
    if (Number(a.groupIndex ?? -1) !== Number(b.groupIndex ?? -1)) {
      return Number(a.groupIndex ?? -1) - Number(b.groupIndex ?? -1);
    }
    if (Number(a.answerIndex ?? -1) !== Number(b.answerIndex ?? -1)) {
      return Number(a.answerIndex ?? -1) - Number(b.answerIndex ?? -1);
    }
    if (Number(a.keyIndex ?? -1) !== Number(b.keyIndex ?? -1)) {
      return Number(a.keyIndex ?? -1) - Number(b.keyIndex ?? -1);
    }
    return Number(a.index ?? -1) - Number(b.index ?? -1);
  });

  return suggestions.slice(0, 80);
};

// refreshPatternSearchSuggestions: Helper function used by this page.
const refreshPatternSearchSuggestions = () => {
  patternSearchSuggestions.value = buildPatternSearchSuggestions();
  activePatternSearchSuggestionIndex.value =
    patternSearchSuggestions.value.length > 0 ? 0 : -1;
};

// closePatternSearchSuggestions: Helper function used by this page.
const closePatternSearchSuggestions = () => {
  showPatternSearchSuggestions.value = false;
  activePatternSearchSuggestionIndex.value = -1;
};

// openPatternSearchSuggestions: Helper function used by this page.
const openPatternSearchSuggestions = () => {
  isPatternSearchFocused.value = true;
  isDataformSearchModeMenuOpen.value = false;
  isQuestionPresetMenuOpen.value = false;
  keyPresetHelpOpenGroupIndex.value = -1;
  if (!String(patternSearchQuery.value || "").trim()) {
    closePatternSearchSuggestions();
    return;
  }
  showPatternSearchSuggestions.value = true;
  refreshPatternSearchSuggestions();
};

// handlePatternSearchBlur: Helper function used by this page.
const handlePatternSearchBlur = () => {
  isPatternSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = patternSearchBoxRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    closePatternSearchSuggestions();
  }, 110);
};

// movePatternSuggestion: Helper function used by this page.
const movePatternSuggestion = (direction) => {
  if (!showPatternSearchSuggestions.value) {
    showPatternSearchSuggestions.value = true;
  }
  const total = patternSearchSuggestions.value.length;
  if (total === 0) {
    return;
  }

  const currentIndex = activePatternSearchSuggestionIndex.value;
  if (direction > 0) {
    activePatternSearchSuggestionIndex.value =
      currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    return;
  }

  activePatternSearchSuggestionIndex.value =
    currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
};

const makeGroupedItemRefKey = (groupIndex, itemIndex) =>
  `${groupIndex}:${itemIndex}`;

// setQuestionItemRef: Helper function used by this page.
const setQuestionItemRef = (index, element) => {
  if (element) {
    questionItemRefs.value[index] = element;
    return;
  }
  delete questionItemRefs.value[index];
};

const setStaticAnswerItemRef = (index, element) => {
  if (element) {
    staticAnswerItemRefs.value[index] = element;
    return;
  }
  delete staticAnswerItemRefs.value[index];
};

const setGroupAnswerItemRef = (groupIndex, answerIndex, element) => {
  const refKey = makeGroupedItemRefKey(groupIndex, answerIndex);
  if (element) {
    groupAnswerItemRefs.value[refKey] = element;
    return;
  }
  delete groupAnswerItemRefs.value[refKey];
};

const setGroupKeyItemRef = (groupIndex, keyIndex, element) => {
  const refKey = makeGroupedItemRefKey(groupIndex, keyIndex);
  if (element) {
    groupKeyItemRefs.value[refKey] = element;
    return;
  }
  delete groupKeyItemRefs.value[refKey];
};

// updatePatternJumpButtonVisibility: Helper function used by this page.
const updatePatternJumpButtonVisibility = () => {
  const scrollContainer = contentWrapperRef.value;
  const searchBox = patternSearchBoxRef.value;
  if (activeFormTab.value !== "questions") {
    showPatternJumpButton.value = false;
    return;
  }
  if (!scrollContainer || !searchBox) {
    showPatternJumpButton.value = false;
    return;
  }

  if (collapsedSections.value?.questions) {
    showPatternJumpButton.value = false;
    return;
  }

  const rootRect = scrollContainer.getBoundingClientRect();
  const searchRect = searchBox.getBoundingClientRect();
  const isSearchVisible =
    searchRect.bottom > rootRect.top + 8 &&
    searchRect.top < rootRect.bottom - 8;
  const hasScrolledPastSearch =
    scrollContainer.scrollTop > searchBox.offsetTop + searchBox.offsetHeight;

  showPatternJumpButton.value = hasScrolledPastSearch && !isSearchVisible;
};

// jumpToPatternSearch: Async helper function used by this page.
const jumpToPatternSearch = async () => {
  activeFormTab.value = "questions";
  dataformSearchMode.value = "pattern";
  collapsedSections.value.questions = false;
  await nextTick();

  const searchBox = patternSearchBoxRef.value;
  if (!searchBox || typeof searchBox.scrollIntoView !== "function") {
    return;
  }

  searchBox.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => {
    const input = searchBox.querySelector("input");
    if (input instanceof HTMLInputElement) {
      input.focus({ preventScroll: true });
      const valueLength = String(input.value ?? "").length;
      input.setSelectionRange(valueLength, valueLength);
    }
    updatePatternJumpButtonVisibility();
  }, 240);
};

const focusSearchFieldWithin = (target) => {
  if (!(target instanceof Element)) {
    return;
  }

  const textControl = target.querySelector("textarea, input");
  if (
    textControl instanceof HTMLTextAreaElement ||
    textControl instanceof HTMLInputElement
  ) {
    textControl.focus({ preventScroll: true });
    const valueLength = String(textControl.value ?? "").length;
    textControl.setSelectionRange(valueLength, valueLength);
    return;
  }

  const richTextControl = target.querySelector(
    "[contenteditable='true'], .tiptap",
  );
  if (richTextControl instanceof HTMLElement) {
    richTextControl.focus({ preventScroll: true });
  }
};

// focusQuestionAtIndex: Async helper function used by this page.
const focusQuestionAtIndex = async (
  targetIndex,
  { clearSearch = false } = {},
) => {
  if (!Number.isInteger(targetIndex) || targetIndex < 0) {
    return;
  }

  if (clearSearch) {
    patternSearchQuery.value = "";
  }

  activeFormTab.value = "questions";
  collapsedSections.value.questions = false;

  await nextTick();
  window.setTimeout(() => {
    const target = questionItemRefs.value[targetIndex];
    if (!target || typeof target.scrollIntoView !== "function") {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      focusSearchFieldWithin(target);
    }, 240);
  }, 50);
};

const expandDynamicGroup = (groupIndex) => {
  const currentIndex = collapsedGroups.value.indexOf(groupIndex);
  if (currentIndex >= 0) {
    collapsedGroups.value.splice(currentIndex, 1);
  }
};

const focusStaticAnswerAtIndex = async (
  targetIndex,
  { clearSearch = false } = {},
) => {
  if (!Number.isInteger(targetIndex) || targetIndex < 0) {
    return;
  }

  if (clearSearch) {
    patternSearchQuery.value = "";
  }

  activeFormTab.value = "answers";

  await nextTick();
  window.setTimeout(() => {
    const target = staticAnswerItemRefs.value[targetIndex];
    if (!target || typeof target.scrollIntoView !== "function") {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      focusSearchFieldWithin(target);
    }, 240);
  }, 50);
};

const focusGroupAnswerAtIndex = async (
  groupIndex,
  answerIndex,
  { clearSearch = false } = {},
) => {
  if (
    !Number.isInteger(groupIndex) ||
    groupIndex < 0 ||
    !Number.isInteger(answerIndex) ||
    answerIndex < 0
  ) {
    return;
  }

  if (clearSearch) {
    patternSearchQuery.value = "";
  }

  activeFormTab.value = "answers";
  expandDynamicGroup(groupIndex);

  await nextTick();
  window.setTimeout(() => {
    const target =
      groupAnswerItemRefs.value[makeGroupedItemRefKey(groupIndex, answerIndex)];
    if (!target || typeof target.scrollIntoView !== "function") {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      focusSearchFieldWithin(target);
    }, 240);
  }, 50);
};

const focusGroupKeyAtIndex = async (
  groupIndex,
  keyIndex,
  { clearSearch = false } = {},
) => {
  if (
    !Number.isInteger(groupIndex) ||
    groupIndex < 0 ||
    !Number.isInteger(keyIndex) ||
    keyIndex < 0
  ) {
    return;
  }

  if (clearSearch) {
    patternSearchQuery.value = "";
  }

  activeFormTab.value = "answers";
  expandDynamicGroup(groupIndex);

  await nextTick();
  window.setTimeout(() => {
    const target = groupKeyItemRefs.value[makeGroupedItemRefKey(groupIndex, keyIndex)];
    if (!target || typeof target.scrollIntoView !== "function") {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => {
      focusSearchFieldWithin(target);
    }, 240);
  }, 50);
};

// selectPatternSearchSuggestion: Helper function used by this page.
const selectPatternSearchSuggestion = (item) => {
  if (!item) {
    return;
  }
  patternSearchQuery.value = String(item.rawValue ?? "").trim();
  closePatternSearchSuggestions();

  if (item.targetType === "question") {
    void focusQuestionAtIndex(item.index);
    return;
  }

  if (item.targetType === "static-answer") {
    void focusStaticAnswerAtIndex(item.index);
    return;
  }

  if (item.targetType === "group-answer") {
    void focusGroupAnswerAtIndex(item.groupIndex, item.answerIndex);
    return;
  }

  if (item.targetType === "group-key") {
    void focusGroupKeyAtIndex(item.groupIndex, item.keyIndex);
  }
};

const toggleDataformSearchModeMenu = () => {
  isDataformSearchModeMenuOpen.value = !isDataformSearchModeMenuOpen.value;
  if (isDataformSearchModeMenuOpen.value) {
    isQuestionPresetMenuOpen.value = false;
    keyPresetHelpOpenGroupIndex.value = -1;
    closePatternSearchSuggestions();
  }
};

const selectDataformSearchMode = (mode) => {
  const normalizedMode = String(mode || "").trim().toLowerCase();
  if (
    !dataformSearchModeOptions.value.some(
      (option) => option.value === normalizedMode,
    )
  ) {
    return;
  }

  dataformSearchMode.value = normalizedMode;
  isDataformSearchModeMenuOpen.value = false;

  if (isPatternSearchFocused.value) {
    if (!String(patternSearchQuery.value || "").trim()) {
      closePatternSearchSuggestions();
      return;
    }
    showPatternSearchSuggestions.value = true;
    refreshPatternSearchSuggestions();
  }
};

// toggleQuestionPresetMenu: Helper function used by this page.
const toggleQuestionPresetMenu = () => {
  isQuestionPresetMenuOpen.value = !isQuestionPresetMenuOpen.value;
  if (isQuestionPresetMenuOpen.value) {
    isDataformSearchModeMenuOpen.value = false;
    keyPresetHelpOpenGroupIndex.value = -1;
    closePatternSearchSuggestions();
  }
};

// selectQuestionPreset: Helper function used by this page.
const selectQuestionPreset = (presetId) => {
  const normalizedPresetId = String(presetId || "").trim();
  if (
    normalizedPresetId &&
    !keyPresets.value.some((preset) => preset.id === normalizedPresetId)
  ) {
    return;
  }
  selectedQuestionPresetId.value = normalizedPresetId;
  isQuestionPresetMenuOpen.value = false;
};

// handlePatternSearchEnter: Helper function used by this page.
const handlePatternSearchEnter = () => {
  if (
    showPatternSearchSuggestions.value &&
    patternSearchSuggestions.value.length > 0
  ) {
    const selectedIndex =
      activePatternSearchSuggestionIndex.value >= 0
        ? activePatternSearchSuggestionIndex.value
        : 0;
    const selectedItem = patternSearchSuggestions.value[selectedIndex];
    if (selectedItem) {
      selectPatternSearchSuggestion(selectedItem);
      return;
    }
  }

  const query = normalizeSearchText(patternSearchQuery.value);
  if (!query) {
    closePatternSearchSuggestions();
    return;
  }

  const firstSuggestion = buildPatternSearchSuggestions()[0];
  if (firstSuggestion) {
    closePatternSearchSuggestions();
    selectPatternSearchSuggestion(firstSuggestion);
  }
};

// handleGlobalPointerDown: Helper function used by this page.
const handleGlobalPointerDown = (event) => {
  const target = event.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (
    isQuestionPresetMenuOpen.value &&
    !questionPresetMenuRef.value?.contains(target)
  ) {
    isQuestionPresetMenuOpen.value = false;
  }

  if (
    isDataformSearchModeMenuOpen.value &&
    !dataformSearchModeMenuRef.value?.contains(target)
  ) {
    isDataformSearchModeMenuOpen.value = false;
  }

  if (
    keyPresetHelpOpenGroupIndex.value >= 0 &&
    !target.closest(".key-presets-help-wrap")
  ) {
    keyPresetHelpOpenGroupIndex.value = -1;
  }

  if (
    showPatternSearchPopup.value &&
    !patternSearchBoxRef.value?.contains(target)
  ) {
    closePatternSearchSuggestions();
  }
};

// scrollToMatchedPatternFromRoute: Async helper function used by this page.
const scrollToMatchedPatternFromRoute = async () => {
  const jumpPattern = normalizeSearchText(route.query.jumpPattern ?? "");
  if (!jumpPattern || !Array.isArray(currentTag.value.questions)) {
    return;
  }

  const matchedIndex = currentTag.value.questions.findIndex((question) =>
    normalizeSearchText(question).includes(jumpPattern),
  );
  if (matchedIndex < 0) {
    return;
  }

  await focusQuestionAtIndex(matchedIndex, { clearSearch: true });
};

watch(
  () => patternSearchQuery.value,
  () => {
    if (!isPatternSearchFocused.value) {
      if (!String(patternSearchQuery.value || "").trim()) {
        closePatternSearchSuggestions();
      }
      return;
    }

    if (!String(patternSearchQuery.value || "").trim()) {
      closePatternSearchSuggestions();
      return;
    }

    showPatternSearchSuggestions.value = true;
    refreshPatternSearchSuggestions();
  },
);

watch(
  () => [
    currentTag.value.questions,
    currentTag.value.answers,
    currentTag.value.answerGroups,
    dataformSearchMode.value,
    currentTag.value.responseType,
  ],
  () => {
    if (showPatternSearchSuggestions.value) {
      refreshPatternSearchSuggestions();
    }
    void nextTick(() => updatePatternJumpButtonVisibility());
  },
  { deep: true },
);

// buildDataListReturnQuery: Helper function used by this page.
const buildDataListReturnQuery = () => {
  const query = {};
  const datasetId = currentDatasetId.value;
  if (datasetId) {
    query.datasetId = String(datasetId);
  }

  const page = parsePositiveInt(route.query.page);
  if (page && page > 1) {
    query.page = String(page);
  }

  const search = String(route.query.search ?? "").trim();
  if (search) {
    query.search = search;
  }

  return query;
};

// navigateBackToDataList: Helper function used by this page.
const navigateBackToDataList = () => {
  router.push({
    name: "dataList",
    params: { name: dbName },
    query: buildDataListReturnQuery(),
  });
};
// allowMultiPresetAdd: Reactive state bound to template behavior.
const allowMultiPresetAdd = ref(false);
// groupPresetSelections: Reactive state bound to template behavior.
const groupPresetSelections = ref({});
// organizations: Reactive list of all organizations.
const organizations = ref([]);
// presetAddedKeys: Reactive state keeping track of keys added by each preset per group index.
const presetAddedKeys = ref({});

// normalizePresetValue: Helper function used by this page.
const normalizePresetValue = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

// normalizePresetId: Helper function used by this page.
const normalizePresetId = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

// keyPresets: Reactive list of the current user's organization preset keys.
const keyPresets = computed(() => {
  return organizations.value
    .filter((org) => {
      const vals = org.preset_values || org.presetValues;
      return org.id > 0 && Array.isArray(vals) && vals.length > 0;
    })
    .map((org) => {
      const shortcut = String(org.shortcut || org.name || `Org ${org.id}`).trim();
      const vals = org.preset_values || org.presetValues || [];
      return {
        id: normalizePresetId(shortcut),
        label: shortcut,
        values: vals,
      };
    });
});

// getSelectedPresetIds: Function handling page workflow.
function getSelectedPresetIds(groupIndex) {
  return groupPresetSelections.value[groupIndex] || [];
}

// setSelectedPresetIds: Function handling page workflow.
function setSelectedPresetIds(groupIndex, ids) {
  groupPresetSelections.value = {
    ...groupPresetSelections.value,
    [groupIndex]: ids,
  };
}

// clearPresetSelection: Function handling page workflow.
function clearPresetSelection(groupIndex) {
  const next = { ...groupPresetSelections.value };
  delete next[groupIndex];
  groupPresetSelections.value = next;
}

// applyPresetDiff: Adds or removes preset values surgically, avoiding duplicates and preserving manual entries.
function applyPresetDiff(groupIndex, presetId, isSelecting) {
  const group = currentTag.value.answerGroups[groupIndex];
  if (!group) return;

  if (!presetAddedKeys.value[groupIndex]) {
    presetAddedKeys.value[groupIndex] = {};
  }

  const preset = keyPresets.value.find((item) => item.id === presetId);
  if (!preset) return;

  if (!Array.isArray(group.key)) {
    group.key = [];
  }

  if (isSelecting) {
    const valuesToAdd = preset.values || [];
    const addedThisTime = [];

    for (const rawVal of valuesToAdd) {
      const val = String(rawVal ?? "").trim();
      if (!val) continue;

      const normalizedVal = normalizePresetValue(val);
      const exists = group.key.some(
        (existingVal) => normalizePresetValue(existingVal) === normalizedVal
      );

      if (!exists) {
        if (group.key.length === 1 && group.key[0] === "") {
          group.key[0] = val;
        } else {
          group.key.push(val);
        }
        addedThisTime.push(val);
      }
    }

    presetAddedKeys.value[groupIndex][presetId] = addedThisTime;
  } else {
    const addedValues = presetAddedKeys.value[groupIndex][presetId] || [];
    const normalizedAddedValues = addedValues.map(normalizePresetValue);

    group.key = group.key.filter((existingVal) => {
      const norm = normalizePresetValue(existingVal);
      return !normalizedAddedValues.includes(norm);
    });

    delete presetAddedKeys.value[groupIndex][presetId];

    if (group.key.length === 0) {
      group.key = [""];
    }
  }
}

// toggleKeyPreset: Function handling page workflow.
function toggleKeyPreset(groupIndex, presetId) {
  const selected = [...getSelectedPresetIds(groupIndex)];
  const isCurrentlySelected = selected.includes(presetId);

  if (allowMultiPresetAdd.value) {
    if (isCurrentlySelected) {
      const idx = selected.indexOf(presetId);
      selected.splice(idx, 1);
      applyPresetDiff(groupIndex, presetId, false);
    } else {
      selected.push(presetId);
      applyPresetDiff(groupIndex, presetId, true);
    }
  } else {
    if (isCurrentlySelected) {
      selected.splice(0, selected.length);
      applyPresetDiff(groupIndex, presetId, false);
    } else {
      for (const prevPresetId of selected) {
        applyPresetDiff(groupIndex, prevPresetId, false);
      }
      selected.splice(0, selected.length, presetId);
      applyPresetDiff(groupIndex, presetId, true);
    }
  }

  if (selected.length) {
    setSelectedPresetIds(groupIndex, selected);
  } else {
    clearPresetSelection(groupIndex);
  }
}

// isPresetSelected: Function handling page workflow.
function isPresetSelected(groupIndex, presetId) {
  return getSelectedPresetIds(groupIndex).includes(presetId);
}

// shiftPresetSelectionsAfterGroupRemoval: Function handling page workflow.
function shiftPresetSelectionsAfterGroupRemoval(removedGroupIndex) {
  const next = {};
  const nextAdded = {};
  for (const [rawIndex, selected] of Object.entries(
    groupPresetSelections.value,
  )) {
    const index = Number(rawIndex);
    if (Number.isNaN(index)) continue;
    if (index < removedGroupIndex) next[index] = selected;
    if (index > removedGroupIndex) next[index - 1] = selected;
  }
  for (const [rawIndex, added] of Object.entries(
    presetAddedKeys.value,
  )) {
    const index = Number(rawIndex);
    if (Number.isNaN(index)) continue;
    if (index < removedGroupIndex) nextAdded[index] = added;
    if (index > removedGroupIndex) nextAdded[index - 1] = added;
  }
  groupPresetSelections.value = next;
  presetAddedKeys.value = nextAdded;
}

// focusInputAt: Focus a specific input field after DOM updates.
async function focusInputAt(type, index, extraIndex) {
  await nextTick();
  if (type === "question") {
    const el = questionItemRefs.value[index];
    const textarea = el?.querySelector("textarea");
    textarea?.focus();
  } else if (type === "staticAnswer") {
    const el = staticAnswerItemRefs.value[index];
    const editorEl = el?.querySelector(".ProseMirror");
    editorEl?.focus();
  } else if (type === "key") {
    const key = makeGroupedItemRefKey(index, extraIndex);
    const el = groupKeyItemRefs.value[key];
    const input = el?.querySelector("input");
    input?.focus();
  }
}

// handleQuestionEnter: Auto create and move focus on Enter key press in question input.
function handleQuestionEnter(index) {
  const currentVal = currentTag.value.questions[index] || "";
  if (!currentVal.trim()) return;

  const blankIndex = currentTag.value.questions.findIndex((q) => !q.trim());
  if (blankIndex >= 0) {
    focusInputAt("question", blankIndex);
  } else {
    addQuestion();
    focusInputAt("question", currentTag.value.questions.length - 1);
  }
}

// handleKeyEnter: Auto create and move focus on Enter key press in key input.
function handleKeyEnter(groupIndex, keyIndex) {
  const group = currentTag.value.answerGroups[groupIndex];
  if (!group) return;
  const currentVal = group.key[keyIndex] || "";
  if (!currentVal.trim()) return;

  const blankIndex = group.key.findIndex((k) => !k.trim());
  if (blankIndex >= 0) {
    focusInputAt("key", groupIndex, blankIndex);
  } else {
    addKey(groupIndex);
    focusInputAt("key", groupIndex, group.key.length - 1);
  }
}

// handleStaticAnswerEnter: Auto create and move focus on Enter key press in static answer editor.
function handleStaticAnswerEnter(index) {
  const currentVal = currentTag.value.answers[index] || "";
  const isBlank = !currentVal.replace(/<[^>]*>/g, "").trim();
  if (isBlank) return;

  const blankIndex = currentTag.value.answers.findIndex((a) => !a.replace(/<[^>]*>/g, "").trim());
  if (blankIndex >= 0) {
    focusInputAt("staticAnswer", blankIndex);
  } else {
    addAnswer();
    focusInputAt("staticAnswer", currentTag.value.answers.length - 1);
  }
}

// 10-second empty inputs cleanup timers and watchers
const questionTimers = ref({});
const answerTimers = ref({});
const keyTimers = ref({});

watch(
  () => [...currentTag.value.questions],
  (newQuestions) => {
    for (const timer of Object.values(questionTimers.value)) {
      clearTimeout(timer);
    }
    questionTimers.value = {};

    if (newQuestions.length <= 1) return;

    newQuestions.forEach((q, index) => {
      if (!String(q || "").trim()) {
        questionTimers.value[index] = setTimeout(() => {
          const currentVal = currentTag.value.questions[index];
          if (
            currentVal !== undefined &&
            !String(currentVal || "").trim() &&
            currentTag.value.questions.length > 1
          ) {
            removeQuestion(index);
          }
        }, 10000);
      }
    });
  },
  { deep: true, immediate: true }
);

watch(
  () => [...currentTag.value.answers],
  (newAnswers) => {
    for (const timer of Object.values(answerTimers.value)) {
      clearTimeout(timer);
    }
    answerTimers.value = {};

    if (newAnswers.length <= 1) return;

    newAnswers.forEach((ans, index) => {
      const textVal = String(ans || "").replace(/<[^>]*>/g, "").trim();
      if (!textVal) {
        answerTimers.value[index] = setTimeout(() => {
          const currentVal = currentTag.value.answers[index];
          const currentTextVal = String(currentVal || "").replace(/<[^>]*>/g, "").trim();
          if (
            currentVal !== undefined &&
            !currentTextVal &&
            currentTag.value.answers.length > 1
          ) {
            removeAnswer(index);
          }
        }, 10000);
      }
    });
  },
  { deep: true, immediate: true }
);

watch(
  () => currentTag.value.answerGroups.map((g) => [...g.key]),
  (newGroupsKeys) => {
    for (const timer of Object.values(keyTimers.value)) {
      clearTimeout(timer);
    }
    keyTimers.value = {};

    newGroupsKeys.forEach((keys, groupIndex) => {
      if (keys.length <= 1) return;

      keys.forEach((k, keyIndex) => {
        if (!String(k || "").trim()) {
          const timerKey = `${groupIndex}:${keyIndex}`;
          keyTimers.value[timerKey] = setTimeout(() => {
            const group = currentTag.value.answerGroups[groupIndex];
            if (!group) return;
            const currentVal = group.key[keyIndex];
            if (
              currentVal !== undefined &&
              !String(currentVal || "").trim() &&
              group.key.length > 1
            ) {
              removeKey(groupIndex, keyIndex);
            }
          }, 10000);
        }
      });
    });
  },
  { deep: true, immediate: true }
);

watch(
  keyPresets,
  (nextPresets) => {
    const validPresetIds = new Set(nextPresets.map((preset) => preset.id));

    if (
      selectedQuestionPresetId.value &&
      !validPresetIds.has(selectedQuestionPresetId.value)
    ) {
      selectedQuestionPresetId.value = "";
    }

    const nextSelections = {};
    for (const [rawIndex, selectedPresetIds] of Object.entries(
      groupPresetSelections.value,
    )) {
      const index = Number(rawIndex);
      if (Number.isNaN(index)) continue;

      const selected = Array.isArray(selectedPresetIds)
        ? selectedPresetIds.filter((presetId) => validPresetIds.has(presetId))
        : [];

      if (selected.length > 0) {
        nextSelections[index] = selected;
      }
    }

    groupPresetSelections.value = nextSelections;
  },
  { immediate: true },
);

onMounted(async () => {
  window.addEventListener("pointerdown", handleGlobalPointerDown);
  window.addEventListener("resize", updatePatternJumpButtonVisibility);

  try {
    const response = await fetchOrganizationsApi();
    organizations.value = response.data?.data || [];
  } catch (error) {
    console.error("Failed to load organizations:", error);
  }

  //read data when in edit mode
  if (isEditMode) {
    try {
      const tag = await fetchDatasetIntentByTagApi(
        dbName,
        tagName,
        buildDatasetApiConfig(),
      );
      const rawResponses = tag.data?.responses;
      const directResponses = Array.isArray(rawResponses) ? rawResponses : [];
      const dynamicResponses = Array.isArray(rawResponses?.dynamic)
        ? rawResponses.dynamic
        : [];
      const staticResponses = Array.isArray(rawResponses?.static)
        ? rawResponses.static
        : [];

      const responseList =
        dynamicResponses.length > 0
          ? dynamicResponses
          : staticResponses.length > 0
            ? staticResponses
            : directResponses;
      const isObject =
        dynamicResponses.length > 0 ||
        (responseList.length > 0 && typeof responseList[0] === "object");
      const contextSet = String(
        tag.data?.context_set ?? tag.data?.content_set ?? "",
      ).trim();
      const contextFilter = String(
        tag.data?.context_filter ?? tag.data?.content_filter ?? "",
      ).trim();

      originalData.value = JSON.parse(
        JSON.stringify({
          name: tag.data.tag,
          questions: Array.isArray(tag.data?.patterns) ? tag.data.patterns : [],
          responseType: isObject ? "dynamic" : "normal",
          answerGroups: isObject ? responseList : [],
          answers: isObject ? [""] : responseList,
          context_set: contextSet,
          context_filter: contextFilter,
        }),
      );

      currentTag.value = {
        name: tag.data.tag,
        questions: Array.isArray(tag.data?.patterns) ? tag.data.patterns : [],
        responseType: isObject ? "dynamic" : "normal",
        answerGroups: isObject ? responseList : [],
        answers: isObject ? [""] : responseList,
        context_set: contextSet,
        context_filter: contextFilter,
      };

      await scrollToMatchedPatternFromRoute();
    } catch (error) {
      await showIntentNotice(
        getApiErrorMessage(error, t("dataFormPage.dialogs.loadFailed")),
        "error",
      );
      navigateBackToDataList();
    }
  }

  await nextTick();
  contentWrapperRef.value?.addEventListener(
    "scroll",
    updatePatternJumpButtonVisibility,
    { passive: true },
  );
  updatePatternJumpButtonVisibility();
});

onUnmounted(() => {
  window.removeEventListener("pointerdown", handleGlobalPointerDown);
  window.removeEventListener("resize", updatePatternJumpButtonVisibility);
  contentWrapperRef.value?.removeEventListener(
    "scroll",
    updatePatternJumpButtonVisibility,
  );

  for (const timer of Object.values(questionTimers.value)) clearTimeout(timer);
  for (const timer of Object.values(answerTimers.value)) clearTimeout(timer);
  for (const timer of Object.values(keyTimers.value)) clearTimeout(timer);
});
// Cancel
function cancelEdit() {
  navigateBackToDataList();
}

// isDynamic: Computed value derived from reactive state.
const isDynamic = computed({
  //returns true if responseType is "dynamic"
  get: () => currentTag.value.responseType === "dynamic",
  //sets responseType to "dynamic" if true, otherwise "normal"
  set: (val) => {
    currentTag.value.responseType = val ? "dynamic" : "normal";
    // Ensure at least one answer group exists when switching to dynamic
    if (val && currentTag.value.answerGroups.length === 0) {
      addGroup();
    }
    // Ensure at least one answer exists when switching to normal
    if (!val && currentTag.value.answers.length === 0) {
      currentTag.value.answers = [""];
    }
  },
});

// validation
const cleanText = (text) => {
  if (typeof text !== "string") return "";
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, "")
    .trim();
};

// validateTag: Function handling page workflow.
function validateTag() {
  if (isDynamic.value) {
    if (
      !Array.isArray(currentTag.value.answerGroups) ||
      currentTag.value.answerGroups.length === 0
    ) {
      void showIntentNotice(
        t("dataFormPage.dialogs.dynamicGroupRequired"),
        "warning",
      );
      return false;
    }

    for (const group of currentTag.value.answerGroups) {
      // Check keys: we check the trimmed version, but DON'T save it back to group.key
      const hasKey = (group.key || []).some((k) => k.trim() !== "");

      // Check values: we check the cleaned version, but DON'T save it back to group.values
      const hasAnswer = (group.values || []).some((a) => cleanText(a) !== "");

      if (!hasKey || !hasAnswer) {
        void showIntentNotice(
          t("dataFormPage.dialogs.dynamicGroupInvalid"),
          "warning",
        );
        return false;
      }
    }
  } else {
    // Check static answers: again, using .some() to verify existence without mutating
    const hasStaticAnswer = (currentTag.value.answers || []).some(
      (a) => cleanText(a) !== "",
    );

    if (!hasStaticAnswer) {
      void showIntentNotice(
        t("dataFormPage.dialogs.answerRequired"),
        "warning",
      );
      return false;
    }
  }

  return true;
}

// Update tag
async function updateTag() {
  if (isSaving.value) return; // Prevent multiple submissions
  isSaving.value = true;

  try {
    if (!validateTag()) {
      return;
    }

    const isChanged =
      JSON.stringify(originalData.value) !== JSON.stringify(currentTag.value);
    if (!isChanged) {
      await showIntentNotice(t("dataFormPage.dialogs.noChanges"), "info");
      return;
    }

    await updateDatasetIntentByTagApi(
      dbName,
      tagName,
      {
        tag: currentTag.value.name,
        patterns: currentTag.value.questions,
        responses: isDynamic.value
          ? currentTag.value.answerGroups
          : currentTag.value.answers,
        context_set: currentTag.value.context_set || "",
        context_filter: currentTag.value.context_filter || "",
      },
      buildDatasetApiConfig(),
    );

    await showIntentNotice(t("dataFormPage.dialogs.updated"), "success");
    navigateBackToDataList();
  } catch (error) {
    console.error("Failed to update intent:", error);
    await showIntentNotice(
      getApiErrorMessage(
        error,
        t("dataFormPage.dialogs.updateFailed"),
      ),
      "error",
    );
  } finally {
    isSaving.value = false;
  }
}
// Save and edit
async function saveTag() {
  if (isSaving.value) return; // Prevent multiple submissions
  isSaving.value = true;
  if (!validateTag()) {
    isSaving.value = false;
    return;
  }

  try {
    await createDatasetIntentsApi(
      dbName,
      [
        {
          tag: currentTag.value.name,
          patterns: currentTag.value.questions,
          responses: isDynamic.value
            ? currentTag.value.answerGroups
            : currentTag.value.answers,
          context_set: currentTag.value.context_set || "",
          context_filter: currentTag.value.context_filter || "",
        },
      ],
      buildDatasetApiConfig(),
    );

    await showIntentNotice(t("dataFormPage.dialogs.created"), "success");
    navigateBackToDataList();
  } catch (error) {
    await showIntentNotice(
      getApiErrorMessage(
        error,
        t("dataFormPage.dialogs.createFailed"),
      ),
      "error",
    );
  } finally {
    isSaving.value = false;
  }
}

// Collapsible sections
const collapsedSections = ref({ questions: false });
// collapsedGroups: Reactive state bound to template behavior.
const collapsedGroups = ref([]);

watch(
  () => collapsedSections.value.questions,
  async () => {
    await nextTick();
    updatePatternJumpButtonVisibility();
  },
);

watch(activeFormTab, async () => {
  writeSessionStorageJson(DATAFORM_ACTIVE_TAB_STORAGE_KEY, activeFormTab.value);
  dataformSearchMode.value =
    activeFormTab.value === "questions" ? "pattern" : "answer";
  isDataformSearchModeMenuOpen.value = false;
  if (activeFormTab.value !== "questions") {
    isQuestionPresetMenuOpen.value = false;
  }
  await nextTick();
  if (showPatternSearchSuggestions.value) {
    refreshPatternSearchSuggestions();
  }
  updatePatternJumpButtonVisibility();
});

// toggleGroup: Function handling page workflow.
function toggleGroup(groupId) {
  const idx = collapsedGroups.value.indexOf(groupId);
  if (idx === -1) collapsedGroups.value.push(groupId);
  else collapsedGroups.value.splice(idx, 1);
}

// Questions
function addQuestion() {
  currentTag.value.questions.push("");
}
// removeQuestion: Function handling page workflow.
function removeQuestion(index) {
  currentTag.value.questions.splice(index, 1);
  if (currentTag.value.questions.length === 0) addQuestion();
}

// Normal answers
function addAnswer() {
  currentTag.value.answers.push("");
}
// removeAnswer: Function handling page workflow.
function removeAnswer(index) {
  currentTag.value.answers.splice(index, 1);
  if (currentTag.value.answers.length === 0) addAnswer();
}

// Dynamic groups
function addGroup() {
  currentTag.value.answerGroups.push({
    key: [""],
    values: [""],
  });
}
// removeGroup: Function handling page workflow.
function removeGroup(index) {
  currentTag.value.answerGroups.splice(index, 1);
  shiftPresetSelectionsAfterGroupRemoval(index);
  if (currentTag.value.answerGroups.length === 0) addGroup();
}
// addKey: Function handling page workflow.
function addKey(groupIndex) {
  clearPresetSelection(groupIndex);
  currentTag.value.answerGroups[groupIndex].key.push("");
}
// removeKey: Function handling page workflow.
function removeKey(groupIndex, keyIndex) {
  clearPresetSelection(groupIndex);
  currentTag.value.answerGroups[groupIndex].key.splice(keyIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].key.length === 0)
    addKey(groupIndex);
}
// addGroupAnswer: Function handling page workflow.
function addGroupAnswer(groupIndex) {
  currentTag.value.answerGroups[groupIndex].values.push("");
}
// removeGroupAnswer: Function handling page workflow.
function removeGroupAnswer(groupIndex, answerIndex) {
  currentTag.value.answerGroups[groupIndex].values.splice(answerIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].values.length === 0)
    addGroupAnswer(groupIndex);
}
</script>
<style scoped src="../styles/Dataform.css"></style>
