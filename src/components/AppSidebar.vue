<!-- File: src/components/AppSidebar.vue | Purpose: AppSidebar reusable UI component. -->
<template>
  <aside
    ref="sidebarShellRef"
    class="sidebar-shell group/sidebar relative z-30 flex flex-col justify-between overflow-visible bg-transparent max-[768px]:min-w-0 max-[768px]:rounded-none max-[768px]:shadow-none max-[768px]:flex-row max-[768px]:items-center max-[768px]:justify-start max-[768px]:gap-2.5 max-[768px]:px-2 max-[768px]:pb-2.5"
    :aria-label="t('navigation.primary')"
    :data-collapsed="navStore.sidebarCollapsed ? 'true' : 'false'"
    @mousemove="handleSidebarPointerMove"
    @mouseleave="hideCollapseToggle"
    @wheel.passive="hideCollapseToggle"
  >
    <button
      type="button"
      class="sidebar-collapse-toggle max-[768px]:hidden"
      :class="isCollapseToggleVisible ? 'is-visible' : ''"
      :aria-label="navStore.sidebarCollapsed ? t('navigation.expandSidebar') : t('navigation.collapseSidebar')"
      :style="collapseToggleStyle"
      @click="handleCollapseToggleClick"
    >
      <AppIcon
        :name="navStore.sidebarCollapsed ? 'chevron-right' : 'chevron-left'"
        size="lg"
      />
    </button>

    <div
      class="sidebar-panel flex w-full flex-col items-stretch gap-3 max-[768px]:min-w-0 max-[768px]:flex-1 max-[768px]:flex-row max-[768px]:items-center max-[768px]:gap-2.5 max-[768px]:overflow-x-auto max-[768px]:overflow-y-hidden"
      :class="navStore.sidebarCollapsed ? 'px-[4px] pb-3' : 'px-3 pb-3'"
    >
      <div class="sidebar-brand-block flex w-full justify-center px-2 text-center max-[768px]:hidden">
        <div
          class="sidebar-brand-content flex flex-col items-center gap-1"
          :class="navStore.sidebarCollapsed ? 'w-[72px]' : 'w-full max-w-[206px]'"
        >
          <img
            src="/logo.png"
            alt="FSA logo"
            class="object-contain drop-shadow-[0_5px_10px_rgba(0,0,0,0.22)]"
            :class="navStore.sidebarCollapsed ? 'h-[46px] w-[46px]' : 'h-[92px] w-[92px]'"
          />
          <p
            v-if="!navStore.sidebarCollapsed"
            class="sidebar-brand-title m-0 max-w-[198px] text-center whitespace-normal font-extrabold text-[var(--brand-gold)]"
          >
            {{ t("app.brand.full") }}
          </p>
        </div>
      </div>
      <nav
        class="sidebar-nav mt-0 flex w-full flex-col items-stretch gap-1 p-0 max-[768px]:w-max max-[768px]:min-w-max max-[768px]:flex-row max-[768px]:items-center max-[768px]:flex-nowrap"
      >
        <button
          v-for="item in sidebarItems"
          :key="item.id"
          type="button"
          class="sidebar-nav-button group/item relative flex w-full cursor-pointer flex-row items-center rounded-[14px] border-0 bg-transparent text-left transition-[background-color,color,box-shadow] duration-150 max-[768px]:h-auto max-[768px]:w-20 max-[768px]:min-h-[58px] max-[768px]:shrink-0 max-[768px]:flex-col max-[768px]:justify-center max-[768px]:gap-1 max-[768px]:px-1 max-[768px]:py-[7px] max-[768px]:text-center"
          :class="[
            currentSelectedItemId === item.id
              ? navStore.sidebarCollapsed
                ? 'justify-center gap-0 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-0'
                : 'justify-start gap-2.5 bg-white text-[var(--brand-gold)] shadow-[0_4px_10px_rgba(15,23,42,0.14)] hover:bg-white px-3 py-2 min-h-[52px]'
              : navStore.sidebarCollapsed
                ? 'justify-center gap-0 text-white hover:bg-white/8 hover:text-white px-0'
                : 'justify-start gap-2.5 text-white hover:bg-white/8 hover:text-white px-3 py-2 min-h-[50px]',
            navStore.sidebarCollapsed && currentSelectedItemId === item.id
              ? 'sidebar-nav-button--collapsed-active'
              : '',
          ]"
          @pointerdown="suppressTooltip(`nav-${item.id}`)"
          @mouseenter="handleTooltipEnter(`nav-${item.id}`)"
          @mouseleave="handleTooltipLeave(`nav-${item.id}`)"
          @focus="handleTooltipEnter(`nav-${item.id}`)"
          @blur="handleTooltipBlur(`nav-${item.id}`)"
          @click="handleSelectItem(item.id, $event)"
        >
          <span class="shrink-0 [&_.app-icon]:text-[1.38rem]">
            <AppIcon :name="resolveIconName(item)" size="lg" />
          </span>
          <span v-if="!navStore.sidebarCollapsed" class="text-[1.02rem] font-semibold leading-none">
            {{ item.label }}
          </span>
          <span
            v-if="navStore.sidebarCollapsed"
            class="sidebar-tooltip"
            :class="isTooltipVisible(`nav-${item.id}`) ? 'is-visible' : ''"
            role="tooltip"
          >
            {{ item.label }}
          </span>
        </button>
      </nav>

      <div
        class="sidebar-bottom-controls mt-auto flex w-full flex-col gap-1 max-[768px]:w-auto max-[768px]:flex-row max-[768px]:items-center"
      >
        <div
          v-if="!props.isAuthenticated"
          ref="settingsWrapRef"
          class="sidebar-settings-wrap relative flex w-full justify-start max-[768px]:hidden"
        >
          <button
            ref="settingsButtonRef"
            type="button"
            class="sidebar-settings-button group/settings relative inline-flex shrink-0 items-center border-0 bg-transparent text-white transition-colors duration-150"
            :class="'w-full min-h-[50px] justify-start gap-2.5 rounded-[14px] px-3 py-2'"
            :aria-label="t('navigation.settings')"
            :aria-expanded="isSettingsOpen ? 'true' : 'false'"
            :aria-haspopup="'menu'"
            @pointerdown="suppressTooltip('settings')"
            @mouseenter="handleTooltipEnter('settings')"
            @mouseleave="handleTooltipLeave('settings')"
            @focus="handleTooltipEnter('settings')"
            @blur="handleTooltipBlur('settings')"
            @click="toggleSettingsMenu($event)"
          >
            <AppIcon name="settings" />
            <span
              v-if="!navStore.sidebarCollapsed"
              class="text-[1.02rem] font-semibold leading-none"
            >
              {{ t("navigation.settings") }}
            </span>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip sidebar-tooltip-bottom"
              :class="isTooltipVisible('settings') ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ t("navigation.settings") }}
            </span>
          </button>

          <div
            v-if="isSettingsOpen"
            ref="settingsMenuRef"
            class="sidebar-settings-menu"
            role="dialog"
            :aria-label="settingsLanguageLabel"
          >
            <div class="sidebar-settings-row">
              <p class="sidebar-settings-title">
                {{ settingsLanguageLabel }}
              </p>
              <div class="sidebar-language-toggle">
                <button
                  type="button"
                  class="sidebar-language-switch"
                  :class="languageStore.locale === 'km' ? 'is-khmer' : 'is-english'"
                  :aria-label="settingsLanguageLabel"
                  :aria-pressed="languageStore.locale === 'km' ? 'true' : 'false'"
                  @click="toggleLanguage"
                >
                  <span
                    class="sidebar-language-switch-option sidebar-language-switch-option--en"
                    :class="languageStore.locale === 'en' ? 'is-active' : ''"
                  >
                    EN
                  </span>
                  <span
                    class="sidebar-language-switch-option sidebar-language-switch-option--kh"
                    :class="languageStore.locale === 'km' ? 'is-active' : ''"
                  >
                    KH
                  </span>
                  <span aria-hidden="true" class="sidebar-language-switch-thumb" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="props.showLogin"
          ref="authWrapRef"
          class="sidebar-auth-wrap relative flex w-full justify-start max-[768px]:hidden"
        >
          <button
            type="button"
            class="sidebar-login-button relative inline-flex cursor-pointer items-center justify-center text-[0.88rem] text-white"
            :class="
              props.isAuthenticated
                ? 'w-full justify-start gap-3 border-0 bg-transparent px-1 py-1.5 font-semibold text-left'
                : 'w-full justify-start rounded-[12px] border border-white bg-black/15 px-3 py-2 font-semibold'
            "
            :aria-label="resolvedAuthAriaLabel"
            :aria-expanded="props.isAuthenticated ? String(isAuthMenuOpen) : undefined"
            :aria-haspopup="props.isAuthenticated ? 'menu' : undefined"
            @pointerdown="suppressTooltip('login')"
            @mouseenter="handleTooltipEnter('login')"
            @mouseleave="handleTooltipLeave('login')"
            @focus="handleTooltipEnter('login')"
            @blur="handleTooltipBlur('login')"
            @click="handleLoginClick($event)"
          >
            <template v-if="props.isAuthenticated">
              <span
                v-if="navStore.sidebarCollapsed"
                class="sidebar-auth-avatar sidebar-auth-avatar--collapsed"
                aria-hidden="true"
              >
                <img
                  v-if="resolvedUserPhotoUrl"
                  :src="resolvedUserPhotoUrl"
                  :alt="resolvedUserName"
                  class="sidebar-auth-avatar-image"
                />
                <span v-else class="sidebar-auth-avatar-fallback">
                  {{ resolvedUserInitials }}
                </span>
              </span>
              <template v-else>
                <span class="sidebar-auth-avatar" aria-hidden="true">
                  <img
                    v-if="resolvedUserPhotoUrl"
                    :src="resolvedUserPhotoUrl"
                    :alt="resolvedUserName"
                    class="sidebar-auth-avatar-image"
                  />
                  <span v-else class="sidebar-auth-avatar-fallback">
                    {{ resolvedUserInitials }}
                  </span>
                </span>
                <span class="sidebar-auth-copy">
                  <span class="sidebar-auth-name">{{ resolvedUserName }}</span>
                  <span class="sidebar-auth-email">
                    {{ resolvedUserEmail || resolvedLoginLabel }}
                  </span>
                </span>
              </template>
            </template>
            <template v-else>
              <AppIcon v-if="navStore.sidebarCollapsed" name="profile" />
              <span v-else>{{ resolvedLoginLabel }}</span>
            </template>
            <span
              v-if="navStore.sidebarCollapsed"
              class="sidebar-tooltip sidebar-tooltip-bottom"
              :class="isTooltipVisible('login') ? 'is-visible' : ''"
              role="tooltip"
            >
              {{ collapsedAuthTooltipLabel }}
            </span>
          </button>

          <div
            v-if="props.isAuthenticated && isAuthMenuOpen"
            ref="authMenuRef"
            class="sidebar-auth-menu"
            role="menu"
            :aria-label="resolvedUserName"
          >
            <div class="sidebar-auth-menu-header">
              <span class="sidebar-auth-menu-avatar" aria-hidden="true">
                <img
                  v-if="resolvedUserPhotoUrl"
                  :src="resolvedUserPhotoUrl"
                  :alt="resolvedUserName"
                  class="sidebar-auth-menu-avatar-image"
                />
                <span v-else class="sidebar-auth-menu-avatar-fallback">
                  {{ resolvedUserInitials }}
                </span>
              </span>
              <span class="sidebar-auth-menu-header-copy">
                <p class="sidebar-auth-menu-name">{{ resolvedUserName }}</p>
                <p v-if="resolvedUserEmail" class="sidebar-auth-menu-email">
                  {{ resolvedUserEmail }}
                </p>
              </span>
              <span class="sidebar-auth-menu-header-chevron" aria-hidden="true">
                <AppIcon name="chevron-right" size="sm" />
              </span>
            </div>
            <div class="sidebar-auth-menu-divider" aria-hidden="true" />
            <button
              type="button"
              class="sidebar-auth-menu-item sidebar-auth-menu-item--action"
              role="menuitem"
              @click="openProfileModal"
            >
              <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                <AppIcon name="profile" />
              </span>
              <span class="sidebar-auth-menu-item-label">
                {{ t("auth.profile.menuLabel") }}
              </span>
            </button>
            <div class="sidebar-auth-menu-group">
              <button
                type="button"
                class="sidebar-auth-menu-item sidebar-auth-menu-item--action"
                role="menuitem"
                :aria-expanded="String(isAuthSettingsOpen)"
                :aria-haspopup="'menu'"
                @click.stop="toggleAuthSettingsMenu"
              >
                <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                  <AppIcon name="settings" />
                </span>
                <span class="sidebar-auth-menu-item-label">
                  {{ t("navigation.settings") }}
                </span>
                <span class="sidebar-auth-menu-item-chevron" aria-hidden="true">
                  <AppIcon name="chevron-right" size="sm" />
                </span>
              </button>
              <div
                v-if="isAuthSettingsOpen"
                class="sidebar-auth-submenu"
                role="menu"
                :aria-label="settingsLanguageLabel"
              >
                <div class="sidebar-settings-row">
                  <p class="sidebar-settings-title">
                    {{ settingsLanguageLabel }}
                  </p>
                  <div class="sidebar-language-toggle">
                    <button
                      type="button"
                      class="sidebar-language-switch"
                      :class="languageStore.locale === 'km' ? 'is-khmer' : 'is-english'"
                      :aria-label="settingsLanguageLabel"
                      :aria-pressed="languageStore.locale === 'km' ? 'true' : 'false'"
                      @click.stop="toggleAuthMenuLanguage"
                    >
                      <span
                        class="sidebar-language-switch-option sidebar-language-switch-option--en"
                        :class="languageStore.locale === 'en' ? 'is-active' : ''"
                      >
                        EN
                      </span>
                      <span
                        class="sidebar-language-switch-option sidebar-language-switch-option--kh"
                        :class="languageStore.locale === 'km' ? 'is-active' : ''"
                      >
                        KH
                      </span>
                      <span aria-hidden="true" class="sidebar-language-switch-thumb" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div class="sidebar-auth-menu-divider" aria-hidden="true" />
            <button
              type="button"
              class="sidebar-auth-menu-item sidebar-auth-menu-item--action sidebar-auth-menu-item--logout"
              role="menuitem"
              @click="handleLogoutAction"
            >
              <span class="sidebar-auth-menu-item-icon" aria-hidden="true">
                <AppIcon name="mdi-arrow-right" />
              </span>
              <span class="sidebar-auth-menu-item-label">{{ resolvedLoginLabel }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
    <Teleport to="body">
      <div
        v-if="isProfileModalOpen"
        class="sidebar-profile-modal-overlay"
        @click.self="closeProfileModal"
      >
        <div
          class="sidebar-profile-modal"
          role="dialog"
          aria-modal="true"
          :aria-label="t('auth.profile.modalTitle')"
        >
          <div class="sidebar-profile-modal-header">
            <div class="sidebar-profile-modal-heading">
              <h2 class="sidebar-profile-modal-title">
                {{ t("auth.profile.modalTitle") }}
              </h2>
            </div>
            <button
              type="button"
              class="sidebar-profile-modal-close"
              :aria-label="t('common.close')"
              @click="closeProfileModal"
            >
              <AppIcon name="mdi-close" />
            </button>
          </div>

          <form class="sidebar-profile-modal-form" @submit.prevent="handleProfileModalSubmit">
            <div
              class="sidebar-profile-modal-summary"
              :class="isProfileEditing ? 'sidebar-profile-modal-summary--editing' : ''"
            >
              <input
                ref="profilePhotoInputRef"
                type="file"
                accept="image/*"
                class="sidebar-profile-modal-photo-input"
                @change="handleProfilePhotoSelected"
              />
              <span class="sidebar-profile-modal-avatar" aria-hidden="true">
                <img
                  v-if="profilePreviewPhotoUrl"
                  :src="profilePreviewPhotoUrl"
                  :alt="profilePreviewDisplayName"
                  class="sidebar-profile-modal-avatar-image"
                />
                <span v-else class="sidebar-profile-modal-avatar-fallback">
                  {{ profilePreviewInitials }}
                </span>
              </span>
              <button
                v-if="!isProfileEditing"
                type="button"
                class="sidebar-profile-modal-edit"
                :aria-label="t('common.edit')"
                @click="startProfileEdit"
              >
                <AppIcon name="edit" />
              </button>
              <div v-else class="sidebar-profile-modal-upload-actions">
                <button
                  type="button"
                  class="secondary-action-button sidebar-profile-modal-upload-button"
                  @click="openProfilePhotoPicker"
                >
                  {{ t("auth.profile.browsePhoto") }}
                </button>
                <AppIconActionButton
                  icon="delete"
                  :aria-label="t('auth.profile.deletePhoto')"
                  :title="t('auth.profile.deletePhoto')"
                  variant="delete"
                  :disabled="!canDeleteProfilePhoto"
                  extra-class="sidebar-profile-modal-delete-button"
                  @click="clearProfilePhoto"
                />
              </div>
            </div>

            <div class="sidebar-profile-modal-grid">
              <div
                v-if="resolvedStaffIdLabel"
                class="sidebar-profile-modal-field sidebar-profile-modal-field--full"
              >
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.staffIdLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly sidebar-profile-modal-readonly--code">
                  {{ resolvedStaffIdLabel }}
                </div>
              </div>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.lastNameLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    v-model="profileForm.lastName"
                    type="text"
                    class="sidebar-profile-modal-input"
                    :placeholder="t('auth.profile.lastNamePlaceholder')"
                    autocomplete="family-name"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.lastName || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.firstNameLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    ref="profileDisplayNameInputRef"
                    v-model="profileForm.firstName"
                    type="text"
                    class="sidebar-profile-modal-input"
                    :placeholder="t('auth.profile.firstNamePlaceholder')"
                    autocomplete="given-name"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.firstName || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.dateOfBirthLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <input
                    v-model="profileForm.dateOfBirth"
                    type="date"
                    class="sidebar-profile-modal-input"
                    autocomplete="bday"
                  />
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ profileForm.dateOfBirth || "-" }}
                </div>
              </label>

              <label class="sidebar-profile-modal-field">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.genderLabel") }}
                </span>
                <template v-if="isProfileEditing">
                  <select
                    v-model="profileForm.gender"
                    class="sidebar-profile-modal-input sidebar-profile-modal-select"
                  >
                    <option value="">{{ t("auth.profile.genderPlaceholder") }}</option>
                    <option value="male">{{ t("auth.profile.genderMale") }}</option>
                    <option value="female">{{ t("auth.profile.genderFemale") }}</option>
                    <option value="other">{{ t("auth.profile.genderOther") }}</option>
                    <option value="prefer_not_to_say">
                      {{ t("auth.profile.genderPreferNotToSay") }}
                    </option>
                  </select>
                </template>
                <div v-else class="sidebar-profile-modal-readonly">
                  {{ resolvedProfileGenderLabel }}
                </div>
              </label>

              <div class="sidebar-profile-modal-field sidebar-profile-modal-field--full">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.emailLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly">
                  {{ resolvedUserEmail || "-" }}
                </div>
              </div>

              <div class="sidebar-profile-modal-field sidebar-profile-modal-field--full">
                <span class="sidebar-profile-modal-label">
                  {{ t("auth.profile.organizationLabel") }}
                </span>
                <div class="sidebar-profile-modal-readonly">
                  {{ resolvedUserOrganizationLabel }}
                </div>
              </div>
            </div>

            <p v-if="profileSaveError" class="sidebar-profile-modal-error">
              {{ profileSaveError }}
            </p>

            <div class="sidebar-profile-modal-actions">
              <button
                type="button"
                class="secondary-action-button"
                :disabled="isProfileSaving"
                @click="isProfileEditing ? cancelProfileEdit() : closeProfileModal()"
              >
                {{ isProfileEditing ? t("common.cancel") : t("common.close") }}
              </button>
              <button
                v-if="isProfileEditing"
                type="submit"
                class="primary-action-button"
                :disabled="isProfileSaving"
              >
                {{ isProfileSaving ? t("common.loading") : t("common.save") }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </aside>
</template>

<script setup>
/**
 * Purpose: Render primary navigation tabs and route switching logic.
 * Used by: src/components/AppShell.vue
 * Created for: Keep navigation behavior in one reusable component.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import AppIcon from "./ui/AppIcon.vue";
import AppIconActionButton from "./ui/AppIconActionButton.vue";
import { useNavStore } from "@/stores/navigation";
import { useLanguageStore } from "@/stores/language";
import { useAuthStore } from "@/stores/auth";
import { uploadProfilePhotoApi } from "@/composables/backendApi";

// emit: Event emitter for this component.
const emit = defineEmits(["navigate", "login"]);
// props: Component props definition.
const props = defineProps({
  showLogin: {
    type: Boolean,
    default: true,
  },
  loginLabel: {
    type: String,
    default: "",
  },
  isAuthenticated: {
    type: Boolean,
    default: false,
  },
  userName: {
    type: String,
    default: "",
  },
  userEmail: {
    type: String,
    default: "",
  },
  userPhotoUrl: {
    type: String,
    default: "",
  },
  items: {
    type: Array,
    default: () => [],
  },
});

// route: Current route object (params/query/path info).
const route = useRoute();
// router: Router instance used for navigation actions.
const router = useRouter();
// navStore: Local value/helper used by this component.
const navStore = useNavStore();
// languageStore: Local value/helper used by this component.
const languageStore = useLanguageStore();
const authStore = useAuthStore();
const { t, te } = useI18n();
const settingsLanguageLabel = "Language";
const sidebarShellRef = ref(null);
const settingsWrapRef = ref(null);
const settingsButtonRef = ref(null);
const settingsMenuRef = ref(null);
const isSettingsOpen = ref(false);
const authWrapRef = ref(null);
const authMenuRef = ref(null);
const isAuthMenuOpen = ref(false);
const isAuthSettingsOpen = ref(false);
const isProfileModalOpen = ref(false);
const isProfileEditing = ref(false);
const isProfileSaving = ref(false);
const profileSaveError = ref("");
const profileDisplayNameInputRef = ref(null);
const profilePhotoInputRef = ref(null);
const profilePhotoFile = ref(null);
const profilePhotoPreviewUrl = ref("");
const isProfilePhotoRemoved = ref(false);
const profileForm = ref({
  firstName: "",
  lastName: "",
  photoURL: "",
  dateOfBirth: "",
  gender: "",
});
const collapseToggleTop = ref(null);
const isCollapseToggleVisible = ref(false);
const visibleTooltipId = ref("");
const tooltipHoldId = ref("");
const suppressCollapsedTooltipsUntilLeave = ref(false);
let tooltipTimer = null;
const getGlobalCollapsedTooltipSuppressed = () =>
  Boolean(globalThis.__appSidebarCollapsedTooltipSuppressed);
const setGlobalCollapsedTooltipSuppressed = (value) => {
  globalThis.__appSidebarCollapsedTooltipSuppressed = Boolean(value);
};

// defaultSidebarItems: Constant options/config data for this component.
const defaultSidebarItems = [
  {
    id: "data",
    iconName: "data",
  },
  {
    id: "training",
    iconName: "training",
  },
  {
    id: "chat",
    iconName: "chat",
  },
  {
    id: "users",
    iconName: "users",
  },
];

// resolveIconName: Helper function used by this component.
const resolveIconName = (item) => {
  const rawValue = String(item?.iconName ?? item?.icon ?? "").trim();
  if (!rawValue || rawValue.includes("<")) {
    return "mdi-help-circle-outline";
  }
  return rawValue;
};

// sidebarItems: Computed value derived from reactive state.
const sidebarItems = computed(() => {
  const sourceItems =
    Array.isArray(props.items) && props.items.length > 0
      ? props.items
      : defaultSidebarItems;
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  const isAdmin = normalizedRole === "admin";

  return sourceItems
    .filter((item) => {
      const itemId = String(item?.id ?? "");
      if (itemId !== "users") {
        return true;
      }
      return isAdmin;
    })
    .map((item) => {
    const itemId = String(item?.id ?? "");
    const translationKey = `navigation.${itemId}`;
    const localizedLabel = itemId && te(translationKey)
      ? t(translationKey)
      : String(item?.label ?? "");
    return {
      ...item,
      label: localizedLabel,
    };
  });
});

const resolvedLoginLabel = computed(() => props.loginLabel || t("common.logIn"));
const resolvedUserName = computed(() => {
  const explicitName = String(props.userName || "").trim();
  if (explicitName) {
    return explicitName;
  }
  return resolvedLoginLabel.value;
});
const resolvedUserEmail = computed(() => String(props.userEmail || "").trim());
const resolvedUserPhotoUrl = computed(() => String(props.userPhotoUrl || "").trim());
const resolvedUserInitials = computed(() => {
  const source = resolvedUserName.value;
  const parts = source
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  const letters = source.replace(/[^a-zA-Z0-9]+/g, "");
  return String(letters.slice(0, 2) || "?").toUpperCase();
});
const resolvedUserOrganizationLabel = computed(() => {
  const orgId = authStore.backendUser?.org_id;
  return orgId == null ? "-" : String(orgId);
});
const resolvedStaffIdLabel = computed(() => "");
const splitNameParts = (value) => {
  const normalized = String(value || "").trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { firstName: "", lastName: "" };
  }
  const parts = normalized.split(" ");
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: "" };
  }
  return {
    firstName: parts.slice(1).join(" "),
    lastName: parts[0],
  };
};
const profileMetaStorageKey = computed(() => {
  const rawKey = String(
    authStore.firebaseUser?.uid ||
    authStore.backendUser?.firebase_uid ||
    resolvedUserEmail.value ||
    "",
  ).trim();
  return rawKey ? `chatbot_builder_profile_meta:${rawKey}` : "";
});
const readStoredProfileMeta = () => {
  const storageKey = profileMetaStorageKey.value;
  if (!storageKey) {
    return { firstName: "", lastName: "", dateOfBirth: "", gender: "" };
  }
  try {
    const rawValue = window.localStorage.getItem(storageKey);
    if (!rawValue) {
      return { firstName: "", lastName: "", dateOfBirth: "", gender: "" };
    }
    const parsedValue = JSON.parse(rawValue);
    return {
      firstName: String(parsedValue?.firstName || "").trim(),
      lastName: String(parsedValue?.lastName || "").trim(),
      dateOfBirth: String(parsedValue?.dateOfBirth || "").trim(),
      gender: String(parsedValue?.gender || "").trim(),
    };
  } catch (error) {
    console.error("[sidebar] Could not read stored profile metadata.", error);
    return { firstName: "", lastName: "", dateOfBirth: "", gender: "" };
  }
};
const writeStoredProfileMeta = () => {
  const storageKey = profileMetaStorageKey.value;
  if (!storageKey) {
    return;
  }
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        firstName: String(profileForm.value.firstName || "").trim(),
        lastName: String(profileForm.value.lastName || "").trim(),
        dateOfBirth: String(profileForm.value.dateOfBirth || "").trim(),
        gender: String(profileForm.value.gender || "").trim(),
      }),
    );
  } catch (error) {
    console.error("[sidebar] Could not store profile metadata.", error);
  }
};
const profilePreviewDisplayName = computed(() => {
  const candidate = `${String(profileForm.value.firstName || "").trim()} ${String(
    profileForm.value.lastName || "",
  ).trim()}`
    .replace(/\s+/g, " ")
    .trim();
  return candidate || resolvedUserName.value || resolvedLoginLabel.value;
});
const profilePreviewPhotoUrl = computed(() =>
  isProfilePhotoRemoved.value
    ? profilePhotoPreviewUrl.value || String(profileForm.value.photoURL || "").trim()
    : profilePhotoPreviewUrl.value ||
      String(profileForm.value.photoURL || "").trim() ||
      resolvedUserPhotoUrl.value,
);
const canDeleteProfilePhoto = computed(() =>
  Boolean(
    profilePhotoPreviewUrl.value ||
    String(profileForm.value.photoURL || "").trim() ||
    (!isProfilePhotoRemoved.value && resolvedUserPhotoUrl.value),
  ),
);
const profilePreviewInitials = computed(() => {
  const source = profilePreviewDisplayName.value;
  const parts = source
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  const letters = source.replace(/[^a-zA-Z0-9]+/g, "");
  return String(letters.slice(0, 2) || "?").toUpperCase();
});
const resolvedProfileGenderLabel = computed(() => {
  const gender = String(profileForm.value.gender || "").trim();
  if (!gender) {
    return "-";
  }
  if (gender === "male") {
    return t("auth.profile.genderMale");
  }
  if (gender === "female") {
    return t("auth.profile.genderFemale");
  }
  if (gender === "other") {
    return t("auth.profile.genderOther");
  }
  if (gender === "prefer_not_to_say") {
    return t("auth.profile.genderPreferNotToSay");
  }
  return gender;
});
const collapsedAuthTooltipLabel = computed(() => {
  if (!props.isAuthenticated) {
    return resolvedLoginLabel.value;
  }
  if (resolvedUserEmail.value) {
    return `${resolvedUserName.value} - ${resolvedUserEmail.value}`;
  }
  return `${resolvedUserName.value} - ${resolvedLoginLabel.value}`;
});
const resolvedAuthAriaLabel = computed(() => {
  if (!props.isAuthenticated) {
    return resolvedLoginLabel.value;
  }
  if (resolvedUserEmail.value) {
    return `${resolvedUserName.value}, ${resolvedUserEmail.value}, ${resolvedLoginLabel.value}`;
  }
  return `${resolvedUserName.value}, ${resolvedLoginLabel.value}`;
});
const collapseToggleStyle = computed(() => {
  return collapseToggleTop.value == null ? undefined : { top: `${collapseToggleTop.value}px` };
});

const closeSettingsMenu = () => {
  isSettingsOpen.value = false;
};

const closeAuthMenu = () => {
  isAuthMenuOpen.value = false;
  isAuthSettingsOpen.value = false;
};

const closeAuthSettingsMenu = () => {
  isAuthSettingsOpen.value = false;
};

const loadProfileForm = () => {
  const storedProfileMeta = readStoredProfileMeta();
  const nameParts =
    storedProfileMeta.firstName || storedProfileMeta.lastName
      ? {
          firstName: storedProfileMeta.firstName,
          lastName: storedProfileMeta.lastName,
        }
      : splitNameParts(resolvedUserName.value);

  profileForm.value = {
    firstName: nameParts.firstName,
    lastName: nameParts.lastName,
    photoURL: resolvedUserPhotoUrl.value,
    dateOfBirth: storedProfileMeta.dateOfBirth,
    gender: storedProfileMeta.gender,
  };
  isProfilePhotoRemoved.value = false;
};

const clearProfilePhotoPreview = () => {
  if (profilePhotoPreviewUrl.value?.startsWith("blob:")) {
    URL.revokeObjectURL(profilePhotoPreviewUrl.value);
  }
  profilePhotoPreviewUrl.value = "";
};

const resetProfilePhotoSelection = () => {
  clearProfilePhotoPreview();
  profilePhotoFile.value = null;
  if (profilePhotoInputRef.value) {
    profilePhotoInputRef.value.value = "";
  }
};

const openProfileModal = async () => {
  closeAuthMenu();
  profileSaveError.value = "";
  isProfileEditing.value = false;
  resetProfilePhotoSelection();
  loadProfileForm();
  isProfileModalOpen.value = true;
};

const closeProfileModal = (force = false) => {
  if (!force && isProfileSaving.value) {
    return;
  }
  isProfileModalOpen.value = false;
  isProfileEditing.value = false;
  profileSaveError.value = "";
  resetProfilePhotoSelection();
};

const startProfileEdit = async () => {
  profileSaveError.value = "";
  isProfileEditing.value = true;
  await nextTick();
  profileDisplayNameInputRef.value?.focus?.();
  profileDisplayNameInputRef.value?.select?.();
};

const cancelProfileEdit = () => {
  if (isProfileSaving.value) {
    return;
  }
  profileSaveError.value = "";
  isProfileEditing.value = false;
  resetProfilePhotoSelection();
  loadProfileForm();
};

const openProfilePhotoPicker = () => {
  profilePhotoInputRef.value?.click?.();
};

const clearProfilePhoto = () => {
  resetProfilePhotoSelection();
  profileForm.value.photoURL = "";
  isProfilePhotoRemoved.value = true;
  profileSaveError.value = "";
};

const handleProfilePhotoSelected = (event) => {
  const nextFile = event?.target?.files?.[0];
  if (!nextFile) {
    return;
  }

  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(String(nextFile.type || "").toLowerCase())) {
    profileSaveError.value = t("auth.profile.photoUploadFailed");
    if (profilePhotoInputRef.value) {
      profilePhotoInputRef.value.value = "";
    }
    return;
  }

  clearProfilePhotoPreview();
  profilePhotoFile.value = nextFile;
  profilePhotoPreviewUrl.value = URL.createObjectURL(nextFile);
  isProfilePhotoRemoved.value = false;
  profileSaveError.value = "";
};

const toggleSettingsMenu = (event) => {
  suppressTooltip("settings");
  closeAuthMenu();
  isSettingsOpen.value = !isSettingsOpen.value;
  event?.currentTarget?.blur?.();
};

const toggleAuthMenu = (event) => {
  suppressTooltip("login");
  closeSettingsMenu();
  closeAuthSettingsMenu();
  isAuthMenuOpen.value = !isAuthMenuOpen.value;
  event?.currentTarget?.blur?.();
};

const toggleAuthSettingsMenu = () => {
  isAuthSettingsOpen.value = !isAuthSettingsOpen.value;
};

const toggleLanguage = () => {
  languageStore.toggleLocale();
};

const toggleAuthMenuLanguage = () => {
  languageStore.toggleLocale();
  closeAuthSettingsMenu();
};

const handleProfileModalSubmit = async () => {
  if (!props.isAuthenticated || isProfileSaving.value) {
    return;
  }

  isProfileSaving.value = true;
  profileSaveError.value = "";

  try {
    const nextDisplayName = `${String(profileForm.value.firstName || "").trim()} ${String(
      profileForm.value.lastName || "",
    ).trim()}`
      .replace(/\s+/g, " ")
      .trim();
    let nextPhotoUrl = String(profileForm.value.photoURL || "").trim();
    if (profilePhotoFile.value) {
      const uploadResponse = await uploadProfilePhotoApi(profilePhotoFile.value);
      const uploadedPhotoUrl = String(uploadResponse?.data?.data?.image_url || "").trim();
      if (!uploadedPhotoUrl) {
        throw new Error("Profile photo upload did not return a photo URL.");
      }
      nextPhotoUrl = uploadedPhotoUrl;
      profileForm.value.photoURL = uploadedPhotoUrl;
    }
    await authStore.updateCurrentProfile({
      displayName: nextDisplayName,
      photoURL: nextPhotoUrl,
    });
    writeStoredProfileMeta();
    closeProfileModal(true);
  } catch (error) {
    console.error("[sidebar] Profile update failed.", error);
    profileSaveError.value = profilePhotoFile.value
      ? t("auth.profile.photoUploadFailed")
      : t("auth.profile.saveFailed");
  } finally {
    isProfileSaving.value = false;
  }
};

const handleGlobalPointerDown = (event) => {
  const settingsRoot = settingsWrapRef.value;
  const authRoot = authWrapRef.value;
  if (settingsRoot?.contains(event.target)) {
    return;
  }
  if (authRoot?.contains(event.target)) {
    return;
  }
  closeSettingsMenu();
  closeAuthMenu();
};

const handleGlobalKeydown = (event) => {
  if (event.key === "Escape") {
    if (isProfileModalOpen.value) {
      closeProfileModal();
      return;
    }
    closeSettingsMenu();
    closeAuthMenu();
  }
};

const clearTooltipTimer = () => {
  if (tooltipTimer) {
    clearTimeout(tooltipTimer);
    tooltipTimer = null;
  }
};

const isTooltipEligible = () => navStore.sidebarCollapsed && window.innerWidth > 768;

const isTooltipVisible = (id) => visibleTooltipId.value === id;

const handleTooltipEnter = (id) => {
  if (
    !isTooltipEligible() ||
    tooltipHoldId.value === id ||
    suppressCollapsedTooltipsUntilLeave.value ||
    getGlobalCollapsedTooltipSuppressed()
  ) {
    return;
  }
  clearTooltipTimer();
  visibleTooltipId.value = id;
  tooltipTimer = window.setTimeout(() => {
    if (visibleTooltipId.value === id) {
      visibleTooltipId.value = "";
    }
  }, 2000);
};

const handleTooltipLeave = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  if (tooltipHoldId.value === id) {
    tooltipHoldId.value = "";
  }
  clearTooltipTimer();
};

const handleTooltipBlur = (id) => {
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const suppressTooltip = (id) => {
  tooltipHoldId.value = id;
  suppressCollapsedTooltipsUntilLeave.value = true;
  setGlobalCollapsedTooltipSuppressed(true);
  if (visibleTooltipId.value === id) {
    visibleTooltipId.value = "";
  }
  clearTooltipTimer();
};

const handleLoginClick = (event) => {
  if (props.isAuthenticated) {
    toggleAuthMenu(event);
    return;
  }
  suppressTooltip("login");
  event?.currentTarget?.blur?.();
  emit("login");
};

const handleLogoutAction = () => {
  closeAuthMenu();
  emit("login");
};

const clearCollapsedTooltipSuppression = () => {
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  suppressCollapsedTooltipsUntilLeave.value = false;
  setGlobalCollapsedTooltipSuppressed(false);
  clearTooltipTimer();
};

const hideCollapseToggle = () => {
  isCollapseToggleVisible.value = false;
  clearCollapsedTooltipSuppression();
  closeAuthMenu();
  closeSettingsMenu();
};

const resetCollapseTogglePosition = () => {
  const shell = sidebarShellRef.value;
  if (!shell) {
    collapseToggleTop.value = null;
    return;
  }
  collapseToggleTop.value = shell.getBoundingClientRect().height / 2;
};

const handleSidebarPointerMove = (event) => {
  if (window.innerWidth <= 768) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideShell =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;
  if (!isInsideShell) {
    isCollapseToggleVisible.value = false;
    return;
  }
  const edgeActivationWidth = 28;
  const isInCollapseZone = event.clientX >= rect.right - edgeActivationWidth;
  if (!isInCollapseZone) {
    isCollapseToggleVisible.value = false;
    return;
  }
  const pointerY = event.clientY - rect.top;
  const buttonHalf = 18;
  isCollapseToggleVisible.value = true;
  collapseToggleTop.value = Math.max(buttonHalf, Math.min(rect.height - buttonHalf, pointerY));
};

const handleWindowResize = () => {
  resetCollapseTogglePosition();
};

const handleWindowPointerMove = (event) => {
  if (!getGlobalCollapsedTooltipSuppressed()) {
    return;
  }
  const shell = sidebarShellRef.value;
  if (!shell) {
    clearCollapsedTooltipSuppression();
    return;
  }
  const rect = shell.getBoundingClientRect();
  const isInsideSidebar =
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom;

  if (!isInsideSidebar) {
    clearCollapsedTooltipSuppression();
  }
};

const handleCollapseToggleClick = (event) => {
  navStore.toggleSidebarCollapsed();
  isCollapseToggleVisible.value = false;
  visibleTooltipId.value = "";
  tooltipHoldId.value = "";
  clearTooltipTimer();
  event.currentTarget?.blur?.();
};

// currentSelectedItemId: Computed value derived from reactive state.
const currentSelectedItemId = computed(() => {
  const segment = String(route.path ?? "").split("/")[1] ?? "";
  if (
    segment === "" ||
    segment === "dataset" ||
    segment === "data-list" ||
    segment === "data-form"
  ) {
    return "data";
  }
  if (
    segment === "training" ||
    segment === "model" ||
    segment === "train-model"
  ) {
    return "training";
  }
  return segment;
});

// handleSelectItem: Helper function used by this component.
const handleSelectItem = (itemId, event) => {
  suppressTooltip(`nav-${itemId}`);
  event?.currentTarget?.blur?.();
  emit("navigate", itemId);
  closeAuthMenu();
  closeSettingsMenu();

  const defaults = { data: "/dataset", training: "/train-model", chat: "/chat" };

  // Clicking the currently active feature tab should reset to its root page.
  if (itemId === currentSelectedItemId.value) {
    const defaultTarget = defaults[itemId] ?? `/${itemId}`;
    if (
      (itemId === "data" || itemId === "training") &&
      route.path !== defaultTarget
    ) {
      navStore.setPath(itemId, defaultTarget);
    }
    if (route.path !== defaultTarget) {
      router.push(defaultTarget);
    }
    return;
  }

  const savedPath =
    itemId === "data" || itemId === "training"
      ? navStore.savedPaths[itemId]
      : "";

  const redirectConfig = {
    data: { allowed: ["dataset", "data-list", "data-form"], fallback: "/dataset" },
    training: { allowed: ["training", "model", "train-model"], fallback: "/train-model" },
  };

  const config = redirectConfig[itemId];

  if (config) {
    const saveHead = String(savedPath ?? "").split("/")[1] ?? "";
    const target = config.allowed.includes(saveHead)
      ? savedPath
      : config.fallback;
    router.push(target);
    return;
  }

  router.push("/" + itemId);
};

watch(
  () => navStore.sidebarCollapsed,
  () => {
    closeSettingsMenu();
    closeAuthMenu();
    visibleTooltipId.value = "";
    tooltipHoldId.value = "";
    suppressCollapsedTooltipsUntilLeave.value = false;
    setGlobalCollapsedTooltipSuppressed(false);
    clearTooltipTimer();
  },
);

watch(
  () => props.isAuthenticated,
  (isAuthenticated) => {
    if (isAuthenticated) {
      return;
    }
    isProfileModalOpen.value = false;
    isProfileEditing.value = false;
    isProfileSaving.value = false;
    profileSaveError.value = "";
  },
);

onMounted(() => {
  window.addEventListener("pointerdown", handleGlobalPointerDown);
  window.addEventListener("pointermove", handleWindowPointerMove);
  window.addEventListener("keydown", handleGlobalKeydown);
  window.addEventListener("resize", handleWindowResize);
  nextTick(() => {
    resetCollapseTogglePosition();
  });
});

onBeforeUnmount(() => {
  clearProfilePhotoPreview();
  window.removeEventListener("pointerdown", handleGlobalPointerDown);
  window.removeEventListener("pointermove", handleWindowPointerMove);
  window.removeEventListener("keydown", handleGlobalKeydown);
  window.removeEventListener("resize", handleWindowResize);
  clearTooltipTimer();
});
</script>

<style scoped>
.sidebar-shell {
  height: 100%;
  gap: 10px;
}

.sidebar-panel {
  background: linear-gradient(180deg, var(--shell-bg-start), var(--shell-bg-end));
  box-shadow: 3px 0 12px rgba(15, 23, 42, 0.12);
}

.sidebar-panel {
  flex: 1 1 auto;
  min-height: 0;
  border-radius: 0 25px 25px 0;
  overflow: visible;
}

.sidebar-brand-block {
  flex: 0 0 auto;
  position: relative;
  padding-top: 20px;
  /* padding-bottom: 4px; */
}

