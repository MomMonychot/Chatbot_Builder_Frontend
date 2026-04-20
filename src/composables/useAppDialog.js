/**
 * Purpose: Provide one shared alert/confirm API across the app.
 * Used by: views/composables calling useAppDialog().
 * Created for: Standardize all dialogs with SweetAlert2 + FSA theme.
 */
import { reactive, readonly } from "vue";
import Swal from "sweetalert2";
import { translate } from "../i18n";

const normalizeText = (value) => String(value ?? "").trim();

const defaultState = () => ({
  visible: false,
  title: translate("common.notice"),
  message: "",
  variant: "info",
  confirmText: translate("common.ok"),
  denyText: "",
  cancelText: translate("common.cancel"),
  showDeny: false,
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
    denyButton: "fsa-swal-deny",
    cancelButton: "fsa-swal-cancel",
  },
});

const buildDialogOptions = ({
  title = translate("common.notice"),
  message = "",
  variant = "info",
  confirmText = translate("common.ok"),
  denyText = "",
  cancelText = translate("common.cancel"),
  showDeny = false,
  showCancel = false,
} = {}) => ({
  title: normalizeText(title) || translate("common.notice"),
  text: normalizeText(message),
  icon: toSwalIcon(variant),
  confirmButtonText: normalizeText(confirmText) || translate("common.ok"),
  denyButtonText: normalizeText(denyText) || translate("common.otherOption"),
  cancelButtonText: normalizeText(cancelText) || translate("common.cancel"),
  showDenyButton: Boolean(showDeny),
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
    denyText: options.denyButtonText,
    cancelText: options.cancelButtonText,
    showDeny: options.showDenyButton,
    showCancel: options.showCancelButton,
  });

  try {
    return await swal.fire(options);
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
    showDeny: false,
    confirmText: options.confirmText || translate("common.ok"),
  });
};

const confirmDialog = async (message, options = {}) => {
  const result = await openDialog({
    ...options,
    message,
    showCancel: true,
    showDeny: false,
    confirmText: options.confirmText || translate("common.confirm"),
    cancelText: options.cancelText || translate("common.cancel"),
  });
  return Boolean(result?.isConfirmed);
};

const choiceDialog = async (message, options = {}) => {
  const result = await openDialog({
    ...options,
    message,
    showCancel: true,
    showDeny: true,
    confirmText: options.confirmText || translate("common.confirm"),
    denyText: options.denyText || translate("common.otherOption"),
    cancelText: options.cancelText || translate("common.cancel"),
  });
  if (result?.isConfirmed) {
    return "confirm";
  }
  if (result?.isDenied) {
    return "deny";
  }
  return "cancel";
};

const promptDialog = async (message, options = {}) => {
  const swalOptions = buildDialogOptions({
    ...options,
    message,
    showCancel: true,
    confirmText: options.confirmText || translate("common.ok"),
    cancelText: options.cancelText || translate("common.cancel"),
  });
  
  swalOptions.input = options.input || "text";
  swalOptions.inputValue = options.inputValue || "";
  swalOptions.inputPlaceholder = options.inputPlaceholder || "";

  Object.assign(dialogState, {
    visible: true,
    title: swalOptions.title,
    message: swalOptions.text,
    variant: normalizeVariant(options.variant || "info"),
    confirmText: swalOptions.confirmButtonText,
    cancelText: swalOptions.cancelButtonText,
    showCancel: true,
    showDeny: false,
    denyText: "",
  });

  try {
    const result = await swal.fire(swalOptions);
    return result.isConfirmed ? result.value : null;
  } finally {
    Object.assign(dialogState, defaultState());
  }
};

export const useAppDialog = () => ({
  dialogState: readonly(dialogState),
  alertDialog,
  confirmDialog,
  choiceDialog,
  promptDialog,
  closeDialog,
});
