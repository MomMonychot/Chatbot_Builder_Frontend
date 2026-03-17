<!-- File: src/views/Chat.vue | Purpose: Chat page controller and UI template. -->
<template>
  <AppShell>
    <main class="chat-stage">
      <div class="page-header chat-page-header">
        <h1>Chat</h1>
        <div class="chat-header-controls">
          <button type="button" class="new-chat-trigger" :disabled="isSending" aria-label="Start new chat"
            @click="startNewChat">
            <i class="mdi mdi-square-edit-outline" aria-hidden="true" />
            <span>New chat</span>
          </button>

          <button ref="historyTriggerRef" type="button" class="history-trigger" :class="{ open: isHistoryPanelOpen }"
            :aria-expanded="isHistoryPanelOpen" aria-controls="chat-history-panel" aria-label="Open chat history"
            @click.stop="toggleHistoryPanel">
            <i class="mdi mdi-history" aria-hidden="true" />
            <span>History</span>
          </button>

          <div ref="modelDropdownRef" class="dropdown model-dropdown">
            <button type="button" class="dropdown-trigger" :class="{ open: isModelMenuOpen }" aria-haspopup="listbox"
              :aria-expanded="isModelMenuOpen" @click="toggleModelMenu">
              <span class="trigger-text">{{ selectedModelFamilyLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true" />
            </button>

            <div v-if="isModelMenuOpen" class="dropdown-menu dark-menu" role="listbox">
              <button v-for="option in modelFamilyOptions" :key="option.value" type="button"
                class="dropdown-option model-option" @mousedown.stop.prevent="selectModelFamily(option.value)"
                @click.stop="selectModelFamily(option.value)">
                <span class="option-copy">
                  <span class="option-title">{{ option.label }}</span>
                  <span class="option-subtitle">{{ option.subtitle }}</span>
                </span>
                <i class="mdi mdi-check option-check" :class="{ visible: option.value === selectedModelFamily }"
                  aria-hidden="true" />
              </button>
            </div>
          </div>

          <section v-if="isHistoryPanelOpen" id="chat-history-panel" ref="historyPanelRef" class="history-panel"
            aria-label="Chat history">
            <header class="history-panel-header">
              <h2>Chat History</h2>
              <div class="history-header-actions">
                <button type="button" class="history-clear-btn"
                  :disabled="isHistoryLoading || isHistoryActionInProgress || chatHistoryItems.length === 0"
                  @click="clearAllHistory">
                  Clear all
                </button>
                <button type="button" class="history-close-btn" aria-label="Close chat history"
                  @click="isHistoryPanelOpen = false">
                  <i class="mdi mdi-close" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div class="history-panel-body" @scroll.passive="handleHistoryPanelScroll"
              @click="handleHistoryPanelBodyClick">
              <p v-if="isHistoryLoading" class="history-state-text">
                Loading history...
              </p>
              <p v-else-if="historyLoadError" class="history-state-text error">
                {{ historyLoadError }}
              </p>
              <p v-else-if="chatHistoryItems.length === 0" class="history-state-text">
                No chat history yet.
              </p>

              <template v-else>
                <HistoryItemCard v-for="entry in chatHistoryItems" :key="entry.id" :entry="entry"
                  :is-editing="editingHistoryId === String(entry.id)"
                  :is-menu-open="openHistoryActionMenuId === String(entry.id)" :rename-draft="historyRenameDraft"
                  :is-action-in-progress="isHistoryActionInProgress" :menu-style="historyActionMenuStyle"
                  @select="applyHistoryConversation(entry)"
                  @toggle-menu="toggleHistoryItemMenu(String(entry.id), $event)" @rename="renameHistoryEntry(entry)"
                  @delete="deleteHistoryEntry(entry)" @save-rename="saveHistoryRename(entry)"
                  @cancel-rename="cancelHistoryRename" @update:rename-draft="historyRenameDraft = $event" />
              </template>
            </div>
          </section>
        </div>
      </div>

      <div class="version-controls">
        <div ref="versionDropdownRef" class="dropdown version-dropdown">
          <button type="button" class="dropdown-trigger" :class="{ open: isVersionMenuOpen }" aria-haspopup="listbox"
            :aria-expanded="isVersionMenuOpen" @click="toggleVersionMenu">
            <span class="trigger-text">{{ selectedVersionLabel }}</span>
            <i class="mdi mdi-chevron-down" aria-hidden="true" />
          </button>

          <div v-if="isVersionMenuOpen" class="dropdown-menu dark-menu version-menu" role="listbox">
            <button v-if="!selectedModelFamily" type="button" class="dropdown-option" disabled>
              Select model first
            </button>
            <button v-else-if="modelVersions.length === 0" type="button" class="dropdown-option" disabled>
              No version available
            </button>
            <button v-for="version in modelVersions" :key="version.value" type="button" class="dropdown-option"
              @click.stop="selectVersion(version.value)">
              <span class="version-option-label">{{ version.label }}</span>
              <i class="mdi mdi-check option-check" :class="{ visible: version.value === selectedChatModelId }"
                aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div class="conversation-column" :class="{ 'empty-state': messages.length === 0 }">
        <div ref="chatMessagesContainerRef" class="messages-area" :class="{ empty: messages.length === 0 }" role="log"
          aria-live="polite" @scroll.passive="handleMessagesScroll">
          <ChatMessageList :messages="messages" :is-sending="isSending"
            :is-single-line-assistant-message="isSingleLineAssistantMessage" :parse-message-parts="parseMessageParts"
            @map-frame-load="handleMapFrameLoad" />
        </div>

        <ChatPromptComposer ref="chatPromptComposerRef" v-model="newMessage" :is-sending="isSending"
          :has-selected-model="Boolean(selectedChatModelId)" placeholder="Ask me anything" @submit="sendMessage"
          @cancel="cancelSendMessage" @input="handlePromptInput" @keydown="handlePromptKeydown" />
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
import { useRoute, useRouter } from "vue-router";
import AppShell from "../components/AppShell.vue";
import ChatMessageList from "../components/chat/ChatMessageList.vue";
import ChatPromptComposer from "../components/chat/ChatPromptComposer.vue";
import HistoryItemCard from "../components/chat/HistoryItemCard.vue";
import {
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
  MODEL_TYPE_SGD,
  MODEL_TYPE_XLMR,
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

// Template refs and UI dropdown/panel toggles.
const chatPromptComposerRef = ref(null);
// chatMessagesContainerRef: Reactive state bound to template behavior.
const chatMessagesContainerRef = ref(null);
// modelDropdownRef: Reactive state bound to template behavior.
const modelDropdownRef = ref(null);
// versionDropdownRef: Reactive state bound to template behavior.
const versionDropdownRef = ref(null);
// historyTriggerRef: Reactive state bound to template behavior.
const historyTriggerRef = ref(null);
// historyPanelRef: Reactive state bound to template behavior.
const historyPanelRef = ref(null);
// isModelMenuOpen: Reactive state bound to template behavior.
const isModelMenuOpen = ref(false);
// isVersionMenuOpen: Reactive state bound to template behavior.
const isVersionMenuOpen = ref(false);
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
// isMessageAreaNearBottom: Reactive state bound to template behavior.
const isMessageAreaNearBottom = ref(true);
// SCROLL_BOTTOM_THRESHOLD: Local value/helper used by this page.
const SCROLL_BOTTOM_THRESHOLD = 56;

// Backend-provided model options + currently selected family/version.
const availableChatModels = ref([]);
// hasLoadedChatModels: Reactive state bound to template behavior.
const hasLoadedChatModels = ref(false);
// selectedModelFamily: Reactive state bound to template behavior.
const selectedModelFamily = ref("");
// selectedChatModelId: Reactive state bound to template behavior.
const selectedChatModelId = ref("");
// CHAT_SESSION_STORAGE_KEY: Local value/helper used by this page.
const CHAT_SESSION_STORAGE_KEY = "fsa:chat:active-session";
// CHAT_SESSION_TTL_MS: Local state/helper used by this page.
const CHAT_SESSION_TTL_MS = 60 * 60 * 1000;

// Shared normalization helpers for model ids/families.
const toModelIdString = (rawValue) => String(rawValue ?? "").trim();

// normalizeModelFamilyValue: Helper function used by this page.
const normalizeModelFamilyValue = (rawValue, defaultValue = "") =>
  normalizeModelTypeLoose(rawValue, { defaultValue });

// modelFamilyOptions: Constant options/config data for this page.
const modelFamilyOptions = [
  {
    value: MODEL_TYPE_SGD,
    label: "SGDClassifier",
    subtitle: "Fast baseline for classic intent classification",
  },
  {
    value: MODEL_TYPE_XLMR,
    label: "XLM-R",
    subtitle: "Transformer model for multilingual language understanding",
  },
];

// Current dropdown labels shown in the chat header controls.
const selectedModelFamilyLabel = computed(() => {
  if (!selectedModelFamily.value) {
    return "Select model";
  }
  return getModelTypeLabel(selectedModelFamily.value, { loose: true });
});

// selectedVersionLabel: Computed value derived from reactive state.
const selectedVersionLabel = computed(() => {
  const version = modelVersions.value.find(
    (option) => option.value === selectedChatModelId.value
  );
  if (version) {
    return version.label;
  }
  return "Select version";
});

// Version list is derived from selected model family.
const formatVersionLabel = (label) =>
  `${label || ""}`
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// classifyModelFamily: Helper function used by this page.
const classifyModelFamily = (model) => {
  const haystack = `${model.model_type || ""} ${model.display_name || ""} ${model.model_id || ""}`
    .toLowerCase()
    .trim();

  return normalizeModelFamilyValue(haystack, MODEL_TYPE_SGD);
};

// modelVersions: Computed value derived from reactive state.
const modelVersions = computed(() =>
  availableChatModels.value
    .filter((model) => classifyModelFamily(model) === selectedModelFamily.value)
    .map((model) => ({
      value: toModelIdString(model.model_id),
      label: formatVersionLabel(model.display_name || model.model_id),
    }))
);

// Persisted model selection allows restoring exact model/version across navigation.
const readStoredChatModelSelection = () => {
  const parsed = readLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, null);
  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  return {
    family: normalizeModelFamilyValue(parsed.family),
    modelId: toModelIdString(parsed.modelId ?? parsed.model_id),
  };
};

// persistChatModelSelection: Helper function used by this page.
const persistChatModelSelection = () => {
  writeLocalStorageJson(CHAT_MODEL_SELECTION_STORAGE_KEY, {
    family: normalizeModelFamilyValue(selectedModelFamily.value),
    modelId: String(selectedChatModelId.value ?? ""),
  });
};

// restoreChatModelSelection: Helper function used by this page.
const restoreChatModelSelection = () => {
  const storedSelection = readStoredChatModelSelection();
  if (!storedSelection) {
    return;
  }

  if (storedSelection.family) {
    selectedModelFamily.value = storedSelection.family;
  }

  if (!storedSelection.modelId) {
    return;
  }

  const matchedModel = availableChatModels.value.find(
    (model) => toModelIdString(model.model_id) === storedSelection.modelId
  );
  if (!matchedModel) {
    return;
  }

  const matchedFamily = classifyModelFamily(matchedModel);
  if (!selectedModelFamily.value) {
    selectedModelFamily.value = matchedFamily;
  }
  if (matchedFamily !== selectedModelFamily.value) {
    return;
  }

  const versionExists = modelVersions.value.some(
    (version) => version.value === storedSelection.modelId
  );
  if (versionExists) {
    selectedChatModelId.value = storedSelection.modelId;
  }
};

// readRouteQueryValue: Helper function used by this page.
const readRouteQueryValue = (rawValue) =>
  Array.isArray(rawValue) ? rawValue[0] : rawValue;

// isRouteQueryFlagEnabled: Helper function used by this page.
const isRouteQueryFlagEnabled = (rawValue) => {
  const normalized = String(readRouteQueryValue(rawValue) ?? "")
    .trim()
    .toLowerCase();
  return (
    normalized === "1" ||
    normalized === "true" ||
    normalized === "yes" ||
    normalized === "y" ||
    normalized === "on"
  );
};

// readChatLaunchSelection: Helper function used by this page.
const readChatLaunchSelection = () => {
  const modelId = toModelIdString(
    readRouteQueryValue(route.query.model_id ?? route.query.modelId)
  );
  const family = normalizeModelFamilyValue(
    readRouteQueryValue(
      route.query.family ?? route.query.model_family ?? route.query.modelFamily
    )
  );
  const forceNewChat = isRouteQueryFlagEnabled(
    route.query.new_chat ?? route.query.newChat ?? route.query.fresh
  );
  const hasLaunchTarget = Boolean(modelId || family);

  return {
    modelId,
    family,
    forceNewChat,
    hasLaunchTarget,
  };
};

// applyChatLaunchSelection: Helper function used by this page.
const applyChatLaunchSelection = ({ modelId, family }) => {
  const requestedModelId = toModelIdString(modelId);
  const requestedFamily = normalizeModelFamilyValue(family);

  if (requestedModelId) {
    const matchedModel = availableChatModels.value.find(
      (model) => toModelIdString(model.model_id) === requestedModelId
    );
    if (matchedModel) {
      selectedModelFamily.value = classifyModelFamily(matchedModel);
      selectedChatModelId.value = toModelIdString(matchedModel.model_id);
      return true;
    }
  }

  if (requestedFamily) {
    selectedModelFamily.value = requestedFamily;
    selectedChatModelId.value = "";
    return true;
  }

  return false;
};

// clearChatLaunchQuery: Async helper function used by this page.
const clearChatLaunchQuery = async () => {
  const nextQuery = { ...route.query };
  delete nextQuery.model_id;
  delete nextQuery.modelId;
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

// Destructured helpers/state imported from a composable or utility.
const {
  messages,
  newMessage,
  isSending,
  currentConversationId,
  activeSendAbortController,
  addMessage: addSessionMessage,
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
        message?.text ?? message?.content ?? message?.message ?? ""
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
    (model) => toModelIdString(model.model_id) === normalizedModelId
  );
  if (!matchedModel) {
    return "";
  }
  return formatVersionLabel(matchedModel.display_name || matchedModel.model_id);
};

// attachHistoryModelMeta: Helper function used by this page.
const attachHistoryModelMeta = (entry) => {
  const backendMeta = entry?.model && typeof entry.model === "object" ? entry.model : {};
  const modelId = toModelIdString(
    entry?.modelIdRaw ??
    entry?.model_id ??
    entry?.modelId ??
    backendMeta.model_id
  );
  const modelFamily = normalizeModelFamilyValue(
    entry?.modelFamilyRaw ??
    entry?.model_family ??
    entry?.model_type ??
    entry?.classifier ??
    backendMeta.model_type ??
    backendMeta.model_family
  );

  const modelLabelRaw = String(
    entry?.modelLabelRaw ??
    entry?.model_display_name ??
    backendMeta.model_display_name ??
    ""
  ).trim();
  const modelLabel = modelLabelRaw || resolveModelLabelById(modelId);
  const modelFamilyLabel = getModelFamilyLabel(modelFamily);
  const modelSummary = [modelFamilyLabel, modelLabel].filter(Boolean).join(" - ");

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

    const historyId = String(
      entry?.conversation_id ?? entry?.id ?? `history-${index}`
    );

    const previewRaw = messages[0]?.text
      || String(entry?.preview ?? "").trim();
    const preview = looksLikeConversationId(previewRaw, historyId)
      ? ""
      : String(previewRaw ?? "").trim();

    const timestamp =
      entry?.updated_at
      ?? entry?.created_at
      ?? "";

    const incomingTitle = String(entry?.title ?? "").trim();
    const normalizedTitle =
      sanitizeHistoryTitle(incomingTitle, historyId) ||
      String(preview ?? "").trim() ||
      `Conversation ${index + 1}`;

    return attachHistoryModelMeta({
      id: historyId,
      title: normalizedTitle,
      preview,
      updatedAtRaw: timestamp,
      updatedAtLabel: formatHistoryTimestamp(timestamp),
      messages,
      model: entry?.model,
      modelIdRaw: toModelIdString(
        entry?.model_id ?? entry?.model?.model_id
      ),
      modelFamilyRaw: normalizeModelFamilyValue(
        entry?.model_type ??
        entry?.model?.model_type
      ),
      modelLabelRaw: String(
        entry?.model_display_name ??
        entry?.model?.model_display_name ??
        ""
      ).trim(),
    });
  });
};

