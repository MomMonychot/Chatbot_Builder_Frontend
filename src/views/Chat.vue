<!-- File: src/views/Chat.vue | Purpose: Chat page controller and UI template. -->
<template>
  <AppShell>
    <main class="chat-stage">
      <AppPageHeader
        container-class="app-page-header"
        left-class="app-page-header-left"
        right-class="app-page-header-right chat-header-controls"
        title-class="app-page-title app-page-title--flush page-title-with-info"
        line-collapse-storage-key="appPageHeaderLineCollapsed"
        :title="t('chat.pageTitle')"
        :info-aria-label="t('page.information')"
        :info-title="t('chat.pageTitle')"
        :info-lines="[
          t('chat.datasetSelectorInfo1'),
          t('chat.datasetSelectorInfo2'),
          t('chat.datasetSelectorInfo3'),
        ]"
      >
        <template #right>
          <button
            type="button"
            class="new-chat-trigger"
            :disabled="isSending"
            :aria-label="t('chat.startNewChat')"
            @click="startNewChat"
          >
            <AppIcon name="square-edit" />
            <span>{{ t("chat.newChat") }}</span>
          </button>

          <section
            v-if="isHistoryPanelOpen && !isGuest"
            id="chat-history-panel"
            ref="historyPanelRef"
            class="history-panel"
            :aria-label="t('chat.historyPanelTitle')"
          >
            <header class="history-panel-header">
              <h2>{{ t("chat.historyPanelTitle") }}</h2>
              <div class="history-header-actions">
                <button
                  type="button"
                  class="history-clear-btn"
                  :disabled="
                    isHistoryLoading ||
                    isHistoryActionInProgress ||
                    chatHistoryItems.length === 0
                  "
                  @click="clearAllHistory"
                >
                  {{ t("chat.clearAllHistory") }}
                </button>
                <button
                  type="button"
                  class="history-close-btn"
                  :aria-label="t('chat.closeHistory')"
                  @click="closeHistoryPanel"
                >
                  <AppIcon name="close" />
                </button>
              </div>
            </header>

            <div
              class="history-panel-body"
              @scroll.passive="handleHistoryPanelScroll"
              @click="handleHistoryPanelBodyClick"
            >
              <p v-if="isHistoryLoading" class="history-state-text">
                {{ t("chat.loadingHistory") }}
              </p>
              <p v-else-if="historyLoadError" class="history-state-text error">
                {{ historyLoadError }}
              </p>
              <p
                v-else-if="chatHistoryItems.length === 0"
                class="history-state-text"
              >
                {{ t("chat.noHistoryYet") }}
              </p>

              <template v-else>
                <HistoryItemCard
                  v-for="entry in chatHistoryItems"
                  :key="entry.id"
                  :entry="entry"
                  :is-editing="editingHistoryId === String(entry.id)"
                  :is-menu-open="openHistoryActionMenuId === String(entry.id)"
                  :rename-draft="historyRenameDraft"
                  :is-action-in-progress="isHistoryActionInProgress"
                  :menu-style="historyActionMenuStyle"
                  @select="applyHistoryConversation(entry)"
                  @toggle-menu="toggleHistoryItemMenu(String(entry.id), $event)"
                  @rename="renameHistoryEntry(entry)"
                  @delete="deleteHistoryEntry(entry)"
                  @save-rename="saveHistoryRename(entry)"
                  @cancel-rename="cancelHistoryRename"
                  @update:rename-draft="historyRenameDraft = $event"
                />
              </template>
            </div>
          </section>
        </template>
      </AppPageHeader>

      <div class="chat-toolbar-row">
        <div class="chat-config-wrap">
          <button
            ref="chatConfigButtonRef"
            type="button"
            class="chat-config-trigger"
            :class="{ open: isChatConfigPanelVisible }"
            :aria-label="t('chat.openConfiguration')"
            :title="t('chat.configuration')"
            :aria-expanded="isChatConfigPanelVisible"
            aria-haspopup="true"
            @click="toggleChatConfigPanel"
          >
            <AppIcon name="settings" />
          </button>

          <div
            v-if="isChatConfigPanelVisible"
            ref="chatConfigPanelRef"
            class="chat-config-inline"
            :aria-label="t('chat.configuration')"
          >
            <div
              v-if="!isGuest"
              ref="datasetDropdownRef"
              class="dropdown model-dropdown dataset-dropdown prompt-dataset-dropdown chat-config-dropdown"
            >
              <button
                type="button"
                class="dropdown-trigger dataset-trigger"
                :class="{ open: isDatasetMenuOpen }"
                aria-haspopup="listbox"
                :aria-expanded="isDatasetMenuOpen"
                @click="toggleDatasetMenu"
              >
                <span class="trigger-text">{{ selectedDatasetLabel }}</span>
                <AppIcon name="chevron-down" />
              </button>

              <div
                v-if="isDatasetMenuOpen"
                class="dropdown-menu dark-menu app-dropdown-menu"
                role="listbox"
              >
                <div class="dropdown-menu-title">
                  {{ t("chat.datasetMenuTitle") }}
                </div>
                <button
                  v-if="datasetOptions.length === 0"
                  type="button"
                  class="dropdown-option dropdown-item"
                  disabled
                >
                  {{ t("chat.noDatasetAvailable") }}
                </button>
                <button
                  v-for="option in datasetOptions"
                  :key="option.value"
                  type="button"
                  class="dropdown-option dropdown-item dataset-option"
                  @click.stop="selectDataset(option.value)"
                >
                  <span class="option-title">{{ option.label }}</span>
                  <AppIcon
                    name="check"
                    class="option-check"
                    :class="{ visible: option.value === selectedDatasetName }"
                  />
                </button>
              </div>
            </div>

            <div
              ref="modelDropdownRef"
              class="dropdown version-dropdown model-version-dropdown model-version-group prompt-model-dropdown chat-config-dropdown"
            >
              <button
                type="button"
                class="dropdown-trigger model-version-trigger"
                :class="{ open: isModelMenuOpen }"
                aria-haspopup="listbox"
                :aria-expanded="isModelMenuOpen"
                @click="toggleModelMenu"
              >
                <span class="trigger-text">{{
                  selectedChatModelId ? selectedModelLabel : t("chat.modelVersion")
                }}</span>
                <AppIcon name="chevron-down" />
              </button>

              <div
                v-if="isModelMenuOpen"
                class="dropdown-menu dark-menu version-menu model-version-menu app-dropdown-menu app-dropdown-menu-right"
                role="listbox"
              >
                <div class="dropdown-menu-title">
                  {{ t("chat.modelMenuTitle") }}
                </div>
                <button
                  v-if="!isGuest && !selectedDatasetName"
                  type="button"
                  class="dropdown-option dropdown-item"
                  disabled
                >
                  {{ t("chat.selectDatasetFirst") }}
                </button>
                <button
                  v-else-if="modelFamilyMenus.length === 0"
                  type="button"
                  class="dropdown-option dropdown-item"
                  disabled
                >
                  {{ t("chat.noModelAvailable") }}
                </button>
                <div
                  v-for="family in modelFamilyMenus"
                  :key="family.value"
                  class="model-family-row-wrap"
                  @mouseenter="setActiveModelSubmenu(family.value)"
                  @mousemove="setActiveModelSubmenu(family.value)"
                  @click.stop="setActiveModelSubmenu(family.value)"
                >
                  <div
                    class="dropdown-option dropdown-item model-family-option"
                    :class="{
                      active: activeModelSubmenuFamily === family.value,
                    }"
                    role="presentation"
                    aria-disabled="true"
                  >
                    <span class="option-copy">
                      <span class="option-title">{{ family.label }}</span>
                    </span>
                  </div>
                </div>
                <div
                  v-if="activeModelFamilyMenu"
                  class="dropdown-menu model-version-submenu dark-menu app-dropdown-menu"
                  role="listbox"
                >
                  <div class="dropdown-menu-title">
                    {{ t("chat.versionsMenuTitle") }}
                  </div>
                  <button
                    v-if="activeModelFamilyMenu.versions.length === 0"
                    type="button"
                    class="dropdown-option dropdown-item"
                    disabled
                  >
                    {{ t("chat.noVersionAvailable") }}
                  </button>
                  <button
                    v-for="version in activeModelFamilyMenu.versions"
                    :key="version.value"
                    type="button"
                    class="dropdown-option dropdown-item version-submenu-option"
                    @click.stop="
                      selectModelVersion(activeModelFamilyMenu.value, version.value)
                    "
                  >
                    <span class="version-option-copy">
                      <span class="version-option-model">{{
                        version.modelNameLabel
                      }}</span>
                      <span class="version-option-accuracy">{{
                        version.accuracyLabel
                      }}</span>
                    </span>
                    <AppIcon
                      name="check"
                      class="option-check"
                      :class="{ visible: version.value === selectedChatModelId }"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="conversation-column"
        :class="{ 'empty-state': messages.length === 0 }"
      >
        <div
          ref="chatMessagesContainerRef"
          class="messages-area"
          :class="{ empty: messages.length === 0 }"
          role="log"
          aria-live="polite"
          @scroll.passive="handleMessagesScroll"
        >
          <ChatMessageList
            :messages="messages"
            :is-sending="isSending"
            :is-single-line-assistant-message="isSingleLineAssistantMessage"
            :parse-message-parts="parseMessageParts"
            @map-frame-load="handleMapFrameLoad"
          />
        </div>

        <ChatPromptComposer
          ref="chatPromptComposerRef"
          v-model="newMessage"
          :is-sending="isSending"
          :has-selected-model="Boolean(selectedChatModelId)"
          @submit="sendMessage"
          @cancel="cancelSendMessage"
          @input="handlePromptInput"
          @keydown="handlePromptKeydown"
        />
      </div>
    </main>
  </AppShell>
