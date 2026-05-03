<!-- File: src/components/chat/HistoryItemCard.vue | Purpose: HistoryItemCard reusable UI component. -->
<template>
  <article class="relative w-full overflow-visible rounded-[10px] border border-[#e5e7eb] bg-white hover:border-[#cbd5e1]">
    <div class="flex w-full items-stretch gap-0">
      <button
        v-if="!isEditing"
        type="button"
        class="flex min-w-0 flex-1 cursor-pointer flex-col gap-[0.2rem] rounded-none border-none bg-transparent px-[0.65rem] py-[0.6rem] text-left hover:bg-slate-50"
        :disabled="isActionInProgress"
        @click="$emit('select')"
      >
        <span class="block overflow-hidden text-ellipsis whitespace-nowrap text-[0.92rem] font-semibold leading-[1.25] text-slate-900">
          {{ entry.title }}
        </span>
        <span class="overflow-hidden text-ellipsis whitespace-nowrap text-[0.74rem] text-slate-400">
          {{ entry.updatedAtLabel }}
        </span>
      </button>

      <div v-else class="history-item-editing flex min-w-0 flex-1 flex-col gap-[0.2rem] rounded-none border-none bg-transparent px-[0.65rem] py-[0.6rem] text-left">
        <div class="flex items-center gap-0">
          <input
            :value="renameDraft"
            type="text"
            :size="Math.max(String(renameDraft || '').length, 1)"
            class="history-rename-input inline-block min-w-[1ch] max-w-full border-none bg-transparent p-0 font-inherit text-[0.92rem] font-semibold leading-[1.25] text-slate-900 outline-none"
            maxlength="120"
            :aria-label="t('chat.renameConversation')"
            @input="onDraftInput"
            @keydown.enter.stop.prevent="$emit('save-rename')"
            @keydown.esc.stop.prevent="$emit('cancel-rename')"
            @blur="$emit('cancel-rename')"
          />
        </div>
        <span class="overflow-hidden text-ellipsis whitespace-nowrap text-[0.74rem] text-slate-400">
          {{ entry.updatedAtLabel }}
        </span>
      </div>

      <div class="relative shrink-0 px-[0.28rem] pb-0 pt-[0.28rem]">
        <button
          type="button"
          class="grid h-[30px] w-[30px] min-w-[30px] place-items-center rounded-lg border-none bg-transparent text-slate-500 transition-colors duration-100 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-55"
          :disabled="isActionInProgress || isEditing"
          :aria-label="t('chat.historyItemActions')"
          @click.stop="$emit('toggle-menu', $event)"
        >
          <AppIcon name="mdi-dots-horizontal" />
        </button>

        <div
          v-if="isMenuOpen"
          class="fixed z-[220] flex min-w-[132px] flex-col gap-0 rounded-[10px] border border-[#d1d5db] bg-white p-[2px] shadow-[0_10px_20px_rgba(15,23,42,0.14)]"
          :style="menuStyle"
          role="menu"
        >
          <button
            type="button"
            class="inline-flex min-h-8 w-full items-center justify-start gap-2 whitespace-nowrap rounded-lg border-none bg-transparent px-2 py-[6px] text-left text-[0.88rem] font-semibold leading-[1.2] text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-55"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('rename')"
          >
            <AppIcon name="mdi-pencil-outline" class="w-[14px] shrink-0 text-center text-[0.95rem]" />
            {{ t("common.rename") }}
          </button>
          <button
            type="button"
            class="inline-flex min-h-8 w-full items-center justify-start gap-2 whitespace-nowrap rounded-lg border-none bg-transparent px-2 py-[6px] text-left text-[0.88rem] font-semibold leading-[1.2] text-red-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-55"
            :disabled="isActionInProgress"
            role="menuitem"
            @click.stop="$emit('delete')"
          >
            <AppIcon name="mdi-delete-outline" class="w-[14px] shrink-0 text-center text-[0.95rem]" />
            {{ t("common.delete") }}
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
import { useI18n } from "vue-i18n";

const { t } = useI18n();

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
