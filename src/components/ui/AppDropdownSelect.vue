<!-- File: src/components/ui/AppDropdownSelect.vue | Purpose: Reusable custom dropdown styled like training modal selectors. -->
<template>
  <div
    ref="rootRef"
    class="app-dropdown-select-root"
    :class="{
      open: isOpen,
      'opacity-65': disabled,
    }"
    @click.stop
  >
    <button
      type="button"
      class="app-dropdown-select-trigger"
      :class="{ open: isOpen }"
      :disabled="disabled"
      aria-haspopup="listbox"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-label="resolvedAriaLabel"
      @click.stop="toggleOpen"
      @keydown.esc.prevent="closeMenu"
    >
      <span class="app-dropdown-select-trigger-text">
        {{ selectedLabel }}
      </span>
      <AppIcon name="chevron-down" />
    </button>

    <div
      v-if="isOpen && !disabled"
      class="app-dropdown-select-menu"
      role="listbox"
    >
      <button
        v-for="option in normalizedOptions"
        :key="option.key"
        type="button"
        class="app-dropdown-select-option"
        :class="{
          active: isSelected(option.value),
          'description-stacked': hasStackedDescription,
        }"
        :aria-selected="String(isSelected(option.value))"
        @click.stop="selectOption(option.value)"
      >
        <span class="app-dropdown-select-option-copy">
          <span class="app-dropdown-select-option-label">
            {{ option.label }}
          </span>
          <span
            v-if="option.description"
            class="app-dropdown-select-option-description"
          >
            {{ hasStackedDescription ? option.description : `(${option.description})` }}
          </span>
        </span>
        <AppIcon
          name="check"
          class="app-dropdown-select-option-check"
          :class="{ visible: isSelected(option.value) }"
        />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

import AppIcon from "./AppIcon.vue";

const { t } = useI18n();

const props = defineProps({
  modelValue: {
    type: [String, Number, Boolean, null],
    default: "",
  },
  options: {
    type: Array,
    default: () => [],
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
  descriptionDisplay: {
    type: String,
    default: "inline",
  },
});

const emit = defineEmits(["update:modelValue", "change"]);

const rootRef = ref(null);
const isOpen = ref(false);

const normalizeOptionValue = (value) => {
  if (typeof value === "boolean") {
    return `bool:${value}`;
  }
  if (value === null || typeof value === "undefined") {
    return "";
  }
  return String(value);
};

const isSameValue = (left, right) =>
  normalizeOptionValue(left) === normalizeOptionValue(right);

const normalizedOptions = computed(() =>
  (Array.isArray(props.options) ? props.options : []).map((option, index) => ({
    value: option?.value,
    label: String(option?.label ?? option?.value ?? "").trim() || t("common.option"),
    description: String(option?.description ?? "").trim(),
    key: `${index}-${normalizeOptionValue(option?.value)}`,
  })),
);

const resolvedPlaceholder = computed(() => props.placeholder || t("common.select"));
const resolvedAriaLabel = computed(
  () => props.ariaLabel || t("common.selectOption"),
);
const hasStackedDescription = computed(
  () => String(props.descriptionDisplay || "").trim().toLowerCase() === "stacked",
);

const selectedOption = computed(
  () =>
    normalizedOptions.value.find((option) => isSameValue(option.value, props.modelValue)) ||
    null,
);

const selectedLabel = computed(
  () => selectedOption.value?.label || resolvedPlaceholder.value,
);

const closeMenu = () => {
  isOpen.value = false;
};

const toggleOpen = () => {
  if (props.disabled) {
    return;
  }
  isOpen.value = !isOpen.value;
};

const isSelected = (value) => isSameValue(value, props.modelValue);

const selectOption = (value) => {
  emit("update:modelValue", value);
  emit("change", value);
  closeMenu();
};

const handleDocumentPointerDown = (event) => {
  const rootEl = rootRef.value;
  if (!(rootEl instanceof HTMLElement) || rootEl.contains(event.target)) {
    return;
  }
  closeMenu();
};

onMounted(() => {
  document.addEventListener("pointerdown", handleDocumentPointerDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleDocumentPointerDown);
});
</script>

<style scoped>
.app-dropdown-select-root {
  position: relative;
  width: 100%;
  z-index: 1;
}

.app-dropdown-select-root.open {
  z-index: var(--dropdown-z-index);
}

.app-dropdown-select-trigger {
  width: 100%;
  min-height: var(--app-control-height);
  border: 1px solid var(--app-control-border-color);
  border-radius: var(--app-control-radius);
  padding: 0 0.75rem;
  font-size: var(--app-control-font-size);
  font-weight: 400;
  line-height: var(--app-control-line-height);
  color: #1f2937;
  background: #ffffff;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.app-dropdown-select-trigger:hover:not(:disabled) {
  border-color: #10b981;
  background: #f9fafb;
}

.app-dropdown-select-trigger:focus-visible {
  outline: none;
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.12);
}

