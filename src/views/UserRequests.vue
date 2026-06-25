<template>
  <AppShell>
    <main class="feature-stage">
      <div class="main-container">
        <AppPageHeader
          container-class="app-page-header users-page-header"
          left-class="app-page-header-left"
          right-class="app-page-header-right"
          title-class="app-page-title app-page-title--flush page-title-with-info"
          line-collapse-storage-key="appPageHeaderLineCollapsed"
          :title="t('userAccessPage.title')"
          :info-aria-label="t('page.information')"
          :info-title="t('userAccessPage.infoTitle')"
          :info-lines="userAccessInfoLines"
        />

        <div class="content-wrapper">
          <div class="users-page">
            <!-- Tabbed Browser Container -->
            <div class="requests-tabbed-browser">
              <!-- Tabs Navigation & Export Dropdown -->
              <div class="page-segmented-tabs-wrap requests-tabs-wrap" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <AppSegmentedTabs
                  v-model="activeTab"
                  :options="requestTabs"
                  root-class="dataset-organization-tabs"
                />

                <!-- Combined Export Dropdown Button -->
                <div ref="exportMenuRef" class="file-menu-wrapper" style="margin-bottom: -1px; z-index: 3;">
                  <button
                    type="button"
                    class="model-action-button action menu-toggle"
                    @click.stop="toggleExportMenu"
                  >
                    <span>{{ t("common.export") }}</span>
                    <AppIcon name="export" />
                  </button>

                  <div v-if="isExportMenuOpen" class="file-menu app-dropdown-menu app-dropdown-menu-full">
                    <button type="button" class="file-menu-item" @click.stop="exportCsv">
                      {{ t("common.csv") }}
                    </button>
                    <button type="button" class="file-menu-item" @click.stop="exportExcel">
                      {{ t("common.excel") }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Pending Requests Tab Panel -->
              <section v-show="activeTab === 'pending'" class="requests-tab-panel">
                <header class="requests-tab-panel-head">
                  <div class="requests-tab-panel-copy">
                    <h2>{{ t("userRequestPage.pendingTitle") }}</h2>
                  </div>
                </header>

                <div class="dataset-table-wrap">
                  <DataTable
                    class="data-table prime-data-table dataset-table"
                    :value="pendingRequests"
                    data-key="id"
                    v-model:selection="selectedRequests"
                    :loading="isLoadingRequests"
                    :empty-message="t('userRequestPage.noPending')"
                  >
                    <Column selectionMode="multiple" :header-style="{ width: '3rem', textAlign: 'center' }" :body-style="{ textAlign: 'center' }" />
                    <Column field="email" :header="t('userRequestPage.emailColumn')">
                      <template #body="slotProps">
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <span>{{ slotProps.data.email }}</span>
                          <button
                            type="button"
                            style="border: none; background: transparent; padding: 2px; cursor: pointer; color: #94a3b8; display: inline-flex; align-items: center; justify-content: center;"
                            @click.stop="handleCopyText(slotProps.data.email, `email-${slotProps.data.id}`)"
                            :title="t('modelHostingPage.copy')"
                          >
                            <AppIcon :name="copiedKey === `email-${slotProps.data.id}` ? 'check' : 'duplicate'" style="font-size: 0.85rem;" />
                          </button>
                        </div>
                      </template>
                    </Column>
                    <Column field="org" :header="t('userRequestPage.orgColumn')">
                      <template #body="slotProps">
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <span>{{ slotProps.data.org }}</span>
                          <button
                            type="button"
                            style="border: none; background: transparent; padding: 2px; cursor: pointer; color: #94a3b8; display: inline-flex; align-items: center; justify-content: center;"
                            @click.stop="handleCopyText(slotProps.data.org, `org-${slotProps.data.id}`)"
                            :title="t('modelHostingPage.copy')"
                          >
                            <AppIcon :name="copiedKey === `org-${slotProps.data.id}` ? 'check' : 'duplicate'" style="font-size: 0.85rem;" />
                          </button>
                        </div>
                      </template>
                    </Column>
                    <Column field="status" :header="t('userRequestPage.statusColumn')" class="column-center">
                      <template #body="slotProps">
                        <span class="users-status-badge is-offline" style="text-transform: capitalize;">
                          {{ slotProps.data.status }}
                        </span>
                      </template>
                    </Column>
                    <Column :header="t('userRequestPage.dateColumn')" class="column-center">
                      <template #body="slotProps">
                        {{ new Date(slotProps.data.created_at).toLocaleString() }}
                      </template>
                    </Column>
                    <Column :header="t('userRequestPage.actionsColumn')" :header-style="{ width: '180px' }" class="column-center">
                      <template #body="slotProps">
                        <div style="display: flex; gap: 8px; justify-content: center; align-items: center;">
                          <button
                            type="button"
                            style="background-color: #45815e; border: none; color: white; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.85rem;"
                            @click="handleApproveRequest(slotProps.data)"
                          >
                            {{ t("userRequestPage.approveButton") }}
                          </button>
                          <button
                            type="button"
                            style="background-color: #ef4444; border: none; color: white; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.85rem;"
                            @click="handleRejectRequest(slotProps.data)"
                          >
                            {{ t("userRequestPage.rejectButton") }}
                          </button>
                        </div>
                      </template>
                    </Column>
                  </DataTable>
                </div>
              </section>

              <!-- Request Action Audit Log Tab Panel -->
              <section v-show="activeTab === 'history'" class="requests-tab-panel">
                <header class="requests-tab-panel-head">
                  <div class="requests-tab-panel-copy">
                    <h2>{{ t("userRequestPage.historyTitle") }}</h2>
                  </div>
                </header>

                <div class="dataset-table-wrap">
                  <DataTable
                    class="data-table prime-data-table dataset-table"
                    :value="requestHistory"
                    data-key="id"
                    :loading="isLoadingHistory"
                    :empty-message="t('userRequestPage.noHistory')"
                  >
                    <Column field="email" :header="t('userRequestPage.emailColumn')">
                      <template #body="slotProps">
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <span>{{ slotProps.data.email }}</span>
                          <button
                            type="button"
                            style="border: none; background: transparent; padding: 2px; cursor: pointer; color: #94a3b8; display: inline-flex; align-items: center; justify-content: center;"
                            @click.stop="handleCopyText(slotProps.data.email, `email-${slotProps.data.id}`)"
                            :title="t('modelHostingPage.copy')"
                          >
                            <AppIcon :name="copiedKey === `email-${slotProps.data.id}` ? 'check' : 'duplicate'" style="font-size: 0.85rem;" />
                          </button>
                        </div>
                      </template>
                    </Column>
                    <Column field="org" :header="t('userRequestPage.orgColumn')">
                      <template #body="slotProps">
                        <div style="display: flex; align-items: center; gap: 8px;">
                          <span>{{ slotProps.data.org }}</span>
                          <button
                            type="button"
                            style="border: none; background: transparent; padding: 2px; cursor: pointer; color: #94a3b8; display: inline-flex; align-items: center; justify-content: center;"
                            @click.stop="handleCopyText(slotProps.data.org, `org-${slotProps.data.id}`)"
                            :title="t('modelHostingPage.copy')"
                          >
                            <AppIcon :name="copiedKey === `org-${slotProps.data.id}` ? 'check' : 'duplicate'" style="font-size: 0.85rem;" />
                          </button>
                        </div>
                      </template>
                    </Column>
                    <Column field="action" :header="t('userRequestPage.actionColumn')" class="column-center">
                      <template #body="slotProps">
                        <span
                          :class="[
                            'users-status-badge',
                            slotProps.data.action === 'approve'
                              ? 'is-online'
                              : 'is-offline'
                          ]"
                          style="text-transform: capitalize;"
                        >
                          {{ slotProps.data.action === 'approve' ? t("userRequestPage.statusApproved") : t("userRequestPage.statusRejected") }}
                        </span>
                      </template>
                    </Column>
                    <Column field="action_by" :header="t('userRequestPage.actedByColumn')" />
                    <Column :header="t('userRequestPage.actionDateColumn')" class="column-center">
                      <template #body="slotProps">
                        {{ new Date(slotProps.data.acted_at).toLocaleString() }}
                      </template>
                    </Column>
                  </DataTable>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  </AppShell>
