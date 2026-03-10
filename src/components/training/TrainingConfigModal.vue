<template>
  <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Start New Training</h2>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label>Model Display Name</label>
          <input
            :value="modelName"
            class="form-input"
            placeholder="Set a name for your model"
            @input="onModelNameInput"
          />
        </div>
        <div class="form-group">
          <label>Select Model</label>
          <select
            :value="selectedTrainingModel"
            class="form-select"
            @change="onModelTypeChange"
          >
            <option
              v-for="option in trainingModelOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Select Dataset</label>
          <select
            :value="selectedDataset"
            class="form-select"
            @change="$emit('update:selectedDataset', $event.target.value)"
          >
            <option value="">-- Please select a dataset --</option>
            <option v-for="d in datasets" :key="d.id" :value="d.id">
              {{ d.name }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Description</label>
          <input
            v-model.trim="trainingConfig.description"
            class="form-input"
            placeholder="Describe this training setup"
          />
        </div>

        <div class="advanced-config-toggle-wrap">
          <button
            type="button"
            class="advanced-config-toggle"
            :class="{ open: showAdvancedTrainingConfig }"
            @click="toggleAdvanced"
          >
            <span class="advanced-config-toggle-main">
              <i class="mdi mdi-tune-variant advanced-config-leading" aria-hidden="true" />
              <span class="advanced-config-toggle-label">
                {{
                  showAdvancedTrainingConfig
                    ? "Hide Advanced Settings"
                    : "Advanced Settings"
                }}
              </span>
            </span>
            <span class="advanced-config-toggle-state" :class="{ active: showAdvancedTrainingConfig }">
              {{ showAdvancedTrainingConfig ? "On" : "Default" }}
            </span>
            <i class="mdi mdi-chevron-down advanced-config-chevron" aria-hidden="true" />
          </button>
        </div>

        <section
          v-if="showAdvancedTrainingConfig"
          class="hyperparameter-panel"
          aria-label="Hyperparameter configuration"
        >
          <h3 class="hyperparameter-title">Configuration</h3>

          <div v-if="selectedTrainingModel === 'sgdclassifier'" class="hyperparameter-grid">
            <h4 class="config-section-title">Data Handling</h4>
            <div class="form-group compact">
              <label>Oversampler</label>
              <select v-model="trainingConfig.data_config.oversampler" class="form-select">
                <option value="none">None</option>
                <option value="smote">SMOTE</option>
              </select>
            </div>
            <div v-if="trainingConfig.data_config.oversampler === 'smote'" class="form-group compact">
              <label>k_neighbors</label>
              <input
                v-model.number="trainingConfig.oversampler_config.k_neighbors"
                class="form-input"
                type="number"
                min="1"
              />
            </div>
            <div v-if="trainingConfig.data_config.oversampler === 'smote'" class="form-group compact">
              <label>sampling_strategy</label>
              <input
                v-model="trainingConfig.oversampler_config.sampling_strategy"
                class="form-input"
                type="text"
              />
            </div>

            <h4 class="config-section-title">Model Config</h4>
            <div class="form-group compact">
              <label>Loss</label>
              <select v-model="trainingConfig.model_config.loss" class="form-select">
                <option value="log_loss">log_loss</option>
                <option value="hinge">hinge</option>
              </select>
            </div>
            <div class="form-group compact">
              <label>Random State</label>
              <input
                v-model.number="trainingConfig.model_config.random_state"
                class="form-input"
                type="number"
              />
            </div>

            <h4 class="config-section-title">Training Config</h4>
            <div class="form-group compact">
              <label>Early Stopping</label>
              <select v-model="trainingConfig.training_config.early_stopping" class="form-select">
                <option :value="true">True</option>
                <option :value="false">False</option>
              </select>
            </div>
            <div class="form-group compact">
              <label>n_jobs</label>
              <input
                v-model.number="trainingConfig.training_config.n_jobs"
                class="form-input"
                type="number"
              />
            </div>
            <div class="form-group compact">
              <label>Max Iter</label>
              <input
                v-model.number="trainingConfig.training_config.max_iter"
                class="form-input"
                type="number"
                min="1"
              />
            </div>
          </div>

          <div v-else class="hyperparameter-grid">
            <h4 class="config-section-title">Data Config</h4>
            <div class="form-group compact">
              <label>Max Sequence Length</label>
              <input
                v-model.number="trainingConfig.data_config.max_length"
                class="form-input"
                type="number"
                min="8"
                step="1"
              />
            </div>
            <div class="form-group compact">
              <label>Class Weight</label>
              <select v-model="trainingConfig.data_config.class_weight" class="form-select">
                <option value="none">None</option>
                <option value="balanced">Balanced</option>
              </select>
            </div>

            <h4 class="config-section-title">Model Config</h4>
            <div class="form-group compact">
              <label>Pretrained Model Name</label>
              <select v-model="trainingConfig.model_config.pretrained_model_name" class="form-select">
                <option value="xlm-roberta-base">xlm-roberta-base</option>
                <option value="xlm-roberta-large">xlm-roberta-large</option>
              </select>
            </div>
            <div class="form-group compact">
              <label>Freeze Encoder</label>
              <select v-model="trainingConfig.model_config.freeze_encoder" class="form-select">
                <option :value="false">False</option>
                <option :value="true">True</option>
              </select>
            </div>

            <h4 class="config-section-title">Training Config</h4>
            <div class="form-group compact">
              <label>Learning Rate</label>
              <input
                v-model.number="trainingConfig.training_config.learning_rate"
                class="form-input"
                type="number"
                min="0"
                step="0.000001"
              />
            </div>
            <div class="form-group compact">
              <label>Batch Size</label>
              <input
                v-model.number="trainingConfig.training_config.batch_size"
                class="form-input"
                type="number"
                min="1"
                step="1"
              />
            </div>
            <div class="form-group compact">
              <label>Epochs</label>
              <input
                v-model.number="trainingConfig.training_config.epochs"
                class="form-input"
                type="number"
                min="1"
                step="1"
              />
            </div>
            <div class="form-group compact">
              <label>Weight Decay</label>
              <input
                v-model.number="trainingConfig.training_config.weight_decay"
                class="form-input"
                type="number"
                min="0"
                step="0.01"
              />
            </div>
            <div class="form-group compact">
              <label>Warmup Ratio</label>
              <input
                v-model.number="trainingConfig.training_config.warmup_ratio"
                class="form-input"
                type="number"
                min="0"
                max="1"
                step="0.01"
              />
            </div>
            <div class="form-group compact">
              <label>Optimizer</label>
              <select v-model="trainingConfig.training_config.optimizer" class="form-select">
                <option value="adamw">adamw</option>
                <option value="adam">adam</option>
              </select>
            </div>
            <div class="form-group compact">
              <label>Scheduler</label>
              <select v-model="trainingConfig.training_config.scheduler" class="form-select">
                <option value="linear">linear</option>
                <option value="cosine">cosine</option>
              </select>
            </div>
            <div class="form-group compact">
              <label>Early Stopping Patience</label>
              <input
                v-model.number="trainingConfig.training_config.early_stopping_patience"
                class="form-input"
                type="number"
                min="1"
                step="1"
              />
            </div>
            <div class="form-group compact">
              <label>Gradient Clipping</label>
              <input
                v-model.number="trainingConfig.training_config.gradient_clipping"
                class="form-input"
                type="number"
                min="0"
                step="0.1"
              />
            </div>
          </div>

          <div class="form-group compact config-version-group">
            <label>Version</label>
            <input v-model.trim="trainingConfig.version" class="form-input" type="text" />
          </div>
        </section>
      </div>
      <div class="modal-footer">
        <button class="secondary-action-button" @click="$emit('close')">Cancel</button>
        <button class="primary-action-button" @click="$emit('start')">Start Training</button>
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
const props = defineProps({
  visible: { type: Boolean, default: false },
  modelName: { type: String, default: '' },
  selectedTrainingModel: { type: String, default: '' },
  selectedDataset: { type: [String, Number], default: '' },
  datasets: { type: Array, default: () => [] },
  trainingConfig: { type: Object, required: true },
  trainingModelOptions: { type: Array, default: () => [] },
  showAdvancedTrainingConfig: { type: Boolean, default: false },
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

const onModelNameInput = (event) => {
  const value = event?.target?.value ?? '';
  emit('update:modelName', value);
  emit('model-name-input');
};

const onModelTypeChange = (event) => {
  const value = event?.target?.value ?? '';
  emit('update:selectedTrainingModel', value);
  emit('model-change');
};

const toggleAdvanced = () => {
  emit('update:showAdvancedTrainingConfig', !Boolean(props.showAdvancedTrainingConfig));
};
</script>
