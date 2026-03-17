/**
 * Purpose: Centralize storage keys shared across multiple views.
 * Used by: Chat, Training, Model, and DataList views.
 * Created for: Keep key names consistent and prevent string drift.
 */
export const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
export const MODEL_DETAIL_SNAPSHOT_STORAGE_KEY = "fsa:model:detail-snapshots";
export const TRAINING_JOBS_STORAGE_KEY = "fsa:training:jobs";
export const RECENTLY_USED_MODELS_STORAGE_KEY = "fsa:training:recent-model-ids";

export const getDataListStateStorageKey = (datasetName) =>
  `fsa:data-list:${String(datasetName ?? "").trim()}:state`;