// extractHistoryModelMetaFromPayload: Helper function used by this page.
const extractHistoryModelMetaFromPayload = (payload, historyId = "") =>
  attachHistoryModelMeta({
    id: String(
      historyId ||
      payload?.conversation_id ||
      payload?.id ||
      ""
    ).trim(),
    model: payload?.model ?? null,
    modelIdRaw: toModelIdString(
      payload?.model_id ??
      payload?.model?.model_id
    ),
    modelFamilyRaw: normalizeModelFamilyValue(
      payload?.model_type ??
      payload?.model?.model_type
    ),
    modelLabelRaw: String(
      payload?.model_display_name ??
      payload?.model?.model_display_name ??
      ""
    ).trim(),
  });

// cleanupHistoryItemsForDeletedModels: Async helper function used by this page.
const cleanupHistoryItemsForDeletedModels = async (items) => {
  if (!hasLoadedChatModels.value || !Array.isArray(items) || items.length === 0) {
    return items;
  }

  const availableModelIds = new Set(
    availableChatModels.value
      .map((model) => toModelIdString(model?.model_id))
      .filter(Boolean)
  );

  const staleItems = items.filter((entry) => {
    const entryModelId = toModelIdString(entry?.modelId);
    return entryModelId && !availableModelIds.has(entryModelId);
  });

  if (staleItems.length === 0) {
    return items;
  }

  const staleIds = new Set(staleItems.map((entry) => String(entry.id ?? "").trim()));
  for (const staleItem of staleItems) {
    try {
      await deleteHistoryByIdRemote(staleItem.id);
    } catch {
      // Keep remaining history items even if one delete request fails.
    }
  }

  if (staleIds.has(String(currentConversationId.value ?? "").trim())) {
    currentConversationId.value = "";
    messages.value = [];
    newMessage.value = "";
    clearStoredChatSession();
  }

  return items.filter((item) => !staleIds.has(String(item.id ?? "").trim()));
};