</template>

<script setup>
/**
 * Purpose: Chat page controller for model selection, message flow, and history management.
 * Used by: Route `/chat`.
 * Created for: Keep chat UX/state orchestration in one page-level script while delegating UI
 * rendering to child components.
 */
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute, useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import { useConfiguredAuthStore } from "../auth/runtime/store";
import ChatMessageList from "../components/chat/ChatMessageList.vue";
import ChatPromptComposer from "../components/chat/ChatPromptComposer.vue";
import HistoryItemCard from "../components/chat/HistoryItemCard.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import {
  fetchDatasetsApi,
  clearChatHistoryApi,
  deleteChatHistoryByIdApi,
  fetchChatHistoryDetailApi,
  fetchChatHistoryListApi,
  fetchChatModelsApi,
  renameChatHistoryByIdApi,
  sendChatRequestApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  MODEL_TYPE_BILSTM,
  MODEL_TYPE_SGD,
  MODEL_TYPE_SVM,
  MODEL_TYPE_MNB,
  MODEL_TYPE_DNN,
  formatModelDisplayName,
  getModelTypeLabel,
  normalizeModelTypeLoose,
} from "../composables/modelType";
import {
  normalizeSender,
  normalizeAssistantMessageText,
  parseMessageParts,
  extractMapDataFromText,
  extractMapDataFromPayload,
} from "../composables/chatMessageParser";
import {
  buildHistoryMessageStableId,
  formatHistoryTimestamp,
  looksLikeConversationId,
  sanitizeHistoryTitle,
  sortHistoryItems,
} from "../composables/chatHistoryUtils";
import { useChatSession } from "../composables/useChatSession";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";
import {
  CHAT_MODEL_SELECTION_STORAGE_KEY,
  RECENTLY_USED_MODELS_STORAGE_KEY,
} from "../composables/storageKeys";
import {
  readLocalStorageJson,
  writeLocalStorageJson,
} from "../composables/storageJson";

// Dialog actions: alert/confirm helpers from the dialog composable.
const { alertDialog, confirmDialog } = useAppDialog();
// route: Current route object (params/query/path info).
const route = useRoute();
// router: Router instance used for navigation actions.
const router = useRouter();
const { t } = useI18n();

const authStore = useConfiguredAuthStore();
const isGuest = computed(() => String(authStore.backendUser?.role).trim().toLowerCase() === "guest");

// readRouteQueryValue: Helper function used by this page.
const readRouteQueryValue = (rawValue) =>
  Array.isArray(rawValue) ? rawValue[0] : rawValue;

const isRouteQueryFlagEnabled = (value) => {
  const normalized = String(readRouteQueryValue(value) ?? "")
    .trim()
    .toLowerCase();
  return (
    normalized === "1" ||
    normalized === "true" ||
    normalized === "yes" ||
    normalized === "y" ||
    normalized === "open" ||
    normalized === "on"
  );
};

// Template refs and UI dropdown/panel toggles.
const chatPromptComposerRef = ref(null);
// chatMessagesContainerRef: Reactive state bound to template behavior.
const chatMessagesContainerRef = ref(null);
const chatConfigButtonRef = ref(null);
const chatConfigPanelRef = ref(null);
// datasetDropdownRef: Reactive state bound to template behavior.
const datasetDropdownRef = ref(null);
// modelDropdownRef: Reactive state bound to template behavior.
const modelDropdownRef = ref(null);
// historyPanelRef: Reactive state bound to template behavior.
const historyPanelRef = ref(null);
// isDatasetMenuOpen: Reactive state bound to template behavior.
const isDatasetMenuOpen = ref(false);
// isModelMenuOpen: Reactive state bound to template behavior.
const isModelMenuOpen = ref(false);
const isChatConfigPanelOpen = ref(false);
const hasPromptedConfigSelection = ref(false);
const isChatConfigSelectionPinned = ref(false);
// isHistoryPanelOpen: Reactive state bound to template behavior.
const isHistoryPanelOpen = ref(false);
// isHistoryLoading: Reactive state bound to template behavior.
const isHistoryLoading = ref(false);
// isHistoryActionInProgress: Reactive state bound to template behavior.
const isHistoryActionInProgress = ref(false);
// historyLoadError: Reactive state bound to template behavior.
const historyLoadError = ref("");
// chatHistoryItems: Reactive state bound to template behavior.
const chatHistoryItems = ref([]);
// openHistoryActionMenuId: Reactive state bound to template behavior.
const openHistoryActionMenuId = ref("");
// editingHistoryId: Reactive state bound to template behavior.
const editingHistoryId = ref("");
// historyRenameDraft: Reactive state bound to template behavior.
const historyRenameDraft = ref("");
// historyActionMenuStyle: Reactive state bound to template behavior.
const historyActionMenuStyle = ref({
  top: "0px",
  left: "0px",
});
const isHistoryPanelRequested = computed(() =>
  !isGuest.value && isRouteQueryFlagEnabled(route.query.history ?? route.query.historyPanel),
);
const requestedResumeHistoryId = computed(() =>
  String(
    readRouteQueryValue(route.query.resume_history ?? route.query.resumeHistoryId) ?? "",
  ).trim(),
);
// isMessageAreaNearBottom: Reactive state bound to template behavior.
const isMessageAreaNearBottom = ref(true);
// SCROLL_BOTTOM_THRESHOLD: Local value/helper used by this page.
const SCROLL_BOTTOM_THRESHOLD = 56;
const isHistoryResumeReady = ref(false);
const isResumingHistoryConversation = ref(false);

// Backend-provided model options + currently selected family/version.
const availableChatModels = ref([]);
// availableDatasetNames: Backend dataset names used for dataset selector options.
const availableDatasetNames = ref([]);
// hasLoadedChatModels: Reactive state bound to template behavior.
const hasLoadedChatModels = ref(false);
// selectedDatasetName: Reactive state bound to template behavior.
const selectedDatasetName = ref("");
// selectedModelFamily: Reactive state bound to template behavior.
const selectedModelFamily = ref("");
// selectedChatModelId: Reactive state bound to template behavior.
const selectedChatModelId = ref("");
// activeModelSubmenuFamily: Reactive state bound to template behavior.
const activeModelSubmenuFamily = ref("");
const isChatConfigPanelVisible = computed(
  () =>
    !isHistoryPanelOpen.value &&
    (isChatConfigPanelOpen.value ||
      (isChatConfigSelectionPinned.value && !selectedChatModelId.value)),
);
// CHAT_SESSION_STORAGE_KEY: Local value/helper used by this page.
const CHAT_SESSION_STORAGE_KEY = "fsa:chat:active-session";
// CHAT_SESSION_TTL_MS: Local state/helper used by this page.
const CHAT_SESSION_TTL_MS = 60 * 60 * 1000;
// CHAT_HISTORY_MESSAGE_CACHE_KEY: Local state/helper used by this page.
const CHAT_HISTORY_MESSAGE_CACHE_KEY = "fsa:chat:history-message-cache-v1";
// MAX_HISTORY_CACHE_CONVERSATIONS: Local state/helper used by this page.
const MAX_HISTORY_CACHE_CONVERSATIONS = 60;
// MAX_HISTORY_CACHE_MESSAGES_PER_CONVERSATION: Local state/helper used by this page.
const MAX_HISTORY_CACHE_MESSAGES_PER_CONVERSATION = 500;
// MAX_RECENTLY_USED_MODELS: Local state/helper used by this page.
const MAX_RECENTLY_USED_MODELS = 20;

// Shared normalization helpers for model ids/families.
const toModelIdString = (rawValue) => String(rawValue ?? "").trim();
const normalizeDatasetName = (rawValue) => String(rawValue ?? "").trim();
const normalizeDatasetMatchKey = (rawValue) =>
  normalizeDatasetName(rawValue).toLowerCase();

// normalizeCacheHistoryMessages: Helper function used by this page.
const normalizeCacheHistoryMessages = (rawMessages) => {
  const source = Array.isArray(rawMessages) ? rawMessages : [];
  return source
    .map((message, index) => {
      const sender = normalizeSender(message?.sender);
      const text = String(message?.text ?? "").trim();
      if (!text) {
        return null;
      }
      const messageId = String(message?.id ?? `cached-${Date.now()}-${index}`);
      const map =
        sender === "assistant" && message?.map && typeof message.map === "object"
          ? {
              lat:
                typeof message.map.lat === "number" ? message.map.lat : null,
              lng:
                typeof message.map.lng === "number" ? message.map.lng : null,
              label: String(message.map.label || "").trim(),
              embedUrl: String(message.map.embedUrl || "").trim(),
              openUrl: String(message.map.openUrl || "").trim(),
            }
          : null;
      return {
        id: messageId,
        sender,
        text,
        map,
      };
    })
    .filter(Boolean)
    .slice(-MAX_HISTORY_CACHE_MESSAGES_PER_CONVERSATION);
};

// readHistoryMessageCache: Helper function used by this page.
const readHistoryMessageCache = () => {
  const raw = readLocalStorageJson(CHAT_HISTORY_MESSAGE_CACHE_KEY, {});
  return raw && typeof raw === "object" ? raw : {};
};

