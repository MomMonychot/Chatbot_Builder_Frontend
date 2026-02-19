<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">Fintech Center of the Secretariat General of FSA</p>
      </div>
    </header>

    <div class="fsa-layout">
      <aside class="left-nav" aria-label="Primary Navigation">
        <div class="sidebar-top">
          <nav class="nav-list">
            <button
              v-for="item in navItems"
              :key="item.id"
              type="button"
              class="nav-item"
              :class="{ active: activeNavItem === item.id }"
              @click="goTo(item.id)"
            >
              <span class="nav-icon" v-html="item.icon" />
              <span class="nav-label">{{ item.label }}</span>
            </button>
          </nav>
        </div>

        <button type="button" class="login-btn">Log In</button>
      </aside>

      <main class="chat-stage">
        <div class="page-header chat-page-header">
          <h1>Chat</h1>
          <div class="chat-header-controls">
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
                <button
                  type="button"
                  class="history-close-btn"
                  aria-label="Close chat history"
                  @click="isHistoryPanelOpen = false"
                >
                  <i class="mdi mdi-close" aria-hidden="true" />
                </button>
              </header>

              <div class="history-panel-body">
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
                  <button
                    v-for="entry in chatHistoryItems"
                    :key="entry.id"
                    type="button"
                    class="history-item"
                    @click="applyHistoryConversation(entry)"
                  >
                    <span class="history-item-title">{{ entry.title }}</span>
                    <span v-if="entry.preview" class="history-item-preview">{{ entry.preview }}</span>
                    <span class="history-item-time">{{ entry.updatedAtLabel }}</span>
                  </button>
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
                type="submit"
                class="send-btn"
                :disabled="isSending || !newMessage.trim() || !selectedChatModelId"
                aria-label="Send message"
              >
                <span v-if="isSending" class="spinner" />
                <i v-else class="mdi mdi-arrow-right" aria-hidden="true" />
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

const router = useRouter();
const route = useRoute();

const navItems = [
  {
    id: "chat",
    label: "Chat",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.5997 2.37562 15.1116 3.04346 16.4525C3.22094 16.8088 3.28001 17.2161 3.17712 17.6006L2.58151 19.8267C2.32295 20.793 3.20701 21.677 4.17335 21.4185L6.39939 20.8229C6.78393 20.72 7.19121 20.7791 7.54753 20.9565C8.88837 21.6244 10.4003 22 12 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
  {
    id: "data",
    label: "Data",
    icon: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M56 16V48C56 52.42 45.25 56 32 56C18.75 56 8 52.42 8 48V16" stroke="currentColor" stroke-width="3.6"></path><path d="M56 16C56 20.42 45.25 24 32 24C18.75 24 8 20.42 8 16C8 11.58 18.75 8 32 8C45.25 8 56 11.58 56 16Z" stroke="currentColor" stroke-width="3.6"></path><path d="M56 32C56 36.42 45.25 40 32 40C18.75 40 8 36.42 8 32" stroke="currentColor" stroke-width="3.6"></path></svg>`,
  },
  {
    id: "training",
    label: "Training",
    icon: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M19 22V11M19 7V2M12 22V17M12 13V2M5 22V11M5 7V2M3 11H7M17 11H21M10 13H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  },
];

const messages = ref([]);
const newMessage = ref("");
const isSending = ref(false);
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
const historyLoadError = ref("");
const chatHistoryItems = ref([]);

const availableChatModels = ref([]);
const selectedModelFamily = ref("");
const selectedChatModelId = ref("");
const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
const MODEL_TYPE_SGD = "sgdclassifier";
const MODEL_TYPE_XLMR = "xlmr";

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

const activeNavItem = computed(() => {
  const segment = route.path.split("/")[1];
  return segment === "" ? "data" : segment;
});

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
      value: model.model_id,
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
      modelId: String(parsed.modelId ?? parsed.model_id ?? "").trim(),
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
    (model) => model.model_id === storedSelection.modelId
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

const apiBaseUrl = "https://welcome-bass-thankful.ngrok-free.app";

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
  ];

  for (const matcher of matchers) {
    const match = plainText.match(matcher);
    if (match?.[1]) {
      return match[1].replace(/\s+/g, " ").trim();
    }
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

  const urlParts = parseMessageParts(text).filter((part) => part.type === "link");
  for (const urlPart of urlParts) {
    const coordinatePair = extractCoordinatePairFromMapUrl(urlPart.href);
    if (coordinatePair) {
      return buildMapCard(coordinatePair.lat, coordinatePair.lng, urlPart.href);
    }
  }

  const firstMapLink = urlParts.find((part) => isMapLikeUrl(part.href));
  if (firstMapLink) {
    const addressHint = extractAddressHintFromText(text);
    if (addressHint) {
      return buildAddressMapCard(addressHint, firstMapLink.href);
    }

    return buildMapLinkCard(firstMapLink.href, deriveMapLabelFromUrl(firstMapLink.href));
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
  if (!Array.isArray(rawMessages)) {
    return [];
  }

  return rawMessages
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

  return parsed.toLocaleString();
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

    const preview = messages[0]?.text
      || String(entry?.preview ?? entry?.last_message ?? "").trim();

    const timestamp =
      entry?.updated_at
      ?? entry?.updatedAt
      ?? entry?.timestamp
      ?? entry?.created_at
      ?? entry?.createdAt
      ?? "";

    return {
      id: String(entry?.id ?? entry?.conversation_id ?? entry?.session_id ?? `history-${index}`),
      title:
        String(
          entry?.title
          ?? entry?.name
          ?? entry?.conversation_name
          ?? preview
          ?? ""
        ).trim() || `Conversation ${index + 1}`,
      preview,
      updatedAtRaw: timestamp,
      updatedAtLabel: formatHistoryTimestamp(timestamp),
      messages,
    };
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
  for (const resolveEndpoint of historyDetailEndpoints) {
    try {
      const response = await axios.get(
        `${apiBaseUrl}${resolveEndpoint(historyId)}`,
        apiRequestConfig
      );

      const normalized = normalizeHistoryItems(response.data);
      if (normalized.length > 0 && normalized[0].messages.length > 0) {
        return normalized[0].messages;
      }

      return normalizeHistoryMessages(
        response?.data?.messages
        ?? response?.data?.chat_history
        ?? response?.data?.data?.messages
      );
    } catch (error) {
      const status = error?.response?.status;
      if (status === 404 || status === 405) {
        continue;
      }
      throw error;
    }
  }
  return [];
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
    chatHistoryItems.value = sortHistoryItems(items);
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
    return;
  }
  await openHistoryPanel();
};

