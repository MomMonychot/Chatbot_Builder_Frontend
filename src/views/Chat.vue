<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">
          <span class="header-title-full">Fintech Center of the Secretariat General of FSA</span>
          <span class="header-title-short">FinTech of FSA</span>
        </p>
        <button type="button" class="mobile-login-icon-btn" aria-label="Log in">
          <i class="mdi mdi-account-circle-outline" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="fsa-layout">
      <AppSidebar />

      <main class="chat-stage">
        <div class="page-header chat-page-header">
          <h1>Chat</h1>
          <div class="chat-header-controls">
            <button
              type="button"
              class="new-chat-trigger"
              :disabled="isSending"
              aria-label="Start new chat"
              @click="startNewChat"
            >
              <i class="mdi mdi-square-edit-outline" aria-hidden="true" />
              <span>New chat</span>
            </button>

            <button
              ref="historyTriggerRef"
              type="button"
              class="history-trigger"
              :class="{ open: isHistoryPanelOpen }"
              :aria-expanded="isHistoryPanelOpen"
              aria-controls="chat-history-panel"
              aria-label="Open chat history"
              @click.stop="toggleHistoryPanel"
            >
              <i class="mdi mdi-history" aria-hidden="true" />
              <span>History</span>
            </button>

            <div ref="modelDropdownRef" class="dropdown model-dropdown">
              <button
                type="button"
                class="dropdown-trigger"
                :class="{ open: isModelMenuOpen }"
                aria-haspopup="listbox"
                :aria-expanded="isModelMenuOpen"
                @click="toggleModelMenu"
              >
                <span class="trigger-text">{{ selectedModelFamilyLabel }}</span>
                <i class="mdi mdi-chevron-down" aria-hidden="true" />
              </button>

              <div v-if="isModelMenuOpen" class="dropdown-menu dark-menu" role="listbox">
                <button
                  v-for="option in modelFamilyOptions"
                  :key="option.value"
                  type="button"
                  class="dropdown-option model-option"
                  @mousedown.stop.prevent="selectModelFamily(option.value)"
                  @click.stop="selectModelFamily(option.value)"
                >
                  <span class="option-copy">
                    <span class="option-title">{{ option.label }}</span>
                    <span class="option-subtitle">{{ option.subtitle }}</span>
                  </span>
                  <i
                    class="mdi mdi-check option-check"
                    :class="{ visible: option.value === selectedModelFamily }"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            <section
              v-if="isHistoryPanelOpen"
              id="chat-history-panel"
              ref="historyPanelRef"
              class="history-panel"
              aria-label="Chat history"
            >
              <header class="history-panel-header">
                <h2>Chat History</h2>
                <div class="history-header-actions">
                  <button
                    type="button"
                    class="history-clear-btn"
                    :disabled="isHistoryLoading || isHistoryActionInProgress || chatHistoryItems.length === 0"
                    @click="clearAllHistory"
                  >
                    Clear all
                  </button>
                  <button
                    type="button"
                    class="history-close-btn"
                    aria-label="Close chat history"
                    @click="isHistoryPanelOpen = false"
                  >
                    <i class="mdi mdi-close" aria-hidden="true" />
                  </button>
                </div>
              </header>

              <div class="history-panel-body" @scroll.passive="handleHistoryPanelScroll">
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
                  <article
                    v-for="entry in chatHistoryItems"
                    :key="entry.id"
                    class="history-item-card"
                  >
                    <div class="history-item-row">
                      <button
                        v-if="editingHistoryId !== String(entry.id)"
                        type="button"
                        class="history-item"
                        :disabled="isHistoryActionInProgress"
                        @click="applyHistoryConversation(entry)"
                      >
                        <span class="history-item-title">{{ entry.title }}</span>
                        <span class="history-item-time">{{ entry.updatedAtLabel }}</span>
                      </button>

                      <div v-else class="history-item history-item-editing">
                        <div class="history-rename-row">
                          <input
                            v-model="historyRenameDraft"
                            type="text"
                            class="history-rename-input"
                            maxlength="120"
                            aria-label="Rename conversation"
                            @keydown.enter.prevent="saveHistoryRename(entry)"
                            @keydown.esc.prevent="cancelHistoryRename"
                            @blur="cancelHistoryRename"
                          />
                        </div>
                        <span class="history-item-time">{{ entry.updatedAtLabel }}</span>
                      </div>
                      <div class="history-item-actions">
                        <button
                          type="button"
                          class="history-item-more"
                          :disabled="isHistoryActionInProgress || editingHistoryId === String(entry.id)"
                          aria-label="History item actions"
                          @click.stop="toggleHistoryItemMenu(String(entry.id), $event)"
                        >
                          <i class="mdi mdi-dots-horizontal" aria-hidden="true" />
                        </button>

                        <div
                          v-if="openHistoryActionMenuId === String(entry.id)"
                          class="history-item-menu"
                          :style="historyActionMenuStyle"
                          role="menu"
                        >
                          <button
                            type="button"
                            class="history-item-menu-btn"
                            :disabled="isHistoryActionInProgress"
                            role="menuitem"
                            @click.stop="renameHistoryEntry(entry)"
                          >
                            <i class="mdi mdi-pencil-outline" aria-hidden="true" />
                            Rename
                          </button>
                          <button
                            type="button"
                            class="history-item-menu-btn danger"
                            :disabled="isHistoryActionInProgress"
                            role="menuitem"
                            @click.stop="deleteHistoryEntry(entry)"
                          >
                            <i class="mdi mdi-delete-outline" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </template>
              </div>
            </section>
          </div>
        </div>

        <div class="version-controls">
          <div ref="versionDropdownRef" class="dropdown version-dropdown">
            <button
              type="button"
              class="dropdown-trigger"
              :class="{ open: isVersionMenuOpen }"
              aria-haspopup="listbox"
              :aria-expanded="isVersionMenuOpen"
              @click="toggleVersionMenu"
            >
              <span class="trigger-text">{{ selectedVersionLabel }}</span>
              <i class="mdi mdi-chevron-down" aria-hidden="true" />
            </button>

            <div v-if="isVersionMenuOpen" class="dropdown-menu dark-menu version-menu" role="listbox">
              <button
                v-if="!selectedModelFamily"
                type="button"
                class="dropdown-option"
                disabled
              >
                Select model first
              </button>
              <button
                v-else-if="modelVersions.length === 0"
                type="button"
                class="dropdown-option"
                disabled
              >
                No version available
              </button>
              <button
                v-for="version in modelVersions"
                :key="version.value"
                type="button"
                class="dropdown-option"
                @click.stop="selectVersion(version.value)"
              >
                <span class="version-option-label">{{ version.label }}</span>
                <i
                  class="mdi mdi-check option-check"
                  :class="{ visible: version.value === selectedChatModelId }"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        <div class="conversation-column" :class="{ 'empty-state': messages.length === 0 }">
          <div
            ref="chatMessagesContainerRef"
            class="messages-area"
            :class="{ empty: messages.length === 0 }"
            role="log"
            aria-live="polite"
            @scroll.passive="handleMessagesScroll"
          >
            <h2 v-if="messages.length === 0" class="welcome-text">
              Welcome to FSA Chatbot, How can I help you?
            </h2>

            <template v-for="message in messages" :key="message.id">
              <div v-if="message.sender === 'user'" class="row user">
                <div class="bubble user-bubble">{{ message.text }}</div>
              </div>

              <div v-else class="row assistant">
                <div
                  class="assistant-inline"
                  :class="{ 'single-line': isSingleLineAssistantMessage(message) }"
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
                        @load="handleMapFrameLoad"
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
          </div>

          <form class="prompt-card" @submit.prevent="sendMessage">
            <label for="chat-input-field" class="sr-only">Ask me anything</label>
            <div class="prompt-row">
              <textarea
                ref="chatInputRef"
                id="chat-input-field"
                v-model="newMessage"
                class="prompt-input"
                rows="1"
                placeholder="Ask me anything"
                aria-label="Ask me anything"
                @input="handlePromptInput"
                @keydown="handlePromptKeydown"
              />
              <button
                v-if="isSending"
                type="button"
                class="send-btn cancel-btn"
                aria-label="Cancel request"
                @click="cancelSendMessage"
              >
                <span class="cancel-stop-icon" aria-hidden="true" />
              </button>
              <button
                v-else
                type="submit"
                class="send-btn"
                :disabled="!newMessage.trim() || !selectedChatModelId"
                aria-label="Send message"
              >
                <i class="mdi mdi-arrow-right" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  </section>
</template>

<script setup>
import axios from "axios";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppSidebar from "../components/AppSidebar.vue";
import { API_BASE_URL } from "../config/api";
import { useAppDialog } from "../composables/useAppDialog";

