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
                        <th style="text-align: center;">{{ t("modelHostingPage.allowGuestLabel", "Allow Guest") }}</th>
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
                        <td class="get-api-table-cell-allow-guest" style="text-align: center; vertical-align: middle;">
                          <input
                            v-if="getModelVisibility(hosting?.model) === 'global'"
                            type="checkbox"
                            :checked="hosting.allow_guest"
                            :disabled="isMutatingHosting"
                            @change="toggleAllowGuest(hosting)"
                            style="width: 18px; height: 18px; cursor: pointer;"
                          />
                          <span v-else class="text-slate-400 font-medium">-</span>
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
          v-else-if="accessibleModels.length === 0 && !modalHostedRecord"
          class="model-hosting-modal-state"
        >
          {{ t("modelHostingPage.noAccessibleModels") }}
        </div>
        <form
          v-else
          class="model-hosting-modal-form"
          @submit.prevent="hostSelectedModel"
        >
          <div
            v-if="isAdmin"
            class="model-hosting-modal-field"
          >
            <label>
              {{ t("userAccessPage.table.organization") }}
            </label>
            <div
              ref="hostOrgDropdownRef"
              class="model-hosting-modal-dropdown"
              :class="{ open: isHostOrgMenuOpen }"
              @click.stop
            >
              <button
                type="button"
                class="model-hosting-modal-trigger"
                :class="{ open: isHostOrgMenuOpen }"
                :disabled="Boolean(modalHostedRecord) || isMutatingHosting"
                aria-haspopup="listbox"
                :aria-expanded="isHostOrgMenuOpen ? 'true' : 'false'"
                :aria-label="t('modelHostingPage.selectOrganizationAria')"
                @click.stop="toggleHostOrgMenu"
              >
                <span class="model-hosting-modal-trigger-text">
                  {{ selectedHostOrganizationLabel }}
                </span>
                <AppIcon name="chevron-down" />
              </button>
              <div
                v-if="isHostOrgMenuOpen && !modalHostedRecord"
                class="model-hosting-modal-menu"
                role="listbox"
              >
                <button
                  v-for="option in selectableOrganizationOptions"
                  :key="`hostable-org-option-${option.value}`"
                  type="button"
                  class="model-hosting-modal-option"
                  :class="{ active: String(option.value) === String(hostingOrgKey) }"
                  :aria-selected="String(String(option.value) === String(hostingOrgKey))"
                  @click.stop="selectHostOrg(option.value)"
                >
                  <span class="model-hosting-modal-option-copy">
                    <span class="model-hosting-modal-option-label">
                      {{ option.label }}
                    </span>
                  </span>
                  <AppIcon
                    name="check"
                    class="model-hosting-modal-option-check"
                    :class="{ visible: String(option.value) === String(hostingOrgKey) }"
                  />
                </button>
              </div>
            </div>
          </div>

          <div class="model-hosting-modal-field">
            <label>
              {{ t("modelHostingPage.datasetLabel") }}
            </label>
            <div
              ref="hostDatasetDropdownRef"
              class="model-hosting-modal-dropdown"
              :class="{ open: isHostDatasetMenuOpen }"
              @click.stop
            >
              <button
                type="button"
                class="model-hosting-modal-trigger"
                :class="{ open: isHostDatasetMenuOpen }"
                :disabled="Boolean(modalHostedRecord) || isMutatingHosting || selectableDatasetOptions.length === 0"
                aria-haspopup="listbox"
                :aria-expanded="isHostDatasetMenuOpen ? 'true' : 'false'"
                :aria-label="t('modelHostingPage.selectDatasetAria')"
                @click.stop="toggleHostDatasetMenu"
              >
                <span class="model-hosting-modal-trigger-text">
                  {{ selectedHostDatasetLabel }}
                </span>
                <AppIcon name="chevron-down" />
              </button>
              <div
                v-if="isHostDatasetMenuOpen && !modalHostedRecord"
                class="model-hosting-modal-menu"
                role="listbox"
              >
                <button
                  v-for="option in selectableDatasetOptions"
                  :key="`hostable-dataset-option-${option.value}`"
                  type="button"
                  class="model-hosting-modal-option"
                  :class="{ active: String(option.value) === String(hostingDatasetName) }"
                  :aria-selected="String(String(option.value) === String(hostingDatasetName))"
                  @click.stop="selectHostDataset(option.value)"
                >
                  <span class="model-hosting-modal-option-copy">
                    <span class="model-hosting-modal-option-label">
                      {{ option.label }}
                    </span>
                  </span>
                  <AppIcon
                    name="check"
                    class="model-hosting-modal-option-check"
                    :class="{ visible: String(option.value) === String(hostingDatasetName) }"
                  />
                </button>
              </div>
            </div>
          </div>

          <div class="model-hosting-modal-field-row">
            <div class="model-hosting-modal-field model-hosting-modal-field--model">
              <label>
                {{ t("modelHostingPage.modelLabel") }}
              </label>
              <div
                ref="hostModelFamilyDropdownRef"
                class="model-hosting-modal-dropdown"
                :class="{ open: isHostModelFamilyMenuOpen }"
                @click.stop
              >
                <button
                  type="button"
                  class="model-hosting-modal-trigger"
                  :class="{ open: isHostModelFamilyMenuOpen }"
                  :disabled="Boolean(modalHostedRecord) || isMutatingHosting || selectableModelFamilyOptions.length === 0"
                  aria-haspopup="listbox"
                  :aria-expanded="isHostModelFamilyMenuOpen ? 'true' : 'false'"
                  :aria-label="t('modelHostingPage.selectModelTypeAria')"
                  @click.stop="toggleHostModelFamilyMenu"
                >
                  <span class="model-hosting-modal-trigger-text">
                    {{ selectedHostModelFamilyLabel }}
                  </span>
                  <AppIcon name="chevron-down" />
                </button>
                <div
                  v-if="isHostModelFamilyMenuOpen && !modalHostedRecord"
                  class="model-hosting-modal-menu"
                  role="listbox"
                >
                  <button
                    v-for="option in selectableModelFamilyOptions"
                    :key="`hostable-model-family-option-${option.value}`"
                    type="button"
                    class="model-hosting-modal-option"
                    :class="{ active: String(option.value) === String(hostingModelFamily) }"
                    :aria-selected="String(String(option.value) === String(hostingModelFamily))"
                    @click.stop="selectHostModelFamily(option.value)"
                  >
                    <span class="model-hosting-modal-option-copy">
                      <span class="model-hosting-modal-option-label">
                        {{ option.label }}
                      </span>
                    </span>
                    <AppIcon
                      name="check"
                      class="model-hosting-modal-option-check"
                      :class="{ visible: String(option.value) === String(hostingModelFamily) }"
                    />
                  </button>
                </div>
              </div>
            </div>

            <div class="model-hosting-modal-field model-hosting-modal-field--version">
              <label>
                {{ t("modelHostingPage.versionLabel") }}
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
                  :disabled="Boolean(modalHostedRecord) || isMutatingHosting || selectableVersionOptions.length === 0"
                  aria-haspopup="listbox"
                  :aria-expanded="isHostModelMenuOpen ? 'true' : 'false'"
                  :aria-label="t('modelHostingPage.selectVersionAria')"
                  @click.stop="toggleHostModelMenu"
                >
                  <span class="model-hosting-modal-trigger-text">
                    {{ selectedHostVersionLabel }}
                  </span>
                  <AppIcon name="chevron-down" />
                </button>
                <div
                  v-if="isHostModelMenuOpen && !modalHostedRecord"
                  class="model-hosting-modal-menu"
                  role="listbox"
                >
                  <button
                    v-for="option in selectableVersionOptions"
                    :key="`hostable-model-option-${option.value}`"
                    type="button"
                    class="model-hosting-modal-option model-hosting-modal-model-option"
                    :class="{
                      active: String(option.value) === String(hostingModelId),
                      'is-disabled': option.isHosted,
                    }"
                    :aria-selected="String(String(option.value) === String(hostingModelId))"
                    :disabled="option.isHosted"
                    @click.stop="selectHostModel(option.value)"
                  >
                    <span class="model-hosting-modal-option-copy">
                      <span class="model-hosting-modal-option-label model-hosting-modal-version-name">
                        {{ option.modelNameLabel }}
                      </span>
                    </span>
                    <span
                      v-if="option.isHosted"
                      class="model-hosting-modal-option-description model-hosting-modal-version-badge"
                    >
                      {{ t("modelHostingPage.alreadyHosted") }}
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
            <article class="get-api-summary-card">
              <span class="get-api-summary-label">
                {{ t("modelHostingPage.modelTypeLabel") }}
              </span>
              <strong>{{ activeModalModelTypeLabel }}</strong>
            </article>
            <article class="get-api-summary-card">
              <span class="get-api-summary-label">
                {{ t("modelHostingPage.accuracyLabel") }}
              </span>
              <strong>{{ activeModalAccuracyLabel }}</strong>
            </article>
          </div>

          <div
            v-if="modalHostedRecord || existingHostedRecordForSelectedModel"
            class="model-hosting-modal-field"
          >
            <label>
              {{ t("modelHostingPage.urlLabel") }}
            </label>
            <div class="model-hosting-result-field">
              <input
                class="model-hosting-result-input"
                type="text"
                :value="getHostedUrl(modalHostedRecord || existingHostedRecordForSelectedModel)"
                readonly
                @focus="$event.target.select()"
                @click="$event.target.select()"
              />
              <button
                type="button"
                class="model-hosting-result-copy"
                :class="{
                  'is-copied': copiedKey === `modal-url-${(modalHostedRecord || existingHostedRecordForSelectedModel)?.hosting_id}`,
                }"
                :aria-label="
                  copiedKey === `modal-url-${(modalHostedRecord || existingHostedRecordForSelectedModel)?.hosting_id}`
                    ? t('modelHostingPage.copied')
                    : t('modelHostingPage.copy')
                "
                :title="
                  copiedKey === `modal-url-${(modalHostedRecord || existingHostedRecordForSelectedModel)?.hosting_id}`
                    ? t('modelHostingPage.copied')
                    : t('modelHostingPage.copy')
                "
                @click.stop="copyText(getHostedUrl(modalHostedRecord || existingHostedRecordForSelectedModel), `modal-url-${(modalHostedRecord || existingHostedRecordForSelectedModel)?.hosting_id}`)"
              >
                <AppIcon
                  :name="
                    copiedKey === `modal-url-${(modalHostedRecord || existingHostedRecordForSelectedModel)?.hosting_id}`
                      ? 'check-check'
                      : 'duplicate'
                  "
                />
              </button>
            </div>
          </div>

          <div class="model-hosting-modal-footer">
            <button
              v-if="!modalHostedRecord && !existingHostedRecordForSelectedModel"
              type="button"
              class="secondary-action-button"
              :disabled="isMutatingHosting"
              @click="closeHostModal"
            >
              {{ t("common.cancel") }}
            </button>
            <button
              v-if="modalHostedRecord || existingHostedRecordForSelectedModel"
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
  fetchTrainedModelsFullApi,
  toggleAllowGuestApi,
} from "../composables/backendApi";
import { getApiErrorMessage } from "../composables/apiError";
import {
  readSessionStorageJson,
  writeSessionStorageJson,
} from "../composables/storageJson";
import { MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY } from "../composables/storageKeys";
import { useAppDialog } from "../composables/useAppDialog";
import {
  formatModelDisplayName,
  getModelTypeLabel,
  normalizeModelTypeLoose,
} from "../composables/modelType";
import { getModelUpdatedTimestamp, resolveModelId } from "../composables/trainingModelUtils";
import { API_BASE_URL } from "../config/api";
import { useConfiguredAuthStore } from "../auth/runtime/store";