</template>

<script setup>
import "../styles/Users.css";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import AppSegmentedTabs from "../components/ui/AppSegmentedTabs.vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useConfiguredAuthStore } from "../auth/runtime/store";
import { useAppDialog } from "../composables/useAppDialog";
import {
  deleteUserApi,
  fetchOrganizationsApi,
  fetchUsersApi,
  updateOrganizationPresetsApi,
  updateUserApi,
  updateUserRoleApi,
  fetchAccountRequestsApi,
  approveAccountRequestApi,
  rejectAccountRequestApi,
  fetchAccountRequestsHistoryApi,
  exportAccountRequestsCsvApi,
  exportAccountRequestsExcelApi,
} from "../composables/backendApi";
import { downloadBlob } from "../composables/fileDownload";

const ROLE_ADMIN = "admin";
const ROLE_USER = "user";
const STATUS_ONLINE = "online";
const STATUS_OFFLINE = "offline";
const STATUS_DISABLED = "disabled";
const USER_MODAL_MODE_CREATE = "create";
const USER_MODAL_MODE_EDIT = "edit";

const authStore = useConfiguredAuthStore();
const { t } = useI18n();
const { alertDialog, confirmDialog } = useAppDialog();

// Tabs & Export state configuration
const activeTab = ref("pending");
const requestTabs = computed(() => [
  { value: "pending", label: t("userRequestPage.pendingTab") },
  { value: "history", label: t("userRequestPage.historyTab") },
]);

const isExportMenuOpen = ref(false);
const exportMenuRef = ref(null);
const toggleExportMenu = () => {
  isExportMenuOpen.value = !isExportMenuOpen.value;
};

const searchQuery = ref("");
const roleFilter = ref("all");
const statusFilter = ref("all");
const isRoleFilterMenuOpen = ref(false);
const isStatusFilterMenuOpen = ref(false);
const openInlineRoleMenuUserId = ref(null);
const savingInlineRoleUserId = ref(null);
const roleFilterMenuRef = ref(null);
const statusFilterMenuRef = ref(null);
const createOrganizationMenuRef = ref(null);
const userRoleMenuRef = ref(null);
const organizationPresetMenuRef = ref(null);
const isLoadingUsers = ref(false);
const userRecords = ref([]);
const organizations = ref([]);
const rowsPerPage = 8;
const paginationFirst = ref(0);
const isUserModalOpen = ref(false);
const isUserPhotoPreviewOpen = ref(false);
const previewPhotoUrl = ref("");
const previewPhotoUserName = ref("");
const isSavingUser = ref(false);
const userFormError = ref("");
const editingUserId = ref(null);
const userModalMode = ref(USER_MODAL_MODE_EDIT);
const isCreateOrganizationMenuOpen = ref(false);
const isUserRoleMenuOpen = ref(false);
const isOrganizationPresetModalOpen = ref(false);
const isOrganizationPresetMenuOpen = ref(false);
const isCreatePasswordVisible = ref(false);
const isCreateConfirmPasswordVisible = ref(false);
const isEditPasswordVisible = ref(false);
const isSavingOrganizationPresets = ref(false);
const organizationPresetError = ref("");
const selectedOrganizationPresetId = ref(0);
const organizationPresetDraft = ref([]);
const createOrganizationMenuStyle = ref({
  top: "0px",
  left: "0px",
  width: "0px",
  maxHeight: "320px",
  transform: "none",
});
const userRoleMenuStyle = ref({
  top: "0px",
  left: "0px",
  width: "0px",
  maxHeight: "320px",
  transform: "none",
});
const organizationPresetMenuStyle = ref({
  top: "0px",
  left: "0px",
  width: "0px",
  maxHeight: "320px",
  transform: "none",
});
const inlineRoleMenuStyle = ref({
  top: "0px",
  left: "0px",
});

const createEmptyUserForm = () => ({
  id: null,
  displayName: "",
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  organizationName: "",
  orgId: 0,
  role: ROLE_USER,
  status: STATUS_OFFLINE,
  authProvider: "local",
  password: "",
  confirmPassword: "",
});

const userForm = ref(createEmptyUserForm());

const normalizedCurrentUserEmail = computed(() =>
  String(authStore.backendUser?.email || "")
    .trim()
    .toLowerCase(),
);

const normalizedCurrentUserUsername = computed(() =>
  String(authStore.backendUser?.username || "").trim().toLowerCase(),
);

const userAccessInfoLines = computed(() => [
  t("userAccessPage.infoLine1"),
  t("userAccessPage.infoLine2"),
  t("userAccessPage.infoLine3"),
]);

const roleFilterOptions = computed(() => [
  { value: "all", label: t("userAccessPage.filters.allRoles") },
  { value: ROLE_ADMIN, label: t("userAccessPage.filters.roleAdmin") },
  { value: ROLE_USER, label: t("userAccessPage.filters.roleUser") },
]);

