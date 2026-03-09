<template>
  <AppShell>
      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="data-list-page">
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
                <input type="search" v-model="tagSearchQuery" class="search-input"
                  placeholder="Search tags by name..." />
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
import {
  deleteDatasetIntentByTagApi,
  fetchDatasetByNameApi,
  fetchDatasetIntentTagsApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import { parsePositiveInt } from "../composables/numberParsing";
import { useAppDialog } from "../composables/useAppDialog";
const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();

const dbName = String(route.params.name ?? "");
const dbDetail = ref({});
const rawData = ref([]);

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
    rawData.value = tagResponse?.data?.data || [];
    dbDetail.value = datasetResponse?.data || {};
  } catch (error) {
    rawData.value = [];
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

//filter tags based on search query
const filteredTags = computed(() => {
  const searchData = rawData.value.filter((tag) =>
    tag.toLowerCase().includes(tagSearchQuery.value.toLowerCase())
  );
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
});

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
