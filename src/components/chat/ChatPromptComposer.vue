<!-- File: src/components/chat/ChatPromptComposer.vue | Purpose: ChatPromptComposer reusable UI component. -->
<template>
  <form
    class="prompt-card"
    :class="{ 'prompt-card--simple': !hasControls }"
    @submit.prevent="$emit('submit')"
  >
    <label for="chat-input-field" class="sr-only">{{ resolvedPlaceholder }}</label>
    <div class="prompt-top">
      <textarea
        ref="textareaRef"
        id="chat-input-field"
        :value="modelValue"
        class="prompt-input"
        rows="1"
        :placeholder="resolvedPlaceholder"
        :aria-label="resolvedPlaceholder"
        @input="onInput"
        @keydown="$emit('keydown', $event)"
      />
    </div>
    <div class="prompt-bottom" :class="{ 'prompt-bottom--actions-only': !hasControls }">
      <div v-if="hasControls" class="prompt-controls">
        <slot name="controls" />
      </div>
      <div class="prompt-actions">
      <button
        v-if="isSending"
        type="button"
        class="send-btn cancel-btn"
        :aria-label="t('chat.cancelRequest')"
        @click="$emit('cancel')"
      >
        <span class="cancel-stop-icon" aria-hidden="true" />
      </button>
      <button
        v-else
        type="submit"
        class="send-btn"
        :class="{ 'is-ready': canSend }"
        :disabled="!canSend"
        :aria-label="t('chat.sendMessage')"
      >
        <AppIcon name="arrow-up" class="send-icon" />
      </button>
      </div>
    </div>
  </form>
</template>

<script setup>
/**
 * Purpose: Render chat input box and send/cancel controls.
 * Used by: src/views/Chat.vue
 * Created for: Split prompt input logic from Chat view for cleaner structure.
 */
import { computed, nextTick, onMounted, ref, useSlots, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppIcon from "../ui/AppIcon.vue";

// props: Component props definition.
const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  isSending: {
    type: Boolean,
    default: false,
  },
  hasSelectedModel: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: "",
  },
});

// emit: Event emitter for this component.
const emit = defineEmits(["update:modelValue", "input", "keydown", "submit", "cancel"]);

const { t } = useI18n();
const slots = useSlots();

// textareaRef: Reactive state bound to template behavior.
const textareaRef = ref(null);
// PROMPT_INPUT_MAX_LINES: Maximum visible lines before enabling vertical scroll.
const PROMPT_INPUT_MAX_LINES = 5;

// canSend: Computed value derived from reactive state.
const canSend = computed(
  () => String(props.modelValue || "").trim().length > 0 && props.hasSelectedModel
);

const resolvedPlaceholder = computed(
  () => String(props.placeholder || "").trim() || t("chat.askAnything"),
);

const hasControls = computed(() => Boolean(slots.controls));

// onInput: Helper function used by this component.
const onInput = (event) => {
  const value = event?.target?.value ?? "";
  emit("update:modelValue", value);
  emit("input", event);
  nextTick(resizeTextarea);
};

// resizeTextarea: Auto-resize input up to 5 lines, then keep scrollable.
const resizeTextarea = () => {
  const textarea = textareaRef.value;
  if (!textarea) return;

  const computedStyle = window.getComputedStyle(textarea);
  const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 20;
  const paddingTop = Number.parseFloat(computedStyle.paddingTop) || 0;
  const paddingBottom = Number.parseFloat(computedStyle.paddingBottom) || 0;
  const borderTop = Number.parseFloat(computedStyle.borderTopWidth) || 0;
  const borderBottom = Number.parseFloat(computedStyle.borderBottomWidth) || 0;

  const minHeight = Math.ceil(
    lineHeight + paddingTop + paddingBottom + borderTop + borderBottom
  );
  const maxHeight = Math.ceil(
    lineHeight * PROMPT_INPUT_MAX_LINES +
      paddingTop +
      paddingBottom +
      borderTop +
      borderBottom
  );

  textarea.style.height = "0px";
  const nextHeight = Math.max(minHeight, Math.min(textarea.scrollHeight, maxHeight));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
};

watch(
  () => props.modelValue,
  () => {
    nextTick(resizeTextarea);
  }
);

onMounted(() => {
  nextTick(resizeTextarea);
});

defineExpose({
  textareaRef,
  resizeTextarea,
});
</script>