const statusFilterOptions = computed(() => [
  { value: "all", label: t("userAccessPage.filters.allStatuses") },
  { value: STATUS_ONLINE, label: t("userAccessPage.filters.statusOnline") },
  { value: STATUS_OFFLINE, label: t("userAccessPage.filters.statusOffline") },
  { value: STATUS_DISABLED, label: t("userAccessPage.filters.statusDisabled") },
]);

const assignableRoleOptions = computed(() => [
  { value: ROLE_ADMIN, label: t("userAccessPage.filters.roleAdmin") },
  { value: ROLE_USER, label: t("userAccessPage.filters.roleUser") },
]);

const selectedRoleFilterLabel = computed(
  () =>
    roleFilterOptions.value.find((option) => option.value === roleFilter.value)?.label ||
    t("userAccessPage.filters.allRoles"),
);

const selectedStatusFilterLabel = computed(
  () =>
    statusFilterOptions.value.find((option) => option.value === statusFilter.value)?.label ||
    t("userAccessPage.filters.allStatuses"),
);

const selectedCreateOrganizationLabel = computed(
  () =>
    organizations.value.find(
      (organization) => Number(organization.id) === Number(userForm.value.orgId),
    )?.name || "",
);

const selectedOrganizationPreset = computed(
  () =>
    organizations.value.find(
      (organization) => Number(organization.id) === Number(selectedOrganizationPresetId.value),
    ) || null,
);

const selectedOrganizationPresetLabel = computed(
  () => selectedOrganizationPreset.value?.name || "",
);

const isCreatingUser = computed(() => userModalMode.value === USER_MODAL_MODE_CREATE);

const userModalTitle = computed(() =>
  isCreatingUser.value
    ? t("userAccessPage.modal.createTitle")
    : t("userAccessPage.modal.editTitle"),
);

const userModalSubmitLabel = computed(() =>
  isCreatingUser.value
    ? t("userAccessPage.modal.saveCreate")
    : t("userAccessPage.modal.saveUpdate"),
);

const selectedUserRoleLabel = computed(() =>
  userForm.value.role === ROLE_ADMIN
    ? t("userAccessPage.filters.roleAdmin")
    : t("userAccessPage.filters.roleUser"),
);

const normalizeUsername = (value) =>
  Array.from(String(value || "").trim().toLowerCase())
    .filter((character) => /[\p{L}\p{N}]/u.test(character))
    .join("");

const generatedCreateUsername = computed(() => {
  const combinedName = normalizeUsername(
    `${userForm.value.firstName}${userForm.value.lastName}`,
  );
  if (combinedName) {
    return combinedName;
  }

  const emailLocalPart = String(userForm.value.email || "").trim().split("@")[0];
  return normalizeUsername(emailLocalPart);
});

const resolveEditableNameFields = (record) => {
  const firstName = String(record?.firstName || "").trim();
  const lastName = String(record?.lastName || "").trim();

  if (firstName || lastName) {
    return {
      firstName,
      lastName,
    };
  }

  const displayName = String(record?.displayName || "").trim();
  if (!displayName || displayName === "-" || displayName.includes("@")) {
    return {
      firstName: "",
      lastName: "",
    };
  }

  const parts = displayName.split(/\s+/).filter(Boolean);
  if (parts.length <= 1) {
    return {
      firstName: parts[0] || "",
      lastName: "",
    };
  }

  return {
    firstName: parts.slice(1).join(" "),
    lastName: parts[0] || "",
  };
};

const normalizeUserStatus = (row) => {
  const rawStatus = String(row?.status ?? row?.account_status ?? "")
    .trim()
    .toLowerCase();
  const isDisabledByStatus =
    rawStatus === STATUS_DISABLED ||
    rawStatus === "disable" ||
    rawStatus === "inactive";
  const isDisabledByFlag =
    row?.disabled === true ||
    row?.is_disabled === true ||
    row?.active === false ||
    row?.is_active === false ||
    row?.enabled === false ||
    row?.is_enabled === false;

  if (isDisabledByStatus || isDisabledByFlag) {
    return STATUS_DISABLED;
  }

  if (rawStatus === STATUS_ONLINE) {
    return STATUS_ONLINE;
  }

  if (rawStatus === STATUS_OFFLINE) {
    return STATUS_OFFLINE;
  }

  return row?.is_current_user ? STATUS_ONLINE : STATUS_OFFLINE;
};

const normalizeBackendUser = (row) => {
  const isCurrentUser = Boolean(row?.is_current_user);
  const nextRole = String(row?.role || ROLE_USER).trim().toLowerCase() === ROLE_ADMIN
    ? ROLE_ADMIN
    : ROLE_USER;
  const nextStatus = normalizeUserStatus(row);
  const firstName = String(row?.first_name || "").trim();
  const lastName = String(row?.last_name || "").trim();
  const fallbackDisplayName = [lastName, firstName].filter(Boolean).join(" ").trim();

  return {
    id: Number(row?.id || 0),
    orgId: Number(row?.org_id || 0),
    firstName,
    lastName,
    username: String(row?.username || "").trim(),
    displayName: String(row?.display_name || fallbackDisplayName || row?.username || row?.email || "-").trim(),
    email: String(row?.email || "").trim(),
    photoUrl: String(row?.photo_url || "").trim(),
    organizationName: String(row?.organization_name || `Organization ${row?.org_id || ""}`).trim(),
    role: nextRole,
    status: nextStatus,
    authProvider: String(row?.auth_provider || "local").trim().toLowerCase() || "local",
    isCurrentUser,
  };
};

const createOrganizationPresetDraft = (values = []) => {
  const nextValues = Array.isArray(values)
    ? values
      .map((candidate) => String(candidate || "").trim())
      .filter(Boolean)
    : [];

  return nextValues.length > 0 ? nextValues : [""];
};

const normalizePresetValues = (value) => {
  const normalizedValues = [];
  const seenValues = new Set();

  for (const candidate of Array.isArray(value) ? value : []) {
    const normalizedCandidate = String(candidate || "").trim();
    if (!normalizedCandidate) {
      continue;
    }

    const dedupeKey = normalizedCandidate.toLowerCase();
    if (seenValues.has(dedupeKey)) {
      continue;
    }

    seenValues.add(dedupeKey);
    normalizedValues.push(normalizedCandidate);
  }

  return normalizedValues;
};

const loadUsers = async () => {
  isLoadingUsers.value = true;
  try {
    const response = await fetchUsersApi();
    const rows = Array.isArray(response?.data) ? response.data : [];
    userRecords.value = rows.map((row) => normalizeBackendUser(row))
      .filter((record) => Number(record.id) > 0);
  } catch (error) {
    console.error("[users] Could not load users.", error);
    userRecords.value = [];
    await alertDialog(t("userAccessPage.alerts.loadFailed"), {
      title: t("userAccessPage.title"),
      variant: "warning",
      confirmText: t("common.ok"),
    });
  } finally {
    isLoadingUsers.value = false;
  }
};

