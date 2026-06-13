import { createRouter, createWebHistory, type RouteLocationGeneric } from "vue-router"
import { useNavStore } from "@/stores/navigation"
import { AUTH_MODE, IS_LOCAL_AUTH_MODE } from "@/config/authMode"
import { useAuthFsassoStore } from "@/auth/fsasso/store"
import { useConfiguredAuthStore } from "@/auth/runtime/store"

const resolveSafeRedirect = (rawValue: unknown) => {
  const normalized = Array.isArray(rawValue) ? rawValue[0] : rawValue;
  const value = String(normalized || "").trim();
  return value.startsWith("/") ? value : null;
};

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: { name: "trainModel" },
    },
    {
      path: "/login",
      name: "login",
      ...(IS_LOCAL_AUTH_MODE
        ? { component: () => import("../auth/local/LoginView.vue"), meta: { guestOnly: true } }
        : { redirect: (to: RouteLocationGeneric) => ({ name: "authFsassoLogin", query: to.query }) }),
    },
    {
      path: "/register",
      name: "register",
      ...(IS_LOCAL_AUTH_MODE
        ? { component: () => import("../auth/local/RegisterView.vue"), meta: { guestOnly: true } }
        : { redirect: (to: RouteLocationGeneric) => ({ name: "authFsassoLogin", query: to.query }) }),
    },
    {
      path: "/auth-fsasso/login",
      name: "authFsassoLogin",
      component: () => import("../auth/fsasso/LoginRedirectView.vue"),
      meta: { guestOnly: true },
    },
    {
      path: "/auth/callback",
      name: "authFsassoCallback",
      component: () => import("../auth/fsasso/CallbackView.vue"),
    },
    { path: "/dataset", name: "data", component: () => import("../views/Dataset.vue"), meta: { requiresAuth: true } },
    { path: "/data-list/:name?", name: "dataList", component: () => import("../views/DataList.vue"), meta: { requiresAuth: true } },
    { path: "/data-form/:dbName?/:tag?", name: "dataForm", component: () => import("../views/Dataform.vue"), meta: { requiresAuth: true } },
    { path: "/chat", name: "chat", component: () => import("../views/Chat.vue"), meta: { requiresAuth: true } },
    { path: "/model-hosting", name: "modelHosting", component: () => import("../views/ModelHosting.vue"), meta: { requiresAuth: true } },
    { path: "/get-api", redirect: { name: "modelHosting" }, meta: { requiresAuth: true } },
    { path: "/users", name: "users", component: () => import("../views/Users.vue"), meta: { requiresAuth: true, requiresAdmin: true } },
    { path: "/training", name: "training", component: () => import("../views/Training.vue"), meta: { requiresAuth: true } },
    { path: "/train-model", name: "trainModel", component: () => import("../views/TrainModel.vue"), meta: { requiresAuth: true } },
    { path: "/training/new", name: "trainingNew", redirect: { name: "training" }, meta: { requiresAuth: true } },
    { path: "/model/:id?", name: "model", component: () => import("../views/Model.vue"), meta: { requiresAuth: true } },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useConfiguredAuthStore();
  await authStore.ensureInitialized();
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  const isAdmin = normalizedRole === "admin";
  const isFsassoFlowRoute = to.name === "authFsassoLogin" || to.name === "authFsassoCallback";

  if (!authStore.canAccessApp && to.meta.requiresAuth) {
    if (AUTH_MODE === "local") {
      return {
        name: "login",
        query: { redirect: to.fullPath },
      };
    }

    const redirectTarget = to.fullPath;
    const fsassoStore = useAuthFsassoStore();
    try {
      await fsassoStore.beginSsoLogin(redirectTarget);
    } catch (error) {
      console.error("[auth] Unable to start FSA SSO login.", error);
      return {
        name: "authFsassoLogin",
        query: { redirect: redirectTarget },
      };
    }
    return false;
  }

  if (to.meta.requiresAdmin && !isAdmin) {
    return { name: "trainModel" };
  }

  if (to.meta.guestOnly && authStore.canAccessApp) {
    const redirectTarget = resolveSafeRedirect(to.query.redirect);
    return redirectTarget || { name: "trainModel" };
  }

  if (AUTH_MODE === "fsa_sso" && !authStore.canAccessApp && !isFsassoFlowRoute && (to.name === "login" || to.name === "register")) {
    return {
      name: "authFsassoLogin",
      query: { redirect: resolveSafeRedirect(to.query.redirect) || "/train-model" },
    };
  }

  return true;
});

router.afterEach((to) => {
  const navStore = useNavStore();
  const head = to.path.split("/")[1];

  const dataHeads = ["dataset", "data-list", "data-form"];
  const trainingHeads = ["training", "train-model", "model"];

  if (dataHeads.includes(head)) {
    navStore.setPath("data", to.fullPath);
  } else if (trainingHeads.includes(head)) {
    navStore.setPath("training", to.fullPath);
  }
});

export default router
