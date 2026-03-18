<!-- File: src/components/ui/AppIcon.vue | Purpose: AppIcon reusable UI component. -->
<template>
  <i class="mdi app-icon" :class="[resolvedIconClass, sizeClass]" :aria-hidden="decorative ? 'true' : undefined" />
</template>

<script setup>
/**
 * Purpose: Map semantic icon names to MDI classes with consistent sizing.
 * Used by: Sidebar, model cards, dataset actions, history/actions across pages.
 * Created for: Unify icon rendering and remove repeated raw icon markup.
 */
import { computed } from "vue";

// props: Component props definition.
const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  size: {
    type: String,
    default: "md",
  },
  decorative: {
    type: Boolean,
    default: true,
  },
});

// ICON_CLASS_MAP: Constant options/config data for this component.
const ICON_CLASS_MAP = {
  back: "mdi-chevron-left",
  "chevron-left": "mdi-chevron-left",
  chevronDown: "mdi-chevron-down",
  "chevron-down": "mdi-chevron-down",
  edit: "mdi-pencil-outline",
  delete: "mdi-delete-outline",
  duplicate: "mdi-content-copy",
  export: "mdi-export-variant",
  import: "mdi-import",
  chat: "mdi-message-outline",
  history: "mdi-history",
  data: "mdi-database-outline",
  training: "mdi-tune-variant",
  search: "mdi-magnify",
  info: "mdi-information-outline",
  "sort-filter": "mdi-tune-variant",
  settings: "mdi-cog-outline",
  profile: "mdi-account-circle",
};

// resolvedIconClass: Computed value derived from reactive state.
const resolvedIconClass = computed(() => {
  const normalizedName = String(props.name ?? "").trim();
  return ICON_CLASS_MAP[normalizedName] || normalizedName || "mdi-help-circle-outline";
});

// sizeClass: Computed value derived from reactive state.
const sizeClass = computed(() => {
  const normalizedSize = String(props.size ?? "md").trim().toLowerCase();
  if (normalizedSize === "sm") return "app-icon--sm";
  if (normalizedSize === "lg") return "app-icon--lg";
  return "app-icon--md";
});
</script>

<style scoped>
.app-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.app-icon--sm {
  font-size: 0.95rem;
}

.app-icon--md {
  font-size: 1.12rem;
}

.app-icon--lg {
  font-size: 1.35rem;
}
</style>
