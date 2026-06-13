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

        <form class="auth-form" @submit.prevent="handleRegister">
          <div class="auth-field">
            <label class="auth-label" for="register-last-name">
              {{ t("auth.profile.lastNameLabel") }}
              <RequiredMark />
            </label>
            <input
              id="register-last-name"
              v-model.trim="lastName"
              class="auth-input"
              :class="{ 'auth-input--invalid': fieldErrors.lastName }"
              type="text"
              autocomplete="family-name"
              :placeholder="t('auth.profile.lastNamePlaceholder')"
              :aria-invalid="fieldErrors.lastName ? 'true' : 'false'"
              :aria-describedby="fieldErrors.lastName ? 'register-last-name-error' : undefined"
              @input="clearFieldError('lastName')"
            />
            <p
              v-if="fieldErrors.lastName"
              id="register-last-name-error"
              class="auth-field-error"
            >
              {{ fieldErrors.lastName }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="register-first-name">
              {{ t("auth.profile.firstNameLabel") }}
              <RequiredMark />
            </label>
            <input
              id="register-first-name"
              v-model.trim="firstName"
              class="auth-input"
              :class="{ 'auth-input--invalid': fieldErrors.firstName }"
              type="text"
              autocomplete="given-name"
              :placeholder="t('auth.profile.firstNamePlaceholder')"
              :aria-invalid="fieldErrors.firstName ? 'true' : 'false'"
              :aria-describedby="fieldErrors.firstName ? 'register-first-name-error' : undefined"
              @input="clearFieldError('firstName')"
            />
            <p
              v-if="fieldErrors.firstName"
              id="register-first-name-error"
              class="auth-field-error"
            >
              {{ fieldErrors.firstName }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="register-email">
              {{ t("auth.emailLabel") }}
              <RequiredMark />
            </label>
            <input
              id="register-email"
              v-model.trim="email"
              class="auth-input"
              :class="{ 'auth-input--invalid': fieldErrors.email }"
              type="email"
              autocomplete="email"
              :placeholder="t('auth.emailPlaceholder')"
              :aria-invalid="fieldErrors.email ? 'true' : 'false'"
              :aria-describedby="fieldErrors.email ? 'register-email-error' : undefined"
              @input="clearFieldError('email')"
            />
            <p
              v-if="fieldErrors.email"
              id="register-email-error"
              class="auth-field-error"
            >
              {{ fieldErrors.email }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="register-organization">
              {{ t("auth.organizationLabel") }}
              <RequiredMark />
            </label>
            <div ref="organizationMenuRef" class="auth-select-menu">
              <button
                id="register-organization"
                type="button"
                class="auth-input auth-select-trigger"
                :class="{
                  'is-open': isOrganizationMenuOpen,
                  'auth-input--invalid': fieldErrors.organization || organizationLoadError,
                }"
                :aria-expanded="isOrganizationMenuOpen ? 'true' : 'false'"
                aria-haspopup="listbox"
                :disabled="isLoadingOrganizations"
                :aria-invalid="fieldErrors.organization || organizationLoadError ? 'true' : 'false'"
                :aria-describedby="
                  organizationLoadError
                    ? 'register-organization-load-error'
                    : fieldErrors.organization
                      ? 'register-organization-error'
                      : undefined
                "
                @click="toggleOrganizationMenu"
              >
                <span
                  class="auth-select-trigger__label"
                  :class="{ 'is-placeholder': !selectedOrganizationLabel }"
                >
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
            <p
              v-if="fieldErrors.organization"
              id="register-organization-error"
              class="auth-field-error"
            >
              {{ fieldErrors.organization }}
            </p>
            <p
              v-if="organizationLoadError"
              id="register-organization-load-error"
              class="auth-field-error"
            >
              {{ organizationLoadError }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="register-password">
              {{ t("auth.passwordLabel") }}
              <RequiredMark />
            </label>
            <div class="auth-password-field">
              <input
                id="register-password"
                v-model="password"
                class="auth-input auth-input--password"
                :class="{ 'auth-input--invalid': fieldErrors.password }"
                :type="isPasswordVisible ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('auth.passwordPlaceholder')"
                :aria-invalid="fieldErrors.password ? 'true' : 'false'"
                :aria-describedby="fieldErrors.password ? 'register-password-error' : undefined"
                @input="handlePasswordInput"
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
            <p
              v-if="fieldErrors.password"
              id="register-password-error"
              class="auth-field-error"
            >
              {{ fieldErrors.password }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="register-confirm-password">
              {{ t("auth.confirmPasswordLabel") }}
              <RequiredMark />
            </label>
            <div class="auth-password-field">
              <input
                id="register-confirm-password"
                v-model="confirmPassword"
                class="auth-input auth-input--password"
                :class="{ 'auth-input--invalid': fieldErrors.confirmPassword }"
                :type="isConfirmPasswordVisible ? 'text' : 'password'"
                autocomplete="new-password"
                :placeholder="t('auth.confirmPasswordPlaceholder')"
                :aria-invalid="fieldErrors.confirmPassword ? 'true' : 'false'"
                :aria-describedby="
                  fieldErrors.confirmPassword ? 'register-confirm-password-error' : undefined
                "
                @input="handleConfirmPasswordInput"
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
            <p
              v-if="fieldErrors.confirmPassword"
              id="register-confirm-password-error"
              class="auth-field-error"
            >
              {{ fieldErrors.confirmPassword }}
            </p>
          </div>

          <p v-if="errorMessage" class="auth-form-error">
            {{ errorMessage }}
          </p>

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
import { computed, onMounted, reactive, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

import AuthLanguageSelector from "@/components/auth/AuthLanguageSelector.vue";
import AppIcon from "@/components/ui/AppIcon.vue";
import RequiredMark from "@/components/ui/RequiredMark.vue";
import { getApiErrorMessage } from "@/composables/apiError";
import { useClickOutside } from "@/composables/useClickOutside";
import { fetchOrganizationsApi } from "@/composables/backendApi";
import { useAuthLocalStore } from "@/auth/local/store";

import "../../styles/Auth.css";

// Preserved retired local registration UI. Live onboarding starts in FSA SSO.

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthLocalStore();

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
const organizationLoadError = ref("");
const organizations = ref([]);
const organizationMenuRef = ref(null);
const fieldErrors = reactive({
  firstName: "",
  lastName: "",
  email: "",
  organization: "",
  password: "",
  confirmPassword: "",
});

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

const clearFormError = () => {
  rawErrorMessage.value = "";
};

const clearFieldError = (fieldName) => {
  fieldErrors[fieldName] = "";
  clearFormError();
};

const handlePasswordInput = () => {
  fieldErrors.password = "";
  fieldErrors.confirmPassword = "";
  clearFormError();
};

const handleConfirmPasswordInput = () => {
  fieldErrors.confirmPassword = "";
  clearFormError();
};

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());

const getRegisterErrorDetail = (error) =>
  String(
    error?.response?.data?.detail ??
    error?.response?.data?.message ??
    error?.response?.data?.error ??
    error?.message ??
    "",
  ).trim();

const applyRegisterError = (error) => {
  const status = Number(error?.response?.status || 0);
  const detail = getRegisterErrorDetail(error);
  const normalizedDetail = detail.toLowerCase();

  if (
    status === 409 ||
    normalizedDetail.includes("already in use") ||
    normalizedDetail.includes("already exists")
  ) {
    fieldErrors.email = t("auth.errors.emailInUse");
    return;
  }

  if (
    normalizedDetail.includes("invalid email") ||
    normalizedDetail.includes("valid email") ||
    normalizedDetail.includes("email address")
  ) {
    fieldErrors.email = t("auth.errors.invalidEmail");
    return;
  }

  if (
    normalizedDetail.includes("password") &&
    (
      normalizedDetail.includes("weak") ||
      normalizedDetail.includes("least 6") ||
      normalizedDetail.includes("at least 6") ||
      normalizedDetail.includes("6 characters")
    )
  ) {
    fieldErrors.password = t("auth.errors.weakPassword");
    return;
  }

  if (normalizedDetail.includes("organization")) {
    fieldErrors.organization = t("auth.organizationRequired");
    return;
  }

  rawErrorMessage.value = detail || t("auth.errors.generic");
};

const validateRegisterForm = () => {
  fieldErrors.lastName = lastName.value.trim()
    ? ""
    : t("auth.lastNameRequired");
  fieldErrors.firstName = firstName.value.trim()
    ? ""
    : t("auth.firstNameRequired");
  fieldErrors.email = email.value.trim()
    ? isValidEmail(email.value)
      ? ""
      : t("auth.errors.invalidEmail")
    : t("auth.emailRequired");
  fieldErrors.organization = selectedOrganizationId.value
    ? ""
    : t("auth.organizationRequired");
  fieldErrors.password = password.value
    ? ""
    : t("auth.passwordRequired");
  fieldErrors.confirmPassword = confirmPassword.value
    ? ""
    : t("auth.confirmPasswordRequired");

  if (
    !fieldErrors.password &&
    !fieldErrors.confirmPassword &&
    password.value !== confirmPassword.value
  ) {
    fieldErrors.confirmPassword = t("auth.passwordMismatch");
  }

  return (
    !fieldErrors.lastName &&
    !fieldErrors.firstName &&
    !fieldErrors.email &&
    !fieldErrors.organization &&
    !fieldErrors.password &&
    !fieldErrors.confirmPassword
  );
};

const loadOrganizations = async () => {
  isLoadingOrganizations.value = true;
  organizationLoadError.value = "";
  try {
    const response = await fetchOrganizationsApi();
    const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
    organizations.value = rows.map((row) => ({
      id: Number(row?.id || 0),
      name: String(row?.name || "").trim(),
      presetValues: Array.isArray(row?.preset_values) ? row.preset_values : [],
    })).filter((row) => row.id > 0 && row.name);
  } catch (error) {
    organizationLoadError.value = getApiErrorMessage(
      error,
      t("auth.errors.generic"),
    );
    organizations.value = [];
    selectedOrganizationId.value = 0;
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
  fieldErrors.organization = "";
  clearFormError();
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
  if (!validateRegisterForm()) {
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
    applyRegisterError(error);
  } finally {
    submitting.value = false;
  }
};
</script>
