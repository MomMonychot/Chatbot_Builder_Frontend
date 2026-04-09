<!-- File: src/components/AppDialogHost.vue | Purpose: AppDialogHost reusable UI component. -->
<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150 ease-in"
      leave-to-class="opacity-0"
    >
      <div
        v-if="dialogState.visible"
        class="fixed inset-0 z-[4000] grid place-items-center bg-[rgba(15,23,42,0.4)] p-4"
      >
        <section
          ref="cardRef"
          class="w-[min(520px,calc(100vw-32px))] rounded-2xl border border-[#d1d5db] bg-white px-[18px] py-4 font-['NotoSans_Regular','mef1','Arial',sans-serif] [text-rendering:optimizeLegibility] [-webkit-font-smoothing:antialiased] shadow-[0_22px_46px_rgba(15,23,42,0.24)]"
          role="dialog"
          aria-modal="true"
          :aria-label="dialogState.title"
        >
          <header class="flex items-center gap-2.5">
            <span
              class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border text-[1.1rem]"
              :class="toneIconClass"
            >
              <i :class="iconClass" aria-hidden="true" />
            </span>
            <h2 class="m-0 text-[clamp(1.1rem,0.35vw+1rem,1.28rem)] font-bold leading-[1.3] text-slate-900">
              {{ dialogState.title }}
            </h2>
          </header>

          <p class="mt-[11px] whitespace-pre-wrap break-words text-[0.96rem] leading-[1.45] text-slate-700">
            {{ dialogState.message }}
          </p>

          <footer class="mt-[15px] flex justify-end gap-2.5">
            <button
              v-if="dialogState.showCancel"
              type="button"
              class="min-h-10 min-w-[94px] rounded-[10px] border border-[#cbd5e1] bg-white px-4 text-[0.92rem] font-semibold text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900 focus-visible:border-slate-400 focus-visible:bg-slate-50 focus-visible:text-slate-900 focus-visible:outline-none"
              @click="closeDialog(false)"
            >
              {{ dialogState.cancelText }}
            </button>
            <button
              type="button"
              class="min-h-10 min-w-[94px] rounded-[10px] border border-[#166534] bg-[#166534] px-4 text-[0.92rem] font-semibold text-white transition-colors duration-150 hover:border-[#14532d] hover:bg-[#14532d] focus-visible:border-[#14532d] focus-visible:bg-[#14532d] focus-visible:outline-none"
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

const toneIconClass = computed(() => {
  if (tone.value === "success") {
    return "border-[#bbf7d0] bg-[#ecfdf3] text-[#166534]";
  }
  if (tone.value === "warning") {
    return "border-[#fed7aa] bg-[#fff7ed] text-[#b45309]";
  }
  if (tone.value === "error") {
    return "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]";
  }
  return "border-[#bae6fd] bg-[#ecfeff] text-[#0369a1]";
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
