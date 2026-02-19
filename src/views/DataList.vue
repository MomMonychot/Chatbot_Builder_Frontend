<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">Fintech Center of the Secretariat General of FSA</p>
      </div>
    </header>

    <div class="fsa-layout">
      <aside class="left-nav" aria-label="Primary Navigation">
        <div class="sidebar-top">
          <nav class="nav-list">
            <button
              v-for="item in navItems"
              :key="item.id"
              type="button"
              class="nav-item"
              :class="{ active: activeNavItem === item.id }"
              @click="goTo(item.id)"
            >
              <span class="nav-icon" v-html="item.icon" />
              <span class="nav-label">{{ item.label }}</span>
            </button>
          </nav>
        </div>

        <button type="button" class="login-btn">Log In</button>
      </aside>

      <main class="feature-stage">
        <div class="main-container">
          <div class="content-wrapper">
            <div class="data-list-page">
              <div>
                <button @click="goBack()" class="back-btn">
                  <span class="icon-svg" v-html="backIconSVG"></span>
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
                <button
                  @click="openTagModal(dbName)"
                  class="primary-action-button"
                >
                  Add New Intent
                </button>
              </div>

              <div class="table-controls">
                <input
                  type="search"
                  v-model="tagSearchQuery"
                  class="search-input"
                  placeholder="Search tags by name..."
                />
              </div>

              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Intent</th>
                      <th style="width: 1%">&nbsp;</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(tag, index) in paginatedTags" :key="index">
                      <td>{{ tag }}</td>
                      <td class="table-actions">
                        <button
                          class="model-action-button"
                          @click="openTagModal(dbName, tag)"
                          :aria-label="`Edit ${tag}`"
                        >
                          <span class="icon-svg" v-html="pencilIconSVG"></span>
                        </button>
                        <button
                          class="model-action-button delete"
                          @click="handleDeleteTag(tag)"
                          :aria-label="`Delete ${tag}`"
                        >
                          <span class="icon-svg" v-html="trashIconSVG"></span>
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
                  <button
                    class="pagination-btn"
                    :disabled="tagCurrentPage === 1"
                    @click="goPrev"
                    aria-label="Previous page"
                  >
                    &lt;
                  </button>

                  <button
                    v-for="i in visiblePages"
                    :key="i"
                    class="pagination-btn"
                    :class="{ active: i === tagCurrentPage }"
                    @click="tagCurrentPage = i"
                    :aria-label="`Go to page ${i}`"
                    :aria-current="i === tagCurrentPage ? 'page' : 'false'"
                  >
                    {{ i }}
                  </button>

                  <button
                    class="pagination-btn"
                    :disabled="tagCurrentPage === totalPages"
                    @click="goNext"
                    aria-label="Next page"
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import axios from "axios";
import { useRouter, useRoute } from "vue-router";
import { useAppDialog } from "../composables/useAppDialog";
const router = useRouter();
const route = useRoute();
const { alertDialog, confirmDialog } = useAppDialog();