// writeHistoryMessageCache: Helper function used by this page.
const writeHistoryMessageCache = (cache) => {
  const normalized = cache && typeof cache === "object" ? cache : {};
  writeLocalStorageJson(CHAT_HISTORY_MESSAGE_CACHE_KEY, normalized);
};

// cacheConversationMessages: Helper function used by this page.
const cacheConversationMessages = (conversationId, rawMessages) => {
  const normalizedConversationId = String(conversationId ?? "").trim();
  if (!normalizedConversationId) {
    return;
  }

  const normalizedMessages = normalizeCacheHistoryMessages(rawMessages);
  if (normalizedMessages.length === 0) {
    return;
  }

  const cache = readHistoryMessageCache();
  cache[normalizedConversationId] = {
    updatedAt: new Date().toISOString(),
    messages: normalizedMessages,
  };

  const orderedConversationIds = Object.entries(cache)
    .sort(([, left], [, right]) => {
      const leftTs = new Date(left?.updatedAt || 0).getTime() || 0;
      const rightTs = new Date(right?.updatedAt || 0).getTime() || 0;
      return rightTs - leftTs;
    })
    .map(([id]) => id);

  if (orderedConversationIds.length > MAX_HISTORY_CACHE_CONVERSATIONS) {
    const staleConversationIds = orderedConversationIds.slice(
      MAX_HISTORY_CACHE_CONVERSATIONS,
    );
    for (const staleId of staleConversationIds) {
      delete cache[staleId];
    }
  }

  writeHistoryMessageCache(cache);
};

// getCachedConversationMessages: Helper function used by this page.
const getCachedConversationMessages = (conversationId) => {
  const normalizedConversationId = String(conversationId ?? "").trim();
  if (!normalizedConversationId) {
    return [];
  }
  const cache = readHistoryMessageCache();
  return normalizeCacheHistoryMessages(
    cache?.[normalizedConversationId]?.messages ?? [],
  );
};

// removeCachedConversationMessages: Helper function used by this page.
const removeCachedConversationMessages = (...conversationIds) => {
  const normalizedIds = Array.from(
    new Set(
      conversationIds
        .flat()
        .map((id) => String(id ?? "").trim())
        .filter(Boolean),
    ),
  );
  if (normalizedIds.length === 0) {
    return;
  }

  const cache = readHistoryMessageCache();
  let changed = false;
  for (const id of normalizedIds) {
    if (Object.prototype.hasOwnProperty.call(cache, id)) {
      delete cache[id];
      changed = true;
    }
  }
  if (changed) {
    writeHistoryMessageCache(cache);
  }
};

// normalizeModelFamilyValue: Helper function used by this page.
const normalizeModelFamilyValue = (rawValue, defaultValue = "") =>
  normalizeModelTypeLoose(rawValue, { defaultValue });

// modelFamilyOptions: Constant options/config data for this page.
const modelFamilyOptions = computed(() => [
  {
    value: MODEL_TYPE_SGD,
    label: "SGDClassifier",
    subtitle: t("chat.family.sgdSubtitle"),
  },
  {
    value: MODEL_TYPE_SVM,
    label: "SVM",
    subtitle: t("chat.family.svmSubtitle"),
  },
  {
    value: MODEL_TYPE_MNB,
    label: "MNB",
    subtitle: t("chat.family.mnbSubtitle"),
  },
  {
    value: MODEL_TYPE_DNN,
    label: "MLP",
    subtitle: t("chat.family.mlpSubtitle"),
  },
  {
    value: MODEL_TYPE_BILSTM,
    label: "BiLSTM",
    subtitle: t("chat.family.bilstmSubtitle"),
  },
]);

const modelFamilyOptionMap = computed(
  () => new Map(modelFamilyOptions.value.map((option) => [option.value, option])),
);

// Version list is derived from selected model family.
const formatVersionLabel = (label) =>
  `${label || ""}`.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

const resolveDisplayModelName = (model) =>
  formatModelDisplayName(
    model?.display_name ?? model?.model_name ?? model?.name ?? model?.model_id,
    model?.model_type ?? model?.classifier,
  );

// classifyModelFamily: Helper function used by this page.
const classifyModelFamily = (model) => {
  const haystack =
    `${model.model_type || ""} ${model.display_name || ""} ${model.model_id || ""}`
      .toLowerCase()
      .trim();

  return normalizeModelFamilyValue(haystack, MODEL_TYPE_SGD);
};

const resolveDatasetNameFromModel = (model) =>
  normalizeDatasetName(
    model?.dataset_name ?? model?.dataset ?? model?.datasetName,
  );

const resolveDatasetNameFromDatasetRecord = (dataset) =>
  normalizeDatasetName(
    dataset?.name ??
      dataset?.dataset_name ??
      dataset?.datasetName ??
      dataset?.dataset,
  );

const resolveDatasetMatchKeyFromModel = (model) =>
  normalizeDatasetMatchKey(resolveDatasetNameFromModel(model));

const extractDatasetRecords = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const preferredKeys = ["data", "results", "items", "datasets"];
  for (const key of preferredKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  return [];
};

const extractModelRecords = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (!payload || typeof payload !== "object") {
    return [];
  }

  const preferredKeys = ["data", "results", "items", "models"];
  for (const key of preferredKeys) {
    if (Array.isArray(payload[key])) {
      return payload[key];
    }
  }

  for (const value of Object.values(payload)) {
    if (Array.isArray(value)) {
      return value;
    }
  }

  return [];
};

const getModelUpdatedTimestamp = (model) => {
  const timestamp = new Date(
    model?.updated_at ??
      model?.updatedAt ??
      model?.created_at ??
      model?.createdAt ??
      "",
  ).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const normalizeAccuracyValue = (rawValue) => {
  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return null;
  }
  if (numericValue > 1) {
    return Math.min(numericValue, 100) / 100;
  }
  return numericValue;
};

const resolveModelAccuracy = (model) => {
  const candidates = [
    model?.accuracy,
    model?.metrics?.accuracy,
    model?.performance?.accuracy,
    model?.evaluation?.accuracy,
    model?.scores?.accuracy,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeAccuracyValue(candidate);
    if (normalized !== null) {
      return normalized;
    }
  }

  return null;
};

const formatAccuracyLabel = (accuracyValue) =>
  accuracyValue === null
    ? t("chat.accuracyNa")
    : t("chat.accuracyValue", { value: (accuracyValue * 100).toFixed(2) });

const resolveModelNameLabel = (model) =>
  formatVersionLabel(resolveDisplayModelName(model));

const buildVersionOption = (model) => {
  const accuracy = resolveModelAccuracy(model);
  const modelNameLabel = resolveModelNameLabel(model);
  return {
    value: toModelIdString(model?.model_id),
    label: formatVersionLabel(
      model?.version || resolveDisplayModelName(model) || model?.model_id,
    ),
    modelNameLabel,
    accuracy,
    accuracyLabel: formatAccuracyLabel(accuracy),
    updatedAt: getModelUpdatedTimestamp(model),
  };
};

// datasetOptions: Computed value derived from reactive state.
const datasetOptions = computed(() => {
  const optionsByKey = new Map();

  const registerDatasetName = (rawName) => {
    const datasetName = normalizeDatasetName(rawName);
    const matchKey = normalizeDatasetMatchKey(datasetName);
    if (!datasetName || !matchKey || optionsByKey.has(matchKey)) {
      return;
    }
    optionsByKey.set(matchKey, {
      value: datasetName,
      label: datasetName,
      matchKey,
    });
  };

  availableDatasetNames.value.forEach((datasetName) => {
    registerDatasetName(datasetName);
  });

  availableChatModels.value.forEach((model) => {
    registerDatasetName(resolveDatasetNameFromModel(model));
  });

  return Array.from(optionsByKey.values())
    .sort((left, right) => left.label.localeCompare(right.label))
    .map((option) => ({
      value: option.value,
      label: option.label,
      matchKey: option.matchKey,
    }));
});

// selectedDatasetLabel: Computed value derived from reactive state.
const selectedDatasetLabel = computed(() => {
  if (!selectedDatasetName.value) {
    return t("chat.datasetLabel");
  }
  return selectedDatasetName.value;
});

const modelsForSelectedDataset = computed(() => {
  if (isGuest.value) {
    return availableChatModels.value;
  }
  const selectedDatasetKey = normalizeDatasetMatchKey(
    selectedDatasetName.value,
  );
  if (!selectedDatasetKey) {
    return [];
  }
  return availableChatModels.value.filter(
    (model) => resolveDatasetMatchKeyFromModel(model) === selectedDatasetKey,
  );
});

const modelFamilyMenus = computed(() => {
  const groupedByFamily = new Map();
  modelsForSelectedDataset.value.forEach((model) => {
    const family = classifyModelFamily(model);
    if (!groupedByFamily.has(family)) {
      groupedByFamily.set(family, []);
    }
    groupedByFamily.get(family).push(model);
  });

  return Array.from(groupedByFamily.entries())
    .map(([family, models]) => {
      const optionMeta = modelFamilyOptionMap.value.get(family);
      const versions = models
        .map((model) => buildVersionOption(model))
        .filter((entry) => Boolean(entry.value))
        .sort((left, right) => right.updatedAt - left.updatedAt);

      return {
        value: family,
        label: optionMeta?.label || getModelTypeLabel(family, { loose: true }),
        subtitle: optionMeta?.subtitle || t("chat.family.genericSubtitle"),
        versions,
      };
    })
    .sort((left, right) => left.label.localeCompare(right.label));
});