const { alertDialog, confirmDialog } = useAppDialog();
const route = useRoute();
const router = useRouter();

const messages = ref([]);
const newMessage = ref("");
const isSending = ref(false);
const activeSendAbortController = ref(null);
const chatInputRef = ref(null);
const chatMessagesContainerRef = ref(null);
const modelDropdownRef = ref(null);
const versionDropdownRef = ref(null);
const historyTriggerRef = ref(null);
const historyPanelRef = ref(null);
const isModelMenuOpen = ref(false);
const isVersionMenuOpen = ref(false);
const isHistoryPanelOpen = ref(false);
const isHistoryLoading = ref(false);
const isHistoryActionInProgress = ref(false);
const historyLoadError = ref("");
const chatHistoryItems = ref([]);
const currentConversationId = ref("");
const openHistoryActionMenuId = ref("");
const editingHistoryId = ref("");
const historyRenameDraft = ref("");
const historyActionMenuStyle = ref({
  top: "0px",
  left: "0px",
});
const isMessageAreaNearBottom = ref(true);
const SCROLL_BOTTOM_THRESHOLD = 56;

const availableChatModels = ref([]);
const hasLoadedChatModels = ref(false);
const selectedModelFamily = ref("");
const selectedChatModelId = ref("");
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
const CHAT_SESSION_STORAGE_KEY = "fsa:chat:active-session";
const CHAT_SESSION_TTL_MS = 60 * 60 * 1000;
const MODEL_TYPE_SGD = "sgdclassifier";
const MODEL_TYPE_XLMR = "xlmr";

const toModelIdString = (rawValue) => String(rawValue ?? "").trim();

const normalizeModelFamilyValue = (rawValue) => {
  const normalized = String(rawValue ?? "").trim().toLowerCase();
  if (
    normalized === MODEL_TYPE_SGD ||
    normalized === "sklearn" ||
    normalized.includes("sgd")
  ) {
    return MODEL_TYPE_SGD;
  }
  if (
    normalized === MODEL_TYPE_XLMR ||
    normalized === "deep_learning" ||
    normalized.includes("xlm") ||
    normalized.includes("roberta") ||
    normalized.includes("deep")
  ) {
    return MODEL_TYPE_XLMR;
  }
  return "";
};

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

const selectedModelFamilyLabel = computed(() => {
  if (!selectedModelFamily.value) {
    return "Select model";
  }
  return selectedModelFamily.value === MODEL_TYPE_XLMR ? "XLM-R" : "SGDClassifier";
});

const selectedVersionLabel = computed(() => {
  const version = modelVersions.value.find(
    (option) => option.value === selectedChatModelId.value
  );
  if (version) {
    return version.label;
  }
  return "Select version";
});

const formatVersionLabel = (label) =>
  `${label || ""}`
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const classifyModelFamily = (model) => {
  const haystack = `${model.model_type || ""} ${model.display_name || ""} ${model.model_id || ""}`
    .toLowerCase()
    .trim();

  return normalizeModelFamilyValue(haystack) || MODEL_TYPE_SGD;
};

const modelVersions = computed(() =>
  availableChatModels.value
    .filter((model) => classifyModelFamily(model) === selectedModelFamily.value)
    .map((model) => ({
      value: toModelIdString(model.model_id),
      label: formatVersionLabel(model.display_name || model.model_id),
    }))
);

const readStoredChatModelSelection = () => {
  try {
    const raw = localStorage.getItem(CHAT_MODEL_SELECTION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return null;
    }

    return {
      family: normalizeModelFamilyValue(parsed.family),
      modelId: toModelIdString(parsed.modelId ?? parsed.model_id),
    };
  } catch {
    return null;
  }
};

const persistChatModelSelection = () => {
  try {
    localStorage.setItem(
      CHAT_MODEL_SELECTION_STORAGE_KEY,
      JSON.stringify({
        family: normalizeModelFamilyValue(selectedModelFamily.value),
        modelId: String(selectedChatModelId.value ?? ""),
      })
    );
  } catch {
    // Keep chat usable even if localStorage is blocked.
  }
};

const clearStoredChatSession = () => {
  try {
    localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
  } catch {
    // Keep chat usable even if localStorage is blocked.
  }
};

const persistChatSession = () => {
  try {
    const hasSessionData =
      messages.value.length > 0 ||
      String(newMessage.value || "").trim().length > 0 ||
      String(currentConversationId.value || "").trim().length > 0;

    if (!hasSessionData) {
      clearStoredChatSession();
      return;
    }

    const payload = {
      savedAt: new Date().toISOString(),
      conversationId: String(currentConversationId.value || "").trim(),
      draft: String(newMessage.value || ""),
      messages: messages.value
        .map((message) => {
          const sender = normalizeSender(message?.sender);
          const text = String(message?.text ?? "").trim();
          if (!text) {
            return null;
          }
          return {
            id: String(message?.id ?? `${Date.now()}-${Math.random()}`),
            sender,
            text,
            map:
              sender === "assistant" && message?.map && typeof message.map === "object"
                ? {
                    lat:
                      typeof message.map.lat === "number" ? message.map.lat : null,
                    lng:
                      typeof message.map.lng === "number" ? message.map.lng : null,
                    label: String(message.map.label || ""),
                    embedUrl: String(message.map.embedUrl || ""),
                    openUrl: String(message.map.openUrl || ""),
                  }
                : null,
          };
        })
        .filter(Boolean),
    };

    localStorage.setItem(CHAT_SESSION_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Keep chat usable even if localStorage is blocked.
  }
};

const readStoredChatSession = () => {
  try {
    const raw = localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      clearStoredChatSession();
      return null;
    }

    const savedAtMs = new Date(parsed.savedAt || "").getTime();
    if (!Number.isFinite(savedAtMs) || Date.now() - savedAtMs > CHAT_SESSION_TTL_MS) {
      clearStoredChatSession();
      return null;
    }

    const restoredMessages = Array.isArray(parsed.messages)
      ? parsed.messages
          .map((message, index) => {
            const sender = normalizeSender(message?.sender);
            const rawText = String(message?.text ?? "").trim();
            const text =
              sender === "assistant"
                ? normalizeAssistantMessageText(rawText)
                : rawText;
            if (!text) {
              return null;
            }

            const normalizedMessage = {
              id: String(message?.id ?? `${Date.now()}-cached-${index}`),
              sender,
              text,
            };

            if (sender !== "assistant") {
              return { ...normalizedMessage, map: null };
            }

            return {
              ...normalizedMessage,
              map:
                extractMapDataFromPayload(message, text) ?? extractMapDataFromText(text),
            };
          })
          .filter(Boolean)
      : [];

    return {
      conversationId: String(parsed.conversationId || "").trim(),
      draft: String(parsed.draft || ""),
      messages: restoredMessages,
    };
  } catch {
    clearStoredChatSession();
    return null;
  }
};

const restoreStoredChatSession = () => {
  const storedSession = readStoredChatSession();
  if (!storedSession) {
    return;
  }

  currentConversationId.value = storedSession.conversationId;
  newMessage.value = storedSession.draft;
  messages.value = storedSession.messages;
};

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

const readRouteQueryValue = (rawValue) =>
  Array.isArray(rawValue) ? rawValue[0] : rawValue;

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

const apiBaseUrl = API_BASE_URL;

const apiRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

const historyListEndpoints = [
  "/chatbot/history/",
  "/chatbot/chat-history/",
  "/chatbot/conversations/",
];

const historyDetailEndpoints = [
  (historyId) => `/chatbot/history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/chat-history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/`,
];

const historyDeleteEndpoints = [
  (historyId) => `/chatbot/history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/chat-history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/history`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/`,
];

const historyClearAllEndpoints = [
  "/chatbot/history/",
  "/chatbot/chat-history/",
  "/chatbot/conversations/",
];

const historyRenameEndpoints = [
  (historyId) => `/chatbot/history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/chat-history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/`,
];

const normalizeSender = (rawSender) => {
  const sender = String(rawSender || "").toLowerCase().trim();
  if (
    sender === "assistant" ||
    sender === "bot" ||
    sender === "model" ||
    sender === "system" ||
    sender === "ai"
  ) {
    return "assistant";
  }
  if (sender === "user" || sender === "human") {
    return "user";
  }
  return "user";
};

const URL_MATCH_REGEX =
  /(?:https?:\/\/|www\.)[^\s<>"'`]+|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"'`]*)?/gi;

