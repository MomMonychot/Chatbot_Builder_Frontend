<!-- File: src/components/chat/HistoryItemCard.vue | Purpose: HistoryItemCard reusable UI component. -->
<template>
  <article
    :class="[
      'group/history-item history-item-root relative w-full overflow-visible rounded-[var(--app-control-radius)]',
      props.variant === 'sidebar-inline'
        ? 'border-none bg-transparent transition-colors duration-100 hover:bg-white/8 focus-within:bg-white/8'
        : props.variant === 'sidebar-popup'
          ? 'border-none bg-slate-100/90 transition-colors duration-100 hover:bg-slate-200/70 focus-within:bg-slate-200/70'
          : 'border border-[#e5e7eb] bg-white hover:border-[#cbd5e1]',
    ]"
  >
    <div
      :class="[
        'flex w-full gap-0',
        props.variant === 'sidebar-popup' ? 'items-center' : 'items-stretch',
      ]"
    >
      <button
        v-if="!isEditing"
        type="button"
        :class="[
          'flex min-w-0 flex-1 cursor-pointer flex-col gap-[0.2rem] border-none text-left',
          props.variant === 'sidebar-inline'
            ? 'rounded-[var(--app-control-radius)] bg-transparent pl-[0.55rem] pr-[0.2rem] py-[0.45rem] hover:bg-transparent'
            : props.variant === 'sidebar-popup'
              ? 'min-h-[38px] justify-center rounded-[var(--app-control-radius)] bg-transparent pl-[0.9rem] pr-[0.58rem] py-[0.5rem] hover:bg-transparent'
            : 'rounded-[var(--app-control-radius)] bg-transparent px-[0.65rem] py-[0.6rem] hover:bg-slate-50',
        ]"
        :disabled="isActionInProgress"
        @click="$emit('select')"
      >
        <span
          :class="[
            'block overflow-hidden text-ellipsis whitespace-nowrap text-[0.92rem] leading-[1.25]',
            props.variant === 'sidebar-inline' ? 'font-normal' : '',
            props.variant === 'sidebar-popup'
              ? 'text-[0.88rem] font-normal leading-[1.16] text-slate-900'
              : '',
            props.variant !== 'sidebar-inline' && props.variant !== 'sidebar-popup'
              ? 'font-semibold'
              : '',
            props.variant === 'sidebar-inline' ? 'text-white' : 'text-slate-900',
          ]"
        >
          {{ entry.title }}
        </span>
        <span
          v-if="props.showTimestamp"
          :class="[
            'overflow-hidden text-ellipsis whitespace-nowrap text-[0.74rem]',
            props.variant === 'sidebar-inline' ? 'text-white/66' : 'text-slate-400',
          ]"
        >
          {{ entry.updatedAtLabel }}
        </span>
      </button>

        <div
          v-else
          :class="[
            'history-item-editing flex min-w-0 flex-1 flex-col gap-[0.2rem] text-left',
            props.variant === 'sidebar-inline'
              ? 'pl-[0.55rem] pr-[0.2rem] py-[0.45rem]'
              : props.variant === 'sidebar-popup'
                ? 'min-h-[38px] justify-center pl-[0.9rem] pr-[0.58rem] py-[0.5rem]'
            : 'px-[0.65rem] py-[0.6rem]',
        ]"
      >
        <span
          :class="[
            'history-item-rename-line block overflow-hidden text-ellipsis whitespace-nowrap text-[0.92rem] leading-[1.25]',
            props.variant === 'sidebar-popup'
              ? 'text-[0.88rem] font-normal leading-[1.16] text-slate-900'
              : '',
            props.variant !== 'sidebar-inline' && props.variant !== 'sidebar-popup'
              ? 'font-semibold'
              : '',
            props.variant === 'sidebar-inline' ? 'font-normal text-white' : '',
          ]"
        >
          <input
            ref="renameInputRef"
            :value="renameDraft"
            type="text"
            :size="Math.max(String(renameDraft || '').length, 1)"
            class="history-rename-input inline-block min-w-[1ch] max-w-full border-none bg-transparent p-0 font-inherit outline-none"
            maxlength="120"
            :aria-label="t('chat.renameConversation')"
            @input="onDraftInput"
            @keydown.enter.stop.prevent="$emit('save-rename')"
            @keydown.esc.stop.prevent="$emit('cancel-rename')"
            @blur="$emit('cancel-rename')"
          />
        </span>
        <span
          v-if="props.showTimestamp"
          :class="[
            'overflow-hidden text-ellipsis whitespace-nowrap text-[0.74rem]',
            props.variant === 'sidebar-inline' ? 'text-white/66' : 'text-slate-400',
          ]"
        >
          {{ entry.updatedAtLabel }}
        </span>
      </div>

      <div
        :class="[
          'history-item-actions relative shrink-0',
          props.variant === 'sidebar-popup'
            ? 'self-center px-[0.58rem] py-0'
            : props.variant === 'sidebar-inline'
              ? 'self-center px-[0.28rem] py-0'
              : 'px-[0.28rem] pb-0 pt-[0.28rem]',
        ]"
      >
        <button
          type="button"
        :class="[
            'grid h-[30px] w-[30px] min-w-[30px] place-items-center rounded-[var(--app-control-radius)] border-none bg-transparent transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-55',
            props.variant === 'sidebar-inline'
              ? 'text-white/72 group-hover/history-item:text-white group-focus-within/history-item:text-white hover:bg-transparent hover:text-white focus-visible:bg-transparent focus-visible:text-white'
              : props.variant === 'sidebar-popup'
                ? 'h-[24px] w-[24px] min-w-[24px] text-slate-500 group-hover/history-item:text-slate-900 group-focus-within/history-item:text-slate-900 hover:bg-transparent hover:text-slate-900 focus-visible:bg-transparent focus-visible:text-slate-900'
              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
          ]"
          :disabled="isActionInProgress || isEditing"
          :aria-label="t('chat.historyItemActions')"
          @click.stop="$emit('toggle-menu', $event)"
        >
          <AppIcon name="ellipsis" />
        </button>

        <div
          v-if="isMenuOpen"
          class="history-item-menu"
          :style="menuStyle"
          role="menu"
        >
          <button
            v-if="showContinueAction"
            type="button"
            class="history-item-menu-item"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('continue')"
          >
            <AppIcon name="chat" class="history-item-menu-item-icon" />
            <span class="history-item-menu-item-label">
              {{ t("chat.continueConversation") }}
            </span>
          </button>
          <button
            type="button"
            class="history-item-menu-item"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('rename')"
          >
            <AppIcon name="edit" class="history-item-menu-item-icon" />
            <span class="history-item-menu-item-label">
              {{ t("common.rename") }}
            </span>
          </button>
          <button
            type="button"
            class="history-item-menu-item history-item-menu-item--danger"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('delete')"
          >
            <AppIcon name="delete" class="history-item-menu-item-icon" />
            <span class="history-item-menu-item-label">
              {{ t("common.delete") }}
            </span>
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
import AppIcon from "../ui/AppIcon.vue";
import { nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const renameInputRef = ref(null);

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
  showContinueAction: {
    type: Boolean,
    default: false,
  },
  showTimestamp: {
    type: Boolean,
    default: true,
  },
  variant: {
    type: String,
    default: "default",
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
  "continue",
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

watch(
  () => props.isEditing,
  async (isEditing) => {
    if (!isEditing) {
      return;
    }

    await nextTick();
    const renameInput = renameInputRef.value;
    if (!(renameInput instanceof HTMLInputElement)) {
      return;
    }

    renameInput.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      renameInput.select();
    });
  },
  { flush: "post" },
);
</script>

