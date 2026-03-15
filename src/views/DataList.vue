<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <div class="content-wrapper">
          <div class="data-list-page">
            <!-- <button @click="goBack()" class="back-btn">
              <span class="icon-svg" v-html="backIconSVG"></span>
              Back
            </button> -->
            <button @click="goBack()" class="back-btn">
              <AppIcon name="back" />
              Back
            </button>
            <div>
              <h1 class="text-center">
                {{ dbDetail.name }}
              </h1>
              <div class="description-container">
                <p class="description-top">Dataset Description:</p>
                <p class="description text-center">
                  &nbsp;&nbsp;
                  {{ dbDetail.description }}
                </p>
              </div>
            </div>

            <div class="page-header">
              <p class="description-top">Intents Management:</p>
              <button @click="openTagModal(dbName)" class="primary-action-button">
                Add New Intent
              </button>
            </div>
            <!-- Search -->
            <div class="table-controls">
              <div ref="intentSearchBoxRef" class="header-search datalist-search-box">
                <div class="datalist-search-controls">
                  <div
                    ref="intentSearchModeMenuRef"
                    class="datalist-search-mode-menu"
                    :class="{ 'menu-open': isIntentSearchModeMenuOpen }"
                    @click.stop
                  >
                    <button type="button" class="datalist-search-mode-trigger" @click.stop="toggleIntentSearchModeMenu">
                      <span>{{ selectedIntentSearchMode.label }}</span>
                      <i class="mdi mdi-chevron-down" aria-hidden="true"></i>
                    </button>

                    <div v-if="isIntentSearchModeMenuOpen" class="datalist-search-mode-options">
                      <button v-for="option in intentSearchModeOptions" :key="`intent-search-mode-${option.value}`"
                        type="button" class="datalist-search-mode-option"
                        :class="{ active: option.value === intentSearchMode }"
                        @click.stop="selectIntentSearchMode(option.value)">
                        <span>{{ option.label }}</span>
                        <i class="mdi mdi-check" :class="{ visible: option.value === intentSearchMode }"
                          aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>

                  <HeaderSearchField v-model="tagSearchQuery" :aria-label="intentSearchAriaLabel"
                    :placeholder="intentSearchPlaceholder" :show-leading-icon="false"
                    :show-trailing-search-button="true" trailing-button-aria-label="Search intents"
                    @search-click="handleIntentSearchEnter" @focus="openIntentSearchSuggestions"
                    @blur="handleIntentSearchBlur" @escape="closeIntentSearchSuggestions"
                    @arrow-down="moveIntentSuggestion(1)" @arrow-up="moveIntentSuggestion(-1)"
                    @enter="handleIntentSearchEnter" />
                </div>

                <div v-if="showIntentSearchPopup" class="datalist-search-popup">
                  <button v-for="(item, index) in intentSearchSuggestions" :key="`intent-search-${item.kind}-${item.tag}-${index}`"
                    type="button" class="datalist-search-popup-item"
                    :class="{ active: index === activeIntentSuggestionIndex }"
                    @mousedown.prevent="selectIntentSearchSuggestion(item)">
                    <span class="datalist-search-popup-primary">{{ item.primary }}</span>
                    <span class="datalist-search-popup-secondary">{{ item.secondary }}</span>
                  </button>
                  <div v-if="intentSearchSuggestions.length === 0 && tagSearchQuery.trim()"
                    class="datalist-search-popup-state">
                    No matches found.
                  </div>
                </div>
              </div>
            </div>
            <!-- Table -->
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Intent</th>
                    <th class="table-actions-column">&nbsp;</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(tag, index) in paginatedTags"
                    :key="index"
                    :class="{ 'intent-row-focus': isFocusedIntentTag(tag) }"
                    :ref="(el) => setIntentRowRef(tag, el)"
                  >
                    <td @click="openTagModal(dbName, tag)" class="intent-cell">{{ tag }}</td>
                    <td class="table-actions">
                      <button class="model-action-button" @click="openTagModal(dbName, tag)"
                        :aria-label="`Edit ${tag}`">
                        <AppIcon name="edit" />
                      </button>
                      <button class="model-action-button delete" @click="handleDeleteTag(tag)"
                        :aria-label="`Delete ${tag}`">
                        <AppIcon name="delete" />
                      </button>
                    </td>
                  </tr>
                  <tr v-if="paginatedTags.length === 0">
                    <td colspan="2">No tags found.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div id="tag-pagination-controls" class="pagination-controls">
              <span>
                Showing {{ startItem }} to {{ endItem }} of
                {{ filteredTags.length }} results
              </span>

              <div class="pagination-buttons" v-if="totalPages > 1">
                <button class="pagination-btn" :disabled="tagCurrentPage === 1" @click="goPrev"
                  aria-label="Previous page">
                  &lt;
                </button>

                <button v-for="i in visiblePages" :key="i" class="pagination-btn"
                  :class="{ active: i === tagCurrentPage }" @click="tagCurrentPage = i" :aria-label="`Go to page ${i}`"
                  :aria-current="i === tagCurrentPage ? 'page' : 'false'">
                  {{ i }}
                </button>

                <button class="pagination-btn" :disabled="tagCurrentPage === totalPages" @click="goNext"
                  aria-label="Next page">
                  &gt;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import {
  deleteDatasetIntentByTagApi,
  fetchDatasetByNameApi,
  fetchDatasetIntentByTagApi,
  fetchDatasetIntentTagsApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { parsePositiveInt } from "../composables/numberParsing";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();

const dbName = String(route.params.name ?? "");
const dbDetail = ref({});
const rawData = ref([]);
const intentPatternsByTag = ref(new Map());
const isHydratingIntentPatterns = ref(false);
const requestedPatternTags = new Set();
const intentSearchBoxRef = ref(null);
const intentSearchModeMenuRef = ref(null);
const showIntentSearchSuggestions = ref(false);
const intentSearchSuggestions = ref([]);
const activeIntentSuggestionIndex = ref(-1);
const isIntentSearchFocused = ref(false);
const isIntentSearchModeMenuOpen = ref(false);

const intentSearchModeOptions = [
  {
    value: "intent",
    label: "Intent",
    placeholder: "Search intent tags",
    ariaLabel: "Search intent tags",
  },
  {
    value: "pattern",
    label: "Pattern",
    placeholder: "Search patterns",
    ariaLabel: "Search patterns",
  },
];

const normalizeSearchText = (value) => String(value ?? "").trim().toLowerCase();
const truncateText = (value, maxLength = 72) => {
  const text = String(value ?? "").trim();
  if (!text) {
    return "";
  }
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3)}...`;
};

const getStringArray = (value) =>
  Array.isArray(value)
    ? value
      .map((item) => String(item ?? "").trim())
      .filter(Boolean)
    : [];

const normalizeIntentRecord = (rawIntent, keyHint = "") => {
  if (typeof rawIntent === "string" || typeof rawIntent === "number") {
    const tag = String(rawIntent ?? "").trim();
    return tag ? { tag, patterns: [] } : null;
  }

  if (!rawIntent || typeof rawIntent !== "object") {
    return null;
  }

  const source =
    rawIntent.data && typeof rawIntent.data === "object" ? rawIntent.data : rawIntent;
  const tag = String(
    source.tag ?? source.name ?? source.intent ?? source.tag_name ?? keyHint ?? ""
  ).trim();
  const patterns = [
    ...getStringArray(source.patterns),
    ...getStringArray(source.questions),
    ...getStringArray(source.utterances),
    ...getStringArray(source.examples),
    ...getStringArray(source.pattern),
    ...getStringArray(source.question),
    ...getStringArray(source.example),
  ];

  if (!tag && patterns.length === 0) {
    return null;
  }

  return { tag, patterns };
};

const extractIntentRecordsFromDatasetPayload = (payload) => {
  const root = payload && typeof payload === "object" ? payload : {};
  const source = root?.data && typeof root.data === "object" ? root.data : root;
  const candidates = [source?.intents, source?.dataset?.intents, source?.data?.intents];
  const records = [];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        const normalized = normalizeIntentRecord(item);
        if (normalized) {
          records.push(normalized);
        }
      }
      if (records.length > 0) {
        return records;
      }
    }

    if (candidate && typeof candidate === "object") {
      for (const [key, value] of Object.entries(candidate)) {
        const normalized = normalizeIntentRecord(value, key);
        if (normalized) {
          records.push(normalized);
        }
      }
      if (records.length > 0) {
        return records;
      }
    }
  }

  return records;
};

const buildIntentPatternIndex = (payload) => {
  const map = new Map();
  const records = extractIntentRecordsFromDatasetPayload(payload);
  for (const record of records) {
    const tagName = String(record?.tag ?? "").trim();
    if (!tagName) {
      continue;
    }
    map.set(tagName, getStringArray(record.patterns));
  }
  return map;
};

const extractPatternsFromIntentByTagPayload = (payload) => {
  const root = payload && typeof payload === "object" ? payload : {};
  const source = root?.data && typeof root.data === "object" ? root.data : root;
  const merged = [
    ...getStringArray(source?.patterns),
    ...getStringArray(source?.questions),
    ...getStringArray(source?.utterances),
    ...getStringArray(source?.examples),
    ...getStringArray(source?.pattern),
    ...getStringArray(source?.question),
    ...getStringArray(source?.example),
  ];
  return Array.from(new Set(merged));
};

const hydrateMissingIntentPatterns = async () => {
  if (isHydratingIntentPatterns.value) {
    return;
  }

  const tags = rawData.value
    .map((tag) => String(tag ?? "").trim())
    .filter(Boolean);

  const missingTags = tags.filter((tag) => {
    if (requestedPatternTags.has(tag)) {
      return false;
    }
    if (!intentPatternsByTag.value.has(tag)) {
      return true;
    }
    const existingPatterns = intentPatternsByTag.value.get(tag);
    return !Array.isArray(existingPatterns);
  });

  if (missingTags.length === 0) {
    return;
  }

  isHydratingIntentPatterns.value = true;
  for (const tag of missingTags) {
    requestedPatternTags.add(tag);
  }

  try {
    const responses = await Promise.allSettled(
      missingTags.map((tag) =>
        fetchDatasetIntentByTagApi(dbName, tag, { timeout: 12000 })
      )
    );

    responses.forEach((result, index) => {
      const tag = missingTags[index];
      if (result.status !== "fulfilled") {
        return;
      }
      const patterns = extractPatternsFromIntentByTagPayload(result.value?.data);
      intentPatternsByTag.value.set(tag, patterns);
    });
  } finally {
    isHydratingIntentPatterns.value = false;
  }
};

const buildListStateStorageKey = () => `fsa:data-list:${dbName}:state`;

const readStoredListState = () => {
  try {
    const raw = sessionStorage.getItem(buildListStateStorageKey());
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return {};
    }
    return parsed;
  } catch {
    return {};
  }
};

const storedListState = readStoredListState();
const routePageQuery = parsePositiveInt(route.query.page);
const routeSearchQuery =
  typeof route.query.search === "string" ? route.query.search : "";
const routeSearchModeQuery =
  typeof route.query.searchMode === "string" ? route.query.searchMode : "";
const routeFocusTagQuery =
  typeof route.query.focusTag === "string" ? route.query.focusTag : "";

const getResolvedSearchMode = () => {
  const routeMode = String(routeSearchModeQuery || "")
    .trim()
    .toLowerCase();
  if (routeMode === "intent" || routeMode === "pattern") {
    return routeMode;
  }

  const storedMode = String(storedListState.searchMode ?? "")
    .trim()
    .toLowerCase();
  if (storedMode === "intent" || storedMode === "pattern") {
    return storedMode;
  }

  return "intent";
};

const focusedIntentTag = ref(String(routeFocusTagQuery || "").trim());
const isFocusedIntentActive = ref(Boolean(focusedIntentTag.value));
const intentRowRefs = ref({});
let focusedIntentHighlightTimer = null;

const setIntentRowRef = (tag, element) => {
  const key = normalizeSearchText(tag);
  if (!key) {
    return;
  }

  if (element) {
    intentRowRefs.value[key] = element;
    return;
  }

  delete intentRowRefs.value[key];
};

const isFocusedIntentTag = (tag) =>
  isFocusedIntentActive.value &&
  normalizeSearchText(tag) === normalizeSearchText(focusedIntentTag.value);

const clearFocusedIntentTimer = () => {
  if (!focusedIntentHighlightTimer) {
    return;
  }
  clearTimeout(focusedIntentHighlightTimer);
  focusedIntentHighlightTimer = null;
};

const startFocusedIntentTimer = () => {
  if (!focusedIntentTag.value) {
    isFocusedIntentActive.value = false;
    return;
  }

  isFocusedIntentActive.value = true;
  clearFocusedIntentTimer();
  focusedIntentHighlightTimer = setTimeout(() => {
    isFocusedIntentActive.value = false;
    focusedIntentHighlightTimer = null;
  }, 3000);
};

const alignFocusedIntentRow = async () => {
  const normalizedFocusTag = normalizeSearchText(focusedIntentTag.value);
  if (!normalizedFocusTag || rawData.value.length === 0) {
    return;
  }

  const targetIndex = rawData.value.findIndex(
    (tag) => normalizeSearchText(tag) === normalizedFocusTag
  );
  if (targetIndex < 0) {
    return;
  }

  const targetPage = Math.floor(targetIndex / tagsPerPage) + 1;
  if (tagCurrentPage.value !== targetPage) {
    tagCurrentPage.value = targetPage;
  }

  await nextTick();
  const targetRow = intentRowRefs.value[normalizedFocusTag];
  if (targetRow && typeof targetRow.scrollIntoView === "function") {
    targetRow.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }
};

// Fetch tags from the backend
onMounted(async () => {
  try {
    const [tagResponse, datasetResponse] = await Promise.all([
      fetchDatasetIntentTagsApi(dbName),
      fetchDatasetByNameApi(dbName),
    ]);
    const datasetPayload = datasetResponse?.data || {};
    const rawTagList = Array.isArray(tagResponse?.data?.data) ? tagResponse.data.data : [];
    const tagList = rawTagList
      .map((item) => {
        if (typeof item === "string" || typeof item === "number") {
          return String(item).trim();
        }
        if (item && typeof item === "object") {
          return String(item.tag ?? item.name ?? item.intent ?? "").trim();
        }
        return "";
      })
      .filter(Boolean);

    intentPatternsByTag.value = buildIntentPatternIndex(datasetPayload);
    rawData.value =
      tagList.length > 0 ? tagList : Array.from(intentPatternsByTag.value.keys());
    dbDetail.value = datasetPayload;
    await alignFocusedIntentRow();
    startFocusedIntentTimer();
    void hydrateMissingIntentPatterns();
  } catch (error) {
    rawData.value = [];
    intentPatternsByTag.value = new Map();
    dbDetail.value = {
      name: dbName,
      description: "",
    };
    await alertDialog(
      getApiErrorMessage(error, "Failed to load dataset details. Please try again."),
      {
        title: "Dataset",
        variant: "error",
      }
    );
  }
});

onUnmounted(() => {
  clearFocusedIntentTimer();
});

// handle search and paging
const tagsPerPage = 10;
const tagCurrentPage = ref(
  routePageQuery ?? parsePositiveInt(storedListState.page) ?? 1
);
const maxVisiblePages = 3;
const tagSearchQuery = ref(
  routeSearchQuery || String(storedListState.search ?? "")
);
const intentSearchMode = ref(getResolvedSearchMode());

const selectedIntentSearchMode = computed(() => {
  const found = intentSearchModeOptions.find(
    (option) => option.value === intentSearchMode.value
  );
  return found || intentSearchModeOptions[0];
});

const intentSearchPlaceholder = computed(
  () => selectedIntentSearchMode.value.placeholder
);

const intentSearchAriaLabel = computed(
  () => selectedIntentSearchMode.value.ariaLabel
);

const showIntentSearchPopup = computed(() => {
  if (!showIntentSearchSuggestions.value) {
    return false;
  }
  if (intentSearchSuggestions.value.length > 0) {
    return true;
  }
  return Boolean(String(tagSearchQuery.value || "").trim());
});

const buildIntentSearchSuggestions = () => {
  const query = normalizeSearchText(tagSearchQuery.value);
  const mode = intentSearchMode.value;
  const intentTags = rawData.value
    .map((tag) => String(tag ?? "").trim())
    .filter(Boolean);

  if (!query) {
    return [];
  }

  if (mode === "intent") {
    const suggestions = [];
    for (const tag of intentTags) {
      const normalizedTag = normalizeSearchText(tag);
      const tagMatchIndex = normalizedTag.indexOf(query);
      if (tagMatchIndex < 0) {
        continue;
      }

      suggestions.push({
        kind: "intent",
        tag,
        primary: tag,
        secondary: `Dataset: ${dbName}`,
        rank: tagMatchIndex === 0 ? 0 : 1,
        position: tagMatchIndex,
      });
    }

    suggestions.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank - b.rank;
      }
      if (a.position !== b.position) {
        return a.position - b.position;
      }
      return a.primary.localeCompare(b.primary, undefined, {
        sensitivity: "base",
        numeric: true,
      });
    });
    return suggestions.slice(0, 80);
  }

  const suggestions = [];
  const dedupe = new Set();
  for (const tag of intentTags) {
    const patterns = intentPatternsByTag.value.get(tag) || [];
    if (!Array.isArray(patterns) || patterns.length === 0) {
      continue;
    }

    for (const pattern of patterns) {
      const patternText = String(pattern ?? "").trim();
      if (!patternText) {
        continue;
      }

      const normalizedPattern = normalizeSearchText(patternText);
      const patternMatchIndex = query ? normalizedPattern.indexOf(query) : 0;
      if (query && patternMatchIndex < 0) {
        continue;
      }

      const dedupeKey = `${tag}::${patternText}`;
      if (dedupe.has(dedupeKey)) {
        continue;
      }
      dedupe.add(dedupeKey);

      suggestions.push({
        kind: "pattern",
        tag,
        pattern: patternText,
        primary: truncateText(patternText, 96),
        secondary: `Dataset: ${dbName} | Intent: ${tag}`,
        rank: patternMatchIndex === 0 ? 0 : 1,
        position: patternMatchIndex >= 0 ? patternMatchIndex : 9999,
      });
    }
  }

  suggestions.sort((a, b) => {
    if (a.rank !== b.rank) {
      return a.rank - b.rank;
    }
    if (a.position !== b.position) {
      return a.position - b.position;
    }
    return a.primary.localeCompare(b.primary, undefined, {
      sensitivity: "base",
      numeric: true,
    });
  });

  return suggestions.slice(0, 80);
};

const focusIntentTagInTable = async (tag) => {
  const normalizedTag = String(tag ?? "").trim();
  if (!normalizedTag) {
    return;
  }

  closeIntentSearchSuggestions();
  tagSearchQuery.value = "";
  focusedIntentTag.value = normalizedTag;
  isFocusedIntentActive.value = true;
  await alignFocusedIntentRow();
  startFocusedIntentTimer();
};

const toggleIntentSearchModeMenu = () => {
  isIntentSearchModeMenuOpen.value = !isIntentSearchModeMenuOpen.value;
  if (isIntentSearchModeMenuOpen.value) {
    closeIntentSearchSuggestions();
  }
};

const selectIntentSearchMode = (nextMode) => {
  const normalizedNextMode = String(nextMode || "")
    .trim()
    .toLowerCase();
  if (normalizedNextMode !== "intent" && normalizedNextMode !== "pattern") {
    return;
  }

  intentSearchMode.value = normalizedNextMode;
  isIntentSearchModeMenuOpen.value = false;
  if (normalizedNextMode === "pattern") {
    void hydrateMissingIntentPatterns();
  }
  if (isIntentSearchFocused.value) {
    showIntentSearchSuggestions.value = true;
    refreshIntentSearchSuggestions();
  } else {
    closeIntentSearchSuggestions();
  }
};

const refreshIntentSearchSuggestions = () => {
  intentSearchSuggestions.value = buildIntentSearchSuggestions();
  activeIntentSuggestionIndex.value =
    intentSearchSuggestions.value.length > 0 ? 0 : -1;
};

const closeIntentSearchSuggestions = () => {
  showIntentSearchSuggestions.value = false;
  activeIntentSuggestionIndex.value = -1;
};

const openIntentSearchSuggestions = () => {
  isIntentSearchFocused.value = true;
  isIntentSearchModeMenuOpen.value = false;
  showIntentSearchSuggestions.value = true;
  refreshIntentSearchSuggestions();
  void hydrateMissingIntentPatterns();
};

const handleIntentSearchBlur = () => {
  isIntentSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = intentSearchBoxRef.value;
    const modeMenu = intentSearchModeMenuRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    if (modeMenu && modeMenu.contains(document.activeElement)) {
      return;
    }
    closeIntentSearchSuggestions();
  }, 110);
};

const selectIntentSearchSuggestion = (item) => {
  if (!item || !item.tag) {
    return;
  }

  if (item.kind === "pattern") {
    openTagModal(dbName, item.tag, {
      jumpPattern: String(item.pattern ?? tagSearchQuery.value ?? "").trim(),
      searchText: String(item.pattern ?? tagSearchQuery.value ?? "").trim(),
    });
    closeIntentSearchSuggestions();
    return;
  }

  void focusIntentTagInTable(item.tag);
};

const moveIntentSuggestion = (direction) => {
  if (!showIntentSearchSuggestions.value) {
    showIntentSearchSuggestions.value = true;
  }
  const total = intentSearchSuggestions.value.length;
  if (total === 0) {
    return;
  }

  const currentIndex = activeIntentSuggestionIndex.value;
  if (direction > 0) {
    activeIntentSuggestionIndex.value =
      currentIndex < 0 ? 0 : (currentIndex + 1) % total;
    return;
  }

  activeIntentSuggestionIndex.value =
    currentIndex < 0 ? total - 1 : (currentIndex - 1 + total) % total;
};

const handleIntentSearchEnter = () => {
  if (showIntentSearchSuggestions.value && intentSearchSuggestions.value.length > 0) {
    const targetIndex =
      activeIntentSuggestionIndex.value >= 0 ? activeIntentSuggestionIndex.value : 0;
    const selected = intentSearchSuggestions.value[targetIndex];
    if (selected) {
      selectIntentSearchSuggestion(selected);
      return;
    }
  }

  const normalizedQuery = normalizeSearchText(tagSearchQuery.value);
  if (!normalizedQuery) {
    closeIntentSearchSuggestions();
    return;
  }

  if (intentSearchMode.value === "intent") {
    const matchedTag = rawData.value.find((tag) =>
      normalizeSearchText(tag).includes(normalizedQuery)
    );
    if (matchedTag) {
      void focusIntentTagInTable(matchedTag);
    }
    return;
  }

  for (const tag of rawData.value) {
    const patterns = intentPatternsByTag.value.get(String(tag ?? "").trim()) || [];
    const matchedPattern = patterns.find((pattern) =>
      normalizeSearchText(pattern).includes(normalizedQuery)
    );
    if (matchedPattern) {
      openTagModal(dbName, tag, {
        jumpPattern: String(matchedPattern ?? "").trim(),
        searchText: String(matchedPattern ?? tagSearchQuery.value ?? "").trim(),
      });
      closeIntentSearchSuggestions();
      return;
    }
  }
};

const filteredTags = computed(() => {
  // Keep table list stable: search is used for jump/suggestions only.
  return rawData.value;
});

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredTags.value.length / tagsPerPage))
);

const startIndex = computed(() => {
  const currentPage = Math.min(tagCurrentPage.value, totalPages.value); // clamp
  return (currentPage - 1) * tagsPerPage;
});
const endIndex = computed(() => startIndex.value + tagsPerPage);

const paginatedTags = computed(() =>
  filteredTags.value.slice(startIndex.value, endIndex.value)
);

const startItem = computed(() =>
  filteredTags.value.length > 0 ? startIndex.value + 1 : 0
);
const endItem = computed(() =>
  Math.min(endIndex.value, filteredTags.value.length)
);

// Compute the sliding window of visible pages
const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = tagCurrentPage.value;
  let start, end;

  if (total <= maxVisiblePages) {
    start = 1;
    end = total;
  } else {
    const buffer = Math.floor(maxVisiblePages / 2);
    if (current - buffer <= 1) {
      start = 1;
      end = maxVisiblePages;
    } else if (current + buffer >= total) {
      start = total - maxVisiblePages + 1;
      end = total;
    } else {
      start = current - buffer;
      end = current + buffer;
    }
  }

  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// Methods for previous/next buttons
function goPrev() {
  if (tagCurrentPage.value > 1) tagCurrentPage.value--;
}
function goNext() {
  if (tagCurrentPage.value < totalPages.value) tagCurrentPage.value++;
}

const buildListQuery = () => {
  const query = {};
  const page = Math.max(1, parsePositiveInt(tagCurrentPage.value) ?? 1);
  if (page > 1) {
    query.page = String(page);
  }

  const search = String(tagSearchQuery.value ?? "").trim();
  if (search) {
    query.search = search;
  }

  const mode = String(intentSearchMode.value || "intent")
    .trim()
    .toLowerCase();
  if (mode === "pattern") {
    query.searchMode = "pattern";
  }

  return query;
};

const persistListState = () => {
  try {
    sessionStorage.setItem(
      buildListStateStorageKey(),
      JSON.stringify({
        page: tagCurrentPage.value,
        search: tagSearchQuery.value,
        searchMode: intentSearchMode.value,
      })
    );
  } catch {
    // Keep UI functional if storage is unavailable.
  }
};

const syncListStateToRoute = () => {
  const nextQuery = buildListQuery();
  const currentPageQuery =
    typeof route.query.page === "string" ? route.query.page : "";
  const currentSearchQuery =
    typeof route.query.search === "string" ? route.query.search : "";
  const currentSearchModeQuery =
    typeof route.query.searchMode === "string" ? route.query.searchMode : "";
  const nextPageQuery = typeof nextQuery.page === "string" ? nextQuery.page : "";
  const nextSearchQuery =
    typeof nextQuery.search === "string" ? nextQuery.search : "";
  const nextSearchModeQuery =
    typeof nextQuery.searchMode === "string" ? nextQuery.searchMode : "";

  if (
    currentPageQuery === nextPageQuery &&
    currentSearchQuery === nextSearchQuery &&
    currentSearchModeQuery === nextSearchModeQuery
  ) {
    return;
  }

  router
    .replace({
      path: route.path,
      query: nextQuery,
    })
    .catch(() => {
      // Ignore duplicate navigation.
    });
};

watch(totalPages, (pages) => {
  if (tagCurrentPage.value > pages) {
    tagCurrentPage.value = pages;
  }
  if (tagCurrentPage.value < 1) {
    tagCurrentPage.value = 1;
  }
});

watch([tagCurrentPage, tagSearchQuery, intentSearchMode], () => {
  persistListState();
  syncListStateToRoute();
  if (isIntentSearchFocused.value) {
    showIntentSearchSuggestions.value = true;
    refreshIntentSearchSuggestions();
  }
  if (String(tagSearchQuery.value || "").trim()) {
    void hydrateMissingIntentPatterns();
  }
});

// Handle all "click outside" logic for search suggestions in the data list page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  if (
    isIntentSearchModeMenuOpen.value &&
    !intentSearchModeMenuRef.value?.contains(target)
  ) {
    isIntentSearchModeMenuOpen.value = false;
  }

  // 1. Intent Search Suggestions
  if (showIntentSearchSuggestions.value && !intentSearchBoxRef.value?.contains(target)) {
    isIntentSearchFocused.value = false;
    closeIntentSearchSuggestions();
  }
});

// Functions to handle tag actions

function openTagModal(dbName, tagName = null, options = {}) {
  const jumpPattern = String(options?.jumpPattern ?? "").trim();
  const searchText = String(options?.searchText ?? "").trim();
  const query = {
    ...buildListQuery(),
  };

  if (searchText) {
    query.search = searchText;
  }

  if (jumpPattern) {
    query.jumpPattern = jumpPattern;
  }

  router.push({
    name: "dataForm",
    params: {
      dbName,
      tag: tagName ?? undefined,
    },
    query,
  });
}
async function handleDeleteTag(tagName) {
  const confirmed = await confirmDialog(
    `Are you sure you want to delete the tag "${tagName}"?`,
    {
      title: "Delete Intent",
      variant: "warning",
      confirmText: "Delete",
      cancelText: "Cancel",
    }
  );
  if (!confirmed) {
    return;
  }

  try {
    const response = await deleteDatasetIntentByTagApi(dbName, tagName);
    if (response.status === 200) {
      await alertDialog(response.data.message || "Intent deleted successfully.", {
        title: "Delete Intent",
        variant: "success",
      });
      rawData.value = rawData.value.filter((d) => d !== tagName);
      intentPatternsByTag.value.delete(tagName);
    } else {
      await alertDialog("Failed to delete tag. Please try again.", {
        title: "Delete Intent",
        variant: "error",
      });
    }
  } catch (error) {
    if (error?.response?.status === 404) {
      await alertDialog("Tag not found or already deleted.", {
        title: "Delete Intent",
        variant: "warning",
      });
      rawData.value = rawData.value.filter((d) => d !== tagName);
      intentPatternsByTag.value.delete(tagName);
      return;
    }
    console.error("Failed to delete tag:", error);
    await alertDialog(getApiErrorMessage(error, "Failed to delete tag. Please try again."), {
      title: "Delete Intent",
      variant: "error",
    });
  }
}
const goBack = () => {
  router.push("/");
};
</script>

<style scoped src="../styles/DataList.css"></style>
