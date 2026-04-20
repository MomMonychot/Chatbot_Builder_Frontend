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
            <AppIcon v-if="step.status === 'complete'" name="mdi-check" />
            <AppIcon v-else-if="step.status === 'error'" name="mdi-close" />
            <AppIcon v-else-if="step.status === 'warning'" name="mdi-stop" />
          </span>
          <span class="training-progress-stepper-label">{{ step.label }}</span>
        </div>
      </div>

      <div class="training-progress-meta">
        <p class="training-progress-meta-line">{{ t("training.taskId") }}: {{ taskId || '-' }}</p>
        <p v-if="progress !== null" class="training-progress-meta-line">{{ t("training.progress") }}: {{ progress }}%</p>
        <p class="training-progress-meta-line">{{ t("training.elapsed") }}: {{ elapsedLabel }}</p>
      </div>

      <div class="training-progress-actions">
        <button v-if="isActive" type="button" class="secondary-action-button danger-action-button"
          :disabled="state === 'canceling' || !taskId" @click="$emit('cancel')">
          {{ state === 'canceling' ? t("common.canceling") : t("common.cancel") }}
        </button>
        <button v-if="isActive" type="button" class="secondary-action-button" @click="$emit('hide')">
          {{ t("common.runInBackground") }}
        </button>
        <button v-else type="button" class="primary-action-button" @click="$emit('close')">
          {{ t("common.close") }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useClickOutside } from "../../composables/useClickOutside";
import AppIcon from "../ui/AppIcon.vue";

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

const { t } = useI18n();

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
