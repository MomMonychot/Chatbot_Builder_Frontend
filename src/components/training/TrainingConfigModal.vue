<!-- File: src/components/training/TrainingConfigModal.vue | Purpose: TrainingConfigModal reusable UI component. -->
<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <div class="modal-header-title-row">
          <h2>Start New Training</h2>
          <span
            ref="trainingStartInfoRef"
            class="training-start-info-anchor dataset-search-help-wrap"
            @click.stop
          >
            <button
              type="button"
              class="dataset-search-help-btn"
              aria-label="Toggle start training help"
              :aria-expanded="showTrainingStartHint ? 'true' : 'false'"
              @click.stop="toggleTrainingStartHint"
            >
              <AppIcon name="info" />
            </button>
            <div
              v-if="showTrainingStartHint"
              class="search-help-popover search-help-popover--training-start"
            >
              <p class="search-help-title">Start training</p>
              <ul>
                <li>Select model type and dataset.</li>
                <li>Set model display name for easier tracking.</li>
                <li>Use Advanced Settings only when you need custom parameters.</li>
              </ul>
            </div>
          </span>
        </div>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Model Display Name</label>
          <input :value="modelName" class="form-input" placeholder="Set a name for your model" @input="onModelNameInput" />
        </div>
        <div class="form-group">
          <label>Select Model</label>
          <div
            ref="trainingModelDropdownRef"
            class="training-modal-main-dropdown"
            :class="{ open: isTrainingModelMenuOpen }"
            @click.stop
          >
            <button
              type="button"
              class="training-modal-main-trigger"
              :class="{ open: isTrainingModelMenuOpen }"
              aria-haspopup="listbox"
              :aria-expanded="isTrainingModelMenuOpen ? 'true' : 'false'"
              aria-label="Select model"
              @click.stop="toggleTrainingModelMenu"
            >
              <span class="training-modal-main-trigger-text">{{ selectedTrainingModelLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true" />
            </button>
            <div v-if="isTrainingModelMenuOpen" class="training-modal-main-menu" role="listbox">
              <button
                v-for="option in trainingModelOptions"
                :key="`training-model-option-${option.value}`"
                type="button"
                class="training-modal-main-option"
                :class="{ active: String(option.value) === String(selectedTrainingModel) }"
                :aria-selected="String(String(option.value) === String(selectedTrainingModel))"
                @click.stop="selectTrainingModel(option.value)"
              >
                <span class="training-modal-main-option-label">{{ option.label }}</span>
                <i
                  class="mdi mdi-check training-modal-main-option-check"
                  :class="{ visible: String(option.value) === String(selectedTrainingModel) }"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>Select Dataset</label>
          <div
            ref="trainingDatasetDropdownRef"
            class="training-modal-main-dropdown"
            :class="{ open: isTrainingDatasetMenuOpen }"
            @click.stop
          >
            <button
              type="button"
              class="training-modal-main-trigger"
              :class="{ open: isTrainingDatasetMenuOpen }"
              aria-haspopup="listbox"
              :aria-expanded="isTrainingDatasetMenuOpen ? 'true' : 'false'"
              aria-label="Select dataset"
              @click.stop="toggleTrainingDatasetMenu"
            >
              <span class="training-modal-main-trigger-text">{{ selectedTrainingDatasetLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true" />
            </button>
            <div v-if="isTrainingDatasetMenuOpen" class="training-modal-main-menu" role="listbox">
              <button
                type="button"
                class="training-modal-main-option"
                :class="{ active: String(selectedDataset || '') === '' }"
                :aria-selected="String(String(selectedDataset || '') === '')"
                @click.stop="selectTrainingDataset('')"
              >
                <span class="training-modal-main-option-label">-- Please select a dataset --</span>
                <i
                  class="mdi mdi-check training-modal-main-option-check"
                  :class="{ visible: String(selectedDataset || '') === '' }"
                  aria-hidden="true"
                />
              </button>
              <button
                v-for="d in datasets"
                :key="`training-dataset-option-${d.id}`"
                type="button"
                class="training-modal-main-option"
                :class="{ active: String(d.id) === String(selectedDataset) }"
                :aria-selected="String(String(d.id) === String(selectedDataset))"
                @click.stop="selectTrainingDataset(d.id)"
              >
                <span class="training-modal-main-option-label">{{ d.name }}</span>
                <i
                  class="mdi mdi-check training-modal-main-option-check"
                  :class="{ visible: String(d.id) === String(selectedDataset) }"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>Description</label>
          <input v-model.trim="trainingConfig.description" class="form-input" placeholder="Describe this training setup" />
        </div>

        <div class="advanced-config-toggle-wrap">
          <button type="button" class="advanced-config-toggle" :class="{ open: showAdvancedTrainingConfig }" @click="toggleAdvanced">
            <span class="advanced-config-toggle-main">
              <i class="mdi mdi-tune-variant advanced-config-leading" aria-hidden="true" />
              <span class="advanced-config-toggle-label">{{ showAdvancedTrainingConfig ? "Hide Advanced Settings" : "Advanced Settings" }}</span>
            </span>
            <span class="advanced-config-toggle-state" :class="{ active: showAdvancedTrainingConfig }">{{ showAdvancedTrainingConfig ? "On" : "Default" }}</span>
            <i class="mdi mdi-chevron-down advanced-config-chevron" aria-hidden="true" />
          </button>
        </div>

        <section v-if="showAdvancedTrainingConfig" class="hyperparameter-panel" aria-label="Hyperparameter configuration">
          <h3 class="hyperparameter-title training-config-title-row">
            <span class="training-config-title-text">Training Configuration</span>
            <span ref="trainingConfigInfoRef" class="training-config-info-anchor dataset-search-help-wrap" @click.stop>
              <button
                type="button"
                class="dataset-search-help-btn"
                aria-label="Toggle training configuration info"
                :aria-expanded="showTrainingConfigHint ? 'true' : 'false'"
                @click.stop="toggleTrainingConfigHint"
              >
                <AppIcon name="info" />
              </button>
              <div
                v-if="showTrainingConfigHint"
                class="search-help-popover search-help-popover--training"
              >
                <p class="search-help-title">{{ trainingConfigHelp.title }}</p>
                <ul>
                  <li v-for="line in trainingConfigHelp.lines" :key="line">
                    {{ line }}
                  </li>
                </ul>
              </div>
            </span>
          </h3>
          <div style="border-top: 2px dashed #d7dde5; margin: 10px 0 16px;"></div>

          <div v-if="selectedTrainingModel === 'sgdclassifier'" class="hyperparameter-grid">
            <p v-if="sgdModelConfigEntries.length > 0" class="config-section-title">Model Config</p>
            <template v-for="entry in sgdModelConfigEntries" :key="`sgd-model-${entry.key}`">
              <div class="form-group compact">
                <label>{{ entry.label }}</label>
                <AppDropdownSelect
                  v-if="entry.controlType === 'boolean'"
                  :model-value="readConfigField('model_config', entry.key)"
                  :options="booleanSelectOptions"
                  :aria-label="entry.label"
                  @update:model-value="writeBooleanField('model_config', entry.key, $event)"
                />
                <input
                  v-else-if="entry.controlType === 'number'"
                  :value="readConfigField('model_config', entry.key)"
                  class="form-input"
                  type="number"
                  step="any"
                  @input="writeNumberField('model_config', entry.key, $event.target.value)"
                />
                <input
                  v-else
                  :value="readConfigField('model_config', entry.key)"
                  class="form-input"
                  type="text"
                  @input="writeTextField('model_config', entry.key, $event.target.value)"
                />
              </div>
            </template>

            <p v-if="sgdTrainingConfigEntries.length > 0" class="config-section-title">Training Config</p>
            <template v-for="entry in sgdTrainingConfigEntries" :key="`sgd-training-${entry.key}`">
              <div class="form-group compact">
                <label>{{ entry.label }}</label>
                <AppDropdownSelect
                  v-if="entry.controlType === 'boolean'"
                  :model-value="readConfigField('training_config', entry.key)"
                  :options="booleanSelectOptions"
                  :aria-label="entry.label"
                  @update:model-value="writeBooleanField('training_config', entry.key, $event)"
                />
                <input
                  v-else-if="entry.controlType === 'number'"
                  :value="readConfigField('training_config', entry.key)"
                  class="form-input"
                  type="number"
                  step="any"
                  @input="writeNumberField('training_config', entry.key, $event.target.value)"
                />
                <input
                  v-else
                  :value="readConfigField('training_config', entry.key)"
                  class="form-input"
                  type="text"
                  @input="writeTextField('training_config', entry.key, $event.target.value)"
                />
              </div>
            </template>

            <p
              v-if="isConfigDefaultsLoading"
              class="config-hint"
            >
              Loading SGD defaults...
            </p>
            <p
              v-else-if="sgdModelConfigEntries.length === 0 && sgdTrainingConfigEntries.length === 0"
              class="config-hint"
            >
              No editable SGD fields were returned by backend defaults.
            </p>
          </div>

          <div v-else-if="selectedTrainingModel === 'svm'" class="hyperparameter-grid">
            <div class="form-group compact">
              <label>Max Iter</label>
              <input v-model.number="trainingConfig.training_config.max_iter" class="form-input" type="number" min="1" />
            </div>
          </div>

          <div v-else-if="selectedTrainingModel === 'mnb'" class="hyperparameter-grid">
            <p class="config-hint">MNB uses backend defaults and does not need training hyperparameters.</p>
          </div>

          <div v-else-if="selectedTrainingModel === 'dnn'" class="hyperparameter-grid">
            <div class="form-group compact">
              <label>Optimizer</label>
              <AppDropdownSelect
                v-model="trainingConfig.training_config.optimizer"
                :options="dnnOptimizerOptions"
                aria-label="Optimizer"
              />
            </div>
            <div class="form-group compact">
              <label>Learning Rate</label>
              <input v-model.number="trainingConfig.training_config.learning_rate" class="form-input" type="number" min="0" step="0.000001" />
            </div>
            <div class="form-group compact">
              <label>Batch Size</label>
              <input v-model.number="trainingConfig.training_config.batch_size" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Epochs</label>
              <input v-model.number="trainingConfig.training_config.epochs" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Early Stopping</label>
              <AppDropdownSelect
                v-model="trainingConfig.training_config.early_stopping"
                :options="booleanSelectOptions"
                aria-label="Early Stopping"
              />
            </div>
            <div class="form-group compact">
              <label>Early Stopping Patience</label>
              <input v-model.number="trainingConfig.training_config.early_stopping_patience" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Gradient Clipping</label>
              <input v-model.number="trainingConfig.training_config.gradient_clipping" class="form-input" type="number" min="0" step="0.1" />
            </div>
          </div>

          <div v-else class="hyperparameter-grid">
            <div class="form-group compact">
              <label>Learning Rate</label>
              <input v-model.number="trainingConfig.training_config.learning_rate" class="form-input" type="number" min="0" step="0.000001" />
            </div>
            <div class="form-group compact">
              <label>Batch Size</label>
              <input v-model.number="trainingConfig.training_config.batch_size" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Epochs</label>
              <input v-model.number="trainingConfig.training_config.epochs" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Weight Decay</label>
              <input v-model.number="trainingConfig.training_config.weight_decay" class="form-input" type="number" min="0" step="0.01" />
            </div>
            <div class="form-group compact">
              <label>Warmup Ratio</label>
              <input v-model.number="trainingConfig.training_config.warmup_ratio" class="form-input" type="number" min="0" max="1" step="0.01" />
            </div>
            <div class="form-group compact">
              <label>Optimizer</label>
              <AppDropdownSelect
                v-model="trainingConfig.training_config.optimizer"
                :options="xlmrOptimizerOptions"
                aria-label="Optimizer"
              />
            </div>
            <div class="form-group compact">
              <label>Scheduler</label>
              <AppDropdownSelect
                v-model="trainingConfig.training_config.scheduler"
                :options="schedulerOptions"
                aria-label="Scheduler"
              />
            </div>
            <div class="form-group compact">
              <label>Early Stopping Patience</label>
              <input v-model.number="trainingConfig.training_config.early_stopping_patience" class="form-input" type="number" min="1" />
            </div>
            <div class="form-group compact">
              <label>Gradient Clipping</label>
              <input v-model.number="trainingConfig.training_config.gradient_clipping" class="form-input" type="number" min="0" step="0.1" />
            </div>
          </div>

          <div class="form-group compact config-version-group">
            <label>Version</label>
            <input v-model.trim="trainingConfig.version" class="form-input" type="text" />
          </div>
        </section>
      </div>
      <div class="modal-footer">
        <button class="secondary-action-button" :disabled="isStarting" @click="$emit('close')">Cancel</button>
        <button class="primary-action-button" :disabled="isStarting" @click="$emit('start')">
          {{ isStarting ? "Starting..." : "Start Training" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Purpose: Render Start Training modal and advanced parameter form sections.
 * Used by: src/views/Training.vue
 * Created for: Extract training form UI from page-level logic.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import AppIcon from "../ui/AppIcon.vue";
import AppDropdownSelect from "../ui/AppDropdownSelect.vue";

const showTrainingConfigHint = ref(false);
const showTrainingStartHint = ref(false);
const trainingConfigInfoRef = ref(null);
const trainingStartInfoRef = ref(null);
const trainingModelDropdownRef = ref(null);
const trainingDatasetDropdownRef = ref(null);
const isTrainingModelMenuOpen = ref(false);
const isTrainingDatasetMenuOpen = ref(false);

const props = defineProps({
  visible: { type: Boolean, default: false },
  modelName: { type: String, default: '' },
  selectedTrainingModel: { type: String, default: '' },
  selectedDataset: { type: [String, Number], default: '' },
  datasets: { type: Array, default: () => [] },
  trainingConfig: { type: Object, required: true },
  trainingModelOptions: { type: Array, default: () => [] },
  showAdvancedTrainingConfig: { type: Boolean, default: false },
  isConfigDefaultsLoading: { type: Boolean, default: false },
  isStarting: { type: Boolean, default: false },
});

const emit = defineEmits([
  'close',
  'start',
  'model-name-input',
  'model-change',
  'update:modelName',
  'update:selectedTrainingModel',
  'update:selectedDataset',
  'update:showAdvancedTrainingConfig',
]);

const booleanSelectOptions = [
  { value: true, label: "True" },
  { value: false, label: "False" },
];

const dnnOptimizerOptions = [
  { value: "adam", label: "adam" },
  { value: "adamw", label: "adamw" },
];

const xlmrOptimizerOptions = [
  { value: "adamw", label: "adamw" },
  { value: "adam", label: "adam" },
];

const schedulerOptions = [
  { value: "linear", label: "linear" },
  { value: "cosine", label: "cosine" },
];

const onModelNameInput = (event) => {
  const value = event?.target?.value ?? '';
  emit('update:modelName', value);
  emit('model-name-input');
};

const selectedTrainingModelLabel = computed(() => {
  const selectedValue = String(props.selectedTrainingModel ?? "");
  const matched = props.trainingModelOptions.find(
    (option) => String(option?.value ?? "") === selectedValue
  );
  return String(matched?.label ?? "Select model").trim() || "Select model";
});

const selectedTrainingDatasetLabel = computed(() => {
  const selectedValue = String(props.selectedDataset ?? "").trim();
  if (!selectedValue) {
    return "-- Please select a dataset --";
  }
  const matched = props.datasets.find(
    (dataset) => String(dataset?.id ?? "") === selectedValue
  );
  return String(matched?.name ?? "-- Please select a dataset --").trim() || "-- Please select a dataset --";
});

const closePrimaryDropdownMenus = () => {
  isTrainingModelMenuOpen.value = false;
  isTrainingDatasetMenuOpen.value = false;
};

const applyTrainingModelSelection = (rawValue) => {
  const value = String(rawValue ?? "");
  showTrainingConfigHint.value = false;
  showTrainingStartHint.value = false;
  if (value === String(props.selectedTrainingModel ?? "")) {
    return;
  }
  emit('update:selectedTrainingModel', value);
  emit('model-change');
};

const toggleTrainingModelMenu = () => {
  const nextState = !isTrainingModelMenuOpen.value;
  isTrainingModelMenuOpen.value = nextState;
  if (nextState) {
    isTrainingDatasetMenuOpen.value = false;
  }
};

const toggleTrainingDatasetMenu = () => {
  const nextState = !isTrainingDatasetMenuOpen.value;
  isTrainingDatasetMenuOpen.value = nextState;
  if (nextState) {
    isTrainingModelMenuOpen.value = false;
  }
};

const selectTrainingModel = (value) => {
  applyTrainingModelSelection(value);
  isTrainingModelMenuOpen.value = false;
};

const selectTrainingDataset = (value) => {
  emit('update:selectedDataset', String(value ?? ""));
  isTrainingDatasetMenuOpen.value = false;
};

const toggleAdvanced = () => {
  emit('update:showAdvancedTrainingConfig', !Boolean(props.showAdvancedTrainingConfig));
};

const toggleTrainingConfigHint = () => {
  showTrainingConfigHint.value = !showTrainingConfigHint.value;
  if (showTrainingConfigHint.value) {
    showTrainingStartHint.value = false;
  }
};

const toggleTrainingStartHint = () => {
  showTrainingStartHint.value = !showTrainingStartHint.value;
  if (showTrainingStartHint.value) {
    showTrainingConfigHint.value = false;
  }
};

const isConfigObject = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const toLabel = (key) =>
  String(key || "")
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const getFieldControlType = (value) => {
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number" && Number.isFinite(value)) return "number";
  return "text";
};

const collectSectionEntries = (sectionName) => {
  const section = props.trainingConfig?.[sectionName];
  if (!isConfigObject(section)) return [];

  return Object.keys(section)
    .sort((left, right) => left.localeCompare(right))
    .map((key) => ({
      key,
      label: toLabel(key),
      controlType: getFieldControlType(section[key]),
    }));
};

const sgdModelConfigEntries = computed(() => collectSectionEntries("model_config"));
const sgdTrainingConfigEntries = computed(() => collectSectionEntries("training_config"));

const ensureSection = (sectionName) => {
  if (!isConfigObject(props.trainingConfig?.[sectionName])) {
    props.trainingConfig[sectionName] = {};
  }
  return props.trainingConfig[sectionName];
};

const readConfigField = (sectionName, key) => {
  const section = props.trainingConfig?.[sectionName];
  if (!isConfigObject(section)) return "";
  const value = section[key];
  return value ?? "";
};

const writeTextField = (sectionName, key, rawValue) => {
  const section = ensureSection(sectionName);
  section[key] = String(rawValue ?? "");
};

const writeNumberField = (sectionName, key, rawValue) => {
  const section = ensureSection(sectionName);
  if (rawValue === "") {
    section[key] = "";
    return;
  }
  const numeric = Number(rawValue);
  section[key] = Number.isFinite(numeric) ? numeric : section[key];
};

const writeBooleanField = (sectionName, key, rawValue) => {
  const section = ensureSection(sectionName);
  if (rawValue === true || rawValue === false) {
    section[key] = rawValue;
    return;
  }
  section[key] = String(rawValue).trim().toLowerCase() === "true";
};

const trainingConfigHelp = computed(() => {
  const modelType = String(props.selectedTrainingModel || "").trim().toLowerCase();

  if (modelType === "sgdclassifier") {
    return {
      title: "Training controls (SGDClassifier)",
      lines: [
        "Fields are loaded from backend defaults for SGDClassifier.",
        "Model Config and Training Config sections map directly to backend payload sections.",
        "Edit only the parameters you want to override from backend defaults.",
      ],
    };
  }

  if (modelType === "svm") {
    return {
      title: "Training controls (SVM)",
      lines: [
        "Max Iter: maximum optimizer iterations. Increase if model does not converge.",
      ],
    };
  }

  if (modelType === "mnb") {
    return {
      title: "Training controls (MNB)",
      lines: [
        "No extra training hyperparameters are required for MNB in this form.",
      ],
    };
  }

  if (modelType === "dnn") {
    return {
      title: "Training controls (DNN)",
      lines: [
        "Learning Rate: update step size; smaller is more stable, larger trains faster.",
        "Batch Size: samples per update; larger uses more memory.",
        "Epochs: full passes over training data.",
        "Early Stopping + Patience: stop when validation stops improving.",
        "Gradient Clipping: prevents unstable gradient spikes.",
      ],
    };
  }

  return {
    title: "Training controls (XLM-R)",
    lines: [
      "Learning Rate: keep small for transformer fine-tuning.",
      "Batch Size: larger is faster but needs more memory.",
      "Epochs: full passes over training data.",
      "Weight Decay: regularization to reduce overfitting.",
      "Warmup Ratio + Scheduler: stabilize optimization at early steps.",
      "Early Stopping Patience: stop when validation no longer improves.",
      "Gradient Clipping: improves training stability.",
    ],
  };
});

const handleDocumentClick = (event) => {
  const target = event?.target;
  if (!(target instanceof Node)) {
    return;
  }

  if (
    isTrainingModelMenuOpen.value &&
    trainingModelDropdownRef.value &&
    !trainingModelDropdownRef.value.contains(target)
  ) {
    isTrainingModelMenuOpen.value = false;
  }

  if (
    isTrainingDatasetMenuOpen.value &&
    trainingDatasetDropdownRef.value &&
    !trainingDatasetDropdownRef.value.contains(target)
  ) {
    isTrainingDatasetMenuOpen.value = false;
  }

  if (!showTrainingConfigHint.value && !showTrainingStartHint.value) {
    return;
  }

  if (
    showTrainingConfigHint.value &&
    trainingConfigInfoRef.value &&
    !trainingConfigInfoRef.value.contains(target)
  ) {
    showTrainingConfigHint.value = false;
  }

  if (
    showTrainingStartHint.value &&
    trainingStartInfoRef.value &&
    !trainingStartInfoRef.value.contains(target)
  ) {
    showTrainingStartHint.value = false;
  }
};

watch(
  () => props.visible,
  (isVisible) => {
    if (!isVisible) {
      closePrimaryDropdownMenus();
      showTrainingConfigHint.value = false;
      showTrainingStartHint.value = false;
    }
  }
);

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
});
</script>

<style scoped>
.modal-header-title-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.training-start-info-anchor {
  display: inline-flex;
  align-items: center;
}

.training-config-info-anchor {
  display: inline-flex;
  align-items: center;
  margin-left: 0;
}

.training-config-title-row {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
}

.training-config-title-text {
  display: inline-flex;
  align-items: center;
  line-height: 1.2;
}

.dataset-search-help-btn {
  width: auto;
  min-width: 0;
  height: auto;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 0.15s ease;
  margin-right: 0;
  position: relative;
  z-index: 5;
  padding: 0;
}

.dataset-search-help-wrap {
  position: relative;
  flex: 0 0 auto;
}

.dataset-search-help-btn:hover,
.dataset-search-help-btn:focus-visible {
  background: transparent;
  color: #166534;
  outline: none;
}

.dataset-search-help-wrap .search-help-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 290;
  width: min(320px, calc(100vw - 40px));
  background: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.16);
  padding: 10px 12px;
}

.dataset-search-help-wrap .search-help-title {
  margin: 0 0 8px;
  font-size: 0.9rem;
  font-weight: 700;
  color: #0f172a;
}

.dataset-search-help-wrap .search-help-popover ul {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 5px;
}

.dataset-search-help-wrap .search-help-popover li {
  font-size: 0.82rem;
  line-height: 1.3;
  color: #334155;
  text-align: left;
}

.search-help-popover--training-start {
  left: auto;
  right: 0;
}
</style>
