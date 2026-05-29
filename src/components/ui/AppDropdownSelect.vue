<!-- File: src/components/ui/AppDropdownSelect.vue | Purpose: Reusable styled dropdown select. -->
<template>
  <div class="app-dropdown-select-root" :class="{ 'opacity-65': disabled }" @click.stop>
    <Dropdown
      :model-value="modelValue"
      :options="normalizedOptions"
      option-label="label"
      option-value="value"
      :placeholder="resolvedPlaceholder"
      :disabled="disabled"
      :aria-label="resolvedAriaLabel"
      append-to="body"
      class="app-dropdown-select"
      overlay-class="app-dropdown-select-panel"
      @update:model-value="handleUpdateModelValue"
      @change="handleChange"
    />
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import Dropdown from "primevue/dropdown";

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
});

const emit = defineEmits(["update:modelValue", "change"]);

const normalizedOptions = computed(() =>
  (Array.isArray(props.options) ? props.options : []).map((option, index) => ({
    value: option?.value,
    label: String(option?.label ?? option?.value ?? "").trim() || t("common.option"),
    key: `${index}-${String(option?.value ?? "")}`,
  })),
);

const resolvedPlaceholder = computed(() => props.placeholder || t("common.select"));
const resolvedAriaLabel = computed(
  () => props.ariaLabel || t("common.selectOption"),
);

const handleUpdateModelValue = (value) => {
  emit("update:modelValue", value);
};

const handleChange = (event) => {
  emit("change", event?.value);
};
</script>

<style scoped>
.app-dropdown-select-root {
  width: 100%;
}

.app-dropdown-select-root :deep(.app-dropdown-select) {
  width: 100%;
  min-height: var(--app-control-height);
  border: 1px solid var(--app-control-border-color);
  border-radius: var(--app-control-radius);
  background: #ffffff;
  box-shadow: none;
}

.app-dropdown-select-root :deep(.p-select-label) {
  display: inline-flex;
  align-items: center;
  min-height: calc(var(--app-control-height) - 2px);
  padding: 0 0.75rem;
  font-size: var(--app-control-font-size);
  font-weight: 400;
  line-height: var(--app-control-line-height);
  color: #1f2937;
}

.app-dropdown-select-root :deep(.p-select-dropdown) {
  width: 2.5rem;
  color: #334155;
}

.app-dropdown-select-root :deep(.app-dropdown-select.p-focus) {
  border-color: #166534;
  box-shadow: 0 0 0 2px rgba(22, 101, 52, 0.12);
}

.app-dropdown-select-root :deep(.app-dropdown-select-panel) {
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  padding: var(--dropdown-padding);
  background: var(--dropdown-bg);
  box-shadow: var(--dropdown-shadow);
}

.app-dropdown-select-root :deep(.app-dropdown-select-panel .p-select-list) {
  display: grid;
  gap: 2px;
}

.app-dropdown-select-root :deep(.app-dropdown-select-panel .p-select-option) {
  min-height: var(--app-control-height);
  border-radius: var(--dropdown-item-radius);
  padding: var(--dropdown-item-padding);
  font-size: var(--app-control-font-size);
  line-height: var(--app-control-line-height);
  color: var(--dropdown-item-hover-text);
}

.app-dropdown-select-root :deep(.app-dropdown-select-panel .p-select-option.p-focus),
.app-dropdown-select-root :deep(.app-dropdown-select-panel .p-select-option.p-select-option-selected),
.app-dropdown-select-root :deep(.app-dropdown-select-panel .p-select-option:hover) {
  background: var(--dropdown-item-hover-bg);
  color: var(--dropdown-item-hover-text);
}
</style>
