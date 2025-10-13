<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="header">
        <h1>Dataset</h1>
        <div class="btn-container">
          <button
            id="add-new-dataset-btn"
            class="add-dataset-button green-700"
            aria-label="Add new dataset"
            @click="addnewDataset"
          >
            Add New Dataset
          </button>
        </div>
      </div>
      <div>
        <div v-if="isLoading" class="dataset-grid-container">
          <div v-for="n in 3" :key="n" class="skeleton-card">
            <div class="skeleton-line title"></div>
            <div class="skeleton-line text"></div>
            <div class="skeleton-line text short"></div>
            <div class="skeleton-line text"></div>
          </div>
        </div>
        <div v-else class="dataset-grid-container">
          <a
            v-for="(data, index) in datasets"
            :key="index"
            @click="goPageDetail(data.name)"
            class="dataset-card"
            role="article"
            :aria-labelledby="`dataset-name-${data.id}`"
          >
            <h3 :id="`dataset-name-${data.id}`">{{ data.name }}</h3>
            <p><strong>Number of Intent:</strong> {{ data.intent_count }}</p>
            <p>
              <strong>Date:</strong>
              {{ new Date(data.last_update).toLocaleDateString() }}
            </p>
            <p><strong>Last Update:</strong> {{ data.last_update_human }}</p>
            <div class="card-actions">
              <button
                class="model-action-button"
                @click.stop="openEditModal(data)"
              >
                <span class="icon-svg" v-html="pencilIconSVG"></span>
              </button>
              <button
                class="model-action-button delete"
                @click.stop="handleDeleteDataset(data.name)"
              >
                <span class="icon-svg" v-html="trashIconSVG"></span>
              </button>
            </div>
          </a>
        </div>
      </div>

      <div v-if="isModalVisible" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <h2>{{ editingDataset ? "Edit Dataset" : "Add New Dataset" }}</h2>
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="datasetName"
                >Dataset Name <span style="color: red">*</span></label
              >
              <input
                id="datasetName"
                v-model="newDatasetName"
                type="text"
                required
                placeholder="Enter dataset name"
              />
            </div>
            <div class="form-group">
              <label for="datasetDescription"
                >Description <span style="color: red">*</span></label
              >
              <textarea
                id="datasetDescription"
                v-model="newDatasetDescription"
                rows="4"
                placeholder="Enter a brief description"
                required
              ></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" class="cancel-btn" @click="closeModal">
                Cancel
              </button>
              <button
                type="submit"
                class="submit-btn green-700"
                :disabled="isSubmitting"
              >
                <span v-if="isSubmitting">Saving...</span>
                <span v-else>{{ editingDataset ? "Update" : "Create" }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import axios from "axios";
import { ref, onMounted } from "vue";
const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;

const isModalVisible = ref(false);
const newDatasetName = ref("");
const newDatasetDescription = ref("");
const editingDataset = ref(null);
const datasets = ref([]);
const isSubmitting = ref(false);
const isLoading = ref(true);

onMounted(async () => {
  const response = await axios.get(
    "https://welcome-bass-thankful.ngrok-free.app/datasets",
    {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    }
  );
  datasets.value = response.data.data;
  isLoading.value = false;
});

const router = useRouter();

function openModal() {
  isModalVisible.value = true;
}
function addnewDataset() {
  editingDataset.value = false;
  openModal();
}

function closeModal() {
  isModalVisible.value = false;
  // Reset form fields
  newDatasetName.value = "";
  newDatasetDescription.value = "";
}

function handleDeleteDataset(dbName) {
  if (confirm("Are you sure you want to delete this dataset?")) {
    axios.delete(
      `https://welcome-bass-thankful.ngrok-free.app/datasets/${dbName}`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    );
    alert("Dataset deleted successfully!");
    datasets.value = datasets.value.filter((d) => d.name !== dbName);
  }
}

function openEditModal(dataset) {
  // Set the item to be edited
  editingDataset.value = dataset;

  // Pre-fill the form fields with the dataset's current data
  newDatasetName.value = dataset.name;
  // Assuming a description might exist or you want to add one
  newDatasetDescription.value = dataset.description || "";

  // Open the modal
  openModal();
}

async function handleSubmit() {
  if (isSubmitting.value) return; // Prevent multiple submissions
  if (!newDatasetName.value) {
    alert("Dataset name is required.");
    return;
  }

  isSubmitting.value = true;

  // Check if we are in "edit" mode
  if (editingDataset.value) {
    // // Find the dataset in the array and update it
    // const index = datasets.value.findIndex(
    //   (d) => d.id === editingDataset.value.id
    // );
    // if (index !== -1) {
    //   datasets.value[index].name = newDatasetName.value;
    //   datasets.value[index].description = newDatasetDescription.value;
    //   datasets.value[index].last_update = new Date().toISOString();
    //   datasets.value[index].last_update_human = "Just now";
    // }
    await axios.put(
      `https://welcome-bass-thankful.ngrok-free.app/datasets/${editingDataset.value.name}`,
      {
        name: newDatasetName.value,
        description: newDatasetDescription.value,
      },
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    );
    alert("Dataset updated successfully!");
    window.location.reload();
  } else {
    // Create a new dataset
    await axios.post(
      "https://welcome-bass-thankful.ngrok-free.app/datasets",
      {
        name: newDatasetName.value,
        description: newDatasetDescription.value,
      },
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    );
    alert("Dataset created successfully!");
    window.location.reload();
  }
}

function goPageDetail(name) {
  router.push("/data-list/" + name);
}
</script>

<style scoped>
.main-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 2rem;
  box-sizing: border-box;
}
.header {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20px;
}
h1 {
  text-align: left;
}
.add-dataset-button {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  display: inline-block;
}
.add-dataset-button:hover {
  background-color: #15803d;
}