const { t, te } = useI18n();
const authStore = useConfiguredAuthStore();
const { alertDialog, confirmDialog } = useAppDialog();

const searchQuery = ref("");
const statusFilter = ref("all");
const hostingOrgKey = ref("");
const hostingDatasetName = ref("");
const hostingModelFamily = ref("");
const hostingModelId = ref("");
const activeHostingOrganizationTabKey = ref(
  String(
    readSessionStorageJson(MODEL_HOSTING_ACTIVE_ORGANIZATION_TAB_STORAGE_KEY, "") || "",
  ).trim(),
);
const isHostModalOpen = ref(false);

const isHostOrgMenuOpen = ref(false);
const isHostDatasetMenuOpen = ref(false);
const isHostModelFamilyMenuOpen = ref(false);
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
const hostOrgDropdownRef = ref(null);
const hostDatasetDropdownRef = ref(null);
const hostModelFamilyDropdownRef = ref(null);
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
  } catch {
    return normalizeText(value) || "-";
  }
};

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
    is_stateful: Boolean(rawItem.is_stateful || rawItem.stateful),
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

const normalizeDatasetName = (value) => normalizeText(value);

const normalizeDatasetMatchKey = (value) => normalizeDatasetName(value).toLowerCase();

const normalizeAccuracyValue = (rawValue) => {
  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue) || numericValue < 0) {
    return null;
  }
  if (numericValue > 1) {
    return Math.min(numericValue, 100) / 100;
  }
  return numericValue;
};

