<template>
  <section class="auth-page">
    <div class="auth-shell">
      <aside class="auth-panel">
        <div class="auth-brand">
          <img src="/logo.png" alt="FSA logo" class="auth-brand-logo" />
          <h1 class="auth-brand-title">{{ t("app.brand.full") }}</h1>
          <p class="auth-brand-copy">{{ t("auth.brandCopy") }}</p>
        </div>
      </aside>

      <div class="auth-card">
        <header class="auth-card-header">
          <h2 class="auth-card-title">{{ t("auth.createAccountHeading") }}</h2>
          <p class="auth-card-copy">{{ t("auth.createAccountCopy") }}</p>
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
            <span class="auth-label">{{ t("auth.generatedUsernameLabel") }}</span>
            <input
              :value="generatedUsername"
              class="auth-input"
              type="text"
              autocomplete="username"
              :placeholder="t('auth.generatedUsernamePlaceholder')"
              readonly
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
            <select v-model.number="selectedOrganizationId" class="auth-input">
              <option value="0">{{ t("auth.organizationPlaceholder") }}</option>
              <option
                v-for="organization in organizations"
                :key="organization.id"
                :value="organization.id"
              >
                {{ organization.name }}
              </option>
            </select>
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.passwordLabel") }}</span>
            <input
              v-model="password"
              class="auth-input"
              type="password"
              autocomplete="new-password"
              :placeholder="t('auth.passwordPlaceholder')"
            />
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.confirmPasswordLabel") }}</span>
            <input
              v-model="confirmPassword"
              class="auth-input"
              type="password"
              autocomplete="new-password"
              :placeholder="t('auth.confirmPasswordPlaceholder')"
            />
          </label>

          <p class="auth-form-help">{{ t("auth.passwordHelp") }}</p>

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

import { getApiErrorMessage } from "@/composables/apiError";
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
const selectedOrganizationId = ref(0);
const submitting = ref(false);
const isLoadingOrganizations = ref(false);
const rawErrorMessage = ref("");
const organizations = ref([]);

const errorMessage = computed(() => rawErrorMessage.value.trim());
const normalizeUsername = (value) =>
  Array.from(String(value || "").trim().toLowerCase())
    .filter((character) => /[\p{L}\p{N}]/u.test(character))
    .join("");
const generatedUsername = computed(() =>
  normalizeUsername(`${firstName.value}${lastName.value}`),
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
      username: generatedUsername.value || undefined,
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
