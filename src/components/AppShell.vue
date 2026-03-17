<!-- File: src/components/AppShell.vue | Purpose: AppShell reusable UI component. -->
<template>
  <section class="fsa-shell">
    <header class="shell-page-header">
      <div class="header-brand">
        <img src="/logo.png" alt="FSA logo" class="sidebar-logo" />
      </div>

      <div class="top-controls">
        <p class="header-title">
          <span class="header-title-full">Fintech Center of the Secretariat General of FSA</span>
          <span class="header-title-short">FinTech of FSA</span>
        </p>
        <button type="button" class="header-login-btn" aria-label="Log in">
          Log In
        </button>
        <button type="button" class="mobile-login-icon-btn" aria-label="Log in">
          <i class="mdi mdi-account-circle-outline" aria-hidden="true" />
        </button>
      </div>
    </header>

    <div class="fsa-layout">
      <AppSidebar :show-login="false" />
      <slot />
    </div>
  </section>
</template>

<script setup>
/**
 * Purpose: Provide shared application shell (header + sidebar + content slot).
 * Used by: Main feature pages (Chat, Dataset, DataList, Dataform, Training, Model).
 * Created for: Avoid duplicating shell layout code in each page.
 */
import AppSidebar from "./AppSidebar.vue";
</script>

<style scoped>
.fsa-shell {
  --bg-green: var(--shell-bg-start);
  --bg-green-dark: var(--shell-bg-end);
  --panel: #ffffff;
  --white: #f6fff9;
  --accent: #0b995a;
  --accent-soft: #57b774;
  --black: #121212;
  height: 100vh;
  background: linear-gradient(150deg, var(--bg-green), var(--bg-green-dark));
  box-sizing: border-box;
  padding: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.shell-page-header {
  display: grid;
  grid-template-columns: 70px 1fr;
  align-items: center;
  gap: 0;
  margin-bottom: 10px;
}

.header-brand {
  display: flex;
  width: 70px;
  align-items: center;
  justify-content: flex-start;
  padding: 0 10px 0;
}

.sidebar-logo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
}

.top-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  margin-left: 0;
  min-width: 0;
  position: relative;
  z-index: 20;
}

.header-login-btn {
  min-height: 38px;
  padding: 0 1.2rem;
  border: 1px solid #ffffff;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.header-login-btn:hover {
  background: rgba(0, 0, 0, 0.24);
  border-color: #f0fdf4;
}

.mobile-login-icon-btn {
  display: none;
  width: 38px;
  height: 38px;
  border: 1px solid #ffffff;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.15);
  color: #ffffff;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  cursor: pointer;
}

.mobile-login-icon-btn .mdi {
  font-size: 1.2rem;
  line-height: 1;
}

.header-title {
  margin: 0;
  color: #f1c259;
  font-size: clamp(1rem, 2vw, 1.35rem);
  font-weight: 700;
  font-family: "NotoSans_Regular", "mef1", "Arial", sans-serif;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.header-title-short {
  display: none;
}

.fsa-layout {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 110px 1fr;
}

@media (max-width: 980px) {
  .shell-page-header {
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .header-brand {
    width: auto;
    justify-content: center;
    padding: 0 6px 0 0;
  }

  .top-controls {
    min-width: 0;
    overflow: hidden;
  }

  .fsa-layout {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    align-content: start;
  }

  .mobile-login-icon-btn {
    display: inline-flex;
  }

  .header-login-btn {
    display: none;
  }
}

@media (max-width: 768px) {
  .fsa-shell {
    padding: 8px;
    gap: 0;
  }

  .shell-page-header {
    grid-template-columns: 52px minmax(0, 1fr);
    margin-bottom: 4px;
    gap: 8px;
    align-items: center;
  }

  .header-brand {
    width: 52px;
    justify-content: flex-start;
    padding: 0;
  }

  .sidebar-logo {
    width: 42px;
    height: 42px;
  }

  .top-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
    width: 100%;
    overflow: hidden;
  }

  .header-title {
    max-width: 100%;
    font-size: 1.01rem;
    flex: 1 1 auto;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    order: 0;
  }

  .header-title-full {
    display: none;
  }

  .header-title-short {
    display: inline;
  }

  .mobile-login-icon-btn {
    display: inline-flex;
    margin-left: 0;
  }
}
</style>
