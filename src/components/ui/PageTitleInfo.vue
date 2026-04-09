<!-- File: src/components/ui/PageTitleInfo.vue | Purpose: Clickable page-title info popover. -->
<template>
  <div>
    <div ref="rootRef" class="page-title-info-wrap" @click.stop>
      <button
        ref="triggerRef"
        type="button"
        class="page-title-info-trigger"
        :aria-label="ariaLabel || title || 'Page information'"
        :aria-expanded="String(isOpen)"
        @click.stop="toggleOpen"
      >
        <AppIcon name="info" />
      </button>
    </div>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="popoverRef"
        class="page-title-info-popover"
        :style="popoverStyle"
        role="dialog"
        aria-live="polite"
      >
        <p class="page-title-info-popover-title">{{ title }}</p>
        <ul class="page-title-info-popover-list">
          <li
            v-for="(line, index) in normalizedLines"
            :key="`info-line-${index}`"
          >
            {{ line }}
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
/**
 * Purpose: Reusable info icon + popover for page headers.
 * Used by: Chat, Dataset, DataList, Dataform, Training, Model page titles.
 * Created for: Provide consistent clickable help text without large modal.
 */
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import AppIcon from "./AppIcon.vue";

// props: Component props definition.
const props = defineProps({
  title: {
    type: String,
    default: "Information",
  },
  lines: {
    type: Array,
    default: () => [],
  },
  ariaLabel: {
    type: String,
    default: "",
  },
});

// rootRef: Root container ref for outside-click detection.
const rootRef = ref(null);
// triggerRef: Button reference for popover position calculation.
const triggerRef = ref(null);
// popoverRef: Teleported popover reference for outside-click detection.
const popoverRef = ref(null);
// isOpen: Popover visibility state.
const isOpen = ref(false);
// popoverStyle: Fixed position style so popup is not clipped by parent containers.
const popoverStyle = ref({
  top: "0px",
  left: "0px",
});

// normalizedLines: Ensures each line is a non-empty display string.
const normalizedLines = computed(() =>
  (Array.isArray(props.lines) ? props.lines : [])
    .map((line) => String(line ?? "").trim())
    .filter(Boolean),
);

// updatePopoverPosition: Keep popover directly below trigger and inside viewport.
const updatePopoverPosition = () => {
  const trigger = triggerRef.value;
  if (!trigger) return;

  const triggerRect = trigger.getBoundingClientRect();
  const viewportPadding = 12;
  const maxWidth = Math.min(320, window.innerWidth - viewportPadding * 2);

  // Default: open directly below icon (left aligned to icon).
  let left = triggerRect.left;
  // Clamp horizontally so popover stays fully visible.
  if (left + maxWidth > window.innerWidth - viewportPadding) {
    left = window.innerWidth - viewportPadding - maxWidth;
  }
  if (left < viewportPadding) left = viewportPadding;

  let top = triggerRect.bottom + 8;
  if (top > window.innerHeight - viewportPadding - 8) {
    top = window.innerHeight - viewportPadding - 8;
  }

  popoverStyle.value = {
    top: `${Math.max(viewportPadding, top)}px`,
    left: `${Math.max(viewportPadding, left)}px`,
  };
};

// toggleOpen: Toggle popover state from icon click.
const toggleOpen = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    nextTick(updatePopoverPosition);
  }
};

// closeOnOutsideClick: Close popover when user clicks outside this component.
const closeOnOutsideClick = (event) => {
  const root = rootRef.value;
  if (!root) return;
  const popover = popoverRef.value;
  if (root.contains(event.target)) return;
  if (popover && popover.contains(event.target)) return;
  isOpen.value = false;
};

// closeOnEscape: Close popover on Escape key.
const closeOnEscape = (event) => {
  if (event.key === "Escape") {
    isOpen.value = false;
  }
};

// syncPopoverPosition: Keep teleported popup anchored on window scroll/resize.
const syncPopoverPosition = () => {
  if (!isOpen.value) return;
  updatePopoverPosition();
};

onMounted(() => {
  document.addEventListener("click", closeOnOutsideClick, true);
  document.addEventListener("keydown", closeOnEscape);
  window.addEventListener("resize", syncPopoverPosition);
  window.addEventListener("scroll", syncPopoverPosition, true);
});

onUnmounted(() => {
  document.removeEventListener("click", closeOnOutsideClick, true);
  document.removeEventListener("keydown", closeOnEscape);
  window.removeEventListener("resize", syncPopoverPosition);
  window.removeEventListener("scroll", syncPopoverPosition, true);
});
</script>

<style scoped>
.page-title-info-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
}

.page-title-info-trigger {
  width: 20px;
  height: 20px;
  min-width: 20px;
  border: none;
  background: transparent;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  transition:
    color 0.15s ease,
    background-color 0.15s ease;
}

.page-title-info-trigger :deep(.app-icon) {
  font-size: 0.98rem;
  line-height: 1;
}

.page-title-info-trigger:hover,
.page-title-info-trigger:focus-visible {
  color: #166534;
  outline: none;
}

.page-title-info-popover {
  position: fixed;
  z-index: 1400;
  width: min(320px, calc(100vw - 28px));
  border: 1px solid #d1d5db;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 14px 28px rgba(15, 23, 42, 0.16);
  padding: 10px 12px;
}

.page-title-info-popover-title {
  margin: 0 0 8px;
  color: #0f172a;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.3;
}

.page-title-info-popover-list {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 4px;
}

.page-title-info-popover-list li {
  color: #334155;
  font-size: 0.83rem;
  line-height: 1.35;
}
</style>