const trimTrailingUrlPunctuation = (rawUrl) => {
  let candidate = rawUrl;
  let trailing = "";

  while (candidate && /[.,!?;:)\]]$/.test(candidate)) {
    trailing = candidate.slice(-1) + trailing;
    candidate = candidate.slice(0, -1);
  }

  return { candidate, trailing };
};

const toSafeHttpUrl = (rawUrl) => {
  let normalized = String(rawUrl || "").trim();
  if (!normalized) {
    return "";
  }

  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
};

const normalizeAssistantMessageText = (rawText) => {
  const source = String(rawText ?? "").trim();
  if (!source) {
    return "";
  }

  const RAW_HTML_TAG_REGEX = /<\s*\/?\s*[a-z][^>]*>/i;
  const ENCODED_HTML_TAG_REGEX = /&lt;\s*\/?\s*[a-z][\s\S]*?&gt;/i;

  const hasRawHtml = RAW_HTML_TAG_REGEX.test(source);
  const hasEncodedHtml = ENCODED_HTML_TAG_REGEX.test(source);

  // Fast path for plain text responses.
  if (!hasRawHtml && !hasEncodedHtml && !/&(?:[a-zA-Z]+|#\d+);/.test(source)) {
    return source.replace(/\r\n/g, "\n");
  }

  try {
    const decodeDoc = new DOMParser().parseFromString(source, "text/html");
    const decodedText = String(decodeDoc.documentElement.textContent || "").trim();
    const htmlSource =
      !hasRawHtml && hasEncodedHtml && RAW_HTML_TAG_REGEX.test(decodedText)
        ? decodedText
        : source;

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlSource, "text/html");

    const anchors = Array.from(doc.querySelectorAll("a[href]"));
    anchors.forEach((anchor) => {
      const href = toSafeHttpUrl(anchor.getAttribute("href") || "");
      const label = String(anchor.textContent || "").trim();
      const replacement = href
        ? label && label !== href
          ? `${label} ${href}`
          : href
        : label;
      anchor.replaceWith(doc.createTextNode(replacement));
    });

    doc.querySelectorAll("br").forEach((lineBreak) => {
      lineBreak.replaceWith(doc.createTextNode(" "));
    });

    return String(doc.body.textContent || "")
      .replace(/\u00a0/g, " ")
      .replace(/\r\n/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    return source
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&amp;/gi, "&")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const toFiniteNumber = (rawValue) => {
  const parsed = Number.parseFloat(String(rawValue ?? ""));
  return Number.isFinite(parsed) ? parsed : null;
};

const isValidCoordinatePair = (lat, lng) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180;

const isZeroCoordinatePair = (lat, lng) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  Math.abs(lat) < 0.000001 &&
  Math.abs(lng) < 0.000001;

const isUsableCoordinatePair = (lat, lng) =>
  isValidCoordinatePair(lat, lng) && !isZeroCoordinatePair(lat, lng);

const MAP_HOST_HINTS = [
  "google.",
  "maps.app.goo.gl",
  "openstreetmap.org",
  "bing.com/maps",
  "maps.apple.com",
];

const isMapLikeUrl = (rawUrl) => {
  const href = toSafeHttpUrl(rawUrl);
  if (!href) {
    return false;
  }

  try {
    const url = new URL(href);
    const host = url.hostname.toLowerCase();
    return MAP_HOST_HINTS.some((hint) => host.includes(hint));
  } catch {
    return false;
  }
};

const asMapUrl = (rawUrl) => {
  const safeUrl = toSafeHttpUrl(rawUrl);
  return safeUrl && isMapLikeUrl(safeUrl) ? safeUrl : "";
};

const pickFirstMapUrl = (...candidates) => {
  for (const candidate of candidates) {
    const mapUrl = asMapUrl(candidate);
    if (mapUrl) {
      return mapUrl;
    }
  }
  return "";
};

const findMapUrlInNode = (value, depth = 0) => {
  if (depth > 2 || value == null) {
    return "";
  }

  if (typeof value === "string") {
    return asMapUrl(value);
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const fromItem = findMapUrlInNode(item, depth + 1);
      if (fromItem) {
        return fromItem;
      }
    }
    return "";
  }

  if (typeof value === "object") {
    const keyPriority = [
      "map_url",
      "mapUrl",
      "map_link",
      "mapLink",
      "maps_url",
      "mapsUrl",
      "location_url",
      "locationUrl",
      "google_map_url",
      "googleMapUrl",
      "open_url",
      "openUrl",
      "url",
      "href",
      "link",
    ];

    for (const key of keyPriority) {
      if (key in value) {
        const fromKey = findMapUrlInNode(value[key], depth + 1);
        if (fromKey) {
          return fromKey;
        }
      }
    }

    for (const nestedValue of Object.values(value)) {
      const fromNested = findMapUrlInNode(nestedValue, depth + 1);
      if (fromNested) {
        return fromNested;
      }
    }
  }

  return "";
};

const buildMapCard = (lat, lng, sourceUrl = "") => {
  if (!isUsableCoordinatePair(lat, lng)) {
    return null;
  }

  const safeLat = clamp(lat, -90, 90);
  const safeLng = clamp(lng, -180, 180);
  const deltaLat = 0.008;
  const deltaLng = 0.008;
  const minLat = clamp(safeLat - deltaLat, -90, 90);
  const maxLat = clamp(safeLat + deltaLat, -90, 90);
  const minLng = clamp(safeLng - deltaLng, -180, 180);
  const maxLng = clamp(safeLng + deltaLng, -180, 180);
  const bbox = `${minLng},${minLat},${maxLng},${maxLat}`;
  const marker = `${safeLat},${safeLng}`;

  return {
    lat: safeLat,
    lng: safeLng,
    label: "",
    embedUrl:
      `https://www.openstreetmap.org/export/embed.html` +
      `?bbox=${encodeURIComponent(bbox)}` +
      `&layer=mapnik` +
      `&marker=${encodeURIComponent(marker)}`,
    openUrl:
      sourceUrl ||
      `https://www.openstreetmap.org/?mlat=${safeLat}&mlon=${safeLng}#map=15/${safeLat}/${safeLng}`,
  };
};

const buildMapLinkCard = (openUrl, label = "Map link") => {
  const safeUrl = toSafeHttpUrl(openUrl);
  if (!safeUrl) {
    return null;
  }

  return {
    lat: null,
    lng: null,
    label,
    embedUrl: "",
    openUrl: safeUrl,
  };
};

const buildAddressMapCard = (address, sourceUrl = "") => {
  const normalizedAddress = String(address ?? "").trim().replace(/\s+/g, " ");
  if (!normalizedAddress) {
    return null;
  }

  const openUrl =
    toSafeHttpUrl(sourceUrl) ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(normalizedAddress)}`;

  return {
    lat: null,
    lng: null,
    label: normalizedAddress,
    embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(normalizedAddress)}&output=embed`,
    openUrl,
  };
};

const deriveMapLabelFromUrl = (rawUrl) => {
  const href = toSafeHttpUrl(rawUrl);
  if (!href) {
    return "Map link";
  }

  try {
    const url = new URL(href);
    const hostname = url.hostname.toLowerCase();
    const queryLabel =
      url.searchParams.get("q") ??
      url.searchParams.get("query") ??
      url.searchParams.get("destination") ??
      url.searchParams.get("address") ??
      "";
    if (queryLabel) {
      return decodeURIComponent(queryLabel).trim();
    }

    const pathLabel = decodeURIComponent(url.pathname || "")
      .replace(/^\/+/, "")
      .replace(/^maps\/(place|search)\//, "")
      .replace(/[+_]/g, " ")
      .replace(/\/+/g, " ")
      .trim();
    if (pathLabel) {
      return pathLabel;
    }

    if (hostname.includes("maps.app.goo.gl") || hostname.includes("google.")) {
      return "Google Maps link";
    }
    if (hostname.includes("openstreetmap.org")) {
      return "OpenStreetMap link";
    }
    if (hostname.includes("bing.com")) {
      return "Bing Maps link";
    }
    if (hostname.includes("maps.apple.com")) {
      return "Apple Maps link";
    }

    return "Map link";
  } catch {
    return "Map link";
  }
};

const extractAddressHintFromText = (rawText) => {
  const text = String(rawText ?? "").trim();
  if (!text) {
    return "";
  }

  const plainText = parseMessageParts(text)
    .filter((part) => part.type === "text")
    .map((part) => part.value)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) {
    return "";
  }

  const matchers = [
    /address\s+is\s+(.+?)(?:\s+(?:or|and)\s+via\s+google\s+map.*)?$/i,
    /located\s+at\s+(.+?)(?:\s+(?:or|and)\s+via\s+google\s+map.*)?$/i,
    /location\s*(?:is|:)\s*(.+?)(?:\s+(?:or|and)\s+via\s+google\s+map.*)?$/i,
    /(?:address|location)\s*[:\-]\s*(.+?)(?:\s+(?:or|and)\s+via\s+google\s+map.*)?$/i,
    /(?:អាសយដ្ឋាន|ទីតាំង)\s*(?:គឺ|នៅ|:)?\s*(.+?)(?:\s+(?:តាម|via)\s+(?:google\s*map|map).*)?$/i,
    /ស្ថិតនៅ\s+(.+?)(?:\s+(?:តាម|via)\s+(?:google\s*map|map).*)?$/i,
  ];

  for (const matcher of matchers) {
    const match = plainText.match(matcher);
    if (match?.[1]) {
      return match[1].replace(/\s+/g, " ").trim();
    }
  }

  const genericLocationKeywords = [
    /\bstreet\b/i,
    /\broad\b/i,
    /\bsangkat\b/i,
    /\bkhan\b/i,
    /\bphnom penh\b/i,
    /\bcambodia\b/i,
    /អាសយដ្ឋាន/i,
    /សង្កាត់/i,
    /ខណ្ឌ/i,
    /រាជធានី/i,
    /ខេត្ត/i,
  ];

  const hasKeyword = genericLocationKeywords.some((pattern) =>
    pattern.test(plainText)
  );
  const hasDelimiter = plainText.includes(",");

  if (hasKeyword && hasDelimiter && plainText.length <= 220) {
    return plainText;
  }

  return "";
};

