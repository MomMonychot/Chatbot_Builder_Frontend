<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">
          <span class="header-title-full">Fintech Center of the Secretariat General of FSA</span>
          <span class="header-title-short">FinTech of FSA</span>
        </p>
        <button type="button" class="mobile-login-icon-btn" aria-label="Log in">
          <i class="mdi mdi-account-circle-outline" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="fsa-layout">
      <AppSidebar />

      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="data-form-page">
              <!-- Page Header -->
              <div>
                <button @click="cancelEdit()" class="back-btn">
                  <span class="icon-svg" v-html="backIconSVG"></span>
                  Back
                </button>
              </div>
              <div class="page-header text-center" style="width: 100%">
                <h1 class="top-title">{{ isEditMode ? "Edit Intent" : "Add New Intent" }}</h1>
              </div>

              <!-- Form -->
              <form @submit.prevent="isEditMode ? updateTag() : saveTag()">
                <div class="form-container">
                  <!-- Tag info -->
                  <div class="form-section section-container" :class="{ collapsed: collapsedSections.tags }">
                    <div class="form-group">
                      <div class="section-header" @click="toggleSection('tags')">
                        <span class="section-toggle-icon icon-svg" v-html="chevronDownSVG"></span>
                        <h2 class="title">Intent Info</h2>
                      </div>
                      <div class="section-content">
                        <label for="tag-name-input" class="label">
                          <h4>Tag Name <span style="color: red">*</span></h4>
                        </label>
                        <input id="tag-name-input" class="form-input" type="text"
                          placeholder="e.g., askAboutFTCLocation" v-model="currentTag.name" required />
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
                      <span class="section-toggle-icon icon-svg" v-html="chevronDownSVG"></span>
                      <h2 class="title">Patterns</h2>
                    </div>
                    <div class="section-content">
                      <div class="pattern-search-wrapper mb-4">
                        <div class="header-search">
                          <label class="header-search-field" aria-label="Search patterns">
                            <span class="header-search-icon" aria-hidden="true" v-html="searchIconSVG"></span>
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
                      <span class="section-toggle-icon icon-svg" v-html="chevronDownSVG"></span>
                      <h2 class="title">Responses</h2>
                    </div>
                    <div class="section-content">
                      <div class="form-group border-b pb-6 response-box">
                        <h4 style="margin-right: 20px">Response Type</h4>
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
                                <QuillEditor style="border: 0px" theme="snow" toolbar=""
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
                                <span class="section-toggle-icon icon-svg" v-html="chevronDownSVG"></span>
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
                                      <QuillEditor style="border: 0px" theme="snow" toolbar=""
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
    </div>
  </section>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import AppSidebar from "../components/AppSidebar.vue";
import { useAppDialog } from "../composables/useAppDialog";
import { API_BASE_URL } from "../config/api";

const router = useRouter(); // for go to other page
const route = useRoute(); // for accessing route parameters
const { alertDialog } = useAppDialog();

const showIntentNotice = (message, variant = "info") =>
  alertDialog(message, { title: "Intent", variant });

const shouldUseNgrokBypassHeader = /ngrok/i.test(API_BASE_URL);
const apiRequestHeaders = shouldUseNgrokBypassHeader
  ? { "ngrok-skip-browser-warning": "true" }
  : {};
const apiRequestConfig = {
  ...(Object.keys(apiRequestHeaders).length > 0
    ? { headers: apiRequestHeaders }
    : {}),
  withCredentials: true,
};

const backIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" viewBox="0 0 1024 1024" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"/></svg>`;
const chevronDownSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" /></svg>`;
const searchIconSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="icon-svg"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2.5" /><path d="M16 16L21 21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" /></svg>`;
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

const encodePathSegment = (value) =>
  encodeURIComponent(String(value ?? "").trim());

const buildIntentEndpoint = (intentTag, suffix = "") =>
  `${API_BASE_URL}/datasets/${encodePathSegment(dbName)}/intents/${encodePathSegment(intentTag)}${suffix}`;

const buildIntentsBaseEndpoint = () =>
  `${API_BASE_URL}/datasets/${encodePathSegment(dbName)}/intents/`;

const extractIntentErrorMessage = (
  error,
  fallback = "An error occurred while updating the tag. Please try again."
) => {
  const detail = error?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const flattened = detail
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }
        if (item && typeof item === "object") {
          return item.msg || item.message || "";
        }
        return "";
      })
      .filter(Boolean)
      .join("; ")
      .trim();
    if (flattened) {
      return flattened;
    }
  }
  const message = String(
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.message ??
    ""
  ).trim();
  if (!error?.response && (error?.code === "ERR_NETWORK" || /network error/i.test(message))) {
    return `Cannot connect to backend (${API_BASE_URL}). Please check backend server and CORS configuration.`;
  }
  return message || fallback;
};

