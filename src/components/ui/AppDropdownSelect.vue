<!-- File: src/components/ui/AppDropdownSelect.vue | Purpose: Reusable styled dropdown select. -->
<template>
  <div ref="rootRef" class="app-dropdown-select" :class="{ open: isOpen, disabled }" @click.stop>
    <button
      type="button"
      class="app-dropdown-select-trigger"
      :class="{ open: isOpen }"
      :disabled="disabled"
      :aria-label="ariaLabel"
      aria-haspopup="listbox"
      :aria-expanded="isOpen ? 'true' : 'false'"
      @click.stop="toggleMenu"
    >
      <span class="app-dropdown-select-label">{{ selectedLabel }}</span>
      <i class="mdi mdi-chevron-down" aria-hidden="true" />
    </button>

    <div v-if="isOpen" class="app-dropdown-select-menu" role="listbox">
      <button
        v-for="option in normalizedOptions"
        :key="`app-select-${option.key}`"
        type="button"
        class="app-dropdown-select-option"
        :class="{ active: isOptionSelected(option.value) }"
        :aria-selected="String(isOptionSelected(option.value))"
        @click.stop="selectOption(option.value)"
      >
        <span class="app-dropdown-select-option-label">{{ option.label }}</span>
        <i
          class="mdi mdi-check app-dropdown-select-option-check"
          :class="{ visible: isOptionSelected(option.value) }"
          aria-hidden="true"
        />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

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
    default: "Select option",
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue", "change"]);

const rootRef = ref(null);
const isOpen = ref(false);

const valuesEqual = (left, right) => {
  if (typeof left === "boolean" || typeof right === "boolean") {
    return left === right;
  }
  return String(left ?? "") === String(right ?? "");
};

const normalizedOptions = computed(() =>
  (Array.isArray(props.options) ? props.options : []).map((option, index) => ({
    value: option?.value,
    label: String(option?.label ?? option?.value ?? "").trim() || "Option",
    key: `${index}-${String(option?.value ?? "")}`,
  }))
);

const selectedLabel = computed(() => {
  const matched = normalizedOptions.value.find((option) =>
    valuesEqual(option.value, props.modelValue)
  );
  if (matched) {
    return matched.label;
  }
  if (props.placeholder) {
    return props.placeholder;
  }
  return "Select";
});

const isOptionSelected = (value) => valuesEqual(value, props.modelValue);

const closeMenu = () => {
  isOpen.value = false;
};

const toggleMenu = () => {
  if (props.disabled) {
    return;
  }
  isOpen.value = !isOpen.value;
};

const selectOption = (value) => {
  emit("update:modelValue", value);
  emit("change", value);
  closeMenu();
};

const handleDocumentClick = (event) => {
  if (!isOpen.value) {
    return;
  }
  const target = event?.target;
  if (!(target instanceof Node)) {
    closeMenu();
    return;
  }
  if (!rootRef.value?.contains(target)) {
    closeMenu();
  }
};

watch(
  () => props.disabled,
  (nextDisabled) => {
    if (nextDisabled) {
      closeMenu();
    }
  }
);

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
});
</script>

<style scoped>
.app-dropdown-select {
  position: relative;
  width: 100%;
  z-index: 1;
}

.app-dropdown-select.open {
  z-index: var(--dropdown-z-index);
}

.app-dropdown-select-trigger {
  width: 100%;
  min-height: 42px;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  padding: 0.625rem 0.75rem;
  font-size: 1rem;
  line-height: 1.25;
  color: #1f2937;
  background: #ffffff;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease,
    background-color 0.15s ease, color 0.15s ease;
}

.app-dropdown-select-trigger:hover:not(:disabled) {
  border-color: #adb5bd;
  background: #f8f9fa;
}

.app-dropdown-select-trigger:focus-visible {
  outline: none;
  border-color: #86b7fe;
  box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
}

.app-dropdown-select-trigger:disabled {
  opacity: 0.65;
  cursor: not-allowed;
  background: #f8f9fa;
}

.app-dropdown-select-trigger i {
  color: #495057;
  font-size: 1.05rem;
  flex-shrink: 0;
  transition: transform 0.15s ease;
}

.app-dropdown-select-trigger.open i {
  transform: rotate(180deg);
}

.app-dropdown-select-label {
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
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
}

.app-dropdown-select-option:hover,
.app-dropdown-select-option:focus-visible,
.app-dropdown-select-option.active {
  background: var(--dropdown-item-hover-bg);
  outline: none;
}

.app-dropdown-select-option-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-dropdown-select-option-check {
  font-size: 1rem;
  color: var(--dropdown-check-color);
  opacity: 0;
}

.app-dropdown-select-option-check.visible {
  opacity: 1;
}
</style>
