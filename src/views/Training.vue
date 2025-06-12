<template>
    <div class="main-container" ref="mainContainerRef">
        <div class="content-wrapper">
            <div class="training-section-header">
                <h1>Training Session</h1>
            </div>
            <div class="training-controls-container">
                <div class="training-control-group">
                    <label for="training-model-name-input">Model Name:</label>
                    <!-- v-model creates a two-way binding with the trainingModelName ref -->
                    <input 
                        ref="modelNameInputRef"
                        type="text" 
                        id="training-model-name-input" 
                        v-model="trainingModelName"
                        placeholder="e.g., My Custom Model" 
                        aria-label="Enter name for the trained model"
                    >
                </div>
                <div class="training-control-group">
                    <label for="training-dataset-select">Dataset:</label>
                    <!-- v-model binds the selected option's value to the selectedTrainingDatasetId ref -->
                    <select 
                        id="training-dataset-select" 
                        v-model="selectedTrainingDatasetId"
                        aria-label="Select Dataset for Training"
                        @change="updateTrainingStatus('')"
                    >
                        <option v-for="dataset in sampleDatasets" :key="dataset.id" :value="dataset.id">
                            {{ dataset.name }}
                        </option>
                    </select>
                </div>
                <div class="training-button-wrapper">
                    <!-- Conditional rendering (v-if/v-else) to show the correct button -->
                    <button
                        v-if="!isTrainingInProgress"
                        @click="handleStartTrainingClick"
                        :disabled="isStartDisabled"
                        id="training-action-btn"
                        class="training-action-button"
                        aria-live="polite"
                    >
                        Start Training
                    </button>
                    <button
                        v-else
                        @click="handleCancelTrainingClick"
                        id="training-action-btn"
                        class="training-action-button cancel"
                        aria-live="polite"
                    >
                        Cancel Training
                    </button>
                </div>
            </div>

            <!-- The status message is now conditionally rendered based on the trainingStatus ref -->
            <div 
                v-if="trainingStatus.message" 
                :class="['training-status-message', trainingStatus.type]" 
                role="status" 
                aria-live="polite"
            >
                {{ trainingStatus.message }}
            </div>

            <div class="trained-models-header">
                <h2>Trained Models</h2>
            </div>

            <div id="trained-models-grid" class="trained-models-grid">
                <!-- Looping over the trainedModels array with v-for to render cards -->
                <template v-if="trainedModels.length > 0">
                    <div v-for="model in trainedModels" :key="model.id" class="trained-model-card">
                        <h3>{{ model.name }}</h3>
                        <p><strong>Dataset:</strong> {{ model.datasetName }}</p>
                        <p><strong>Trained:</strong> {{ model.trainingDate }}</p>
                        <div class="trained-model-actions">
                            <!-- Event handlers are now bound with @click -->
                            <button @click="handleRetrainModel(model)" class="model-action-button retrain" :aria-label="`Retrain ${model.name}`">
                                <span v-html="retrainIconSVG"></span> Retrain
                            </button>
                            <button @click="handleDeleteModel(model.id, model.name)" class="model-action-button delete" :aria-label="`Delete ${model.name}`">
                                <span v-html="trashIconSVG"></span> Delete
                            </button>
                        </div>
                    </div>
                </template>
                <!-- v-else shows a message when the v-if condition is false -->
                <p v-else class="empty-trained-models-message">No models trained yet.</p>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue';

// --- DATA (Sample data remains the same) ---
const sampleDatasets = [
  { id: 'ds1', name: 'Customer Feedback Q1 2024', date: '2024-03-15', numQuestions: 120 },
  { id: 'ds2', name: 'Product Usability Study - Alpha', date: '2024-04-02', numQuestions: 75 },
  { id: 'ds3', name: 'Employee Satisfaction Survey FY23', date: '2024-04-20', numQuestions: 250 },
  { id: 'ds4', name: 'Market Research - New Feature X', date: '2024-05-01', numQuestions: 90 },
  { id: 'ds5', name: 'Website Performance Metrics - May', date: '2024-05-10', numQuestions: 55 },
];
const trashIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12.56 0c.342.052.682.107 1.022.166m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>`;
const retrainIconSVG = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon-svg"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>`;

// --- REACTIVE STATE ---
const trainingModelName = ref('My Trained Model');
const selectedTrainingDatasetId = ref(sampleDatasets.length > 0 ? sampleDatasets[0].id : null);
const trainedModels = ref([]); // Stores model objects {id, name, datasetId, ...}
const isTrainingInProgress = ref(false);
const trainingStatus = ref({ message: '', type: 'info' }); // { message: string, type: 'info' | 'error' }