// activeModelFamilyMenu: Computed value derived from reactive state.
const activeModelFamilyMenu = computed(
  () =>
    modelFamilyMenus.value.find(
      (entry) => entry.value === activeModelSubmenuFamily.value,
    ) || null,
);

// modelVersions: Computed value derived from reactive state.
const modelVersions = computed(() =>
  modelsForSelectedDataset.value
    .filter((model) => classifyModelFamily(model) === selectedModelFamily.value)
    .map((model) => buildVersionOption(model))
    .filter((entry) => Boolean(entry.value)),
);

// selectedModelLabel: Computed value derived from reactive state.
const selectedModelLabel = computed(() => {
  const matchedModel = availableChatModels.value.find(
    (model) => toModelIdString(model?.model_id) === selectedChatModelId.value,
  );
  if (!matchedModel) {
    return selectedModelFamily.value
      ? getModelTypeLabel(selectedModelFamily.value, { loose: true })
      : t("chat.modelVersion");
  }
  const familyLabel = getModelTypeLabel(classifyModelFamily(matchedModel), {
    loose: true,
  });
  const versionLabel = formatVersionLabel(
    matchedModel?.version ||
      resolveDisplayModelName(matchedModel) ||
      matchedModel?.model_id,
  );
  return [familyLabel, versionLabel].filter(Boolean).join(" - ");
});

// Persisted model selection allows restoring exact model/version across navigation.
const readStoredChatModelSelection = () => {
  const parsed = readLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, null);
  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  return {
    dataset: normalizeDatasetName(parsed.dataset ?? parsed.dataset_name),
    family: normalizeModelFamilyValue(parsed.family),
    modelId: toModelIdString(parsed.modelId ?? parsed.model_id),
  };
};

// persistChatModelSelection: Helper function used by this page.
const persistChatModelSelection = () => {
  writeLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, {
    dataset: normalizeDatasetName(selectedDatasetName.value),
    family: normalizeModelFamilyValue(selectedModelFamily.value),
    modelId: String(selectedChatModelId.value ?? ""),
  });
};

// markModelAsRecentlyUsedForTraining: Helper function used by this page.
const markModelAsRecentlyUsedForTraining = (modelId) => {
  const safeModelId = toModelIdString(modelId);
  if (!safeModelId) {
    return;
  }

  const parsedIds = readLocalStorageJson(RECENTLY_USED_MODELS_STORAGE_KEY, []);
  const existingIds = Array.isArray(parsedIds)
    ? parsedIds.map((id) => toModelIdString(id)).filter(Boolean)
    : [];

  const nextIds = [
    safeModelId,
    ...existingIds.filter((id) => id !== safeModelId),
  ].slice(0, MAX_RECENTLY_USED_MODELS);

  writeLocalStorageJson(RECENTLY_USED_MODELS_STORAGE_KEY, nextIds);
};

// restoreChatModelSelection: Helper function used by this page.
const restoreChatModelSelection = () => {
  const storedSelection = readStoredChatModelSelection();
  if (!storedSelection) {
    return;
  }

  if (storedSelection.dataset) {
    const datasetExists = datasetOptions.value.some(
      (dataset) => dataset.value === storedSelection.dataset,
    );
    if (datasetExists) {
      selectedDatasetName.value = storedSelection.dataset;
    }
  }

  if (storedSelection.family) {
    selectedModelFamily.value = storedSelection.family;
  }

  if (!storedSelection.modelId) {
    return;
  }

  const matchedModel = availableChatModels.value.find(
    (model) => toModelIdString(model.model_id) === storedSelection.modelId,
  );
  if (!matchedModel) {
    return;
  }

  const matchedDataset = resolveDatasetNameFromModel(matchedModel);
  if (matchedDataset) {
    selectedDatasetName.value = matchedDataset;
  }

  const matchedFamily = classifyModelFamily(matchedModel);
  if (!selectedModelFamily.value) {
    selectedModelFamily.value = matchedFamily;
  }
  if (matchedFamily !== selectedModelFamily.value) {
    return;
  }

  const versionExists = modelVersions.value.some(
    (version) => version.value === storedSelection.modelId,
  );
  if (versionExists) {
    selectedChatModelId.value = storedSelection.modelId;
  }
};

// readChatLaunchSelection: Helper function used by this page.
const readChatLaunchSelection = () => {
  const dataset = normalizeDatasetName(
    readRouteQueryValue(
      route.query.dataset ??
        route.query.dataset_name ??
        route.query.datasetName,
    ),
  );
  const modelId = toModelIdString(
    readRouteQueryValue(route.query.model_id ?? route.query.modelId),
  );
  const family = normalizeModelFamilyValue(
    readRouteQueryValue(
      route.query.family ?? route.query.model_family ?? route.query.modelFamily,
    ),
  );
  const forceNewChat = isRouteQueryFlagEnabled(
    route.query.new_chat ?? route.query.newChat ?? route.query.fresh,
  );
  const hasLaunchTarget = Boolean(dataset || modelId || family);

  return {
    dataset,
    modelId,
    family,
    forceNewChat,
    hasLaunchTarget,
  };
};

// applyChatLaunchSelection: Helper function used by this page.
const applyChatLaunchSelection = ({ dataset, modelId, family }) => {
  const requestedDataset = normalizeDatasetName(dataset);
  const requestedModelId = toModelIdString(modelId);
  const requestedFamily = normalizeModelFamilyValue(family);

  if (requestedDataset) {
    selectedDatasetName.value = requestedDataset;
  }

  if (requestedModelId) {
    const matchedModel = availableChatModels.value.find(
      (model) => toModelIdString(model.model_id) === requestedModelId,
    );
    if (matchedModel) {
      const matchedDataset = resolveDatasetNameFromModel(matchedModel);
      if (matchedDataset) {
        selectedDatasetName.value = matchedDataset;
      }
      selectedModelFamily.value = classifyModelFamily(matchedModel);
      selectedChatModelId.value = toModelIdString(matchedModel.model_id);
      return true;
    }
  }

  if (requestedFamily) {
    if (!selectedDatasetName.value) {
      const matchedByFamily = availableChatModels.value.find(
        (model) => classifyModelFamily(model) === requestedFamily,
      );
      const matchedDataset = resolveDatasetNameFromModel(matchedByFamily);
      if (matchedDataset) {
        selectedDatasetName.value = matchedDataset;
      }
    }
    selectedModelFamily.value = requestedFamily;
    selectedChatModelId.value = "";
    return true;
  }

  if (requestedDataset) {
    return true;
  }

  return false;
};

// clearChatLaunchQuery: Async helper function used by this page.
const clearChatLaunchQuery = async () => {
  const nextQuery = { ...route.query };
  delete nextQuery.model_id;
  delete nextQuery.modelId;
  delete nextQuery.dataset;
  delete nextQuery.dataset_name;
  delete nextQuery.datasetName;
  delete nextQuery.family;
  delete nextQuery.model_family;
  delete nextQuery.modelFamily;
  delete nextQuery.new_chat;
  delete nextQuery.newChat;
  delete nextQuery.fresh;

  if (Object.keys(nextQuery).length === Object.keys(route.query).length) {
    return;
  }

  await router
    .replace({
      path: route.path,
      query: nextQuery,
    })
    .catch(() => {
      // Ignore duplicate navigation errors.
    });
};

const clearResumeHistoryQuery = async () => {
  const nextQuery = { ...route.query };
  delete nextQuery.resume_history;
  delete nextQuery.resumeHistoryId;

  if (Object.keys(nextQuery).length === Object.keys(route.query).length) {
    return;
  }

  await router
    .replace({
      path: route.path,
      query: nextQuery,
    })
    .catch(() => {
      // Ignore duplicate navigation errors.
    });
};

// Destructured helpers/state imported from a composable or utility.
const {
  messages,
  newMessage,
  isSending,
  currentConversationId,
  activeSendAbortController,
  resetSession,
  cancelSend,
  sendMessage: sendSessionMessage,
  persistSession: persistChatSession,
  restoreSession: restoreStoredChatSession,
  clearStoredSession: clearStoredChatSession,
} = useChatSession({
  storageKey: CHAT_SESSION_STORAGE_KEY,
  ttlMs: CHAT_SESSION_TTL_MS,
  sendChatRequest: sendChatRequestApi,
  normalizeAssistantMessageText,
  extractMapDataFromText,
  extractMapDataFromPayload,
  getErrorMessage: getApiErrorMessage,
  onMessageAdded: (message) => {
    const forceScroll = message?.sender === "user";
    scrollToBottom({
      force: forceScroll,
      behavior: forceScroll ? "smooth" : "auto",
    });
  },
});

// normalizeHistoryMessages: Helper function used by this page.
const normalizeHistoryMessages = (rawMessages) => {
  const sourceMessages = Array.isArray(rawMessages) ? rawMessages : [];

  if (!Array.isArray(sourceMessages) || sourceMessages.length === 0) {
    return [];
  }

  return sourceMessages
    .map((message, index) => {
      const rawText = String(
        message?.text ?? message?.content ?? message?.message ?? "",
      ).trim();
      const sender = normalizeSender(message?.sender ?? message?.role);
      const text =
        sender === "assistant"
          ? normalizeAssistantMessageText(rawText)
          : rawText;
      if (!text) {
        return null;
      }

      return {
        id: String(message?.id ?? `${Date.now()}-hmsg-${index}`),
        sender,
        text,
        map: extractMapDataFromPayload(message, text),
      };
    })
    .filter(Boolean);
};

