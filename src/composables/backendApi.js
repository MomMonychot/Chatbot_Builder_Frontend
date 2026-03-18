/**
 * Purpose: Centralize frontend HTTP calls to backend endpoints.
 * Used by: Chat, Dataset, DataList, Dataform, Training, and Model views.
 * Created for: Remove direct axios calls from page components.
 */
import axios from "axios";
import { API_BASE_URL } from "../config/api";

// baseRequestConfig: Shared axios options applied to every backend call.
const baseRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

// buildRequestConfig: Merge base axios config with call-specific overrides.
const buildRequestConfig = (extraConfig = {}) => {
  const { headers: extraHeaders = {}, ...rest } = extraConfig;
  return {
    ...baseRequestConfig,
    ...rest,
    headers: {
      ...baseRequestConfig.headers,
      ...extraHeaders,
    },
  };
};

// encodeSegment: Encode route path segments safely.
const encodeSegment = (value) =>
  encodeURIComponent(String(value ?? "").trim());

// get: Thin axios GET wrapper with global base URL/config.
const get = (path, config = {}) =>
  axios.get(`${API_BASE_URL}${path}`, buildRequestConfig(config));

// post: Thin axios POST wrapper with global base URL/config.
const post = (path, payload, config = {}) =>
  axios.post(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

// patch: Thin axios PATCH wrapper with global base URL/config.
const patch = (path, payload, config = {}) =>
  axios.patch(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

// put: Thin axios PUT wrapper with global base URL/config.
const put = (path, payload, config = {}) =>
  axios.put(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

// del: Thin axios DELETE wrapper with global base URL/config.
const del = (path, config = {}) =>
  axios.delete(`${API_BASE_URL}${path}`, buildRequestConfig(config));

// fetchTrainingConfigDefaultsApi: Get backend default training configuration presets.
export const fetchTrainingConfigDefaultsApi = (config = {}) =>
  get("/train-intent/config/defaults", config);

// fetchTrainedModelsApi: Fetch lightweight model list for selectors/cards.
export const fetchTrainedModelsApi = (config = {}) =>
  get("/models/?fetch_full=false", {
    withCredentials: false,
    ...config,
  });

// fetchTrainedModelsFullApi: Fetch full model list with richer details.
export const fetchTrainedModelsFullApi = (config = {}) =>
  get("/models/?fetch_full=true", {
    withCredentials: false,
    ...config,
  });

// fetchDatasetsApi: Fetch dataset list for Dataset page.
export const fetchDatasetsApi = (config = {}) =>
  get("/datasets/", config);

// startTrainingApi: Start a new training job.
export const startTrainingApi = (payload) =>
  post("/train-intent/", payload);

// fetchTrainingStatusApi: Poll one training task status by task id.
export const fetchTrainingStatusApi = (taskId) =>
  get(`/train-intent/status/${encodeURIComponent(String(taskId || "").trim())}`);

// fetchTrainingJobsApi: Fetch training history/status table rows.
export const fetchTrainingJobsApi = (config = {}) =>
  get("/train-intent/jobs", config);

// cancelTrainingApi: Request cancellation of a running training task.
export const cancelTrainingApi = (taskId) =>
  post(`/train-intent/cancel/${encodeURIComponent(String(taskId || "").trim())}`, {});

// deleteTrainingJobApi: Remove one training history row by task id.
export const deleteTrainingJobApi = (taskId, config = {}) =>
  del(`/train-intent/jobs/${encodeURIComponent(String(taskId || "").trim())}`, config);

// clearTrainingJobsApi: Bulk-remove training history rows.
export const clearTrainingJobsApi = (completedOnly = false, config = {}) =>
  del("/train-intent/jobs", {
    ...config,
    params: {
      ...(config.params || {}),
      completed_only: completedOnly,
    },
  });

// deleteModelApi: Delete one trained model by model id.
export const deleteModelApi = (modelId) =>
  del(`/models/${encodeURIComponent(String(modelId || "").trim())}/`);

// fetchModelByIdApi: Fetch one model detail payload.
export const fetchModelByIdApi = (modelId, fetchFull = true, config = {}) =>
  get(
    `/models/${encodeURIComponent(String(modelId || "").trim())}/?fetch_full=${
      fetchFull ? "true" : "false"
    }`,
    {
      withCredentials: false,
      ...config,
    }
  );

// fetchModelMetricsApi: Fetch one model performance metrics payload.
export const fetchModelMetricsApi = (modelId, config = {}) =>
  get(`/models/${encodeURIComponent(String(modelId || "").trim())}/metrics`, {
    withCredentials: false,
    ...config,
  });

// purgeChatHistoryByModelApi: Remove chat histories linked to deleted model id.
export const purgeChatHistoryByModelApi = (modelId) =>
  del(`/chatbot/history/by-model/${encodeURIComponent(String(modelId || "").trim())}/`);

// fetchChatModelsApi: Fetch model list for chat model/version selectors.
export const fetchChatModelsApi = () =>
  get("/models/?fetch_full=false");

// sendChatRequestApi: Submit chat prompt and receive model response.
export const sendChatRequestApi = (payload, config = {}) =>
  post("/chatbot/handle-chat-request/", payload, config);

// fetchChatHistoryListApi: Fetch all chat history conversation summaries.
export const fetchChatHistoryListApi = () =>
  get("/chatbot/history/");

// fetchChatHistoryDetailApi: Fetch one conversation full message history.
export const fetchChatHistoryDetailApi = (historyId, config = {}) =>
  get(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, config);

// deleteChatHistoryByIdApi: Delete one conversation history by id.
export const deleteChatHistoryByIdApi = (historyId) =>
  del(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`);

// renameChatHistoryByIdApi: Rename one conversation history title.
export const renameChatHistoryByIdApi = (historyId, payload) =>
  patch(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, payload);

// clearChatHistoryApi: Delete all conversation history records.
export const clearChatHistoryApi = () =>
  del("/chatbot/history/");

// createDatasetApi: Create a new dataset record.
export const createDatasetApi = (payload, config = {}) =>
  post("/datasets", payload, config);

// updateDatasetByNameApi: Update dataset metadata by name.
export const updateDatasetByNameApi = (datasetName, payload, config = {}) =>
  put(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}`, payload, config);

// deleteDatasetByNameApi: Delete one dataset by name.
export const deleteDatasetByNameApi = (datasetName, config = {}) =>
  del(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}`, config);

// duplicateDatasetByNameApi: Create dataset copy via backend duplicate flow.
export const duplicateDatasetByNameApi = (datasetName, config = {}) =>
  post(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}/duplicate`, {}, config);

// importDatasetApi: Import dataset file (json/csv/xlsx).
export const importDatasetApi = (formData, config = {}) =>
  post("/datasets/import", formData, config);

// previewDatasetImportApi: Request backend preflight summary before import.
export const previewDatasetImportApi = (formData, config = {}) =>
  post("/datasets/import/preview", formData, config);

// exportDatasetByNameApi: Export dataset by name and selected format.
export const exportDatasetByNameApi = (datasetName, format = "json", config = {}) =>
  get(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}/export`, {
    ...config,
    params: {
      ...(config.params || {}),
      format,
    },
  });

// downloadDatasetTemplateApi: Download dataset template file.
export const downloadDatasetTemplateApi = (format = "json", config = {}) =>
  get("/datasets/template", {
    ...config,
    params: {
      ...(config.params || {}),
      format,
    },
  });

// fetchDatasetIntentTagsApi: Fetch intent tag names for one dataset.
export const fetchDatasetIntentTagsApi = (datasetName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}/intents/tags`, config);

// fetchDatasetByNameApi: Fetch full dataset payload by name.
export const fetchDatasetByNameApi = (datasetName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}`, config);

// fetchDatasetSearchSuggestionsApi: Fetch Dataset page search suggestions.
export const fetchDatasetSearchSuggestionsApi = (
  search,
  mode = "dataset",
  limit = 80,
  config = {}
) =>
  get("/datasets/search/suggestions", {
    ...config,
    params: {
      ...(config.params || {}),
      search,
      mode,
      limit,
    },
  });

// deleteDatasetIntentByTagApi: Delete one intent inside dataset by tag name.
export const deleteDatasetIntentByTagApi = (datasetName, tagName, config = {}) =>
  del(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, config);

// fetchDataListSearchSuggestionsApi: Fetch DataList search suggestions (intent/pattern).
export const fetchDataListSearchSuggestionsApi = (
  datasetName,
  search,
  mode = "intent",
  limit = 80,
  config = {}
) =>
  get(`/datasets/${encodeSegment(datasetName)}/intents/search/suggestions`, {
    ...config,
    params: {
      ...(config.params || {}),
      search,
      mode,
      limit,
    },
  });

// fetchQuickPresetKeysApi: Fetch dynamic response quick preset groups.
export const fetchQuickPresetKeysApi = (config = {}) =>
  get("/datasets/quick-presets/keys", config);

// fetchDatasetIntentByTagApi: Fetch one intent payload by dataset+tag.
export const fetchDatasetIntentByTagApi = (datasetName, tagName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, config);

// updateDatasetIntentByTagApi: Replace one intent payload by dataset+tag.
export const updateDatasetIntentByTagApi = (
  datasetName,
  tagName,
  payload,
  config = {}
) =>
  put(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, payload, config);

// createDatasetIntentsApi: Append one or more intents to dataset.
export const createDatasetIntentsApi = (datasetName, payload, config = {}) =>
  post(`/datasets/${encodeSegment(datasetName)}/intents/`, payload, config);
