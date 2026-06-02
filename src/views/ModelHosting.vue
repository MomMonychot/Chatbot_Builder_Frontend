<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          container-class="app-page-header get-api-page-header"
          left-class="app-page-header-left get-api-page-header-left"
          right-class="app-page-header-right get-api-page-header-right"
          title-class="app-page-title app-page-title--flush get-api-page-title"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="t('modelHostingPage.pageTitle')"
          :show-info="false"
          :show-back-button="false"
        >
          <template #right>
            <button
              type="button"
              class="primary-action-button model-hosting-header-button"
              :disabled="!canOpenHostModal"
              @click="openHostModal"
            >
              {{ t("modelHostingPage.hostModel") }}
            </button>
          </template>
        </AppPageHeader>

        <div class="content-wrapper">
          <div class="get-api-page">
            <section class="model-hosting-controls-panel">
              <div class="model-hosting-controls-row">
                <div class="header-search get-api-search-box">
                  <div class="get-api-search-controls">
                    <HeaderSearchField
                      v-model="searchQuery"
                      borderless
                      :aria-label="t('modelHostingPage.searchAria')"
                      :placeholder="t('modelHostingPage.searchPlaceholder')"
                      :show-leading-icon="false"
                      :show-trailing-search-button="true"
                      :trailing-button-aria-label="t('modelHostingPage.searchAria')"
                    />
                  </div>
                </div>

                <div class="model-hosting-filter">
                  <div
                    ref="statusFilterDropdownRef"
                    class="model-hosting-filter-dropdown"
                    :class="{ open: isStatusFilterMenuOpen }"
                    @click.stop
                  >
                    <button
                      type="button"
                      class="model-hosting-filter-trigger"
                      :class="{ open: isStatusFilterMenuOpen }"
                      aria-haspopup="listbox"
                      :aria-expanded="isStatusFilterMenuOpen ? 'true' : 'false'"
                      :aria-label="t('modelHostingPage.filterStatusAria')"
                      @click.stop="toggleStatusFilterMenu"
                    >
                      <span class="model-hosting-filter-trigger-text">
                        {{ selectedStatusFilterLabel }}
                      </span>
                      <AppIcon name="chevron-down" />
                    </button>
                    <div
                      v-if="isStatusFilterMenuOpen"
                      class="model-hosting-filter-menu"
                      role="listbox"
                    >
                      <button
                        v-for="option in hostingStatusFilterOptions"
                        :key="`hosting-status-filter-${option.value}`"
                        type="button"
                        class="model-hosting-filter-option"
                        :class="{ active: String(option.value) === String(statusFilter) }"
                        :aria-selected="String(String(option.value) === String(statusFilter))"
                        @click.stop="selectStatusFilter(option.value)"
                      >
                        <span class="model-hosting-filter-option-label">
                          {{ option.label }}
                        </span>
                        <AppIcon
                          name="check"
                          class="model-hosting-filter-option-check"
                          :class="{ visible: String(option.value) === String(statusFilter) }"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div
              v-if="showHostingOrganizationTabs"
              class="page-segmented-tabs-wrap model-hosting-org-tabs-wrap"
            >
              <AppSegmentedTabs
                v-model="activeHostingOrganizationTabKey"
                :aria-label="t('userAccessPage.table.organization')"
                :options="hostingOrganizationTabOptions"
                root-class="model-hosting-organization-tabs"
              />
            </div>

            <section class="get-api-table-card">
              <header class="get-api-card-header">
                <div class="get-api-card-copy">
                  <h2>{{ activeHostingOrganizationTab?.title || t("modelHostingPage.hostingsTitle") }}</h2>
                </div>
                <span
                  v-if="!isLoadingHostings && !hostingsLoadError"
                  class="get-api-panel-count"
                >
                  {{ activeHostingRows.length }}
                </span>
              </header>

              <div v-if="isLoadingHostings" class="get-api-state-card">
                {{ t("common.loading") }}
              </div>
              <div
                v-else-if="hostingsLoadError"
                class="get-api-state-card get-api-state-card--error"
              >
                {{ hostingsLoadError }}
              </div>
              <div
                v-else-if="activeHostingRows.length === 0"
                class="get-api-state-card"
              >
                {{ t("modelHostingPage.noHostedModels") }}
              </div>
              <div v-else class="get-api-table-shell">
                <div class="get-api-table-wrap">
                  <table class="get-api-table">
                    <thead>
                      <tr>
                        <th class="get-api-table-col-model">{{ t("modelHostingPage.modelLabel") }}</th>
                        <th>{{ t("modelHostingPage.organizationsLabel") }}</th>
                        <th>{{ t("modelHostingPage.hostedByLabel") }}</th>
                        <th class="get-api-table-col-date">
                          <div class="get-api-table-centered-header">{{ t("modelHostingPage.hostedDateLabel") }}</div>
                        </th>
                        <th class="get-api-table-col-url">{{ t("modelHostingPage.urlLabel") }}</th>
                        <th class="get-api-table-col-status">
                          <div class="get-api-table-centered-header">{{ t("modelHostingPage.statusLabel") }}</div>
                        </th>
                        <th class="get-api-table-col-actions">
                          <div class="get-api-table-centered-header">{{ t("common.actions") }}</div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="hosting in activeHostingRows"
                        :key="hosting.hosting_id"
                      >
                        <td class="get-api-table-cell-model">
                          <div class="get-api-table-primary">
                            <strong>{{ getModelPrimaryLabel(hosting.model) }}</strong>
                          </div>
                        </td>
                        <td class="get-api-table-cell-organization">{{ getModelScopeShortLabel(hosting.model) }}</td>
                        <td class="get-api-table-cell-hosted-by">{{ getHostedByLabel(hosting) }}</td>
                        <td class="get-api-table-cell-date">
                          <div class="get-api-table-cell-date-value">{{ formatDateTime(hosting.created_at) }}</div>
                        </td>
                        <td class="get-api-table-cell-url">
                          <div class="get-api-table-url">
                            <span :title="getHostedUrl(hosting)">{{ getHostedUrl(hosting) }}</span>
                            <button
                              type="button"
                              class="get-api-table-copy-button"
                              :class="{
                                'is-copied': copiedKey === `table-url-${hosting.hosting_id}`,
                              }"
                              :aria-label="
                                copiedKey === `table-url-${hosting.hosting_id}`
                                  ? t('modelHostingPage.copied')
                                  : t('modelHostingPage.copy')
                              "
                              :title="
                                copiedKey === `table-url-${hosting.hosting_id}`
                                  ? t('modelHostingPage.copied')
                                  : t('modelHostingPage.copy')
                              "
                              @click.stop="copyText(getHostedUrl(hosting), `table-url-${hosting.hosting_id}`)"
                            >
                              <AppIcon
                                :name="
                                  copiedKey === `table-url-${hosting.hosting_id}`
                                    ? 'check-check'
                                    : 'duplicate'
                                "
                              />
                            </button>
                          </div>
                        </td>
                        <td class="get-api-table-cell-status">
                          <div
                            v-if="hosting.can_manage"
                            class="hosting-inline-status-menu"
                            :class="{ 'menu-open': openHostingStatusMenuId === hosting.hosting_id }"
                            @click.stop
                          >
                            <button
                              type="button"
                              class="hosting-inline-status-trigger get-api-status-pill"
                              :class="{
                                'is-disabled': !isHostingEnabled(hosting),
                              }"
                              :disabled="isMutatingHosting"
                              @click.stop="toggleHostingStatusMenu(hosting, $event)"
                            >
                              <span>{{ getHostingStatusLabel(hosting) }}</span>
                              <AppIcon name="chevron-down" />
                            </button>

                            <Teleport to="body">
                              <div
                                v-if="openHostingStatusMenuId === hosting.hosting_id"
                                class="hosting-inline-status-options hosting-inline-status-options--floating"
                                :style="hostingStatusMenuStyle"
                              >
                                <button
                                  v-for="option in hostingStatusOptions"
                                  :key="`hosting-inline-status-${hosting.hosting_id}-${option.value}`"
                                  type="button"
                                  class="hosting-inline-status-option"
                                  :class="{ active: option.value === getHostingStatusValue(hosting) }"
                                  :disabled="isMutatingHosting"
                                  @click.stop="selectHostingStatus(hosting, option.value)"
                                >
                                  <span>{{ option.label }}</span>
                                  <AppIcon
                                    name="check"
                                    :class="{ visible: option.value === getHostingStatusValue(hosting) }"
                                  />
                                </button>
                              </div>
                            </Teleport>
                          </div>
                          <span
                            v-else
                            class="get-api-status-pill"
                            :class="{
                              'is-disabled': !isHostingEnabled(hosting),
                            }"
                          >
                            {{ getHostingStatusLabel(hosting) }}
                          </span>
                        </td>
                        <td class="get-api-table-cell-actions">
                          <div
                            v-if="hosting.can_manage"
                            class="get-api-table-actions compact-icon-actions"
                          >
                            <AppIconActionButton
                              icon="delete"
                              variant="delete"
                              :disabled="isMutatingHosting"
                              :aria-label="t('common.delete')"
                              :title="t('common.delete')"
                              @click.stop="deleteHosting(hosting)"
                            />
                          </div>
                          <span v-else class="get-api-table-readonly">-</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  </AppShell>

  <Teleport to="body">
    <div
      v-if="isHostModalOpen"
      class="model-hosting-modal-overlay"
      role="dialog"
      aria-modal="true"
      :aria-label="t('modelHostingPage.hostingSetupTitle')"
      @click.self="closeHostModal"
    >
      <div
        class="model-hosting-modal"
        @keydown.esc.prevent="closeHostModal"
      >
        <div class="model-hosting-modal-header">
          <div class="model-hosting-modal-copy">
            <h3>{{ t("modelHostingPage.hostingSetupTitle") }}</h3>
          </div>
          <button
            type="button"
            class="model-hosting-modal-close"
            :aria-label="t('common.cancel')"
            @click="closeHostModal"
          >
            <AppIcon name="close" size="sm" />
          </button>
        </div>

        <div v-if="isLoadingModels" class="model-hosting-modal-state">
          {{ t("common.loading") }}
        </div>
        <div
          v-else-if="modelsLoadError"
          class="model-hosting-modal-state model-hosting-modal-state--error"
        >
          {{ modelsLoadError }}
        </div>
        <div
          v-else-if="hostableModels.length === 0 && !modalHostedRecord"
          class="model-hosting-modal-state"
        >
          {{ t("modelHostingPage.noHostableModels") }}
        </div>
        <form
          v-else
          class="model-hosting-modal-form"
          @submit.prevent="hostSelectedModel"
        >
          <div class="model-hosting-modal-field">
            <label>
              {{ t("modelHostingPage.modelLabel") }}
            </label>
            <div
              ref="hostModelDropdownRef"
              class="model-hosting-modal-dropdown"
              :class="{ open: isHostModelMenuOpen }"
              @click.stop
            >
              <button
                type="button"
                class="model-hosting-modal-trigger"
                :class="{ open: isHostModelMenuOpen }"
                :disabled="Boolean(modalHostedRecord) || isMutatingHosting"
                aria-haspopup="listbox"
                :aria-expanded="isHostModelMenuOpen ? 'true' : 'false'"
                :aria-label="t('modelHostingPage.selectModelAria')"
                @click.stop="toggleHostModelMenu"
              >
                <span class="model-hosting-modal-trigger-text">
                  {{ selectedHostModelLabel }}
                </span>
                <AppIcon name="chevron-down" />
              </button>
              <div
                v-if="isHostModelMenuOpen && !modalHostedRecord"
                class="model-hosting-modal-menu"
                role="listbox"
              >
                <button
                  v-for="option in hostableModelOptions"
                  :key="`hostable-model-option-${option.value}`"
                  type="button"
                  class="model-hosting-modal-option model-hosting-modal-model-option"
                  :class="{ active: String(option.value) === String(hostingModelId) }"
                  :aria-selected="String(String(option.value) === String(hostingModelId))"
                  @click.stop="selectHostModel(option.value)"
                >
                  <span class="model-hosting-modal-option-copy">
                    <span class="model-hosting-modal-option-label">
                      {{ option.label }}
                    </span>
                  </span>
                  <AppIcon
                    name="check"
                    class="model-hosting-modal-option-check"
                    :class="{ visible: String(option.value) === String(hostingModelId) }"
                  />
                </button>
              </div>
            </div>
          </div>

          <div v-if="activeModalModel" class="model-hosting-modal-summary">
            <article class="get-api-summary-card">
              <span class="get-api-summary-label">
                {{ t("userAccessPage.table.organization") }}
              </span>
              <strong>{{ getModelScopeLabel(activeModalModel) }}</strong>
            </article>
            <article class="get-api-summary-card">
              <span class="get-api-summary-label">
                {{ t("modelHostingPage.datasetLabel") }}
              </span>
              <strong>{{ getModelDatasetLabel(activeModalModel) }}</strong>
            </article>
          </div>

          <div
            v-if="modalHostedRecord"
            class="model-hosting-modal-field"
          >
            <label>
              {{ t("modelHostingPage.urlLabel") }}
            </label>
            <div class="model-hosting-result-field">
              <input
                class="model-hosting-result-input"
                type="text"
                :value="getHostedUrl(modalHostedRecord)"
                readonly
                @focus="$event.target.select()"
                @click="$event.target.select()"
              />
              <button
                type="button"
                class="model-hosting-result-copy"
                :class="{
                  'is-copied': copiedKey === `modal-url-${modalHostedRecord.hosting_id}`,
                }"
                :aria-label="
                  copiedKey === `modal-url-${modalHostedRecord.hosting_id}`
                    ? t('modelHostingPage.copied')
                    : t('modelHostingPage.copy')
                "
                :title="
                  copiedKey === `modal-url-${modalHostedRecord.hosting_id}`
                    ? t('modelHostingPage.copied')
                    : t('modelHostingPage.copy')
                "
                @click.stop="copyText(getHostedUrl(modalHostedRecord), `modal-url-${modalHostedRecord.hosting_id}`)"
              >
                <AppIcon
                  :name="
                    copiedKey === `modal-url-${modalHostedRecord.hosting_id}`
                      ? 'check-check'
                      : 'duplicate'
                  "
                />
              </button>
            </div>
          </div>

          <div class="model-hosting-modal-footer">
            <button
              v-if="!modalHostedRecord"
              type="button"
              class="secondary-action-button"
              :disabled="isMutatingHosting"
              @click="closeHostModal"
            >
              {{ t("common.cancel") }}
            </button>
            <button
              v-if="modalHostedRecord"
              type="button"
              class="primary-action-button"
              @click="closeHostModal"
            >
              {{ t("common.close") }}
            </button>
            <button
              v-else
              type="submit"
              class="primary-action-button"
              :disabled="!canSubmitHostModel"
            >
              {{ t("modelHostingPage.hostModel") }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import AppShell from "../components/AppShell.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import {
  createModelHostingApi,
  deleteModelHostingApi,
  disableModelHostingApi,
  enableModelHostingApi,
  fetchModelHostingsApi,
  fetchTrainedModelsApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  readSessionStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import { MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY } from "../composables/storageKeys";
import { useAppDialog } from "../composables/useAppDialog";
import { formatModelDisplayName, getModelTypeLabel } from "../composables/modelType";
import { getModelUpdatedTimestamp, resolveModelId } from "../composables/trainingModelUtils";
import { API_BASE_URL } from "../config/api";
import { useAuthStore } from "../stores/auth";

const { t, te } = useI18n();
const authStore = useAuthStore();
const { alertDialog, confirmDialog } = useAppDialog();

const searchQuery = ref("");
const statusFilter = ref("all");
const hostingModelId = ref("");
const activeHostingOrganizationTabKey = ref(
  String(
    readSessionStorageJson(MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, "") || "",
  ).trim(),
);
const isHostModalOpen = ref(false);
const isHostModelMenuOpen = ref(false);
const isStatusFilterMenuOpen = ref(false);
const isLoadingModels = ref(false);
const modelsLoadError = ref("");
const isLoadingHostings = ref(false);
const hostingsLoadError = ref("");
const isMutatingHosting = ref(false);
const trainedModels = ref([]);
const hostings = ref([]);
const copiedKey = ref("");
const modalHostedRecord = ref(null);
const hostModelDropdownRef = ref(null);
const statusFilterDropdownRef = ref(null);
const openHostingStatusMenuId = ref("");
const hostingStatusMenuStyle = ref({
  top: "0px",
  left: "0px",
});
let copiedKeyTimerId = null;

const isAdmin = computed(
  () => String(authStore.backendUser?.role || "").trim().toLowerCase() === "admin",
);
const currentUserOrgId = computed(() => {
  const parsed = Number.parseInt(String(authStore.backendUser?.org_id || ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
});

const hostingStatusFilterOptions = computed(() => [
  { value: "all", label: t("modelHostingPage.filterAllStatuses") },
  { value: "active", label: t("modelHostingPage.statusEnabled") },
  { value: "disabled", label: t("modelHostingPage.statusDisabled") },
]);

const hostingStatusOptions = computed(() => [
  { value: "active", label: t("modelHostingPage.statusEnabled") },
  { value: "disabled", label: t("modelHostingPage.statusDisabled") },
]);

const toPositiveInteger = (value) => {
  const parsed = Number.parseInt(String(value ?? "").trim(), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const normalizeText = (value) => String(value || "").trim();

const toTimestamp = (value) => {
  const parsed = Date.parse(String(value || "").trim());
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatDateTime = (value) => {
  const timestamp = toTimestamp(value);
  if (timestamp <= 0) {
    return "-";
  }
  try {
    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch (error) {
    return normalizeText(value) || "-";
  }
};

const formatModelVersion = (value) => normalizeText(value) || "1.0.0";

const getModelVisibility = (model) => {
  const rawVisibility = normalizeText(
    model?.visibility ?? (toPositiveInteger(model?.org_id) === 0 ? "global" : "organization"),
  ).toLowerCase();
  return rawVisibility === "global" ? "global" : "organization";
};

const canAccessModel = (model) => {
  if (isAdmin.value) {
    return true;
  }
  if (getModelVisibility(model) === "global") {
    return true;
  }
  return currentUserOrgId.value > 0 && toPositiveInteger(model?.org_id) === currentUserOrgId.value;
};

const normalizeOrganizationName = (organizationName) =>
  normalizeText(organizationName).replace(/\s+/g, " ");

const resolveOrganizationPresetKey = (organizationName) => {
  const normalized = normalizeOrganizationName(organizationName).toLowerCase();
  if (!normalized) {
    return "";
  }

  const candidates = [];
  const presetValues = Array.isArray(authStore.backendUser?.organization_preset_values)
    ? authStore.backendUser.organization_preset_values
    : [];

  presetValues.forEach((value) => {
    const normalizedValue = normalizeText(value).toLowerCase();
    if (normalizedValue) {
      candidates.push(normalizedValue);
    }
  });

  candidates.push(normalized.replace(/[^a-z0-9]+/g, ""));
  if (normalized.includes("fsa")) {
    candidates.push("fsa");
  }

  return (
    candidates.find((candidate) => candidate && te(`common.organizationDisplayNames.${candidate}`)) ||
    ""
  );
};

const getOrganizationDisplayName = (organizationName, orgId = 0) => {
  const normalized = normalizeOrganizationName(organizationName);
  if (!normalized) {
    return orgId > 0
      ? t("common.organizationWithId", { id: orgId })
      : t("userAccessPage.table.organization");
  }

  const presetKey = resolveOrganizationPresetKey(normalized);
  return presetKey ? t(`common.organizationDisplayNames.${presetKey}`) : normalized;
};

const getModelScopeLabel = (model) => {
  if (!model || typeof model !== "object") {
    return "-";
  }
  if (getModelVisibility(model) === "global") {
    return t("common.global");
  }
  return getOrganizationDisplayName(model?.organization_name, toPositiveInteger(model?.org_id));
};

const getModelScopeShortLabel = (model) => {
  if (!model || typeof model !== "object") {
    return "-";
  }
  if (getModelVisibility(model) === "global") {
    return t("common.global");
  }
  return getShortOrganizationLabel(model?.organization_name, toPositiveInteger(model?.org_id));
};

const truncateOrganizationLabel = (value, maxLength = 14) => {
  const normalized = String(value || "").trim();
  if (!normalized || normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, Math.max(1, maxLength - 3)).trimEnd()}...`;
};

const getShortOrganizationLabel = (organizationName, orgId = 0) => {
  const normalized = normalizeOrganizationName(organizationName);
  if (!normalized) {
    return orgId > 0 ? `Org ${orgId}` : t("userAccessPage.table.organization");
  }

  const presetKey = resolveOrganizationPresetKey(normalized);
  if (presetKey) {
    const translationKey = `common.organizationShortNames.${presetKey}`;
    const translatedLabel = t(translationKey);
    if (translatedLabel && translatedLabel !== translationKey) {
      return translatedLabel;
    }
  }

  if (normalized.length <= 14) {
    return normalized;
  }

  const words = normalized.split(/[\s/-]+/).filter(Boolean);
  if (words.length >= 2) {
    const initials = words
      .slice(0, 4)
      .map((word) => word.charAt(0).toUpperCase())
      .join("");
    if (initials.length >= 2) {
      return initials;
    }
  }

  return truncateOrganizationLabel(normalized, 14);
};

const getModelPrimaryLabel = (model) => {
  const formattedDisplayName = formatModelDisplayName(
    model?.display_name ?? model?.model_name ?? model?.name ?? "",
    model?.model_type,
  );
  if (formattedDisplayName) {
    return formattedDisplayName;
  }
  return `${getModelTypeLabel(model?.model_type)} ${resolveModelId(model)}`.trim();
};

const getModelDatasetLabel = (model) => {
  const directLabel = normalizeText(
    model?.dataset_name ?? model?.datasetName ?? model?.dataset?.name ?? model?.dataset?.dataset_name,
  );
  if (directLabel) {
    return directLabel;
  }

  const modelId = resolveNumericModelId(model);
  if (modelId > 0) {
    const matchedModel = trainedModels.value.find(
      (candidate) => resolveNumericModelId(candidate) === modelId,
    );
    const matchedLabel = normalizeText(
      matchedModel?.dataset_name ??
        matchedModel?.datasetName ??
        matchedModel?.dataset?.name ??
        matchedModel?.dataset?.dataset_name,
    );
    if (matchedLabel) {
      return matchedLabel;
    }
  }

  return t("modelHostingPage.unknownDataset");
};

const matchesSearch = (parts, query) => {
  const normalizedQuery = normalizeText(query).toLowerCase();
  if (!normalizedQuery) {
    return true;
  }
  return parts.some((part) => normalizeText(part).toLowerCase().includes(normalizedQuery));
};

const normalizeHostingRecord = (rawItem) => {
  if (!rawItem || typeof rawItem !== "object") {
    return null;
  }

  const model =
    rawItem.model && typeof rawItem.model === "object"
      ? { ...rawItem.model }
      : null;
  const hostingId = normalizeText(rawItem.hosting_id);
  const modelId = toPositiveInteger(rawItem.model_id || model?.model_id);
  if (!hostingId || modelId <= 0) {
    return null;
  }

  const hostedBy =
    rawItem.hosted_by && typeof rawItem.hosted_by === "object"
      ? {
          user_id: toPositiveInteger(rawItem.hosted_by.user_id),
          display_name: normalizeText(rawItem.hosted_by.display_name),
          org_id: toPositiveInteger(rawItem.hosted_by.org_id),
          org_name: normalizeText(rawItem.hosted_by.org_name),
        }
      : null;

  return {
    ...rawItem,
    hosting_id: hostingId,
    model_id: modelId,
    status: normalizeText(rawItem.status || "active").toLowerCase(),
    chat_path: normalizeText(rawItem.chat_path),
    created_at: rawItem.created_at ?? "",
    updated_at: rawItem.updated_at ?? "",
    last_used_at: rawItem.last_used_at ?? "",
    model,
    hosted_by: hostedBy,
    can_manage: Boolean(rawItem.can_manage),
  };
};

const normalizeHostingResponse = (rawData) => {
  const candidateList = Array.isArray(rawData?.hostings)
    ? rawData.hostings
    : Array.isArray(rawData)
      ? rawData
      : [];
  return candidateList
    .map((item) => normalizeHostingRecord(item))
    .filter(Boolean)
    .sort((left, right) => {
      const createdDiff = toTimestamp(right.created_at) - toTimestamp(left.created_at);
      if (createdDiff !== 0) {
        return createdDiff;
      }
      return left.hosting_id.localeCompare(right.hosting_id);
    });
};

const resolveNumericModelId = (model) => toPositiveInteger(resolveModelId(model));

const accessibleModels = computed(() =>
  [...trainedModels.value]
    .filter((model) => model && typeof model === "object")
    .filter((model) => canAccessModel(model))
    .sort((left, right) => {
      const updatedDiff = getModelUpdatedTimestamp(right) - getModelUpdatedTimestamp(left);
      if (updatedDiff !== 0) {
        return updatedDiff;
      }
      return getModelPrimaryLabel(left).localeCompare(getModelPrimaryLabel(right));
    }),
);

const hostedModelIds = computed(() => new Set(hostings.value.map((hosting) => hosting.model_id)));

const hostableModels = computed(() =>
  accessibleModels.value.filter((model) => !hostedModelIds.value.has(resolveNumericModelId(model))),
);

const hostableModelOptions = computed(() =>
  hostableModels.value.map((model) => ({
    value: String(resolveNumericModelId(model)),
    label: getModelPrimaryLabel(model),
  })),
);

const filteredHostings = computed(() =>
  hostings.value.filter((hosting) => {
    if (statusFilter.value !== "all" && normalizeText(hosting?.status) !== statusFilter.value) {
      return false;
    }
    return matchesSearch(
      [
        getModelPrimaryLabel(hosting.model),
        hosting?.model?.dataset_name,
        getModelScopeLabel(hosting.model),
        getHostedByLabel(hosting),
        getHostedUrl(hosting),
        getHostingStatusLabel(hosting),
      ],
      searchQuery.value,
    );
  }),
);

const getHostingScopeKey = (hosting) =>
  getModelVisibility(hosting?.model) === "global"
    ? "global"
    : `org:${String(toPositiveInteger(hosting?.model?.org_id))}`;

const compareLabels = (leftValue, rightValue) =>
  String(leftValue ?? "").localeCompare(String(rightValue ?? ""), undefined, {
    sensitivity: "base",
    numeric: true,
  });

const hostingOrganizationTabs = computed(() => {
  const globalHostings = [];
  const organizationGroups = new Map();

  filteredHostings.value.forEach((hosting) => {
    if (getModelVisibility(hosting?.model) === "global") {
      globalHostings.push(hosting);
      return;
    }

    const key = getHostingScopeKey(hosting);
    const orgId = toPositiveInteger(hosting?.model?.org_id);
    if (!organizationGroups.has(key)) {
      const title = getOrganizationDisplayName(hosting?.model?.organization_name, orgId);
      organizationGroups.set(key, {
        key,
        orgId,
        title,
        label: getShortOrganizationLabel(title, orgId),
        items: [],
      });
    }
    organizationGroups.get(key).items.push(hosting);
  });

  const resolvedTabs = Array.from(organizationGroups.values()).sort((leftTab, rightTab) => {
    const leftIsCurrent = leftTab.orgId === currentUserOrgId.value;
    const rightIsCurrent = rightTab.orgId === currentUserOrgId.value;
    if (leftIsCurrent !== rightIsCurrent) {
      return leftIsCurrent ? -1 : 1;
    }
    return compareLabels(leftTab.title, rightTab.title);
  });

  if (globalHostings.length > 0) {
    resolvedTabs.unshift({
      key: "global",
      orgId: null,
      title: t("common.global"),
      label: t("common.global"),
      items: globalHostings,
    });
  }

  if (filteredHostings.value.length > 0) {
    resolvedTabs.unshift({
      key: "all",
      orgId: null,
      title: t("common.showAll"),
      label: t("common.showAll"),
      items: [...filteredHostings.value],
    });
  }

  const labelCounts = new Map();
  resolvedTabs.forEach((tab) => {
    labelCounts.set(tab.label, (labelCounts.get(tab.label) || 0) + 1);
  });

  return resolvedTabs.map((tab) => ({
    ...tab,
    label:
      labelCounts.get(tab.label) > 1
        ? truncateOrganizationLabel(tab.title, 16)
        : tab.label,
  }));
});

const hostingOrganizationTabOptions = computed(() =>
  hostingOrganizationTabs.value.map((tab) => ({
    value: tab.key,
    label: tab.label,
    activeLabel: tab.title,
    title: tab.title,
  })),
);

const showHostingOrganizationTabs = computed(
  () => hostingOrganizationTabOptions.value.length > 1,
);

const activeHostingOrganizationTab = computed(
  () =>
    hostingOrganizationTabs.value.find(
      (tab) => tab.key === activeHostingOrganizationTabKey.value,
    ) || hostingOrganizationTabs.value[0] || null,
);

const activeHostingRows = computed(
  () => activeHostingOrganizationTab.value?.items || filteredHostings.value,
);

const selectedHostingModelNumericId = computed(() => toPositiveInteger(hostingModelId.value));

const selectedHostCandidate = computed(
  () =>
    hostableModels.value.find(
      (model) => resolveNumericModelId(model) === selectedHostingModelNumericId.value,
    ) || null,
);

const activeModalModel = computed(() => {
  if (modalHostedRecord.value?.model) {
    return modalHostedRecord.value.model;
  }

  const hostedModelId = toPositiveInteger(modalHostedRecord.value?.model_id);
  if (hostedModelId > 0) {
    return (
      trainedModels.value.find((model) => resolveNumericModelId(model) === hostedModelId) || null
    );
  }

  return selectedHostCandidate.value;
});

const canOpenHostModal = computed(
  () => !isLoadingModels.value && !modelsLoadError.value && accessibleModels.value.length > 0,
);

const canSubmitHostModel = computed(
  () => Boolean(selectedHostCandidate.value) && !isMutatingHosting.value && !isLoadingModels.value,
);

const selectedStatusFilterLabel = computed(
  () =>
    hostingStatusFilterOptions.value.find(
      (option) => String(option.value) === String(statusFilter.value),
    )?.label || hostingStatusFilterOptions.value[0]?.label || "",
);

const selectedHostModelLabel = computed(
  () => activeModalModel.value ? getModelPrimaryLabel(activeModalModel.value) : t("modelHostingPage.selectModelPlaceholder"),
);

const getHostedByLabel = (hosting) =>
  normalizeText(hosting?.hosted_by?.display_name) || "-";

const isHostingEnabled = (hosting) =>
  normalizeText(hosting?.status).toLowerCase() === "active";

const getHostingStatusLabel = (hosting) =>
  isHostingEnabled(hosting)
    ? t("modelHostingPage.statusEnabled")
    : t("modelHostingPage.statusDisabled");

const getHostingStatusValue = (hosting) => (isHostingEnabled(hosting) ? "active" : "disabled");

const getHostedUrl = (hosting) => {
  const chatPath = normalizeText(hosting?.chat_path);
  if (chatPath) {
    return `${API_BASE_URL}${chatPath}`;
  }
  const hostingId = normalizeText(hosting?.hosting_id);
  return hostingId ? `${API_BASE_URL}/chatbot/model-hosting/${hostingId}/chat` : "";
};

const upsertLocalHostingRecord = (rawItem) => {
  const nextRecord = normalizeHostingRecord(rawItem);
  if (!nextRecord) {
    return;
  }
  hostings.value = [nextRecord, ...hostings.value.filter(
    (item) =>
      item.hosting_id !== nextRecord.hosting_id &&
      item.model_id !== nextRecord.model_id,
  )].sort((left, right) => {
    const createdDiff = toTimestamp(right.created_at) - toTimestamp(left.created_at);
    if (createdDiff !== 0) {
      return createdDiff;
    }
    return left.hosting_id.localeCompare(right.hosting_id);
  });
};

const removeLocalHostingRecord = (hostingId) => {
  const normalizedHostingId = normalizeText(hostingId);
  hostings.value = hostings.value.filter((item) => item.hosting_id !== normalizedHostingId);
};

const fallbackCopyText = (value) => {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  const didCopy = document.execCommand("copy");
  document.body.removeChild(textarea);
  return didCopy;
};

const copyText = async (value, copyId) => {
  const normalizedValue = normalizeText(value);
  if (!normalizedValue) {
    return;
  }
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(normalizedValue);
    } else if (!fallbackCopyText(normalizedValue)) {
      throw new Error("copy_failed");
    }
    copiedKey.value = copyId;
    if (copiedKeyTimerId) {
      window.clearTimeout(copiedKeyTimerId);
    }
    copiedKeyTimerId = window.setTimeout(() => {
      copiedKey.value = "";
    }, 1800);
  } catch (error) {
    await alertDialog(t("modelHostingPage.copyFailed"), {
      title: t("modelHostingPage.pageTitle"),
      variant: "error",
    });
  }
};

const openHostModal = () => {
  isHostModalOpen.value = true;
  isHostModelMenuOpen.value = false;
  modalHostedRecord.value = null;
  if (!hostingModelId.value && hostableModels.value.length > 0) {
    hostingModelId.value = String(resolveNumericModelId(hostableModels.value[0]));
  }
};

const closeHostModal = () => {
  isHostModalOpen.value = false;
  isHostModelMenuOpen.value = false;
  modalHostedRecord.value = null;
};

const toggleStatusFilterMenu = () => {
  isStatusFilterMenuOpen.value = !isStatusFilterMenuOpen.value;
};

const selectStatusFilter = (value) => {
  statusFilter.value = String(value || "all");
  isStatusFilterMenuOpen.value = false;
};

const toggleHostModelMenu = () => {
  isHostModelMenuOpen.value = !isHostModelMenuOpen.value;
};

const selectHostModel = (value) => {
  hostingModelId.value = String(value || "");
  isHostModelMenuOpen.value = false;
};

const fetchModels = async () => {
  isLoadingModels.value = true;
  modelsLoadError.value = "";
  try {
    const response = await fetchTrainedModelsApi({ timeout: 12000 });
    const nextRows = Array.isArray(response?.data?.data)
      ? response.data.data
      : Array.isArray(response?.data)
        ? response.data
        : [];
    trainedModels.value = nextRows;
  } catch (error) {
    trainedModels.value = [];
    modelsLoadError.value = getApiErrorMessage(error, t("modelHostingPage.loadModelsFailed"));
  } finally {
    isLoadingModels.value = false;
  }
};

const fetchHostings = async () => {
  isLoadingHostings.value = true;
  hostingsLoadError.value = "";
  try {
    const response = await fetchModelHostingsApi({ timeout: 12000 });
    hostings.value = normalizeHostingResponse(response?.data);
  } catch (error) {
    hostings.value = [];
    hostingsLoadError.value = getApiErrorMessage(error, t("modelHostingPage.loadHostingsFailed"));
  } finally {
    isLoadingHostings.value = false;
  }
};

const hostSelectedModel = async () => {
  if (!selectedHostCandidate.value || selectedHostingModelNumericId.value <= 0) {
    await alertDialog(t("modelHostingPage.selectModelPrompt"), {
      title: t("modelHostingPage.pageTitle"),
      variant: "warning",
    });
    return;
  }

  isMutatingHosting.value = true;
  try {
    const response = await createModelHostingApi(
      {
        model_id: selectedHostingModelNumericId.value,
      },
      { timeout: 12000 },
    );
    const payload = normalizeHostingRecord(response?.data);
    if (payload) {
      upsertLocalHostingRecord(payload);
      modalHostedRecord.value = payload;
    }
    isHostModelMenuOpen.value = false;
    await fetchHostings();
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, t("modelHostingPage.createHostingFailed")),
      {
        title: t("modelHostingPage.pageTitle"),
        variant: "error",
      },
    );
  } finally {
    isMutatingHosting.value = false;
  }
};

const handleDocumentPointerDown = (event) => {
  if (isStatusFilterMenuOpen.value) {
    const filterRoot = statusFilterDropdownRef.value;
    if (!(filterRoot instanceof HTMLElement && filterRoot.contains(event.target))) {
      isStatusFilterMenuOpen.value = false;
    }
  }
  if (isHostModelMenuOpen.value) {
    const dropdownRoot = hostModelDropdownRef.value;
    if (!(dropdownRoot instanceof HTMLElement && dropdownRoot.contains(event.target))) {
      isHostModelMenuOpen.value = false;
    }
  }
  const target = event.target;
  if (
    !target?.closest?.(".hosting-inline-status-menu") &&
    !target?.closest?.(".hosting-inline-status-options--floating")
  ) {
    closeHostingStatusMenu();
  }
};

const closeHostingStatusMenu = () => {
  openHostingStatusMenuId.value = "";
};

const updateHostingStatusMenuPosition = (triggerElement) => {
  const rect = triggerElement?.getBoundingClientRect?.();
  if (!rect) {
    return;
  }

  const estimatedMenuWidth = 160;
  const viewportPadding = 16;
  const centeredLeft = rect.left + rect.width / 2;
  const clampedLeft = Math.min(
    window.innerWidth - viewportPadding - estimatedMenuWidth / 2,
    Math.max(viewportPadding + estimatedMenuWidth / 2, centeredLeft),
  );

  hostingStatusMenuStyle.value = {
    top: `${Math.round(rect.bottom + 8)}px`,
    left: `${Math.round(clampedLeft)}px`,
  };
};

const toggleHostingStatusMenu = (hosting, event) => {
  const hostingId = normalizeText(hosting?.hosting_id);
  if (!hosting?.can_manage || !hostingId || isMutatingHosting.value) {
    return;
  }
  if (openHostingStatusMenuId.value === hostingId) {
    closeHostingStatusMenu();
    return;
  }
  updateHostingStatusMenuPosition(event?.currentTarget);
  openHostingStatusMenuId.value = hostingId;
};

const selectHostingStatus = async (hosting, nextStatus) => {
  const normalizedStatus = normalizeText(nextStatus).toLowerCase() === "disabled"
    ? "disabled"
    : "active";
  if (normalizedStatus === getHostingStatusValue(hosting)) {
    closeHostingStatusMenu();
    return;
  }
  closeHostingStatusMenu();
  await toggleHostingStatus(hosting, normalizedStatus === "active");
};

const toggleHostingStatus = async (hosting, enabled) => {
  if (!hosting?.hosting_id) {
    return;
  }
  const confirmed = await confirmDialog(
    enabled
      ? t("modelHostingPage.enableHostingConfirm")
      : t("modelHostingPage.disableHostingConfirm"),
    {
      title: t("modelHostingPage.pageTitle"),
      variant: enabled ? "question" : "warning",
      confirmText: enabled
        ? t("modelHostingPage.enableHosting")
        : t("modelHostingPage.disableHosting"),
    },
  );
  if (!confirmed) {
    return;
  }

  isMutatingHosting.value = true;
  try {
    const response = enabled
      ? await enableModelHostingApi(hosting.hosting_id, { timeout: 12000 })
      : await disableModelHostingApi(hosting.hosting_id, { timeout: 12000 });
    const payload = normalizeHostingRecord(response?.data);
    if (payload) {
      upsertLocalHostingRecord(payload);
    }
    await fetchHostings();
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(
        error,
        enabled
          ? t("modelHostingPage.enableHostingFailed")
          : t("modelHostingPage.disableHostingFailed"),
      ),
      {
        title: t("modelHostingPage.pageTitle"),
        variant: "error",
      },
    );
  } finally {
    isMutatingHosting.value = false;
  }
};

const deleteHosting = async (hosting) => {
  if (!hosting?.hosting_id) {
    return;
  }
  const confirmed = await confirmDialog(
    t("modelHostingPage.deleteHostingConfirm"),
    {
      title: t("modelHostingPage.pageTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
    },
  );
  if (!confirmed) {
    return;
  }

  isMutatingHosting.value = true;
  try {
    await deleteModelHostingApi(hosting.hosting_id, { timeout: 12000 });
    removeLocalHostingRecord(hosting.hosting_id);
    await fetchHostings();
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, t("modelHostingPage.deleteHostingFailed")),
      {
        title: t("modelHostingPage.pageTitle"),
        variant: "error",
      },
    );
  } finally {
    isMutatingHosting.value = false;
  }
};

watch(
  hostableModels,
  (models) => {
    if (models.length === 0) {
      hostingModelId.value = "";
      return;
    }
    const stillExists = models.some(
      (model) => resolveNumericModelId(model) === selectedHostingModelNumericId.value,
    );
    if (!stillExists) {
      hostingModelId.value = String(resolveNumericModelId(models[0]));
    }
  },
  { immediate: true },
);

watch(
  hostingOrganizationTabs,
  (tabs) => {
    if (tabs.length === 0) {
      activeHostingOrganizationTabKey.value = "";
      return;
    }
    const hasActiveTab = tabs.some((tab) => tab.key === activeHostingOrganizationTabKey.value);
    if (!hasActiveTab) {
      activeHostingOrganizationTabKey.value = tabs[0].key;
    }
  },
  { immediate: true },
);

watch(activeHostingOrganizationTabKey, (value) => {
  writeSessionStorageJson(MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, value);
});

onMounted(async () => {
  document.addEventListener("pointerdown", handleDocumentPointerDown);
  window.addEventListener("resize", closeHostingStatusMenu);
  window.addEventListener("scroll", closeHostingStatusMenu, true);
  await Promise.all([fetchModels(), fetchHostings()]);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleDocumentPointerDown);
  window.removeEventListener("resize", closeHostingStatusMenu);
  window.removeEventListener("scroll", closeHostingStatusMenu, true);
  if (copiedKeyTimerId) {
    window.clearTimeout(copiedKeyTimerId);
  }
});
</script>

<style scoped src="../styles/ModelHosting.css"></style>
