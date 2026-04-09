<!-- File: src/components/ui/AppDropdownSelect.vue | Purpose: Reusable styled dropdown select. -->
<template>
  <div
    ref="rootRef"
    class="relative z-[1] w-full"
    :class="{ 'z-[var(--dropdown-z-index)]': isOpen, 'opacity-65': disabled }"
    @click.stop
  >
    <button
      type="button"
      class="inline-flex min-h-[42px] w-full items-center justify-between gap-[0.65rem] rounded-md border border-[#d1d5db] bg-white px-3 py-2.5 text-left text-base leading-5 text-slate-800 transition duration-150 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-65 enabled:hover:border-[#adb5bd] enabled:hover:bg-[#f8f9fa] focus-visible:border-[#86b7fe] focus-visible:shadow-[0_0_0_0.2rem_rgba(13,110,253,0.25)] focus-visible:outline-none"
      :disabled="disabled"
      :aria-label="ariaLabel"
      aria-haspopup="listbox"
      :aria-expanded="isOpen ? 'true' : 'false'"
      @click.stop="toggleMenu"
    >
      <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap text-left">
        {{ selectedLabel }}
      </span>
      <i
        class="mdi mdi-chevron-down shrink-0 text-[1.05rem] text-[#495057] transition-transform duration-150"
        :class="{ 'rotate-180': isOpen }"
        aria-hidden="true"
      />
    </button>

    <div
      v-if="isOpen"
      class="absolute left-0 top-[calc(100%+6px)] z-[var(--dropdown-z-index)] max-h-[280px] w-full overflow-x-hidden overflow-y-auto rounded-[var(--dropdown-radius)] border border-[var(--dropdown-border)] bg-[var(--dropdown-bg)] p-[var(--dropdown-padding)] shadow-[var(--dropdown-shadow)]"
      role="listbox"
    >
      <button
        v-for="option in normalizedOptions"
        :key="`app-select-${option.key}`"
        type="button"
        class="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-[10px] rounded-[var(--dropdown-item-radius)] bg-transparent text-left text-[0.95rem] font-medium text-[var(--dropdown-item-hover-text)]"
        :class="{
          'bg-[var(--dropdown-item-hover-bg)]': isOptionSelected(option.value),
        }"
        :style="{ padding: 'var(--dropdown-item-padding)' }"
        :aria-selected="String(isOptionSelected(option.value))"
        @click.stop="selectOption(option.value)"
      >
        <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">
          {{ option.label }}
        </span>
        <i
          class="mdi mdi-check text-base text-[var(--dropdown-check-color)]"
          :class="{ visible: isOptionSelected(option.value) }"
          :style="{ opacity: isOptionSelected(option.value) ? 1 : 0 }"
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