.sidebar-brand-content {
  padding-bottom: 2px;
}

.sidebar-brand-title {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  font-size: var(--app-text-lg);
  line-height: 1.22;
  letter-spacing: 0.01em;
  text-wrap: balance;
}

.sidebar-brand-block::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-bottom-controls {
  flex: 0 0 auto;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}

.sidebar-settings-wrap {
  z-index: 75;
}

.sidebar-auth-wrap {
  z-index: 75;
}

.sidebar-settings-button {
  outline: none;
}

.sidebar-settings-button:focus-visible {
  color: #ffffff;
}

.sidebar-settings-button :deep(.app-icon) {
  font-size: 1.45rem;
  stroke-width: 2.35;
}

.sidebar-settings-menu {
  position: absolute;
  left: 0;
  right: 0;
  bottom: calc(100% + 8px);
  box-sizing: border-box;
  border-radius: var(--dropdown-radius);
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: #ffffff;
  padding: 12px 14px;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.14);
  backdrop-filter: none;
}

.sidebar-auth-menu {
  position: absolute;
  left: 0;
  right: auto;
  bottom: calc(100% + 8px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 228px;
  min-width: 228px;
  max-width: calc(100vw - 32px);
  border: 1px solid var(--dropdown-border);
  border-radius: var(--dropdown-radius);
  background: var(--dropdown-bg);
  padding: var(--dropdown-padding);
  box-shadow: var(--dropdown-shadow);
}

.sidebar-auth-menu-header {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: 10px;
  padding: 8px 16px 10px 10px;
}

.sidebar-auth-menu-avatar {
  display: inline-flex;
  width: 36px;
  min-width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid rgba(203, 213, 225, 0.96);
  background: #dcfce7;
}

.sidebar-auth-menu-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-auth-menu-avatar-fallback {
  color: #166534;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.01em;
}

.sidebar-auth-menu-header-copy {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 3px;
}

.sidebar-auth-menu-header-chevron {
  display: none;
}

.sidebar-auth-menu-divider {
  margin: 2px 16px;
  border-top: 1px solid rgba(226, 232, 240, 0.96);
}

.sidebar-auth-menu-item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  padding: var(--dropdown-item-padding);
  border: 0;
  border-radius: var(--dropdown-item-radius);
  background: transparent;
  color: var(--dropdown-item-hover-text);
  text-align: left;
}