// getModelFamilyLabel: Helper function used by this page.
const getModelFamilyLabel = (modelFamily) => {
  return getModelTypeLabel(normalizeModelFamilyValue(modelFamily), {
    loose: true,
    fallback: "",
  });
};

// resolveModelLabelById: Helper function used by this page.
const resolveModelLabelById = (modelId) => {
  const normalizedModelId = toModelIdString(modelId);
  if (!normalizedModelId) {
    return "";
  }
  const matchedModel = availableChatModels.value.find(
    (model) => toModelIdString(model.model_id) === normalizedModelId,
  );
  if (!matchedModel) {
    return "";
  }
  return formatVersionLabel(
    resolveDisplayModelName(matchedModel) || matchedModel.model_id,
  );
};

// attachHistoryModelMeta: Helper function used by this page.
const attachHistoryModelMeta = (entry) => {
  const backendMeta =
    entry?.model && typeof entry.model === "object" ? entry.model : {};
  const modelId = toModelIdString(
    entry?.modelIdRaw ??
      entry?.model_id ??
      entry?.modelId ??
      backendMeta.model_id,
  );
  const modelFamily = normalizeModelFamilyValue(
    entry?.modelFamilyRaw ??
      entry?.model_family ??
      entry?.model_type ??
      entry?.classifier ??
      backendMeta.model_type ??
      backendMeta.model_family,
  );

  const modelLabelRaw = String(
    entry?.modelLabelRaw ??
      entry?.model_display_name ??
      backendMeta.model_display_name ??
      "",
  ).trim();
  const modelLabelRawFormatted = formatModelDisplayName(modelLabelRaw, modelFamily);
  const modelLabel = modelLabelRawFormatted || resolveModelLabelById(modelId);
  const modelFamilyLabel = getModelFamilyLabel(modelFamily);
  const modelSummary = [modelFamilyLabel, modelLabel]
    .filter(Boolean)
    .join(" - ");

  return {
    ...entry,
    modelId,
    modelFamily,
    modelLabel,
    modelSummary,
  };
};

// normalizeHistoryItems: Helper function used by this page.
const normalizeHistoryItems = (payload) => {
  const rawList = Array.isArray(payload?.history)
    ? payload.history
    : Array.isArray(payload)
      ? payload
      : [];

  return rawList.map((entry, index) => {
    const messages = normalizeHistoryMessages(entry?.messages);

    const historyRecordId = String(
      entry?.id ??
        entry?.history_id ??
        entry?.historyId ??
        entry?.record_id ??
        "",
    ).trim();
    const conversationId = String(
      entry?.conversation_id ??
        entry?.conversationId ??
        entry?.conversation?.conversation_id ??
        entry?.conversation?.id ??
        historyRecordId ??
        "",
    ).trim();
    const normalizedConversationId =
      conversationId || historyRecordId || `history-${index}`;
    const normalizedHistoryId =
      historyRecordId || conversationId || `history-${index}`;

    const previewRaw = messages[0]?.text || String(entry?.preview ?? "").trim();
    const preview = looksLikeConversationId(
      previewRaw,
      conversationId || normalizedConversationId,
    )
      ? ""
      : String(previewRaw ?? "").trim();

    const timestamp = entry?.updated_at ?? entry?.created_at ?? "";

    const incomingTitle = String(entry?.title ?? "").trim();
    const normalizedTitle =
      sanitizeHistoryTitle(
        incomingTitle,
        conversationId || normalizedConversationId,
      ) ||
      String(preview ?? "").trim() ||
      `Conversation ${index + 1}`;

    return attachHistoryModelMeta({
      id: normalizedHistoryId,
      historyRecordId,
      conversationId,
      title: normalizedTitle,
      preview,
      updatedAtRaw: timestamp,
      updatedAtLabel: formatHistoryTimestamp(timestamp),
      messages,
      model: entry?.model,
      modelIdRaw: toModelIdString(entry?.model_id ?? entry?.model?.model_id),
      modelFamilyRaw: normalizeModelFamilyValue(
        entry?.model_type ?? entry?.model?.model_type,
      ),
      modelLabelRaw: String(
        entry?.model_display_name ?? entry?.model?.model_display_name ?? "",
      ).trim(),
    });
  });
};

// extractHistoryModelMetaFromPayload: Helper function used by this page.
const extractHistoryModelMetaFromPayload = (payload, historyId = "") =>
  (() => {
    const historyRecordId = String(
      payload?.id ??
        payload?.history_id ??
        payload?.historyId ??
        payload?.record_id ??
        historyId ??
        "",
    ).trim();
    const conversationId = String(
      payload?.conversation_id ??
        payload?.conversationId ??
        payload?.conversation?.conversation_id ??
        payload?.conversation?.id ??
        historyId ??
        historyRecordId ??
        "",
    ).trim();

    return attachHistoryModelMeta({
      id: conversationId || historyRecordId,
      historyRecordId,
      conversationId,
    model: payload?.model ?? null,
    modelIdRaw: toModelIdString(payload?.model_id ?? payload?.model?.model_id),
    modelFamilyRaw: normalizeModelFamilyValue(
      payload?.model_type ?? payload?.model?.model_type,
    ),
    modelLabelRaw: String(
      payload?.model_display_name ?? payload?.model?.model_display_name ?? "",
    ).trim(),
    });
  })();

// cleanupHistoryItemsForDeletedModels: Async helper function used by this page.
const cleanupHistoryItemsForDeletedModels = async (items) => {
  if (
    !hasLoadedChatModels.value ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return items;
  }

  const availableModelIds = new Set(
    availableChatModels.value
      .map((model) => toModelIdString(model?.model_id))
      .filter(Boolean),
  );

  const staleItems = items.filter((entry) => {
    const entryModelId = toModelIdString(entry?.modelId);
    return entryModelId && !availableModelIds.has(entryModelId);
  });

  if (staleItems.length === 0) {
    return items;
  }

  const staleIds = new Set(
    staleItems.map((entry) => String(entry.id ?? "").trim()),
  );
  const staleConversationIds = new Set(
    staleItems.map((entry) => String(entry?.conversationId ?? "").trim()),
  );
  for (const staleItem of staleItems) {
    try {
      await deleteHistoryByIdRemote(staleItem.id);
    } catch {
      // Keep remaining history items even if one delete request fails.
    }
  }

  if (
    staleIds.has(String(currentConversationId.value ?? "").trim()) ||
    staleConversationIds.has(String(currentConversationId.value ?? "").trim())
  ) {
    currentConversationId.value = "";
    messages.value = [];
    newMessage.value = "";
    clearStoredChatSession();
  }

  removeCachedConversationMessages(
    Array.from(staleIds),
    Array.from(staleConversationIds),
  );

  return items.filter((item) => !staleIds.has(String(item.id ?? "").trim()));
};

// fetchHistoryList: Async helper function used by this page.
const fetchHistoryList = async () => {
  const response = await fetchChatHistoryListApi();
  return normalizeHistoryItems(response.data);
};