// --- TEMPLATE REFS ---
const modelNameInputRef = ref(null); // Used to focus the input element

// --- NON-REACTIVE STATE ---
let currentTrainingTimeoutId = null;

// --- COMPUTED PROPERTIES ---
// A computed property that recalculates automatically when its dependencies change.
const isStartDisabled = computed(() => sampleDatasets.length === 0 || !selectedTrainingDatasetId.value);
const selectedDataset = computed(() => sampleDatasets.find(ds => ds.id === selectedTrainingDatasetId.value));

// --- FUNCTIONS (Component Methods) ---
// These functions now only modify state. Vue handles the DOM updates.

function updateTrainingStatus(message, type = 'info') {
    trainingStatus.value = { message, type };
}

function handleStartTrainingClick() {
    if (!selectedDataset.value) {
        updateTrainingStatus('Invalid dataset selected. Please try again.', 'error');
        return;
    }
    
    const currentModelName = trainingModelName.value.trim() || 'My Default Model';
    isTrainingInProgress.value = true;
    updateTrainingStatus(`Training initiated for: ${selectedDataset.value.name} as "${currentModelName}"...`, 'info');

    if (currentTrainingTimeoutId) clearTimeout(currentTrainingTimeoutId);

    currentTrainingTimeoutId = setTimeout(() => {
        if (!isTrainingInProgress.value) return; // Guard against cancellation

        const newModel = {
            id: `model_${Date.now()}`,
            name: currentModelName,
            datasetId: selectedDataset.value.id,
            datasetName: selectedDataset.value.name,
            trainingDate: new Date().toLocaleString()
        };
        trainedModels.value.push(newModel);

        isTrainingInProgress.value = false;
        currentTrainingTimeoutId = null;
        updateTrainingStatus(`Training completed for: ${selectedDataset.value.name} as "${currentModelName}".`, 'info');
    }, 2000 + Math.random() * 1000);
}

function handleCancelTrainingClick() {
    if (currentTrainingTimeoutId) {
        clearTimeout(currentTrainingTimeoutId);
        currentTrainingTimeoutId = null;
    }
    isTrainingInProgress.value = false;
    updateTrainingStatus('Training cancelled by user.', 'info');
}

function handleDeleteModel(modelId, modelNameConfirmation) {
    if (window.confirm(`Are you sure you want to delete the model "${modelNameConfirmation}"?`)) {
        trainedModels.value = trainedModels.value.filter(m => m.id !== modelId);
        updateTrainingStatus(`Model "${modelNameConfirmation}" deleted.`, 'info');
        
        // Clear status message after a few seconds
        setTimeout(() => {
            if (trainingStatus.value.message === `Model "${modelNameConfirmation}" deleted.`) {
                updateTrainingStatus('');
            }
        }, 3000);
    }
}

function handleRetrainModel(modelToRetrain) {
    // Simply update the state. v-model will update the form inputs automatically.
    trainingModelName.value = modelToRetrain.name;
    selectedTrainingDatasetId.value = modelToRetrain.datasetId;
    
    updateTrainingStatus(`Retraining setup for model "${modelToRetrain.name}". Adjust parameters and start training.`, 'info');
    
    // Use the template ref to focus the input and scroll it into view for a better UX.
    modelNameInputRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    modelNameInputRef.value?.focus();
}
</script>

