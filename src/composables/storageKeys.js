/**
 * Purpose: Centralize storage keys shared across multiple views.
 * Used by: Chat, Training, Model, and DataList views.
 * Created for: Keep key names consistent and prevent string drift.
 */
export const CHAT_MODEL_SELECTION_STORAGE_KEY = "fsa:chat:model-selection";
export const MODEL_DETAIL_SNAPSHOT_STORAGE_KEY = "fsa:model:detail-snapshots";
export const RECENTLY_USED_MODELS_STORAGE_KEY = "fsa:training:recent-model-ids";
export const MODEL_PAGE_ACTIVE_TAB_STORAGE_KEY = "fsa:model:active-tab";
export const DATAFORM_ACTIVE_TAB_STORAGE_KEY = "fsa:dataform:active-tab";
export const DATASET_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY =
  "fsa:dataset:organization-tab";
export const TRAIN_MODEL_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY =
  "fsa:train-model:organization-tab";
export const MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY =
  "fsa:model-hosting:organization-tab";
export const getTrainingPageDraftStorageKey = (ownerKey = "default") =>
  `fsa:training:${String(ownerKey ?? "default").trim() || "default"}:page-draft:v1`;

export const getDataListStateStorageKey = (datasetName) =>
  `fsa:data-list:${String(datasetName ?? "").trim()}:state`;