// fetchHistoryDetailMessages: Async helper function used by this page.
const fetchHistoryDetailMessages = async (entryOrId) => {
  const lookupIds = Array.from(
    new Set(
      (
        typeof entryOrId === "object" && entryOrId
          ? [
              entryOrId?.historyRecordId,
              entryOrId?.historyId,
              entryOrId?.id,
              entryOrId?.conversationId,
              entryOrId?.conversation_id,
            ]
          : [entryOrId]
      )
        .map((value) => String(value ?? "").trim())
        .filter(Boolean),
    ),
  );

  let lastError = null;

  for (const lookupId of lookupIds) {
    try {
      const response = await fetchChatHistoryDetailApi(lookupId, {
        params: {
          limit: 100,
        },
      });

      const normalized = normalizeHistoryItems({ history: [response.data] });
      const detailModelMeta =
        normalized.length > 0
          ? normalized[0]
          : extractHistoryModelMetaFromPayload(response.data, lookupId);

      if (normalized.length > 0 && normalized[0].messages.length > 0) {
        return {
          messages: normalized[0].messages,
          modelMeta: detailModelMeta,
        };
      }

      const fallbackMessages = normalizeHistoryMessages(response?.data?.messages);
      if (fallbackMessages.length > 0) {
        return {
          messages: fallbackMessages,
          modelMeta: detailModelMeta,
        };
      }
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError) {
    throw lastError;
  }

  return {
    messages: [],
    modelMeta: attachHistoryModelMeta(
      typeof entryOrId === "object" && entryOrId ? entryOrId : null,
    ),
  };
};

// applyHistoryModelSelection: Helper function used by this page.
const applyHistoryModelSelection = (entry) => {
  const modelId = toModelIdString(entry?.modelId);
  const modelFamily = normalizeModelFamilyValue(entry?.modelFamily);

  if (!modelId && !modelFamily) {
    return;
  }

  if (modelFamily) {
    selectedModelFamily.value = modelFamily;
  }

  if (!modelId) {
    return;
  }

  const matchedModel = availableChatModels.value.find(
    (model) => toModelIdString(model.model_id) === modelId,
  );
  if (!matchedModel) {
    return;
  }

  const matchedDataset = resolveDatasetNameFromModel(matchedModel);
  if (matchedDataset) {
    selectedDatasetName.value = matchedDataset;
  }
  selectedModelFamily.value = classifyModelFamily(matchedModel);
  selectedChatModelId.value = toModelIdString(matchedModel.model_id);
  markModelAsRecentlyUsedForTraining(selectedChatModelId.value);
};

// deleteHistoryByIdRemote: Async helper function used by this page.
const deleteHistoryByIdRemote = async (historyId) => {
  const normalizedHistoryId = String(historyId ?? "").trim();
  if (!normalizedHistoryId) {
    return false;
  }

  await deleteChatHistoryByIdApi(normalizedHistoryId);
  return true;
};

// renameHistoryByIdRemote: Async helper function used by this page.
const renameHistoryByIdRemote = async (historyId, nextTitle) => {
  const payload = {
    title: nextTitle,
    name: nextTitle,
    conversation_name: nextTitle,
  };

  const normalizedHistoryId = String(historyId ?? "").trim();
  if (!normalizedHistoryId) {
    return false;
  }

  await renameChatHistoryByIdApi(normalizedHistoryId, payload);
  return true;
};

// clearAllHistoryRemote: Async helper function used by this page.
const clearAllHistoryRemote = async () => {
  await clearChatHistoryApi();
  return true;
};

watch(
  modelVersions,
  () => {
    const found = modelVersions.value.find(
      (version) => version.value === selectedChatModelId.value,
    );
    if (!found) {
      selectedChatModelId.value = "";
    }
  },
  { immediate: true, deep: false },
);

watch(
  [selectedChatModelId, isHistoryPanelOpen],
  ([modelId, historyPanelOpen]) => {
    const hasSelectedModel = Boolean(toModelIdString(modelId));

    if (hasSelectedModel) {
      isChatConfigSelectionPinned.value = false;
      return;
    }

    if (historyPanelOpen) {
      isChatConfigPanelOpen.value = false;
      return;
    }

    isChatConfigSelectionPinned.value = true;
    isChatConfigPanelOpen.value = true;
  },
  { immediate: true },
);

watch(
  selectedDatasetName,
  () => {
    activeModelSubmenuFamily.value = "";
    const hasDataset = Boolean(selectedDatasetName.value);
    if (!hasDataset) {
      selectedModelFamily.value = "";
      selectedChatModelId.value = "";
      return;
    }

    const selectedDatasetKey = normalizeDatasetMatchKey(
      selectedDatasetName.value,
    );
    const datasetExists = datasetOptions.value.some(
      (option) => option.matchKey === selectedDatasetKey,
    );
    if (!datasetExists) {
      selectedDatasetName.value = "";
      selectedModelFamily.value = "";
      selectedChatModelId.value = "";
      return;
    }

    const familyExists = modelFamilyMenus.value.some(
      (option) => option.value === selectedModelFamily.value,
    );
    if (!familyExists) {
      selectedModelFamily.value = "";
      selectedChatModelId.value = "";
    }
  },
  { immediate: true },
);

watch([selectedDatasetName, selectedModelFamily, selectedChatModelId], () => {
  persistChatModelSelection();
});

watch(
  [messages, newMessage, currentConversationId],
  () => {
    persistChatSession();
    cacheConversationMessages(currentConversationId.value, messages.value);
  },
  { deep: true },
);

watch(
  currentConversationId,
  async (newId, oldId) => {
    if (newId && newId !== oldId) {
      try {
        const items = await fetchHistoryList();
        const sortedItems = sortHistoryItems(items);
        chatHistoryItems.value = await cleanupHistoryItemsForDeletedModels(sortedItems);
        window.dispatchEvent(new CustomEvent("chatbot-history-updated"));
      } catch (error) {
        console.error("Failed to reload chat history:", error);
      }
    }
  }
);

const toggleDatasetMenu = () => {
  isChatConfigPanelOpen.value = true;
  isDatasetMenuOpen.value = !isDatasetMenuOpen.value;
  if (isDatasetMenuOpen.value) {
    isModelMenuOpen.value = false;
    activeModelSubmenuFamily.value = "";
  }
};

const toggleModelMenu = () => {
  isChatConfigPanelOpen.value = true;
  isModelMenuOpen.value = !isModelMenuOpen.value;
  if (isModelMenuOpen.value) {
    isDatasetMenuOpen.value = false;
    // Keep version submenu hidden by default; show only on row hover/click.
    activeModelSubmenuFamily.value = "";
  }
};

// selectDataset: Helper function used by this page.
const selectDataset = (datasetName) => {
  const nextDatasetKey = normalizeDatasetMatchKey(datasetName);
  const matchedOption = datasetOptions.value.find(
    (option) => option.matchKey === nextDatasetKey,
  );
  selectedDatasetName.value = normalizeDatasetName(
    matchedOption?.value ?? datasetName,
  );
  selectedModelFamily.value = "";
  selectedChatModelId.value = "";
  activeModelSubmenuFamily.value = "";
  isDatasetMenuOpen.value = false;
};

// setActiveModelSubmenu: Helper function used by this page.
const setActiveModelSubmenu = (family) => {
  if (!family) {
    return;
  }
  activeModelSubmenuFamily.value = family;
};

// selectModelVersion: Helper function used by this page.
const selectModelVersion = (family, versionId) => {
  const normalizedVersionId = toModelIdString(versionId);
  const matchedFamily = modelFamilyMenus.value.find(
    (entry) => entry.value === family,
  );
  const canSelectVersion = matchedFamily?.versions?.some(
    (version) => version.value === normalizedVersionId,
  );
  if (!canSelectVersion) {
    return;
  }

  selectedModelFamily.value = family;
  selectedChatModelId.value = normalizedVersionId;
  isChatConfigSelectionPinned.value = false;
  markModelAsRecentlyUsedForTraining(selectedChatModelId.value);
  isModelMenuOpen.value = false;
  activeModelSubmenuFamily.value = "";
};

const closeChatConfigPanel = (options = {}) => {
  const force = Boolean(options.force);
  if (
    !force &&
    isChatConfigSelectionPinned.value &&
    !selectedChatModelId.value
  ) {
    isChatConfigPanelOpen.value = true;
    isDatasetMenuOpen.value = false;
    isModelMenuOpen.value = false;
    activeModelSubmenuFamily.value = "";
    return;
  }

  isChatConfigPanelOpen.value = false;
  isDatasetMenuOpen.value = false;
  isModelMenuOpen.value = false;
  activeModelSubmenuFamily.value = "";
};

const maybeAutoOpenChatConfig = (options = {}) => {
  const force = Boolean(options.force);
  if (selectedChatModelId.value) {
    return;
  }
  if (isHistoryPanelOpen.value) {
    return;
  }
  if (!force && hasPromptedConfigSelection.value) {
    return;
  }
  isChatConfigPanelOpen.value = true;
  isChatConfigSelectionPinned.value = true;
  hasPromptedConfigSelection.value = true;
};

const toggleChatConfigPanel = () => {
  if (isChatConfigPanelOpen.value) {
    if (isChatConfigSelectionPinned.value && !selectedChatModelId.value) {
      return;
    }
    closeChatConfigPanel();
    return;
  }

  isChatConfigPanelOpen.value = true;
};

// openHistoryPanel: Async helper function used by this page.
const openHistoryPanel = async () => {
  isHistoryPanelOpen.value = true;
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();
  closeChatConfigPanel({ force: true });
  isHistoryLoading.value = true;
  historyLoadError.value = "";

  try {
    const items = await fetchHistoryList();
    const sortedItems = sortHistoryItems(items);
    chatHistoryItems.value =
      await cleanupHistoryItemsForDeletedModels(sortedItems);
  } catch (error) {
    console.error("Failed to load chat history:", error);
    historyLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyLoadFailed"),
    );
  } finally {
    isHistoryLoading.value = false;
  }
};

const syncHistoryPanelQuery = async (isOpen) => {
  const nextQuery = { ...route.query };
  if (isOpen) {
    nextQuery.history = "1";
  } else {
    delete nextQuery.history;
    delete nextQuery.historyPanel;
  }

  const nextEntries = Object.entries(nextQuery).sort(([left], [right]) =>
    left.localeCompare(right),
  );
  const currentEntries = Object.entries(route.query).sort(([left], [right]) =>
    left.localeCompare(right),
  );

  if (JSON.stringify(nextEntries) === JSON.stringify(currentEntries)) {
    return;
  }

  await router.replace({
    path: route.path,
    query: nextQuery,
  });
};

const closeHistoryPanel = async (syncRoute = true) => {
  isHistoryPanelOpen.value = false;
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();

  if (syncRoute && isHistoryPanelRequested.value) {
    await syncHistoryPanelQuery(false);
  }
};

watch(isHistoryPanelRequested, async (shouldOpen) => {
  if (shouldOpen) {
    if (!isHistoryPanelOpen.value) {
      await openHistoryPanel();
    }
    return;
  }

  if (isHistoryPanelOpen.value) {
    await closeHistoryPanel(false);
  }
});

watch(
  [requestedResumeHistoryId, isHistoryResumeReady],
  async ([historyId, isReady]) => {
    if (!isReady || !historyId || isResumingHistoryConversation.value) {
      return;
    }

    isResumingHistoryConversation.value = true;
    try {
      await continueConversationFromHistory(historyId, { closePanel: true });
    } finally {
      isResumingHistoryConversation.value = false;
      await clearResumeHistoryQuery();
    }
  },
  { immediate: true },
);