<!-- The <style> block remains unchanged -->
<style scoped>
    .training-section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    }
    .training-section-header h1 {
        margin-bottom: 0;
        margin-top: 0;
    }

    .training-controls-container {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    margin-bottom: 1.5rem;
    }

    .training-control-group {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
    }
    .training-control-group label {
        font-size: 0.95rem;
        color: #374151;
        font-weight: 500;
        margin-right: 0.25rem;
        flex-shrink: 0;
        min-width: 100px;
    }
    .training-control-group select,
    .training-control-group input[type="text"] {
        padding: 0.625rem 0.75rem;
        border: 1px solid #D1D5DB;
        border-radius: 0.375rem;
        font-size: 0.9rem;
        background-color: #FFFFFF;
        color: #1F2937;
        flex-grow: 1;
        min-width: 200px;
        max-width: 450px;
    }
    /* remove the default, browser-specific dropdown arrow */
    .training-control-group select {
        cursor: pointer;
        appearance: none;
        -webkit-appearance: none;
        -moz-appearance: none;
        background-image: url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%20fill%3D%22%236B7280%22%3E%3Cpath%20d%3D%22M5.293%207.293a1%201%200%20011.414%200L10%2010.586l3.293-3.293a1%201%200%20111.414%201.414l-4%204a1%201%200%2001-1.414%200l-4-4a1%201%200%20010-1.414z%22%2F%3E%3C%2Fsvg%3E');
        background-repeat: no-repeat;
        background-position: right 0.5rem center;
        background-size: 1.25em 1.25em;
        padding-right: 2.5rem;
    }

    .training-control-group select:focus,
    .training-control-group input[type="text"]:focus {
        outline: none;
        border-color: #166534;
        box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.2);
    }
    .training-button-wrapper {
        margin-top: 0.5rem;
        display: flex;
        justify-content: flex-start;
    }

    .training-action-button {
        background-color: #166534;
        color: white;
        padding: 0.625rem 1.25rem;
        border-radius: 0.375rem;
        border: none;
        font-size: 0.95rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 0.15s ease-in-out, opacity 0.15s ease-in-out;
    }
    .training-action-button.cancel {
        background-color: #991B1B; /* Dark Red */
    }
    .training-action-button.cancel:hover {
        background-color: #B91C1C; /* Lighter Red */
    }
    .training-action-button:hover:not(.cancel) {
        background-color: #15803D;
    }
    .training-action-button:focus {
        outline: 2px solid #4ADE80;
        outline-offset: 2px;
    }
    .training-action-button:disabled {
        background-color: #9CA3AF;
        color: #E5E7EB;
        cursor: not-allowed;
        opacity: 0.7;
    }

    .training-status-message {
    margin-top: 1rem;
    padding: 0.75rem 1rem;
    border-radius: 0.375rem;
    font-size: 0.9rem;
    border: 1px solid transparent;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    min-height: 1.5em;
    }
    .training-status-message.info {
        background-color: #EFF6FF;
        color: #1E40AF;
        border-color: #BFDBFE;
    }
    .training-status-message.error {
        background-color: #FEF2F2;
        color: #991B1B;
        border-color: #FECACA;
    }

    /* Trained Models Section Styles */
    .trained-models-header h2 { /* This rule is defined earlier in your general h2 styles but applies here */
        font-size: 1.5rem;
        font-weight: 600;
        color: #166534;
        margin-top: 2.5rem; /* Adjusted for this section */
        margin-bottom: 1rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid #D1D5DB;
    }
    .trained-models-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-top: 1rem;
    }
    .trained-model-card {
        background-color: #F9FAFB;
        border: 1px solid #E5E7EB;
        border-radius: 0.5rem;
        padding: 1.25rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }
    .trained-model-card h3 {
        font-size: 1.05rem;
        font-weight: 600;
        color: #166534;
        margin: 0 0 0.25rem 0;
        word-break: break-all;
    }
    .trained-model-card p { /* This will be overridden by general p style if not specific enough or loaded after */
        font-size: 0.85rem;
        color: #4B5563;
        margin: 0.1rem 0; /* More specific margin for card paragraphs */
        line-height: 1.3;
    }
    .trained-model-card p strong {
        color: #374151;
    }
    .trained-model-actions {
        margin-top: auto; /* Pushes actions to the bottom of the card */
        padding-top: 0.75rem;
        display: flex;
        gap: 0.5rem;
        justify-content: flex-end;
        border-top: 1px solid #E5E7EB;
    }
    .model-action-button {
        background-color: transparent;
        border: 1px solid #D1D5DB;
        color: #374151;
        padding: 0.375rem 0.625rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.375rem;
        font-size: 0.8rem;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .model-action-button .icon-svg {
        width: 1rem; height: 1rem;
        vertical-align: middle; /* Helps align SVG with text if needed */
    }
    .model-action-button.retrain:hover {
        background-color: #E0F2FE; /* light-blue-100 */
        border-color: #7DD3FC;    /* light-blue-300 */
        color: #0C4A6E;           /* light-blue-800 */
    }
    .model-action-button.delete:hover {
        background-color: #FEE2E2; /* red-100 */
        border-color: #FCA5A5;    /* red-300 */
        color: #7F1D1D;           /* red-800 */
    }
    .empty-trained-models-message {
        font-style: italic;
        color: #6B7280;
        text-align: center;
        padding: 2rem;
        background-color: #F9FAFB;
        border: 1px dashed #E5E7EB;
        border-radius: 0.5rem;
        grid-column: 1 / -1; /* Make it span all columns if grid is empty */
    }
</style>