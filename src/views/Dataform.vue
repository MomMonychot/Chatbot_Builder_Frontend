<!-- File: src/views/Dataform.vue | Purpose: Intent editor page controller and UI template. -->
<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <div ref="contentWrapperRef" class="content-wrapper">
          <div class="data-form-page">
            <!-- Page Header -->
            <AppPageHeader
              container-class="app-page-header app-page-header--title-centered dataform-page-header"
              left-class="app-page-header-left dataform-top-actions-left dataform-page-header-left"
              right-class="app-page-header-right dataform-top-actions-right dataform-page-header-right"
              title-class="app-page-title app-page-title--centered dataform-page-title"
              line-collapse-storage-key="dataFormPageHeaderLineCollapsed"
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

            <!-- Form -->
            <form
              id="intent-form"
              @submit.prevent="isEditMode ? updateTag() : saveTag()"
            >
              <div class="form-container">
                <!-- Tag info -->
                <div
                  class="form-section section-container"
                  :class="{ collapsed: collapsedSections.tags }"
                >
                  <div class="form-group">
                    <div class="section-header" @click="toggleSection('tags')">
                      <h2 class="title">{{ t("dataFormPage.intentInfo") }}</h2>
                      <span class="section-toggle-icon">
                        <AppIcon name="chevronDown" />
                      </span>
                    </div>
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
                </div>

                <!-- Questions -->
                <div
                  class="form-section section-container"
                  :class="{ collapsed: collapsedSections.questions }"
                >
                  <div
                    class="section-header"
                    @click="toggleSection('questions')"
                  >
                    <h2 class="title">{{ t("dataFormPage.patterns") }}</h2>
                    <span class="section-toggle-icon">
                      <AppIcon name="chevronDown" />
                    </span>
                  </div>
                  <div class="section-content">
                    <div
                      ref="patternSearchBoxRef"
                      class="pattern-search-wrapper mb-4"
                    >
                      <div class="dataform-pattern-search-row">
                        <div class="dataform-pattern-search-controls">
                          <HeaderSearchField
                            v-model="patternSearchQuery"
                            :aria-label="t('dataFormPage.searchPatterns')"
                            :placeholder="t('dataFormPage.searchPatterns')"
                            :show-leading-icon="false"
                            :show-trailing-search-button="true"
                            :trailing-button-aria-label="
                              t('dataFormPage.searchPatterns')
                            "
                            @search-click="handlePatternSearchEnter"
                            @enter="handlePatternSearchEnter"
                            @focus="openPatternSearchSuggestions"
                            @blur="handlePatternSearchBlur"
                            @escape="closePatternSearchSuggestions"
                            @arrow-down="movePatternSuggestion(1)"
                            @arrow-up="movePatternSuggestion(-1)"
                          />
                        </div>
                        <div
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
                                name="mdi-check"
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
                                name="mdi-check"
                                :class="{
                                  visible:
                                    preset.id === selectedQuestionPresetId,
                                }"
                              />
                            </button>
                          </div>
                        </div>
                        <div
                          ref="patternToolsHelpRef"
                          class="question-preset-help-wrap"
                          @click.stop
                        >
                          <button
                            type="button"
                            class="question-preset-help-btn"
                            :aria-label="t('dataFormPage.patternToolsHelp')"
                            @click.stop="togglePatternToolsHelp"
                          >
                            <AppIcon name="info" />
                          </button>
                          <div
                            v-if="isPatternToolsHelpOpen"
                            class="search-help-popover search-help-popover--dataform"
                          >
                            <p class="search-help-title">
                              {{ t("dataFormPage.patternToolsTitle") }}
                            </p>
                            <ul>
                              <li
                                v-for="line in translateList('dataFormPage.patternToolsLines')"
                                :key="line"
                              >
                                {{ line }}
                              </li>
                            </ul>
                          </div>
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
                          {{ t("dataFormPage.noPatternMatches") }}
                        </div>
                      </div>
                    </div>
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
                            ></textarea>
                            <button
                              type="button"
                              class="delete-item-btn"
                              @click="removeQuestion(item.index)"
                            >
                              &times;
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <button
                      class="add-more-btn mt-4"
                      @click="addQuestion"
                      type="button"
                    >
                      {{ t("dataFormPage.addQuestion") }}
                    </button>
                  </div>
                </div>

                <!-- Response Type -->
                <div
                  class="form-section section-container"
                  :class="{ collapsed: collapsedSections.answers }"
                >
                  <div
                    class="section-header responses-section-header"
                    @click="toggleSection('answers')"
                  >
                    <h2 class="title responses-title">
                      {{ t("dataFormPage.responses") }}
                    </h2>
                    <span class="section-toggle-icon">
                      <AppIcon name="chevronDown" />
                    </span>
                  </div>
                  <div class="section-content">
                    <div class="form-group border-b pb-6 response-box">
                      <h4 class="response-type-title">
                        {{ t("dataFormPage.responseType") }}
                      </h4>
                      <div class="toggle-switch-container">
                        <span>{{ t("dataFormPage.static") }}</span>
                        <label class="toggle-switch">
                          <input type="checkbox" v-model="isDynamic" />
                          <span class="slider"></span>
                        </label>
                        <span>{{ t("dataFormPage.dynamic") }}</span>
                      </div>
                    </div>

                    <!-- Normal Answers -->
                    <div v-if="!isDynamic" class="mt-4">
                      <div id="answers-list">
                        <div
                          v-for="(answer, index) in currentTag.answers"
                          :key="index"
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
                              />
                            </div>
                            <button
                              type="button"
                              class="delete-item-btn"
                              @click="removeAnswer(index)"
                            >
                              &times;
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
                    <div v-else class="mt-4">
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
                                &times;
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
                                  <span
                                    class="preset-toggle-label"
                                    :class="{ active: !allowMultiPresetAdd }"
                                  >
                                    {{ t("dataFormPage.single") }}
                                  </span>
                                  <label class="toggle-switch">
                                    <input
                                      type="checkbox"
                                      v-model="allowMultiPresetAdd"
                                    />
                                    <span class="slider"></span>
                                  </label>
                                  <span
                                    class="preset-toggle-label"
                                    :class="{ active: allowMultiPresetAdd }"
                                  >
                                    {{ t("dataFormPage.multiple") }}
                                  </span>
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
                                >
                                  <input
                                    class="form-input"
                                    v-model="
                                      currentTag.answerGroups[gIndex].key[
                                        kIndex
                                      ]
                                    "
                                    @input="clearPresetSelection(gIndex)"
                                    :placeholder="
                                      t('dataFormPage.keyPlaceholder')
                                    "
                                  />
                                  <button
                                    class="delete-item-btn"
                                    @click="removeKey(gIndex, kIndex)"
                                  >
                                    &times;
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
                                    &times;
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
                        class="add-more-btn mt-4"
                        @click="addGroup"
                        type="button"
                      >
                        {{ t("dataFormPage.addResponseGroup") }}
                      </button>
                    </div>
                  </div>
                </div>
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
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import RequiredMark from "../components/ui/RequiredMark.vue";
import {
  createDatasetIntentsApi,
  fetchDatasetIntentByTagApi,
  fetchQuickPresetKeysApi,
  updateDatasetIntentByTagApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { parsePositiveInt } from "../composables/numberParsing";
import { useAppDialog } from "../composables/useAppDialog";

// router: Router instance used for navigation actions.
const router = useRouter(); // for go to other page
// route: Current route object (params/query/path info).
const route = useRoute(); // for accessing route parameters
const { t, tm, rt } = useI18n();
const translateList = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((item) => rt(item)) : [];
};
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