// handleHistoryPanelScroll: Helper function used by this page.
const handleHistoryPanelScroll = () => {
  if (openHistoryActionMenuId.value) {
    openHistoryActionMenuId.value = "";
  }
  if (editingHistoryId.value) {
    cancelHistoryRename();
  }
};

// handleHistoryPanelBodyClick: Helper function used by this page.
const handleHistoryPanelBodyClick = (event) => {
  const target = event?.target;
  if (!(target instanceof Element)) {
    return;
  }

  if (openHistoryActionMenuId.value) {
    const clickedInsideActions =
      target.closest(".history-item-actions") ||
      target.closest(".history-item-menu");
    if (!clickedInsideActions) {
      openHistoryActionMenuId.value = "";
    }
  }

  if (editingHistoryId.value) {
    const clickedInsideRename =
      target.closest(".history-item-editing") ||
      target.closest(".history-item-menu");
    if (!clickedInsideRename) {
      cancelHistoryRename();
    }
  }
};

// cancelHistoryRename: Helper function used by this page.
const cancelHistoryRename = (force = false) => {
  if (isHistoryActionInProgress.value && !force) {
    return;
  }
  editingHistoryId.value = "";
  historyRenameDraft.value = "";
};

// toggleHistoryItemMenu: Helper function used by this page.
const toggleHistoryItemMenu = (historyId, event) => {
  if (isHistoryActionInProgress.value) {
    return;
  }
  const normalizedId = String(historyId ?? "").trim();
  if (!normalizedId) {
    return;
  }

  if (openHistoryActionMenuId.value === normalizedId) {
    openHistoryActionMenuId.value = "";
    return;
  }

  const trigger =
    event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;

  if (trigger) {
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 132;
    const viewportWidth =
      window.innerWidth || document.documentElement.clientWidth || 0;
    const left = Math.max(
      8,
      Math.min(rect.right - menuWidth, viewportWidth - menuWidth - 8),
    );
    historyActionMenuStyle.value = {
      top: `${rect.bottom + 6}px`,
      left: `${left}px`,
    };
  }

  openHistoryActionMenuId.value = normalizedId;
};

// renameHistoryEntry: Async helper function used by this page.
const renameHistoryEntry = async (entry) => {
  const historyId = String(entry?.id ?? "").trim();
  if (!historyId || isHistoryActionInProgress.value) {
    return;
  }

  openHistoryActionMenuId.value = "";
  editingHistoryId.value = historyId;
  historyRenameDraft.value = sanitizeHistoryTitle(entry?.title, historyId);

  await nextTick();
  const renameInput = historyPanelRef.value?.querySelector(
    ".history-rename-input",
  );
  if (renameInput instanceof HTMLInputElement) {
    renameInput.focus();
    renameInput.select();
  }
};

