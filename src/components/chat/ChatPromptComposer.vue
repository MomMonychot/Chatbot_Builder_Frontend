<!-- File: src/components/chat/ChatPromptComposer.vue | Purpose: ChatPromptComposer reusable UI component. -->
<template>
  <form class="prompt-card" @submit.prevent="$emit('submit')">
    <label for="chat-input-field" class="sr-only">Ask me anything</label>
    <div class="prompt-row">
      <textarea
        ref="textareaRef"
        id="chat-input-field"
        :value="modelValue"
        class="prompt-input"
        rows="1"
        :placeholder="placeholder"
        :aria-label="placeholder"
        @input="onInput"
        @keydown="$emit('keydown', $event)"
      />
      <button
        v-if="isSending"
        type="button"
        class="send-btn cancel-btn"
        aria-label="Cancel request"
        @click="$emit('cancel')"
      >
        <span class="cancel-stop-icon" aria-hidden="true" />
      </button>
      <button
        v-else
        type="submit"
        class="send-btn"
        :disabled="!canSend"
        aria-label="Send message"
      >
        <i class="mdi mdi-arrow-right" aria-hidden="true" />
      </button>
    </div>
  </form>
</template>

<script setup>
/**
 * Purpose: Render chat input box and send/cancel controls.
 * Used by: src/views/Chat.vue
 * Created for: Split prompt input logic from Chat view for cleaner structure.
 */
import { computed, ref } from "vue";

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
    default: "Ask me anything",
  },
});

// emit: Event emitter for this component.
const emit = defineEmits(["update:modelValue", "input", "keydown", "submit", "cancel"]);

// textareaRef: Reactive state bound to template behavior.
const textareaRef = ref(null);

// canSend: Computed value derived from reactive state.
const canSend = computed(
  () => String(props.modelValue || "").trim().length > 0 && props.hasSelectedModel
);

// onInput: Helper function used by this component.
const onInput = (event) => {
  const value = event?.target?.value ?? "";
  emit("update:modelValue", value);
  emit("input", event);
};

defineExpose({
  textareaRef,
});
</script>
