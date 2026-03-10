<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="data-list-page">
              <button @click="goBack()" class="back-btn">
                <span class="icon-svg" v-html="backIconSVG"></span>
                Back
              </button>
              <div>
                <button @click="goBack()" class="back-btn">
                  <AppIcon name="back" />
                  Back
                </button>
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
                  <HeaderSearchField
                    v-model="tagSearchQuery"
                    aria-label="Search intents"
                    placeholder="Search intent tag or pattern..."
                    @focus="openIntentSearchSuggestions"
                    @blur="handleIntentSearchBlur"
                    @escape="closeIntentSearchSuggestions"
                    @arrow-down="moveIntentSuggestion(1)"
                    @arrow-up="moveIntentSuggestion(-1)"
                    @enter="handleIntentSearchEnter"
                  />
                  <div v-if="showIntentSearchSuggestions" class="datalist-search-popup">
                    <button
                      v-for="(item, index) in intentSearchSuggestions"
                      :key="`intent-search-${item.tag}-${index}`"
                      type="button"
                      class="datalist-search-popup-item"
                      :class="{ active: index === activeIntentSuggestionIndex }"
                      @mousedown.prevent="selectIntentSearchSuggestion(item)"
                    >
                      <span class="datalist-search-popup-primary">{{ item.primary }}</span>
                      <span class="datalist-search-popup-secondary">{{ item.secondary }}</span>
                    </button>
                    <div
                      v-if="intentSearchSuggestions.length === 0 && tagSearchQuery.trim()"
                      class="datalist-search-popup-state"
                    >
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
                    <tr v-for="(tag, index) in paginatedTags" :key="index">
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
                    :class="{ active: i === tagCurrentPage }" @click="tagCurrentPage = i"
                    :aria-label="`Go to page ${i}`" :aria-current="i === tagCurrentPage ? 'page' : 'false'">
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
import { ref, computed, onMounted, watch } from "vue";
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
const showIntentSearchSuggestions = ref(false);
const intentSearchSuggestions = ref([]);
const activeIntentSuggestionIndex = ref(-1);
const isIntentSearchFocused = ref(false);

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

// handle search and paging
const tagsPerPage = 10;
const tagCurrentPage = ref(
  routePageQuery ?? parsePositiveInt(storedListState.page) ?? 1
);
const maxVisiblePages = 3;
const tagSearchQuery = ref(
  routeSearchQuery || String(storedListState.search ?? "")
);

const buildIntentSearchSuggestions = () => {
  const query = normalizeSearchText(tagSearchQuery.value);
  const intentTags = rawData.value
    .map((tag) => String(tag ?? "").trim())
    .filter(Boolean);

  if (!query) {
    return intentTags.slice(0, 12).map((tag) => ({
      tag,
      primary: tag,
      secondary: "Intent tag",
      rank: 0,
      position: 0,
    }));
  }

  const suggestions = [];
  for (const tag of intentTags) {
    const normalizedTag = normalizeSearchText(tag);
    const tagMatchIndex = normalizedTag.indexOf(query);
    const patterns = intentPatternsByTag.value.get(tag) || [];
    const patternMatch = patterns.find((pattern) =>
      normalizeSearchText(pattern).includes(query)
    );

    if (tagMatchIndex < 0 && !patternMatch) {
      continue;
    }

    const rank = tagMatchIndex >= 0 ? 0 : 1;
    const position = tagMatchIndex >= 0 ? tagMatchIndex : 9999;
    suggestions.push({
      tag,
      primary: tag,
      secondary:
        rank === 0
          ? "Intent tag"
          : `Pattern: ${truncateText(patternMatch)}`,
      rank,
      position,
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
  showIntentSearchSuggestions.value = true;
  refreshIntentSearchSuggestions();
  void hydrateMissingIntentPatterns();
};

const handleIntentSearchBlur = () => {
  isIntentSearchFocused.value = false;
  window.setTimeout(() => {
    const searchBox = intentSearchBoxRef.value;
    if (searchBox && searchBox.contains(document.activeElement)) {
      return;
    }
    closeIntentSearchSuggestions();
  }, 110);
};

const selectIntentSearchSuggestion = (item) => {
  if (!item || !item.tag) {
    return;
  }
  tagSearchQuery.value = item.tag;
  tagCurrentPage.value = 1;
  closeIntentSearchSuggestions();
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
  if (!showIntentSearchSuggestions.value || intentSearchSuggestions.value.length === 0) {
    return;
  }
  const targetIndex =
    activeIntentSuggestionIndex.value >= 0 ? activeIntentSuggestionIndex.value : 0;
  const selected = intentSearchSuggestions.value[targetIndex];
  if (selected) {
    selectIntentSearchSuggestion(selected);
  }
};

//filter tags based on search query
const filteredTags = computed(() => {
  const normalizedQuery = normalizeSearchText(tagSearchQuery.value);
  if (!normalizedQuery) {
    return rawData.value;
  }

  const searchData = rawData.value.filter((tag) => {
    const tagText = String(tag ?? "");
    if (normalizeSearchText(tagText).includes(normalizedQuery)) {
      return true;
    }

    const patterns = intentPatternsByTag.value.get(tagText) || [];
    return patterns.some((pattern) =>
      normalizeSearchText(pattern).includes(normalizedQuery)
    );
  });
  return searchData;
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

  return query;
};

const persistListState = () => {
  try {
    sessionStorage.setItem(
      buildListStateStorageKey(),
      JSON.stringify({
        page: tagCurrentPage.value,
        search: tagSearchQuery.value,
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
  const nextPageQuery = typeof nextQuery.page === "string" ? nextQuery.page : "";
  const nextSearchQuery =
    typeof nextQuery.search === "string" ? nextQuery.search : "";

  if (
    currentPageQuery === nextPageQuery &&
    currentSearchQuery === nextSearchQuery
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

watch([tagCurrentPage, tagSearchQuery], () => {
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

useClickOutside(
  () => [intentSearchBoxRef],
  () => {
    isIntentSearchFocused.value = false;
    closeIntentSearchSuggestions();
  },
  {
    isActive: () => showIntentSearchSuggestions.value,
  }
);

// Functions to handle tag actions

function openTagModal(dbName, tagName = null) {
  router.push({
    name: "dataForm",
    params: {
      dbName,
      tag: tagName ?? undefined,
    },
    query: buildListQuery(),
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