// saveHistoryRename: Async helper function used by this page.
const saveHistoryRename = async (entry) => {
  const historyId = String(entry?.id ?? "").trim();
  if (!historyId || isHistoryActionInProgress.value) {
    return;
  }

  const currentTitle = sanitizeHistoryTitle(entry?.title, historyId);
  const nextTitle = sanitizeHistoryTitle(historyRenameDraft.value, historyId);
  if (!nextTitle) {
    cancelHistoryRename();
    return;
  }

  if (nextTitle === currentTitle) {
    cancelHistoryRename();
    return;
  }

  isHistoryActionInProgress.value = true;
  historyLoadError.value = "";
  try {
    const nowIso = new Date().toISOString();
    const renamed = await renameHistoryByIdRemote(historyId, nextTitle);
    if (!renamed) {
      historyLoadError.value = t("chat.historyRenameFailed");
      return;
    }
    chatHistoryItems.value = sortHistoryItems(
      chatHistoryItems.value.map((item) =>
        item.id === historyId
          ? {
              ...item,
              title: nextTitle,
              updatedAtRaw: nowIso,
              updatedAtLabel: formatHistoryTimestamp(nowIso),
            }
          : item,
      ),
    );
    cancelHistoryRename(true);
    window.dispatchEvent(new CustomEvent("chatbot-history-updated"));
  } catch (error) {
    console.error("Failed to rename history entry:", error);
    historyLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyRenameFailed"),
    );
    await nextTick();
    const renameInput = historyPanelRef.value?.querySelector(
      ".history-rename-input",
    );
    if (renameInput instanceof HTMLInputElement) {
      renameInput.focus();
      renameInput.select();
    }
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

// deleteHistoryEntry: Async helper function used by this page.
const deleteHistoryEntry = async (entry) => {
  if (!entry?.id || isHistoryActionInProgress.value) {
    return;
  }
  openHistoryActionMenuId.value = "";
  if (editingHistoryId.value === String(entry.id ?? "").trim()) {
    cancelHistoryRename();
  }

  const confirmed = await confirmDialog(t("chat.deleteHistoryConfirm"), {
    title: t("chat.historyPanelTitle"),
    variant: "warning",
    confirmText: t("common.delete"),
    cancelText: t("common.cancel"),
  });
  if (!confirmed) {
    return;
  }

  isHistoryActionInProgress.value = true;
  historyLoadError.value = "";
  try {
    const deleted = await deleteHistoryByIdRemote(entry.id);
    if (!deleted) {
      historyLoadError.value = t("chat.historyDeleteFailed");
      return;
    }

    chatHistoryItems.value = chatHistoryItems.value.filter(
      (item) => item.id !== entry.id,
    );

    const activeConversationId = String(currentConversationId.value ?? "").trim();
    const entryConversationId = String(entry?.conversationId ?? "").trim();
    const entryHistoryId = String(entry?.id ?? "").trim();
    if (
      activeConversationId &&
      (activeConversationId === entryConversationId ||
        activeConversationId === entryHistoryId)
    ) {
      currentConversationId.value = "";
    }
    removeCachedConversationMessages(entryConversationId, entryHistoryId);
    window.dispatchEvent(new CustomEvent("chatbot-history-updated"));
  } catch (error) {
    console.error("Failed to delete history entry:", error);
    historyLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyDeleteFailed"),
    );
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

// clearAllHistory: Async helper function used by this page.
const clearAllHistory = async () => {
  if (isHistoryActionInProgress.value || chatHistoryItems.value.length === 0) {
    return;
  }
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();

  const confirmed = await confirmDialog(t("chat.clearHistoryConfirm"), {
    title: t("chat.historyPanelTitle"),
    variant: "warning",
    confirmText: t("chat.clearAllHistory"),
    cancelText: t("common.cancel"),
  });
  if (!confirmed) {
    return;
  }

  isHistoryActionInProgress.value = true;
  historyLoadError.value = "";
  try {
    const cleared = await clearAllHistoryRemote();
    if (!cleared) {
      historyLoadError.value = t("chat.historyClearFailed");
      return;
    }

    chatHistoryItems.value = [];
    messages.value = [];
    newMessage.value = "";
    currentConversationId.value = "";
    clearStoredChatSession();
    writeHistoryMessageCache({});
    window.dispatchEvent(new CustomEvent("chatbot-history-updated"));
    await alertDialog(t("chat.historyCleared"), {
      title: t("chat.historyPanelTitle"),
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to clear all history:", error);
    historyLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyClearFailed"),
    );
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

const continueConversationFromHistory = async (
  entryOrId,
  { closePanel = true } = {},
) => {
  if (!entryOrId) {
    return;
  }
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();

  let historyMessages = [];
  const sourceEntry =
    typeof entryOrId === "object" && entryOrId ? entryOrId : null;
  let historyModelMeta = attachHistoryModelMeta(sourceEntry);
  let detailFetchFailed = false;

  try {
    const detailResult = await fetchHistoryDetailMessages(entryOrId);
    if (
      Array.isArray(detailResult?.messages) &&
      detailResult.messages.length > 0
    ) {
      historyMessages = detailResult.messages;
    }
    if (detailResult?.modelMeta) {
      historyModelMeta = attachHistoryModelMeta({
        ...(sourceEntry || {}),
        ...detailResult.modelMeta,
      });
    }
  } catch (error) {
    detailFetchFailed = true;
    console.error("Failed to load history conversation details:", error);
    historyLoadError.value = getApiErrorMessage(
      error,
      t("chat.historyLoadFailed"),
    );
  }

  if (
    historyMessages.length === 0 &&
    Array.isArray(sourceEntry?.messages) &&
    sourceEntry.messages.length > 0
  ) {
    historyMessages = sourceEntry.messages;
  }

  if (!Array.isArray(historyMessages) || historyMessages.length === 0) {
    historyLoadError.value = detailFetchFailed
      ? t("chat.historyLoadFailed")
      : t("chat.historyNoMessages");
    return;
  }

  historyLoadError.value = "";
  applyHistoryModelSelection(historyModelMeta);
  const resolvedConversationId = String(
    historyModelMeta?.conversationId ??
      sourceEntry?.conversationId ??
      historyModelMeta?.id ??
      sourceEntry?.id ??
      "",
  ).trim();
  currentConversationId.value = resolvedConversationId;

  const cachedConversationMessages =
    getCachedConversationMessages(resolvedConversationId);
  if (cachedConversationMessages.length > historyMessages.length) {
    historyMessages = cachedConversationMessages;
  }

  messages.value = historyMessages.map((message, index) => ({
    id: buildHistoryMessageStableId(resolvedConversationId, message, index),
    sender: message.sender,
    text: message.text,
    map:
      message.sender === "assistant"
        ? extractMapDataFromPayload(message, message.text)
        : null,
  }));
  cacheConversationMessages(resolvedConversationId, messages.value);
  if (closePanel) {
    await closeHistoryPanel();
  }
  scrollToBottom({ force: true, behavior: "auto" });
};

// applyHistoryConversation: Async helper function used by this page.
const applyHistoryConversation = async (entry) => {
  await continueConversationFromHistory(entry, { closePanel: true });
};

// Handle all "click outside" logic for all floating menus in the chat page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // Disable closing config panel on click outside
  // if (
  //   isChatConfigPanelOpen.value &&
  //   !chatConfigPanelRef.value?.contains(target) &&
  //   !chatConfigButtonRef.value?.contains(target)
  // ) {
  //   closeChatConfigPanel();
  // }

  // 1. Dataset Selection Menu
  if (isDatasetMenuOpen.value && !datasetDropdownRef.value?.contains(target)) {
    isDatasetMenuOpen.value = false;
  }

  // 2. Model/Version Selection Menu
  if (isModelMenuOpen.value && !modelDropdownRef.value?.contains(target)) {
    isModelMenuOpen.value = false;
    activeModelSubmenuFamily.value = "";
  }

  // 3. History Panel
  if (isHistoryPanelOpen.value) {
    const isOutsidePanel = !historyPanelRef.value?.contains(target);

    if (isOutsidePanel) {
      void closeHistoryPanel();
    }
  }
});

// PROMPT_INPUT_MAX_LINES: Maximum visible lines for prompt textarea before scrolling.
const PROMPT_INPUT_MAX_LINES = 5;

// getDistanceFromBottom: Helper function used by this page.
const getDistanceFromBottom = () => {
  const container = chatMessagesContainerRef.value;
  if (!container) {
    return 0;
  }
  return container.scrollHeight - container.scrollTop - container.clientHeight;
};

// refreshMessageAreaBottomState: Helper function used by this page.
const refreshMessageAreaBottomState = () => {
  isMessageAreaNearBottom.value =
    getDistanceFromBottom() <= SCROLL_BOTTOM_THRESHOLD;
};

// handleMessagesScroll: Helper function used by this page.
const handleMessagesScroll = () => {
  refreshMessageAreaBottomState();
};

// autoResizePromptInput: Helper function used by this page.
const autoResizePromptInput = () => {
  const textarea =
    chatPromptComposerRef.value?.textareaRef?.value ??
    chatPromptComposerRef.value?.textareaRef;
  if (!textarea) {
    return;
  }

  const computedStyle = window.getComputedStyle(textarea);
  const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 20;
  const paddingTop = Number.parseFloat(computedStyle.paddingTop) || 0;
  const paddingBottom = Number.parseFloat(computedStyle.paddingBottom) || 0;
  const borderTop = Number.parseFloat(computedStyle.borderTopWidth) || 0;
  const borderBottom = Number.parseFloat(computedStyle.borderBottomWidth) || 0;

  const minHeight = Math.ceil(
    lineHeight + paddingTop + paddingBottom + borderTop + borderBottom,
  );
  const maxHeight = Math.ceil(
    lineHeight * PROMPT_INPUT_MAX_LINES +
      paddingTop +
      paddingBottom +
      borderTop +
      borderBottom,
  );

  textarea.style.height = "0px";
  const nextHeight = Math.max(
    minHeight,
    Math.min(textarea.scrollHeight, maxHeight),
  );
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY =
    textarea.scrollHeight > maxHeight ? "auto" : "hidden";
};

// handlePromptInput: Helper function used by this page.
const handlePromptInput = () => {
  autoResizePromptInput();
};

// handlePromptKeydown: Helper function used by this page.
const handlePromptKeydown = (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
};

// scrollToBottom: Async helper function used by this page.
const scrollToBottom = async ({ force = false, behavior = "smooth" } = {}) => {
  await nextTick();
  const container = chatMessagesContainerRef.value;
  if (!container) {
    return;
  }

  if (!force && !isMessageAreaNearBottom.value) {
    return;
  }

  container.scrollTo({
    top: container.scrollHeight,
    behavior,
  });
  isMessageAreaNearBottom.value = true;
};

// handleMapFrameLoad: Helper function used by this page.
const handleMapFrameLoad = () => {
  if (!isMessageAreaNearBottom.value) {
    return;
  }
  scrollToBottom({ behavior: "auto" });
};

// isSingleLineAssistantMessage: Helper function used by this page.
const isSingleLineAssistantMessage = (message) => {
  if (!message || message.sender !== "assistant" || message.map) {
    return false;
  }

  const text = String(message.text ?? "").trim();
  if (!text || text.includes("\n")) {
    return false;
  }

  return text.length <= 90;
};

// startNewChat: Async helper function used by this page.
const startNewChat = async () => {
  if (isSending.value) {
    return;
  }

  await closeHistoryPanel();
  resetSession();
  await nextTick();
  autoResizePromptInput();
  refreshMessageAreaBottomState();
  maybeAutoOpenChatConfig({ force: true });
};

// cancelSendMessage: Helper function used by this page.
const cancelSendMessage = () => {
  cancelSend();
};

// resolveMissingSelectionWarning: Helper function used by this page.
const resolveMissingSelectionWarning = () => {
  const hasDataset = Boolean(selectedDatasetName.value);
  const hasModelFamily = Boolean(selectedModelFamily.value);
  const hasModelVersion = Boolean(selectedChatModelId.value);

  if (hasModelVersion) {
    return null;
  }

  if (!hasDataset) {
    return {
      title: t("chat.selectionRequiredTitle"),
      message: t("chat.selectionRequiredMessage"),
    };
  }

  if (modelsForSelectedDataset.value.length === 0) {
    return {
      title: t("chat.noTrainedModelTitle"),
      message: t("chat.noTrainedModelMessage", {
        dataset: selectedDatasetName.value,
      }),
    };
  }

  if (!hasModelFamily) {
    return {
      title: t("chat.modelRequiredTitle"),
      message: t("chat.modelRequiredMessage"),
    };
  }

  return {
    title: t("chat.versionRequiredTitle"),
    message: t("chat.versionRequiredMessage"),
  };
};

// sendMessage: Async helper function used by this page.
const sendMessage = async () => {
  if (isSending.value) {
    return;
  }

  const normalizedPrompt = String(newMessage.value ?? "").trim();
  if (!normalizedPrompt) {
    return;
  }

  const missingSelectionWarning = resolveMissingSelectionWarning();
  if (missingSelectionWarning) {
    isChatConfigSelectionPinned.value = true;
    maybeAutoOpenChatConfig({ force: true });
    await alertDialog(missingSelectionWarning.message, {
      title: missingSelectionWarning.title,
      icon: "warning",
      confirmButtonText: t("common.ok"),
    });
    return;
  }

  await sendSessionMessage({
    selectedModelId: selectedChatModelId.value,
  });
  // Keep settings panel open after sending a message
  // closeChatConfigPanel({ force: true });
  nextTick(autoResizePromptInput);
};

const syncHistoryFromEvent = async () => {
  try {
    const items = await fetchHistoryList();
    const sortedItems = sortHistoryItems(items);
    chatHistoryItems.value = await cleanupHistoryItemsForDeletedModels(sortedItems);
  } catch (error) {
    console.error("Failed to sync chat history from event:", error);
  }
};

onMounted(async () => {
  window.addEventListener("chatbot-history-updated", syncHistoryFromEvent);
  const launchSelection = readChatLaunchSelection();
  const shouldForceFreshChat =
    launchSelection.forceNewChat || launchSelection.hasLaunchTarget;

  if (shouldForceFreshChat) {
    resetSession();
  } else {
    restoreStoredChatSession();
  }

  const [modelsResult, datasetsResult] = await Promise.allSettled([
    fetchChatModelsApi(),
    fetchDatasetsApi(),
  ]);

  if (modelsResult.status === "fulfilled") {
    availableChatModels.value = extractModelRecords(modelsResult.value?.data);
    hasLoadedChatModels.value = true;
  } else {
    console.error("Failed to load models:", modelsResult.reason);
    availableChatModels.value = [];
    hasLoadedChatModels.value = false;
  }

  if (datasetsResult.status === "fulfilled") {
    const rawDatasets = extractDatasetRecords(datasetsResult.value?.data);
    availableDatasetNames.value = rawDatasets
      .map((dataset) => resolveDatasetNameFromDatasetRecord(dataset))
      .filter(Boolean);
  } else {
    console.error("Failed to load datasets:", datasetsResult.reason);
    availableDatasetNames.value = [];
  }

  if (!applyChatLaunchSelection(launchSelection)) {
    restoreChatModelSelection();
  }

  if (launchSelection.hasLaunchTarget || launchSelection.forceNewChat) {
    await clearChatLaunchQuery();
  }

  isHistoryResumeReady.value = true;

  if (isHistoryPanelRequested.value) {
    await openHistoryPanel();
  }

  nextTick(() => {
    autoResizePromptInput();
    refreshMessageAreaBottomState();
    if (messages.value.length > 0) {
      scrollToBottom({ force: true, behavior: "auto" });
    }
    maybeAutoOpenChatConfig();
  });
});

onUnmounted(() => {
  window.removeEventListener("chatbot-history-updated", syncHistoryFromEvent);
  activeSendAbortController.value?.abort();
});
</script>

<style src="../styles/Chat.css"></style>
