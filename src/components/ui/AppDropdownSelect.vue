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
  min-height: 42px;
}

.app-dropdown-select-root :deep(.p-select-label) {
  font-size: 0.95rem;
  font-weight: 500;
}
</style>
