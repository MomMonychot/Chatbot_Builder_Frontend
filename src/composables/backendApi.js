/**
 * Purpose: Centralize frontend HTTP calls to backend endpoints.
 * Used by: Chat, Dataset, DataList, Dataform, Training, and Model views.
 * Created for: Remove direct axios calls from page components.
 */
import axios from "axios";
import { API_BASE_URL } from "../config/api";

const baseRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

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

const encodeSegment = (value) =>
  encodeURIComponent(String(value ?? "").trim());

const get = (path, config = {}) =>
  axios.get(`${API_BASE_URL}${path}`, buildRequestConfig(config));

const post = (path, payload, config = {}) =>
  axios.post(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

const patch = (path, payload, config = {}) =>
  axios.patch(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

const put = (path, payload, config = {}) =>
  axios.put(`${API_BASE_URL}${path}`, payload, buildRequestConfig(config));

const del = (path, config = {}) =>
  axios.delete(`${API_BASE_URL}${path}`, buildRequestConfig(config));

export const fetchTrainingConfigDefaultsApi = (config = {}) =>
  get("/train-intent/config/defaults", config);

export const fetchTrainedModelsApi = (config = {}) =>
  get("/models/?fetch_full=false", {
    withCredentials: false,
    ...config,
  });

export const fetchTrainedModelsFullApi = (config = {}) =>
  get("/models/?fetch_full=true", {
    withCredentials: false,
    ...config,
  });

export const fetchDatasetsApi = (config = {}) =>
  get("/datasets/", config);

export const startTrainingApi = (payload) =>
  post("/train-intent/", payload);

export const fetchTrainingStatusApi = (taskId) =>
  get(`/train-intent/status/${encodeURIComponent(String(taskId || "").trim())}`);

export const cancelTrainingApi = (taskId) =>
  post(`/train-intent/cancel/${encodeURIComponent(String(taskId || "").trim())}`, {});

export const deleteModelApi = (modelId) =>
  del(`/models/${encodeURIComponent(String(modelId || "").trim())}/`);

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

export const fetchModelMetricsApi = (modelId, config = {}) =>
  get(`/models/${encodeURIComponent(String(modelId || "").trim())}/metrics`, {
    withCredentials: false,
    ...config,
  });

export const purgeChatHistoryByModelApi = (modelId) =>
  del(`/chatbot/history/by-model/${encodeURIComponent(String(modelId || "").trim())}/`);

export const fetchChatModelsApi = () =>
  get("/models/?fetch_full=false");

export const sendChatRequestApi = (payload, config = {}) =>
  post("/chatbot/handle-chat-request/", payload, config);

export const fetchChatHistoryListApi = () =>
  get("/chatbot/history/");

export const fetchChatHistoryDetailApi = (historyId, config = {}) =>
  get(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, config);

export const deleteChatHistoryByIdApi = (historyId) =>
  del(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`);

export const renameChatHistoryByIdApi = (historyId, payload) =>
  patch(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, payload);

export const clearChatHistoryApi = () =>
  del("/chatbot/history/");

export const createDatasetApi = (payload, config = {}) =>
  post("/datasets", payload, config);

export const updateDatasetByNameApi = (datasetName, payload, config = {}) =>
  put(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}`, payload, config);

export const deleteDatasetByNameApi = (datasetName, config = {}) =>
  del(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}`, config);

export const duplicateDatasetByNameApi = (datasetName, config = {}) =>
  post(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}/duplicate`, {}, config);

export const importDatasetApi = (formData, config = {}) =>
  post("/datasets/import", formData, config);

export const exportDatasetByNameApi = (datasetName, format = "json", config = {}) =>
  get(`/datasets/${encodeURIComponent(String(datasetName || "").trim())}/export`, {
    ...config,
    params: {
      ...(config.params || {}),
      format,
    },
  });

export const downloadDatasetTemplateApi = (format = "json", config = {}) =>
  get("/datasets/template", {
    ...config,
    params: {
      ...(config.params || {}),
      format,
    },
  });

export const fetchDatasetIntentTagsApi = (datasetName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}/intents/tags`, config);

export const fetchDatasetByNameApi = (datasetName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}`, config);

export const deleteDatasetIntentByTagApi = (datasetName, tagName, config = {}) =>
  del(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, config);

export const fetchQuickPresetKeysApi = (config = {}) =>
  get("/datasets/quick-presets/keys", config);

export const fetchDatasetIntentByTagApi = (datasetName, tagName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, config);

export const patchDatasetIntentTagApi = (datasetName, tagName, payload, config = {}) =>
  patch(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}/tag`, payload, config);

export const patchDatasetIntentPatternsApi = (datasetName, tagName, payload, config = {}) =>
  patch(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}/patterns`, payload, config);

export const patchDatasetIntentStaticResponsesApi = (
  datasetName,
  tagName,
  payload,
  config = {}
) =>
  patch(
    `/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}/responses/static`,
    payload,
    config
  );

export const patchDatasetIntentDynamicResponsesApi = (
  datasetName,
  tagName,
  payload,
  config = {}
) =>
  patch(
    `/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}/responses/dynamic`,
    payload,
    config
  );

export const updateDatasetIntentByTagApi = (
  datasetName,
  tagName,
  payload,
  config = {}
) =>
  put(`/datasets/${encodeSegment(datasetName)}/intents/${encodeSegment(tagName)}`, payload, config);

export const createDatasetIntentsApi = (datasetName, payload, config = {}) =>
  post(`/datasets/${encodeSegment(datasetName)}/intents/`, payload, config);
