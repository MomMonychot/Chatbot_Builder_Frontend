<!-- File: src/components/training/TrainingProgressPopup.vue | Purpose: TrainingProgressPopup reusable UI component. -->
<template>
  <div v-if="visible" class="training-progress-overlay">
    <section ref="popupRef" class="training-progress-popup" role="status" aria-live="polite">
      <header class="training-progress-popup-head">
        <h2>{{ title }}</h2>
      </header>

      <p class="training-progress-popup-stage" :class="toneClass">
        {{ stage }}
      </p>

      <div class="training-progress-stepper" :class="{ error: hasError, warning: isCanceled || isCanceling }">
        <span class="training-progress-stepper-line" />
        <span class="training-progress-stepper-line-active" :style="{ width: `${stepLineWidth}%` }" />

        <div v-for="(step, stepIndex) in stepItems" :key="`training-step-${stepIndex}`"
          class="training-progress-stepper-item" :class="`is-${step.status}`">
          <span class="training-progress-stepper-dot">
            <i v-if="step.status === 'complete'" class="mdi mdi-check" aria-hidden="true" />
            <i v-else-if="step.status === 'error'" class="mdi mdi-close" aria-hidden="true" />
            <i v-else-if="step.status === 'warning'" class="mdi mdi-stop" aria-hidden="true" />
          </span>
          <span class="training-progress-stepper-label">{{ step.label }}</span>
        </div>
      </div>

      <div class="training-progress-meta">
        <p class="training-progress-meta-line">Task ID: {{ taskId || '-' }}</p>
        <p v-if="progress !== null" class="training-progress-meta-line">Progress: {{ progress }}%</p>
        <p class="training-progress-meta-line">Elapsed: {{ elapsedLabel }}</p>
      </div>

      <div class="training-progress-actions">
        <button v-if="isActive" type="button" class="secondary-action-button danger-action-button"
          :disabled="state === 'canceling' || !taskId" @click="$emit('cancel')">
          {{ state === 'canceling' ? 'Canceling...' : 'Cancel' }}
        </button>
        <button v-if="isActive" type="button" class="secondary-action-button" @click="$emit('hide')">
          Run in background
        </button>
        <button v-else type="button" class="primary-action-button" @click="$emit('close')">
          Close
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useClickOutside } from "../../composables/useClickOutside";

/**
 * Purpose: Render training progress popup with stepper and action buttons.
 * Used by: src/views/Training.vue
 * Created for: Centralize long-running training progress UI.
 */
const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  stage: { type: String, default: '' },
  toneClass: { type: String, default: 'info' },
  hasError: { type: Boolean, default: false },
  isCanceled: { type: Boolean, default: false },
  isCanceling: { type: Boolean, default: false },
  stepItems: { type: Array, default: () => [] },
  stepLineWidth: { type: Number, default: 0 },
  taskId: { type: String, default: '' },
  progress: { type: Number, default: null },
  elapsedLabel: { type: String, default: '00:00' },
  isActive: { type: Boolean, default: false },
  state: { type: String, default: 'idle' },
});

// emit: Event emitter for this component.
const emit = defineEmits(['overlay-click', 'cancel', 'hide', 'close']);

// popupRef: Reactive state bound to template behavior.
const popupRef = ref(null);
// Handle closing popup when clicking outside its content area
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Popup Content
  if (props.visible && !popupRef.value?.contains(target)) {
    emit("overlay-click");
  }
});
</script>