const applyHistoryConversation = async (entry) => {
  if (!entry) {
    return;
  }

  let historyMessages = entry.messages;
  if (!historyMessages || historyMessages.length === 0) {
    try {
      historyMessages = await fetchHistoryDetailMessages(entry.id);
    } catch (error) {
      console.error("Failed to load history conversation details:", error);
      historyLoadError.value = "Could not load selected conversation.";
      return;
    }
  }

  if (!Array.isArray(historyMessages) || historyMessages.length === 0) {
    historyLoadError.value = "Selected history has no messages yet.";
    return;
  }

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
  scrollToBottom();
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
  }
};

const PROMPT_INPUT_MAX_HEIGHT = 132;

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

const scrollToBottom = async () => {
  await nextTick();
  if (chatMessagesContainerRef.value) {
    chatMessagesContainerRef.value.scrollTop =
      chatMessagesContainerRef.value.scrollHeight;
  }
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
  scrollToBottom();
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

const goTo = (itemId) => {
  if (itemId === "data") {
    router.push("/");
    return;
  }
  router.push(`/${itemId}`);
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

  try {
    const response = await axios.post(
      `${apiBaseUrl}/chatbot/handle-chat-request/`,
      {
        model_id: selectedChatModelId.value,
        query,
      },
      apiRequestConfig
    );
    const assistantText = response.data?.response || "No response returned.";
    addMessage("assistant", assistantText, {
      map: extractMapDataFromPayload(response.data, assistantText),
    });
  } catch (error) {
    console.error("Chat request failed:", error);
    addMessage("assistant", "I couldn't get a response right now. Please try again.");
  } finally {
    isSending.value = false;
  }
};

onMounted(async () => {
  document.addEventListener("click", handleDocumentClick);
  try {
    const response = await axios.get(
      `${apiBaseUrl}/models/?fetch_full=false`,
      apiRequestConfig
    );
    availableChatModels.value = response.data || [];
  } catch (error) {
    console.error("Failed to load models:", error);
  }
  restoreChatModelSelection();
  nextTick(autoResizePromptInput);
});

onUnmounted(() => {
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

.history-trigger:hover,
.history-trigger.open {
  background: #ecfdf3;
  border-color: #86efac;
  color: #166534;
}

.history-trigger:hover i,
.history-trigger.open i {
  color: #15803d;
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
  width: 100%;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 10px;
  padding: 0.6rem 0.65rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  cursor: pointer;
}

.history-item:hover {
  background: #f9fafb;
  border-color: #cbd5e1;
}

.history-item-title {
  font-size: 0.92rem;
  color: #111827;
  font-weight: 600;
  line-height: 1.25;
}

.history-item-preview {
  font-size: 0.82rem;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-item-time {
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
  padding: 0 1.25rem;
  min-height: 42px;
  line-height: 1;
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
    grid-template-columns: 1fr;
    align-items: flex-start;
  }

  .header-brand {
    width: 100%;
    justify-content: flex-start;
  }

  .top-controls {
    width: 100%;
    justify-content: flex-start;
    margin-left: 0;
    overflow-x: auto;
    padding-bottom: 2px;
  }

  .header-title {
    max-width: 100%;
  }

  .trigger-text {
    max-width: 160px;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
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
    width: 68px;
    height: 68px;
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
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-start;
  }

  .chat-header-controls,
  .version-controls {
    width: 100%;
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
</style>
