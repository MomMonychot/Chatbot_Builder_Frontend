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
            @click="handleAddNew"
          >
            Add New Dataset
          </button>
        </div>
      </div>
      <div class="dataset-grid-container">
        <a
          v-for="(data,index) in datasets"
          :key="index"
          @click="goPageDetail(data.id)"
          class="dataset-card"
          role="article"
          :aria-labelledby="`dataset-name-${data.id}`"
        >
          <h3 :id="`dataset-name-${data.id}`">{{ data.name }}</h3>
          <p><strong>Number of Tags:</strong> {{ data.intent_count }}</p>
          <p><strong>Date:</strong> {{ new Date(data.last_update).toLocaleDateString() }}</p>
          <p><strong>Last Update:</strong> {{ data.last_update_human }}</p>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import axios from "axios";
import { ref , onMounted} from "vue";

const datasets = ref([]);
onMounted(async () => {
  try {
    const response = await axios.get("https://welcome-bass-thankful.ngrok-free.app/datasets",{
      withCredentials: true
    });
    datasets.value = response.data.data;
    console.log("Fetched datasets:", datasets.value); 
  } catch (error) {
    console.error("Error fetching datasets:", error);
  }
});


const router = useRouter();

// function handleAddNew() {
//   // Add your logic here
//   router.push("/dataDetail");
// }
function goPageDetail(id) {
  router.push("/dataList/" + id);
}
</script>

<style scoped>
/* --- KEY CHANGES START HERE --- */

/* 1. Make the main container a flex column that fills the viewport's height */
.main-container {
  display: flex;
  flex-direction: column;
  /* This is the most important part: give the container a fixed height */
  height: 100vh;
  /* Add padding to the whole content area, and use box-sizing to keep it within 100vh */
  padding: 2rem;
  box-sizing: border-box;
}

/* 2. Make the header fixed (it won't grow or shrink) and align its items */
.header {
  flex-shrink: 0; /* Prevents the header from shrinking */
  display: flex; /* Aligns h1 and button-container horizontally */
  justify-content: space-between; /* Puts space between them */
  align-items: center; /* Vertically aligns them */
  padding-bottom: 20px;
}

/* --- KEY CHANGES END HERE --- */

/* No changes needed to the h1 or btn-container, but these styles now work better */
h1 {
  text-align: left; /* Aligns to the left, as in the original image */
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
  flex-grow: 1; /* This is correct! It tells the grid to take all remaining space */
  overflow-y: auto; /* This is correct! It adds the scrollbar when needed */

  /* Add some padding so the scrollbar doesn't overlap the content */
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
</style>
