<template>
  <div class="main-container">
    <div class="content-wrapper">
      <div class="model-page">
        <div v-if="isLoading">
          <div v-for="n in 1" :key="n" class="skeleton-card">
            <div class="skeleton-line title"></div>
            <div class="skeleton-line text"></div>
            <div class="skeleton-line text short"></div>
            <div class="skeleton-line text"></div>
          </div>
        </div>
        <div v-else>
          <div class="model-detail-container" v-if="model">
            <div class="page-header">
              <h1>{{ model.name }}</h1>
              <div class="top-btn-container">
                <button class="back-btn" @click="goBack">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="#000000"
                    viewBox="0 0 1024 1024"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="icon-svg"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"
                    />
                  </svg>
                  Back
                </button>

                <button class="model-action-button delete" @click="deleteModel">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke-width="1.5"
                    stroke="currentColor"
                    class="icon-svg"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                  </svg>
                  Delete Model
                </button>
              </div>
            </div>

            <div class="detail-card">
              <h3>Model Details:</h3>
              <br />
              <p>
                <strong>Model Name: </strong>
                <span v-if="model.display_name">{{ model.display_name }}</span>
                <span v-else>{{ model.model_type }} {{ model.model_id }}</span>
                <strong style="margin-left: 2rem">Model Type:</strong>
                {{ model.model_type }} <br /><br />
                <strong>Source Dataset:</strong> {{ model.dataset_name }}
                <strong style="margin-left: 2rem">Oversampler:</strong>
                {{ model.oversampler }} <br /><br />
                <strong>Training Date:</strong>
                {{ Date(model.updated_at).toLocaleString() }}
              </p>
            </div>
            <div class="detail-card" v-if="performance">
              <div class="table-header">
                <h3>Performance Metrics:</h3>
                <p>Overall Accuracy: {{ (accuracy * 100).toFixed(2) }}%</p>
              </div>

              <div class="table-responsive" style="margin-top: 1rem">
                <div class="table-header">
                  <p><strong>Performance Summary:</strong></p>
                </div>
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Avg</th>
                      <th>Precision</th>
                      <th>Recall</th>
                      <th>F1-Score</th>
                      <th>Support</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(stats, key) in summary" :key="key">
                      <td>{{ key }}</td>
                      <td>{{ format(stats.precision) }}</td>
                      <td>{{ format(stats.recall) }}</td>
                      <td>{{ format(stats["f1-score"]) }}</td>
                      <td>{{ stats.support ?? "N/A" }}</td>
                    </tr>
                  </tbody>
                </table>
                <div class="table-header">
                  <p><strong>Performance Details:</strong></p>
                  <p v-if="model">
                    Total Number of Intents: {{ model.intent_count }}
                  </p>
                </div>
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Class</th>
                      <th>Precision</th>
                      <th>Recall</th>
                      <th>F1-Score</th>
                      <th>Support</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(stats, key, index) in performance" :key="key">
                      <td>{{ index + 1 }}</td>
                      <td>{{ format(stats.precision) }}</td>
                      <td>{{ format(stats.recall) }}</td>
                      <td>{{ format(stats["f1-score"]) }}</td>
                      <td>{{ stats.support ?? "N/A" }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div v-else>
            <div class="no-model">
              <button class="back-btn" @click="goBack">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="#000000"
                  viewBox="0 0 1024 1024"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="icon-svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M669.6 849.6c8.8 8 22.4 7.2 30.4-1.6s7.2-22.4-1.6-30.4l-309.6-280c-8-7.2-8-17.6 0-24.8l309.6-270.4c8.8-8 9.6-21.6 2.4-30.4-8-8.8-21.6-9.6-30.4-2.4L360.8 480.8c-27.2 24-28 64-0.8 88.8l309.6 280z"
                  />
                </svg>
                Back
              </button>
              <h2 class="text-center error-text">Error Occurred! Cannot Load or Find the model. Please go back.</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";

// Use localStorage as mock data persistence
const router = useRouter();
const route = useRoute();
const modelId = route.params.id;

// Retrieve stored models from TrainingPage (mock persistence)
const model = ref();

const performance = ref();
const accuracy = ref();
const summary = ref();
const isLoading = ref(true);

onMounted(() => {
  //get model data from backend
  axios
    .get(
      "https://welcome-bass-thankful.ngrok-free.app/models/" +
        modelId +
        "/?fetch_full=false",
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    )
    .then((response) => {
      // Handle the response data
      model.value = response.data;
      isLoading.value = false;
    })
    .catch((error) => {
      console.error("There was an error fetching the model data!", error);
      if (error.response && error.response.status === 404) {
        model.value = ""; // Model not found
        isLoading.value = false;
      }
    });

  //get model metrics from backend
  axios
    .get(
      "https://welcome-bass-thankful.ngrok-free.app/models/" +
        modelId +
        "/metrics",
      {
        headers: {
          "ngrok-skip-browser-warning": true,
          withCredentials: true,
        },
      }
    )
    .then((response) => {
      // Handle the response data
      accuracy.value = response.data.accuracy;
      summary.value = {
        "macro avg": response.data["macro avg"],
        "weighted avg": response.data["weighted avg"],
      };

      const data = { ...response.data };
      delete data.accuracy; // remove accuracy field once
      delete data["macro avg"]; // remove macro avg field once
      delete data["weighted avg"]; // remove weighted avg field once

      performance.value = data;
    })
    .catch((error) => {
      console.error("There was an error fetching the model data!", error);
    });
});

function format(val) {
  return val != null ? val.toFixed(3) : "N/A";
}

function deleteModel() {
  if (confirm(`Are you sure you want to delete "${model.name}"?`)) {
    const updated = models.filter((m) => m.id !== modelId);
    localStorage.setItem("trainedModels", JSON.stringify(updated));
    router.push("/training");
  }
}

function goBack() {
  router.push("/training");
}
</script>

<style scoped>

.detail-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  margin-top: 1.5rem;
}
.detail-card h3 {
  font-size: 1.1rem;
  color: #166534;
}
.detail-card p {
  margin: 0.5rem 0;
  font-size: 1rem;
  color: #374151;
}
.detail-card code {
  background-color: #e5e7eb;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-family: monospace;
  font-size: 0.9rem;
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
  margin-bottom: 2rem;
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

.table-header {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.75rem;
  margin-bottom: 1rem;
}
.model-info {
  display: flex;
  justify-content: space-between;
}
.top-btn-container {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
</style>