const loadOrganizations = async () => {
  try {
    const response = await fetchOrganizationsApi();
    const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
    organizations.value = rows
      .map((row) => ({
        id: Number(row?.id || 0),
        name: String(row?.name || "").trim(),
        presetValues: Array.isArray(row?.preset_values)
          ? row.preset_values
            .map((candidate) => String(candidate || "").trim())
            .filter(Boolean)
          : [],
      }))
      .filter((row) => row.id > 0 && row.name);
  } catch (error) {
    console.error("[users] Could not load organizations.", error);
    organizations.value = [];
  }
};

const closeUserModalMenus = () => {
  isCreateOrganizationMenuOpen.value = false;
  isUserRoleMenuOpen.value = false;
};

const closeOrganizationPresetMenu = () => {
  isOrganizationPresetMenuOpen.value = false;
};

const buildFloatingSelectMenuStyle = (triggerElement) => {
  const rect = triggerElement?.getBoundingClientRect?.();
  if (!rect) {
    return {
      top: "0px",
      left: "0px",
      width: "0px",
      maxHeight: "320px",
      transform: "none",
    };
  }

  const viewportPadding = 16;
  const preferredMaxHeight = 320;
  const availableBelow = Math.max(160, window.innerHeight - rect.bottom - viewportPadding - 8);
  const availableAbove = Math.max(160, rect.top - viewportPadding - 8);
  const shouldOpenUpward = availableBelow < 220 && availableAbove > availableBelow;
  const safeWidth = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
  const safeLeft = Math.min(
    window.innerWidth - viewportPadding - safeWidth,
    Math.max(viewportPadding, rect.left),
  );

  return {
    top: `${Math.round(shouldOpenUpward ? rect.top - 8 : rect.bottom + 8)}px`,
    left: `${Math.round(safeLeft)}px`,
    width: `${Math.round(safeWidth)}px`,
    maxHeight: `${Math.round(Math.min(preferredMaxHeight, shouldOpenUpward ? availableAbove : availableBelow))}px`,
    transform: shouldOpenUpward ? "translateY(-100%)" : "none",
  };
};

const resetPasswordVisibility = () => {
  isCreatePasswordVisible.value = false;
  isCreateConfirmPasswordVisible.value = false;
  isEditPasswordVisible.value = false;
};

const closeInlineRoleMenu = () => {
  openInlineRoleMenuUserId.value = null;
};

const updateInlineRoleMenuPosition = (triggerElement) => {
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

  inlineRoleMenuStyle.value = {
    top: `${Math.round(rect.bottom + 8)}px`,
    left: `${Math.round(clampedLeft)}px`,
  };
};

const toggleRoleFilterMenu = () => {
  isRoleFilterMenuOpen.value = !isRoleFilterMenuOpen.value;
  if (isRoleFilterMenuOpen.value) {
    isStatusFilterMenuOpen.value = false;
  }
};

const toggleStatusFilterMenu = () => {
  isStatusFilterMenuOpen.value = !isStatusFilterMenuOpen.value;
  if (isStatusFilterMenuOpen.value) {
    isRoleFilterMenuOpen.value = false;
  }
};

const selectRoleFilter = (value) => {
  roleFilter.value = String(value || "all");
  isRoleFilterMenuOpen.value = false;
};

const selectStatusFilter = (value) => {
  statusFilter.value = String(value || "all");
  isStatusFilterMenuOpen.value = false;
};

const toggleCreateOrganizationMenu = (event) => {
  if (organizations.value.length === 0) {
    return;
  }
  isCreateOrganizationMenuOpen.value = !isCreateOrganizationMenuOpen.value;
  if (isCreateOrganizationMenuOpen.value) {
    isUserRoleMenuOpen.value = false;
    createOrganizationMenuStyle.value = buildFloatingSelectMenuStyle(event?.currentTarget);
  }
};

const selectCreateOrganization = (organization) => {
  userForm.value.orgId = Number(organization?.id || 0);
  userForm.value.organizationName = String(organization?.name || "").trim();
  isCreateOrganizationMenuOpen.value = false;
};

const applyOrganizationPresetSelection = (organization) => {
  selectedOrganizationPresetId.value = Number(organization?.id || 0);
  organizationPresetDraft.value = createOrganizationPresetDraft(organization?.presetValues);
  organizationPresetError.value = "";
  closeOrganizationPresetMenu();
};

const addOrganizationPresetField = () => {
  organizationPresetDraft.value = [...organizationPresetDraft.value, ""];
};

const removeOrganizationPresetField = (index) => {
  const nextValues = organizationPresetDraft.value.filter((_, rowIndex) => rowIndex !== index);
  organizationPresetDraft.value = nextValues.length > 0 ? nextValues : [""];
};

const toggleOrganizationPresetMenu = (event) => {
  if (organizations.value.length === 0) {
    return;
  }
  isOrganizationPresetMenuOpen.value = !isOrganizationPresetMenuOpen.value;
  if (isOrganizationPresetMenuOpen.value) {
    organizationPresetMenuStyle.value = buildFloatingSelectMenuStyle(event?.currentTarget);
  }
};

const selectOrganizationPresetOrg = (organization) => {
  applyOrganizationPresetSelection(organization);
};

const toggleUserRoleMenu = (event) => {
  isUserRoleMenuOpen.value = !isUserRoleMenuOpen.value;
  if (isUserRoleMenuOpen.value) {
    isCreateOrganizationMenuOpen.value = false;
    userRoleMenuStyle.value = buildFloatingSelectMenuStyle(event?.currentTarget);
  }
};

const selectUserRole = (roleValue) => {
  userForm.value.role =
    String(roleValue || "").trim().toLowerCase() === ROLE_ADMIN ? ROLE_ADMIN : ROLE_USER;
  isUserRoleMenuOpen.value = false;
};

const toggleInlineRoleMenu = (userId, event) => {
  if (!currentSessionCanManage.value) {
    return;
  }
  const normalizedUserId = Number(userId);
  if (openInlineRoleMenuUserId.value === normalizedUserId) {
    closeInlineRoleMenu();
    return;
  }

  updateInlineRoleMenuPosition(event?.currentTarget);
  openInlineRoleMenuUserId.value = normalizedUserId;
};