.sidebar-auth-menu-item-icon {
  display: inline-flex;
  width: 20px;
  min-width: 20px;
  align-items: center;
  justify-content: center;
  color: #111827;
}

.sidebar-auth-menu-item-icon :deep(.app-icon) {
  font-size: 1rem;
  stroke-width: 2.3;
}

.sidebar-auth-menu-item-label {
  min-width: 0;
  color: var(--dropdown-item-hover-text);
  font-size: var(--app-control-font-size);
  font-weight: 400;
  line-height: var(--app-control-line-height);
}

.sidebar-auth-menu-name {
  margin: 0;
  color: #0f172a;
  font-size: 0.96rem;
  font-weight: 500;
  line-height: 1.2;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar-auth-menu-email {
  margin: 0;
  color: #64748b;
  font-size: 0.74rem;
  font-weight: 400;
  line-height: 1.25;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar-auth-menu-group {
  position: relative;
}

.sidebar-auth-menu-item-chevron {
  display: inline-flex;
  margin-left: auto;
  align-items: center;
  justify-content: center;
  color: #475569;
}

.sidebar-auth-menu-item-chevron :deep(.app-icon) {
  font-size: 0.84rem;
  stroke-width: 2.3;
}

.sidebar-auth-submenu {
  position: absolute;
  left: calc(100% + 8px);
  top: auto;
  bottom: 0;
  box-sizing: border-box;
  width: 204px;
  min-width: 204px;
  max-width: calc(100vw - 32px);
  border-radius: var(--dropdown-radius);
  border: 1px solid rgba(226, 232, 240, 0.95);
  background: #ffffff;
  padding: 12px 14px;
  box-shadow: 0 18px 36px rgba(15, 23, 42, 0.14);
  backdrop-filter: none;
}

.sidebar-auth-submenu .sidebar-settings-row {
  justify-content: flex-start;
  gap: 10px;
}

.sidebar-auth-submenu .sidebar-language-toggle {
  margin-left: auto;
}

.sidebar-profile-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 140;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.3);
  backdrop-filter: blur(2px);
}