const resolveModelAccuracy = (model) => {
  const candidates = [
    model?.accuracy,
    model?.metrics?.accuracy,
    model?.performance?.accuracy,
    model?.evaluation?.accuracy,
    model?.scores?.accuracy,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeAccuracyValue(candidate);
    if (normalized !== null) {
      return normalized;
    }
  }

  return null;
};

const formatAccuracyLabel = (accuracyValue) =>
  accuracyValue === null
    ? t("modelHostingPage.accuracyNa")
    : `${(accuracyValue * 100).toFixed(2)}%`;

const formatVersionLabel = (label) =>
  `${label || ""}`.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

const classifyHostingModelFamily = (model) => {
  const haystack = `${model?.model_type || ""} ${model?.display_name || ""}`.trim();
  return normalizeModelTypeLoose(haystack, {
    defaultValue: normalizeText(model?.model_type).toLowerCase(),
  });
};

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

const getSelectableOrganizationKey = (model) =>
  getModelVisibility(model) === "global"
    ? "global"
    : `org:${String(toPositiveInteger(model?.org_id))}`;

const selectableOrganizationOptions = computed(() => {
  const grouped = new Map([
    [
      "global",
      {
        value: "global",
        label: t("common.global"),
        orgId: 0,
        isGlobal: true,
      },
    ],
  ]);

  accessibleModels.value.forEach((model) => {
    const key = getSelectableOrganizationKey(model);
    if (grouped.has(key)) {
      return;
    }
    const orgId = toPositiveInteger(model?.org_id);
    grouped.set(key, {
      value: key,
      label:
        key === "global"
          ? t("common.global")
          : getOrganizationDisplayName(model?.organization_name, orgId),
      orgId,
      isGlobal: key === "global",
    });
  });

  return Array.from(grouped.values()).sort((left, right) => {
    const leftIsCurrent = left.orgId > 0 && left.orgId === currentUserOrgId.value;
    const rightIsCurrent = right.orgId > 0 && right.orgId === currentUserOrgId.value;
    if (leftIsCurrent !== rightIsCurrent) {
      return leftIsCurrent ? -1 : 1;
    }
    if (left.isGlobal !== right.isGlobal) {
      return left.isGlobal ? -1 : 1;
    }
    return compareLabels(left.label, right.label);
  });
});

