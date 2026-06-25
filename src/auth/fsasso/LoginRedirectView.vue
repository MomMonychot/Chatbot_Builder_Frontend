<template>
  <section class="welcome-landing-page" aria-live="polite">
    <!-- Floating Language Selector -->
    <div class="welcome-language-wrap">
      <AuthLanguageSelector variant="plain" />
    </div>

    <div class="landing-background">
      <div class="glow-bubble bubble-1"></div>
      <div class="glow-bubble bubble-2"></div>
    </div>

    <div class="landing-container">
      <header class="landing-header">
        <div class="logo-container">
          <img src="/logo.png" alt="FSA Logo" class="fsa-logo" />
        </div>
        <h1>{{ t("welcomePage.title") }}</h1>
        <p class="subtitle">{{ t("welcomePage.subtitle") }}</p>
      </header>

      <div class="options-grid">
        <!-- Option 1: Continue with FSA SSO -->
        <article class="option-card sso-card">
          <div class="card-badge">{{ t("welcomePage.ssoBadge") }}</div>
          <div class="card-icon">🔑</div>
          
          <h3>{{ t("welcomePage.ssoTitle") }}</h3>
          <p>{{ t("welcomePage.ssoDesc") }}</p>

          <div v-if="ssoErrorDisplayText" class="sso-error-banner" aria-live="assertive">
            <p class="sso-error-text">
              {{ ssoErrorDisplayText }}
            </p>
          </div>

          <button
            type="button"
            class="action-button sso-button"
            :disabled="submitting"
            @click="handleSsoLogin"
          >
            <span v-if="submitting">{{ t("welcomePage.ssoConnecting") }}</span>
            <span v-else>{{ t("welcomePage.ssoButton") }}</span>
          </button>
        </article>

        <!-- Option 2: State-managed Guest Chat -->
        <article class="option-card guest-card">
          <div class="card-badge">{{ t("welcomePage.guestBadge") }}</div>
          <div class="card-icon">💬</div>
          <h3>{{ t("welcomePage.guestTitle") }}</h3>
          <p>{{ t("welcomePage.guestDesc") }}</p>
          
          <div v-if="guestError" class="sso-error-banner" aria-live="assertive">
            <p class="sso-error-text">
              {{ guestError }}
            </p>
          </div>

          <button
            type="button"
            class="action-button guest-button"
            :disabled="submitting"
            @click="handleGuestLogin"
          >
            <span>{{ t("welcomePage.guestButton") }}</span>
          </button>
        </article>

        <!-- Option 3: Request Account Access -->
        <article class="option-card request-card">
          <div class="card-badge">{{ t("welcomePage.requestBadge") }}</div>
          <div class="card-icon">✉️</div>
          <h3>{{ t("welcomePage.requestTitle") }}</h3>
          <p>{{ t("welcomePage.requestDesc") }}</p>
          
          <form v-if="!isRequestSubmitted" class="request-form" @submit.prevent="handleRequestSubmit">
            <div v-if="showRequestFields" class="input-group">
              <input
                v-model="requestEmail"
                type="email"
                :placeholder="t('welcomePage.emailPlaceholder')"
                required
                :disabled="requestSubmitting"
                class="landing-input"
              />
            </div>
            <div v-if="showRequestFields" class="input-group">
              <AppDropdownSelect
                v-model="requestOrg"
                :options="organizationOptions"
                :placeholder="t('welcomePage.orgPlaceholder')"
                :disabled="requestSubmitting || organizationsList.length === 0"
                class="org-dropdown-select"
              />
            </div>
            
            <div v-if="requestError" class="sso-error-banner" aria-live="assertive">
              <p class="sso-error-text">
                {{ requestError }}
              </p>
            </div>

            <button
              v-if="!showRequestFields"
              type="button"
              class="action-button request-button"
              @click="showRequestFields = true"
            >
              <span>{{ t("welcomePage.requestButton") }}</span>
            </button>
            <button
              v-else
              type="submit"
              class="action-button request-button"
              :disabled="requestSubmitting"
            >
              <span v-if="requestSubmitting">{{ t("welcomePage.submittingButton") }}</span>
              <span v-else>{{ t("welcomePage.submitButton") }}</span>
            </button>
          </form>
          
          <div v-else class="success-message" aria-live="assertive">
            <div class="success-icon">✓</div>
            <h4>{{ t("welcomePage.requestSuccessTitle") }}</h4>
            <p>{{ t("welcomePage.requestSuccessDesc") }}</p>
            <button type="button" class="reset-request-button" @click="isRequestSubmitted = false; showRequestFields = false;">
              {{ t("welcomePage.submitAnother") }}
            </button>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";

