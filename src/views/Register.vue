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
          @click="handleGoogleRegister"
        >
          {{ t("auth.continueWithGoogle") }}
        </button>

        <div class="auth-divider">{{ t("auth.orDivider") }}</div>

        <form class="auth-form" @submit.prevent="handleRegister">
          <label class="auth-field">
            <span class="auth-label">{{ t("auth.displayNameLabel") }}</span>
            <input
              v-model.trim="displayName"
              class="auth-input"
              type="text"
              autocomplete="name"
              :placeholder="t('auth.displayNamePlaceholder')"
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
            :disabled="submitting || !authStore.isConfigured"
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

const displayName = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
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
  if (code === "auth/email-already-in-use") return t("auth.errors.emailInUse");
  if (code === "auth/weak-password") return t("auth.errors.weakPassword");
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

const finalizeRegister = async (accessToken = "") => {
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

const handleRegister = async () => {
  rawErrorMessage.value = "";
  if (password.value !== confirmPassword.value) {
    rawErrorMessage.value = t("auth.passwordMismatch");
    return;
  }

  submitting.value = true;
  try {
    const result = await authStore.registerWithEmail(
      email.value,
      password.value,
      displayName.value,
    );
    await finalizeRegister(result.idToken);
  } catch (error) {
    rawErrorMessage.value = resolveErrorMessage(error);
  } finally {
    submitting.value = false;
  }
};

const handleGoogleRegister = async () => {
  rawErrorMessage.value = "";
  submitting.value = true;
  try {
    const result = await authStore.loginWithGoogle();
    await finalizeRegister(result.idToken);
  } catch (error) {
    rawErrorMessage.value = resolveErrorMessage(error);
  } finally {
    submitting.value = false;
  }
};
</script>