const selectInlineRole = async (record, nextRoleValue) => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  const normalizedRole =
    String(nextRoleValue || "").trim().toLowerCase() === ROLE_ADMIN ? ROLE_ADMIN : ROLE_USER;

  if (normalizedRole === record.role) {
    closeInlineRoleMenu();
    return;
  }

  const isConfirmed = await confirmDialog(
    t("userAccessPage.alerts.roleChangeConfirm", {
      name: resolveUserActionTargetName(record),
      role: resolveRoleLabel(normalizedRole),
    }),
    {
      title: t("userAccessPage.alerts.roleChangeTitle"),
      variant: "warning",
      confirmText: t("common.confirm"),
      cancelText: t("common.cancel"),
    },
  );

  if (!isConfirmed) {
    closeInlineRoleMenu();
    return;
  }

  savingInlineRoleUserId.value = Number(record.id);
  try {
    const response = await updateUserRoleApi(record.id, {
      role: normalizedRole,
    });
    const savedRole =
      String(response?.data?.role || normalizedRole).trim().toLowerCase() === ROLE_ADMIN
        ? ROLE_ADMIN
        : ROLE_USER;

    userRecords.value = userRecords.value.map((item) =>
      Number(item.id) === Number(record.id)
        ? {
            ...item,
            role: savedRole,
          }
        : item,
    );
    closeInlineRoleMenu();
  } catch (error) {
    console.error("[users] Could not update user role inline.", error);
    await alertDialog(
      String(error?.response?.data?.detail || "").trim() || t("userAccessPage.alerts.saveFailed"),
      {
        title: t("userAccessPage.modal.editTitle"),
        variant: "warning",
      },
    );
  } finally {
    savingInlineRoleUserId.value = null;
  }
};

const handleUsersPagePointerDown = (event) => {
  const target = event.target;
  if (
    roleFilterMenuRef.value &&
    !roleFilterMenuRef.value.contains(target)
  ) {
    isRoleFilterMenuOpen.value = false;
  }
  if (
    statusFilterMenuRef.value &&
    !statusFilterMenuRef.value.contains(target)
  ) {
    isStatusFilterMenuOpen.value = false;
  }
  if (
    createOrganizationMenuRef.value &&
    !createOrganizationMenuRef.value.contains(target) &&
    !target?.closest?.(".users-modal-select-dropdown--floating")
  ) {
    isCreateOrganizationMenuOpen.value = false;
  }
  if (
    userRoleMenuRef.value &&
    !userRoleMenuRef.value.contains(target) &&
    !target?.closest?.(".users-modal-select-dropdown--floating")
  ) {
    isUserRoleMenuOpen.value = false;
  }
  if (
    organizationPresetMenuRef.value &&
    !organizationPresetMenuRef.value.contains(target) &&
    !target?.closest?.(".users-modal-select-dropdown--floating")
  ) {
    closeOrganizationPresetMenu();
  }
  if (
    !target?.closest?.(".users-inline-role-menu") &&
    !target?.closest?.(".users-inline-role-options--floating")
  ) {
    closeInlineRoleMenu();
  }
  if (
    exportMenuRef.value &&
    !exportMenuRef.value.contains(target)
  ) {
    isExportMenuOpen.value = false;
  }
};

const handleViewportFloatingMenuReset = (event) => {
  const target = event?.target;
  if (target?.closest?.(".users-modal-select-dropdown--floating")) {
    return;
  }

  closeInlineRoleMenu();
  closeUserModalMenus();
  closeOrganizationPresetMenu();
  isExportMenuOpen.value = false;
};

onMounted(() => {
  loadOrganizations();
  loadUsers();
  document.addEventListener("pointerdown", handleUsersPagePointerDown);
  window.addEventListener("resize", handleViewportFloatingMenuReset);
  document.addEventListener("scroll", handleViewportFloatingMenuReset, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleUsersPagePointerDown);
  window.removeEventListener("resize", handleViewportFloatingMenuReset);
  document.removeEventListener("scroll", handleViewportFloatingMenuReset, true);
});

watch(
  () => [authStore.backendUser?.id, authStore.backendUser?.email, authStore.backendUser?.username],
  () => {
    if (!authStore.isAuthenticated) {
      userRecords.value = [];
      return;
    }
    loadUsers();
  },
);

const currentSessionRecord = computed(() =>
  userRecords.value.find((record) => {
    const sameEmail = normalizedCurrentUserEmail.value && String(record.email || "").trim().toLowerCase() === normalizedCurrentUserEmail.value;
    const sameUsername = normalizedCurrentUserUsername.value && String(record.username || "").trim().toLowerCase() === normalizedCurrentUserUsername.value;
    const sameId = authStore.backendUser?.id != null && Number(record.id) === Number(authStore.backendUser.id);
    return sameEmail || sameUsername || sameId || record.isCurrentUser;
  }) || null,
);

const currentSessionCanManage = computed(() => {
  const record = currentSessionRecord.value;
  if (!record) {
    return String(authStore.backendUser?.role || "").trim().toLowerCase() === ROLE_ADMIN;
  }
  return record.role === ROLE_ADMIN;
});

const totalUsersCount = computed(() => userRecords.value.length);
const onlineUsersCount = computed(() => userRecords.value.filter((record) => record.status === STATUS_ONLINE).length);
const adminUsersCount = computed(() => userRecords.value.filter((record) => record.role === ROLE_ADMIN).length);
const standardUsersCount = computed(() => userRecords.value.filter((record) => record.role === ROLE_USER).length);

const filteredUsers = computed(() => {
  const keyword = String(searchQuery.value || "").trim().toLowerCase();
  return [...userRecords.value]
    .filter((record) => {
      const matchesRole = roleFilter.value === "all" || record.role === roleFilter.value;
      const matchesStatus = statusFilter.value === "all" || record.status === statusFilter.value;
      const haystack = [record.id, record.username, record.displayName, record.email, record.organizationName, record.role, record.status]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !keyword || haystack.includes(keyword);
      return matchesRole && matchesStatus && matchesSearch;
    })
    .sort((left, right) => Number(left.id) - Number(right.id));
});

const paginatedUsers = computed(() =>
  filteredUsers.value.slice(paginationFirst.value, paginationFirst.value + rowsPerPage),
);

const paginationFirstRecord = computed(() =>
  filteredUsers.value.length === 0 ? 0 : paginationFirst.value + 1,
);

const paginationLastRecord = computed(() =>
  Math.min(paginationFirst.value + rowsPerPage, filteredUsers.value.length),
);

const totalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / rowsPerPage)));

const currentPage = computed(() => Math.floor(paginationFirst.value / rowsPerPage) + 1);

