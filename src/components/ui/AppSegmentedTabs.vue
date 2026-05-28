<template>
  <div :class="['app-segmented-tabs', rootClass]" role="tablist" :aria-label="ariaLabel">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="app-segmented-tabs__item"
      :class="{ 'is-active': option.value === props.modelValue }"
      role="tab"
      :aria-selected="String(option.value === props.modelValue)"
      :title="resolveOptionTitle(option)"
      :disabled="Boolean(option.disabled)"
      @click="$emit('update:modelValue', option.value)"
    >
      {{
        option.value === props.modelValue
          ? resolveActiveOptionLabel(option)
          : resolveOptionLabel(option)
      }}
    </button>
  </div>
</template>

<script setup>
defineEmits(["update:modelValue"]);

const props = defineProps({
  modelValue: {
    type: String,
    required: true,
  },
  options: {
    type: Array,
    required: true,
  },
  ariaLabel: {
    type: String,
    default: "",
  },
  rootClass: {
    type: [String, Array, Object],
    default: "",
  },
});

const resolveOptionLabel = (option) =>
  String(option?.label ?? option?.value ?? "").trim();

const resolveActiveOptionLabel = (option) =>
  String(option?.activeLabel ?? resolveOptionLabel(option)).trim();

const resolveOptionTitle = (option) =>
  String(
    option?.title ??
      option?.activeLabel ??
      option?.fullLabel ??
      resolveOptionLabel(option),
  ).trim();
</script>

<style scoped>
.app-segmented-tabs {
  display: inline-flex;
  align-items: flex-end;
  gap: 0;
  padding: 0;
  box-sizing: border-box;
  max-width: 100%;
  flex-wrap: wrap;
  position: relative;
  z-index: 1;
}

.app-segmented-tabs__item {
  border: 1px solid #166534;
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  background: #166534;
  color: #ffffff;
  min-height: 48px;
  padding: 0.72rem 1rem 0.68rem;
  font-size: var(--app-control-font-size, 0.95rem);
  line-height: 1.35;
  font-weight: 400;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition:
    background-color 0.16s ease,
    color 0.16s ease,
    border-color 0.16s ease;
  white-space: nowrap;
  position: relative;
  z-index: 0;
  box-shadow: none;
}

.app-segmented-tabs__item + .app-segmented-tabs__item {
  margin-left: -1px;
}

.app-segmented-tabs__item:hover:not(:disabled):not(.is-active),
.app-segmented-tabs__item:focus-visible:not(:disabled):not(.is-active) {
  background: #15803d;
  color: #ffffff;
  border-color: #15803d;
  outline: none;
}

.app-segmented-tabs__item.is-active {
  background: #f9fafb;
  color: #475569;
  border-color: #b9cec0;
  box-shadow: none;
  z-index: 2;
}

.app-segmented-tabs__item.is-active::after {
  content: "";
  position: absolute;
  left: 1px;
  right: 1px;
  bottom: -1px;
  height: 2px;
  background: #f9fafb;
}

.app-segmented-tabs__item:disabled {
  opacity: 0.55;
  cursor: default;
}

@media (max-width: 640px) {
  .app-segmented-tabs {
    width: 100%;
    justify-content: flex-start;
  }

  .app-segmented-tabs__item {
    flex: 1 1 auto;
    text-align: center;
  }
}
</style>