// fetchHistoryList: Async helper function used by this page.
const fetchHistoryList = async () => {
  const response = await fetchChatHistoryListApi();
  return normalizeHistoryItems(response.data);
};

// fetchHistoryDetailMessages: Async helper function used by this page.
const fetchHistoryDetailMessages = async (historyId) => {
  const response = await fetchChatHistoryDetailApi(historyId, {
    params: {
      limit: 100,
    },
  });

  const normalized = normalizeHistoryItems({ history: [response.data] });
  const detailModelMeta =
    normalized.length > 0
      ? normalized[0]
      : extractHistoryModelMetaFromPayload(response.data, historyId);

  if (normalized.length > 0 && normalized[0].messages.length > 0) {
    return {
      messages: normalized[0].messages,
      modelMeta: detailModelMeta,
    };
  }

  return {
    messages: normalizeHistoryMessages(response?.data?.messages),
    modelMeta: detailModelMeta,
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
    (model) => toModelIdString(model.model_id) === modelId
  );
  if (!matchedModel) {
    return;
  }

  selectedModelFamily.value = classifyModelFamily(matchedModel);
  selectedChatModelId.value = toModelIdString(matchedModel.model_id);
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
      (version) => version.value === selectedChatModelId.value
    );
    if (!found) {
      selectedChatModelId.value = "";
    }
  },
  { immediate: true, deep: false }
);

