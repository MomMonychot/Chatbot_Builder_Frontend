<!-- File: src/components/ui/HeaderSearchField.vue | Purpose: HeaderSearchField reusable UI component. -->
<template>
  <label
    class="header-search-field"
    :class="{
      'has-leading-icon': showLeadingIcon,
      'has-trailing-button': showTrailingSearchButton,
    }"
    :aria-label="ariaLabel"
  >
    <span v-if="showLeadingIcon" class="header-search-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle
          cx="11"
          cy="11"
          r="6.5"
          stroke="currentColor"
          stroke-width="2.5"
        />
        <path
          d="M16 16L21 21"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
        />
      </svg>
    </span>
    <input
      :value="modelValue"
      type="search"
      class="header-search-input"
      :placeholder="placeholder"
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
      class="header-search-action"
      :aria-label="trailingButtonAriaLabel"
      @mousedown.prevent
      @click="$emit('search-click')"
    >
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle
          cx="11"
          cy="11"
          r="6.5"
          stroke="currentColor"
          stroke-width="2.5"
        />
        <path
          d="M16 16L21 21"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
        />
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
defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  placeholder: {
    type: String,
    default: "Search",
  },
  ariaLabel: {
    type: String,
    default: "Search",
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
    default: "Run search",
  },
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

<style scoped>
.header-search-field {
  width: min(100%, 420px);
  border: 2px solid #c4cfdf;
  border-radius: 18px;
  min-height: 42px;
  background: #ffffff;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  box-sizing: border-box;
}

.header-search-icon {
  width: 20px;
  height: 20px;
  color: #9ca3af;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.header-search-icon svg {
  width: 100%;
  height: 100%;
  display: block;
}

.header-search-field:not(.has-leading-icon) .header-search-input {
  padding-left: 0;
}

.header-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: #1f2937;
  font-size: 0.95rem;
  line-height: 1.3;
  outline: none;
  padding: 0;
}

.header-search-input:disabled {
  cursor: not-allowed;
  opacity: 0.75;
}

.header-search-input::placeholder {
  color: #9ca3af;
}

.header-search-action {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #6b7280;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease;
}

.header-search-action:hover,
.header-search-action:focus-visible {
  background: #f3f4f6;
  color: #374151;
  outline: none;
}

.header-search-action svg {
  width: 18px;
  height: 18px;
}
</style>