import { getApiErrorMessage } from "@/composables/apiError";
import { useAuthFsassoStore } from "@/auth/fsasso/store";
import { storeAccessToken } from "@/auth/fsasso/service";
import { loginAsGuestApi, submitAccountRequestApi, fetchOrganizationsApi } from "@/composables/backendApi";
import AppDropdownSelect from "@/components/ui/AppDropdownSelect.vue";
import AuthLanguageSelector from "@/components/auth/AuthLanguageSelector.vue";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const authStore = useAuthFsassoStore();

const submitting = ref(false);
const rawSsoError = ref("");
const guestError = ref("");
const requestError = ref("");

// Request account state
const requestEmail = ref("");
const requestOrg = ref("");
const requestSubmitting = ref(false);
const isRequestSubmitted = ref(false);
const showRequestFields = ref(false);
const ssoErrorMessage = ref("");

const checkSsoError = () => {
  const ssoErr = route.query.sso_error;
  if (ssoErr) {
    ssoErrorMessage.value = String(ssoErr);
    router.replace({ path: route.path, query: { ...route.query, sso_error: undefined } });
  }
};
checkSsoError();

const ssoErrorDisplayText = computed(() => {
  if (ssoErrorMessage.value) {
    return t("welcomePage.ssoErrorUnregistered");
  }
  return rawSsoError.value;
});

const resolveRedirectTarget = () => {
  const rawRedirect = Array.isArray(route.query.redirect)
    ? route.query.redirect[0]
    : route.query.redirect;
  const normalized = String(rawRedirect || "").trim();
  return normalized.startsWith("/") ? normalized : "/chat";
};

const handleSsoLogin = async () => {
  if (submitting.value) {
    return;
  }
  rawSsoError.value = "";
  guestError.value = "";
  requestError.value = "";
  submitting.value = true;
  try {
    await authStore.beginSsoLogin(resolveRedirectTarget());
  } catch (error) {
    rawSsoError.value = getApiErrorMessage(
      error,
      "FSA SSO system is currently unavailable."
    );
    submitting.value = false;
  }
};

const handleGuestLogin = async () => {
  if (submitting.value) {
    return;
  }
  rawSsoError.value = "";
  guestError.value = "";
  requestError.value = "";
  submitting.value = true;
  try {
    const response = await loginAsGuestApi();
    const token = response.data.access_token;
    const user = response.data.user;

    // Persist session
    authStore.accessToken = token;
    authStore.backendUser = user;
    storeAccessToken(token);

    // Redirect to chat
    router.push("/chat");
  } catch (error) {
    guestError.value = getApiErrorMessage(
      error,
      "Failed to join as guest. Please try requesting access."
    );
    submitting.value = false;
  }
};

const handleRequestSubmit = async () => {
  if (!requestEmail.value.trim() || !requestOrg.value.trim()) {
    return;
  }
  rawSsoError.value = "";
  guestError.value = "";
  requestError.value = "";
  requestSubmitting.value = true;
  try {
    await submitAccountRequestApi({
      email: requestEmail.value.trim(),
      org: requestOrg.value.trim(),
    });
    isRequestSubmitted.value = true;
    requestEmail.value = "";
    requestOrg.value = "";
  } catch (error) {
    requestError.value = getApiErrorMessage(
      error,
      "Failed to submit account request. Please contact support."
    );
  } finally {
    requestSubmitting.value = false;
  }
};

const organizationsList = ref([]);

const organizationOptions = computed(() => {
  return organizationsList.value.map((org) => ({
    value: org.name,
    label: org.name,
  }));
});

const loadOrganizations = async () => {
  try {
    const response = await fetchOrganizationsApi();
    const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
    organizationsList.value = rows
      .map((row) => ({
        id: Number(row?.id || 0),
        name: String(row?.name || "").trim(),
      }))
      .filter((row) => row.id > 0 && row.name);
  } catch (error) {
    console.error("Failed to load organizations", error);
  }
};

onMounted(() => {
  loadOrganizations();
});
</script>

<style scoped>
.welcome-landing-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 24px;
  background-color: #f3f4f6;
  color: #1f2937;
  overflow: hidden;
  font-family: system-ui, -apple-system, sans-serif;
}

.landing-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.glow-bubble {
  position: absolute;
  border-radius: 50%;
  filter: blur(120px);
  opacity: 0.08;
}

.bubble-1 {
  top: -10%;
  left: -10%;
  width: 50vw;
  height: 50vw;
  background-color: #45815e; /* FSA Green */
}

.bubble-2 {
  bottom: -10%;
  right: -10%;
  width: 40vw;
  height: 40vw;
  background-color: #bd984f; /* FSA Gold */
}