const selectableModelsForSelectedOrg = computed(() => {
  if (!isAdmin.value) {
    return accessibleModels.value;
  }

  const selectedKey = normalizeText(hostingOrgKey.value);
  if (!selectedKey) {
    return accessibleModels.value;
  }

  return accessibleModels.value.filter(
    (model) => getSelectableOrganizationKey(model) === selectedKey,
  );
});

const selectableDatasetOptions = computed(() => {
  const optionsByKey = new Map();

  selectableModelsForSelectedOrg.value.forEach((model) => {
    const datasetName = getModelDatasetLabel(model);
    const matchKey = normalizeDatasetMatchKey(datasetName);
    if (!datasetName || !matchKey || optionsByKey.has(matchKey)) {
      return;
    }
    optionsByKey.set(matchKey, {
      value: datasetName,
      label: datasetName,
    });
  });

  return Array.from(optionsByKey.values()).sort((left, right) => compareLabels(left.label, right.label));
});

const selectableModelsForSelectedDataset = computed(() => {
  const selectedDatasetKey = normalizeDatasetMatchKey(hostingDatasetName.value);
  if (!selectedDatasetKey) {
    return [];
  }

  return selectableModelsForSelectedOrg.value.filter(
    (model) => normalizeDatasetMatchKey(getModelDatasetLabel(model)) === selectedDatasetKey,
  );
});

const selectableModelFamilyOptions = computed(() => {
  const grouped = new Map();

  selectableModelsForSelectedDataset.value.forEach((model) => {
    const family = classifyHostingModelFamily(model);
    if (!family || grouped.has(family)) {
      return;
    }
    grouped.set(family, {
      value: family,
      label: getModelTypeLabel(family, { loose: true }),
    });
  });

  return Array.from(grouped.values()).sort((left, right) => compareLabels(left.label, right.label));
});

