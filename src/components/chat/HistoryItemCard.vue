<!-- File: src/components/chat/HistoryItemCard.vue | Purpose: HistoryItemCard reusable UI component. -->
<template>
  <article class="history-item-card">
    <div class="history-item-row">
      <button
        v-if="!isEditing"
        type="button"
        class="history-item"
        :disabled="isActionInProgress"
        @click="$emit('select')"
      >
        <span class="history-item-title">{{ entry.title }}</span>
        <span class="history-item-time">{{ entry.updatedAtLabel }}</span>
      </button>

      <div v-else class="history-item history-item-editing">
        <div class="history-rename-row">
          <input
            :value="renameDraft"
            type="text"
            class="history-rename-input"
            maxlength="120"
            aria-label="Rename conversation"
            @input="onDraftInput"
            @keydown.enter.prevent="$emit('save-rename')"
            @keydown.esc.prevent="$emit('cancel-rename')"
            @blur="$emit('cancel-rename')"
          />
        </div>
        <span class="history-item-time">{{ entry.updatedAtLabel }}</span>
      </div>

      <div class="history-item-actions">
        <button
          type="button"
          class="history-item-more"
          :disabled="isActionInProgress || isEditing"
          aria-label="History item actions"
          @click.stop="$emit('toggle-menu', $event)"
        >
          <i class="mdi mdi-dots-horizontal" aria-hidden="true" />
        </button>

        <div
          v-if="isMenuOpen"
          class="history-item-menu"
          :style="menuStyle"
          role="menu"
        >
          <button
            type="button"
            class="history-item-menu-btn"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('rename')"
          >
            <i class="mdi mdi-pencil-outline" aria-hidden="true" />
            Rename
          </button>
          <button
            type="button"
            class="history-item-menu-btn danger"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('delete')"
          >
            <i class="mdi mdi-delete-outline" aria-hidden="true" />
            Delete
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
/**
 * Purpose: Render one chat-history item with select/rename/delete actions.
 * Used by: src/views/Chat.vue
 * Created for: Keep history card UI/actions reusable and isolated.
 */
const props = defineProps({
  entry: {
    type: Object,
    required: true,
  },
  isEditing: {
    type: Boolean,
    default: false,
  },
  isMenuOpen: {
    type: Boolean,
    default: false,
  },
  renameDraft: {
    type: String,
    default: "",
  },
  isActionInProgress: {
    type: Boolean,
    default: false,
  },
  menuStyle: {
    type: Object,
    default: () => ({}),
  },
});

// emit: Event emitter for this component.
const emit = defineEmits([
  "select",
  "toggle-menu",
  "rename",
  "delete",
  "save-rename",
  "cancel-rename",
  "update:renameDraft",
]);

// onDraftInput: Helper function used by this component.
const onDraftInput = (event) => {
  emit("update:renameDraft", event?.target?.value ?? "");
};
</script>

<style scoped>
.history-item {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  border-radius: 0;
  padding: 0.6rem 0.65rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  cursor: pointer;
}

.history-item:hover {
  background: #f9fafb;
}

.history-item-editing {
  cursor: default;
  gap: 0.35rem;
}

.history-rename-row {
  display: flex;
  align-items: center;
  gap: 0;
}

.history-rename-input {
  flex: 1;
  min-width: 0;
  height: 32px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #111827;
  font-size: 0.88rem;
  padding: 0 0.55rem;
  font-family: inherit;
}

.history-rename-input:focus {
  outline: none;
  border-color: #94a3b8;
}

.history-item-card {
  width: 100%;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 10px;
  overflow: visible;
  position: relative;
}

.history-item-card:hover {
  border-color: #cbd5e1;
}

.history-item-row {
  width: 100%;
  display: flex;
  align-items: stretch;
  gap: 0;
}

.history-item-actions {
  position: relative;
  padding: 0.28rem 0.28rem 0 0;
  flex-shrink: 0;
}

.history-item-more {
  border: none;
  border-radius: 8px;
  min-width: 30px;
  width: 30px;
  height: 30px;
  background: transparent;
  color: #6b7280;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: color 120ms ease, background-color 120ms ease;
}

.history-item-more:hover:not(:disabled) {
  color: #111827;
  background: #f3f4f6;
}

.history-item-more:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.history-item-menu {
  position: fixed;
  min-width: 132px;
  z-index: 220;
  display: flex;
  flex-direction: column;
  gap: 0;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #ffffff;
  padding: 2px;
  box-shadow: 0 10px 20px rgba(15, 23, 42, 0.14);
}

.history-item-menu-btn {
  width: 100%;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #374151;
  text-align: left;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.2;
  min-height: 32px;
  margin: 0;
  padding: 6px 8px;
  cursor: pointer;
  white-space: nowrap;
}

.history-item-menu-btn i {
  font-size: 0.95rem;
  width: 14px;
  text-align: center;
  flex-shrink: 0;
}

.history-item-menu-btn:hover:not(:disabled) {
  background: #f3f4f6;
}

.history-item-menu-btn.danger {
  color: #b91c1c;
}

.history-item-menu-btn.danger:hover:not(:disabled) {
  background: #fff1f2;
}

.history-item-menu-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.history-item-title {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  word-break: normal;
  font-size: 0.92rem;
  color: #111827;
  font-weight: 600;
  line-height: 1.25;
}

.history-item-time {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.74rem;
  color: #9ca3af;
}
</style>
