<template>
  <section class="auth-page">
    <div class="auth-shell auth-shell--register">
      <aside class="auth-panel">
        <div class="auth-brand">
          <img src="/logo.png" alt="FSA logo" class="auth-brand-logo" />
          <h1 class="auth-brand-title">{{ t("app.brand.full") }}</h1>
        </div>

        <div class="auth-panel-language">
          <AuthLanguageSelector variant="panel" />
        </div>
      </aside>

      <div class="auth-card">
        <header class="auth-card-header">
          <h2 class="auth-card-title">{{ t("auth.createAccountHeading") }}</h2>
        </header>

        <div v-if="errorMessage" class="auth-alert auth-error">
          {{ errorMessage }}
        </div>

        <form class="auth-form" @submit.prevent="handleRegister">
          <label class="auth-field">
            <span class="auth-label">{{ t("auth.profile.lastNameLabel") }}</span>
            <input
              v-model.trim="lastName"
              class="auth-input"
              type="text"
              autocomplete="family-name"
              :placeholder="t('auth.profile.lastNamePlaceholder')"
            />
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.profile.firstNameLabel") }}</span>
            <input
              v-model.trim="firstName"
              class="auth-input"
              type="text"
              autocomplete="given-name"
              :placeholder="t('auth.profile.firstNamePlaceholder')"
            />
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.emailLabel") }}</span>
            <input
              v-model.trim="email"
              class="auth-input"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.emailPlaceholder')"
            />
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.organizationLabel") }}</span>
            <div ref="organizationMenuRef" class="auth-select-menu">
              <button
                type="button"
                class="auth-input auth-select-trigger"
                :class="{ 'is-open': isOrganizationMenuOpen }"
                :aria-expanded="isOrganizationMenuOpen ? 'true' : 'false'"
                aria-haspopup="listbox"
                :disabled="isLoadingOrganizations"
                @click="toggleOrganizationMenu"
              >
                <span class="auth-select-trigger__label">
                  {{ selectedOrganizationLabel || t("auth.organizationPlaceholder") }}
                </span>
                <AppIcon name="chevron-down" size="sm" />
              </button>

              <div
                v-if="isOrganizationMenuOpen"
                class="auth-select-dropdown"
                role="listbox"
                :aria-label="t('auth.organizationLabel')"
              >
                <button
                  v-for="organization in organizations"
                  :key="organization.id"
                  type="button"
                  class="auth-select-option"
                  :class="{ active: Number(organization.id) === Number(selectedOrganizationId) }"
                  :aria-selected="Number(organization.id) === Number(selectedOrganizationId) ? 'true' : 'false'"
                  @click="selectOrganization(organization.id)"
                >
                  <span>{{ organization.name }}</span>
                  <AppIcon
                    name="check"
                    size="sm"
                    class="auth-select-option__check"
                    :class="{ visible: Number(organization.id) === Number(selectedOrganizationId) }"
                  />
                </button>
              </div>
            </div>
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.passwordLabel") }}</span>
            <div class="auth-password-field">
              <input
                v-model="password"
                class="auth-input auth-input--password"
                :type="isPasswordVisible ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('auth.passwordPlaceholder')"
              />
              <button
                type="button"
                class="auth-password-toggle"
                :aria-label="isPasswordVisible ? t('auth.hidePassword') : t('auth.showPassword')"
                @click="isPasswordVisible = !isPasswordVisible"
              >
                <AppIcon :name="isPasswordVisible ? 'eye-off' : 'eye'" size="sm" />
              </button>
            </div>
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.confirmPasswordLabel") }}</span>
            <div class="auth-password-field">
              <input
                v-model="confirmPassword"
                class="auth-input auth-input--password"
                :type="isConfirmPasswordVisible ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('auth.confirmPasswordPlaceholder')"
              />
              <button
                type="button"
                class="auth-password-toggle"
                :aria-label="isConfirmPasswordVisible ? t('auth.hidePassword') : t('auth.showPassword')"
                @click="isConfirmPasswordVisible = !isConfirmPasswordVisible"
              >
                <AppIcon :name="isConfirmPasswordVisible ? 'eye-off' : 'eye'" size="sm" />
              </button>
            </div>
          </label>

          <button
            type="submit"
            class="auth-button auth-button--primary"
            :disabled="submitting || isLoadingOrganizations"
          >
            {{ submitting ? t("common.loading") : t("auth.submitRegister") }}
          </button>
        </form>

        <p class="auth-switch">
          {{ t("auth.haveAccount") }}
          <RouterLink class="auth-switch-link" :to="{ name: 'login' }">
            {{ t("auth.switchToLogin") }}
          </RouterLink>
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