const selectableVersionOptions = computed(() =>
  selectableModelsForSelectedDataset.value
    .filter((model) => classifyHostingModelFamily(model) === hostingModelFamily.value)
    .map((model) => {
      const accuracy = resolveModelAccuracy(model);
      const modelVersionName = getModelPrimaryLabel(model);
      const isHosted = hostedModelIds.value.has(resolveNumericModelId(model));
      return {
        value: String(resolveNumericModelId(model)),
        label: modelVersionName,
        modelNameLabel: modelVersionName,
        versionLabel: formatVersionLabel(model?.version || ""),
        accuracy,
        accuracyLabel: formatAccuracyLabel(accuracy),
        hasAccuracy: accuracy !== null,
        isHosted,
        updatedAt: getModelUpdatedTimestamp(model),
      };
    })
    .filter((entry) => normalizeText(entry.value))
    .sort((left, right) => {
      if (left.isHosted !== right.isHosted) {
        return left.isHosted ? 1 : -1;
      }
      return right.updatedAt - left.updatedAt;
    }),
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

const selectedAccessibleModel = computed(
  () =>
    accessibleModels.value.find(
      (model) => resolveNumericModelId(model) === selectedHostingModelNumericId.value,
    ) || null,
);

const selectedHostCandidate = computed(
  () =>
    hostableModels.value.find(
      (model) => resolveNumericModelId(model) === selectedHostingModelNumericId.value,
    ) || null,
);

const existingHostedRecordForSelectedModel = computed(
  () =>
    hostings.value.find(
      (hosting) => toPositiveInteger(hosting?.model_id) === selectedHostingModelNumericId.value,
    ) || null,
);

const activeModalModel = computed(() => {
  const preferredModelId =
    toPositiveInteger(modalHostedRecord.value?.model_id) ||
    toPositiveInteger(existingHostedRecordForSelectedModel.value?.model_id) ||
    selectedHostingModelNumericId.value;

  if (preferredModelId > 0) {
    const matchedFullModel = trainedModels.value.find(
      (model) => resolveNumericModelId(model) === preferredModelId,
    );
    if (matchedFullModel) {
      return matchedFullModel;
    }
  }

  if (modalHostedRecord.value?.model) {
    return modalHostedRecord.value.model;
  }

  if (existingHostedRecordForSelectedModel.value?.model) {
    return existingHostedRecordForSelectedModel.value.model;
  }

  return selectedAccessibleModel.value;
});

const canOpenHostModal = computed(
  () => !isLoadingModels.value && !modelsLoadError.value && accessibleModels.value.length > 0,
);

const canSubmitHostModel = computed(
  () =>
    Boolean(selectedHostCandidate.value) &&
    !existingHostedRecordForSelectedModel.value &&
    !isMutatingHosting.value &&
    !isLoadingModels.value,
);

const selectedStatusFilterLabel = computed(
  () =>
    hostingStatusFilterOptions.value.find(
      (option) => String(option.value) === String(statusFilter.value),
    )?.label || hostingStatusFilterOptions.value[0]?.label || "",
);

const selectedHostOrganizationLabel = computed(() => {
  if (!isAdmin.value) {
    return "";
  }
  return (
    selectableOrganizationOptions.value.find(
      (option) => option.value === normalizeText(hostingOrgKey.value),
    )?.label || t("modelHostingPage.selectOrganizationPlaceholder")
  );
});

const selectedHostDatasetLabel = computed(
  () => normalizeText(hostingDatasetName.value) || t("modelHostingPage.selectDatasetPlaceholder"),
);

const selectedHostModelFamilyLabel = computed(
  () =>
    selectableModelFamilyOptions.value.find(
      (option) => option.value === normalizeText(hostingModelFamily.value),
    )?.label || t("modelHostingPage.selectModelTypePlaceholder"),
);

const selectedHostVersionLabel = computed(() => {
  const option = selectableVersionOptions.value.find(
    (entry) => String(entry.value) === String(hostingModelId.value),
  );
  return option?.label || t("modelHostingPage.selectVersionPlaceholder");
});

const activeModalModelTypeLabel = computed(() =>
  activeModalModel.value
    ? getModelTypeLabel(classifyHostingModelFamily(activeModalModel.value), { loose: true })
    : "-",
);

const activeModalAccuracyLabel = computed(() => {
  const accuracy = resolveModelAccuracy(activeModalModel.value);
  return accuracy === null ? "-" : formatAccuracyLabel(accuracy);
});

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
  let url = "";
  const chatPath = normalizeText(hosting?.chat_path);
  if (chatPath) {
    url = `${API_BASE_URL}${chatPath}`;
  } else {
    const hostingId = normalizeText(hosting?.hosting_id);
    url = hostingId ? `${API_BASE_URL}/chatbot/model-hosting/${hostingId}/chat` : "";
  }
  if (url) {
    url += url.includes("?") ? "&stateful=true" : "?stateful=true";
  }
  return url;
};

