/**
 * Purpose: Shared browser download helpers for file export/template flows.
 * Used by: Dataset, DataList, and export-related UI.
 * Created for: Remove duplicated file name parsing and blob download logic.
 */

export const sanitizeDownloadFileStem = (name) => {
  const normalized = String(name || "")
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return normalized || "dataset";
};

export const extractFileNameFromContentDisposition = (headerValue) => {
  const rawHeader = String(headerValue || "").trim();
  if (!rawHeader) {
    return "";
  }

  const utf8Match = rawHeader.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1]).replace(/^\"|\"$/g, "");
    } catch {
      return utf8Match[1].replace(/^\"|\"$/g, "");
    }
  }

  const basicMatch = rawHeader.match(/filename=([^;]+)/i);
  if (basicMatch?.[1]) {
    return basicMatch[1].trim().replace(/^\"|\"$/g, "");
  }

  return "";
};

export const triggerBrowserDownload = (fileName, payload, mimeType) => {
  const blob = new Blob([payload], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const downloadBlob = (blob, fileName, revokeDelayMs = 3000) => {
  if (!(blob instanceof Blob)) {
    return;
  }
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), Math.max(0, Number(revokeDelayMs) || 0));
};

export const getDatasetFileMimeType = (format) => {
  const normalized = String(format || "").trim().toLowerCase();
  if (normalized === "xlsx") {
    return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  }
  if (normalized === "csv") {
    return "text/csv;charset=utf-8";
  }
  return "application/json";
};