import AuthLanguageSelector from "@/components/auth/AuthLanguageSelector.vue";
import AppIcon from "@/components/ui/AppIcon.vue";
import { getApiErrorMessage } from "@/composables/apiError";
import { useClickOutside } from "@/composables/useClickOutside";
import { fetchOrganizationsApi } from "@/composables/backendApi";
import { useAuthStore } from "@/stores/auth";

import "../styles/Auth.css";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthStore();

const firstName = ref("");
const lastName = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const isPasswordVisible = ref(false);
const isConfirmPasswordVisible = ref(false);
const selectedOrganizationId = ref(0);
const submitting = ref(false);
const isLoadingOrganizations = ref(false);
const isOrganizationMenuOpen = ref(false);
const rawErrorMessage = ref("");
const organizations = ref([]);
const organizationMenuRef = ref(null);

const errorMessage = computed(() => rawErrorMessage.value.trim());
const selectedOrganizationLabel = computed(
  () =>
    organizations.value.find(
      (organization) => Number(organization.id) === Number(selectedOrganizationId.value),
    )?.name || "",
);

const resolveRedirectTarget = () => {
  const rawRedirect = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  const normalized = String(rawRedirect || "").trim();
  return normalized.startsWith("/") ? normalized : "/train-model";
};

const loadOrganizations = async () => {
  isLoadingOrganizations.value = true;
  try {
    const response = await fetchOrganizationsApi();
    const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
    organizations.value = rows.map((row) => ({
      id: Number(row?.id || 0),
      name: String(row?.name || "").trim(),
      presetValues: Array.isArray(row?.preset_values) ? row.preset_values : [],
    })).filter((row) => row.id > 0 && row.name);
    if (!selectedOrganizationId.value && organizations.value.length > 0) {
      selectedOrganizationId.value = organizations.value[0].id;
    }
  } catch (error) {
    rawErrorMessage.value = getApiErrorMessage(
      error,
      t("auth.errors.generic"),
    );
    organizations.value = [];
  } finally {
    isLoadingOrganizations.value = false;
  }
};

onMounted(() => {
  loadOrganizations();
});

const toggleOrganizationMenu = () => {
  if (isLoadingOrganizations.value || organizations.value.length === 0) {
    return;
  }
  isOrganizationMenuOpen.value = !isOrganizationMenuOpen.value;
};

const selectOrganization = (organizationId) => {
  selectedOrganizationId.value = Number(organizationId || 0);
  isOrganizationMenuOpen.value = false;
};

useClickOutside(
  () => organizationMenuRef.value,
  () => {
    isOrganizationMenuOpen.value = false;
  },
  {
    isActive: () => isOrganizationMenuOpen.value,
  },
);

const handleRegister = async () => {
  rawErrorMessage.value = "";
  if (password.value !== confirmPassword.value) {
    rawErrorMessage.value = t("auth.passwordMismatch");
    return;
  }
  if (!selectedOrganizationId.value) {
    rawErrorMessage.value = t("auth.organizationRequired");
    return;
  }

  submitting.value = true;
  try {
    await authStore.registerAccount({
      email: email.value,
      password: password.value,
      first_name: firstName.value,
      last_name: lastName.value,
      org_id: Number(selectedOrganizationId.value),
    });
    if (!authStore.backendUser) {
      await authStore.syncBackendProfile();
    }
    await router.replace(resolveRedirectTarget());
  } catch (error) {
    rawErrorMessage.value = getApiErrorMessage(
      error,
      t("auth.errors.generic"),
    );
  } finally {
    submitting.value = false;
  }
};
</script>