const visiblePageNumbers = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  if (total <= 3) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 2) {
    return [1, 2, 3];
  }
  if (current >= total - 1) {
    return [total - 2, total - 1, total];
  }
  return [current - 1, current, current + 1];
});

const getUserInitials = (value) => {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  const raw = String(value || "").replace(/[^a-zA-Z0-9]+/g, "");
  return String(raw.slice(0, 2) || "?").toUpperCase();
};

const openUserPhotoPreview = (record) => {
  const nextPhotoUrl = String(record?.photoUrl || "").trim();
  if (!nextPhotoUrl) {
    return;
  }
  previewPhotoUrl.value = nextPhotoUrl;
  previewPhotoUserName.value = String(record?.displayName || "").trim();
  isUserPhotoPreviewOpen.value = true;
};

const closeUserPhotoPreview = () => {
  isUserPhotoPreviewOpen.value = false;
  previewPhotoUrl.value = "";
  previewPhotoUserName.value = "";
};

const resolveStatusLabel = (value) =>
  value === STATUS_ONLINE
    ? t("userAccessPage.filters.statusOnline")
    : value === STATUS_DISABLED
      ? t("userAccessPage.filters.statusDisabled")
      : t("userAccessPage.filters.statusOffline");

const resolveStatusBadgeClass = (value) =>
  value === STATUS_ONLINE
    ? "is-online"
    : value === STATUS_DISABLED
      ? "is-disabled"
      : "is-offline";

const resolveRoleLabel = (value) =>
  value === ROLE_ADMIN ? t("userAccessPage.filters.roleAdmin") : t("userAccessPage.filters.roleUser");

const resolveUserActionTargetName = (record) => {
  const displayName = String(record?.displayName || "").trim();
  if (displayName && displayName !== "-") {
    return displayName;
  }

  const fullName = [record?.lastName, record?.firstName]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" ")
    .trim();
  if (fullName) {
    return fullName;
  }

  const username = String(record?.username || "").trim();
  if (username) {
    return username;
  }

  const email = String(record?.email || "").trim();
  if (email) {
    return email;
  }

  const numericId = Number(record?.id || 0);
  return numericId > 0 ? `#${numericId}` : "-";
};

const resolveUserFormActionTargetName = () => {
  const fullName = [userForm.value.lastName, userForm.value.firstName]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" ")
    .trim();
  if (fullName) {
    return fullName;
  }

  const displayName = String(userForm.value.displayName || "").trim();
  if (displayName && displayName !== "-") {
    return displayName;
  }

  const username = String(
    isCreatingUser.value ? generatedCreateUsername.value : userForm.value.username,
  ).trim();
  if (username) {
    return username;
  }

  const email = String(userForm.value.email || "").trim();
  if (email) {
    return email;
  }

  return "-";
};

const goToPage = (page) => {
  const safePage = Math.min(Math.max(Number(page) || 1, 1), totalPages.value);
  paginationFirst.value = (safePage - 1) * rowsPerPage;
};

const goToPreviousPage = () => {
  if (currentPage.value <= 1) return;
  goToPage(currentPage.value - 1);
};

const goToNextPage = () => {
  if (currentPage.value >= totalPages.value) return;
  goToPage(currentPage.value + 1);
};

watch([searchQuery, roleFilter, statusFilter], () => {
  paginationFirst.value = 0;
});

const openManageUserModal = async (record) => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (String(record?.authProvider || "").trim().toLowerCase() === "fsa_sso") {
    await alertDialog(t("userAccessPage.alerts.ssoManagedUserReadonly"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (organizations.value.length === 0) {
    await loadOrganizations();
  }

  const editableNames = resolveEditableNameFields(record);

  userModalMode.value = USER_MODAL_MODE_EDIT;
  editingUserId.value = Number(record.id);
  userForm.value = {
    id: Number(record.id),
    displayName: String(record.displayName || ""),
    firstName: editableNames.firstName,
    lastName: editableNames.lastName,
    username: String(record.username || "").trim(),
    email: String(record.email || ""),
    organizationName: String(record.organizationName || ""),
    orgId: Number(record.orgId || 0),
    role: record.role === ROLE_ADMIN ? ROLE_ADMIN : ROLE_USER,
    status:
      record.status === STATUS_ONLINE
        ? STATUS_ONLINE
        : record.status === STATUS_DISABLED
          ? STATUS_DISABLED
          : STATUS_OFFLINE,
    authProvider: String(record.authProvider || "local").trim().toLowerCase() || "local",
    password: "",
    confirmPassword: "",
  };
  closeUserModalMenus();
  resetPasswordVisibility();
  userFormError.value = "";
  isUserModalOpen.value = true;
};

const openCreateUserModal = async () => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  await alertDialog(t("userAccessPage.alerts.ssoProvisioningOnly"), {
    title: t("common.notice"),
    variant: "warning",
  });
};

const openOrganizationPresetModal = async () => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (organizations.value.length === 0) {
    await loadOrganizations();
  }

  if (organizations.value.length === 0) {
    organizationPresetError.value = t("userAccessPage.organizationPresets.noOrganizations");
    isOrganizationPresetModalOpen.value = true;
    return;
  }

  const preferredOrganization =
    organizations.value.find(
      (organization) => Number(organization.id) === Number(selectedOrganizationPresetId.value),
    ) || organizations.value[0];

  applyOrganizationPresetSelection(preferredOrganization);
  isOrganizationPresetModalOpen.value = true;
};

const closeOrganizationPresetModal = () => {
  if (isSavingOrganizationPresets.value) {
    return;
  }

  isOrganizationPresetModalOpen.value = false;
  organizationPresetError.value = "";
  closeOrganizationPresetMenu();
};

const resetUserModalState = () => {
  isUserModalOpen.value = false;
  editingUserId.value = null;
  userModalMode.value = USER_MODAL_MODE_EDIT;
  closeUserModalMenus();
  resetPasswordVisibility();
  userFormError.value = "";
  userForm.value = createEmptyUserForm();
};

const closeUserModal = () => {
  if (isSavingUser.value) {
    return;
  }
  resetUserModalState();
};

