<template>
  <div class="main-container">
    
    <div class="header">
      <h1 style="text-align: center;">Dataset</h1>
      <div class="btn-container">
        <button
            id="add-new-dataset-btn"
            class="add-dataset-button"
            aria-label="Add new dataset"
            @click="handleAddNew"
          >
            Add New Dataset
        </button>
      </div>

    </div>

    <div class="dataset-grid-container">
      <a
        v-for="dataset in datasets"
        :key="dataset.id"
        href="javascript:void(0);"
        class="dataset-card"
        role="article"
        :aria-labelledby="`dataset-name-${dataset.id}`"
      >
        <h3 :id="`dataset-name-${dataset.id}`">{{ dataset.title }}</h3>
        <p><strong>Date:</strong> {{ dataset.date }}</p>
        <p><strong>Questions:</strong> {{ dataset.questions }}</p>
      </a>
    </div>
  </div>
</template>

<script setup>
  const datasets = [
    { id: 'ds1', title: 'Customer Feedback Q1 2024', date: '2024-03-15', questions: 120 },
    { id: 'ds2', title: 'Product Usability Study - Alpha', date: '2024-04-02', questions: 75 },
    { id: 'ds3', title: 'Employee Satisfaction Survey FY23', date: '2024-04-20', questions: 250 },
    { id: 'ds4', title: 'Market Research - New Feature X', date: '2024-05-01', questions: 90 },
    { id: 'ds5', title: 'Website Performance Metrics - May', date: '2024-05-10', questions: 55 },
    { id: 'ds6', title: 'Beta Tester Input - App V2.1', date: '2024-05-18', questions: 180 },
    { id: 'ds7', title: 'Old Records Archive - 2022', date: '2022-12-31', questions: 1500 },
    { id: 'ds8', title: 'User Onboarding Funnel Data', date: '2024-06-01', questions: 88 },
    { id: 'ds9', title: 'Competitive Analysis - Q2', date: '2024-06-05', questions: 110 },
    { id: 'ds10', title: 'A/B Test Results - Homepage CTA', date: '2024-06-10', questions: 45 },
  ]

function handleAddNew() {
  // Add your logic here
  alert('Add new dataset clicked!')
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

.btn-container{
  /* No styles needed here anymore, the header's flex handles it */
}

.add-dataset-button {
  background-color: #166534;
  color: white;
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  border: none;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
  display: inline-block;
}

.add-dataset-button:hover {
  background-color: #15803d;
}

.add-dataset-button:focus {
  outline: 2px solid #4ade80;
  outline-offset: 2px;
}

.dataset-grid-container {
  flex-grow: 1; /* This is correct! It tells the grid to take all remaining space */
  overflow-y: auto; /* This is correct! It adds the scrollbar when needed */
  
  /* Remove the top margin, spacing is now handled by the header's padding */
  /* margin-top: 40px; */ 

  /* Add some padding so the scrollbar doesn't overlap the content */
  padding-right: 10px;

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