<!-- File: src/components/ui/AppIconActionButton.vue | Purpose: Shared icon action button. -->
<template>
  <button
    :type="type"
    :class="buttonClasses"
    :aria-label="ariaLabel"
    :title="title || undefined"
    :data-tooltip="tooltip || undefined"
    :disabled="disabled"
    @click="$emit('click', $event)"
    @keydown.enter="$emit('keydown-enter', $event)"
    @keydown.space="$emit('keydown-space', $event)"
  >
    <AppIcon :name="icon" />
    <slot />
  </button>
</template>

<script setup>
/**
 * Purpose: Reuse icon action button patterns used in cards/details/dropdowns.
 * Used by: Dataset/Training/Model/DataList views.
 * Created for: Keep icon-button class combinations and tooltip behavior consistent.
 */
import { computed } from "vue";
import AppIcon from "./AppIcon.vue";

const props = defineProps({
  icon: {
    type: String,
    required: true,
  },
  ariaLabel: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    default: "",
  },
  tooltip: {
    type: String,
    default: "",
  },
  type: {
    type: String,
    default: "button",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: "default",
    validator: (value) => ["default", "action", "delete"].includes(value),
  },
  iconOnly: {
    type: Boolean,
    default: true,
  },
  menuToggle: {
    type: Boolean,
    default: false,
  },
  extraClass: {
    type: [String, Array, Object],
    default: "",
  },
});

defineEmits(["click", "keydown-enter", "keydown-space"]);

const buttonClasses = computed(() => [
  "model-action-button",
  props.variant === "action" ? "action" : "",
  props.variant === "delete" ? "delete" : "",
  props.iconOnly ? "icon-only-button" : "",
  props.menuToggle ? "menu-toggle" : "",
  props.extraClass,
]);
</script>

