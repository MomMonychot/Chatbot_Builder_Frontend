<!-- File: src/components/ui/AppPageHeader.vue | Purpose: Reusable static page header with optional back button. -->
<template>
  <div :class="containerClass">
    <div :class="leftClass">
      <button
        v-if="showBackButton"
        type="button"
        :class="backButtonClass"
        :aria-label="backAriaLabel"
        @click="$emit('back')"
      >
        <AppIcon name="back" />
        <span>{{ backLabel }}</span>
      </button>
      <slot name="left" />
      <AppPageTitle
        root-tag="h1"
        :root-class="titleClass"
        :show-heading-element="false"
        :wrap-title-text-in-span="true"
        :title="title"
        :title-tooltip="resolvedTitleTooltip"
        :show-info="showInfo"
        :info-aria-label="infoAriaLabel"
        :info-title="resolvedInfoTitle"
        :info-lines="infoLines"
      />
    </div>

    <div :class="rightClass">
      <slot name="right" />
    </div>
  </div>
</template>

<script setup>
/**
 * Purpose: Standardize page headers across views while allowing per-page actions.
 * Used by: DataList, Dataform, Model (and extendable to other pages).
 * Created for: Keep title/back/action layout consistent and reusable.
 */
import { computed } from "vue";
import AppIcon from "./AppIcon.vue";
import AppPageTitle from "./AppPageTitle.vue";

defineEmits(["back"]);

const props = defineProps({
  containerClass: {
    type: [String, Array, Object],
    default: "app-page-header",
  },
  leftClass: {
    type: [String, Array, Object],
    default: "app-page-header-left",
  },
  rightClass: {
    type: [String, Array, Object],
    default: "app-page-header-right",
  },
  titleClass: {
    type: [String, Array, Object],
    default: "app-page-title page-title-with-info",
  },
  title: {
    type: String,
    required: true,
  },
  titleTooltip: {
    type: String,
    default: "",
  },
  showInfo: {
    type: Boolean,
    default: true,
  },
  infoAriaLabel: {
    type: String,
    default: "Page information",
  },
  infoTitle: {
    type: String,
    default: "",
  },
  infoLines: {
    type: Array,
    default: () => [],
  },
  showBackButton: {
    type: Boolean,
    default: false,
  },
  backLabel: {
    type: String,
    default: "Back",
  },
  backAriaLabel: {
    type: String,
    default: "Go back",
  },
  backButtonClass: {
    type: [String, Array, Object],
    default: "secondary-action-button app-page-header-back",
  },
});

const resolvedInfoTitle = computed(() => props.infoTitle || props.title);
const resolvedTitleTooltip = computed(() => props.titleTooltip || props.title);
</script>
