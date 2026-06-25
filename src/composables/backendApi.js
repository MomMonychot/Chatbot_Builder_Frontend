/**
 * Purpose: Centralize frontend HTTP calls to backend endpoints.
 * Used by: Chat, Dataset, DataList, Dataform, Training, and Model views.
 * Created for: Remove direct axios calls from page components.
 */
import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { getConfiguredAccessToken } from "../auth/runtime/service";

// baseRequestConfig: Shared axios options applied to every backend call.
const baseRequestConfig = {
  headers: {
    "ngrok-skip-browser-warning": true,
  },
  withCredentials: true,
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  ...baseRequestConfig,
});

apiClient.interceptors.request.use(async (config) => {
  if (config?.headers?.Authorization || config?.headers?.authorization) {
    return config;
  }
  const accessToken = await getConfiguredAccessToken();
  if (!accessToken) {
    return config;
  }

  const nextConfig = {
    ...config,
  };

  return {
    ...nextConfig,
    headers: {
      ...(nextConfig.headers || {}),
      Authorization: `Bearer ${accessToken}`,
    },
  };
});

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
  apiClient.get(path, buildRequestConfig(config));

// post: Thin axios POST wrapper with global base URL/config.
const post = (path, payload, config = {}) =>
  apiClient.post(path, payload, buildRequestConfig(config));

// patch: Thin axios PATCH wrapper with global base URL/config.
const patch = (path, payload, config = {}) =>
  apiClient.patch(path, payload, buildRequestConfig(config));

// put: Thin axios PUT wrapper with global base URL/config.
const put = (path, payload, config = {}) =>
  apiClient.put(path, payload, buildRequestConfig(config));

// del: Thin axios DELETE wrapper with global base URL/config.
const del = (path, config = {}) =>
  apiClient.delete(path, buildRequestConfig(config));

// tryRequestVariants: Retry small path-shape variants for mixed backend deployments.
const tryRequestVariants = async (attempts) => {
  let lastError = null;

  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      const status = Number(error?.response?.status || 0);
      const shouldTryNext =
        status === 404 || status === 405 || status === 307 || status === 308;
      if (!shouldTryNext) {
        throw error;
      }
      lastError = error;
    }
  }

  throw lastError || new Error("Request failed.");
};

// fetchCurrentUserApi: Verify token with backend and load the local app profile.
export const fetchCurrentUserApi = (config = {}) =>
  get("/users/me", config);

// fetchOrganizationsApi: Load organizations and preset values for registration/profile flows.
export const fetchOrganizationsApi = (config = {}) =>
  get("/organizations", config);

// createOrganizationApi: Create one organization record from admin management flows.
export const createOrganizationApi = (payload, config = {}) =>
  post("/organizations", payload, config);

// updateOrganizationPresetsApi: Update one organization's preset key list.
export const updateOrganizationPresetsApi = (organizationId, payload, config = {}) =>
  patch(`/organizations/${encodeSegment(organizationId)}/preset-values`, payload, config);

// updateOrganizationApi: Update one organization's editable fields.
export const updateOrganizationApi = (organizationId, payload, config = {}) =>
  patch(`/organizations/${encodeSegment(organizationId)}`, payload, config);

// deleteOrganizationApi: Delete one organization if it has no dependent users or datasets.
export const deleteOrganizationApi = (organizationId, config = {}) =>
  del(`/organizations/${encodeSegment(organizationId)}`, config);

// fetchUsersApi: Load the authenticated user directory from backend database records.
export const fetchUsersApi = (config = {}) =>
  get("/users", config);

// createUserApi: Create one user account from the admin user-management page.
export const createUserApi = (payload, config = {}) =>
  post("/users", payload, config);

// updateUserApi: Update one user's editable fields in the backend users table.
export const updateUserApi = (userId, payload, config = {}) =>
  patch(`/users/${encodeSegment(userId)}`, payload, config);

// updateUserRoleApi: Backward-compatible alias for inline role updates.
export const updateUserRoleApi = (userId, payload, config = {}) =>
  updateUserApi(userId, payload, config);

// deleteUserApi: Delete one user from the backend users table.
export const deleteUserApi = (userId, config = {}) =>
  del(`/users/${encodeSegment(userId)}`, config);

// uploadProfilePhotoApi: Upload a local profile image file to backend static storage.
export const uploadProfilePhotoApi = (file, config = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  return post("/upload/", formData, config);
};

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

