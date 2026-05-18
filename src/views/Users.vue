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
            <section class="users-summary-grid">
              <article class="users-summary-card">
                <span class="users-summary-label">{{ t("userAccessPage.summary.totalUsers") }}</span>
                <strong class="users-summary-value">{{ totalUsersCount }}</strong>
              </article>

              <article class="users-summary-card">
                <span class="users-summary-label">{{ t("userAccessPage.summary.onlineUsers") }}</span>
                <strong class="users-summary-value">{{ onlineUsersCount }}</strong>
              </article>

              <article class="users-summary-card">
                <span class="users-summary-label">{{ t("userAccessPage.summary.adminUsers") }}</span>
                <strong class="users-summary-value">{{ adminUsersCount }}</strong>
              </article>

              <article class="users-summary-card">
                <span class="users-summary-label">{{ t("userAccessPage.summary.standardUsers") }}</span>
                <strong class="users-summary-value">{{ standardUsersCount }}</strong>
              </article>
            </section>

            <section class="users-table-section">
              <header class="users-table-header users-page-actions">
                <div class="users-table-heading">
                  <h2 class="users-table-title">{{ t("userAccessPage.tableTitle") }}</h2>
                </div>
                <div class="table-controls users-table-controls">
                  <div class="users-search-wrap">
                    <HeaderSearchField
                      v-model="searchQuery"
                      :aria-label="t('userAccessPage.searchAria')"
                      :placeholder="t('userAccessPage.searchPlaceholder')"
                      :show-leading-icon="false"
                      :show-trailing-search-button="true"
                    />
                  </div>

                  <div
                    ref="roleFilterMenuRef"
                    class="users-filter-menu"
                    :class="{ 'menu-open': isRoleFilterMenuOpen }"
                    @click.stop
                  >
                    <button
                      type="button"
                      class="users-filter-trigger"
                      @click.stop="toggleRoleFilterMenu"
                    >
                      <span>{{ selectedRoleFilterLabel }}</span>
                      <AppIcon name="chevron-down" />
                    </button>

                    <div
                      v-if="isRoleFilterMenuOpen"
                      class="users-filter-options"
                    >
                      <button
                        v-for="option in roleFilterOptions"
                        :key="`users-role-filter-${option.value}`"
                        type="button"
                        class="users-filter-option"
                        :class="{ active: option.value === roleFilter }"
                        @click.stop="selectRoleFilter(option.value)"
                      >
                        <span>{{ option.label }}</span>
                        <AppIcon
                          name="check"
                          :class="{ visible: option.value === roleFilter }"
                        />
                      </button>
                    </div>
                  </div>

                  <div
                    ref="statusFilterMenuRef"
                    class="users-filter-menu"
                    :class="{ 'menu-open': isStatusFilterMenuOpen }"
                    @click.stop
                  >
                    <button
                      type="button"
                      class="users-filter-trigger"
                      @click.stop="toggleStatusFilterMenu"
                    >
                      <span>{{ selectedStatusFilterLabel }}</span>
                      <AppIcon name="chevron-down" />
                    </button>

                    <div
                      v-if="isStatusFilterMenuOpen"
                      class="users-filter-options"
                    >
                      <button
                        v-for="option in statusFilterOptions"
                        :key="`users-status-filter-${option.value}`"
                        type="button"
                        class="users-filter-option"
                        :class="{ active: option.value === statusFilter }"
                        @click.stop="selectStatusFilter(option.value)"
                      >
                        <span>{{ option.label }}</span>
                        <AppIcon
                          name="check"
                          :class="{ visible: option.value === statusFilter }"
                        />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    class="primary-action-button users-add-user-button"
                    :disabled="!currentSessionCanManage"
                    @click="openCreateUserModal"
                  >
                    {{ t("userAccessPage.addUser") }}
                  </button>
                </div>
              </header>

              <div class="table-responsive users-table-wrap">
                <DataTable
                  class="data-table prime-data-table users-table"
                  :value="paginatedUsers"
                  data-key="id"
                  :loading="isLoadingUsers"
                >
                  <Column
                    :header-style="{ width: '86px' }"
                  >
                    <template #header>
                      <div class="users-profile-header">{{ t("userAccessPage.table.profile") }}</div>
                    </template>
                    <template #body="{ data }">
                      <span class="users-profile-cell">
                        <button
                          v-if="data.photoUrl"
                          type="button"
                          class="users-avatar-button"
                          :aria-label="data.displayName"
                          @click="openUserPhotoPreview(data)"
                        >
                          <span class="users-avatar-cell">
                            <img
                              :src="data.photoUrl"
                              :alt="data.displayName"
                              class="users-name-avatar-image"
                            />
                          </span>
                        </button>
                        <span v-else class="users-avatar-cell" aria-hidden="true">
                          <span class="users-name-avatar-fallback">
                            {{ getUserInitials(data.displayName) }}
                          </span>
                        </span>
                      </span>
                    </template>
                  </Column>

                  <Column
                    field="display_name"
                  >
                    <template #header>
                      <div class="users-name-header">{{ t("userAccessPage.table.name") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-name-cell">
                        <div class="users-name-copy">
                          <span class="users-name-text">{{ data.displayName }}</span>
                          <span class="users-name-email">{{ data.email || "-" }}</span>
                        </div>
                      </div>
                    </template>
                  </Column>

                  <Column
                    field="id"
                    :header-style="{ width: '84px' }"
                  >
                    <template #header>
                      <div class="users-id-header">{{ t("userAccessPage.table.id") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-id-cell-wrap">
                        <span class="users-id-cell">#{{ data.id }}</span>
                      </div>
                    </template>
                  </Column>

                  <Column
                    field="organizationName"
                  >
                    <template #header>
                      <div class="users-organization-header">{{ t("userAccessPage.table.organization") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-organization-cell-wrap">
                        <span class="users-organization-cell">{{ data.organizationName || "-" }}</span>
                      </div>
                    </template>
                  </Column>

                  <Column
                    field="status"
                    :header-style="{ width: '150px', textAlign: 'center' }"
                    :body-style="{ width: '150px', textAlign: 'center' }"
                  >
                    <template #header>
                      <div class="users-status-header">{{ t("userAccessPage.table.status") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-status-cell">
                        <span
                          class="users-status-badge"
                          :class="resolveStatusBadgeClass(data.status)"
                        >
                          {{ resolveStatusLabel(data.status) }}
                        </span>
                      </div>
                    </template>
                  </Column>

                  <Column
                    field="role"
                    :header-style="{ width: '140px', textAlign: 'center' }"
                    :body-style="{ width: '140px', textAlign: 'center' }"
                  >
                    <template #header>
                      <div class="users-role-header">{{ t("userAccessPage.table.role") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-role-cell">
                        <div
                          class="users-inline-role-menu"
                          :class="{ 'menu-open': openInlineRoleMenuUserId === data.id }"
                          @click.stop
                        >
                          <button
                            type="button"
                            class="users-inline-role-trigger users-role-badge"
                            :class="data.role === 'admin' ? 'is-admin' : 'is-user'"
                            :disabled="!currentSessionCanManage || savingInlineRoleUserId === data.id"
                            @click.stop="toggleInlineRoleMenu(data.id, $event)"
                          >
                            <span>{{ resolveRoleLabel(data.role) }}</span>
                            <AppIcon name="chevron-down" />
                          </button>

                          <Teleport to="body">
                            <div
                              v-if="openInlineRoleMenuUserId === data.id"
                              class="users-inline-role-options users-inline-role-options--floating"
                              :style="inlineRoleMenuStyle"
                            >
                              <button
                                v-for="option in assignableRoleOptions"
                                :key="`users-inline-role-${data.id}-${option.value}`"
                                type="button"
                                class="users-inline-role-option"
                                :class="{ active: option.value === data.role }"
                                :disabled="savingInlineRoleUserId === data.id"
                                @click.stop="selectInlineRole(data, option.value)"
                              >
                                <span>{{ option.label }}</span>
                                <AppIcon
                                  name="check"
                                  :class="{ visible: option.value === data.role }"
                                />
                              </button>
                            </div>
                          </Teleport>
                        </div>
                      </div>
                    </template>
                  </Column>

                  <Column
                    :header-style="{ width: '170px', textAlign: 'center' }"
                    :body-style="{ width: '170px', textAlign: 'center' }"
                    class="table-actions-column"
                  >
                    <template #header>
                      <div class="users-actions-header">{{ t("userAccessPage.table.actions") }}</div>
                    </template>
                    <template #body="{ data }">
                      <div class="users-actions-cell compact-icon-actions">
                        <AppIconActionButton
                          icon="edit"
                          :disabled="!currentSessionCanManage"
                          :aria-label="t('common.edit')"
                          :title="t('common.edit')"
                          :tooltip="t('common.edit')"
                          @click="openManageUserModal(data)"
                        />
                        <AppIconActionButton
                          icon="delete"
                          variant="delete"
                          :disabled="!currentSessionCanManage"
                          :aria-label="t('common.delete')"
                          :title="t('common.delete')"
                          :tooltip="t('common.delete')"
                          @click="handleDeleteUser(data)"
                        />
                      </div>
                    </template>
                  </Column>

                  <template #empty>
                    {{ t("userAccessPage.table.noUsers") }}
                  </template>
                </DataTable>
              </div>

              <div class="pagination-controls users-pagination-controls">
                <span class="users-pagination-report">
                  {{
                    t("userAccessPage.table.showingResults", {
                      start: paginationFirstRecord,
                      end: paginationLastRecord,
                      total: filteredUsers.length,
                    })
                  }}
                </span>
                <div class="users-pagination-nav" aria-label="Pagination">
                  <button
                    type="button"
                    class="users-pagination-button users-pagination-button--icon"
                    :disabled="currentPage <= 1"
                    :aria-label="t('common.previous')"
                    @click="goToPreviousPage"
                  >
                    <AppIcon name="chevron-left" />
                  </button>

                  <button
                    v-for="page in visiblePageNumbers"
                    :key="`users-page-${page}`"
                    type="button"
                    class="users-pagination-button"
                    :class="{ 'is-active': page === currentPage }"
                    :aria-current="page === currentPage ? 'page' : undefined"
                    @click="goToPage(page)"
                  >
                    {{ page }}
                  </button>

                  <button
                    type="button"
                    class="users-pagination-button users-pagination-button--icon"
                    :disabled="currentPage >= totalPages"
                    :aria-label="t('common.next')"
                    @click="goToNextPage"
                  >
                    <AppIcon name="chevron-right" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>

    <Teleport to="body">
      <div
        v-if="isUserModalOpen"
        class="users-modal-backdrop"
        @click.self="closeUserModal"
      >
        <section class="users-modal" role="dialog" aria-modal="true" aria-labelledby="users-modal-title">
          <header class="users-modal-header">
            <div class="users-modal-header-copy">
              <h2 id="users-modal-title" class="users-modal-title">{{ userModalTitle }}</h2>
              <p class="users-modal-subtitle">{{ userModalSubtitle }}</p>
            </div>
            <button
              type="button"
              class="users-modal-close"
              :aria-label="t('common.close')"
              @click="closeUserModal"
            >
              <AppIcon name="close" />
            </button>
          </header>

          <form class="users-modal-form" @submit.prevent="handleSaveUser">
            <div class="users-modal-grid">
              <template v-if="isCreatingUser">
                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.profile.lastNameLabel") }}</span>
                  <input
                    v-model.trim="userForm.lastName"
                    type="text"
                    class="users-modal-input"
                    :placeholder="t('auth.profile.lastNamePlaceholder')"
                    autocomplete="family-name"
                  />
                </label>

                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.profile.firstNameLabel") }}</span>
                  <input
                    v-model.trim="userForm.firstName"
                    type="text"
                    class="users-modal-input"
                    :placeholder="t('auth.profile.firstNamePlaceholder')"
                    autocomplete="given-name"
                  />
                </label>

                <div class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.generatedUsernameLabel") }}</span>
                  <div class="users-modal-readonly">{{ generatedCreateUsername || "-" }}</div>
                </div>

                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.emailLabel") }}</span>
                  <input
                    v-model.trim="userForm.email"
                    type="email"
                    class="users-modal-input"
                    :placeholder="t('auth.emailPlaceholder')"
                    autocomplete="email"
                  />
                </label>

                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.organizationLabel") }}</span>
                  <select
                    v-model.number="userForm.orgId"
                    class="users-modal-input users-modal-select"
                  >
                    <option value="0">{{ t("auth.organizationPlaceholder") }}</option>
                    <option
                      v-for="organization in organizations"
                      :key="`users-org-option-${organization.id}`"
                      :value="organization.id"
                    >
                      {{ organization.name }}
                    </option>
                  </select>
                </label>

                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.passwordLabel") }}</span>
                  <input
                    v-model="userForm.password"
                    type="password"
                    class="users-modal-input"
                    :placeholder="t('auth.passwordPlaceholder')"
                    autocomplete="new-password"
                  />
                </label>

                <label class="users-modal-field">
                  <span class="users-modal-label">{{ t("auth.confirmPasswordLabel") }}</span>
                  <input
                    v-model="userForm.confirmPassword"
                    type="password"
                    class="users-modal-input"
                    :placeholder="t('auth.confirmPasswordPlaceholder')"
                    autocomplete="new-password"
                  />
                </label>
              </template>

              <div v-else class="users-modal-field">
                <span class="users-modal-label">{{ t("userAccessPage.modal.nameLabel") }}</span>
                <div class="users-modal-readonly">{{ userForm.displayName || "-" }}</div>
              </div>

              <div v-if="!isCreatingUser" class="users-modal-field">
                <span class="users-modal-label">{{ t("userAccessPage.modal.emailLabel") }}</span>
                <div class="users-modal-readonly">{{ userForm.email || "-" }}</div>
              </div>

              <div v-if="!isCreatingUser" class="users-modal-field">
                <span class="users-modal-label">{{ t("userAccessPage.modal.organizationLabel") }}</span>
                <div class="users-modal-readonly">{{ userForm.organizationName || "-" }}</div>
              </div>

              <div v-if="!isCreatingUser" class="users-modal-field">
                <span class="users-modal-label">{{ t("userAccessPage.modal.statusLabel") }}</span>
                <div class="users-modal-readonly">{{ resolveStatusLabel(userForm.status) }}</div>
              </div>

              <label class="users-modal-field">
                <span class="users-modal-label">{{ t("userAccessPage.modal.roleLabel") }}</span>
                <select v-model="userForm.role" class="users-modal-input users-modal-select">
                  <option value="admin">{{ t("userAccessPage.filters.roleAdmin") }}</option>
                  <option value="user">{{ t("userAccessPage.filters.roleUser") }}</option>
                </select>
              </label>
            </div>

            <p v-if="userFormError" class="users-modal-error">{{ userFormError }}</p>

            <footer class="users-modal-footer">
              <button
                type="button"
                class="secondary-action-button"
                :disabled="isSavingUser"
                @click="closeUserModal"
              >
                {{ t("common.cancel") }}
              </button>
              <button
                type="submit"
                class="primary-action-button"
                :disabled="isSavingUser"
              >
                {{ isSavingUser ? t("userAccessPage.modal.saving") : userModalSubmitLabel }}
              </button>
            </footer>
          </form>
        </section>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="isUserPhotoPreviewOpen"
        class="users-photo-preview-backdrop"
        @click.self="closeUserPhotoPreview"
      >
        <div
          class="users-photo-preview"
          role="dialog"
          aria-modal="true"
          :aria-label="previewPhotoUserName || t('userAccessPage.table.profile')"
        >
          <button
            type="button"
            class="users-photo-preview-close"
            :aria-label="t('common.close')"
            @click="closeUserPhotoPreview"
          >
            <AppIcon name="close" />
          </button>
          <img
            :src="previewPhotoUrl"
            :alt="previewPhotoUserName"
            class="users-photo-preview-image"
          />
        </div>
      </div>
    </Teleport>
  </AppShell>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import AppShell from "../components/AppShell.vue";
import AppIcon from "../components/ui/AppIcon.vue";
import AppIconActionButton from "../components/ui/AppIconActionButton.vue";
import AppPageHeader from "../components/ui/AppPageHeader.vue";
import HeaderSearchField from "../components/ui/HeaderSearchField.vue";
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import { useAuthStore } from "../stores/auth";
import { useAppDialog } from "../composables/useAppDialog";
import { createUserApi, deleteUserApi, fetchOrganizationsApi, fetchUsersApi, updateUserRoleApi } from "../composables/backendApi";
const ROLE_ADMIN = "admin";
const ROLE_USER = "user";
const STATUS_ONLINE = "online";
const STATUS_OFFLINE = "offline";
const STATUS_DISABLED = "disabled";
const USER_MODAL_MODE_CREATE = "create";
const USER_MODAL_MODE_EDIT = "edit";

const authStore = useAuthStore();
const { t } = useI18n();
const { alertDialog, confirmDialog } = useAppDialog();

const searchQuery = ref("");
const roleFilter = ref("all");
const statusFilter = ref("all");
const isRoleFilterMenuOpen = ref(false);
const isStatusFilterMenuOpen = ref(false);
const openInlineRoleMenuUserId = ref(null);
const savingInlineRoleUserId = ref(null);
const roleFilterMenuRef = ref(null);
const statusFilterMenuRef = ref(null);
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

const isCreatingUser = computed(() => userModalMode.value === USER_MODAL_MODE_CREATE);

const userModalTitle = computed(() =>
  isCreatingUser.value
    ? t("userAccessPage.modal.createTitle")
    : t("userAccessPage.modal.editTitle"),
);

const userModalSubtitle = computed(() =>
  isCreatingUser.value
    ? t("userAccessPage.modal.createTitleHint")
    : t("userAccessPage.modal.titleHint"),
);

const userModalSubmitLabel = computed(() =>
  isCreatingUser.value
    ? t("userAccessPage.modal.saveCreate")
    : t("userAccessPage.modal.saveUpdate"),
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

  return Boolean(row?.is_current_user) ? STATUS_ONLINE : STATUS_OFFLINE;
};

const normalizeBackendUser = (row) => {
  const isCurrentUser = Boolean(row?.is_current_user);
  const nextRole = String(row?.role || ROLE_USER).trim().toLowerCase() === ROLE_ADMIN
    ? ROLE_ADMIN
    : ROLE_USER;
  const nextStatus = normalizeUserStatus(row);

  return {
    id: Number(row?.id || 0),
    orgId: Number(row?.org_id || 0),
    username: String(row?.username || "").trim(),
    displayName: String(row?.display_name || row?.username || row?.email || "-").trim(),
    email: String(row?.email || "").trim(),
    photoUrl: String(row?.photo_url || "").trim(),
    organizationName: String(row?.organization_name || `Organization ${row?.org_id || ""}`).trim(),
    role: nextRole,
    status: nextStatus,
    isCurrentUser,
  };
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
      }))
      .filter((row) => row.id > 0 && row.name);
  } catch (error) {
    console.error("[users] Could not load organizations.", error);
    organizations.value = [];
  }
};

const closeFilterMenus = () => {
  isRoleFilterMenuOpen.value = false;
  isStatusFilterMenuOpen.value = false;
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
    !target?.closest?.(".users-inline-role-menu") &&
    !target?.closest?.(".users-inline-role-options--floating")
  ) {
    closeInlineRoleMenu();
  }
};

onMounted(() => {
  loadOrganizations();
  loadUsers();
  document.addEventListener("pointerdown", handleUsersPagePointerDown);
  window.addEventListener("resize", closeInlineRoleMenu);
  document.addEventListener("scroll", closeInlineRoleMenu, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", handleUsersPagePointerDown);
  window.removeEventListener("resize", closeInlineRoleMenu);
  document.removeEventListener("scroll", closeInlineRoleMenu, true);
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

const handlePageChange = (event) => {
  paginationFirst.value = Number(event?.first || 0);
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

  userModalMode.value = USER_MODAL_MODE_EDIT;
  editingUserId.value = Number(record.id);
  userForm.value = {
    id: Number(record.id),
    displayName: String(record.displayName || ""),
    firstName: "",
    lastName: "",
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
    password: "",
    confirmPassword: "",
  };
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

  if (organizations.value.length === 0) {
    await loadOrganizations();
  }

  userModalMode.value = USER_MODAL_MODE_CREATE;
  editingUserId.value = null;
  userForm.value = {
    ...createEmptyUserForm(),
    orgId: organizations.value[0]?.id || 0,
    organizationName: organizations.value[0]?.name || "",
  };
  userFormError.value = "";
  isUserModalOpen.value = true;
};

const closeUserModal = () => {
  if (isSavingUser.value) {
    return;
  }
  isUserModalOpen.value = false;
  editingUserId.value = null;
  userModalMode.value = USER_MODAL_MODE_EDIT;
  userFormError.value = "";
  userForm.value = createEmptyUserForm();
};
const handleSaveUser = async () => {
  if (!currentSessionCanManage.value) {
    await alertDialog(t("userAccessPage.alerts.noAdminAccess"), {
      title: t("common.notice"),
      variant: "warning",
    });
    return;
  }

  isSavingUser.value = true;
  userFormError.value = "";

  try {
    if (isCreatingUser.value) {
      if (!userForm.value.orgId) {
        userFormError.value = t("auth.organizationRequired");
        return;
      }

      if (!String(userForm.value.password || "").trim()) {
        userFormError.value = t("userAccessPage.alerts.saveValidation");
        return;
      }

      if (userForm.value.password !== userForm.value.confirmPassword) {
        userFormError.value = t("auth.passwordMismatch");
        return;
      }

      const response = await createUserApi({
        username: generatedCreateUsername.value || undefined,
        email: String(userForm.value.email || "").trim() || undefined,
        password: userForm.value.password,
        first_name: String(userForm.value.firstName || "").trim() || undefined,
        last_name: String(userForm.value.lastName || "").trim() || undefined,
        org_id: Number(userForm.value.orgId),
        role: userForm.value.role,
      });

      const createdRecord = normalizeBackendUser(response?.data || {});
      if (Number(createdRecord.id) > 0) {
        userRecords.value = [...userRecords.value, createdRecord]
          .sort((left, right) => Number(left.id) - Number(right.id));
      } else {
        await loadUsers();
      }

      closeUserModal();
      return;
    }

    if (!editingUserId.value) {
      closeUserModal();
      return;
    }

    const response = await updateUserRoleApi(editingUserId.value, {
      role: userForm.value.role,
    });
    const savedRole = String(response?.data?.role || userForm.value.role).trim().toLowerCase() === ROLE_ADMIN
      ? ROLE_ADMIN
      : ROLE_USER;

    userRecords.value = userRecords.value.map((record) =>
      Number(record.id) === Number(editingUserId.value)
        ? {
            ...record,
            role: savedRole,
          }
        : record,
    );

    closeUserModal();
  } catch (error) {
    console.error(
      isCreatingUser.value
        ? "[users] Could not create user."
        : "[users] Could not update user role.",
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
</script>

<style src="../styles/Users.css"></style>