<style scoped>
.history-item-menu {
  position: fixed;
  z-index: 220;
  display: flex;
  width: max-content;
  min-width: 0;
  max-width: min(164px, calc(100vw - 16px));
  flex-direction: column;
  gap: 0;
  box-sizing: border-box;
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  background: var(--dropdown-bg);
  padding: 0.22rem;
  box-shadow: var(--dropdown-shadow);
}

.history-item-menu-item {
  display: inline-flex;
  width: max-content;
  min-width: 100%;
  align-items: center;
  justify-content: flex-start;
  gap: 7px;
  padding: 0.34rem 0.72rem;
  border: 0;
  border-radius: var(--dropdown-item-radius);
  background: transparent;
  color: var(--dropdown-item-hover-text);
  text-align: left;
  font-size: 0.84rem;
  font-weight: 400;
  line-height: 1.15;
  white-space: nowrap;
}

.history-item-menu-item:hover:not(:disabled),
.history-item-menu-item:focus-visible {
  background: var(--dropdown-item-hover-bg);
  color: var(--dropdown-item-hover-text);
  outline: none;
}

.history-item-menu-item--danger {
  color: #dc2626;
}

.history-item-menu-item--danger:hover:not(:disabled),
.history-item-menu-item--danger:focus-visible {
  background: #fef2f2;
  color: #dc2626;
}

.history-item-menu-item:disabled {
  opacity: 0.55;
}

.history-item-menu-item-icon {
  width: 12px;
  min-width: 12px;
  flex: 0 0 12px;
  text-align: center;
  font-size: 0.8rem;
}

.history-item-menu-item-label {
  min-width: 0;
  white-space: nowrap;
}

.history-item-editing {
  min-width: 0;
}

.history-item-rename-line {
  display: block;
  min-width: 0;
  height: 1lh;
}

.history-rename-input {
  display: block;
  width: auto;
  max-width: 100%;
  min-width: 1ch;
  height: 100%;
  min-height: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  padding: 0;
  margin: 0;
  color: #166534;
  font: inherit;
  line-height: inherit;
  box-shadow: none;
  -webkit-text-fill-color: #166534;
  caret-color: #166534;
  appearance: none;
}

.history-rename-input:focus {
  outline: none;
  box-shadow: none;
}
</style>
