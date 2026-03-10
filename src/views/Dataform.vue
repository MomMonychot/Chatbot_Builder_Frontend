<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <div class="content-wrapper">
          <div class="data-form-page">
            <!-- Page Header -->

            <button @click="cancelEdit()" class="back-btn">
              <AppIcon name="back" />
              Back
            </button>
            <div class="page-header text-center full-width-header">
              <h1 class="top-title">{{ isEditMode ? "Edit Intent" : "Add New Intent" }}</h1>
            </div>

            <!-- Form -->
            <form @submit.prevent="isEditMode ? updateTag() : saveTag()">
              <div class="form-container">
                <!-- Tag info -->
                <div class="form-section section-container" :class="{ collapsed: collapsedSections.tags }">
                  <div class="form-group">
                    <div class="section-header" @click="toggleSection('tags')">
                      <h2 class="title">Intent Info</h2>
                      <span class="section-toggle-icon">
                        <AppIcon name="chevronDown" />
                      </span>
                    </div>
                    <div class="section-content">
                      <label for="tag-name-input" class="label">
                        <h4>Tag Name
                          <RequiredMark />
                        </h4>
                      </label>
                      <input id="tag-name-input" class="form-input" type="text" placeholder="e.g., askAboutFTCLocation"
                        v-model="currentTag.name" required />
                      <label for="tag-name-input" class="label">
                        <h4>Context Set</h4>
                      </label>
                      <input id="tag-name-input" class="form-input" type="text" placeholder="e.g., bookAppointment"
                        v-model="currentTag.context_set" />
                      <label for="tag-name-input" class="label">
                        <h4>Context Filter</h4>
                      </label>
                      <input id="tag-name-input" class="form-input" type="text"
                        placeholder="e.g., providePhoneNumber,provideEmail" v-model="currentTag.context_filter" />
                    </div>
                  </div>
                </div>

                <!-- Questions -->
                <div class="form-section section-container" :class="{ collapsed: collapsedSections.questions }">
                  <div class="section-header" @click="toggleSection('questions')">
                    <h2 class="title">Patterns</h2>
                    <span class="section-toggle-icon">
                      <AppIcon name="chevronDown" />
                    </span>
                  </div>
                  <div class="section-content">
                    <div class="pattern-search-wrapper mb-4">
                      <div class="header-search">
                        <label class="header-search-field" aria-label="Search patterns">
                          <span class="header-search-icon" aria-hidden="true">
                            <AppIcon name="search" />
                          </span>
                          <input v-model.trim="patternSearchQuery" type="search" class="header-search-input"
                            placeholder="Search patterns..." />
                        </label>
                      </div>
                    </div>
                    <div id="questions-list">
                      <div v-for="item in filteredQuestions" :key="item.index">
                        <h4>Question {{ item.index + 1 }}</h4>
                        <div class="question-item">
                          <textarea class="form-input" v-model="currentTag.questions[item.index]"
                            placeholder="Enter a user question or phrase" required></textarea>
                          <button type="button" class="delete-item-btn" @click="removeQuestion(item.index)">
                            &times;
                          </button>
                        </div>
                      </div>
                      <div v-if="filteredQuestions.length === 0 && patternSearchQuery" class="empty-search-notice">
                        No patterns match your search.
                      </div>
                    </div>
                    <button class="add-more-btn mt-4" @click="addQuestion" type="button">
                      + Add Question
                    </button>
                  </div>
                </div>

                <!-- Response Type -->
                <div class="form-section section-container" :class="{ collapsed: collapsedSections.answers }">
                  <div class="section-header" @click="toggleSection('answers')">
                    <h2 class="title">Responses</h2>
                    <span class="section-toggle-icon">
                      <AppIcon name="chevronDown" />
                    </span>
                  </div>
                  <div class="section-content">
                    <div class="form-group border-b pb-6 response-box">
                      <h4 class="response-type-title">Response Type</h4>
                      <div class="toggle-switch-container">
                        <span>Static</span>
                        <label class="toggle-switch">
                          <input type="checkbox" v-model="isDynamic" />
                          <span class="slider"></span>
                        </label>
                        <span>Dynamic</span>
                      </div>
                    </div>

                    <!-- Normal Answers -->
                    <div v-if="!isDynamic" class="mt-4">
                      <div id="answers-list">
                        <div v-for="(answer, index) in currentTag.answers" :key="index">
                          <h4>Answer {{ index + 1 }}</h4>
                          <div class="answer-item">
                            <div class="textBox">
                              <QuillEditor class="quill-editor-plain" theme="snow" toolbar=""
                                v-model:content="currentTag.answers[index]" contentType="html"
                                placeholder="Enter a bot answer"></QuillEditor>
                            </div>
                            <button type="button" class="delete-item-btn" @click="removeAnswer(index)">
                              &times;
                            </button>
                          </div>
                        </div>
                      </div>
                      <button class="add-more-btn" @click="addAnswer" type="button">
                        + Add Answer
                      </button>
                    </div>

                    <!-- Dynamic Answers -->
                    <div v-else class="mt-4">
                      <div class="response-groups-container">
                        <div v-for="(group, gIndex) in currentTag.answerGroups" :key="gIndex"
                          class="response-group-card section-container"
                          :class="{ collapsed: collapsedGroups.includes(gIndex) }">
                          <div class="response-group-header section-header" @click="toggleGroup(gIndex)">
                            <h3>Group {{ gIndex + 1 }}</h3>
                            <div class="header-actions">
                              <button type="button" class="delete-item-btn delete-group-btn"
                                @click.stop="removeGroup(gIndex)">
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
                              <h3>Keys</h3>
                              <div class="key-presets-toolbar">
                                <span class="key-presets-label">Quick presets</span>
                                <div class="preset-toggle-switch-container">
                                  <span class="preset-toggle-label" :class="{ active: !allowMultiPresetAdd }">
                                    Single
                                  </span>
                                  <label class="toggle-switch">
                                    <input type="checkbox" v-model="allowMultiPresetAdd" />
                                    <span class="slider"></span>
                                  </label>
                                  <span class="preset-toggle-label" :class="{ active: allowMultiPresetAdd }">
                                    Multiple
                                  </span>
                                </div>
                              </div>
                              <div class="key-presets">
                                <button v-for="preset in keyPresets" :key="preset.id" type="button"
                                  class="key-preset-chip" :class="{ active: isPresetSelected(gIndex, preset.id) }"
                                  @click="toggleKeyPreset(gIndex, preset.id)">
                                  {{ preset.label }}
                                </button>
                              </div>
                              <div class="keys-list">
                                <div v-for="(k, kIndex) in group.key" :key="kIndex" class="key-item">
                                  <input class="form-input" v-model="currentTag.answerGroups[gIndex].key[kIndex]
                                    " @input="clearPresetSelection(gIndex)" placeholder="Enter a key" />
                                  <button class="delete-item-btn" @click="removeKey(gIndex, kIndex)">
                                    &times;
                                  </button>
                                </div>
                              </div>
                              <button type="button" class="add-more-btn" @click="addKey(gIndex)">
                                + Add Key
                              </button>
                            </div>
                            <!-- Answers -->
                            <div class="answers-section">
                              <h3>Answers</h3>
                              <div class="answers-list">
                                <div v-for="(ans, aIndex) in group.values" :key="aIndex" class="answer-item">
                                  <div class="textBox">
                                    <QuillEditor class="quill-editor-plain" theme="snow" toolbar=""
                                      v-model:content="currentTag.answerGroups[gIndex].values[aIndex]"
                                      contentType="html" placeholder="Enter a bot answer"></QuillEditor>
                                  </div>
                                  <button type="button" class="delete-item-btn"
                                    @click="removeGroupAnswer(gIndex, aIndex)">
                                    &times;
                                  </button>
                                </div>
                              </div>
                              <button type="button" class="add-more-btn" @click="addGroupAnswer(gIndex)">
                                + Add Answer
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button class="add-more-btn mt-4" @click="addGroup" type="button">
                        + Add Response Group
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Footer Actions -->
              <div class="page-footer-actions mt-6">
                <button class="secondary-action-button" @click="cancelEdit" type="button">
                  Cancel
                </button>
                <button type="submit" class="primary-action-button green-700" :disabled="isSaving">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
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