// Pattern search + suggestion state.
const patternSearchQuery = ref("");
// contentWrapperRef: Reactive state bound to template behavior.
const contentWrapperRef = ref(null);
// patternSearchBoxRef: Reactive state bound to template behavior.
const patternSearchBoxRef = ref(null);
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
// questionPresetMenuRef: Reactive state bound to template behavior.
const questionPresetMenuRef = ref(null);
// patternToolsHelpRef: Reactive state bound to template behavior.
const patternToolsHelpRef = ref(null);
// isQuestionPresetMenuOpen: Reactive state bound to template behavior.
const isQuestionPresetMenuOpen = ref(false);
// isPatternToolsHelpOpen: Reactive state bound to template behavior.
const isPatternToolsHelpOpen = ref(false);
// keyPresetHelpOpenGroupIndex: Reactive state bound to template behavior.
const keyPresetHelpOpenGroupIndex = ref(-1);
// selectedQuestionPresetId: Reactive state bound to template behavior.
const selectedQuestionPresetId = ref("");
// questionItemRefs: Reactive state bound to template behavior.
const questionItemRefs = ref({});

// Normalization utilities used by search/preset ranking.
const normalizeSearchText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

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

// togglePatternToolsHelp: Helper function used by this page.
const togglePatternToolsHelp = () => {
  isPatternToolsHelpOpen.value = !isPatternToolsHelpOpen.value;
  if (isPatternToolsHelpOpen.value) {
    isQuestionPresetMenuOpen.value = false;
    keyPresetHelpOpenGroupIndex.value = -1;
  }
};