const resolveDefaultHostableModel = () => {
  if (hostableModels.value.length === 0) {
    return null;
  }

  if (!isAdmin.value) {
    return hostableModels.value[0] || null;
  }

  const orderedOrganizationKeys = selectableOrganizationOptions.value.map((option) =>
    normalizeText(option.value),
  );

  for (const organizationKey of orderedOrganizationKeys) {
    const matchedModel = hostableModels.value.find(
      (model) => getSelectableOrganizationKey(model) === organizationKey,
    );
    if (matchedModel) {
      return matchedModel;
    }
  }

  return hostableModels.value[0] || null;
};

const resetHostModalSelection = () => {
  const preferredModel = resolveDefaultHostableModel();

  if (!preferredModel) {
    if (isAdmin.value) {
      hostingOrgKey.value = selectableOrganizationOptions.value[0]?.value || "";
    }
    hostingDatasetName.value = "";
    hostingModelFamily.value = "";
    hostingModelId.value = "";
    return;
  }

  if (isAdmin.value) {
    hostingOrgKey.value = getSelectableOrganizationKey(preferredModel);
  }
  hostingDatasetName.value = getModelDatasetLabel(preferredModel);
  hostingModelFamily.value = classifyHostingModelFamily(preferredModel);
  hostingModelId.value = String(resolveNumericModelId(preferredModel));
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
  } catch {
    await alertDialog(t("modelHostingPage.copyFailed"), {
      title: t("modelHostingPage.pageTitle"),
      variant: "error",
    });
  }
};

const openHostModal = () => {
  isHostModalOpen.value = true;
  closeHostModalMenus();
  modalHostedRecord.value = null;
  resetHostModalSelection();
};

const closeHostModal = () => {
  isHostModalOpen.value = false;
  closeHostModalMenus();
  modalHostedRecord.value = null;
};

const toggleStatusFilterMenu = () => {
  isStatusFilterMenuOpen.value = !isStatusFilterMenuOpen.value;
};

const selectStatusFilter = (value) => {
  statusFilter.value = String(value || "all");
  isStatusFilterMenuOpen.value = false;
};

const closeHostModalMenus = () => {
  isHostOrgMenuOpen.value = false;
  isHostDatasetMenuOpen.value = false;
  isHostModelFamilyMenuOpen.value = false;
  isHostModelMenuOpen.value = false;
};

const toggleHostOrgMenu = () => {
  isHostOrgMenuOpen.value = !isHostOrgMenuOpen.value;
  isHostDatasetMenuOpen.value = false;
  isHostModelFamilyMenuOpen.value = false;
  isHostModelMenuOpen.value = false;
};

const selectHostOrg = (value) => {
  hostingOrgKey.value = String(value || "");
  isHostOrgMenuOpen.value = false;
};

const toggleHostDatasetMenu = () => {
  isHostDatasetMenuOpen.value = !isHostDatasetMenuOpen.value;
  isHostOrgMenuOpen.value = false;
  isHostModelFamilyMenuOpen.value = false;
  isHostModelMenuOpen.value = false;
};

const selectHostDataset = (value) => {
  hostingDatasetName.value = String(value || "");
  isHostDatasetMenuOpen.value = false;
};

const toggleHostModelFamilyMenu = () => {
  isHostModelFamilyMenuOpen.value = !isHostModelFamilyMenuOpen.value;
  isHostOrgMenuOpen.value = false;
  isHostDatasetMenuOpen.value = false;
  isHostModelMenuOpen.value = false;
};

const selectHostModelFamily = (value) => {
  hostingModelFamily.value = String(value || "");
  isHostModelFamilyMenuOpen.value = false;
};

