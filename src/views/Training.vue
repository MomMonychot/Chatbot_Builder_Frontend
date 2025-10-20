<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="training-page">
        <div class="page-header">
          <h1>Training</h1>
        </div>

        <!-- Status Message -->
        <div
          v-if="statusMessage"
          :class="['training-status-message', statusType]"
          v-html="statusMessage"
        >
        </div>

        <!-- If training in progress -->
        <div v-if="currentSession">
          <div class="training-in-progress-card">
            <h2>Training in Progress <span class="spinner"></span></h2>
            <div class="training-progress-info">
              <p><strong>Model:</strong> {{ currentSession.modelName }}</p>
              <p><strong>Dataset:</strong> {{ currentSession.datasetName }}</p>
              <!-- <p><strong>Time Elapsed:</strong> {{ elapsedTime }}s</p> -->
            </div>
          </div>
        </div>

        <!-- If not training -->
        <div v-else>
          <button class="primary-action-button" @click="showModal = true">
            Start New Training
          </button>
        </div>

        <!-- Trained Models -->
        <div class="trained-models-header">
          <h2>Trained Models</h2>
        </div>
        <div v-if="isLoading" class="skeleton-container">
          <div v-for="n in 3" :key="n" class="skeleton-card">
            <div class="skeleton-line title"></div>
            <div class="skeleton-line text"></div>
            <div class="skeleton-line text short"></div>
            <div class="skeleton-line text"></div>
          </div>
        </div>
        <div v-else>
          <div
            v-if="trainedModels.length === 0"
            class="empty-trained-models-message"
          >
            No models trained yet. Start a new training session to begin.
          </div>
          <div class="trained-models-grid">
            <div
              v-for="model in trainedModels"
              :key="model.model_id"
              class="trained-model-card"
              tabindex="0"
              @click="goToModelDetail(model.model_id)"
              @keydown.enter="goToModelDetail(model.model_id)"
              @keydown.space.prevent="goToModelDetail(model.model_id)"
            >
              <h3 v-if="model.display_name">{{ model.display_name }}</h3>
              <h3 v-else>{{ model.model_type }} {{ model.model_id }}</h3>
              <p>
                <strong>Trained at:</strong>
                {{ new Date(model.updated_at).toLocaleString() }}<br />
                <strong>Dataset:</strong> {{ model.dataset_name }}<br />
                <strong>Items:</strong> {{ model.intent_count }}
              </p>
              <div class="trained-model-actions">
                <button
                  class="model-action-button delete"
                  @click.stop="deleteModel(model)"
                >
                  <span v-html="trashIconSVG"></span>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal -->
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal-content">
            <div class="modal-header">
              <h2>Start New Training</h2>
            </div>
            <div class="modal-body">
              <div class="form-group">
                <label>Model Name</label>
                <input
                  v-model="modelName"
                  class="form-input"
                  placeholder="Set a name for your model"
                />
              </div>
              <div class="form-group">
                <label>Select Dataset</label>
                <select v-model="selectedDataset" class="form-select">
                  <option value="">-- Please select a dataset --</option>
                  <option v-for="d in datasets" :key="d.id" :value="d.id">
                    {{ d.name }}
                  </option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button class="secondary-action-button" @click="closeModal">
                Cancel
              </button>
              <button class="primary-action-button" @click="startTraining">
                Start Training
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import axios from "axios";
import { ref, reactive, computed, onUnmounted, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// --- MOCK DATA ---
const datasets = ref([]);
const trainedModels = ref([]);
const currentSession = ref(null);
const statusMessage = ref("");
const statusType = ref("");
const showModal = ref(false);
const modelName = ref("");
const selectedDataset = ref("");
const isLoading = ref(true);

// const intervalId = ref(null);
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;

//get model from server

onMounted(() => {
  // fetching trained models from an API
  axios
    .get(
      "https://welcome-bass-thankful.ngrok-free.app/models/?fetch_full=false",
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    )
    .then((response) => {
      trainedModels.value = response.data;
      isLoading.value = false;
    })
    .catch((error) => {
      console.error("Error fetching trained models:", error);
      updateStatus("Failed to load trained models.", "info");
    });

  //fetching datasets from an API
  axios
    .get("https://welcome-bass-thankful.ngrok-free.app/datasets/", {
      headers: {
        "ngrok-skip-browser-warning": true,
        withCredentials: true,
      },
    })
    .then((response) => {
      datasets.value = response.data.data;
    })
    .catch((error) => {
      console.error("Error fetching datasets:", error);
      updateStatus("Failed to load datasets.", "info");
    });
});

// --- Timer ---

function closeModal() {
  showModal.value = false;
  modelName.value = "";
  selectedDataset.value = "";
}


function startTraining() {
  if (!modelName.value || !selectedDataset.value) {
    alert("Please provide a model name and select a dataset.");
    return;
  }

  const dataset = datasets.value.find((d) => d.id === selectedDataset.value);

  currentSession.value = {
    modelName: modelName.value,
    datasetName: dataset.name,
    // startTime: Date.now(),
  };
  closeModal();  
  
  axios
    .post(
      "https://welcome-bass-thankful.ngrok-free.app/train-intent/",
      {
        dataset_name: currentSession.value.datasetName,
        display_name: currentSession.value.modelName,

        classifier: "sgdclassifier",
        oversampler: "smote",
        parameters: {
          "classifier": {
            "loss": "log_loss",
            "n_jobs": -1,
            "random_state": 42,
            "early_stopping": true
          },
          "oversampler": {
            "k_neighbors": 1,
            "random_state": 42,
            "sampling_strategy": "auto"
          }
        },
        version: "1.0.0",
        description: "model trained with " + dataset.name,
      },
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    )
    .then((response) => {
      updateStatus(
        `Successfully started training model: "${currentSession.value.datasetName}"
        <br>Task ID: ${response.data.task_id}
        `,
        "success"
      );
      // Start polling every 30 seconds
      checkTrainingStatus(response.data.task_id);

    })
    .catch((error) => {
      console.error("Error starting training:", error);
      updateStatus(`Failed to start training for "${currentSession.value.datasetName}".
      `, "error");
      currentSession.value = null;
    });
  
}

function checkTrainingStatus(taskId) {
  
  const pollingInterval = 5000; // 30 seconds

  const intervalId = setInterval(() => {
    console.log("Starting to poll training status for task ID:", taskId);

    updateStatus(`Training status check`, "infor");
    axios
      .get(
        `https://welcome-bass-thankful.ngrok-free.app/train-intent/status/${taskId}`,
        {
          headers: {
            "ngrok-skip-browser-warning": true,
            withCredentials: true,
          },
        }
      )
      .then((response) => {
        const status = response.data.status;
        if (status === "SUCCESS") {
          updateStatus(`Training completed for task ID: ${taskId}`, "success");
          clearInterval(intervalId);
          // Refresh the trained models list
          currentSession.value = null;
          setTimeout(() => (window.location.reload()), 5000);
          
        }
        else if (status === "PENDING") {
          updateStatus(`Training status for task ID ${taskId}: ${status}`);
        }
        else if (status === "FAILURE") {
          updateStatus(`Training failed for task ID: ${taskId}
          <br>Error Details: ${response.data.error}
          `, "error");
          clearInterval(intervalId);
          currentSession.value = null;
        } else {
          updateStatus(`Training status for task ID ${taskId}: ${status}`);
          clearInterval(intervalId);
          currentSession.value = null;
        } 
        
      })
      .catch((error) => {
        console.error("Error fetching training status:", error);
        updateStatus(`Error fetching training status for task ID: ${taskId}`, "error");
        clearInterval(intervalId);
        currentSession.value = null;
      });
  }, pollingInterval);
}

function deleteModel(model) {
  const modelName = model.display_name
    ? model.display_name
    : `${model.model_type} ${model.model_id}`;

  if (confirm(`Are you sure you want to delete "${modelName}"?`)) {
    axios
      .delete(
        `https://welcome-bass-thankful.ngrok-free.app/models/${model.model_id}/`,
        {
          headers: {
            "ngrok-skip-browser-warning": true,
            withCredentials: true,
          },
        }
      )
      .then(() => {
        trainedModels.value = trainedModels.value.filter(
          (m) => m.model_id !== model.model_id
        );
        updateStatus(`Model "${modelName}" deleted.`, "info");
      })
      .catch((error) => {
        console.error("Error deleting model:", error);
        updateStatus(`Failed to delete model "${modelName}".`, "error");
      });
  }
}

function updateStatus(msg, type = "info") {
  statusMessage.value = msg;
  statusType.value = type;
  setTimeout(() => (statusMessage.value = ""), 10000);
}

function goToModelDetail(modelId) {
  router.push(`/model/${modelId}`);
}

// onUnmounted(() => clearInterval(intervalId.value));
</script>
<style scoped>
/* Spinner Animation */
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 3px solid rgba(22, 101, 52, 0.2); /* Light green */
  border-top-color: #166534; /* Dark Green */
  animation: spin 0.9s linear infinite;
  vertical-align: middle;
  margin-left: 0.75rem;
}
/* Training Page Specific Styles */
.training-status-message {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  border: 1px solid transparent;
  margin-bottom: 10px;
}
.training-status-message.success {
  background-color: #f0fdf4;
  color: #14532d;
  border-color: #bbf7d0;
}
.training-status-message.info {
  background-color: #eff6ff;
  color: #1e40af;
  border-color: #bfdbfe;
}
.training-status-message.error {
  background-color: #fef2f2;
  color: #991b1b;
  border-color: #fecaca;
}
.training-in-progress-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  margin-bottom: 2rem;
}
.training-in-progress-card h2 {
  margin-top: 0;
  margin-bottom: 1rem;
}
.training-progress-info {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1.5rem;
  align-items: center;
  margin-bottom: 1.25rem;
  font-size: 0.95rem;
}
.training-progress-info p {
  margin: 0;
}
.training-progress-info strong {
  color: #1f2937;
}

