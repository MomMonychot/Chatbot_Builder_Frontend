<!-- File: src/components/ui/HeaderSearchField.vue | Purpose: HeaderSearchField reusable UI component. -->
<template>
  <label
    class="header-search-field inline-flex w-full items-center gap-2.5 bg-white px-3.5 box-border"
    :style="fieldStyle"
    :class="{
      'is-borderless': borderless,
      'has-leading-icon': showLeadingIcon,
      'has-trailing-button': showTrailingSearchButton,
    }"
    :aria-label="resolvedAriaLabel"
  >
    <span
      v-if="showLeadingIcon"
      class="inline-flex h-5 w-5 shrink-0 items-center justify-center text-slate-400"
      aria-hidden="true"
    >
      <svg class="block h-full w-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2.5" />
        <path d="M16 16L21 21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    </span>
    <input
      :value="modelValue"
      type="search"
      class="header-search-input min-w-0 flex-1 border-none bg-transparent p-0 text-[0.95rem] leading-[1.3] text-slate-800 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-75"
      :placeholder="resolvedPlaceholder"
      :disabled="disabled"
      @input="$emit('update:modelValue', $event.target.value)"
      @keydown.enter.prevent="$emit('enter')"
      @keydown.down.prevent="$emit('arrow-down')"
      @keydown.up.prevent="$emit('arrow-up')"
      @keydown.esc.prevent="$emit('escape')"
      @focus="$emit('focus')"
      @blur="$emit('blur')"
    />
    <button
      v-if="showTrailingSearchButton"
      type="button"
      class="header-search-action inline-flex shrink-0 items-center justify-center border-0 bg-transparent text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:bg-slate-100 focus-visible:text-slate-700 focus-visible:outline-none"
      :style="actionStyle"
      :aria-label="resolvedTrailingButtonAriaLabel"
      @mousedown.prevent
      @click="$emit('search-click')"
    >
      <svg class="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2.5" />
        <path d="M16 16L21 21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    </button>
  </label>
</template>

<script setup>
/**
 * Purpose: Provide shared header search input with icon and standard spacing.
 * Used by: src/views/Dataset.vue and src/views/Training.vue
 * Created for: Keep search control style/behavior consistent.
 */
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "",
  },
  ariaLabel: {
    type: String,
    default: "",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  showLeadingIcon: {
    type: Boolean,
    default: true,
  },
  showTrailingSearchButton: {
    type: Boolean,
    default: false,
  },
  borderless: {
    type: Boolean,
    default: false,
  },
  trailingButtonAriaLabel: {
    type: String,
    default: "",
  },
});

const resolvedPlaceholder = computed(() => props.placeholder || t("common.search"));
const resolvedAriaLabel = computed(() => props.ariaLabel || t("common.search"));
const resolvedTrailingButtonAriaLabel = computed(
  () => props.trailingButtonAriaLabel || t("common.search"),
);

const fieldStyle = computed(() => {
  if (props.borderless) {
    return {
      border: "none",
      borderRadius: "0",
    };
  }

  return {
    minHeight: "var(--app-control-height)",
    border: "1px solid var(--app-control-border-color)",
    borderRadius: "var(--app-control-radius)",
  };
});

const actionStyle = computed(() => {
  const shared = {
    width: "var(--app-search-button-size)",
    height: "var(--app-search-button-size)",
  };

  if (props.borderless) {
    return shared;
  }

  return {
    ...shared,
    borderRadius: "calc(var(--app-control-radius) - 1px)",
  };
});

defineEmits([
  "update:modelValue",
  "enter",
  "arrow-down",
  "arrow-up",
  "escape",
  "focus",
  "blur",
  "search-click",
]);
</script>