// isKeyPresetHelpVisible: Helper function used by this page.
const isKeyPresetHelpVisible = (groupIndex) =>
  keyPresetHelpOpenGroupIndex.value === groupIndex;

// toggleKeyPresetHelp: Helper function used by this page.
const toggleKeyPresetHelp = (groupIndex) => {
  keyPresetHelpOpenGroupIndex.value =
    keyPresetHelpOpenGroupIndex.value === groupIndex ? -1 : groupIndex;

  if (keyPresetHelpOpenGroupIndex.value >= 0) {
    isQuestionPresetMenuOpen.value = false;
    isPatternToolsHelpOpen.value = false;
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
  if (patternSearchSuggestions.value.length > 0) {
    return true;
  }
  return Boolean(String(patternSearchQuery.value || "").trim());
});

// Builds ranked pattern suggestions from current question list.
const buildPatternSearchSuggestions = () => {
  const query = normalizeSearchText(patternSearchQuery.value);
  const suggestions = [];

  for (let index = 0; index < currentTag.value.questions.length; index += 1) {
    const pattern = String(currentTag.value.questions[index] ?? "").trim();
    if (!pattern) continue;

    const normalizedPattern = normalizeSearchText(pattern);
    const matchIndex = query ? normalizedPattern.indexOf(query) : 0;
    if (query && matchIndex < 0) {
      continue;
    }

    suggestions.push({
      index,
      pattern,
      primary: truncateText(pattern, 100),
      secondary: t("dataFormPage.question", { number: index + 1 }),
      rank: matchIndex === 0 ? 0 : 1,
      position: matchIndex >= 0 ? matchIndex : 9999,
    });
  }

  suggestions.sort((a, b) => {
    if (a.rank !== b.rank) return a.rank - b.rank;
    if (a.position !== b.position) return a.position - b.position;
    return a.index - b.index;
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
  isQuestionPresetMenuOpen.value = false;
  isPatternToolsHelpOpen.value = false;
  keyPresetHelpOpenGroupIndex.value = -1;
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

// setQuestionItemRef: Helper function used by this page.
const setQuestionItemRef = (index, element) => {
  if (element) {
    questionItemRefs.value[index] = element;
    return;
  }
  delete questionItemRefs.value[index];
};

// updatePatternJumpButtonVisibility: Helper function used by this page.
const updatePatternJumpButtonVisibility = () => {
  const scrollContainer = contentWrapperRef.value;
  const searchBox = patternSearchBoxRef.value;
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

  collapsedSections.value.questions = false;

  await nextTick();
  window.setTimeout(() => {
    const target = questionItemRefs.value[targetIndex];
    if (!target || typeof target.scrollIntoView !== "function") {
      return;
    }

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    const textarea = target.querySelector("textarea");
    if (!(textarea instanceof HTMLTextAreaElement)) {
      return;
    }

    window.setTimeout(() => {
      textarea.focus({ preventScroll: true });
      const valueLength = String(textarea.value ?? "").length;
      textarea.setSelectionRange(valueLength, valueLength);
    }, 240);
  }, 50);
};

// selectPatternSearchSuggestion: Helper function used by this page.
const selectPatternSearchSuggestion = (item) => {
  if (!item || !Number.isInteger(item.index)) {
    return;
  }
  patternSearchQuery.value = String(item.pattern ?? "").trim();
  closePatternSearchSuggestions();
  void focusQuestionAtIndex(item.index);
};

// toggleQuestionPresetMenu: Helper function used by this page.
const toggleQuestionPresetMenu = () => {
  isQuestionPresetMenuOpen.value = !isQuestionPresetMenuOpen.value;
  if (isQuestionPresetMenuOpen.value) {
    isPatternToolsHelpOpen.value = false;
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

  const matchedIndex = currentTag.value.questions.findIndex((question) =>
    normalizeSearchText(question).includes(query),
  );
  if (matchedIndex >= 0) {
    closePatternSearchSuggestions();
    void focusQuestionAtIndex(matchedIndex);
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
    isPatternToolsHelpOpen.value &&
    !patternToolsHelpRef.value?.contains(target)
  ) {
    isPatternToolsHelpOpen.value = false;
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
    if (isPatternSearchFocused.value) {
      showPatternSearchSuggestions.value = true;
      refreshPatternSearchSuggestions();
      return;
    }
    if (!String(patternSearchQuery.value || "").trim()) {
      closePatternSearchSuggestions();
    }
  },
);

watch(
  () => currentTag.value.questions,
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
// defaultKeyPresets: Constant options/config data for this page.
const defaultKeyPresets = [];
// keyPresets: Reactive state bound to template behavior.
const keyPresets = ref(defaultKeyPresets);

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

// normalizePresetListFromPayload: Helper function used by this page.
const normalizePresetListFromPayload = (payload) => {
  const rawSource = payload?.data ?? payload;
  const rawItems = Array.isArray(rawSource)
    ? rawSource
    : rawSource && typeof rawSource === "object"
      ? Object.entries(rawSource).map(([id, config]) => ({
          id,
          label: config?.shortcut ?? config?.label ?? id,
          values: config?.values,
        }))
      : [];

  const normalized = [];
  const idSet = new Set();

  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== "object") continue;

    const label = String(
      rawItem.label ?? rawItem.shortcut ?? rawItem.id ?? "",
    ).trim();
    const idCandidate = normalizePresetId(rawItem.id ?? label);
    if (!label || !idCandidate || idSet.has(idCandidate)) continue;

    const valuesRaw = Array.isArray(rawItem.values) ? rawItem.values : [];
    const values = [];
    const seenValues = new Set();

    for (const value of valuesRaw) {
      const text = String(value ?? "").trim();
      const normalizedValue = normalizePresetValue(text);
      if (!text || seenValues.has(normalizedValue)) continue;
      seenValues.add(normalizedValue);
      values.push(text);
    }

    if (values.length === 0) continue;

    normalized.push({
      id: idCandidate,
      label,
      values,
    });
    idSet.add(idCandidate);
  }

  return normalized;
};

// fetchKeyPresets: Async helper function used by this page.
const fetchKeyPresets = async () => {
  try {
    const response = await fetchQuickPresetKeysApi();

    const presetList = normalizePresetListFromPayload(response?.data);
    if (presetList.length > 0) {
      keyPresets.value = presetList;
      return;
    }
  } catch (error) {
    console.warn("Failed to fetch quick presets from backend.", error);
  }

  keyPresets.value = defaultKeyPresets;
};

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

// syncGroupKeysFromPresets: Function handling page workflow.
function syncGroupKeysFromPresets(groupIndex) {
  const group = currentTag.value.answerGroups[groupIndex];
  if (!group) return;

  const selectedPresetIds = getSelectedPresetIds(groupIndex);
  if (selectedPresetIds.length === 0) {
    group.key = [""];
    return;
  }

  const mergedKeys = [];
  const seen = new Set();
  for (const presetId of selectedPresetIds) {
    const preset = keyPresets.value.find((item) => item.id === presetId);
    if (!preset) continue;

    for (const rawValue of preset.values) {
      const value = String(rawValue ?? "").trim();
      const normalized = normalizePresetValue(value);
      if (!value || seen.has(normalized)) continue;
      mergedKeys.push(value);
      seen.add(normalized);
    }
  }

  group.key = mergedKeys.length ? mergedKeys : [""];
}

// toggleKeyPreset: Function handling page workflow.
function toggleKeyPreset(groupIndex, presetId) {
  const selected = [...getSelectedPresetIds(groupIndex)];

  if (allowMultiPresetAdd.value) {
    const index = selected.indexOf(presetId);
    if (index >= 0) selected.splice(index, 1);
    else selected.push(presetId);
  } else {
    const isSameSelection = selected.length === 1 && selected[0] === presetId;
    selected.splice(0, selected.length, ...(isSameSelection ? [] : [presetId]));
  }

  if (selected.length) setSelectedPresetIds(groupIndex, selected);
  else clearPresetSelection(groupIndex);

  syncGroupKeysFromPresets(groupIndex);
}

// isPresetSelected: Function handling page workflow.
function isPresetSelected(groupIndex, presetId) {
  return getSelectedPresetIds(groupIndex).includes(presetId);
}

// shiftPresetSelectionsAfterGroupRemoval: Function handling page workflow.
function shiftPresetSelectionsAfterGroupRemoval(removedGroupIndex) {
  const next = {};
  for (const [rawIndex, selected] of Object.entries(
    groupPresetSelections.value,
  )) {
    const index = Number(rawIndex);
    if (Number.isNaN(index)) continue;
    if (index < removedGroupIndex) next[index] = selected;
    if (index > removedGroupIndex) next[index - 1] = selected;
  }
  groupPresetSelections.value = next;
}

onMounted(async () => {
  window.addEventListener("pointerdown", handleGlobalPointerDown);
  window.addEventListener("resize", updatePatternJumpButtonVisibility);
  fetchKeyPresets();

  //read data when in edit mode
  if (isEditMode) {
    try {
      const tag = await fetchDatasetIntentByTagApi(dbName, tagName);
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
});
// Cancel
function cancelEdit() {
  router.push("/data-list/" + dbName);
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

    await updateDatasetIntentByTagApi(dbName, tagName, {
      tag: currentTag.value.name,
      patterns: currentTag.value.questions,
      responses: isDynamic.value
        ? currentTag.value.answerGroups
        : currentTag.value.answers,
      context_set: currentTag.value.context_set || "",
      context_filter: currentTag.value.context_filter || "",
    });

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
    await createDatasetIntentsApi(dbName, [
      {
        tag: currentTag.value.name,
        patterns: currentTag.value.questions,
        responses: isDynamic.value
          ? currentTag.value.answerGroups
          : currentTag.value.answers,
        context_set: currentTag.value.context_set || "",
        context_filter: currentTag.value.context_filter || "",
      },
    ]);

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

// --- Methods ---
function toggleSection(section) {
  collapsedSections.value[section] = !collapsedSections.value[section];
}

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
