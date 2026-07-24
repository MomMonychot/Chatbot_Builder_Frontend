<!-- File: src/components/training/TrainingConfigModal.vue | Purpose: TrainingConfigModal reusable UI component. -->
<template>
  <div
    v-if="visible"
    :class="asPage ? 'training-config-page' : 'modal-overlay'"
    @click.self="handleContainerClick"
  >
    <div class="modal-content" :class="{ 'modal-content-page': asPage }">
      <div v-if="!asPage" class="modal-header">
        <div class="modal-header-title-row flex items-center gap-2">
          <h2>{{ t("training.startNewTraining") }}</h2>
          <span
            ref="trainingStartInfoRef"
            class="relative inline-flex shrink-0 items-center"
            @click.stop
          >
            <button
              type="button"
              class="relative z-[5] inline-flex h-5 w-5 min-w-5 items-center justify-center self-center rounded-full border-0 bg-transparent p-0 text-green-700 transition-colors duration-150 hover:text-green-800 focus-visible:text-green-800 focus-visible:outline-none"
              :aria-label="t('training.toggleStartTrainingHelp')"
              :aria-expanded="showTrainingStartHint ? 'true' : 'false'"
              @click.stop="toggleTrainingStartHint"
            >
              <AppIcon name="info" size="sm" />
            </button>
            <div
              v-if="showTrainingStartHint"
              class="absolute right-0 top-[calc(100%+8px)] z-[290] w-[min(320px,calc(100vw-40px))] rounded-[10px] border border-[#d1d5db] bg-white px-3 py-2.5 shadow-[0_14px_28px_rgba(15,23,42,0.16)]"
            >
              <p class="mb-2 text-[0.9rem] font-bold text-slate-900">{{ t("training.startTrainingHelp") }}</p>
              <ul class="m-0 grid gap-[5px] pl-[18px]">
                <li v-for="line in startTrainingHelpLines" :key="line">{{ line }}</li>
              </ul>
            </div>
          </span>
        </div>
      </div>
      <div class="modal-body">
        <div v-if="showSelectionTab" class="form-group">
          <label>{{ t("training.modelDisplayName") }}</label>
          <input :value="modelName" class="form-input" :placeholder="t('training.modelDisplayNamePlaceholder')" @input="onModelNameInput" />
        </div>
        <div v-if="showSelectionTab" class="form-group">
          <label>{{ t("training.selectModel") }}</label>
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
              :aria-label="t('training.selectModelAria')"
              @click.stop="toggleTrainingModelMenu"
            >
              <span class="training-modal-main-trigger-text">{{ selectedTrainingModelLabel }}</span>
              <AppIcon name="chevron-down" />
            </button>
            <div v-if="isTrainingModelMenuOpen" class="training-modal-main-menu" role="listbox">
              <button
                v-for="option in trainingModelOptions"
                :key="`training-model-option-${option.value}`"
                type="button"
                class="training-modal-main-option training-modal-model-option"
                :class="{ active: String(option.value) === String(selectedTrainingModel) }"
                :aria-selected="String(String(option.value) === String(selectedTrainingModel))"
                @click.stop="selectTrainingModel(option.value)"
              >
                <span class="training-modal-main-option-copy">
                  <span class="training-modal-main-option-label">{{ option.label }}</span>
                  <span
                    v-if="String(option.description || '').trim()"
                    class="training-modal-main-option-description"
                  >
                    ({{ option.description }})
                  </span>
                </span>
                <AppIcon
                  name="check"
                  class="training-modal-main-option-check"
                  :class="{ visible: String(option.value) === String(selectedTrainingModel) }"
                />
              </button>
            </div>
          </div>
        </div>
        <div v-if="showSelectionTab" class="form-group">
          <label>{{ t("training.selectDataset") }}</label>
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
              :aria-label="t('training.selectDatasetAria')"
              @click.stop="toggleTrainingDatasetMenu"
            >
              <span class="training-modal-main-trigger-text">{{ selectedTrainingDatasetLabel }}</span>
              <AppIcon name="chevron-down" />
            </button>
            <div v-if="isTrainingDatasetMenuOpen" class="training-modal-main-menu" role="listbox">
              <button
                type="button"
                class="training-modal-main-option"
                :class="{ active: String(selectedDataset || '') === '' }"
                :aria-selected="String(String(selectedDataset || '') === '')"
                @click.stop="selectTrainingDataset('')"
              >
                <span class="training-modal-main-option-label">{{ t("training.selectDatasetPlaceholder") }}</span>
                <AppIcon
                  name="check"
                  class="training-modal-main-option-check"
                  :class="{ visible: String(selectedDataset || '') === '' }"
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
                <span class="training-modal-main-option-copy training-modal-dataset-option-copy">
                  <span class="training-modal-main-option-label">{{ d.name }}</span>
                  <span class="training-modal-main-option-description">
                    {{ getTrainingDatasetScopeLabel(d) }}
                  </span>
                </span>
                <AppIcon
                  name="check"
                  class="training-modal-main-option-check"
                  :class="{ visible: String(d.id) === String(selectedDataset) }"
                />
              </button>
            </div>
          </div>
        </div>
        <div v-if="showSelectionTab" class="form-group">
          <label>{{ t("training.description") }}</label>
          <input v-model.trim="trainingConfig.description" class="form-input" :placeholder="t('training.descriptionPlaceholder')" />
        </div>
        <section
          v-if="showHyperparameterPage"
          class="hyperparameter-panel"
          :class="{ 'hyperparameter-page-panel': asPage && showAdvancedTab }"
          aria-label="Hyperparameter configuration"
        >
          <template v-if="!asPage">
            <h3 class="hyperparameter-title training-config-title-row inline-flex items-center gap-2">
              <span class="training-config-title-text">
                {{ showAdvancedTab ? t("training.advancedSettings") : t("training.trainingConfiguration") }}
              </span>
              <span ref="trainingConfigInfoRef" class="relative ml-0 inline-flex shrink-0 items-center" @click.stop>
                <button
                  type="button"
                  class="relative z-[5] inline-flex h-5 w-5 min-w-5 items-center justify-center self-center rounded-full border-0 bg-transparent p-0 text-green-700 transition-colors duration-150 hover:text-green-800 focus-visible:text-green-800 focus-visible:outline-none"
                  aria-label="Toggle training configuration info"
                  :aria-expanded="showTrainingConfigHint ? 'true' : 'false'"
                  @click.stop="toggleTrainingConfigHint"
                >
                  <AppIcon name="info" size="sm" />
                </button>
                <div
                  v-if="showTrainingConfigHint"
                  class="absolute left-0 top-[calc(100%+8px)] z-[290] w-[min(320px,calc(100vw-40px))] rounded-[10px] border border-[#d1d5db] bg-white px-3 py-2.5 shadow-[0_14px_28px_rgba(15,23,42,0.16)]"
                >
                  <p class="mb-2 text-[0.9rem] font-bold text-slate-900">{{ trainingConfigHelp.title }}</p>
                  <ul class="m-0 grid gap-[5px] pl-[18px]">
                    <li v-for="line in trainingConfigHelp.lines" :key="line" class="text-left text-[0.82rem] leading-[1.3] text-slate-700">
                      {{ line }}
                    </li>
                  </ul>
                </div>
              </span>
            </h3>
            <div style="border-top: 2px dashed #d7dde5; margin: 10px 0 16px;"></div>
          </template>

          <!-- Redesigned Grouped Layout -->
          <div class="advanced-config-tabs flex gap-4 border-b border-gray-200 mb-4 pb-2">
            <button
              type="button"
              class="tab-btn px-4 py-2 font-medium text-sm transition-all border-b-2"
              :class="activeSubTab === 'network' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'"
              @click="activeSubTab = 'network'"
            >
              Network & Optimization
            </button>
            <button
              type="button"
              class="tab-btn px-4 py-2 font-medium text-sm transition-all border-b-2"
              :class="activeSubTab === 'imbalance' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'"
              @click="activeSubTab = 'imbalance'"
            >
              Imbalance Strategy & Data
            </button>
          </div>

          <div v-show="activeSubTab === 'network'">
            <!-- SGD Hyperparameters -->
            <div v-if="selectedTrainingModel === 'sgdclassifier'" class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                <AppIcon name="settings" size="sm" /> Linear Model Configurations
              </h4>
              <div class="hyperparameter-grid">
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
              </div>
              <p v-if="isConfigDefaultsLoading" class="config-hint text-xs text-gray-500 mt-2">Loading SGD defaults...</p>
              <p v-else-if="sgdModelConfigEntries.length === 0 && sgdTrainingConfigEntries.length === 0" class="config-hint text-xs text-gray-500 mt-2">No editable SGD fields found.</p>
            </div>

            <!-- SVM Hyperparameters -->
            <div v-else-if="selectedTrainingModel === 'svm'" class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                <AppIcon name="settings" size="sm" /> SVM Solver parameters
              </h4>
              <div class="hyperparameter-grid">
                <div class="form-group compact">
                  <label>Max Iter</label>
                  <input v-model.number="trainingConfig.training_config.max_iter" class="form-input" type="number" min="1" />
                </div>
              </div>
            </div>

            <!-- MNB Hyperparameters -->
            <div v-else-if="selectedTrainingModel === 'mnb'" class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <p class="config-hint text-sm text-gray-600">MNB uses standard backend defaults. No extra architectural configurations are required.</p>
            </div>

            <!-- MLP/DNN Hyperparameters -->
            <div v-else-if="selectedTrainingModel === 'dnn'" class="space-y-4">
              <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4">
                <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                  <AppIcon name="activity" size="sm" /> Optimizer & Convergence
                </h4>
                <div class="hyperparameter-grid">
                  <div class="form-group compact">
                    <label>Optimizer</label>
                    <AppDropdownSelect v-model="trainingConfig.training_config.optimizer" :options="dnnOptimizerOptions" aria-label="Optimizer" />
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
                </div>
              </div>

              <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4">
                <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                  <AppIcon name="shield" size="sm" /> Early Stopping & Regularization
                </h4>
                <div class="hyperparameter-grid">
                  <div class="form-group compact">
                    <label>Early Stopping</label>
                    <AppDropdownSelect v-model="trainingConfig.training_config.early_stopping" :options="booleanSelectOptions" aria-label="Early Stopping" />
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
              </div>
            </div>

            <!-- BiLSTM Hyperparameters -->
            <div v-else class="space-y-4">
              <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4">
                <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                  <AppIcon name="activity" size="sm" /> Optimizer & Scheduler
                </h4>
                <div class="hyperparameter-grid">
                  <div class="form-group compact">
                    <label>Optimizer</label>
                    <AppDropdownSelect v-model="trainingConfig.training_config.optimizer" :options="bilstmOptimizerOptions" aria-label="Optimizer" />
                  </div>
                  <div class="form-group compact">
                    <label>Scheduler</label>
                    <AppDropdownSelect v-model="trainingConfig.training_config.scheduler" :options="schedulerOptions" aria-label="Scheduler" />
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
                    <label>Weight Decay</label>
                    <input v-model.number="trainingConfig.training_config.weight_decay" class="form-input" type="number" min="0" step="0.01" />
                  </div>
                  <div class="form-group compact">
                    <label>Warmup Ratio</label>
                    <input v-model.number="trainingConfig.training_config.warmup_ratio" class="form-input" type="number" min="0" max="1" step="0.01" />
                  </div>
                </div>
              </div>

              <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4">
                <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                  <AppIcon name="shield" size="sm" /> Early Stopping & Regularization
                </h4>
                <div class="hyperparameter-grid">
                  <div class="form-group compact">
                    <label>Early Stopping Patience</label>
                    <input v-model.number="trainingConfig.training_config.early_stopping_patience" class="form-input" type="number" min="1" />
                  </div>
                  <div class="form-group compact">
                    <label>Gradient Clipping</label>
                    <input v-model.number="trainingConfig.training_config.gradient_clipping" class="form-input" type="number" min="0" step="0.1" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-show="activeSubTab === 'imbalance'">
            <!-- Imbalance / Sampling Strategy Panel -->
            <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                <AppIcon name="bar-chart" size="sm" /> Imbalanced Dataset Balancing Policy
              </h4>
              <div class="hyperparameter-grid">
                <div class="form-group compact">
                  <label>Imbalance Strategy</label>
                  <AppDropdownSelect
                    :model-value="selectedImbalanceStrategy"
                    :options="imbalanceStrategyOptions"
                    aria-label="Imbalance Strategy"
                    @update:model-value="handleImbalanceStrategyChange"
                  />
                </div>

                <div v-if="selectedImbalanceStrategy === 'oversampler'" class="form-group compact">
                  <label>Oversampler Algorithm</label>
                  <AppDropdownSelect
                    :model-value="selectedOversamplerAlgorithm"
                    :options="oversamplerAlgorithmOptions"
                    aria-label="Oversampler algorithm"
                    @update:model-value="handleOversamplerAlgorithmChange"
                  />
                </div>

                <div v-if="selectedImbalanceStrategy === 'undersampler'" class="form-group compact">
                  <label>Undersampler Algorithm</label>
                  <AppDropdownSelect
                    :model-value="selectedUndersamplerAlgorithm"
                    :options="undersamplerAlgorithmOptions"
                    aria-label="Undersampler algorithm"
                    @update:model-value="handleUndersamplerAlgorithmChange"
                  />
                </div>

                <div v-if="selectedImbalanceStrategy === 'hybridsampler'" class="form-group compact">
                  <label>Hybrid Sampler Algorithm</label>
                  <AppDropdownSelect
                    :model-value="selectedHybridsamplerAlgorithm"
                    :options="hybridsamplerAlgorithmOptions"
                    aria-label="Hybrid sampler algorithm"
                    @update:model-value="handleHybridsamplerAlgorithmChange"
                  />
                </div>
              </div>
            </div>

            <!-- Deep Learning specific loss and weighting config -->
            <div v-if="!isSklearnModelSelected && trainingConfig.imbalance_config" class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4">
              <h4 class="text-green-800 font-semibold mb-3 flex items-center gap-2 text-sm">
                <AppIcon name="activity" size="sm" /> Loss & Class Weighting (DNN / RNN)
              </h4>
              <div class="hyperparameter-grid">
                <div class="form-group compact">
                  <label>Loss Function</label>
                  <AppDropdownSelect
                    v-model="trainingConfig.imbalance_config.loss"
                    :options="[{value: 'cross_entropy', label: 'cross_entropy'}, {value: 'focal', label: 'focal'}]"
                    aria-label="Loss Function"
                  />
                </div>
                <div v-if="trainingConfig.imbalance_config.loss === 'focal'" class="form-group compact">
                  <label>Focal Gamma</label>
                  <input v-model.number="trainingConfig.imbalance_config.focal_gamma" class="form-input" type="number" min="0" step="0.5" />
                </div>
                <div class="form-group compact">
                  <label>Use Class Weight</label>
                  <AppDropdownSelect
                    v-model="trainingConfig.imbalance_config.use_class_weight"
                    :options="booleanSelectOptions"
                    aria-label="Use Class Weight"
                  />
                </div>
                <div class="form-group compact">
                  <label>Use Weighted Sampler</label>
                  <AppDropdownSelect
                    v-model="trainingConfig.imbalance_config.use_weighted_sampler"
                    :options="booleanSelectOptions"
                    aria-label="Use Weighted Sampler"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Bottom Meta Controls -->
          <div class="grouped-config-card bg-slate-50 border border-slate-200 rounded-lg p-4 mt-4">
            <div class="hyperparameter-grid">
              <div class="form-group compact">
                <label>Model Version</label>
                <input v-model.trim="trainingConfig.version" class="form-input" type="text" placeholder="e.g. 1.0.0" />
              </div>
            </div>
          </div>
        </section>
      </div>
      <div class="modal-footer">
        <button
          v-if="!asPage"
          class="secondary-action-button"
          :disabled="isStarting"
          @click="$emit('close')"
        >
          {{ t("common.cancel") }}
        </button>
        <button class="primary-action-button" :disabled="isStarting" @click="$emit('start')">
          {{ isStarting ? t("training.starting") : t("training.startTraining") }}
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
import { useI18n } from "vue-i18n";
import AppIcon from "../ui/AppIcon.vue";
import AppDropdownSelect from "../ui/AppDropdownSelect.vue";