const extractCoordinatePairFromText = (rawText) => {
  const text = String(rawText ?? "");
  const match = text.match(/([+-]?\d{1,2}(?:\.\d+)?)\s*,\s*([+-]?\d{1,3}(?:\.\d+)?)/);
  if (!match) {
    return null;
  }

  const lat = toFiniteNumber(match[1]);
  const lng = toFiniteNumber(match[2]);
  if (!isUsableCoordinatePair(lat, lng)) {
    return null;
  }

  return { lat, lng };
};

const extractCoordinatePairFromMapUrl = (rawUrl) => {
  const href = toSafeHttpUrl(rawUrl);
  if (!href) {
    return null;
  }

  try {
    const url = new URL(href);
    const hostname = url.hostname.toLowerCase();

    const fromLatLngParams = () => {
      const lat =
        toFiniteNumber(url.searchParams.get("lat")) ??
        toFiniteNumber(url.searchParams.get("latitude")) ??
        toFiniteNumber(url.searchParams.get("mlat"));
      const lng =
        toFiniteNumber(url.searchParams.get("lng")) ??
        toFiniteNumber(url.searchParams.get("lon")) ??
        toFiniteNumber(url.searchParams.get("longitude")) ??
        toFiniteNumber(url.searchParams.get("mlon"));
      if (isUsableCoordinatePair(lat, lng)) {
        return { lat, lng };
      }
      return null;
    };

    const fromQueryParams = () => {
      const q =
        url.searchParams.get("q") ??
        url.searchParams.get("query") ??
        url.searchParams.get("destination");
      if (!q) {
        return null;
      }
      return extractCoordinatePairFromText(decodeURIComponent(q));
    };

    const fromGooglePath = () => {
      const atMatch = url.pathname.match(
        /@([+-]?\d{1,2}(?:\.\d+)?),([+-]?\d{1,3}(?:\.\d+)?)/
      );
      if (!atMatch) {
        return null;
      }
      const lat = toFiniteNumber(atMatch[1]);
      const lng = toFiniteNumber(atMatch[2]);
      return isUsableCoordinatePair(lat, lng) ? { lat, lng } : null;
    };

    const fromOsmHash = () => {
      const hashMatch = url.hash.match(
        /#map=\d+\/([+-]?\d{1,2}(?:\.\d+)?)\/([+-]?\d{1,3}(?:\.\d+)?)/
      );
      if (!hashMatch) {
        return null;
      }
      const lat = toFiniteNumber(hashMatch[1]);
      const lng = toFiniteNumber(hashMatch[2]);
      return isUsableCoordinatePair(lat, lng) ? { lat, lng } : null;
    };

    if (hostname.includes("google.") || hostname.includes("maps.app.goo.gl")) {
      return fromGooglePath() || fromQueryParams() || fromLatLngParams();
    }

    if (hostname.includes("openstreetmap.org")) {
      return fromLatLngParams() || fromOsmHash() || fromQueryParams();
    }

    return fromLatLngParams() || fromQueryParams();
  } catch {
    return null;
  }
};

const parseMessageParts = (rawText) => {
  const text = String(rawText ?? "");
  if (!text) {
    return [];
  }

  URL_MATCH_REGEX.lastIndex = 0;
  const parts = [];
  let lastIndex = 0;

  for (const match of text.matchAll(URL_MATCH_REGEX)) {
    const matchedValue = match[0];
    const start = match.index ?? 0;

    if (start < lastIndex) {
      continue;
    }

    const charBefore = start > 0 ? text[start - 1] : "";
    if (charBefore === "@") {
      continue;
    }

    if (start > lastIndex) {
      parts.push({ type: "text", value: text.slice(lastIndex, start) });
    }

    const { candidate, trailing } = trimTrailingUrlPunctuation(matchedValue);
    const href = toSafeHttpUrl(candidate);

    if (href) {
      parts.push({ type: "link", value: candidate, href });
    } else {
      parts.push({ type: "text", value: matchedValue });
    }

    if (trailing) {
      parts.push({ type: "text", value: trailing });
    }

    lastIndex = start + matchedValue.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: "text", value: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: "text", value: text }];
};

const extractMapDataFromText = (rawText) => {
  const text = String(rawText ?? "");
  if (!text) {
    return null;
  }

  const addressHint = extractAddressHintFromText(text);

  const urlParts = parseMessageParts(text).filter((part) => part.type === "link");
  for (const urlPart of urlParts) {
    const coordinatePair = extractCoordinatePairFromMapUrl(urlPart.href);
    if (coordinatePair) {
      return buildMapCard(coordinatePair.lat, coordinatePair.lng, urlPart.href);
    }
  }

  const firstMapLink = urlParts.find((part) => isMapLikeUrl(part.href));
  if (firstMapLink) {
    if (addressHint) {
      return buildAddressMapCard(addressHint, firstMapLink.href);
    }

    return buildMapLinkCard(firstMapLink.href, deriveMapLabelFromUrl(firstMapLink.href));
  }

  if (addressHint) {
    return buildAddressMapCard(addressHint);
  }

  const coordinatePair = extractCoordinatePairFromText(text);
  if (!coordinatePair) {
    return null;
  }

  return buildMapCard(coordinatePair.lat, coordinatePair.lng);
};

const extractMapDataFromPayload = (rawPayload, fallbackText = "") => {
  const payload = rawPayload && typeof rawPayload === "object" ? rawPayload : {};
  const mapLike =
    payload.map ??
    payload.location ??
    payload.coordinates ??
    payload.geo ??
    payload.position ??
    payload;

  if (typeof mapLike === "string") {
    const rawMapUrl = asMapUrl(mapLike);
    if (rawMapUrl) {
      const fromUrl = extractCoordinatePairFromMapUrl(rawMapUrl);
      const addressHint = extractAddressHintFromText(fallbackText);
      return fromUrl
        ? buildMapCard(fromUrl.lat, fromUrl.lng, rawMapUrl)
        : addressHint
          ? buildAddressMapCard(addressHint, rawMapUrl)
          : buildMapLinkCard(rawMapUrl, deriveMapLabelFromUrl(rawMapUrl));
    }
  }

  if (mapLike && typeof mapLike === "object") {
    const lat =
      toFiniteNumber(mapLike.lat) ??
      toFiniteNumber(mapLike.latitude) ??
      toFiniteNumber(mapLike.y);
    const lng =
      toFiniteNumber(mapLike.lng) ??
      toFiniteNumber(mapLike.lon) ??
      toFiniteNumber(mapLike.long) ??
      toFiniteNumber(mapLike.longitude) ??
      toFiniteNumber(mapLike.x);

    if (isUsableCoordinatePair(lat, lng)) {
      return buildMapCard(
        lat,
        lng,
        toSafeHttpUrl(mapLike.url ?? mapLike.href ?? mapLike.map_url ?? "")
      );
    }

    const mapUrl = pickFirstMapUrl(
      mapLike.url,
      mapLike.href,
      mapLike.map_url,
      mapLike.mapUrl,
      mapLike.map_link,
      mapLike.mapLink,
      mapLike.maps_url,
      mapLike.mapsUrl,
      mapLike.location_url,
      mapLike.locationUrl,
      mapLike.google_map_url,
      mapLike.googleMapUrl,
      mapLike.open_url,
      mapLike.openUrl,
      mapLike.link,
      payload.map_url,
      payload.mapUrl,
      payload.map_link,
      payload.mapLink,
      payload.maps_url,
      payload.mapsUrl,
      payload.location_url,
      payload.locationUrl,
      payload.google_map_url,
      payload.googleMapUrl,
      payload.open_url,
      payload.openUrl,
      payload.url,
      payload.href,
      payload.link
    );
    const fromUrl = extractCoordinatePairFromMapUrl(mapUrl);
    if (fromUrl) {
      return buildMapCard(fromUrl.lat, fromUrl.lng, mapUrl);
    }

    if (mapUrl) {
      const addressHint = extractAddressHintFromText(fallbackText);
      return addressHint
        ? buildAddressMapCard(addressHint, mapUrl)
        : buildMapLinkCard(mapUrl, deriveMapLabelFromUrl(mapUrl));
    }
  }

  const discoveredMapUrl = findMapUrlInNode(payload);
  if (discoveredMapUrl) {
    const fromDiscovered = extractCoordinatePairFromMapUrl(discoveredMapUrl);
    const addressHint = extractAddressHintFromText(fallbackText);
    return fromDiscovered
      ? buildMapCard(fromDiscovered.lat, fromDiscovered.lng, discoveredMapUrl)
      : addressHint
        ? buildAddressMapCard(addressHint, discoveredMapUrl)
        : buildMapLinkCard(discoveredMapUrl, deriveMapLabelFromUrl(discoveredMapUrl));
  }

  return extractMapDataFromText(fallbackText);
};

