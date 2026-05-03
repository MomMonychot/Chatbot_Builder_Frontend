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
          <h2 class="auth-card-title">{{ t("auth.signInHeading") }}</h2>
          <p class="auth-card-copy">{{ t("auth.signInCopy") }}</p>
        </header>

        <div v-if="!authStore.isConfigured" class="auth-alert">
          {{ t("auth.errors.configMissing") }}
        </div>

        <div v-else-if="errorMessage" class="auth-alert auth-error">
          {{ errorMessage }}
        </div>

        <button
          type="button"
          class="auth-button auth-button--secondary"
          :disabled="submitting || !authStore.isConfigured"
          @click="handleGoogleLogin"
        >
          {{ t("auth.continueWithGoogle") }}
        </button>

        <div class="auth-divider">{{ t("auth.orDivider") }}</div>

        <form class="auth-form" @submit.prevent="handleEmailLogin">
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
            :disabled="submitting || !authStore.isConfigured"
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

import { getFirebaseAuthErrorCode } from "@/services/authService";
import { useAuthStore } from "@/stores/auth";

import "../styles/Auth.css";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const authStore = useAuthStore();

const email = ref("");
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

const resolveErrorMessage = (error) => {
  const code = getFirebaseAuthErrorCode(error);
  if (code === "auth/invalid-email") return t("auth.errors.invalidEmail");
  if (code === "auth/user-not-found" || code === "auth/wrong-password") {
    return t("auth.errors.invalidCredentials");
  }
  if (code === "auth/user-disabled") return t("auth.errors.disabled");
  if (code === "auth/popup-closed-by-user") return t("auth.errors.popupClosed");
  if (code === "auth/popup-blocked") return t("auth.errors.popupBlocked");
  if (code === "auth/account-exists-with-different-credential") {
    return t("auth.errors.accountExistsDifferentProvider");
  }

  const backendDetail = String(error?.response?.data?.detail || "").trim();
  if (backendDetail) {
    return backendDetail;
  }
  if (error?.name === "FirebaseAuthNotConfiguredError") {
    return t("auth.errors.configMissing");
  }
  return t("auth.errors.generic");
};

const finalizeLogin = async (accessToken = "") => {
  try {
    await authStore.syncBackendProfile({
      accessToken: String(accessToken || "").trim() || undefined,
      forceRefresh: !accessToken,
    });
    await router.replace(resolveRedirectTarget());
  } catch (error) {
    await authStore.logout();
    throw error;
  }
};

const handleEmailLogin = async () => {
  rawErrorMessage.value = "";
  submitting.value = true;
  try {
    const result = await authStore.loginWithEmail(email.value, password.value);
    await finalizeLogin(result.idToken);
  } catch (error) {
    rawErrorMessage.value = resolveErrorMessage(error);
  } finally {
    submitting.value = false;
  }
};

const handleGoogleLogin = async () => {
  rawErrorMessage.value = "";
  submitting.value = true;
  try {
    const result = await authStore.loginWithGoogle();
    await finalizeLogin(result.idToken);
  } catch (error) {
    rawErrorMessage.value = resolveErrorMessage(error);
  } finally {
    submitting.value = false;
  }
};
</script>
