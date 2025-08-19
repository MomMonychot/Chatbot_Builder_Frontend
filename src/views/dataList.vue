<template>
  <div class="main-container">
    <div class="content-wrapper">
      <!-- Header -->
      <div class="page-header">
        <h1>Manage Tags</h1>
        <button @click="openTagModal()" class="primary-action-button">
          Add New Tag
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
              <th>Tag Name</th>
              <th style="width: 1%">&nbsp;</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(tag,index) in paginatedTags" :key="index">
              <td>{{ tag }}</td>
              <td class="table-actions">
                <button
                  class="model-action-button"
                  @click="openTagModal(index)"
                  :aria-label="`Edit ${tag}`"
                >
                  <span class="icon-svg" v-html="pencilIconSVG"></span>
                </button>
                <button
                  class="model-action-button delete"
                  @click="handleDeleteTag(index, tag)"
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
          <button
            v-for="i in totalPages"
            :key="i"
            :class="{ active: i === tagCurrentPage }"
            @click="tagCurrentPage = i"
            :aria-label="`Go to page ${i}`"
            :aria-current="i === tagCurrentPage ? 'page' : null"
          >
            {{ i }}
          </button>
        </div>
      </div>

      <!-- Modal -->
      <div
        v-if="isModalOpen"
        id="tag-modal"
        class="modal-overlay"
        @click.self="closeTagModal"
      >
        <div class="modal-content">
          <div class="modal-header">
            <h2>{{ modalTitle }}</h2>
            <button
              @click="closeTagModal"
              class="modal-close-button"
              aria-label="Close dialog"
            >
              &times;
            </button>
          </div>
          <div class="modal-body">
            <label for="tag-name-input">Tag Name:</label>
            <input
              type="text"
              id="tag-name-input"
              v-model="tagNameInput"
              placeholder="Enter a tag name"
            />
          </div>
          <div class="modal-footer">
            <button @click="closeTagModal" class="cancel-button">Cancel</button>
            <button @click="handleSaveTag" class="save-button">Save</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed ,onMounted} from "vue";
import axios from "axios";
const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;


const rawData = ref([]);
// Fetch tags from the backend
onMounted(async () => {
    const response = await axios.get("https://welcome-bass-thankful.ngrok-free.app/intents/tags",
    {
      withCredentials: true, //need for backend
      headers: {
        Accept: "application/json",
      },
    }
  );
  rawData.value = await response.data.data;
});

// handle search and paging
const tagSearchQuery = ref("");
const filteredTags = computed(() =>
  rawData.value.filter((tag) =>
    tag.toLowerCase().includes(tagSearchQuery.value.toLowerCase())
  )
);

const tagsPerPage = 10;
const totalPages = computed(() =>{
    return Math.ceil(filteredTags.value.length / tagsPerPage);
});
const tagCurrentPage = ref(1);
const startIndex = computed(() => (tagCurrentPage.value - 1) * tagsPerPage);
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


const isModalOpen = ref(false);
const modalTitle = ref("");
const tagNameInput = ref("");
const editingTagId = ref("");

function openTagModal(tagId = null) {
  if (tagId!=null) {
    modalTitle.value = "Edit Tag";
    tagNameInput.value = rawData.value[tagId];
    editingTagId.value = tagId;
  } else {
    modalTitle.value = "Add New Tag";
    tagNameInput.value = "";
    editingTagId.value = "";
  }
  isModalOpen.value = true;
}

function closeTagModal() {
  isModalOpen.value = false;
}

function handleSaveTag() {
  const name = tagNameInput.value.trim();
  if (!name) {
    alert("Tag name cannot be empty.");
    return;
  }
  if (editingTagId.value!== "") {
    const tag = rawData.value[editingTagId.value];
    if (tag) rawData.value[editingTagId.value] = name; //if tag exists, update it
  } else {
    rawData.value.push(name);//if no tag, add it
  }
  closeTagModal();
}

function handleDeleteTag(tagId, tagName) {
  if (window.confirm(`Are you sure you want to delete the tag "${tagName}"?`)) {
    rawData.value = rawData.value.filter((t) => t !== tagName);
  }
}
</script>

<style scoped>
/* Header */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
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
  color:blue;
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

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(17, 24, 39, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}
.modal-content {
  background-color: #ffffff;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #166534;
}
.modal-close-button {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6b7280;
  padding: 0;
  line-height: 1;
}
.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}
.modal-body label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #374151;
}
.modal-body input {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.95rem;
  box-sizing: border-box;
  background-color: #ffffff;
  color: #1f2937;
}
.modal-body input:focus {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
}
.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  background-color: #f9fafb;
}
.modal-footer button {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: 1px solid transparent;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}
.modal-footer .save-button {
  background-color: #166534;
  color: white;
}
.modal-footer .save-button:hover {
  background-color: #15803d;
}
.modal-footer .cancel-button {
  background-color: #ffffff;
  color: #374151;
  border-color: #d1d5db;
}
.modal-footer .cancel-button:hover {
  background-color: #f3f4f6;
}
</style>
