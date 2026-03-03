import axios from "axios";

const historyListEndpoints = [
  "/chatbot/history/",
  "/chatbot/chat-history/",
  "/chatbot/conversations/",
];

const historyDeleteEndpoints = [
  (historyId) => `/chatbot/history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/chat-history/${encodeURIComponent(historyId)}/`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/history`,
  (historyId) => `/chatbot/conversations/${encodeURIComponent(historyId)}/`,
];

const historyDeleteByModelEndpoints = [
  (modelId) => `/chatbot/history/by-model/${encodeURIComponent(modelId)}/`,
  (modelId) => `/chatbot/chat-history/by-model/${encodeURIComponent(modelId)}/`,
  (modelId) => `/chatbot/conversations/by-model/${encodeURIComponent(modelId)}/`,
  () => `/chatbot/history/`,
  () => `/chatbot/chat-history/`,
  () => `/chatbot/conversations/`,
];

const apiRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

const toModelIdString = (rawValue) => String(rawValue ?? "").trim();

const toHistoryIdString = (entry, index) =>
  String(
    entry?.id ?? entry?.conversation_id ?? entry?.session_id ?? `history-${index}`
  ).trim();

const extractHistoryModelId = (entry) =>
  toModelIdString(
    entry?.model_id ??
      entry?.modelId ??
      entry?.model?.model_id ??
      entry?.conversation?.model_id ??
      entry?.conversation?.model?.model_id ??
      entry?.data?.model_id ??
      entry?.data?.model?.model_id
  );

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

  return rawList
    .map((entry, index) => ({
      id: toHistoryIdString(entry, index),
      modelId: extractHistoryModelId(entry),
    }))
    .filter((entry) => entry.id);
};

const fetchHistoryItems = async (apiBaseUrl) => {
  for (const endpoint of historyListEndpoints) {
    try {
      const response = await axios.get(`${apiBaseUrl}${endpoint}`, apiRequestConfig);
      return normalizeHistoryItems(response.data);
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return null;
};

const deleteHistoryById = async (apiBaseUrl, historyId) => {
  const normalizedHistoryId = String(historyId ?? "").trim();
  if (!normalizedHistoryId) {
    return false;
  }

  for (const resolveEndpoint of historyDeleteEndpoints) {
    try {
      await axios.delete(
        `${apiBaseUrl}${resolveEndpoint(normalizedHistoryId)}`,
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

export async function purgeChatHistoryForModel(apiBaseUrl, rawModelId) {
  const modelId = toModelIdString(rawModelId);
  if (!modelId) {
    return 0;
  }

  for (const resolveEndpoint of historyDeleteByModelEndpoints) {
    try {
      await axios.delete(`${apiBaseUrl}${resolveEndpoint(modelId)}`, {
        ...apiRequestConfig,
        params: {
          model_id: modelId,
          modelId,
        },
      });
      return 0;
    } catch (error) {
      const status = Number(error?.response?.status ?? 0);
      if (status === 404 || status === 405 || status === 422) {
        continue;
      }
      // Keep fallback behavior even if a dedicated endpoint fails unexpectedly.
    }
  }

  const historyItems = await fetchHistoryItems(apiBaseUrl);
  if (!Array.isArray(historyItems) || historyItems.length === 0) {
    return 0;
  }

  const targets = historyItems.filter((entry) => entry.modelId === modelId);
  if (targets.length === 0) {
    return 0;
  }

  let deletedCount = 0;
  for (const target of targets) {
    try {
      const deleted = await deleteHistoryById(apiBaseUrl, target.id);
      if (deleted) {
        deletedCount += 1;
      }
    } catch {
      // Continue deleting remaining entries.
    }
  }

  return deletedCount;
}
