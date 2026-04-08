<!-- File: src/components/AppDialogHost.vue | Purpose: AppDialogHost reusable UI component. -->
<template>
  <Teleport to="body">
    <Transition name="app-dialog-fade">
      <div v-if="dialogState.visible" class="app-dialog-overlay">
        <section
          ref="cardRef"
          class="app-dialog-card"
          :class="`tone-${tone}`"
          role="dialog"
          aria-modal="true"
          :aria-label="dialogState.title"
        >
          <header class="app-dialog-head">
            <span class="app-dialog-icon" :class="`tone-${tone}`">
              <i :class="iconClass" aria-hidden="true" />
            </span>
            <h2>{{ dialogState.title }}</h2>
          </header>

          <p class="app-dialog-message">{{ dialogState.message }}</p>

          <footer class="app-dialog-actions">
            <button
              v-if="dialogState.showCancel"
              type="button"
              class="app-dialog-btn secondary"
              @click="closeDialog(false)"
            >
              {{ dialogState.cancelText }}
            </button>
            <button
              type="button"
              class="app-dialog-btn primary"
              @click="closeDialog(true)"
            >
              {{ dialogState.confirmText }}
            </button>
          </footer>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
/**
 * Purpose: Render one centralized modal/alert host bound to global dialog state.
 * Used by: src/App.vue
 * Created for: Replace mixed browser alerts with one consistent dialog UI.
 */
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useAppDialog } from "../composables/useAppDialog";
import { useClickOutside } from "../composables/useClickOutside";

// Dialog helpers from the app dialog composable.
const { dialogState, closeDialog } = useAppDialog();
// cardRef: Reactive state bound to template behavior.
const cardRef = ref(null);

// tone: Computed value derived from reactive state.
const tone = computed(() => {
  const normalized = String(dialogState?.variant || "")
    .toLowerCase()
    .trim();
  if (["success", "warning", "error", "info"].includes(normalized)) {
    return normalized;
  }
  if (normalized === "confirm") {
    return "warning";
  }
  return "info";
});

// iconClass: Computed value derived from reactive state.
const iconClass = computed(() => {
  if (tone.value === "success") {
    return "mdi mdi-check-circle-outline";
  }
  if (tone.value === "warning") {
    return "mdi mdi-help-circle-outline";
  }
  if (tone.value === "error") {
    return "mdi mdi-alert-circle-outline";
  }
  return "mdi mdi-information-outline";
});

// handleOverlayClick: Helper function used by this component.
const handleOverlayClick = () => {
  if (!dialogState.showCancel) {
    closeDialog(false);
  }
};
// Handle closing dialog when clicking outside the main card
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Dialog Card
  if (dialogState.visible && !cardRef.value?.contains(target)) {
    handleOverlayClick();
  }
});

// handleWindowKeydown: Helper function used by this component.
const handleWindowKeydown = (event) => {
  if (!dialogState.visible) {
    return;
  }
  if (event.key === "Escape") {
    closeDialog(false);
  }
};

onMounted(() => {
  window.addEventListener("keydown", handleWindowKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleWindowKeydown);
});
</script>

<style scoped>
.app-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 4000;
  background: rgba(15, 23, 42, 0.4);
  display: grid;
  place-items: center;
  padding: 16px;
}

.app-dialog-card {
  width: min(520px, calc(100vw - 32px));
  border: 1px solid #d1d5db;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 22px 46px rgba(15, 23, 42, 0.24);
  padding: 16px 18px;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.app-dialog-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.app-dialog-icon {
  width: 30px;
  height: 30px;
  border-radius: 999px;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.app-dialog-icon.tone-info {
  color: #0369a1;
  background: #ecfeff;
  border-color: #bae6fd;
}

.app-dialog-icon.tone-success {
  color: #166534;
  background: #ecfdf3;
  border-color: #bbf7d0;
}

.app-dialog-icon.tone-warning {
  color: #b45309;
  background: #fff7ed;
  border-color: #fed7aa;
}

.app-dialog-icon.tone-error {
  color: #b91c1c;
  background: #fef2f2;
  border-color: #fecaca;
}

.app-dialog-head h2 {
  margin: 0;
  color: #111827;
  font-size: clamp(1.1rem, 0.35vw + 1rem, 1.28rem);
  line-height: 1.3;
  font-weight: 700;
}

.app-dialog-message {
  margin: 11px 0 0;
  color: #374151;
  font-size: 0.96rem;
  line-height: 1.45;
  white-space: pre-wrap;
  word-break: break-word;
}

.app-dialog-actions {
  margin-top: 15px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.app-dialog-btn {
  min-height: 40px;
  min-width: 94px;
  padding: 0 16px;
  border-radius: 10px;
  border: 1px solid transparent;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.app-dialog-btn.secondary {
  background: #ffffff;
  color: #374151;
  border-color: #cbd5e1;
}

.app-dialog-btn.secondary:hover,
.app-dialog-btn.secondary:focus-visible {
  background: #f8fafc;
  border-color: #94a3b8;
  color: #0f172a;
  outline: none;
}

.app-dialog-btn.primary {
  background: #166534;
  color: #ffffff;
  border-color: #166534;
}

.app-dialog-btn.primary:hover,
.app-dialog-btn.primary:focus-visible {
  background: #14532d;
  border-color: #14532d;
  outline: none;
}

.app-dialog-fade-enter-active,
.app-dialog-fade-leave-active {
  transition: opacity 0.18s ease;
}

.app-dialog-fade-enter-from,
.app-dialog-fade-leave-to {
  opacity: 0;
}
</style>