watch([selectedModelFamily, selectedChatModelId], () => {
  persistChatModelSelection();
});

watch(
  [messages, newMessage, currentConversationId],
  () => {
    persistChatSession();
  },
  { deep: true }
);

// toggleModelMenu: Helper function used by this page.
const toggleModelMenu = () => {
  isModelMenuOpen.value = !isModelMenuOpen.value;
  if (isModelMenuOpen.value) {
    isVersionMenuOpen.value = false;
  }
};

// toggleVersionMenu: Helper function used by this page.
const toggleVersionMenu = () => {
  isVersionMenuOpen.value = !isVersionMenuOpen.value;
  if (isVersionMenuOpen.value) {
    isModelMenuOpen.value = false;
  }
};

// selectModelFamily: Helper function used by this page.
const selectModelFamily = (family) => {
  selectedModelFamily.value = family;
  selectedChatModelId.value = "";
  isModelMenuOpen.value = false;
};

// selectVersion: Helper function used by this page.
const selectVersion = (versionId) => {
  selectedChatModelId.value = versionId;
  isVersionMenuOpen.value = false;
};

// openHistoryPanel: Async helper function used by this page.
const openHistoryPanel = async () => {
  isHistoryPanelOpen.value = true;
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();
  isModelMenuOpen.value = false;
  isVersionMenuOpen.value = false;
  isHistoryLoading.value = true;
  historyLoadError.value = "";

  try {
    const items = await fetchHistoryList();
    const sortedItems = sortHistoryItems(items);
    chatHistoryItems.value = await cleanupHistoryItemsForDeletedModels(sortedItems);
  } catch (error) {
    console.error("Failed to load chat history:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not load history from backend.");
  } finally {
    isHistoryLoading.value = false;
  }
};