const normalizeHistoryMessages = (rawMessages) => {
  const sourceMessages = Array.isArray(rawMessages)
    ? rawMessages
    : Array.isArray(rawMessages?.results)
      ? rawMessages.results
      : Array.isArray(rawMessages?.items)
        ? rawMessages.items
        : [];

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

const formatHistoryTimestamp = (rawTimestamp) => {
  const parsed = new Date(rawTimestamp || "");
  if (Number.isNaN(parsed.getTime())) {
    return "Unknown time";
  }

  return parsed.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const UUID_LIKE_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const looksLikeConversationId = (value, conversationId = "") => {
  const normalized = String(value ?? "").trim();
  const normalizedConversationId = String(conversationId ?? "").trim();
  if (!normalized) {
    return false;
  }
  if (normalizedConversationId && normalized === normalizedConversationId) {
    return true;
  }
  if (UUID_LIKE_PATTERN.test(normalized)) {
    return true;
  }
  if (/^conversation[-_\s]?\d+$/i.test(normalized)) {
    return true;
  }
  if (/^conversation(?:\s+id)?[-_\s:]*[0-9a-f-]{6,}$/i.test(normalized)) {
    return true;
  }
  if (/^conv[-_\s]?[0-9a-f-]{8,}$/i.test(normalized)) {
    return true;
  }
  if (/^session(?:\s+id)?[-_\s:]*[0-9a-f-]{6,}$/i.test(normalized)) {
    return true;
  }
  return false;
};

const sanitizeHistoryTitle = (rawTitle, conversationId = "") => {
  const normalized = String(rawTitle ?? "").trim().replace(/\s+/g, " ");
  if (!normalized || looksLikeConversationId(normalized, conversationId)) {
    return "";
  }
  return normalized;
};

const getModelFamilyLabel = (modelFamily) => {
  const normalized = normalizeModelFamilyValue(modelFamily);
  if (normalized === MODEL_TYPE_XLMR) {
    return "XLM-R";
  }
  if (normalized === MODEL_TYPE_SGD) {
    return "SGDClassifier";
  }
  return "";
};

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
      entry?.model_label ??
      entry?.model_name ??
      entry?.display_name ??
      backendMeta.model_display_name ??
      backendMeta.model_label ??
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

const normalizeHistoryItems = (payload) => {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.history)
        ? payload.history
        : Array.isArray(payload?.conversations)
          ? payload.conversations
          : [];

  return rawList.map((entry, index) => {
    const messages = normalizeHistoryMessages(
      entry?.messages ?? entry?.chat_history ?? entry?.chat ?? entry?.items
    );

    const historyId = String(
      entry?.id ?? entry?.conversation_id ?? entry?.session_id ?? `history-${index}`
    );

    const previewRaw = messages[0]?.text
      || String(entry?.preview ?? entry?.last_message ?? "").trim();
    const preview = looksLikeConversationId(previewRaw, historyId)
      ? ""
      : String(previewRaw ?? "").trim();

    const timestamp =
      entry?.updated_at
      ?? entry?.updatedAt
      ?? entry?.timestamp
      ?? entry?.created_at
      ?? entry?.createdAt
      ?? "";

    const incomingTitle = String(
      entry?.title
      ?? entry?.name
      ?? entry?.conversation_name
      ?? ""
    ).trim();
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
        entry?.model_id ?? entry?.modelId ?? entry?.model?.model_id
      ),
      modelFamilyRaw: normalizeModelFamilyValue(
        entry?.model_family ??
          entry?.model_type ??
          entry?.classifier ??
          entry?.model?.model_type
      ),
      modelLabelRaw: String(
        entry?.model_label ??
          entry?.model_name ??
          entry?.display_name ??
          entry?.model?.model_display_name ??
          ""
      ).trim(),
    });
  });
};

const sortHistoryItems = (items) =>
  [...items].sort((a, b) => {
    const aTime = new Date(a.updatedAtRaw || "").getTime();
    const bTime = new Date(b.updatedAtRaw || "").getTime();
    const safeATime = Number.isNaN(aTime) ? 0 : aTime;
    const safeBTime = Number.isNaN(bTime) ? 0 : bTime;
    return safeBTime - safeATime;
  });

const extractHistoryModelMetaFromPayload = (payload, historyId = "") =>
  attachHistoryModelMeta({
    id: String(
      historyId ||
        payload?.id ||
        payload?.conversation_id ||
        payload?.session_id ||
        payload?.conversation?.id ||
        ""
    ).trim(),
    model:
      payload?.model ??
      payload?.conversation?.model ??
      payload?.data?.model ??
      null,
    modelIdRaw: toModelIdString(
      payload?.model_id ??
        payload?.modelId ??
        payload?.conversation?.model_id ??
        payload?.conversation?.modelId ??
        payload?.conversation?.model?.model_id ??
        payload?.data?.model_id ??
        payload?.data?.model?.model_id
    ),
    modelFamilyRaw: normalizeModelFamilyValue(
      payload?.model_family ??
        payload?.model_type ??
        payload?.classifier ??
        payload?.conversation?.model_family ??
        payload?.conversation?.model_type ??
        payload?.conversation?.classifier ??
        payload?.conversation?.model?.model_type ??
        payload?.data?.model_family ??
        payload?.data?.model_type ??
        payload?.data?.classifier ??
        payload?.data?.model?.model_type
    ),
    modelLabelRaw: String(
      payload?.model_label ??
        payload?.model_name ??
        payload?.display_name ??
        payload?.conversation?.model_label ??
        payload?.conversation?.model_name ??
        payload?.conversation?.display_name ??
        payload?.conversation?.model?.model_display_name ??
        payload?.conversation?.model?.model_label ??
        payload?.data?.model_label ??
        payload?.data?.model_name ??
        payload?.data?.display_name ??
        payload?.data?.model?.model_display_name ??
        payload?.data?.model?.model_label ??
        ""
    ).trim(),
  });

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