.app-dropdown-select-trigger:disabled {
  cursor: not-allowed;
}

.app-dropdown-select-trigger .app-icon {
  color: #334155;
  font-size: 0.92rem;
  flex-shrink: 0;
  transition: transform 0.15s ease, color 0.15s ease;
}

.app-dropdown-select-trigger.open .app-icon {
  transform: rotate(180deg);
}

.app-dropdown-select-trigger-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: left;
}

.app-dropdown-select-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 6px);
  z-index: var(--dropdown-z-index);
  width: 100%;
  max-height: 280px;
  overflow-x: hidden;
  overflow-y: auto;
  background: var(--dropdown-bg);
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  padding: var(--dropdown-padding);
  box-shadow: var(--dropdown-shadow);
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.app-dropdown-select-menu::-webkit-scrollbar {
  display: none;
}

.app-dropdown-select-option {
  width: 100%;
  border: none;
  border-radius: var(--dropdown-item-radius);
  background: transparent;
  color: var(--dropdown-item-hover-text);
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: var(--dropdown-item-padding);
  font-size: var(--app-control-font-size);
  font-weight: 400;
  cursor: pointer;
}

.app-dropdown-select-option:hover,
.app-dropdown-select-option:focus-visible {
  background: var(--dropdown-item-hover-bg);
  color: var(--dropdown-item-hover-text);
  outline: none;
}

.app-dropdown-select-option.active {
  background: transparent;
  color: var(--dropdown-item-hover-text);
}

.app-dropdown-select-option-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-dropdown-select-option-copy {
  min-width: 0;
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
  overflow: hidden;
}

.app-dropdown-select-option.description-stacked .app-dropdown-select-option-copy {
  display: grid;
  gap: 2px;
  white-space: normal;
}

.app-dropdown-select-option-description {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: var(--app-text-sm);
  line-height: 1.35;
  font-weight: 400;
  color: #6b7280;
}

.app-dropdown-select-option.description-stacked .app-dropdown-select-option-description {
  display: block;
  font-size: 0.78rem;
  line-height: 1.3;
  white-space: nowrap;
}

.app-dropdown-select-option:hover .app-dropdown-select-option-description,
.app-dropdown-select-option:focus-visible .app-dropdown-select-option-description {
  color: #4b5563;
}

.app-dropdown-select-option-check {
  font-size: 1rem;
  color: var(--dropdown-check-color);
  opacity: 0;
  align-self: center;
}

.app-dropdown-select-option-check.visible {
  opacity: 1;
}

html[lang="km"] .app-dropdown-select-trigger {
  min-height: var(--app-control-height);
  line-height: 1.45;
  padding-top: 0.66rem;
  padding-bottom: 0.66rem;
}

html[lang="km"] .app-dropdown-select-trigger-text,
html[lang="km"] .app-dropdown-select-option-label,
html[lang="km"] .app-dropdown-select-option-description {
  line-height: 1.45;
}
</style>
