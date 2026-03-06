/**
 * Purpose: Manage training progress state, timers, and popup transitions.
 * Used by: src/views/Training.vue
 * Created for: Separate async training lifecycle logic from page template.
 */
import { computed, onUnmounted, ref } from "vue";

export const useTrainingFlow = () => {
  const trainingStatusPollerId = ref(null);
  const trainingElapsedTimerId = ref(null);
  const trainingProgressPopup = ref({
    visible: false,
    state: "idle",
    stage: "",
    progress: null,
    modelName: "",
    datasetName: "",
    taskId: "",
    startedAt: 0,
    elapsedSeconds: 0,
  });

  const trainingProgressIsActive = computed(() =>
    ["starting", "pending", "running", "canceling"].includes(trainingProgressPopup.value.state)
  );

  const trainingProgressIsCanceling = computed(() =>
    trainingProgressPopup.value.state === "canceling"
  );

  const trainingProgressIsCanceled = computed(() =>
    ["canceled", "revoked"].includes(trainingProgressPopup.value.state)
  );

  const trainingProgressTitle = computed(() => {
    const state = trainingProgressPopup.value.state;
    if (state === "success") {
      return "Training Completed";
    }
    if (trainingProgressIsCanceling.value) {
      return "Canceling Training";
    }
    if (trainingProgressIsCanceled.value) {
      return "Training Canceled";
    }
    if (state === "failure" || state === "error") {
      return "Training Failed";
    }
    return "Training In Progress";
  });

  const trainingProgressToneClass = computed(() => {
    const state = trainingProgressPopup.value.state;
    if (state === "success") {
      return "success";
    }
    if (trainingProgressIsCanceling.value || trainingProgressIsCanceled.value) {
      return "warning";
    }
    if (state === "failure" || state === "error") {
      return "error";
    }
    return "info";
  });

  const trainingProgressHasError = computed(() =>
    ["failure", "error"].includes(trainingProgressPopup.value.state)
  );

  const trainingProgressActiveStepIndex = computed(() => {
    const state = trainingProgressPopup.value.state;
    if (
      state === "success" ||
      state === "failure" ||
      state === "error" ||
      trainingProgressIsCanceled.value
    ) {
      return 3;
    }
    if (state === "running" || state === "canceling") {
      return 2;
    }
    if (state === "pending") {
      return 1;
    }
    return 0;
  });

  const trainingProgressStepItems = computed(() => {
    const labels = [
      "Request",
      "Queue",
      "Train",
      trainingProgressIsCanceled.value
        ? "Canceled"
        : trainingProgressHasError.value
          ? "Failed"
          : "Done",
    ];

    const activeIndex = trainingProgressActiveStepIndex.value;
    const isSuccess = trainingProgressPopup.value.state === "success";

    return labels.map((label, index) => {
      let status = "pending";
      if (isSuccess) {
        status = "complete";
      } else if (trainingProgressHasError.value) {
        if (index < activeIndex) {
          status = "complete";
        } else if (index === activeIndex) {
          status = "error";
        }
      } else if (trainingProgressIsCanceled.value) {
        if (index < activeIndex) {
          status = "complete";
        } else if (index === activeIndex) {
          status = "warning";
        }
      } else {
        if (index < activeIndex) {
          status = "complete";
        } else if (index === activeIndex) {
          status = "active";
        }
      }

      return {
        label,
        status,
      };
    });
  });

  const trainingProgressStepLineWidth = computed(() => {
    const totalSteps = trainingProgressStepItems.value.length;
    if (totalSteps <= 1) {
      return 0;
    }

    if (
      trainingProgressPopup.value.state === "success" ||
      trainingProgressHasError.value ||
      trainingProgressIsCanceled.value
    ) {
      return 100;
    }

    const backendPercent = Number(trainingProgressPopup.value.progress);
    if (Number.isFinite(backendPercent) && backendPercent >= 0) {
      return Math.max(0, Math.min(100, Math.round(backendPercent)));
    }

    const ratio = trainingProgressActiveStepIndex.value / (totalSteps - 1);
    return Math.max(0, Math.min(100, Math.round(ratio * 100)));
  });

  const trainingElapsedLabel = computed(() => {
    const totalSeconds = Number(trainingProgressPopup.value.elapsedSeconds ?? 0);
    const safeSeconds = Number.isFinite(totalSeconds) && totalSeconds >= 0 ? totalSeconds : 0;
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);
    const seconds = safeSeconds % 60;

    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
        seconds
      ).padStart(2, "0")}`;
    }
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  });

  const stopTrainingStatusPolling = () => {
    if (trainingStatusPollerId.value) {
      clearInterval(trainingStatusPollerId.value);
      trainingStatusPollerId.value = null;
    }
  };

  const startTrainingElapsedTimer = () => {
    if (trainingElapsedTimerId.value) {
      clearInterval(trainingElapsedTimerId.value);
    }
    trainingElapsedTimerId.value = setInterval(() => {
      if (!trainingProgressPopup.value.startedAt) {
        trainingProgressPopup.value.elapsedSeconds = 0;
        return;
      }
      trainingProgressPopup.value.elapsedSeconds = Math.max(
        0,
        Math.floor((Date.now() - trainingProgressPopup.value.startedAt) / 1000)
      );
    }, 1000);
  };

  const stopTrainingElapsedTimer = () => {
    if (trainingElapsedTimerId.value) {
      clearInterval(trainingElapsedTimerId.value);
      trainingElapsedTimerId.value = null;
    }
  };

  const resetTrainingProgressPopup = () => {
    trainingProgressPopup.value = {
      visible: false,
      state: "idle",
      stage: "",
      progress: null,
      modelName: "",
      datasetName: "",
      taskId: "",
      startedAt: 0,
      elapsedSeconds: 0,
    };
  };

  const startTrainingProgressPopup = (session) => {
    trainingProgressPopup.value.visible = true;
    trainingProgressPopup.value.state = "starting";
    trainingProgressPopup.value.stage = "Submitting training request...";
    trainingProgressPopup.value.progress = 3;
    trainingProgressPopup.value.modelName = String(session?.modelName ?? "");
    trainingProgressPopup.value.datasetName = String(session?.datasetName ?? "");
    trainingProgressPopup.value.taskId = "";
    trainingProgressPopup.value.startedAt = Date.now();
    trainingProgressPopup.value.elapsedSeconds = 0;
    startTrainingElapsedTimer();
  };

  const updateTrainingProgress = (
    stage,
    state = trainingProgressPopup.value.state,
    progress = trainingProgressPopup.value.progress
  ) => {
    trainingProgressPopup.value.stage = stage;
    trainingProgressPopup.value.state = state;
    const safeProgress = Number(progress);
    if (Number.isFinite(safeProgress)) {
      trainingProgressPopup.value.progress = Math.max(0, Math.min(100, Math.round(safeProgress)));
    }
  };

  const finalizeTrainingProgress = (
    stage,
    state,
    progress = trainingProgressPopup.value.progress
  ) => {
    trainingProgressPopup.value.stage = stage;
    trainingProgressPopup.value.state = state;
    const safeProgress = Number(progress);
    trainingProgressPopup.value.progress = Number.isFinite(safeProgress)
      ? Math.max(0, Math.min(100, Math.round(safeProgress)))
      : trainingProgressPopup.value.progress;
    trainingProgressPopup.value.visible = true;
    stopTrainingElapsedTimer();
  };

  const hideTrainingProgressPopup = () => {
    trainingProgressPopup.value.visible = false;
  };

  const showTrainingProgressPopup = () => {
    if (!trainingProgressPopup.value.stage) {
      return;
    }
    trainingProgressPopup.value.visible = true;
  };

  const closeTrainingProgressPopup = () => {
    if (trainingProgressIsActive.value) {
      hideTrainingProgressPopup();
      return;
    }
    resetTrainingProgressPopup();
  };

  const handleTrainingProgressOverlayClick = () => {
    if (trainingProgressIsActive.value) {
      hideTrainingProgressPopup();
      return;
    }
    closeTrainingProgressPopup();
  };

  onUnmounted(() => {
    stopTrainingStatusPolling();
    stopTrainingElapsedTimer();
  });

  return {
    trainingProgressPopup,
    trainingStatusPollerId,
    trainingProgressIsActive,
    trainingProgressIsCanceling,
    trainingProgressIsCanceled,
    trainingProgressTitle,
    trainingProgressToneClass,
    trainingProgressHasError,
    trainingProgressStepItems,
    trainingProgressStepLineWidth,
    trainingElapsedLabel,
    resetTrainingProgressPopup,
    stopTrainingStatusPolling,
    startTrainingProgressPopup,
    updateTrainingProgress,
    finalizeTrainingProgress,
    hideTrainingProgressPopup,
    showTrainingProgressPopup,
    closeTrainingProgressPopup,
    handleTrainingProgressOverlayClick,
  };
};
