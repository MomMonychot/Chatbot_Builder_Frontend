/**
 * Purpose: Handle chat-history cleanup when related model is removed.
 * Used by: src/views/Training.vue and src/views/Model.vue delete flows.
 * Created for: Prevent stale history records pointing to deleted models.
 */
import { purgeChatHistoryByModelApi } from "./backendApi";

const toModelIdString = (rawValue) => String(rawValue ?? "").trim();

export async function purgeChatHistoryForModel(rawModelIdOrApiBaseUrl, maybeRawModelId) {
  const modelId = toModelIdString(
    typeof maybeRawModelId !== "undefined" ? maybeRawModelId : rawModelIdOrApiBaseUrl
  );
  if (!modelId) {
    return 0;
  }

  await purgeChatHistoryByModelApi(modelId);

  return 0;
}