const fetchHistoryList = async () => {
  for (const endpoint of historyListEndpoints) {
    try {
      const response = await axios.get(`${apiBaseUrl}${endpoint}`, apiRequestConfig);
      return normalizeHistoryItems(response.data);
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return null;
};

const fetchHistoryDetailMessages = async (historyId) => {
  const detailRequestConfig = {
    ...apiRequestConfig,
    params: {
      limit: 100,
    },
  };

  for (const resolveEndpoint of historyDetailEndpoints) {
    try {
      const response = await axios.get(
        `${apiBaseUrl}${resolveEndpoint(historyId)}`,
        detailRequestConfig
      );

      const normalized = normalizeHistoryItems(response.data);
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
        messages: normalizeHistoryMessages(
        response?.data?.messages
        ?? response?.data?.chat_history
        ?? response?.data?.conversation?.messages
        ?? response?.data?.data?.messages
        ?? response?.data?.results
        ?? response?.data?.data?.results
      ),
        modelMeta: detailModelMeta,
      };
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return {
    messages: [],
    modelMeta: null,
  };
};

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

const deleteHistoryByIdRemote = async (historyId) => {
  for (const resolveEndpoint of historyDeleteEndpoints) {
    try {
      await axios.delete(
        `${apiBaseUrl}${resolveEndpoint(historyId)}`,
        apiRequestConfig
      );
      return true;
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return false;
};

const renameHistoryByIdRemote = async (historyId, nextTitle) => {
  const payload = {
    title: nextTitle,
    name: nextTitle,
    conversation_name: nextTitle,
  };

  for (const resolveEndpoint of historyRenameEndpoints) {
    const endpoint = `${apiBaseUrl}${resolveEndpoint(historyId)}`;
    try {
      await axios.patch(endpoint, payload, apiRequestConfig);
      return true;
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status === 404 || status === 405 || status === 501) {
        try {
          await axios.put(endpoint, payload, apiRequestConfig);
          return true;
        } catch (putError) {
          const putStatus = Number(putError?.response?.status ?? 0);
          if (putStatus === 404 || putStatus === 405 || putStatus === 501) {
            continue;
          }
          throw putError;
        }
      } else {
        throw error;
      }
    }
  }

  return false;
};

const clearAllHistoryRemote = async () => {
  for (const endpoint of historyClearAllEndpoints) {
    try {
      await axios.delete(`${apiBaseUrl}${endpoint}`, apiRequestConfig);
      return true;
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return false;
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

const toggleModelMenu = () => {
  isModelMenuOpen.value = !isModelMenuOpen.value;
  if (isModelMenuOpen.value) {
    isVersionMenuOpen.value = false;
  }
};

const toggleVersionMenu = () => {
  isVersionMenuOpen.value = !isVersionMenuOpen.value;
  if (isVersionMenuOpen.value) {
    isModelMenuOpen.value = false;
  }
};

const selectModelFamily = (family) => {
  selectedModelFamily.value = family;
  selectedChatModelId.value = "";
  isModelMenuOpen.value = false;
};

const selectVersion = (versionId) => {
  selectedChatModelId.value = versionId;
  isVersionMenuOpen.value = false;
};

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
    if (!items) {
      chatHistoryItems.value = [];
      historyLoadError.value = "History endpoint is not ready from backend yet.";
      return;
    }
    const sortedItems = sortHistoryItems(items);
    chatHistoryItems.value = await cleanupHistoryItemsForDeletedModels(sortedItems);
  } catch (error) {
    console.error("Failed to load chat history:", error);
    historyLoadError.value = "Could not load history from backend.";
  } finally {
    isHistoryLoading.value = false;
  }
};

const toggleHistoryPanel = async () => {
  if (isHistoryPanelOpen.value) {
    isHistoryPanelOpen.value = false;
    openHistoryActionMenuId.value = "";
    cancelHistoryRename();
    return;
  }
  await openHistoryPanel();
};

const handleHistoryPanelScroll = () => {
  if (openHistoryActionMenuId.value) {
    openHistoryActionMenuId.value = "";
  }
  if (editingHistoryId.value) {
    cancelHistoryRename();
  }
};

const cancelHistoryRename = () => {
  editingHistoryId.value = "";
  historyRenameDraft.value = "";
};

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
    historyLoadError.value = "Could not rename the selected history.";
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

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
      historyLoadError.value = "History delete endpoint is not ready from backend yet.";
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
    historyLoadError.value = "Could not delete the selected history.";
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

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
      historyLoadError.value = "History clear endpoint is not ready from backend yet.";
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
    historyLoadError.value = "Could not clear chat history.";
  } finally {
    isHistoryActionInProgress.value = false;
  }
};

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
  currentConversationId.value = String(entry.id ?? "").trim();

  messages.value = historyMessages.map((message, index) => ({
    id: `${entry.id}-${index}-${Math.random()}`,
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

const handleDocumentClick = (event) => {
  const target = event.target;
  if (!(target instanceof Node)) {
    return;
  }

  if (
    modelDropdownRef.value &&
    !modelDropdownRef.value.contains(target)
  ) {
    isModelMenuOpen.value = false;
  }

  if (
    versionDropdownRef.value &&
    !versionDropdownRef.value.contains(target)
  ) {
    isVersionMenuOpen.value = false;
  }

  if (
    isHistoryPanelOpen.value &&
    historyPanelRef.value &&
    !historyPanelRef.value.contains(target) &&
    historyTriggerRef.value &&
    !historyTriggerRef.value.contains(target)
  ) {
    isHistoryPanelOpen.value = false;
    openHistoryActionMenuId.value = "";
    cancelHistoryRename();
  }

  if (openHistoryActionMenuId.value && target instanceof Element) {
    const clickedInsideActions =
      target.closest(".history-item-actions") || target.closest(".history-item-menu");
    if (!clickedInsideActions) {
      openHistoryActionMenuId.value = "";
    }
  }

  if (editingHistoryId.value && target instanceof Element) {
    const clickedInsideRename =
      target.closest(".history-item-editing") || target.closest(".history-item-menu");
    if (!clickedInsideRename) {
      cancelHistoryRename();
    }
  }
};

const PROMPT_INPUT_MAX_HEIGHT = 132;

const getDistanceFromBottom = () => {
  const container = chatMessagesContainerRef.value;
  if (!container) {
    return 0;
  }
  return container.scrollHeight - container.scrollTop - container.clientHeight;
};

const refreshMessageAreaBottomState = () => {
  isMessageAreaNearBottom.value = getDistanceFromBottom() <= SCROLL_BOTTOM_THRESHOLD;
};

const handleMessagesScroll = () => {
  refreshMessageAreaBottomState();
};

const autoResizePromptInput = () => {
  const textarea = chatInputRef.value;
  if (!textarea) {
    return;
  }

  textarea.style.height = "0px";
  const nextHeight = Math.max(24, Math.min(textarea.scrollHeight, PROMPT_INPUT_MAX_HEIGHT));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY =
    textarea.scrollHeight > PROMPT_INPUT_MAX_HEIGHT ? "auto" : "hidden";
};

const handlePromptInput = () => {
  autoResizePromptInput();
};

const handlePromptKeydown = (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
};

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

const handleMapFrameLoad = () => {
  if (!isMessageAreaNearBottom.value) {
    return;
  }
  scrollToBottom({ behavior: "auto" });
};

const addMessage = (sender, text, options = {}) => {
  const normalizedText =
    sender === "assistant"
      ? normalizeAssistantMessageText(text)
      : String(text ?? "");

  const mapData =
    sender === "assistant"
      ? options.map ?? extractMapDataFromText(normalizedText)
      : null;

  messages.value.push({
    id: `${Date.now()}-${Math.random()}`,
    sender,
    text: normalizedText,
    map: mapData,
  });

  const forceScroll = sender === "user";
  scrollToBottom({
    force: forceScroll,
    behavior: forceScroll ? "smooth" : "auto",
  });
};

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

const startNewChat = async () => {
  if (isSending.value) {
    return;
  }

  isHistoryPanelOpen.value = false;
  openHistoryActionMenuId.value = "";
  cancelHistoryRename();
  messages.value = [];
  newMessage.value = "";
  currentConversationId.value = "";
  clearStoredChatSession();
  await nextTick();
  autoResizePromptInput();
  refreshMessageAreaBottomState();
};

const generateClientConversationId = () => {
  const cryptoApi = globalThis?.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }
  return `conv-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const isCanceledSendError = (error) => {
  const code = String(error?.code ?? "").toUpperCase();
  const name = String(error?.name ?? "").toLowerCase();
  return (
    code === "ERR_CANCELED" ||
    code === "ECONNABORTED" ||
    name === "cancelederror" ||
    name === "aborterror"
  );
};

const cancelSendMessage = () => {
  if (!isSending.value) {
    return;
  }
  activeSendAbortController.value?.abort();
};

const sendMessage = async () => {
  const query = newMessage.value.trim();
  if (!query || isSending.value || !selectedChatModelId.value) {
    return;
  }

  addMessage("user", query);
  newMessage.value = "";
  nextTick(autoResizePromptInput);
  isSending.value = true;
  const fallbackConversationId =
    String(currentConversationId.value || "").trim() || generateClientConversationId();
  const controller = new AbortController();
  activeSendAbortController.value = controller;

  try {
    const numericModelId = Number.parseInt(String(selectedChatModelId.value), 10);
    if (!Number.isFinite(numericModelId)) {
      throw new Error("Selected model version is invalid.");
    }

    const response = await axios.post(
      `${apiBaseUrl}/chatbot/handle-chat-request/`,
      {
        model_id: numericModelId,
        query,
        conversation_id: fallbackConversationId,
      },
      {
        ...apiRequestConfig,
        signal: controller.signal,
      }
    );
    const assistantText = response.data?.response || "No response returned.";
    const conversationId = String(
      response?.data?.conversation_id ?? fallbackConversationId
    ).trim();
    if (conversationId) {
      currentConversationId.value = conversationId;
    }
    addMessage("assistant", assistantText, {
      map: extractMapDataFromPayload(response.data, assistantText),
    });
  } catch (error) {
    if (isCanceledSendError(error)) {
      return;
    }
    console.error("Chat request failed:", error);
    addMessage("assistant", "I couldn't get a response right now. Please try again.");
  } finally {
    activeSendAbortController.value = null;
    isSending.value = false;
  }
};

onMounted(async () => {
  document.addEventListener("click", handleDocumentClick);
  const launchSelection = readChatLaunchSelection();
  const shouldForceFreshChat =
    launchSelection.forceNewChat || launchSelection.hasLaunchTarget;

  if (shouldForceFreshChat) {
    messages.value = [];
    newMessage.value = "";
    currentConversationId.value = "";
    clearStoredChatSession();
  } else {
    restoreStoredChatSession();
  }

  try {
    const response = await axios.get(
      `${apiBaseUrl}/models/?fetch_full=false`,
      apiRequestConfig
    );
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
  document.removeEventListener("click", handleDocumentClick);
});
</script>

<style scoped>
.fsa-shell {
  --bg-green: #5db973;
  --bg-green-dark: #52b16a;
  --panel: #ffffff;
  --accent: #0b995a;
  --accent-soft: #57b774;
  --black: #121212;
  --white: #f6fff9;
  height: 100vh;
  background: linear-gradient(150deg, var(--bg-green), var(--bg-green-dark));
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shell-page-header {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  gap: 0px;
  margin-bottom: 10px;
}

.header-brand {
  display: flex;
  width: 70px;
  align-items: center;
  justify-content: flex-start;
  padding: 0px 10px 0px;
}

.header-title {
  margin: 0;
  color: #f1c259;
  font-size: clamp(1rem, 2vw, 1.35rem);
  font-weight: 700;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.header-title-short {
  display: none;
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-left: 0;
  position: relative;
  z-index: 20;
}

.mobile-login-icon-btn {
  display: none;
  width: 38px;
  height: 38px;
  border: 1px solid #ffffff;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
}

.mobile-login-icon-btn .mdi {
  font-size: 1.2rem;
  line-height: 1;
}

.fsa-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
}

.left-nav {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  padding: 0px 10px 12px;
}

.sidebar-top {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}

.sidebar-logo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  /* object-fit: cover; */
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.sidebar-title {
  margin: 0;
  text-align: center;
  color: #f7fdf9;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.3;
}

.nav-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
  margin-top: 0px;
  padding: 0;
}

.nav-item {
  width: 100%;
  min-height: 72px;
  border: none;
  border-radius: 14px;
  background: transparent;
  color: var(--white);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 7px 4px;
  cursor: pointer;
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.15);
}

.nav-item.active {
  background: var(--panel);
  color: #d2a64f;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.2);
}

.nav-icon :deep(svg) {
  width: 24px;
  height: 24px;
  display: block;
}

.nav-label {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1;
  font-family: inherit;
}

.login-btn {
  width: 100%;
  border: 1px solid #fff;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.15);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 8px 0;
  cursor: pointer;
}

.chat-stage {
  background: var(--panel);
  border-radius: 14px;
  padding: 14px 16px 16px;
  box-shadow: 0 10px 26px rgba(17, 48, 30, 0.12);
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
  min-height: 0;
}

.chat-page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 14px;
}

.chat-page-header h1 {
  margin: 0;
  color: #166534;
  font-size: clamp(1.45rem, 0.65vw + 1.2rem, 2rem);
  font-weight: 700;
  line-height: 1.15;
}

.chat-header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
  position: relative;
  z-index: 60;
}

.chat-header-controls .dropdown-menu {
  right: 0;
  left: auto;
}

.history-trigger {
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: transparent;
  color: #1f2937;
  min-height: 42px;
  padding: 0 0.85rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.history-trigger i {
  font-size: 1.05rem;
  color: #6b7280;
}

.new-chat-trigger {
  border: 1px solid #cbd5e1;
  border-radius: 0.375rem;
  background: transparent;
  color: #1f2937;
  min-height: 42px;
  padding: 0 0.85rem;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.new-chat-trigger i {
  font-size: 1.05rem;
  color: #6b7280;
}

.history-trigger:hover {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.history-trigger:hover i {
  color: #15803d;
}

.new-chat-trigger:hover:not(:disabled) {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.new-chat-trigger:hover:not(:disabled) i {
  color: #15803d;
}

.new-chat-trigger:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.history-panel {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: min(380px, calc(100vw - 150px));
  max-height: 420px;
  border: 1px solid #d1d5db;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 18px 28px rgba(15, 23, 42, 0.2);
  z-index: 140;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.history-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.7rem 0.8rem;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
}

.history-panel-header h2 {
  margin: 0;
  font-size: 1rem;
  color: #111827;
}

.history-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.history-clear-btn {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  color: #374151;
  font-size: 0.76rem;
  font-weight: 600;
  min-height: 30px;
  padding: 0 0.6rem;
  cursor: pointer;
}

.history-clear-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #94a3b8;
}

.history-clear-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.history-close-btn {
  border: 1px solid #e5e7eb;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #ffffff;
  color: #4b5563;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.history-close-btn:hover {
  background: #f3f4f6;
}

.history-panel-body {
  padding: 0.55rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.history-state-text {
  margin: 0.4rem 0.2rem;
  font-size: 0.88rem;
  color: #6b7280;
}

.history-state-text.error {
  color: #b91c1c;
}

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
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
  font-size: 0.92rem;
  color: #111827;
  font-weight: 600;
  line-height: 1.25;
}

.history-item-model {
  font-size: 0.78rem;
  color: #166534;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item-preview {
  font-size: 0.82rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item-time {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.74rem;
  color: #9ca3af;
}

.version-controls {
  display: flex;
  justify-content: flex-start;
  position: relative;
  z-index: 20;
  margin-top: 0;
}

.version-controls .dropdown-menu {
  left: 0;
  right: auto;
}

.dropdown {
  position: relative;
}

.dropdown-trigger {
  border: 1px solid transparent;
  border-radius: 0.375rem;
  background: transparent;
  color: #1f2937;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.4rem 1.25rem;
  min-height: 42px;
  line-height: 1.25;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  max-width: 100%;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.trigger-text {
  display: block;
  line-height: 1.25;
  max-width: 280px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-trigger i {
  font-size: 1.1rem;
  color: #6b7280;
  transition: transform 120ms ease;
}

.dropdown-trigger.open i {
  transform: rotate(180deg);
}

.dropdown-trigger:hover {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.dropdown-trigger:hover i {
  color: #15803d;
}

.dropdown-trigger:focus-visible {
  outline: none;
}

.dropdown-menu {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  z-index: 45;
  border-radius: 16px;
  padding: 8px;
}

.dark-menu {
  background: #e5e7eb;
  border: 1px solid #cbd5e1;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.18);
}

.model-dropdown .dropdown-menu {
  width: max-content;
  min-width: max-content;
  max-width: calc(100vw - 28px);
  overflow: auto;
  z-index: 120;
}

.model-dropdown .dropdown-trigger {
  width: max-content;
  max-width: min(560px, calc(100vw - 220px));
  font-weight: 700;
  background: transparent;
  border-color: #cbd5e1;
}

.model-dropdown .dropdown-trigger:hover {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.model-dropdown .dropdown-trigger:hover i {
  color: #15803d;
}

.model-dropdown .trigger-text {
  max-width: none;
  white-space: nowrap;
}

.version-dropdown .dropdown-menu {
  width: max-content;
  min-width: max-content;
  max-width: calc(100vw - 28px);
  max-height: 260px;
  overflow: auto;
}

.version-dropdown .dropdown-trigger {
  width: max-content;
  max-width: min(920px, calc(100vw - 220px));
}

.version-dropdown .trigger-text {
  max-width: none;
  white-space: nowrap;
}

.version-dropdown .dropdown-option {
  width: 100%;
  min-width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20px;
  align-items: center;
  column-gap: 8px;
}

.version-dropdown .dropdown-option span {
  white-space: nowrap;
}

.version-option-label {
  white-space: nowrap;
}

.option-check {
  visibility: hidden;
  justify-self: center;
  font-size: 1.2rem;
}

.option-check.visible {
  visibility: visible;
}


.dropdown-option {
  width: 100%;
  border: none;
  background: transparent;
  color: #111827;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: left;
}

.dropdown-option:hover {
  background: #d1d5db;
}

.dropdown-option:disabled {
  opacity: 0.65;
  cursor: default;
}

.dropdown-option i {
  font-size: 1.2rem;
}

.model-option {
  align-items: flex-start;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 20px;
  column-gap: 8px;
  min-height: 58px;
  user-select: none;
  -webkit-user-select: none;
}

.option-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.option-title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.option-subtitle {
  font-size: 0.84rem;
  color: #6b7280;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.model-option .option-copy,
.model-option .option-title,
.model-option .option-subtitle,
.model-option i {
  pointer-events: none;
}

.conversation-column {
  width: 100%;
  max-width: 760px;
  align-self: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
}

.conversation-column.empty-state {
  justify-content: center;
}

.messages-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 18px 4px 6px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  scroll-behavior: smooth;
  overscroll-behavior: contain;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.messages-area::-webkit-scrollbar {
  width: 0;
  height: 0;
}

.messages-area.empty {
  justify-content: center;
  align-items: center;
}

.conversation-column.empty-state .messages-area {
  flex: 0;
  min-height: auto;
  overflow: visible;
  padding: 0;
}

.conversation-column.empty-state .prompt-card {
  margin-top: 14px;
}

.welcome-text {
  margin: 0;
  color: #111827;
  text-align: center;
  font-size: clamp(2rem, 2.9vw, 2.75rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
  text-wrap: balance;
  max-width: 760px;
  font-family: inherit;
}

.row {
  width: 100%;
  display: flex;
}

.row.user {
  justify-content: flex-end;
  margin-bottom: 6px;
}

.row.assistant {
  justify-content: flex-start;
}

.bubble {
  max-width: 78%;
  border-radius: 24px;
  padding: 10px 16px;
  font-size: 1rem;
  line-height: 1.4;
  color: #121212;
  white-space: pre-wrap;
  word-break: break-word;
  border: 1.5px solid #a6b6bb;
}

.user-bubble {
  background: #cde5d8;
  color: #1f365d;
}

.assistant-inline {
  width: min(100%, 780px);
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 12px;
}

.assistant-inline.single-line {
  align-items: center;
}

.assistant-content {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.assistant-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1da763;
  color: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.assistant-avatar i {
  font-size: 1.25rem;
}

.assistant-line {
  margin: 0;
  color: #20365d;
  font-size: clamp(0.98rem, 0.38vw + 0.92rem, 1.1rem);
  font-weight: 500;
  line-height: 1.5;
  letter-spacing: 0;
  text-align: left;
  max-width: 100%;
  overflow-wrap: anywhere;
  word-break: break-word;
  white-space: pre-wrap;
}

.assistant-link {
  color: #0b995a;
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 400;
}

.assistant-link:hover {
  color: #087246;
}

.assistant-link:visited {
  color: #0a7d4d;
}

.assistant-map-card {
  border: 1px solid #d1d5db;
  border-radius: 12px;
  overflow: hidden;
  background: #ffffff;
  max-width: min(520px, 100%);
  box-shadow: 0 6px 14px rgba(15, 23, 42, 0.08);
}

.assistant-map-frame {
  width: 100%;
  height: 220px;
  border: 0;
  display: block;
}

.assistant-map-fallback {
  min-height: 72px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 14px;
  background: #f8fafc;
  color: #334155;
  font-size: 0.9rem;
}

.assistant-map-fallback i {
  font-size: 1.1rem;
  color: #0b995a;
}

.assistant-map-fallback span {
  flex: 1;
  min-width: 180px;
}

.assistant-map-open {
  font-size: 0.82rem;
  color: #0b995a;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}

.assistant-map-open:hover {
  color: #087246;
}

.prompt-card {
  border: 1.8px solid var(--accent);
  border-radius: 14px;
  background: #fafafa;
  padding: 8px 10px;
  min-height: 58px;
  display: flex;
  align-items: center;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.12);
}

.prompt-row {
  width: 100%;
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.prompt-input {
  display: block;
  width: 100%;
  min-height: 24px;
  max-height: 132px;
  padding: 6px 0;
  border: none;
  background: transparent;
  color: #121212;
  font-size: 0.98rem;
  line-height: 1.45;
  font-family: inherit;
  caret-color: #121212;
  flex: 1;
  resize: none;
  overflow-y: hidden;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.prompt-input::placeholder {
  color: #9a9a9a;
  opacity: 1;
  font-weight: 600;
}

.prompt-input:focus {
  outline: none;
}

.send-btn {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 50%;
  background: #0b995a;
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background-color 120ms ease;
  flex-shrink: 0;
}

.send-btn i {
  font-size: 1.2rem;
}

.send-btn:hover:not(:disabled) {
  background: #098d52;
}

.send-btn.cancel-btn {
  background: #0b995a;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08),
    0 10px 18px rgba(8, 114, 70, 0.24),
    0 0 0 10px rgba(11, 153, 90, 0.14);
}

.send-btn.cancel-btn:hover {
  background: #087246;
}

.cancel-stop-icon {
  width: 14px;
  height: 14px;
  border-radius: 2px;
  background: #ffffff;
  display: inline-block;
}

.send-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .header-brand {
    width: auto;
    justify-content: center;
    padding: 0 6px 0 0;
  }

  .top-controls {
    width: 100%;
    justify-content: flex-start;
    margin-left: 0;
    min-width: 0;
    overflow: hidden;
    padding-bottom: 0;
  }

  .header-title {
    max-width: 100%;
    font-size: clamp(0.92rem, 2.8vw, 1.12rem);
  }

  .trigger-text {
    max-width: 160px;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    align-content: start;
  }

  .left-nav {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
    padding: 8px 8px 10px;
    gap: 10px;
  }

  .sidebar-top {
    width: auto;
    flex-direction: row;
    align-items: flex-start;
    gap: 10px;
  }

  .sidebar-logo {
    width: 52px;
    height: 52px;
  }

  .nav-list {
    flex-direction: row;
    align-items: center;
    margin-top: 0;
  }

  .nav-item {
    width: 80px;
    min-height: 58px;
  }

  .conversation-column {
    width: 100%;
    max-width: 100%;
  }

  .assistant-map-frame {
    height: 190px;
  }

  .chat-page-header {
    flex-wrap: nowrap;
    gap: 8px;
    align-items: center;
  }

  .chat-header-controls {
    width: auto;
    margin-left: auto;
    justify-content: flex-end;
    flex-shrink: 0;
    min-width: 0;
  }

  .version-controls {
    width: auto;
    justify-content: flex-start;
  }

  .history-panel {
    width: min(420px, calc(100vw - 40px));
    right: auto;
    left: 0;
  }

  .model-dropdown .dropdown-menu,
  .version-dropdown .dropdown-menu {
    max-width: calc(100vw - 28px);
  }

  .model-dropdown .dropdown-trigger,
  .version-dropdown .dropdown-trigger {
    max-width: calc(100vw - 120px);
  }

  .model-dropdown .trigger-text,
  .version-dropdown .trigger-text {
    max-width: calc(100vw - 170px);
  }

}

@media (max-width: 980px) and (min-width: 769px) {
  .mobile-login-icon-btn {
    display: inline-flex;
    width: auto;
    min-width: 94px;
    height: 38px;
    padding: 0 16px;
    border-radius: 10px;
  }

  .mobile-login-icon-btn .mdi {
    display: none;
  }

  .mobile-login-icon-btn::after {
    content: "Log In";
    font-size: 0.9rem;
    font-weight: 700;
    line-height: 1;
    color: #ffffff;
  }
}

@media (max-width: 768px) {
  .top-controls {
    justify-content: space-between;
    gap: 8px;
  }

  .chat-header-controls {
    gap: 6px;
  }

  .new-chat-trigger,
  .history-trigger {
    width: 40px;
    min-width: 40px;
    height: 40px;
    min-height: 40px;
    padding: 0;
    border-radius: 10px;
    justify-content: center;
    gap: 0;
  }

  .new-chat-trigger span,
  .history-trigger span {
    display: none;
  }

  .new-chat-trigger i,
  .history-trigger i {
    margin: 0;
  }

  .mobile-login-icon-btn {
    display: inline-flex;
    width: 38px;
    min-width: 38px;
    height: 38px;
    padding: 0;
    border-radius: 999px;
  }

  .mobile-login-icon-btn::after {
    content: none;
  }

  .mobile-login-icon-btn .mdi {
    display: inline-flex;
    font-size: 1.2rem;
    line-height: 1;
  }

  .header-title-full {
    display: none;
  }

  .header-title-short {
    display: inline;
  }
}
</style>