const parsePositiveInt = (rawValue) => {
  const parsed = Number.parseInt(String(rawValue ?? "").trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
};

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
    const response = await axios.get(
      `${API_BASE_URL}/datasets/quick-presets/keys`,
      apiRequestConfig
    );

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
    const tag = await axios.get(buildIntentEndpoint(tagName), apiRequestConfig);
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
  }
});
// Cancel
function cancelEdit() {
  router.push("/data-list/" + dbName);

  // if (confirm("Are you sure you want to cancel?")) {

  // }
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

  if (validateTag()) {
    // update tag
    const isChanged =
      JSON.stringify(originalData.value) !== JSON.stringify(currentTag.value);
    if (!isChanged) {
      await showIntentNotice("No changes detected. Nothing to save.", "info");
      isSaving.value = false;
      return;
    }
    else if (isChanged) {
      // Determine changed fields
      const changedKeys = Object.keys(originalData.value).filter(
        (key) =>
          JSON.stringify(originalData.value[key]) !==
          JSON.stringify(currentTag.value[key])
      );
      //change only name
      if (changedKeys.length === 1 && changedKeys[0] === "name") {
        const previousTag = String(tagName ?? "").trim();
        const nextTag = String(currentTag.value.name ?? "").trim();
        if (!nextTag || nextTag === previousTag) {
          await showIntentNotice("No changes detected. Nothing to save.", "info");
          isSaving.value = false;
          return;
        }

        await axios
          .patch(
            buildIntentEndpoint(tagName, "/tag"),
            {
              new_tag: nextTag,
            },
            apiRequestConfig
          )
          .then(async (response) => {
            console.log(response);
            await showIntentNotice("Intent updated successfully.", "success");
            navigateBackToDataList();
          })
          .catch(async (error) => {
            console.log(error);
            await showIntentNotice(
              extractIntentErrorMessage(error),
              "error"
            );
          });
      }
      //change only questions
      else if (changedKeys.length === 1 && changedKeys[0] === "questions") {
        console.log("Updating questions only");
        console.log("Current Questions:", currentTag.value.questions);
        await axios
          .patch(
            buildIntentEndpoint(tagName, "/patterns"),
            {
              new_patterns: currentTag.value.questions,
            },
            apiRequestConfig
          )
          .then(async (response) => {
            console.log(response);
            await showIntentNotice("Intent updated successfully.", "success");
            navigateBackToDataList();
          })
          .catch(async (error) => {
            console.log(error);
            await showIntentNotice(
              extractIntentErrorMessage(error),
              "error"
            );
          });
      }
      //change only answers and it is static
      else if (
        changedKeys.length === 1 &&
        changedKeys[0] === "answers" &&
        !isDynamic.value
      ) {
        await axios
          .patch(
            buildIntentEndpoint(tagName, "/responses/static"),
            {
              new_responses: currentTag.value.answers,
            },
            apiRequestConfig
          )
          .then(async (response) => {
            console.log(response);
            await showIntentNotice("Intent updated successfully.", "success");
            navigateBackToDataList();
          })
          .catch(async (error) => {
            console.log(error);
            await showIntentNotice(
              extractIntentErrorMessage(error),
              "error"
            );
          });
      }
      //change only answers and it is dynamic
      else if (
        changedKeys.length === 1 &&
        changedKeys[0] === "answerGroups" &&
        isDynamic.value
      ) {
        await axios
          .patch(
            buildIntentEndpoint(tagName, "/responses/dynamic"),
            {
              new_response_dicts: currentTag.value.answerGroups,
            },
            apiRequestConfig
          )
          .then(async (response) => {
            console.log(response);
            await showIntentNotice("Intent updated successfully.", "success");
            navigateBackToDataList();
          })
          .catch(async (error) => {
            console.log(error);
            await showIntentNotice(
              extractIntentErrorMessage(error),
              "error"
            );
          });
      }
      //change other fields or multiple fields
      else {
        console.log("Multiple fields changed, updating all.");
        console.log("Current Tag Data to be sent:", currentTag.value);

        await axios
          .put(
            buildIntentEndpoint(tagName),
            {
              tag: currentTag.value.name,
              patterns: currentTag.value.questions,
              // if dynamic, send answerGroups, else send answers
              responses: isDynamic.value
                ? currentTag.value.answerGroups
                : currentTag.value.answers,
              context_set: currentTag.value.context_set || "",
              context_filter: currentTag.value.context_filter || "",
            },
            apiRequestConfig
          )
          .then(async (response) => {
            console.log(response);
            await showIntentNotice("Intent updated successfully.", "success");
            navigateBackToDataList();
          })
          .catch(async (error) => {
            console.log(error);
            await showIntentNotice(
              extractIntentErrorMessage(error),
              "error"
            );
          });
      }
    }
  }
  isSaving.value = false;
}
// Save and edit
async function saveTag() {
  if (isSaving.value) return; // Prevent multiple submissions
  isSaving.value = true;
  // send to api
  if (validateTag()) {
    await axios
      .post(
        buildIntentsBaseEndpoint(),
        [
          {
            tag: currentTag.value.name,
            patterns: currentTag.value.questions,
            // if dynamic, send answerGroups, else send answers
            responses: isDynamic.value
              ? currentTag.value.answerGroups
              : currentTag.value.answers,
            content_set: currentTag.value.context_set || "",
            content_filter: currentTag.value.context_filter || "",
          },
        ],
        apiRequestConfig
      )
      .then(async (response) => {
        console.log(response);
        await showIntentNotice("Intent added successfully.", "success");
        navigateBackToDataList();
      })
      .catch(async (error) => {
        await showIntentNotice(
          extractIntentErrorMessage(
            error,
            "An error occurred while creating the intent. Please try again."
          ),
          "error"
        );
      });
  }
  isSaving.value = false;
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
<style scoped>
.top-title {
  font-size: 45px;
}

.title {
  width: 100%;
  text-align: left;
  padding: 20px;
}

.pattern-search-wrapper {
  max-width: 400px;
}

.header-search-field {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #d1d5db;
  border-radius: 20px;
  padding: 0 12px;
  height: 38px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.header-search-field:focus-within {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.header-search-icon {
  display: flex;
  align-items: center;
  color: #9ca3af;
  margin-right: 8px;
}

.header-search-icon :deep(.icon-svg),
.header-search-icon.icon-svg {
  width: 18px;
  height: 18px;
}

.header-search-input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 0.95rem;
  color: #1f2937;
}

.empty-search-notice {
  padding: 20px;
  text-align: center;
  color: #6b7280;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px dashed #d1d5db;
}

.fsa-shell {
  --bg-green: #5db973;
  --bg-green-dark: #52b16a;
  --panel: #ffffff;
  --white: #f6fff9;
  height: 100vh;
  background: linear-gradient(150deg, var(--bg-green), var(--bg-green-dark));
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shell-page-header {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  gap: 0;
  margin-bottom: 10px;
}

.header-brand {
  display: flex;
  width: 70px;
  align-items: center;
  justify-content: flex-start;
  padding: 0 10px 0;
}

.sidebar-logo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-left: 0;
  min-width: 0;
  position: relative;
  z-index: 20;
}

.mobile-login-icon-btn {
  display: none;
  width: 38px;
  height: 38px;
  border: 1px solid #ffffff;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
}

.mobile-login-icon-btn .mdi {
  font-size: 1.2rem;
  line-height: 1;
}

.header-title {
  margin: 0;
  color: #f1c259;
  font-size: clamp(1rem, 2vw, 1.35rem);
  font-weight: 700;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.header-title-short {
  display: none;
}

.fsa-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
}

.left-nav {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0 10px 12px;
}

.sidebar-top {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.nav-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-top: 0;
  padding: 0;
}

.nav-item {
  width: 100%;
  min-height: 72px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 7px 4px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.nav-item.active {
  background: #ffffff;
  color: #d2a64f;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.nav-icon :deep(svg) {
  width: 24px;
  height: 24px;
  display: block;
}

.nav-label {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
}

.login-btn {
  width: 100%;
  border: 1px solid #fff;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 8px 0;
  cursor: pointer;
}

.feature-stage {
  background: var(--panel);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: 0 10px 26px rgba(17, 48, 30, 0.12);
  min-height: 0;
  overflow: hidden;
}

.main-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 0;
  background: transparent;
  box-sizing: border-box;
  overflow: hidden;
}

.content-wrapper {
  background: transparent;
  box-shadow: none;
  border-radius: 0;
  padding: 0;
  min-height: 0;
  height: 100%;
  overflow-y: auto;
}

.data-form-page {
  min-height: 100%;
}

/* --- General Page & Form Layout --- */
body {
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  background-color: #f3f4f6;
  color: #333;
  margin: 0;
}

.main-content-area {
  padding: 1.5rem 2rem;
  max-width: 900px;
  margin: 2rem auto;
  background-color: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -2px rgba(0, 0, 0, 0.1);
}

.response-box {
  display: flex;
}

.page-header {
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 1rem;
}

.form-group:last-child {
  margin-bottom: 0;
}



/* --- Form Inputs and Textareas --- */
.form-input,
.question-item textarea,
.key-item input,
.answer-item textarea {
  margin-top: 10px;
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  box-sizing: border-box;
  background-color: #ffffff;
  color: #1f2937;
  font-family: inherit;
}

.question-item textarea,
.answer-item textarea {
  resize: vertical;
  min-height: 75px;
}

.form-input:focus,
.question-item textarea:focus,
.key-item input:focus,
.answer-item textarea:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}

/* --- Buttons --- */
.primary-action-button,
.secondary-action-button {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: 1px solid transparent;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.secondary-action-button {
  background-color: #ffffff;
  color: #374151;
  border-color: #d1d5db;
}

.page-footer-actions {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  overflow: hidden;
}

/* --- Dynamic Lists (Questions, Answers, Keys) --- */
.dynamic-list-section h3,
.response-group-body h3 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  color: #374151;
  font-size: 1.1rem;
}

.key-presets {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.key-presets-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.key-presets-label {
  font-size: 0.82rem;
  color: #6b7280;
  font-weight: 600;
}

.preset-toggle-switch-container {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.preset-toggle-label {
  font-size: 0.9rem;
  color: #6b7280;
  font-weight: 500;
}

.preset-toggle-label.active {
  color: #111827;
  font-weight: 600;
}

.key-preset-chip {
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #111827;
  border-radius: 999px;
  padding: 0.2rem 0.62rem;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.key-preset-chip:hover {
  border-color: #9ca3af;
  background: #f9fafb;
}

.key-preset-chip.active {
  border-color: #166534;
  background: #ecfdf3;
  color: #166534;
}

.question-item,
.key-item,
.answer-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.question-item textarea,
.key-item input,
.answer-item textarea {
  flex-grow: 1;
}

.key-item {
  align-items: center;
  /* Vertically align key input and button */
}

.delete-item-btn {
  background-color: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
  margin-top: 5px;
}

.add-more-btn {
  background-color: #f3f4f6;
  color: #166534;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.15s ease;
  margin-top: 0.25rem;
}

.add-more-btn:hover {
  background-color: #e5e7eb;
}

/* --- Toggle Switch --- */
.toggle-switch-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 3px;
}

.toggle-switch-container span {
  font-weight: 500;
  color: #374151;
  font-size: 17px;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: 0.4s;
  border-radius: 20px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.4s;
  border-radius: 50%;
}

input:checked+.slider {
  background-color: #166534;
}

input:checked+.slider:before {
  transform: translateX(16px);
}

/* --- Dynamic Response Groups --- */
.response-groups-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

.response-group-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  background-color: #fff;
}

.response-group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
  background-color: #f9fafb;
  cursor: pointer;
}

.response-group-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #1f2937;
  font-weight: 600;
}

