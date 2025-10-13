<template>
  <div class="model-detail-container" v-if="model">
    <div class="page-header">
      <h1>{{ model.name }}</h1>
      <div style="display: flex; gap: 0.75rem">
        <button class="danger-action-button" @click="deleteModel">
          Delete Model
        </button>
        <button class="secondary-action-button" @click="goBack">
          Back to Training
        </button>
      </div>
    </div>

    <div class="detail-card">
      <h3>Model Details</h3>
      <p>
        <strong>Model ID:</strong> <code>{{ model.id }}</code>
      </p>
      <p><strong>Training Date:</strong> {{ model.trainingDate }}</p>
      <p><strong>Source Dataset:</strong> {{ model.dataset }}</p>
    </div>

    <div class="detail-card">
      <h3>Performance Metrics</h3>
      <p>
        <strong>Overall Accuracy:</strong>
        {{ (performance.accuracy * 100).toFixed(2) }}%
      </p>
      <div class="table-responsive" style="margin-top: 1rem">
        <table class="data-table">
          <thead>
            <tr>
              <th>Class / Avg</th>
              <th>Precision</th>
              <th>Recall</th>
              <th>F1-Score</th>
              <th>Support</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(stats, key) in filteredPerformance" :key="key">
              <td>{{ key }}</td>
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
    <p>Model not found. <a @click.prevent="goBack" href="#">Go back</a>.</p>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";

// Use localStorage as mock data persistence
const router = useRouter();
const route = useRoute();
const modelId = route.params.id;

// Retrieve stored models from TrainingPage (mock persistence)
const models = JSON.parse(localStorage.getItem("trainedModels") || "[]");
const model = models.find((m) => m.id === modelId);

const performance = {
  0: { recall: 0.5, support: 2, "f1-score": 0.6666, precision: 1 },
  1: { recall: 1, support: 2, "f1-score": 1, precision: 1 },
  accuracy: 0.9349593495,
  "macro avg": {
    recall: 0.917,
    support: 123,
    "f1-score": 0.907,
    precision: 0.946,
  },
  "weighted avg": {
    recall: 0.935,
    support: 123,
    "f1-score": 0.932,
    precision: 0.96,
  },
};

const filteredPerformance = computed(() => {
  const data = { ...performance };
  delete data.accuracy;
  return data;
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
/* Model Detail Page Styles */
.model-detail-container {
  max-width: 800px;
}
.detail-card {
  background-color: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  margin-top: 1.5rem;
}
.detail-card h3 {
  margin-top: 0;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 0.75rem;
  margin-bottom: 1rem;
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



/* Page Header & General Button Styles */ .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid #e5e7eb; /* A light grey underline */ padding-bottom: 1rem; } .page-header h1 { margin: 0; font-size: 1.5rem; font-weight: 600; color: #111827; /* A dark, near-black color for contrast */ } /* Button styles used within the header and elsewhere */ .primary-action-button, .secondary-action-button, .danger-action-button { background-color: #166534; /* Default to primary green */ color: white; padding: 0.625rem 1.25rem; border-radius: 0.375rem; border: 1px solid transparent; font-size: 0.95rem; font-weight: 500; cursor: pointer; transition: all 0.15s ease-in-out; } .primary-action-button:hover { background-color: #15803d; /* Slightly darker green on hover */ } .secondary-action-button { background-color: #ffffff; color: #374151; border-color: #d1d5db; } .secondary-action-button:hover { background-color: #f3f4f6; /* Light grey hover for secondary buttons */ } .danger-action-button { background-color: #991b1b; /* Red for destructive actions */ color: white; } .danger-action-button:hover { background-color: #b91c1c; } /* General Form Styles */ .form-container { display: flex; flex-direction: column; gap: 1.5rem; } .form-section { background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 0.5rem; padding: 1.5rem; } .form-group { margin-bottom: 1.5rem; } .form-group label { display: block; font-weight: 500; margin-bottom: 0.5rem; color: #374151; font-size: 1rem; } .form-input, .form-select { width: 100%; padding: 0.625rem 0.75rem; border: 1px solid #d1d5db; border-radius: 0.375rem; font-size: 1rem; box-sizing: border-box; background-color: #ffffff; color: #1f2937; } .form-input:focus, .form-select:focus { outline: none; border-color: #166534; /* Green focus ring */ box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2); } /* Data Table Styles */ .table-responsive { overflow-x: auto; } .data-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; } .data-table thead { background-color: #f3f4f6; /* Light grey table header */ } .data-table th, .data-table td { padding: 0.75rem 1rem; text-align: left; border-bottom: 1px solid #e5e7eb; } .data-table th { font-weight: 600; color: #374151; } .data-table tbody tr:hover { background-color: #f9fafb; /* Subtle hover effect for rows */ } /* Pagination Styles */ .pagination-controls { display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; font-size: 0.9rem; color: #4b5563; } .pagination-buttons { display: flex; gap: 0.25rem; } .pagination-buttons button { background-color: #ffffff; border: 1px solid #d1d5db; color: #374151; padding: 0.375rem 0.75rem; border-radius: 0.375rem; cursor: pointer; transition: background-color 0.15s ease; } .pagination-buttons button:hover:not(:disabled):not(.active) { background-color: #f3f4f6; } .pagination-buttons button:disabled { opacity: 0.5; cursor: not-allowed; } .pagination-buttons button.active { background-color: #166534; /* Green for the active page */ border-color: #166534; color: white; font-weight: 600; }
</style>