const router = useRouter(); // for go to other page
const route = useRoute(); // for accessing route parameters
const { alertDialog } = useAppDialog();

const showIntentNotice = (message, variant = "info") =>
  alertDialog(message, { title: "Intent", variant });

// Determine if we are in edit mode based on route params
const tagName = route.params.tag ?? "";
const isEditMode = !!tagName;
const originalData = ref({});
const isSaving = ref(false);

// Reactive state
const currentTag = ref({
  name: "",
  responseType: "normal",
  questions: [""], //patterns
  answers: [""], //responses
  answerGroups: [], //for dynamic responses
  context_set: "",
  context_filter: "",
});
const dbName = String(
  route.params.dbName ?? window.location.pathname.split("/")[2] ?? ""
);

const patternSearchQuery = ref("");
const filteredQuestions = computed(() => {
  const query = patternSearchQuery.value.toLowerCase().trim();
  if (!query) {
    return currentTag.value.questions.map((q, index) => ({ q, index }));
  }
  return currentTag.value.questions
    .map((q, index) => ({ q, index }))
    .filter((item) => String(item.q ?? "").toLowerCase().includes(query));
});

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

const navigateBackToDataList = () => {
  router.push({
    name: "dataList",
    params: { name: dbName },
    query: buildDataListReturnQuery(),
  });
};
const allowMultiPresetAdd = ref(false);
const groupPresetSelections = ref({});
const defaultKeyPresets = [];
const keyPresets = ref(defaultKeyPresets);

const normalizePresetValue = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const normalizePresetId = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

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

    const label = String(rawItem.label ?? rawItem.shortcut ?? rawItem.id ?? "").trim();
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

function getSelectedPresetIds(groupIndex) {
  return groupPresetSelections.value[groupIndex] || [];
}

