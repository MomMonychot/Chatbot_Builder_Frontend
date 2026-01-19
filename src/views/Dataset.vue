<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="header">
        <h1>Dataset</h1>
        <div class="btn-container" style="display:flex;">
          <button class="model-action-button action" @click.stop="handleImportDataset()" style="margin-right: 10px;">
            Import <span class="icon-svg" v-html="importSVG"></span>
          </button>
          <input type="file" id="datasetFileInput" style="display: none" />
          <button id="add-new-dataset-btn" class="add-dataset-button green-700" aria-label="Add new dataset"
            @click="addnewDataset">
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
          <div v-if="datasets.length === 0" class="empty-trained-models-message">
            No dataset yet. Start create a new dataset to begin.
          </div>

          <a v-for="(data, index) in datasets" :key="index" @click="goPageDetail(data.name)" class="dataset-card"
            role="article" :aria-labelledby="`dataset-name-${data.id}`">
            <h3 :id="`dataset-name-${data.id}`">{{ data.name }}</h3>
            <p><strong>Number of Intent:</strong> {{ data.intent_count }}</p>
            <p>
              <strong>Date:</strong>
              {{ new Date(data.last_update).toLocaleDateString() }}
            </p>
            <p><strong>Last Update:</strong> {{ data.last_update_human }}</p>
            <div>
              <div class="card-actions">
                <!-- edit -->
                <button class="model-action-button" @click.stop="openEditModal(data)">
                  <span class="icon-svg" v-html="pencilIconSVG"></span>
                </button>
                <!-- delete -->
                <button class="model-action-button delete" @click.stop="handleDeleteDataset(data.name)">
                  <span class="icon-svg" v-html="trashIconSVG"></span>
                </button>
                <!-- more action -->
                <button class="model-action-button action" @click.stop="showAction(data.id)">
                  <span class="icon-svg" v-html="threeDotSVG"></span>
                </button>

              </div>
              <div v-if="activeActionId === data.id" class="action-pannel">
                <button class="model-action-button action" @click.stop="handleDuplicateDataset(data.name)">
                  Duplicate <span class="icon-svg" v-html="duplicatSVG"></span>
                </button>
                <button class="model-action-button action" @click.stop="handleExportDataset(data.name)">
                  Export <span class="icon-svg" v-html="exportSVG"></span>
                </button>
              </div>
            </div>
          </a>

        </div>
      </div>

      <div v-if="isModalVisible" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content">
          <h2>{{ editingDataset ? "Edit Dataset" : "Add New Dataset" }}</h2>
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="datasetName">Dataset Name <span style="color: red">*</span></label>
              <input id="datasetName" v-model="newDatasetName" type="text" required placeholder="Enter dataset name" />
            </div>
            <div class="form-group">
              <label for="datasetDescription">Description <span style="color: red">*</span></label>
              <textarea id="datasetDescription" v-model="newDatasetDescription" rows="4"
                placeholder="Enter a brief description" required></textarea>
            </div>
            <div class="modal-actions">
              <button type="button" class="cancel-btn" @click="closeModal">
                Cancel
              </button>
              <button type="submit" class="submit-btn green-700" :disabled="isSubmitting">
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
const threeDotSVG = `<svg fill="#000000" viewBox="0 0 32 32" enable-background="new 0 0 32 32" id="Glyph" version="1.1" xml:space="preserve" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><g id="SVGRepo_iconCarrier"><path d="M13,16c0,1.654,1.346,3,3,3s3-1.346,3-3s-1.346-3-3-3S13,14.346,13,16z" id="XMLID_294_"></path><path d="M13,26c0,1.654,1.346,3,3,3s3-1.346,3-3s-1.346-3-3-3S13,24.346,13,26z" id="XMLID_295_"></path><path d="M13,6c0,1.654,1.346,3,3,3s3-1.346,3-3s-1.346-3-3-3S13,4.346,13,6z" id="XMLID_297_"></path></g></svg>`
const pencilIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>`;
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const duplicatSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M6 11C6 8.17157 6 6.75736 6.87868 5.87868C7.75736 5 9.17157 5 12 5H15C17.8284 5 19.2426 5 20.1213 5.87868C21 6.75736 21 8.17157 21 11V16C21 18.8284 21 20.2426 20.1213 21.1213C19.2426 22 17.8284 22 15 22H12C9.17157 22 7.75736 22 6.87868 21.1213C6 20.2426 6 18.8284 6 16V11Z" stroke="#1C274C" stroke-width="1.5"></path> <path d="M6 19C4.34315 19 3 17.6569 3 16V10C3 6.22876 3 4.34315 4.17157 3.17157C5.34315 2 7.22876 2 11 2H15C16.6569 2 18 3.34315 18 5" stroke="#1C274C" stroke-width="1.5"></path> </g></svg>`
const exportSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M17 17H17.01M17.4 14H18C18.9319 14 19.3978 14 19.7654 14.1522C20.2554 14.3552 20.6448 14.7446 20.8478 15.2346C21 15.6022 21 16.0681 21 17C21 17.9319 21 18.3978 20.8478 18.7654C20.6448 19.2554 20.2554 19.6448 19.7654 19.8478C19.3978 20 18.9319 20 18 20H6C5.06812 20 4.60218 20 4.23463 19.8478C3.74458 19.6448 3.35523 19.2554 3.15224 18.7654C3 18.3978 3 17.9319 3 17C3 16.0681 3 15.6022 3.15224 15.2346C3.35523 14.7446 3.74458 14.3552 4.23463 14.1522C4.60218 14 5.06812 14 6 14H6.6M12 15V4M12 15L9 12M12 15L15 12" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`
const importSVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_iconCarrier"> <path d="M22 2L13.8 10.2" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M13 6.17004V11H17.83" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M11 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22H15C20 22 22 20 22 15V13" stroke="#292D32" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path> </g></svg>`