const handleSaveOrganizationPresets = async () => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (!selectedOrganizationPresetId.value) {
    organizationPresetError.value = t("auth.organizationRequired");
    return;
  }

  isSavingOrganizationPresets.value = true;
  organizationPresetError.value = "";

  try {
    const presetValues = normalizePresetValues(organizationPresetDraft.value);
    const response = await updateOrganizationPresetsApi(selectedOrganizationPresetId.value, {
      preset_values: presetValues,
    });

    const savedOrganization = {
      id: Number(response?.data?.id || selectedOrganizationPresetId.value),
      name: String(
        response?.data?.name || selectedOrganizationPreset.value?.name || "",
      ).trim(),
      presetValues: Array.isArray(response?.data?.preset_values)
        ? response.data.preset_values
          .map((candidate) => String(candidate || "").trim())
          .filter(Boolean)
        : presetValues,
    };

    organizations.value = organizations.value.map((organization) =>
      Number(organization.id) === Number(savedOrganization.id)
        ? savedOrganization
        : organization,
    );
    applyOrganizationPresetSelection(savedOrganization);
    closeOrganizationPresetModal();
  } catch (error) {
    console.error("[users] Could not update organization presets.", error);
    organizationPresetError.value =
      String(error?.response?.data?.detail || "").trim() ||
      t("userAccessPage.organizationPresets.saveFailed");
  } finally {
    isSavingOrganizationPresets.value = false;
  }
};

const handleSaveUser = async () => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  userFormError.value = "";

  if (isCreatingUser.value) {
    userFormError.value = t("userAccessPage.alerts.ssoProvisioningOnly");
    return;
  } else {
    if (!editingUserId.value) {
      resetUserModalState();
      return;
    }

    const normalizedUsername = String(userForm.value.username || "").trim();
    const normalizedEmail = String(userForm.value.email || "").trim();
    if (!normalizedUsername || !normalizedEmail || !userForm.value.orgId) {
      userFormError.value = t("userAccessPage.alerts.saveValidation");
      return;
    }
  }

  const isConfirmed = await confirmDialog(
    t(
      isCreatingUser.value
        ? "userAccessPage.alerts.createConfirm"
        : "userAccessPage.alerts.updateConfirm",
      {
        name: resolveUserFormActionTargetName(),
      },
    ),
    {
      title: t(
        isCreatingUser.value
          ? "userAccessPage.alerts.createTitle"
          : "userAccessPage.alerts.updateTitle",
      ),
      variant: isCreatingUser.value ? "question" : "warning",
      confirmText: t(isCreatingUser.value ? "common.create" : "common.update"),
      cancelText: t("common.cancel"),
    },
  );

  if (!isConfirmed) {
    return;
  }

  isSavingUser.value = true;

  try {
    if (isCreatingUser.value) {
      userFormError.value = t("userAccessPage.alerts.ssoProvisioningOnly");
      return;
    }

    await updateUserApi(editingUserId.value, {
      username: String(userForm.value.username || "").trim(),
      email: String(userForm.value.email || "").trim(),
      first_name: String(userForm.value.firstName || "").trim() || undefined,
      last_name: String(userForm.value.lastName || "").trim() || undefined,
      org_id: Number(userForm.value.orgId),
    });

    await loadUsers();
    if (Number(editingUserId.value) === Number(authStore.backendUser?.id || 0)) {
      await authStore.syncBackendProfile();
    }

    resetUserModalState();
  } catch (error) {
    console.error(
      isCreatingUser.value
        ? "[users] Could not create user."
        : "[users] Could not update user.",
      error,
    );
    userFormError.value =
      String(error?.response?.data?.detail || "").trim() ||
      t(
        isCreatingUser.value
          ? "userAccessPage.alerts.createFailed"
          : "userAccessPage.alerts.saveFailed",
      );
  } finally {
    isSavingUser.value = false;
  }
};

const handleDeleteUser = async (record) => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  if (record?.isCurrentUser) {
    await alertDialog(t("userAccessPage.alerts.selfDeleteBlocked"), {
      title: t("userAccessPage.alerts.deleteTitle"),
      variant: "warning",
    });
    return;
  }

  const isConfirmed = await confirmDialog(
    t("userAccessPage.alerts.deleteConfirm", {
      name: record?.displayName || "-",
    }),
    {
      title: t("userAccessPage.alerts.deleteTitle"),
      variant: "warning",
      confirmText: t("common.delete"),
      cancelText: t("common.cancel"),
    },
  );

  if (!isConfirmed) {
    return;
  }

  try {
    await deleteUserApi(record.id);
    userRecords.value = userRecords.value.filter((item) => Number(item.id) !== Number(record.id));
  } catch (error) {
    console.error("[users] Could not delete user.", error);
    await alertDialog(
      String(error?.response?.data?.detail || "").trim() || t("userAccessPage.alerts.deleteUnavailable"),
      {
        title: t("userAccessPage.alerts.deleteTitle"),
        variant: "warning",
      },
    );
  }
};

const pendingRequests = ref([]);
const requestHistory = ref([]);
const selectedRequests = ref([]);
const copiedKey = ref("");
let copiedKeyTimerId = null;

const handleCopyText = async (text, key) => {
  if (!text) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    copiedKey.value = key;
    if (copiedKeyTimerId) {
      clearTimeout(copiedKeyTimerId);
    }
    copiedKeyTimerId = setTimeout(() => {
      copiedKey.value = "";
    }, 1800);
  } catch (error) {
    console.error("Failed to copy text", error);
  }
};

onBeforeUnmount(() => {
  if (copiedKeyTimerId) {
    clearTimeout(copiedKeyTimerId);
  }
});

const isLoadingRequests = ref(false);
const isLoadingHistory = ref(false);

const loadRequests = async () => {
  isLoadingRequests.value = true;
  try {
    const response = await fetchAccountRequestsApi();
    pendingRequests.value = response?.data || [];
  } catch (error) {
    console.error("[requests] Failed to fetch account requests", error);
  } finally {
    isLoadingRequests.value = false;
  }
};

const loadHistory = async () => {
  isLoadingHistory.value = true;
  try {
    const response = await fetchAccountRequestsHistoryApi();
    requestHistory.value = response?.data || [];
  } catch (error) {
    console.error("[requests] Failed to fetch request history", error);
  } finally {
    isLoadingHistory.value = false;
  }
};

const handleApproveRequest = async (request) => {
  const isConfirmed = await confirmDialog(
    t("userRequestPage.approveConfirm", { email: request.email }),
    {
      title: t("userRequestPage.approveTitle"),
      variant: "info",
      confirmText: t("userRequestPage.approveButton"),
      cancelText: t("common.cancel"),
    }
  );
  if (!isConfirmed) return;

  try {
    await approveAccountRequestApi(request.id);
    await loadRequests();
    await loadHistory();
  } catch (error) {
    await alertDialog(
      String(error?.response?.data?.detail || "").trim() || t("userRequestPage.approveFailed"),
      { title: t("common.error"), variant: "warning" }
    );
  }
};