function setSelectedPresetIds(groupIndex, ids) {
  groupPresetSelections.value = {
    ...groupPresetSelections.value,
    [groupIndex]: ids,
  };
}

function clearPresetSelection(groupIndex) {
  const next = { ...groupPresetSelections.value };
  delete next[groupIndex];
  groupPresetSelections.value = next;
}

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

function isPresetSelected(groupIndex, presetId) {
  return getSelectedPresetIds(groupIndex).includes(presetId);
}

function shiftPresetSelectionsAfterGroupRemoval(removedGroupIndex) {
  const next = {};
  for (const [rawIndex, selected] of Object.entries(groupPresetSelections.value)) {
    const index = Number(rawIndex);
    if (Number.isNaN(index)) continue;
    if (index < removedGroupIndex) next[index] = selected;
    if (index > removedGroupIndex) next[index - 1] = selected;
  }
  groupPresetSelections.value = next;
}

onMounted(async () => {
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
        tag.data?.context_set ?? tag.data?.content_set ?? ""
      ).trim();
      const contextFilter = String(
        tag.data?.context_filter ?? tag.data?.content_filter ?? ""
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
        })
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
    } catch (error) {
      await showIntentNotice(
        getApiErrorMessage(error, "Failed to load the selected intent."),
        "error"
      );
      navigateBackToDataList();
    }
  }
});
// Cancel
function cancelEdit() {
  router.push("/data-list/" + dbName);
}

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
  if (typeof text !== 'string') return "";
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, "")
    .trim();
};

function validateTag() {
  if (isDynamic.value) {
    if (!Array.isArray(currentTag.value.answerGroups) || currentTag.value.answerGroups.length === 0) {
      void showIntentNotice("At least one dynamic group is required.", "warning");
      return false;
    }

    for (const group of currentTag.value.answerGroups) {
      // Check keys: we check the trimmed version, but DON'T save it back to group.key
      const hasKey = (group.key || []).some(k => k.trim() !== "");

      // Check values: we check the cleaned version, but DON'T save it back to group.values
      const hasAnswer = (group.values || []).some(a => cleanText(a) !== "");

      if (!hasKey || !hasAnswer) {
        void showIntentNotice(
          "Each dynamic group must have at least one key and one answer.",
          "warning"
        );
        return false;
      }
    }
  } else {
    // Check static answers: again, using .some() to verify existence without mutating
    const hasStaticAnswer = (currentTag.value.answers || []).some(a => cleanText(a) !== "");

    if (!hasStaticAnswer) {
      void showIntentNotice("At least one valid answer is required.", "warning");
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
      await showIntentNotice("No changes detected. Nothing to save.", "info");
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
      }
    );

    await showIntentNotice("Intent updated successfully.", "success");
    navigateBackToDataList();
  } catch (error) {
    console.error("Failed to update intent:", error);
    await showIntentNotice(
      getApiErrorMessage(error, "An error occurred while updating the tag. Please try again."),
      "error"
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

    await showIntentNotice("Intent added successfully.", "success");
    navigateBackToDataList();
  } catch (error) {
    await showIntentNotice(
      getApiErrorMessage(error, "An error occurred while creating the intent. Please try again."),
      "error"
    );
  } finally {
    isSaving.value = false;
  }
}

// Collapsible sections
const collapsedSections = ref({ questions: false });
const collapsedGroups = ref([]);

// --- Methods ---
function toggleSection(section) {
  collapsedSections.value[section] = !collapsedSections.value[section];
}

function toggleGroup(groupId) {
  const idx = collapsedGroups.value.indexOf(groupId);
  if (idx === -1) collapsedGroups.value.push(groupId);
  else collapsedGroups.value.splice(idx, 1);
}

// Questions
function addQuestion() {
  currentTag.value.questions.push("");
}
function removeQuestion(index) {
  currentTag.value.questions.splice(index, 1);
  if (currentTag.value.questions.length === 0) addQuestion();
}

// Normal answers
function addAnswer() {
  currentTag.value.answers.push("");
}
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
function removeGroup(index) {
  currentTag.value.answerGroups.splice(index, 1);
  shiftPresetSelectionsAfterGroupRemoval(index);
  if (currentTag.value.answerGroups.length === 0) addGroup();
}
function addKey(groupIndex) {
  clearPresetSelection(groupIndex);
  currentTag.value.answerGroups[groupIndex].key.push("");
}
function removeKey(groupIndex, keyIndex) {
  clearPresetSelection(groupIndex);
  currentTag.value.answerGroups[groupIndex].key.splice(keyIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].key.length === 0)
    addKey(groupIndex);
}
function addGroupAnswer(groupIndex) {
  currentTag.value.answerGroups[groupIndex].values.push("");
}
function removeGroupAnswer(groupIndex, answerIndex) {
  currentTag.value.answerGroups[groupIndex].values.splice(answerIndex, 1);
  if (currentTag.value.answerGroups[groupIndex].values.length === 0)
    addGroupAnswer(groupIndex);
}
</script>
<style scoped src="../styles/Dataform.css"></style>