.sidebar-profile-modal {
  position: relative;
  width: min(460px, calc(100vw - 32px));
  max-height: calc(100vh - 48px);
  overflow: auto;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 22px;
  background: #ffffff;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.18);
}

.sidebar-profile-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 22px 14px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.92);
}

.sidebar-profile-modal-heading {
  min-width: 0;
}

.sidebar-profile-modal-title {
  margin: 0;
  color: #0f172a;
  font-size: 1.22rem;
  font-weight: 600;
  line-height: 1.2;
}

.sidebar-profile-modal-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  min-width: 36px;
  height: 36px;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.sidebar-profile-modal-close:hover,
.sidebar-profile-modal-close:focus-visible {
  background: #f8fafc;
  border-color: rgba(203, 213, 225, 0.96);
  color: #0f172a;
  outline: none;
}

.sidebar-profile-modal-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 22px 22px;
}

.sidebar-profile-modal-summary {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0px 44px 0px;
}

.sidebar-profile-modal-summary--editing {
  flex-direction: row;
  align-items: center;
  justify-content: center;
  flex-wrap: nowrap;
  gap: 18px;
  width: fit-content;
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
}

.sidebar-profile-modal-photo-input {
  display: none;
}

.sidebar-profile-modal-avatar {
  display: inline-flex;
  width: 136px;
  min-width: 136px;
  height: 136px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 3px solid rgba(16, 185, 129, 0.18);
  background: #dcfce7;
  box-shadow: 0 0 0 1px rgba(203, 213, 225, 0.72);
}