const handleRejectRequest = async (request) => {
  const isConfirmed = await confirmDialog(
    t("userRequestPage.rejectConfirm", { email: request.email }),
    {
      title: t("userRequestPage.rejectTitle"),
      variant: "warning",
      confirmText: t("userRequestPage.rejectButton"),
      cancelText: t("common.cancel"),
    }
  );
  if (!isConfirmed) return;

  try {
    await rejectAccountRequestApi(request.id);
    await loadRequests();
    await loadHistory();
  } catch (error) {
    await alertDialog(
      String(error?.response?.data?.detail || "").trim() || t("userRequestPage.rejectFailed"),
      { title: t("common.error"), variant: "warning" }
    );
  }
};

const exportCsv = async () => {
  if (selectedRequests.value.length === 0) {
    await alertDialog(t("userRequestPage.selectRequiredToExport"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  const idsString = selectedRequests.value.map((r) => r.id).join(",");
  try {
    const response = await exportAccountRequestsCsvApi({ params: { ids: idsString } });
    downloadBlob(response.data, "account_requests.csv");
    selectedRequests.value = [];
    await loadRequests();
    await loadHistory();
  } catch (error) {
    await alertDialog(t("userRequestPage.exportCsvFailed"), { title: t("common.error"), variant: "warning" });
  }
};

const exportExcel = async () => {
  if (selectedRequests.value.length === 0) {
    await alertDialog(t("userRequestPage.selectRequiredToExport"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  const idsString = selectedRequests.value.map((r) => r.id).join(",");
  try {
    const response = await exportAccountRequestsExcelApi({ params: { ids: idsString } });
    const isCsv = response.data.type === "text/csv";
    const filename = isCsv ? "account_requests.csv" : "account_requests.xlsx";
    downloadBlob(response.data, filename);
    selectedRequests.value = [];
    await loadRequests();
    await loadHistory();
  } catch (error) {
    await alertDialog(t("userRequestPage.exportExcelFailed"), { title: t("common.error"), variant: "warning" });
  }
};

onMounted(() => {
  void loadRequests();
  void loadHistory();
});
</script>

<style scoped>
.requests-tabbed-browser {
  display: grid;
  width: 100%;
  min-width: 0;
}

.requests-tabs-wrap {
  position: relative;
  width: 100%;
  margin: 0 0 0.85rem;
}

.requests-tabs-wrap::after {
  display: none;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs) {
  display: inline-flex;
  align-items: stretch;
  gap: 0;
  width: auto;
  max-width: 100%;
  border: 1px solid #c9d7cf;
  border-radius: var(--app-control-radius);
  background: #ffffff;
  box-shadow: none;
  overflow: hidden;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item) {
  min-height: 42px;
  padding: 0.62rem 0.95rem;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: #475569;
  font-weight: 500;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item + .app-segmented-tabs__item) {
  margin-left: 0;
  border-left: 1px solid #d7e1db;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item:hover:not(:disabled):not(.is-active)),
.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item:focus-visible:not(:disabled):not(.is-active)) {
  background: #f8fafc;
  color: #166534;
  border-color: transparent;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item.is-active) {
  background: #eef6f0;
  color: #166534;
  font-weight: 600;
  border-color: transparent;
}

.requests-tabs-wrap :deep(.dataset-organization-tabs .app-segmented-tabs__item.is-active::after) {
  display: none;
}

.requests-tab-panel {
  border: 1px solid #c9d7cf;
  border-radius: var(--app-card-radius);
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

.requests-tab-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1rem 0.85rem;
  border-bottom: 1px solid rgba(185, 206, 192, 0.55);
}

.requests-tab-panel-copy h2 {
  margin: 0;
  color: #166534;
  font-size: var(--app-section-title-font-size);
  line-height: var(--app-section-title-line-height);
  font-weight: 700;
}

.dataset-table-wrap {
  overflow-x: auto;
  border: 0;
  border-radius: 0;
  background: transparent;
  scrollbar-width: thin;
  scrollbar-color: #9ca3af #e5e7eb;
}

.dataset-table-wrap::-webkit-scrollbar {
  height: 10px;
}

.dataset-table-wrap::-webkit-scrollbar-track {
  background: #e5e7eb;
  border-radius: 999px;
}

.dataset-table-wrap::-webkit-scrollbar-thumb {
  background: #9ca3af;
  border-radius: 999px;
  border: 2px solid #e5e7eb;
}

.dataset-table-wrap::-webkit-scrollbar-thumb:hover {
  background: #334155;
}

.dataset-table {
  width: 100%;
  font-size: var(--app-text-sm);
}

.dataset-table :deep(.p-datatable-table) {
  min-width: 920px;
}

.dataset-table :deep(.p-datatable-thead > tr > th) {
  background-color: #f3f4f6;
  padding: 0.95rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
  font-size: var(--app-text-base);
  font-weight: 700;
  color: #374151;
}

.dataset-table :deep(.p-datatable-thead > tr > th:last-child),
.dataset-table :deep(.p-datatable-tbody > tr > td:last-child) {
  white-space: nowrap;
}

.dataset-table :deep(.p-datatable-tbody > tr > td) {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
  color: #4b5563;
  overflow: visible;
}

.dataset-table :deep(.p-datatable-tbody > tr:hover > td) {
  background-color: #f9fafb;
}

.file-menu-wrapper {
  position: relative;
  display: inline-flex;
}

.file-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  left: 0;
  width: 100%;
  min-width: 100%;
  border: 1px solid var(--dropdown-border, #c9d7cf);
  border-radius: var(--dropdown-radius, 8px);
  background: var(--dropdown-bg, #ffffff);
  padding: var(--dropdown-padding, 4px 0);
  box-shadow: var(--dropdown-shadow, 0 4px 12px rgba(15, 23, 42, 0.08));
  z-index: var(--dropdown-z-index, 50);
  display: flex;
  flex-direction: column;
}

.file-menu-item {
  width: 100%;
  border: none;
  border-radius: var(--dropdown-item-radius, 4px);
  background: transparent;
  color: var(--dropdown-item-hover-text, #475569);
  text-align: center;
  font-size: var(--app-control-font-size, 0.9rem);
  font-weight: 400;
  line-height: var(--app-control-line-height, 1.4);
  padding: var(--dropdown-item-padding, 8px 16px);
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.file-menu-item:hover,
.file-menu-item:focus-visible {
  background: var(--dropdown-item-hover-bg, #f1f5f9);
  color: #166534;
  outline: none;
}

.dataset-table :deep(.column-center) {
  text-align: center !important;
  vertical-align: middle !important;
}

.dataset-table :deep(.column-center .p-datatable-column-header-content) {
  justify-content: center !important;
}
</style>
