<template>
  <section class="auth-page">
    <div class="auth-shell auth-shell--login">
      <aside class="auth-panel">
        <div class="auth-brand">
          <img src="/logo.png" alt="FSA logo" class="auth-brand-logo" />
          <h1 class="auth-brand-title">{{ t("app.brand.full") }}</h1>
          <p class="auth-brand-copy">{{ t("auth.brandCopy") }}</p>
        </div>

        <div class="auth-panel-language">
          <AuthLanguageSelector variant="panel" />
        </div>
      </aside>

      <div class="auth-card">
        <header class="auth-card-header">
          <h2 class="auth-card-title">{{ t("auth.signInHeading") }}</h2>
          <p class="auth-card-copy">{{ t("auth.signInCopy") }}</p>
        </header>

        <div v-if="errorMessage" class="auth-alert auth-error">
          {{ errorMessage }}
        </div>

        <form class="auth-form" @submit.prevent="handleLogin">
          <label class="auth-field">
            <span class="auth-label">{{ t("auth.loginIdentifierLabel") }}</span>
            <input
              v-model.trim="username"
              class="auth-input"
              type="text"
              autocomplete="username"
              :placeholder="t('auth.loginIdentifierPlaceholder')"
            />
          </label>

          <label class="auth-field">
            <span class="auth-label">{{ t("auth.passwordLabel") }}</span>
            <input
              v-model="password"
              class="auth-input"
              type="password"
              autocomplete="current-password"
              :placeholder="t('auth.passwordPlaceholder')"
            />
          </label>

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
import { computed, ref } from "vue";
import { RouterLink, useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

import AuthLanguageSelector from "@/components/auth/AuthLanguageSelector.vue";
import { getApiErrorMessage } from "@/composables/apiError";
import { useAuthStore } from "@/stores/auth";

import "../styles/Auth.css";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthStore();

const username = ref("");
const password = ref("");
const submitting = ref(false);
const rawErrorMessage = ref("");

const errorMessage = computed(() => rawErrorMessage.value.trim());

const resolveRedirectTarget = () => {
  const rawRedirect = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  const normalized = String(rawRedirect || "").trim();
  return normalized.startsWith("/") ? normalized : "/train-model";
};

const handleLogin = async () => {
  rawErrorMessage.value = "";
  submitting.value = true;
  try {
    await authStore.loginWithCredentials(username.value, password.value);
    if (!authStore.backendUser) {
      await authStore.syncBackendProfile();
    }
    await router.replace(resolveRedirectTarget());
  } catch (error) {
    rawErrorMessage.value = getApiErrorMessage(
      error,
      t("auth.errors.invalidCredentials"),
    );
  } finally {
    submitting.value = false;
  }
};
</script>
