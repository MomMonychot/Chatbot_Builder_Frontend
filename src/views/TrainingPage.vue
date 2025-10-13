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
        >
          {{ statusMessage }}
        </div>

        <!-- If training in progress -->
        <div v-if="currentSession">
          <div class="training-in-progress-card">
            <h2>Training in Progress <span class="spinner"></span></h2>
            <div class="training-progress-info">
              <p><strong>Model:</strong> {{ currentSession.modelName }}</p>
              <p><strong>Dataset:</strong> {{ currentSession.datasetName }}</p>
              <p><strong>Time Elapsed:</strong> {{ elapsedTime }}s</p>
            </div>
            <button class="cancel-training-button" @click="cancelTraining">
              Cancel Training
            </button>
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

        <div
          v-if="trainedModels.length === 0"
          class="empty-trained-models-message"
        >
          No models trained yet. Start a new training session to begin.
        </div>

        <div class="trained-models-grid">
          <div
            v-for="model in trainedModels"
            :key="model.id"
            class="trained-model-card"
            tabindex="0"
            @click="goToModelDetail(model.id)"
            @keydown.enter="goToModelDetail(model.id)"
            @keydown.space.prevent="goToModelDetail(model.id)"
          >
            <h3>{{ model.name }}</h3>
            <p>
              <strong>Trained:</strong> {{ model.trainingDate }}<br />
              <strong>Dataset:</strong> {{ model.dataset }}
            </p>
            <div class="trained-model-actions">
              <button
                class="model-action-button delete"
                @click.stop="deleteModel(model)"
              >
                🗑 Delete
              </button>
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
                  placeholder="My New Model"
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
import { ref, reactive, computed, onUnmounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

// --- MOCK DATA ---
const datasets = [
  { id: "d1", name: "Customer Inquiries Q1 2024 (1,283 items)" },
  { id: "d2", name: "Product Feedback 2023 (8,421 items)" },
  { id: "d3", name: "Website Chat Logs - Internal (5,612 items)" },
  { id: "d4", name: "FAQ Documentation (350 items)" },
];

const trainedModels = ref([]);
const currentSession = ref(null);
const statusMessage = ref("");
const statusType = ref("");
const showModal = ref(false);
const modelName = ref("My New Model");
const selectedDataset = ref("");
const intervalId = ref(null);

// --- Timer ---
const elapsedTime = computed(() => {
  if (!currentSession.value) return 0;
  return Math.round((Date.now() - currentSession.value.startTime) / 1000);
});

function closeModal() {
  showModal.value = false;
  modelName.value = "My New Model";
  selectedDataset.value = "";
}

function startTraining() {
  if (!modelName.value || !selectedDataset.value) {
    alert("Please provide a model name and select a dataset.");
    return;
  }

  const dataset = datasets.find((d) => d.id === selectedDataset.value);
  closeModal();

  currentSession.value = {
    modelName: modelName.value,
    datasetName: dataset.name,
    startTime: Date.now(),
  };

  const duration = 10000; // simulate 10s training
  intervalId.value = setInterval(() => {
    const elapsed = Date.now() - currentSession.value.startTime;
    if (elapsed >= duration) {
      clearInterval(intervalId.value);
      const newModel = {
        id: `model_${Date.now()}`,
        name: currentSession.value.modelName,
        dataset: currentSession.value.datasetName,
        trainingDate: new Date().toLocaleString(),
      };
      trainedModels.value.push(newModel);
      updateStatus(`Successfully trained model: "${newModel.name}"`, "success");
      currentSession.value = null;
    }
  }, 500);
}

function cancelTraining() {
  clearInterval(intervalId.value);
  currentSession.value = null;
  updateStatus("Training canceled.", "info");
}

function deleteModel(model) {
  if (confirm(`Are you sure you want to delete "${model.name}"?`)) {
    trainedModels.value = trainedModels.value.filter((m) => m.id !== model.id);
    updateStatus(`Model "${model.name}" deleted.`, "info");
  }
}

function updateStatus(msg, type = "info") {
  statusMessage.value = msg;
  statusType.value = type;
  setTimeout(() => (statusMessage.value = ""), 3000);
}

function goToModelDetail(modelId) {
  router.push(`/model/${modelId}`);
}

onUnmounted(() => clearInterval(intervalId.value));
</script>
<style scoped>
/* Training Page Specific Styles */
.training-status-message {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  border: 1px solid transparent;
  display: none; /* Initially hidden, shown by JS */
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
.cancel-training-button {
  background-color: #991b1b;
  color: white;
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}
.cancel-training-button:hover {
  background-color: #b91c1c;
} /* Trained Models Section Styles */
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
.page-header h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111827; /* A dark, near-black color for contrast */
} /* Button styles used within the header and elsewhere */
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
.primary-action-button:hover {
  background-color: #15803d; /* Slightly darker green on hover */
}
.secondary-action-button {
  background-color: #ffffff;
  color: #374151;
  border-color: #d1d5db;
}
.secondary-action-button:hover {
  background-color: #f3f4f6; /* Light grey hover for secondary buttons */
}
.danger-action-button {
  background-color: #991b1b; /* Red for destructive actions */
  color: white;
}
.danger-action-button:hover {
  background-color: #b91c1c;
} /* General Form Styles */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.form-section {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
}
.form-group {
  margin-bottom: 1.5rem;
}
.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: #374151;
  font-size: 1rem;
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
</style>