.dataset-grid-container {
  flex-grow: 1;
  overflow-y: auto;
  padding-right: 10px;
  padding: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}
.dataset-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.2s ease-in-out;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  text-decoration: none;
  color: inherit;
}
.dataset-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.07),
    0 4px 6px -2px rgba(0, 0, 0, 0.04);
  transform: scale(1.03);
}
.dataset-card h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: #166534;
  margin-top: 0;
  margin-bottom: 0.5rem;
}
.dataset-card p {
  font-size: 0.875rem;
  color: #4b5563;
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
  line-height: 1.4;
}
.dataset-card p strong {
  color: #374151;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content {
  background-color: #ffffff;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1),
    0 8px 10px -6px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 500px;
}
.modal-content h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #111827;
}
.form-group {
  margin-bottom: 1rem;
}
.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}
.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  box-sizing: border-box; /* Important for padding and width */
}
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #16a34a;
  box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}
.cancel-btn,
.submit-btn {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
}
.cancel-btn {
  background-color: #e5e7eb;
  color: #374151;
}
.cancel-btn:hover {
  background-color: #d1d5db;
}
.card-actions {
  margin-top: auto; /* Pushes the buttons to the bottom of the card */
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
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
.green-700:disabled {
  background-color: #38a05ece !important;
  box-shadow: none;
  cursor: not-allowed;
}
.skeleton-card {
  /* Mimic the real card's styling */
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05),
    0 2px 4px -1px rgba(0, 0, 0, 0.03);
}

.skeleton-line {
  background-color: #e5e7eb; /* A light gray */
  border-radius: 0.25rem;
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  margin-bottom: 0.75rem;
}

.skeleton-line.title {
  height: 1.25rem; /* Matches h3 font size */
  width: 60%;
  margin-bottom: 1rem;
}

.skeleton-line.text {
  height: 0.875rem; /* Matches p font size */
  width: 90%;
}

.skeleton-line.text.short {
  width: 75%;
}

/* The pulsing animation */
@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}
</style>