// trainPreflightApi: Validate runtime readiness before starting a training job.
export const trainPreflightApi = (payload) =>
  post("/train-intent/preflight", payload);

// startTrainingApi: Start a new training job.
export const startTrainingApi = (payload) =>
  post("/train-intent/", payload);

// fetchTrainingStatusApi: Poll one training task status by task id.
export const fetchTrainingStatusApi = (taskId) =>
  get(`/train-intent/status/${encodeURIComponent(String(taskId || "").trim())}`);

// fetchTrainingJobsApi: Fetch training history/status table rows.
export const fetchTrainingJobsApi = (config = {}) =>
  get("/train-intent/jobs", config);

// fetchTrainingJobByIdApi: Fetch one training history row/details by task id.
export const fetchTrainingJobByIdApi = (taskId, config = {}) =>
  get(`/train-intent/jobs/${encodeURIComponent(String(taskId || "").trim())}`, config);

// fetchTrainingJobEventsApi: Fetch one training job event timeline by task id.
export const fetchTrainingJobEventsApi = (taskId, config = {}) =>
  get(`/train-intent/jobs/${encodeURIComponent(String(taskId || "").trim())}/events`, config);

// cancelTrainingApi: Request cancellation of a running training task.
// Tries canonical endpoint first, then fallback variants for older backend routes.
export const cancelTrainingApi = async (taskId, options = {}) => {
  const { force = false } = options;
  const safeTaskId = encodeURIComponent(String(taskId || "").trim());
  const payload = force ? { force: true, terminate: true } : {};
  const attempts = [
    () => post(`/train-intent/cancel/${safeTaskId}`, payload),
    () => post(`/train-intent/${safeTaskId}/cancel`, payload),
    () => del(`/train-intent/cancel/${safeTaskId}`),
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      const status = Number(error?.response?.status || 0);
      const shouldTryNext = status === 404 || status === 405;
      if (!shouldTryNext) {
        throw error;
      }
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to cancel training task.");
};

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
export const deleteModelApi = (modelId) => {
  const safeModelId = encodeSegment(modelId);
  return tryRequestVariants([
    () => del(`/models/${safeModelId}`),
    () => del(`/models/${safeModelId}/`),
  ]);
};

// updateModelApi: Patch one trained model's editable metadata.
export const updateModelApi = (modelId, payload, config = {}) => {
  const safeModelId = encodeSegment(modelId);
  return tryRequestVariants([
    () => patch(`/models/${safeModelId}`, payload, config),
    () => patch(`/models/${safeModelId}/`, payload, config),
  ]);
};

// fetchModelByIdApi: Fetch one model detail payload.
export const fetchModelByIdApi = (modelId, fetchFull = true, config = {}) => {
  const safeModelId = encodeSegment(modelId);
  const requestConfig = {
    withCredentials: false,
    ...config,
  };
  const query = `fetch_full=${fetchFull ? "true" : "false"}`;

  return tryRequestVariants([
    () => get(`/models/${safeModelId}?${query}`, requestConfig),
    () => get(`/models/${safeModelId}/?${query}`, requestConfig),
  ]);
};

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
export const fetchChatModelsApi = (config = {}) =>
  get("/models/?fetch_full=true", {
    withCredentials: false,
    ...config,
  });

// fetchChatOptionsApi: Fetch datasets + model families/versions in one payload.
export const fetchChatOptionsApi = (config = {}) =>
  get("/chatbot/options", config);

// sendChatRequestApi: Submit chat prompt and receive model response.
export const sendChatRequestApi = (payload, config = {}) =>
  tryRequestVariants([
    () => post("/chatbot/handle-chat-request/", payload, config),
    () => post("/chatbot/handle-chat-request", payload, config),
  ]);

// fetchChatHistoryListApi: Fetch all chat history conversation summaries.
export const fetchChatHistoryListApi = (config = {}) =>
  get("/chatbot/history/", {
    ...config,
    headers: {
      ...(config.headers || {}),
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
    params: {
      ...(config.params || {}),
      _ts: Date.now(),
    },
  });

// fetchChatHistoryDetailApi: Fetch one conversation full message history.
export const fetchChatHistoryDetailApi = (historyId, config = {}) =>
  get(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, {
    ...config,
    headers: {
      ...(config.headers || {}),
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
    params: {
      ...(config.params || {}),
      _ts: Date.now(),
    },
  });

// deleteChatHistoryByIdApi: Delete one conversation history by id.
export const deleteChatHistoryByIdApi = (historyId) =>
  del(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`);

// renameChatHistoryByIdApi: Rename one conversation history title.
export const renameChatHistoryByIdApi = (historyId, payload) =>
  patch(`/chatbot/history/${encodeURIComponent(String(historyId || "").trim())}/`, payload);

// clearChatHistoryApi: Delete all conversation history records.
export const clearChatHistoryApi = () =>
  del("/chatbot/history/");

// createModelHostingApi: Host one trained model for public URL access.
export const createModelHostingApi = (payload, config = {}) =>
  post("/chatbot/model-hosting", payload, config);

// fetchModelHostingsApi: List hosted models visible to the current user/org.
export const fetchModelHostingsApi = (config = {}) =>
  get("/chatbot/model-hosting", {
    ...config,
    headers: {
      ...(config.headers || {}),
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
    params: {
      ...(config.params || {}),
      _ts: Date.now(),
    },
  });

// enableModelHostingApi: Enable one hosted model URL.
export const enableModelHostingApi = (hostingId, config = {}) =>
  post(`/chatbot/model-hosting/${encodeSegment(hostingId)}/enable`, {}, config);

// disableModelHostingApi: Disable one hosted model URL.
export const disableModelHostingApi = (hostingId, config = {}) =>
  post(`/chatbot/model-hosting/${encodeSegment(hostingId)}/disable`, {}, config);

// deleteModelHostingApi: Delete one hosted model record.
export const deleteModelHostingApi = (hostingId, config = {}) =>
  del(`/chatbot/model-hosting/${encodeSegment(hostingId)}`, config);

// fetchDatasetRevisionApi: Fetch current dataset revision used by runtime/cache.
export const fetchDatasetRevisionApi = (datasetName, config = {}) =>
  get(`/datasets/${encodeSegment(datasetName)}/revision`, config);

// refreshDatasetRuntimeCacheApi: Trigger backend to refresh dataset runtime cache.
export const refreshDatasetRuntimeCacheApi = (datasetName, payload = {}, config = {}) =>
  post(`/datasets/${encodeSegment(datasetName)}/runtime/refresh`, payload, config);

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

// previewMergeDatasetsApi: Preview merge output for exactly two datasets.
export const previewMergeDatasetsApi = (payload, config = {}) =>
  post("/datasets/merge/preview", payload, config);

// mergeDatasetsApi: Create a new merged dataset from exactly two source datasets.
export const mergeDatasetsApi = (payload, config = {}) =>
  post("/datasets/merge", payload, config);

// importDatasetApi: Import dataset file (json/xlsx).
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

// --- New Guest and Account Access Request APIs ---

// submitAccountRequestApi: Submit a request for a new user account.
export const submitAccountRequestApi = (payload, config = {}) =>
  post("/account-requests", payload, config);

// fetchAccountRequestsApi: Fetch all pending account requests.
export const fetchAccountRequestsApi = (config = {}) =>
  get("/account-requests", config);

// approveAccountRequestApi: Approve a pending account request by ID.
export const approveAccountRequestApi = (id, config = {}) =>
  post(`/account-requests/${encodeSegment(id)}/approve`, {}, config);

// rejectAccountRequestApi: Reject a pending account request by ID.
export const rejectAccountRequestApi = (id, config = {}) =>
  post(`/account-requests/${encodeSegment(id)}/reject`, {}, config);

// fetchAccountRequestsHistoryApi: Fetch the audit log history of requests.
export const fetchAccountRequestsHistoryApi = (config = {}) =>
  get("/account-requests/history", config);

// toggleAllowGuestApi: Toggle whether guest users can access a hosted model.
export const toggleAllowGuestApi = (hostingId, config = {}) =>
  post(`/chatbot/model-hosting/${encodeSegment(hostingId)}/toggle-guest`, {}, config);

// loginAsGuestApi: Log in as a guest user dynamically and return local JWT token.
export const loginAsGuestApi = (config = {}) =>
  post("/account-requests/guest-login", {}, config);

// exportAccountRequestsCsvApi: Export account requests as a CSV blob.
export const exportAccountRequestsCsvApi = (config = {}) =>
  get("/account-requests/export/csv", { responseType: "blob", ...config });

// exportAccountRequestsExcelApi: Export account requests as an Excel blob.
export const exportAccountRequestsExcelApi = (config = {}) =>
  get("/account-requests/export/excel", { responseType: "blob", ...config });