const navItems = [
  {
    id: "chat",
    label: "Chat",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
  {
    id: "data",
    label: "Data",
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M56 16V48C56 52.42 45.25 56 32 56C18.75 56 8 52.42 8 48V16" stroke="currentColor" stroke-width="3.6"></path><path d="M56 16C56 20.42 45.25 24 32 24C18.75 24 8 20.42 8 16C8 11.58 18.75 8 32 8C45.25 8 56 11.58 56 16Z" stroke="currentColor" stroke-width="3.6"></path><path d="M56 32C56 36.42 45.25 40 32 40C18.75 40 8 36.42 8 32" stroke="currentColor" stroke-width="3.6"></path></svg>`,
  },
  {
    id: "training",
    label: "Training",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 22V11M19 7V2M12 22V17M12 13V2M5 22V11M5 7V2M3 11H7M17 11H21M10 13H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
];

const activeNavItem = computed(() => {
  const segment = route.path.split("/")[1];
  if (segment === "" || segment === "data-list" || segment === "data-form") {
    return "data";
  }
  if (segment === "model") {
    return "training";
  }
  return segment;
});

const goTo = (itemId) => {
  if (itemId === "data") {
    router.push("/");
    return;
  }
  router.push(`/${itemId}`);
};

const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const backIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" viewBox="0 0 1024 1024" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"/></svg>`;
const dbName = String(route.params.name ?? "");
const dbDetail = ref({});
const rawData = ref([]);

const parsePositiveInt = (rawValue) => {
  const parsed = Number.parseInt(String(rawValue ?? "").trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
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
  const response = await axios.get(
    "https://welcome-bass-thankful.ngrok-free.app/datasets/" +
      dbName +
      "/intents/tags",
    {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    }
  );
  rawData.value = await response.data.data;

  const rawDB = await axios.get(
    "https://welcome-bass-thankful.ngrok-free.app/datasets/" + dbName,
    {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    }
  );
  dbDetail.value = await rawDB.data;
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
    const response = await axios.delete(
      "https://welcome-bass-thankful.ngrok-free.app/datasets/" +
        dbName +
        "/intents/" +
        tagName,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    );
    if (response.status === 404) {
      await alertDialog("Tag not found or already deleted.", {
        title: "Delete Intent",
        variant: "warning",
      });
    } else if (response.status === 200) {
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
    console.error("Failed to delete tag:", error);
    await alertDialog("Failed to delete tag. Please try again.", {
      title: "Delete Intent",
      variant: "error",
    });
  }
}
const goBack = () => {
  router.push("/");
};
</script>

<style scoped>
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

.data-list-page {
  min-height: 100%;
}

/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;

  padding-bottom: 1rem;
}



/* Action buttons */
.primary-action-button {
  background-color: #166534;
  color: white;
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}

.model-action-button {
  background: transparent;
  border: 1px solid #d1d5db;
  color: #374151;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  transition: background-color 0.15s ease, color 0.15s ease,
    border-color 0.15s ease;
}
.model-action-button .icon-svg {
  width: 1rem;
  height: 1rem;
}
.model-action-button:hover {
  background-color: #f3f4f6;
  border-color: lightblue;
  color: blue;
}
.model-action-button.delete:hover {
  background-color: #fef2f2;
  border-color: #fca5a5;
  color: #b91c1c;
}

/* Table controls */
.table-controls {
  margin-bottom: 1.5rem;
}
.search-input {
  width: 100%;
  max-width: 400px;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  background-color: #ffffff;
  color: #1f2937;
}
.search-input:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}

/* Table */
.table-responsive {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.data-table thead {
  background-color: #f3f4f6;
}
.data-table th,
.data-table td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}
.data-table th {
  font-weight: 600;
  color: #374151;
}
.data-table td {
  color: #4b5563;
}
.data-table tbody tr:hover {
  background-color: #f9fafb;
}
.table-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}
.table-actions .icon-svg {
  width: 1.125rem;
  height: 1.125rem;
}

/* Pagination */
.pagination-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #4b5563;
}
.pagination-buttons button {
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;
  margin-left: 0.25rem;
  min-width: 36px;
  text-align: center;
}
.pagination-buttons button:hover:not(:disabled):not(.active) {
  background-color: #f3f4f6;
}
.pagination-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.pagination-buttons button.active {
  background-color: #166534;
  border-color: #166534;
  color: white;
  font-weight: 600;
  cursor: default;
}
.description {
  margin: 20px 0px 30px;
}
.description-top {
  margin: 10px 0px 20px;
  color: black;
  font-size: 1.15rem;
  font-weight: 600;
}
.description-container {
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 20px;
}
@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .header-brand {
    width: 100%;
    justify-content: flex-start;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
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
    width: 68px;
    height: 68px;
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
  }
}
</style>
