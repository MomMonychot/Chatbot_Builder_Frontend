/**
 * Purpose: Normalize chat message text and parse links/map payloads.
 * Used by: Chat view + chat message renderer flow.
 * Created for: Keep Chat.vue focused on page state instead of text/map parsing internals.
 */
// URL_MATCH_REGEX: Detect plain URLs/domains in assistant text for link parsing.
const URL_MATCH_REGEX =
  /(?:https?:\/\/|www\.)[^\s<>"'`]+|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"'`]*)?/gi;

// MAP_HOST_HINTS: Providers treated as map links for map-card extraction.
const MAP_HOST_HINTS = [
  "google.",
  "maps.app.goo.gl",
  "openstreetmap.org",
  "bing.com/maps",
  "maps.apple.com",
];

// clamp: Keep numeric values inside a safe range.
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// toFiniteNumber: Parse numeric-like input and reject NaN/infinite values.
const toFiniteNumber = (rawValue) => {
  const parsed = Number.parseFloat(String(rawValue ?? ""));
  return Number.isFinite(parsed) ? parsed : null;
};

// trimTrailingUrlPunctuation: Remove punctuation around URL tokens without losing it in output text.
const trimTrailingUrlPunctuation = (rawUrl) => {
  let candidate = rawUrl;
  let trailing = "";

  while (candidate && /[.,!?;:)\]]$/.test(candidate)) {
    trailing = candidate.slice(-1) + trailing;
    candidate = candidate.slice(0, -1);
  }

  return { candidate, trailing };
};

// toSafeHttpUrl: Normalize URL strings and only allow http/https protocols.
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

// isValidCoordinatePair: Strict latitude/longitude bounds validation.
const isValidCoordinatePair = (lat, lng) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  lat >= -90 &&
  lat <= 90 &&
  lng >= -180 &&
  lng <= 180;

// isZeroCoordinatePair: Guard against placeholder 0,0 coordinates.
const isZeroCoordinatePair = (lat, lng) =>
  Number.isFinite(lat) &&
  Number.isFinite(lng) &&
  Math.abs(lat) < 0.000001 &&
  Math.abs(lng) < 0.000001;

// isUsableCoordinatePair: Accept only valid and non-zero coordinates.
const isUsableCoordinatePair = (lat, lng) =>
  isValidCoordinatePair(lat, lng) && !isZeroCoordinatePair(lat, lng);

// isMapLikeUrl: Identify URLs from supported map providers.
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

// asMapUrl: Return validated map URL or empty string when invalid/non-map.
const asMapUrl = (rawUrl) => {
  const safeUrl = toSafeHttpUrl(rawUrl);
  return safeUrl && isMapLikeUrl(safeUrl) ? safeUrl : "";
};

// pickFirstMapUrl: Resolve first usable map link from ordered candidates.
const pickFirstMapUrl = (...candidates) => {
  for (const candidate of candidates) {
    const mapUrl = asMapUrl(candidate);
    if (mapUrl) {
      return mapUrl;
    }
  }
  return "";
};

// findMapUrlInNode: Shallow-recursive payload scan for nested map links.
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

// buildMapCard: Create map card payload from coordinates.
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

// buildMapLinkCard: Create link-only map card when coordinates are unavailable.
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

// buildAddressMapCard: Convert free-text address into embeddable/open map links.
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

// buildPersistedMapCard: Reuse already-resolved map payload (embed/open URLs + optional coordinates).
const buildPersistedMapCard = (rawMap) => {
  if (!rawMap || typeof rawMap !== "object") {
    return null;
  }

  const lat =
    toFiniteNumber(rawMap.lat) ??
    toFiniteNumber(rawMap.latitude) ??
    toFiniteNumber(rawMap.y);
  const lng =
    toFiniteNumber(rawMap.lng) ??
    toFiniteNumber(rawMap.lon) ??
    toFiniteNumber(rawMap.long) ??
    toFiniteNumber(rawMap.longitude) ??
    toFiniteNumber(rawMap.x);

  const embedUrl = toSafeHttpUrl(
    rawMap.embedUrl ??
      rawMap.embed_url ??
      rawMap.embed ??
      rawMap.iframeUrl ??
      rawMap.iframe_url ??
      rawMap.embedLink ??
      rawMap.embed_link ??
      ""
  );

  const openUrl = toSafeHttpUrl(
    rawMap.openUrl ??
      rawMap.open_url ??
      rawMap.open ??
      rawMap.url ??
      rawMap.href ??
      rawMap.map_url ??
      rawMap.mapUrl ??
      rawMap.map_link ??
      rawMap.mapLink ??
      rawMap.maps_url ??
      rawMap.mapsUrl ??
      rawMap.location_url ??
      rawMap.locationUrl ??
      rawMap.google_map_url ??
      rawMap.googleMapUrl ??
      rawMap.link ??
      ""
  );

  const label = String(rawMap.label ?? rawMap.title ?? "").trim();

  if (isUsableCoordinatePair(lat, lng)) {
    const mapCard = buildMapCard(lat, lng, openUrl || "");
    if (!mapCard) {
      return null;
    }
    if (embedUrl) {
      mapCard.embedUrl = embedUrl;
    }
    if (openUrl) {
      mapCard.openUrl = openUrl;
    }
    if (label) {
      mapCard.label = label;
    }
    return mapCard;
  }

  if (embedUrl || openUrl) {
    const preferredOpenUrl = openUrl || embedUrl;
    return {
      lat: null,
      lng: null,
      label: label || deriveMapLabelFromUrl(preferredOpenUrl),
      embedUrl,
      openUrl: preferredOpenUrl,
    };
  }

  return null;
};

// deriveMapLabelFromUrl: Build readable label from provider URL/query/path.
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

// normalizeSender: Canonicalize sender values to `assistant` or `user`.
export const normalizeSender = (rawSender) => {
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

// normalizeAssistantMessageText: Decode/sanitize html-rich backend replies for plain display.
export const normalizeAssistantMessageText = (rawText) => {
  const source = String(rawText ?? "").trim();
  if (!source) {
    return "";
  }

  const RAW_HTML_TAG_REGEX = /<\s*\/?\s*[a-z][^>]*>/i;
  const ENCODED_HTML_TAG_REGEX = /&lt;\s*\/?\s*[a-z][\s\S]*?&gt;/i;

  const hasRawHtml = RAW_HTML_TAG_REGEX.test(source);
  const hasEncodedHtml = ENCODED_HTML_TAG_REGEX.test(source);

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

// parseMessageParts: Split text into renderable parts (plain text + safe links).
export const parseMessageParts = (rawText) => {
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

// extractAddressHintFromText: Extract likely address fragments from multilingual response text.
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

  const hasKeyword = genericLocationKeywords.some((pattern) => pattern.test(plainText));
  const hasDelimiter = plainText.includes(",");

  if (hasKeyword && hasDelimiter && plainText.length <= 220) {
    return plainText;
  }

  return "";
};

// extractCoordinatePairFromText: Parse first `lat,lng` pair found in free text.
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

// extractCoordinatePairFromMapUrl: Parse coordinates from map URLs/query/hash/path patterns.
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

// extractMapDataFromText: Build best map representation directly from message text.
export const extractMapDataFromText = (rawText) => {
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

// extractMapDataFromPayload: Build map card from structured payload, fallback to text analysis.
export const extractMapDataFromPayload = (rawPayload, fallbackText = "") => {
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
    const persistedMapCard = buildPersistedMapCard(mapLike);
    if (persistedMapCard) {
      return persistedMapCard;
    }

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