.sidebar-profile-modal-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-profile-modal-avatar-fallback {
  color: #166534;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.sidebar-profile-modal-edit {
  position: absolute;
  top: 0;
  right: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  min-width: 40px;
  height: 40px;
  border: 1px solid rgba(226, 232, 240, 0.96);
  border-radius: 999px;
  background: #ffffff;
  color: #475569;
  transform: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.sidebar-profile-modal-edit:hover,
.sidebar-profile-modal-edit:focus-visible {
  background: #f8fafc;
  border-color: rgba(203, 213, 225, 0.96);
  color: #0f172a;
  outline: none;
}

.sidebar-profile-modal-upload-button {
  display: inline-flex;
  min-width: 96px;
  min-height: 34px;
  padding: 0 12px;
  justify-content: center;
  font-size: 0.82rem;
}

.sidebar-profile-modal-upload-actions {
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  padding-top: 0;
  margin-top: 8px;
}

.sidebar-profile-modal-delete-button {
  width: 34px;
  min-width: 34px;
  height: 34px;
  border-radius: 12px;
}

.sidebar-profile-modal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.sidebar-profile-modal-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.sidebar-profile-modal-field--full {
  grid-column: 1 / -1;
}

.sidebar-profile-modal-label {
  color: #475569;
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.35;
}

.sidebar-profile-modal-input,
.sidebar-profile-modal-readonly {
  min-height: 42px;
  padding: 10px 12px;
  border: 1px solid rgba(203, 213, 225, 0.95);
  border-radius: 14px;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.9rem;
  line-height: 1.4;
}

.sidebar-profile-modal-select {
  appearance: none;
}

.sidebar-profile-modal-input:focus {
  outline: none;
  border-color: rgba(16, 185, 129, 0.55);
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.sidebar-profile-modal-readonly {
  display: flex;
  align-items: center;
  background: #f8fafc;
  color: #475569;
}

.sidebar-profile-modal-readonly--code {
  font-size: 0.8rem;
  word-break: break-all;
}

.sidebar-profile-modal-error {
  margin: -4px 0 0;
  color: #dc2626;
  font-size: 0.82rem;
  line-height: 1.45;
}

.sidebar-profile-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 2px;
}

.sidebar-auth-menu-item--action {
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar-auth-menu-item--action:hover,
.sidebar-auth-menu-item--action:focus-visible {
  background: var(--dropdown-item-hover-bg);
  outline: none;
}

.sidebar-auth-menu-item--logout {
  margin-top: 0;
}

.sidebar-settings-row {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
}

.sidebar-settings-title {
  flex: 0 1 auto;
  min-width: 0;
  margin: 0;
  color: #475569;
  font-size: var(--app-control-font-size);
  font-weight: 400;
  line-height: var(--app-control-line-height);
  text-transform: none;
  letter-spacing: 0;
  white-space: nowrap;
}

.sidebar-language-toggle {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  margin-left: auto;
}

.sidebar-language-switch {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  flex: 0 0 auto;
  width: 82px;
  min-width: 82px;
  max-width: 82px;
  height: 28px;
  align-items: center;
  justify-items: center;
  padding: 0;
  box-sizing: border-box;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid rgba(203, 213, 225, 0.9);
  background: #e8eef5;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.sidebar-language-switch-option {
  position: relative;
  z-index: 1;
  display: inline-flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.01em;
  transition: color 0.15s ease;
}

.sidebar-language-switch-option.is-active {
  color: #334155;
}

.sidebar-language-switch-thumb {
  position: absolute;
  top: 50%;
  left: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(50% - 4px);
  height: calc(100% - 4px);
  box-sizing: border-box;
  border-radius: 999px;
  background: #ffffff;
  box-shadow:
    0 0 0 1px rgba(226, 232, 240, 0.92),
    0 1px 2px rgba(15, 23, 42, 0.08);
  transform: translateY(-50%);
  transition: transform 0.18s ease;
}

.sidebar-language-switch:hover,
.sidebar-language-switch:focus-visible {
  background: #e2e8f0;
  outline: none;
}

.sidebar-language-switch.is-khmer .sidebar-language-switch-thumb {
  transform: translate(calc(100% + 4px), -50%);
}

.sidebar-nav {
  flex: 1 1 auto;
}

.sidebar-nav-button {
  position: relative;
}

.sidebar-nav-button :deep(.app-icon) {
  stroke-width: 2;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button--collapsed-active {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  height: 50px;
  min-height: 50px;
  flex: 0 0 50px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 14px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav-button {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  height: 50px;
  min-height: 50px;
  flex: 0 0 50px;
  margin-left: auto;
  margin-right: auto;
  padding-top: 0;
  padding-bottom: 0;
  border-radius: 14px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-panel {
  align-items: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-bottom-controls {
  width: 100%;
  align-items: center;
  padding-left: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-wrap,
.sidebar-shell[data-collapsed="true"] .sidebar-auth-wrap {
  justify-content: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-button,
.sidebar-shell[data-collapsed="true"] .sidebar-login-button {
  width: 50px;
  min-width: 50px;
  max-width: 50px;
  min-height: 50px;
  padding: 0;
  justify-content: center;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-block {
  width: 100%;
  padding-left: 0;
  padding-right: 0;
  padding-top: 0;
  padding-bottom: 0;
  min-height: calc(
    var(--app-page-header-min-height) +
    var(--app-page-header-pad-top) +
    var(--app-page-header-pad-bottom) - 19px
  );
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-brand-content {
  min-height: 100%;
  justify-content: center;
  padding-bottom: 0;
}

.sidebar-shell[data-collapsed="true"] .sidebar-nav {
  width: 100%;
  align-items: stretch;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-menu {
  left: 0;
  right: auto;
  top: auto;
  bottom: calc(100% + 8px);
  transform: none;
  width: 180px;
  min-width: 180px;
  max-width: 180px;
  padding: 10px 12px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-auth-menu {
  left: 0;
  right: auto;
  bottom: calc(100% + 8px);
  width: 216px;
  min-width: 216px;
  max-width: calc(100vw - 32px);
  padding: var(--dropdown-padding);
}

.sidebar-shell[data-collapsed="true"] .sidebar-auth-submenu {
  left: calc(100% + 8px);
  top: auto;
  bottom: 0;
  width: 204px;
  min-width: 204px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-row {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sidebar-shell[data-collapsed="true"] .sidebar-settings-title {
  font-size: 0.76rem;
}

.sidebar-shell[data-collapsed="true"] .sidebar-language-toggle {
  gap: 0;
}

.sidebar-tooltip {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
  border-radius: 12px;
  border: 1px solid rgba(209, 213, 219, 0.9);
  background: #ffffff;
  color: #1f2937;
  font-size: 0.82rem;
  line-height: 1.3;
  padding: 8px 12px;
  white-space: nowrap;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.14);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
  z-index: 60;
}

.sidebar-tooltip-bottom {
  left: calc(100% + 12px);
  top: 50%;
  bottom: auto;
  transform: translateY(-50%);
}

.sidebar-tooltip.is-visible {
  opacity: 1;
  transform: translateY(-50%) translateX(0);
}

.sidebar-collapse-toggle {
  position: absolute;
  top: 50%;
  right: -14px;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 999px;
  background: #ffffff;
  color: #166534;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.16);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease, color 0.15s ease;
  z-index: 70;
}

.sidebar-collapse-toggle :deep(.app-icon) {
  font-size: 1.28rem;
  stroke-width: 2.7;
}

.sidebar-collapse-toggle.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.sidebar-collapse-toggle:hover,
.sidebar-collapse-toggle:focus-visible {
  color: #14532d;
  outline: none;
}

.sidebar-login-button :deep(.app-icon) {
  font-size: 1.22rem;
  stroke-width: 2.3;
}

.sidebar-auth-avatar {
  display: inline-flex;
  width: 38px;
  min-width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.68);
  background: rgba(255, 255, 255, 0.14);
}

.sidebar-auth-avatar--collapsed {
  width: 38px;
  min-width: 38px;
  height: 38px;
}

.sidebar-auth-avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sidebar-auth-avatar-fallback {
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.02em;
}

.sidebar-auth-copy {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: 3px;
}

.sidebar-auth-name {
  width: 100%;
  overflow: hidden;
  color: #ffffff;
  font-size: 0.98rem;
  font-weight: 700;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-auth-email {
  width: 100%;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.86);
  font-size: 0.74rem;
  font-weight: 400;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sidebar-login-button:hover,
.sidebar-login-button:focus-visible {
  outline: none;
}

.sidebar-shell[data-collapsed="true"] .sidebar-login-button:hover,
.sidebar-shell[data-collapsed="true"] .sidebar-login-button:focus-visible {
  color: #f8fafc;
}

@media (max-width: 768px) {
  .sidebar-shell,
  .sidebar-panel,
  .sidebar-bottom-controls {
    height: auto;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
  }

  .sidebar-bottom-controls {
    border-top: 0;
    padding-top: 0;
  }

  .sidebar-brand-block {
    border-bottom: 0;
    padding-bottom: 0;
  }
}
</style>
