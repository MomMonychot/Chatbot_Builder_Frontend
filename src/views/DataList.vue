<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="">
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
      <!-- Header -->
      <div class="page-header">
        <p class="description-top">Intents Management:</p>
        <button
          @click="openTagModal(dbDetail.name)"
          class="primary-action-button"
        >
          Add New Intent
        </button>
      </div>

      <!-- Search -->
      <div class="table-controls">
        <input
          type="search"
          v-model="tagSearchQuery"
          class="search-input"
          placeholder="Search tags by name..."
        />
      </div>

      <!-- Table -->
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
                  @click="openTagModal(dbDetail.name, tag)"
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

      <!-- Pagination -->
      <div id="tag-pagination-controls" class="pagination-controls">
        <span>
          Showing {{ startItem }} to {{ endItem }} of
          {{ filteredTags.length }} results
        </span>

        <div class="pagination-buttons" v-if="totalPages > 1">
          <!-- Previous -->
          <button
            class="pagination-btn"
            :disabled="tagCurrentPage === 1"
            @click="goPrev"
            aria-label="Previous page"
          >
            &lt;
          </button>

          <!-- Page Numbers -->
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

          <!-- Next -->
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

      <!-- end -->
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useRouter, useRoute } from "vue-router";
const router = useRouter();
const route = useRoute();
const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const backIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="#000000" viewBox="0 0 1024 1024" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"/></svg>`;
const dbName = route.params.name;
const dbDetail = ref({});
const rawData = ref([]);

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
const tagCurrentPage = ref(1);
const maxVisiblePages = 3;
const tagSearchQuery = ref("");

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

// Functions to handle tag actions

function openTagModal(dbName, tagName = null) {
  if (tagName != null) {
    //redirect to edit tag
    router.push("/data-form/" + dbName + "/" + tagName);
  } else {
    // redirect to create new tag
    router.push("/data-form" + "/" + dbName);
  }
}
async function handleDeleteTag(tagName) {
  if (window.confirm(`Are you sure you want to delete the tag "${tagName}"?`)) {
    // Call backend API to delete tag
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
    if (response.status === 404) alert("Tag not found or already deleted.");
    else if (response.status === 200) {
      alert(response.data.message);
      // Optionally, refresh the page or update the list
      // window.location.reload();
      rawData.value = rawData.value.filter((d) => d !== tagName);
      console.log(rawData.value);
    } else alert("Failed to delete tag. Please try again.");
  }
}
const goBack = () => {
  router.push("/");
};
</script>

<style scoped>
/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;

  padding-bottom: 1rem;
}
.page-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827;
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
.primary-action-button:hover {
  background-color: #15803d;
}
.back-btn {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  background-color: #e5e7eb;
  color: #374151;
  display: flex;
  align-items: center;
}
.back-btn:hover {
  background-color: #d1d5db;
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
.main-container {
  height: auto;
}
</style>
