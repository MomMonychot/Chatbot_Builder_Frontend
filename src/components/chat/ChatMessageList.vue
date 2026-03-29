<!-- File: src/components/chat/ChatMessageList.vue | Purpose: ChatMessageList reusable UI component. -->
<template>
  <div v-if="messages.length === 0" class="welcome-hero">
    <img class="welcome-logo" src="/logo.png" alt="FSA organization logo" />
    <h2 class="welcome-text">
      Welcome to FSA Chatbot,<br />
      How can I help you?
    </h2>
  </div>

  <template v-for="message in messages" :key="message.id">
    <div v-if="message.sender === 'user'" class="row user">
      <div class="bubble user-bubble">{{ message.text }}</div>
    </div>

    <div v-else class="row assistant">
      <div
        class="assistant-inline"
        :class="{
          'single-line': isSingleLineAssistantMessage(message),
          'text-only': !message.map,
        }"
      >
        <span class="assistant-avatar">
          <i class="mdi mdi-robot-outline" aria-hidden="true" />
        </span>
        <div class="assistant-content">
          <p class="assistant-line">
            <template
              v-for="(segment, segmentIndex) in parseMessageParts(message.text)"
              :key="`${message.id}-${segmentIndex}`"
            >
              <a
                v-if="segment.type === 'link'"
                class="assistant-link"
                :href="segment.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ segment.value }}
              </a>
              <span v-else>{{ segment.value }}</span>
            </template>
          </p>

          <div v-if="message.map" class="assistant-map-card">
            <iframe
              v-if="message.map.embedUrl"
              class="assistant-map-frame"
              :title="`Location preview ${message.id}`"
              :src="message.map.embedUrl"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              @load="$emit('map-frame-load')"
            />
            <div v-else class="assistant-map-fallback">
              <i class="mdi mdi-map-marker-radius-outline" aria-hidden="true" />
              <span>{{ message.map.label || "Map preview unavailable for this link" }}</span>
              <a
                class="assistant-map-open"
                :href="message.map.openUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open map
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>

  <div v-if="isSending" class="row assistant assistant-thinking-row">
    <div class="assistant-inline">
      <span class="assistant-avatar">
        <i class="mdi mdi-robot-outline" aria-hidden="true" />
      </span>
      <div class="assistant-content">
        <p class="assistant-thinking-text" role="status" aria-live="polite">
          Thinking
          <span class="assistant-thinking-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * Purpose: Render user/assistant message rows including link and map blocks.
 * Used by: src/views/Chat.vue
 * Created for: Split message rendering from Chat view for maintainability.
 */
defineProps({
  messages: {
    type: Array,
    default: () => [],
  },
  isSending: {
    type: Boolean,
    default: false,
  },
  isSingleLineAssistantMessage: {
    type: Function,
    required: true,
  },
  parseMessageParts: {
    type: Function,
    required: true,
  },
});

defineEmits(["map-frame-load"]);
</script>