.trained-models-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2.5rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #d1d5db;
}
.trained-models-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #166534;
  margin: 0;
}
.trained-models-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}
.trained-model-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.25rem;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease,
    border-color 0.15s ease;
}
.trained-model-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  border-color: #a7f3d0;
}
.trained-model-card h3 {
  font-size: 1.05rem;
  font-weight: 600;
  color: #166534;
  margin: 0 0 0.25rem 0;
  word-break: break-all;
}
.trained-model-card p {
  font-size: 0.85rem;
  color: #4b5563;
  margin: 0.1rem 0;
  line-height: 1.3;
  flex-grow: 1;
}
.trained-model-card p strong {
  color: #374151;
}
.trained-model-actions {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  border-top: 1px solid #e5e7eb;
}
.empty-trained-models-message {
  font-style: italic;
  color: #6b7280;
  text-align: center;
  padding: 2rem;
  background-color: #f9fafb;
  border: 1px dashed #e5e7eb;
  border-radius: 0.5rem;
  grid-column: 1 / -1; /* Make it span all columns if grid is empty */
} /* Training Modal Styles */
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
  background-color: white;
  border-radius: 0.5rem;
  padding: 1.5rem 2rem;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
.modal-header {
  margin-bottom: 1.5rem;
}
.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
}
.modal-body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.modal-footer {
  margin-top: 1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* Page Header & General Button Styles */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e5e7eb; /* A light grey underline */
  padding-bottom: 1rem;
}

/* Button styles used within the header and elsewhere */
.primary-action-button,
.secondary-action-button,
.danger-action-button {
  background-color: #166534; /* Default to primary green */
  color: white;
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

.form-input,
.form-select {
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  box-sizing: border-box;
  background-color: #ffffff;
  color: #1f2937;
}
.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #166534; /* Green focus ring */
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
} /* Data Table Styles */
.table-responsive {
  overflow-x: auto;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}
.data-table thead {
  background-color: #f3f4f6; /* Light grey table header */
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
.data-table tbody tr:hover {
  background-color: #f9fafb; /* Subtle hover effect for rows */
} /* Pagination Styles */
.pagination-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #4b5563;
}
.pagination-buttons {
  display: flex;
  gap: 0.25rem;
}
.pagination-buttons button {
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  color: #374151;
  padding: 0.375rem 0.75rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.pagination-buttons button:hover:not(:disabled):not(.active) {
  background-color: #f3f4f6;
}
.pagination-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.pagination-buttons button.active {
  background-color: #166534; /* Green for the active page */
  border-color: #166534;
  color: white;
  font-weight: 600;
}
.skeleton-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}
</style>
