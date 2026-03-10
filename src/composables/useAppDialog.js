/**
 * Purpose: Store and expose shared dialog open/confirm/close behavior.
 * Used by: src/components/AppDialogHost.vue and calling pages/composables.
 * Created for: Replace native alerts with consistent, promise-based dialogs.
 */
import { reactive, readonly } from "vue";

const defaultState = () => ({
  visible: false,
  title: "Notice",
  message: "",
  variant: "info",
  confirmText: "OK",
  cancelText: "Cancel",
  showCancel: false,
});

const dialogState = reactive(defaultState());
let pendingResolver = null;

const normalizeText = (value) => String(value ?? "").trim();

const resolvePending = (accepted) => {
  if (typeof pendingResolver === "function") {
    pendingResolver(Boolean(accepted));
  }
  pendingResolver = null;
};

const openDialog = ({
  title = "Notice",
  message = "",
  variant = "info",
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
} = {}) => {
  // Ensure only one dialog is active at a time.
  if (pendingResolver) {
    resolvePending(false);
  }

  Object.assign(dialogState, {
    visible: true,
    title: normalizeText(title) || "Notice",
    message: normalizeText(message),
    variant: normalizeText(variant).toLowerCase() || "info",
    confirmText: normalizeText(confirmText) || "OK",
    cancelText: normalizeText(cancelText) || "Cancel",
    showCancel: Boolean(showCancel),
  });

  return new Promise((resolve) => {
    pendingResolver = resolve;
  });
};

const closeDialog = (accepted = false) => {
  if (!dialogState.visible && !pendingResolver) {
    return;
  }

  dialogState.visible = false;
  resolvePending(accepted);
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