.landing-container {
  position: relative;
  z-index: 2;
  width: min(1200px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.landing-header {
  text-align: center;
  max-width: 600px;
}

.logo-container {
  display: inline-flex;
  margin-bottom: 12px;
}

.fsa-logo {
  height: 128px;
  width: auto;
}

h1 {
  font-size: 2.5rem;
  font-weight: 800;
  margin: 0 0 12px;
  letter-spacing: -0.025em;
  color: #45815e;
}

.subtitle {
  color: #4b5563;
  font-size: 1.125rem;
  margin: 0;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
  width: 100%;
}

.option-card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #d7deea;
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.03);
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.option-card:hover {
  transform: translateY(-4px);
  border-color: #45815e;
  box-shadow: 0 15px 35px rgba(69, 129, 94, 0.08);
}

.card-badge {
  position: absolute;
  top: 20px;
  right: 24px;
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #1e3a8a;
  border: 1px solid #bfdbfe;
}

.card-icon {
  font-size: 2.25rem;
  margin-bottom: 20px;
}

h3 {
  font-size: 1.35rem;
  font-weight: 700;
  margin: 0 0 12px;
  color: #1f2937;
}

p {
  color: #4b5563;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0 0 28px;
  flex-grow: 1;
}

.action-button {
  width: 100%;
  padding: 14px 20px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
  border: none;
}

.action-button:active {
  transform: scale(0.98);
}

.sso-button {
  background-color: #45815e; /* FSA green */
  color: #ffffff;
}

.sso-button:hover:not(:disabled) {
  background-color: #3b6e50;
}

.guest-button {
  background-color: #bd984f; /* FSA gold */
  color: #ffffff;
}

.guest-button:hover:not(:disabled) {
  background-color: #aa8641;
}

.request-button {
  background-color: #ffffff;
  color: #45815e;
  border: 1.5px solid #45815e;
}

.request-button:hover:not(:disabled) {
  background-color: #f0fdf4;
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.request-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.landing-input {
  width: 100%;
  padding: 12px 16px;
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #d7deea;
  color: #1f2937;
  font-size: 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.landing-input:focus {
  outline: none;
  border-color: #45815e;
  box-shadow: 0 0 0 2px rgba(69, 129, 94, 0.15);
}

.success-message {
  text-align: center;
  background: rgba(69, 129, 94, 0.05);
  border: 1px solid rgba(69, 129, 94, 0.15);
  border-radius: 16px;
  padding: 24px;
}

.success-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #45815e;
  color: #ffffff;
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 12px;
}

.success-message h4 {
  margin: 0 0 8px;
  font-size: 1.1rem;
  color: #45815e;
}

.success-message p {
  margin: 0 0 16px;
  font-size: 0.85rem;
  color: #4b5563;
}

.reset-request-button {
  background: none;
  border: none;
  color: #4b5563;
  font-size: 0.8rem;
  text-decoration: underline;
  cursor: pointer;
}

.error-banner {
  width: 100%;
  max-width: 600px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  padding: 12px 16px;
  text-align: center;
}

.error-banner p {
  margin: 0;
  color: #ef4444;
  font-size: 0.9rem;
}

.landing-footer {
  margin-top: 20px;
  text-align: center;
  color: #9ca3af;
  font-size: 0.8rem;
}

.sso-error-banner {
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 16px;
  padding: 12px 16px;
  text-align: center;
  margin-bottom: 20px;
}

.sso-error-banner .sso-error-text {
  font-size: 0.9rem;
  color: #991b1b;
  line-height: 1.4;
  margin: 0 !important;
  font-weight: 500;
  text-align: center;
}

@media (max-width: 768px) {
  h1 {
    font-size: 2rem;
  }
  .options-grid {
    grid-template-columns: 1fr;
  }
}

:deep(.org-dropdown-select .app-dropdown-select-menu) {
  min-width: 100%;
  width: max-content;
  max-width: calc(100vw - 48px);
  top: auto;
  bottom: calc(100% + 6px);
}

.welcome-language-wrap {
  position: absolute;
  top: 24px;
  right: 24px;
  z-index: 100;
}

.welcome-language-wrap :deep(.auth-language-picker) {
  width: auto;
  min-width: auto;
  max-width: none;
}

.welcome-language-wrap :deep(.auth-language-picker__label) {
  display: none;
}

.welcome-language-wrap :deep(.auth-language-picker__trigger--plain) {
  width: auto;
  min-width: max-content;
}

.welcome-language-wrap :deep(.auth-language-picker__menu--plain) {
  top: calc(100% + 0.45rem);
  bottom: auto;
}

.welcome-language-wrap :deep(.auth-language-picker__flag) {
  font-size: 1.25rem;
}
</style>