.response-group-header .header-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.response-group-header .delete-group-btn {
  position: static;
}

.response-group-body {
  padding: 1.5rem;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

/* --- Collapsible Sections --- */

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  user-select: none;
  padding-bottom: 0.5rem;
}

.section-container.collapsed .section-content,
.response-group-card.collapsed .response-group-body {
  display: none;
}

.textBox {
  width: 100vw;
}

.section-toggle-icon {
  transition: transform 0.2s ease-in-out;
  color: #4b5563;
}

.section-container.collapsed .section-toggle-icon,
.response-group-card.collapsed .section-toggle-icon {
  transform: rotate(-90deg);
}

.main-container {
  height: 100%;
}

.label {
  margin-top: 20px;
}

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .header-brand {
    width: auto;
    justify-content: center;
    padding: 0 6px 0 0;
  }

  .top-controls {
    min-width: 0;
    overflow: hidden;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    align-content: start;
  }

  .left-nav {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    padding: 8px;
    gap: 10px;
  }

  .sidebar-top {
    width: auto;
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
  }

  .sidebar-logo {
    width: 52px;
    height: 52px;
  }

  .nav-list {
    flex-direction: row;
    align-items: center;
  }

  .nav-item {
    width: 80px;
    min-height: 58px;
  }

  .header-title {
    max-width: 100%;
    font-size: clamp(0.92rem, 2.8vw, 1.12rem);
  }
}

@media (max-width: 980px) and (min-width: 769px) {
  .mobile-login-icon-btn {
    display: inline-flex;
    width: auto;
    min-width: 94px;
    height: 38px;
    padding: 0 16px;
    border-radius: 10px;
  }

  .mobile-login-icon-btn .mdi {
    display: none;
  }

  .mobile-login-icon-btn::after {
    content: "Log In";
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1;
    color: #ffffff;
  }
}

@media (max-width: 768px) {
  .top-controls {
    justify-content: space-between;
    gap: 8px;
  }

  .mobile-login-icon-btn {
    display: inline-flex;
    width: 38px;
    min-width: 38px;
    height: 38px;
    padding: 0;
    border-radius: 999px;
  }

  .mobile-login-icon-btn::after {
    content: none;
  }

  .mobile-login-icon-btn .mdi {
    display: inline-flex;
    font-size: 1.2rem;
    line-height: 1;
  }

  .header-title-full {
    display: none;
  }

  .header-title-short {
    display: inline;
  }
}
</style>
