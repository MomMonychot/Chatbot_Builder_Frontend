<!-- File: src/components/ui/PageTitleInfo.vue | Purpose: Clickable page-title info popover. -->
<template>
  <div ref="rootRef" class="relative inline-flex shrink-0 items-center" @click.stop>
    <button
      ref="triggerRef"
      type="button"
      class="inline-flex h-5 w-5 min-w-5 items-center justify-center self-center rounded-full border-0 bg-transparent p-0 text-green-700 transition-colors duration-150 hover:text-green-800 focus-visible:text-green-800 focus-visible:outline-none"
      :aria-label="resolvedAriaLabel"
      :aria-expanded="String(isOpen)"
      @click.stop="toggleOpen"
    >
      <AppIcon name="info" size="sm" :stroke-width="3" />
    </button>
  </div>

  <Teleport to="body">
    <div
      v-if="isOpen"
      ref="popoverRef"
      class="fixed z-[1400] w-[min(320px,calc(100vw-28px))] rounded-xl border border-[#d1d5db] bg-white px-3 py-2.5 shadow-[0_14px_28px_rgba(15,23,42,0.16)]"
      :style="popoverStyle"
      role="dialog"
      aria-live="polite"
    >
      <p class="mb-2 text-[0.9rem] font-bold leading-[1.3] text-slate-900">{{ resolvedTitle }}</p>
      <ul class="m-0 grid gap-1 pl-[18px]">
        <li
          v-for="(line, index) in normalizedLines"
          :key="`info-line-${index}`"
          class="text-[0.83rem] leading-[1.35] text-slate-700"
        >
          {{ line }}
        </li>
      </ul>
    </div>
  </Teleport>
</template>

<script setup>
/**
 * Purpose: Reusable info icon + popover for page headers.
 * Used by: Chat, Dataset, DataList, Dataform, Training, Model page titles.
 * Created for: Provide consistent clickable help text without large modal.
 */
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import AppIcon from "./AppIcon.vue";

const { t } = useI18n();

// props: Component props definition.
const props = defineProps({
  title: {
    type: String,
    default: "",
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
    .filter(Boolean)
);

const resolvedTitle = computed(() => props.title || t("common.information"));
const resolvedAriaLabel = computed(
  () => props.ariaLabel || props.title || t("page.information"),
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
