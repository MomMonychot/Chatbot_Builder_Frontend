<!-- File: src/components/ui/HeaderSearchField.vue | Purpose: HeaderSearchField reusable UI component. -->
<template>
  <label
    class="header-search-field inline-flex min-h-[42px] w-full items-center gap-2.5 rounded-[18px] border border-[#c4cfdf] bg-white px-3.5 box-border"
    :class="{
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
      class="header-search-action inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] border-0 bg-transparent text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus-visible:bg-slate-100 focus-visible:text-slate-700 focus-visible:outline-none"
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