const toggleHostModelMenu = () => {
  isHostModelMenuOpen.value = !isHostModelMenuOpen.value;
  isHostOrgMenuOpen.value = false;
  isHostDatasetMenuOpen.value = false;
  isHostModelFamilyMenuOpen.value = false;
};

const selectHostModel = (value) => {
  const matchedOption = selectableVersionOptions.value.find(
    (option) => String(option.value) === String(value || ""),
  );
  if (!matchedOption || matchedOption.isHosted) {
    return;
  }
  hostingModelId.value = String(value || "");
  isHostModelMenuOpen.value = false;
};

const fetchModels = async () => {
  isLoadingModels.value = true;
  modelsLoadError.value = "";
  try {
    const response = await fetchTrainedModelsFullApi({ timeout: 12000 });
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

const toggleAllowGuest = async (hosting) => {
  isMutatingHosting.value = true;
  try {
    const response = await toggleAllowGuestApi(hosting.hosting_id);
    hosting.allow_guest = response?.data?.allow_guest ?? !hosting.allow_guest;
  } catch (error) {
    await alertDialog(
      getApiErrorMessage(error, "Failed to update guest access status."),
      { title: t("modelHostingPage.pageTitle"), variant: "error" }
    );
  } finally {
    isMutatingHosting.value = false;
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
        is_stateful: true,
      },
      { timeout: 12000 },
    );
    const payload = normalizeHostingRecord(response?.data);
    if (payload) {
      upsertLocalHostingRecord(payload);
      modalHostedRecord.value = payload;
    } else {
      await fetchHostings();
    }
    isHostModelMenuOpen.value = false;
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
  if (isHostOrgMenuOpen.value) {
    const dropdownRoot = hostOrgDropdownRef.value;
    if (!(dropdownRoot instanceof HTMLElement && dropdownRoot.contains(event.target))) {
      isHostOrgMenuOpen.value = false;
    }
  }
  if (isHostDatasetMenuOpen.value) {
    const dropdownRoot = hostDatasetDropdownRef.value;
    if (!(dropdownRoot instanceof HTMLElement && dropdownRoot.contains(event.target))) {
      isHostDatasetMenuOpen.value = false;
    }
  }
  if (isHostModelFamilyMenuOpen.value) {
    const dropdownRoot = hostModelFamilyDropdownRef.value;
    if (!(dropdownRoot instanceof HTMLElement && dropdownRoot.contains(event.target))) {
      isHostModelFamilyMenuOpen.value = false;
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
    } else {
      await fetchHostings();
    }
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
  selectableOrganizationOptions,
  (options) => {
    if (!isAdmin.value) {
      hostingOrgKey.value = "";
      return;
    }

    if (options.length === 0) {
      hostingOrgKey.value = "";
      return;
    }

    const stillExists = options.some((option) => option.value === normalizeText(hostingOrgKey.value));
    if (!stillExists) {
      hostingOrgKey.value = options[0].value;
    }
  },
  { immediate: true },
);

watch(
  selectableDatasetOptions,
  (options) => {
    if (options.length === 0) {
      hostingDatasetName.value = "";
      return;
    }

    const stillExists = options.some(
      (option) => normalizeText(option.value) === normalizeText(hostingDatasetName.value),
    );
    if (!stillExists) {
      hostingDatasetName.value = options[0].value;
    }
  },
  { immediate: true },
);

watch(
  selectableModelFamilyOptions,
  (options) => {
    if (options.length === 0) {
      hostingModelFamily.value = "";
      return;
    }

    const stillExists = options.some(
      (option) => normalizeText(option.value) === normalizeText(hostingModelFamily.value),
    );
    if (!stillExists) {
      hostingModelFamily.value = options[0].value;
    }
  },
  { immediate: true },
);

watch(
  selectableVersionOptions,
  (options) => {
    if (options.length === 0) {
      hostingModelId.value = "";
      return;
    }

    const selectableOptions = options.filter((option) => !option.isHosted);
    const currentSelection = options.find(
      (option) => String(option.value) === String(hostingModelId.value),
    );
    if (currentSelection && !currentSelection.isHosted) {
      return;
    }

    if (selectableOptions.length === 0) {
      hostingModelId.value = "";
      return;
    }

    hostingModelId.value = String(selectableOptions[0].value);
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
