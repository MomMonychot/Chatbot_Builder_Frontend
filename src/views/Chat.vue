<template>
  <AppShell>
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

              <div
                class="history-panel-body"
                @scroll.passive="handleHistoryPanelScroll"
                @click="handleHistoryPanelBodyClick"
              >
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
            <ChatMessageList
              :messages="messages"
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
            placeholder="Ask me anything"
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
import { useChatSession } from "../composables/useChatSession";
import { useClickOutside } from "../composables/useClickOutside";
import { useAppDialog } from "../composables/useAppDialog";

const { alertDialog, confirmDialog } = useAppDialog();
const route = useRoute();
const router = useRouter();

const chatPromptComposerRef = ref(null);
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

const toModelIdString = (rawValue) => String(rawValue ?? "").trim();

const normalizeModelFamilyValue = (rawValue, defaultValue = "") =>
  normalizeModelTypeLoose(rawValue, { defaultValue });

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
  return getModelTypeLabel(selectedModelFamily.value, { loose: true });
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

  return normalizeModelFamilyValue(haystack, MODEL_TYPE_SGD);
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
  return getModelTypeLabel(normalizeModelFamilyValue(modelFamily), {
    loose: true,
    fallback: "",
  });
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
  const response = await fetchChatHistoryListApi();
  return normalizeHistoryItems(response.data);
};

const fetchHistoryDetailMessages = async (historyId) => {
  const response = await fetchChatHistoryDetailApi(historyId, {
    params: {
      limit: 100,
    },
  });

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
  const normalizedHistoryId = String(historyId ?? "").trim();
  if (!normalizedHistoryId) {
    return false;
  }

  await deleteChatHistoryByIdApi(normalizedHistoryId);
  return true;
};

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
    const sortedItems = sortHistoryItems(items);
    chatHistoryItems.value = await cleanupHistoryItemsForDeletedModels(sortedItems);
  } catch (error) {
    console.error("Failed to load chat history:", error);
    historyLoadError.value = getApiErrorMessage(error, "Could not load history from backend.");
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
    historyLoadError.value = getApiErrorMessage(error, "Could not rename the selected history.");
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
    id: `${resolvedConversationId || "history"}-${index}-${Math.random()}`,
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

useClickOutside(
  () => [modelDropdownRef],
  () => {
    isModelMenuOpen.value = false;
  }
);

useClickOutside(
  () => [versionDropdownRef],
  () => {
    isVersionMenuOpen.value = false;
  }
);

useClickOutside(
  () => [historyPanelRef, historyTriggerRef],
  () => {
    if (!isHistoryPanelOpen.value) {
      return;
    }
    isHistoryPanelOpen.value = false;
    openHistoryActionMenuId.value = "";
    cancelHistoryRename();
  }
);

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
  return addSessionMessage(sender, text, options);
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
  resetSession();
  await nextTick();
  autoResizePromptInput();
  refreshMessageAreaBottomState();
};

const cancelSendMessage = () => {
  cancelSend();
};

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
