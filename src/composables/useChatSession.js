/**
 * Purpose: Manage active chat session state, persistence TTL, and send flow.
 * Used by: src/views/Chat.vue
 * Created for: Keep chat session logic separate from view rendering.
 */
import { ref } from "vue";

const toModelId = (rawValue) => {
  const parsed = Number.parseInt(String(rawValue ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : null;
};

const createMessageId = () => `${Date.now()}-${Math.random()}`;

const resolveBackendChatMessage = (payload, fallback = "No response returned.") => {
  const candidate =
    payload?.response ??
    payload?.detail ??
    payload?.message ??
    payload?.error;
  const normalized = String(candidate ?? "").trim();
  return normalized || fallback;
};

const toConversationId = () => {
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

export const useChatSession = ({
  storageKey,
  ttlMs = 60 * 60 * 1000,
  sendChatRequest,
  normalizeAssistantMessageText,
  extractMapDataFromText,
  extractMapDataFromPayload,
  getErrorMessage,
  onMessageAdded,
}) => {
  const messages = ref([]);
  const newMessage = ref("");
  const isSending = ref(false);
  const currentConversationId = ref("");
  const activeSendAbortController = ref(null);

  const clearStoredSession = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Keep chat usable even if localStorage is blocked.
    }
  };

  const persistSession = () => {
    try {
      const hasSessionData =
        messages.value.length > 0 ||
        String(newMessage.value || "").trim().length > 0 ||
        String(currentConversationId.value || "").trim().length > 0;

      if (!hasSessionData) {
        clearStoredSession();
        return;
      }

      const payload = {
        savedAt: new Date().toISOString(),
        conversationId: String(currentConversationId.value || "").trim(),
        draft: String(newMessage.value || ""),
        messages: messages.value
          .map((message) => {
            const sender = String(message?.sender || "").toLowerCase().trim() === "assistant"
              ? "assistant"
              : "user";
            const text = String(message?.text ?? "").trim();
            if (!text) {
              return null;
            }
            return {
              id: String(message?.id ?? createMessageId()),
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

      localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Keep chat usable even if localStorage is blocked.
    }
  };

  const restoreSession = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        return false;
      }

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        clearStoredSession();
        return false;
      }

      const savedAtMs = new Date(parsed.savedAt || "").getTime();
      if (!Number.isFinite(savedAtMs) || Date.now() - savedAtMs > ttlMs) {
        clearStoredSession();
        return false;
      }

      const restoredMessages = Array.isArray(parsed.messages)
        ? parsed.messages
            .map((message, index) => {
              const sender =
                String(message?.sender || "").toLowerCase().trim() === "assistant"
                  ? "assistant"
                  : "user";
              const rawText = String(message?.text ?? "").trim();
              const text =
                sender === "assistant"
                  ? normalizeAssistantMessageText(rawText)
                  : rawText;
              if (!text) {
                return null;
              }

              return {
                id: String(message?.id ?? `${Date.now()}-cached-${index}`),
                sender,
                text,
                map:
                  sender === "assistant"
                    ? extractMapDataFromPayload(message, text) ||
                      extractMapDataFromText(text)
                    : null,
              };
            })
            .filter(Boolean)
        : [];

      currentConversationId.value = String(parsed.conversationId || "").trim();
      newMessage.value = String(parsed.draft || "");
      messages.value = restoredMessages;
      return true;
    } catch {
      clearStoredSession();
      return false;
    }
  };

  const addMessage = (sender, text, options = {}) => {
    const normalizedText =
      sender === "assistant"
        ? normalizeAssistantMessageText(text)
        : String(text ?? "");

    const mapData =
      sender === "assistant"
        ? options.map || extractMapDataFromText(normalizedText)
        : null;

    const message = {
      id: createMessageId(),
      sender,
      text: normalizedText,
      map: mapData,
    };

    messages.value.push(message);
    if (typeof onMessageAdded === "function") {
      onMessageAdded(message);
    }
    return message;
  };

  const resetSession = () => {
    messages.value = [];
    newMessage.value = "";
    currentConversationId.value = "";
    clearStoredSession();
  };

  const cancelSend = () => {
    if (!isSending.value) {
      return;
    }
    activeSendAbortController.value?.abort();
  };

  const sendMessage = async ({ selectedModelId }) => {
    const query = String(newMessage.value || "").trim();
    if (!query || isSending.value) {
      return { status: "skipped" };
    }

    const numericModelId = toModelId(selectedModelId);
    if (!numericModelId) {
      return { status: "invalid-model" };
    }

    addMessage("user", query);
    newMessage.value = "";
    isSending.value = true;

    const fallbackConversationId =
      String(currentConversationId.value || "").trim() || toConversationId();
    const controller = new AbortController();
    activeSendAbortController.value = controller;

    try {
      const response = await sendChatRequest(
        {
          model_id: numericModelId,
          query,
          conversation_id: fallbackConversationId,
        },
        {
          signal: controller.signal,
        }
      );

      const assistantText = resolveBackendChatMessage(
        response?.data,
        "No response returned."
      );
      const conversationId = String(
        response?.data?.conversation_id ?? fallbackConversationId
      ).trim();

      if (conversationId) {
        currentConversationId.value = conversationId;
      }

      addMessage("assistant", assistantText, {
        map: extractMapDataFromPayload(response?.data, assistantText),
      });

      // Notify the sidebar and other components to reload the conversation histories list
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("chatbot-history-updated"));
      }

      return { status: "sent" };
    } catch (error) {
      if (isCanceledSendError(error)) {
        return { status: "canceled" };
      }

      addMessage(
        "assistant",
        getErrorMessage(error, "I couldn't get a response right now. Please try again.")
      );
      return { status: "failed", error };
    } finally {
      activeSendAbortController.value = null;
      isSending.value = false;
    }
  };

  return {
    messages,
    newMessage,
    isSending,
    currentConversationId,
    activeSendAbortController,
    addMessage,
    resetSession,
    cancelSend,
    sendMessage,
    persistSession,
    restoreSession,
    clearStoredSession,
  };
};
