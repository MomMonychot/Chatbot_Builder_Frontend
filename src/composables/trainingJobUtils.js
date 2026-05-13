/**
 * Purpose: Shared helpers for training job state, progress, and timeline formatting.
 * Used by: Training view.
 * Created for: Reduce Training.vue size and keep training-job behavior consistent.
 */
import { translate as t } from "../i18n";
export const TRAINING_ACTIVE_STATES = new Set([
  "starting",
  "pending",
  "running",
  "canceling",
]);

export const TRAINING_TERMINAL_STATES = new Set([
  "success",
  "failure",
  "error",
  "canceled",
  "revoked",
]);

export const getJobStepItems = (job) => {
  const state = String(job?.state || "").toLowerCase();
  const isCanceled = ["canceled", "revoked"].includes(state);
  const hasError = ["failure", "error"].includes(state);
  const labels = [
    t("trainModelPage.steps.request"),
    t("trainModelPage.steps.queue"),
    t("trainModelPage.steps.train"),
    isCanceled
      ? t("trainModelPage.steps.canceled")
      : hasError
        ? t("trainModelPage.steps.failed")
        : t("trainModelPage.steps.done"),
  ];

  const activeIndex =
    state === "success" || isCanceled || hasError
      ? 3
      : state === "running" || state === "canceling"
        ? 2
        : state === "pending"
          ? 1
          : 0;

  return labels.map((label, index) => {
    let status = "pending";
    if (state === "success") {
      status = "complete";
    } else if (hasError) {
      status = index < activeIndex ? "complete" : index === activeIndex ? "error" : "pending";
    } else if (isCanceled) {
      status = index < activeIndex ? "complete" : index === activeIndex ? "warning" : "pending";
    } else {
      status = index < activeIndex ? "complete" : index === activeIndex ? "active" : "pending";
    }
    return { label, status };
  });
};

export const getJobStepLineWidth = (job) => {
  const progress = Number(job?.progress);
  if (Number.isFinite(progress) && progress >= 0) {
    return Math.max(0, Math.min(100, Math.round(progress)));
  }

  const stepItems = getJobStepItems(job);
  const totalSteps = stepItems.length;
  if (totalSteps <= 1) return 0;

  const activeIndex = stepItems.findIndex((step) =>
    ["active", "error", "warning"].includes(step.status)
  );
  const safeIndex = activeIndex < 0 ? 0 : activeIndex;
  return Math.round((safeIndex / (totalSteps - 1)) * 100);
};

export const getJobStepperToneClass = (job) => {
  const state = String(job?.state || "").toLowerCase();
  if (["failure", "error"].includes(state)) return "error";
  if (["canceling", "canceled", "revoked"].includes(state)) return "warning";
  return "";
};

export const getJobStateLabel = (state) => {
  const key = String(state || "").toLowerCase();
  if (key === "starting") return t("trainModelPage.jobStates.starting");
  if (key === "pending") return t("trainModelPage.jobStates.queued");
  if (key === "running") return t("trainModelPage.jobStates.running");
  if (key === "success") return t("trainModelPage.jobStates.completed");
  if (key === "canceling") return t("trainModelPage.jobStates.canceling");
  if (key === "canceled" || key === "revoked")
    return t("trainModelPage.jobStates.canceled");
  if (key === "failure" || key === "error")
    return t("trainModelPage.jobStates.failed");
  return t("trainModelPage.jobStates.unknown");
};

export const shouldShowInlineJobStage = (job) => {
  const state = String(job?.state || "").toLowerCase();
  return state === "starting" || state === "pending" || state === "running" || state === "canceling";
};

export const formatJobStage = (job) => {
  const state = String(job?.state || "").toLowerCase();
  const raw = String(job?.stage || "").trim();

  if (!raw) {
    if (state === "success") return t("trainModelPage.stages.completed");
    if (state === "pending" || state === "starting")
      return t("trainModelPage.stages.waitingWorker");
    if (state === "running") return t("trainModelPage.stages.inProgress");
    if (state === "canceling")
      return t("trainModelPage.stages.cancelRequestedShort");
    if (state === "canceled" || state === "revoked")
      return t("trainModelPage.stages.canceled");
    if (state === "failure" || state === "error")
      return t("trainModelPage.stages.failed");
    return "-";
  }

  const normalized = raw.replace(/\btraning\b/gi, "training").replace(/\s+/g, " ").trim();

  if (state === "success") {
    return t("trainModelPage.stages.completed");
  }
  return normalized;
};

export const isTrainingJobActive = (job) =>
  TRAINING_ACTIVE_STATES.has(String(job?.state || ""));

export const normalizeJobProgress = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.min(100, Math.round(parsed)));
};

export const formatJobProgress = (value) => {
  if (!Number.isFinite(Number(value))) return "-";
  return `${normalizeJobProgress(value)}%`;
};

export const formatElapsedLabel = (seconds) => {
  const safeSeconds = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
      secs
    ).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export const formatJobStart = (timestamp) => {
  if (!timestamp) return "-";
  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return "-";
  }
};

export const formatHistoryTime = (timestamp) => {
  if (!timestamp) return "-";
  try {
    return new Date(timestamp).toLocaleTimeString();
  } catch {
    return "-";
  }
};