const { t, tm } = useI18n();
const showTrainingConfigHint = ref(false);
const showTrainingStartHint = ref(false);
const trainingConfigInfoRef = ref(null);
const trainingStartInfoRef = ref(null);
const trainingModelDropdownRef = ref(null);
const trainingDatasetDropdownRef = ref(null);
const isTrainingModelMenuOpen = ref(false);
const isTrainingDatasetMenuOpen = ref(false);
const activeSubTab = ref("network");

const props = defineProps({
  visible: { type: Boolean, default: false },
  modelName: { type: String, default: '' },
  selectedTrainingModel: { type: String, default: '' },
  selectedDataset: { type: [String, Number], default: '' },
  datasets: { type: Array, default: () => [] },
  trainingConfig: { type: Object, required: true },
  trainingModelOptions: { type: Array, default: () => [] },
  showAdvancedTrainingConfig: { type: Boolean, default: false },
  pageTab: { type: String, default: "selection" },
  isConfigDefaultsLoading: { type: Boolean, default: false },
  isStarting: { type: Boolean, default: false },
  asPage: { type: Boolean, default: false },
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

const getArrayMessage = (key) => {
  const value = tm(key);
  return Array.isArray(value) ? value.map((line) => String(line)) : [];
};

const startTrainingHelpLines = computed(() =>
  getArrayMessage("training.startTrainingHelpLines"),
);

const TECHNICAL_CONFIG_HELP = {
  sgdclassifier: {
    title: "Training controls (SGDClassifier)",
    lines: [
      "Fields are loaded from backend defaults for SGDClassifier.",
      "Model Config and Training Config sections map directly to backend payload sections.",
      "Edit only the parameters you want to override from backend defaults.",
    ],
  },
  svm: {
    title: "Training controls (SVM)",
    lines: [
      "Max Iter: maximum optimizer iterations. Increase if model does not converge.",
    ],
  },
  mnb: {
    title: "Training controls (MNB)",
    lines: [
      "No extra training hyperparameters are required for MNB in this form.",
    ],
  },
  dnn: {
    title: "Training controls (MLP)",
    lines: [
      "Learning Rate: update step size; smaller is more stable, larger trains faster.",
      "Batch Size: samples per update; larger uses more memory.",
      "Epochs: full passes over training data.",
      "Early Stopping + Patience: stop when validation stops improving.",
      "Gradient Clipping: prevents unstable gradient spikes.",
    ],
  },
  bilstm: {
    title: "Training controls (BiLSTM)",
    lines: [
      "Learning Rate: keep small for stable sequence-model training.",
      "Batch Size: larger is faster but needs more memory.",
      "Epochs: full passes over training data.",
      "Weight Decay: regularization to reduce overfitting.",
      "Warmup Ratio + Scheduler: stabilize optimization at early steps.",
      "Early Stopping Patience: stop when validation no longer improves.",
      "Gradient Clipping: improves training stability.",
    ],
  },
};

const handleContainerClick = () => {
  if (props.asPage) return;
  emit("close");
};

const booleanSelectOptions = [
  { value: true, label: "True" },
  { value: false, label: "False" },
];

const dnnOptimizerOptions = [
  { value: "adam", label: "adam" },
  { value: "adamw", label: "adamw" },
];

const bilstmOptimizerOptions = [
  { value: "adamw", label: "adamw" },
  { value: "adam", label: "adam" },
];

const schedulerOptions = [
  { value: "linear", label: "linear" },
  { value: "cosine", label: "cosine" },
];

const sklearnModelFamilies = new Set(["sgdclassifier", "svm", "mnb"]);

const imbalanceStrategyOptions = [
  { value: "none", label: "none" },
  { value: "oversampler", label: "oversampler" },
  { value: "undersampler", label: "undersampler" },
  { value: "hybridsampler", label: "hybridsampler" },
];

const oversamplerAlgorithmOptions = [
  { value: "smote", label: "smote" },
  { value: "adasyn", label: "adasyn" },
  { value: "borderlinesmote", label: "borderlinesmote" },
  { value: "svmsmote", label: "svmsmote" },
  { value: "kmeanssmote", label: "kmeanssmote" },
];

const undersamplerAlgorithmOptions = [
  { value: "randomundersampler", label: "randomundersampler" },
  { value: "nearmiss", label: "nearmiss" },
  { value: "tomeklinks", label: "tomeklinks" },
  { value: "editednearestneighbours", label: "editednearestneighbours" },
];

const hybridsamplerAlgorithmOptions = [
  { value: "smotetomek", label: "smotetomek" },
  { value: "smoteenn", label: "smoteenn" },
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
  return String(matched?.label ?? t("training.selectModel")).trim() || t("training.selectModel");
});

const selectedTrainingDatasetLabel = computed(() => {
  const selectedValue = String(props.selectedDataset ?? "").trim();
  if (!selectedValue) {
    return t("training.selectDatasetPlaceholder");
  }
  const matched = props.datasets.find(
    (dataset) => String(dataset?.id ?? "") === selectedValue
  );
  return formatTrainingDatasetLabel(matched);
});

const normalizeTrainingDatasetVisibility = (value) =>
  String(value || "").trim().toLowerCase() === "global"
    ? "global"
    : "organization";

const getTrainingDatasetVisibility = (dataset) =>
  normalizeTrainingDatasetVisibility(
    dataset?.visibility ?? (Number(dataset?.org_id) === 0 ? "global" : "organization")
  );

const getTrainingDatasetOrganizationName = (dataset) => {
  const explicitName = String(dataset?.organization_name || "").trim();
  if (explicitName) {
    return explicitName;
  }

  if (getTrainingDatasetVisibility(dataset) === "global") {
    return t("common.global");
  }

  const orgId = Number(dataset?.org_id ?? 0);
  return orgId > 0
    ? t("common.organizationWithId", { id: orgId })
    : t("userAccessPage.table.organization");
};

const getTrainingDatasetScopeLabel = (dataset) =>
  getTrainingDatasetVisibility(dataset) === "global"
    ? t("common.global")
    : getTrainingDatasetOrganizationName(dataset);

const formatTrainingDatasetLabel = (dataset) => {
  const name = String(dataset?.name || "").trim();
  if (!name) {
    return t("training.selectDatasetPlaceholder");
  }

  return `${name} - ${getTrainingDatasetScopeLabel(dataset)}`;
};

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

const showSelectionTab = computed(() =>
  props.asPage ? props.pageTab === "selection" : true,
);

const showAdvancedTab = computed(() =>
  props.asPage ? props.pageTab === "advanced" : false,
);

const showHyperparameterPage = computed(() =>
  props.asPage ? showAdvancedTab.value : Boolean(props.showAdvancedTrainingConfig),
);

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

const isSklearnModelSelected = computed(() =>
  sklearnModelFamilies.has(
    String(props.selectedTrainingModel || "").trim().toLowerCase(),
  ),
);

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

const normalizeImbalanceStrategy = (rawValue) => {
  const normalized = String(rawValue || "").trim().toLowerCase();
  if (normalized === "hybrid") {
    return "hybridsampler";
  }
  if (imbalanceStrategyOptions.some((option) => option.value === normalized)) {
    return normalized;
  }
  return "none";
};

const selectedImbalanceStrategy = computed(() =>
  normalizeImbalanceStrategy(readConfigField("data_config", "imbalance_strategy")),
);

const selectedOversamplerAlgorithm = computed(() => {
  const rawValue = String(readConfigField("data_config", "oversampler") || "")
    .trim()
    .toLowerCase();
  if (oversamplerAlgorithmOptions.some((option) => option.value === rawValue)) {
    return rawValue;
  }
  return oversamplerAlgorithmOptions[0].value;
});

const selectedUndersamplerAlgorithm = computed(() => {
  const rawValue = String(readConfigField("data_config", "undersampler") || "")
    .trim()
    .toLowerCase();
  if (
    undersamplerAlgorithmOptions.some((option) => option.value === rawValue)
  ) {
    return rawValue;
  }
  return undersamplerAlgorithmOptions[0].value;
});

const selectedHybridsamplerAlgorithm = computed(() => {
  const rawValue = String(readConfigField("data_config", "hybridsampler") || "")
    .trim()
    .toLowerCase();
  if (
    hybridsamplerAlgorithmOptions.some((option) => option.value === rawValue)
  ) {
    return rawValue;
  }
  return hybridsamplerAlgorithmOptions[0].value;
});

const handleImbalanceStrategyChange = (rawValue) => {
  const strategy = normalizeImbalanceStrategy(rawValue);
  const section = ensureSection("data_config");
  section.imbalance_strategy = strategy;

  if (strategy === "oversampler") {
    section.oversampler = selectedOversamplerAlgorithm.value;
    delete section.undersampler;
    delete section.hybridsampler;
    return;
  }

  if (strategy === "undersampler") {
    section.undersampler = selectedUndersamplerAlgorithm.value;
    delete section.oversampler;
    delete section.hybridsampler;
    return;
  }

  if (strategy === "hybridsampler") {
    section.hybridsampler = selectedHybridsamplerAlgorithm.value;
    delete section.oversampler;
    delete section.undersampler;
    return;
  }

  delete section.oversampler;
  delete section.undersampler;
  delete section.hybridsampler;
};

const handleOversamplerAlgorithmChange = (rawValue) => {
  const section = ensureSection("data_config");
  section.oversampler = String(rawValue || "").trim().toLowerCase();
  section.imbalance_strategy = "oversampler";
};

const handleUndersamplerAlgorithmChange = (rawValue) => {
  const section = ensureSection("data_config");
  section.undersampler = String(rawValue || "").trim().toLowerCase();
  section.imbalance_strategy = "undersampler";
};

const handleHybridsamplerAlgorithmChange = (rawValue) => {
  const section = ensureSection("data_config");
  section.hybridsampler = String(rawValue || "").trim().toLowerCase();
  section.imbalance_strategy = "hybridsampler";
};

const trainingConfigHelp = computed(() => {
  const modelType = String(props.selectedTrainingModel || "").trim().toLowerCase();
  return TECHNICAL_CONFIG_HELP[modelType] || TECHNICAL_CONFIG_HELP.bilstm;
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