const isModalVisible = ref(false);
const newDatasetName = ref("");
const newDatasetDescription = ref("");
const editingDataset = ref(null);
const datasets = ref([]);
const isSubmitting = ref(false);
const isLoading = ref(true);
const activeActionId = ref(null);

onMounted(() => {
  axios
    .get("https://welcome-bass-thankful.ngrok-free.app/datasets", {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    })
    .then((response) => {
      datasets.value = response.data.data;
      isLoading.value = false;
    })
    .catch((error) => {
      console.error("Error fetching datasets:", error);
      isLoading.value = false;
    });
});

const router = useRouter();

function showAction(id) {
  activeActionId.value =
    activeActionId.value === id ? null : id;
}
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
async function handleDuplicateDataset(dbName) {
  if (confirm("Are you sure you want to duplicate this dataset?")) {
    await axios.post(
      `https://welcome-bass-thankful.ngrok-free.app/datasets/` + dbName + `/duplicate`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    ).then((res) => {
      if (res.status === 201) {
        alert("Dataset duplicated successfully!");
        window.location.reload();
      }
      else {
        alert("Dataset duplicated failed!", res.data.message);
      }
    });
  }
}

async function handleExportDataset(dbName) {
  if (confirm("Are you sure you want to export this dataset?")) {
    await axios.get(
      `https://welcome-bass-thankful.ngrok-free.app/datasets/` + dbName + `/export`,
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
          responseType: "application/json",
        },
      }
    ).then((res) => {
      const jsonData = JSON.stringify(res.data);
      const blob = new Blob([jsonData], {
        type: "application/json",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${dbName}.json`; // filename
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    });
  }
}
async function handleImportDataset() {
  if (confirm("Are you sure you want to import this dataset?")) {
    // let user choose file
    const fileInput = document.getElementById("datasetFileInput");
    fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append("file", file);
      formData.append("dataset_name", file.name);
      try {
        const res = await axios.post(
          "https://welcome-bass-thankful.ngrok-free.app/datasets/import",
          formData,
          {
            headers: {
              "ngrok-skip-browser-warning": true,
              "Content-Type": "multipart/form-data",
            },
            withCredentials: true,
          }
        );

        if (res.status === 201) {
          alert("Dataset imported successfully!");
          window.location.reload();
        } else {
          alert("Dataset import failed! Uploaded file is not valid JSON.");
        }
      } catch (err) {
        alert("Dataset import failed! Uploaded file is not valid JSON.");
        console.error(err);
      }
    }
  }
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
  overflow-y: auto;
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
  /* transform: scale(1.03); */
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

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  box-sizing: border-box;
  /* Important for padding and width */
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
  margin-top: auto;
  /* Pushes the buttons to the bottom of the card */
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.green-700:disabled {
  background-color: #38a05ece !important;
  box-shadow: none;
  cursor: not-allowed;
}

.model-action-button {
  display: flex !important;
  justify-content: space-between;
}

.action-pannel {
  display: grid;
  padding-top: 10px;
}
</style>
