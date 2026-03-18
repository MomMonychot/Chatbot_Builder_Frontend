/**
 * Purpose: Shared chat-history formatting and title/id normalization helpers.
 * Used by: Chat history panel rendering + rename/title cleanup flow.
 * Created for: Keep history parsing/sorting logic out of Chat.vue.
 */
// formatHistoryTimestamp: Convert backend timestamp to friendly local string for history list UI.
export const formatHistoryTimestamp = (rawTimestamp) => {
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

// UUID_LIKE_PATTERN: Detect UUID-like ids so they are not shown as chat titles.
const UUID_LIKE_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Heuristics to avoid showing raw conversation ids as user-facing titles.
export const looksLikeConversationId = (value, conversationId = "") => {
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

// sanitizeHistoryTitle: Drop technical ids and keep only user-friendly titles.
export const sanitizeHistoryTitle = (rawTitle, conversationId = "") => {
  const normalized = String(rawTitle ?? "").trim().replace(/\s+/g, " ");
  if (!normalized || looksLikeConversationId(normalized, conversationId)) {
    return "";
  }
  return normalized;
};

// Most-recent-first ordering for history list panel.
export const sortHistoryItems = (items) =>
  [...items].sort((a, b) => {
    const aTime = new Date(a.updatedAtRaw || "").getTime();
    const bTime = new Date(b.updatedAtRaw || "").getTime();
    const safeATime = Number.isNaN(aTime) ? 0 : aTime;
    const safeBTime = Number.isNaN(bTime) ? 0 : bTime;
    return safeBTime - safeATime;
  });

// Stable id generation prevents duplicate key warnings when history is reloaded.
// buildHistoryMessageStableId: Generate deterministic keys for rendered history messages.
export const buildHistoryMessageStableId = (conversationId, message, index) => {
  const baseConversation = String(conversationId || "history").trim() || "history";
  const sender = String(message?.sender || "unknown")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_");
  const stamp = String(
    message?.timestamp ?? message?.created_at ?? message?.time ?? ""
  )
    .trim()
    .replace(/[^0-9a-zA-Z:_-]+/g, "_");
  const textSeed = String(message?.text || "")
    .trim()
    .slice(0, 42)
    .replace(/\s+/g, "_")
    .replace(/[^0-9a-zA-Z_-]+/g, "");
  const suffix = stamp || textSeed || String(index);
  return `${baseConversation}-${index}-${sender}-${suffix}`;
};