// toggleHistoryPanel: Async helper function used by this page.
const toggleHistoryPanel = async () => {
  if (isHistoryPanelOpen.value) {
    isHistoryPanelOpen.value = false;
    openHistoryActionMenuId.value = "";
    cancelHistoryRename();
    return;
  }
  await openHistoryPanel();
};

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
      target.closest(".history-item-actions") || target.closest(".history-item-menu");
    if (!clickedInsideActions) {
      openHistoryActionMenuId.value = "";
    }
  }

  if (editingHistoryId.value) {
    const clickedInsideRename =
      target.closest(".history-item-editing") || target.closest(".history-item-menu");
    if (!clickedInsideRename) {
      cancelHistoryRename();
    }
  }
};

// cancelHistoryRename: Helper function used by this page.
const cancelHistoryRename = () => {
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

  const trigger = event?.currentTarget instanceof HTMLElement
    ? event.currentTarget
    : null;

  if (trigger) {
    const rect = trigger.getBoundingClientRect();
    const menuWidth = 132;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    const left = Math.max(8, Math.min(rect.right - menuWidth, viewportWidth - menuWidth - 8));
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
  const renameInput = historyPanelRef.value?.querySelector(".history-rename-input");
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
      historyLoadError.value = "Could not rename the selected history.";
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
          : item
      )
    );
    cancelHistoryRename();
  } catch (error) {
    console.error("Failed to rename history entry:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not rename the selected history.");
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

  const confirmed = await confirmDialog("Delete this conversation history?", {
    title: "Chat History",
    variant: "warning",
    confirmText: "Delete",
    cancelText: "Cancel",
  });
  if (!confirmed) {
    return;
  }

  isHistoryActionInProgress.value = true;
  historyLoadError.value = "";
  try {
    const deleted = await deleteHistoryByIdRemote(entry.id);
    if (!deleted) {
      historyLoadError.value = "Could not delete the selected history.";
      return;
    }

    chatHistoryItems.value = chatHistoryItems.value.filter(
      (item) => item.id !== entry.id
    );
    if (currentConversationId.value === entry.id) {
      currentConversationId.value = "";
    }
  } catch (error) {
    console.error("Failed to delete history entry:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not delete the selected history.");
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

  const confirmed = await confirmDialog("Clear all chat history?", {
    title: "Chat History",
    variant: "warning",
    confirmText: "Clear all",
    cancelText: "Cancel",
  });
  if (!confirmed) {
    return;
  }

  isHistoryActionInProgress.value = true;
  historyLoadError.value = "";
  try {
    const cleared = await clearAllHistoryRemote();
    if (!cleared) {
      historyLoadError.value = "Could not clear chat history.";
      return;
    }

    chatHistoryItems.value = [];
    messages.value = [];
    newMessage.value = "";
    currentConversationId.value = "";
    clearStoredChatSession();
    await alertDialog("All chat history has been cleared.", {
      title: "Chat History",
      variant: "success",
    });
  } catch (error) {
    console.error("Failed to clear all history:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not clear chat history.");
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

// applyHistoryConversation: Async helper function used by this page.
const applyHistoryConversation = async (entry) => {
  if (!entry) {
    return;
  }
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();

  let historyMessages = [];
  let historyModelMeta = attachHistoryModelMeta(entry);
  let detailFetchFailed = false;

  try {
    const detailResult = await fetchHistoryDetailMessages(entry.id);
    if (Array.isArray(detailResult?.messages) && detailResult.messages.length > 0) {
      historyMessages = detailResult.messages;
    }
    if (detailResult?.modelMeta) {
      historyModelMeta = attachHistoryModelMeta({
        ...entry,
        ...detailResult.modelMeta,
      });
    }
  } catch (error) {
    detailFetchFailed = true;
    console.error("Failed to load history conversation details:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not load selected conversation.");
  }

  if (
    historyMessages.length === 0 &&
    Array.isArray(entry?.messages) &&
    entry.messages.length > 0
  ) {
    historyMessages = entry.messages;
  }

  if (!Array.isArray(historyMessages) || historyMessages.length === 0) {
    historyLoadError.value = detailFetchFailed
      ? "Could not load selected conversation."
      : "Selected history has no messages yet.";
    return;
  }

  historyLoadError.value = "";
  applyHistoryModelSelection(historyModelMeta);
  const resolvedConversationId = String(
    historyModelMeta?.id ?? entry?.id ?? ""
  ).trim();
  currentConversationId.value = resolvedConversationId;

  messages.value = historyMessages.map((message, index) => ({
    id: buildHistoryMessageStableId(resolvedConversationId, message, index),
    sender: message.sender,
    text: message.text,
    map:
      message.sender === "assistant"
        ? message.map ?? extractMapDataFromPayload(message, message.text)
        : null,
  }));
  isHistoryPanelOpen.value = false;
  openHistoryActionMenuId.value = "";
  scrollToBottom({ force: true, behavior: "auto" });
};

// Handle all "click outside" logic for all floating menus in the chat page
useClickOutside([], (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // 1. Model Selection Menu
  if (isModelMenuOpen.value && !modelDropdownRef.value?.contains(target)) {
    isModelMenuOpen.value = false;
  }

  // 2. Model Version Menu
  if (isVersionMenuOpen.value && !versionDropdownRef.value?.contains(target)) {
    isVersionMenuOpen.value = false;
  }

  // 3. History Panel
  if (isHistoryPanelOpen.value) {
    const isOutsidePanel = !historyPanelRef.value?.contains(target);
    const isOutsideTrigger = !historyTriggerRef.value?.contains(target);

    if (isOutsidePanel && isOutsideTrigger) {
      isHistoryPanelOpen.value = false;
      openHistoryActionMenuId.value = "";
      cancelHistoryRename();
    }
  }
});

// PROMPT_INPUT_MAX_HEIGHT: Local value/helper used by this page.
const PROMPT_INPUT_MAX_HEIGHT = 132;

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
  isMessageAreaNearBottom.value = getDistanceFromBottom() <= SCROLL_BOTTOM_THRESHOLD;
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

  textarea.style.height = "0px";
  const nextHeight = Math.max(24, Math.min(textarea.scrollHeight, PROMPT_INPUT_MAX_HEIGHT));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY =
    textarea.scrollHeight > PROMPT_INPUT_MAX_HEIGHT ? "auto" : "hidden";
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

// addMessage: Helper function used by this page.
const addMessage = (sender, text, options = {}) => {
  return addSessionMessage(sender, text, options);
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

  isHistoryPanelOpen.value = false;
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();
  resetSession();
  await nextTick();
  autoResizePromptInput();
  refreshMessageAreaBottomState();
};

// cancelSendMessage: Helper function used by this page.
const cancelSendMessage = () => {
  cancelSend();
};

// sendMessage: Async helper function used by this page.
const sendMessage = async () => {
  if (!selectedChatModelId.value) {
    return;
  }

  await sendSessionMessage({
    selectedModelId: selectedChatModelId.value,
  });
  nextTick(autoResizePromptInput);
};

onMounted(async () => {
  const launchSelection = readChatLaunchSelection();
  const shouldForceFreshChat =
    launchSelection.forceNewChat || launchSelection.hasLaunchTarget;

  if (shouldForceFreshChat) {
    resetSession();
  } else {
    restoreStoredChatSession();
  }

  try {
    const response = await fetchChatModelsApi();
    availableChatModels.value = response.data || [];
    hasLoadedChatModels.value = true;
  } catch (error) {
    console.error("Failed to load models:", error);
    hasLoadedChatModels.value = false;
  }

  if (!applyChatLaunchSelection(launchSelection)) {
    restoreChatModelSelection();
  }

  if (launchSelection.hasLaunchTarget || launchSelection.forceNewChat) {
    await clearChatLaunchQuery();
  }

  nextTick(() => {
    autoResizePromptInput();
    refreshMessageAreaBottomState();
    if (messages.value.length > 0) {
      scrollToBottom({ force: true, behavior: "auto" });
    }
  });
});

onUnmounted(() => {
  activeSendAbortController.value?.abort();
});
</script>

<style src="../styles/Chat.css"></style>
