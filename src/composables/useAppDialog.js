/**
 * Purpose: Provide one shared alert/confirm API across the app.
 * Used by: views/composables calling useAppDialog().
 * Created for: Standardize all dialogs with SweetAlert2 + FSA theme.
 */
import { reactive, readonly } from "vue";
import Swal from "sweetalert2";

const normalizeText = (value) => String(value ?? "").trim();

const defaultState = () => ({
  visible: false,
  title: "Notice",
  message: "",
  variant: "info",
  confirmText: "OK",
  cancelText: "Cancel",
  showCancel: false,
});

// Kept for compatibility with existing consumers like AppDialogHost.
const dialogState = reactive(defaultState());

const normalizeVariant = (value) => {
  const normalized = normalizeText(value).toLowerCase();
  if (["success", "warning", "error", "info", "question"].includes(normalized)) {
    return normalized;
  }
  if (normalized === "confirm") {
    return "question";
  }
  return "info";
};

const toSwalIcon = (variant) => {
  const normalizedVariant = normalizeVariant(variant);
  if (normalizedVariant === "question") {
    return "question";
  }
  return normalizedVariant;
};

const swal = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  allowEscapeKey: true,
  allowEnterKey: true,
  customClass: {
    popup: "fsa-swal-popup",
    title: "fsa-swal-title",
    htmlContainer: "fsa-swal-text",
    actions: "fsa-swal-actions",
    confirmButton: "fsa-swal-confirm",
    cancelButton: "fsa-swal-cancel",
  },
});

const buildDialogOptions = ({
  title = "Notice",
  message = "",
  variant = "info",
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
} = {}) => ({
  title: normalizeText(title) || "Notice",
  text: normalizeText(message),
  icon: toSwalIcon(variant),
  confirmButtonText: normalizeText(confirmText) || "OK",
  cancelButtonText: normalizeText(cancelText) || "Cancel",
  showCancelButton: Boolean(showCancel),
});

const openDialog = async (payload = {}) => {
  const options = buildDialogOptions(payload);
  Object.assign(dialogState, {
    visible: true,
    title: options.title,
    message: options.text,
    variant: normalizeVariant(payload.variant),
    confirmText: options.confirmButtonText,
    cancelText: options.cancelButtonText,
    showCancel: options.showCancelButton,
  });

  try {
    const result = await swal.fire(options);
    return Boolean(result?.isConfirmed);
  } finally {
    Object.assign(dialogState, defaultState());
  }
};

const closeDialog = () => {
  Swal.close();
  Object.assign(dialogState, defaultState());
};

const alertDialog = async (message, options = {}) => {
  await openDialog({
    ...options,
    message,
    showCancel: false,
    confirmText: options.confirmText || "OK",
  });
};

const confirmDialog = (message, options = {}) =>
  openDialog({
    ...options,
    message,
    showCancel: true,
    confirmText: options.confirmText || "Confirm",
    cancelText: options.cancelText || "Cancel",
  });

export const useAppDialog = () => ({
  dialogState: readonly(dialogState),
  alertDialog,
  confirmDialog,
  closeDialog,
});

