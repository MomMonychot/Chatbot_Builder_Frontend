<template>
  <section class="auth-page">
    <div class="auth-shell auth-shell--login">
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
          <h2 class="auth-card-title">{{ t("auth.signInHeading") }}</h2>
        </header>

        <form class="auth-form" @submit.prevent="handleLogin">
          <div class="auth-field">
            <label class="auth-label" for="login-identifier">
              {{ t("auth.loginIdentifierLabel") }}
              <RequiredMark />
            </label>
            <input
              id="login-identifier"
              v-model.trim="username"
              class="auth-input"
              :class="{ 'auth-input--invalid': fieldErrors.username }"
              type="text"
              autocomplete="username"
              :placeholder="t('auth.loginIdentifierPlaceholder')"
              :aria-invalid="fieldErrors.username ? 'true' : 'false'"
              :aria-describedby="fieldErrors.username ? 'login-identifier-error' : undefined"
              @input="clearFieldError('username')"
            />
            <p
              v-if="fieldErrors.username"
              id="login-identifier-error"
              class="auth-field-error"
            >
              {{ fieldErrors.username }}
            </p>
          </div>

          <div class="auth-field">
            <label class="auth-label" for="login-password">
              {{ t("auth.passwordLabel") }}
              <RequiredMark />
            </label>
            <div class="auth-password-field">
              <input
                id="login-password"
                v-model="password"
                class="auth-input auth-input--password"
                :class="{ 'auth-input--invalid': fieldErrors.password }"
                :type="isPasswordVisible ? 'text' : 'password'"
                autocomplete="current-password"
                :placeholder="t('auth.passwordPlaceholder')"
                :aria-invalid="fieldErrors.password ? 'true' : 'false'"
                :aria-describedby="fieldErrors.password ? 'login-password-error' : undefined"
                @input="clearFieldError('password')"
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
              id="login-password-error"
              class="auth-field-error"
            >
              {{ fieldErrors.password }}
            </p>
          </div>

          <p v-if="errorMessage" class="auth-form-error">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="auth-button auth-button--primary"
            :disabled="submitting"
          >
            {{ submitting ? t("common.loading") : t("auth.submitLogin") }}
          </button>
        </form>

        <p class="auth-switch">
          {{ t("auth.noAccount") }}
          <RouterLink class="auth-switch-link" :to="{ name: 'register' }">
            {{ t("auth.switchToRegister") }}
          </RouterLink>
        </p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

import AuthLanguageSelector from "@/components/auth/AuthLanguageSelector.vue";
import AppIcon from "@/components/ui/AppIcon.vue";
import RequiredMark from "@/components/ui/RequiredMark.vue";
import { getApiErrorMessage } from "@/composables/apiError";
import { useAuthLocalStore } from "@/auth/local/store";

import "../../styles/Auth.css";

// Preserved retired local login UI. Live login starts from FSA SSO.

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthLocalStore();

const username = ref("");
const password = ref("");
const isPasswordVisible = ref(false);
const submitting = ref(false);
const rawErrorMessage = ref("");
const fieldErrors = reactive({
  username: "",
  password: "",
});

const errorMessage = computed(() => rawErrorMessage.value.trim());

const clearFormError = () => {
  rawErrorMessage.value = "";
};

const clearFieldError = (fieldName) => {
  fieldErrors[fieldName] = "";
  clearFormError();
};

const validateLoginForm = () => {
  fieldErrors.username = username.value.trim()
    ? ""
    : t("auth.loginIdentifierRequired");
  fieldErrors.password = password.value
    ? ""
    : t("auth.passwordRequired");

  return !fieldErrors.username && !fieldErrors.password;
};

const resolveRedirectTarget = () => {
  const rawRedirect = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  const normalized = String(rawRedirect || "").trim();
  return normalized.startsWith("/") ? normalized : "/train-model";
};

const handleLogin = async () => {
  rawErrorMessage.value = "";
  if (!validateLoginForm()) {
    return;
  }

  submitting.value = true;
  try {
    await authStore.loginWithCredentials(username.value, password.value);
    if (!authStore.backendUser) {
      await authStore.syncBackendProfile();
    }
    await router.replace(resolveRedirectTarget());
  } catch (error) {
    rawErrorMessage.value = Number(error?.response?.status || 0) === 401
      ? t("auth.errors.invalidCredentials")
      : getApiErrorMessage(
          error,
          t("auth.errors.invalidCredentials"),
        );
  } finally {
    submitting.value = false;
  }
};
</script>
