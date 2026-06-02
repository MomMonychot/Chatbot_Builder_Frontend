import { createRouter, createWebHistory } from 'vue-router'
import { useNavStore } from '@/stores/navigation'
import { useAuthStore } from '@/stores/auth'

const resolveSafeRedirect = (rawValue: unknown) => {
  const normalized = Array.isArray(rawValue) ? rawValue[0] : rawValue;
  const value = String(normalized || '').trim();
  return value.startsWith('/') ? value : null;
};

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // view routes
    {
      path: '/',
      redirect: { name: 'trainModel' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/Register.vue'),
      meta: { guestOnly: true },
    },
    {
      path: '/dataset',
      name:'data',
      component: () => import('../views/Dataset.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/data-list/:name?',
      name:'dataList',
      component: () => import('../views/DataList.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/data-form/:dbName?/:tag?',
      name:'dataForm',
      component: () => import('../views/Dataform.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/chat',
      name:'chat',
      component: () => import('../views/Chat.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/model-hosting',
      name:'modelHosting',
      component: () => import('../views/ModelHosting.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/get-api',
      redirect: { name: 'modelHosting' },
      meta: { requiresAuth: true },
    },
    {
      path: '/users',
      name: 'users',
      component: () => import('../views/Users.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/training',
      name:'training',
      component: () => import('../views/Training.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/train-model',
      name:'trainModel',
      component: () => import('../views/TrainModel.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/training/new',
      name:'trainingNew',
      redirect: { name: 'training' },
      meta: { requiresAuth: true },
    },
    {
      path: '/model/:id?',
      name:'model',
      component: () => import('../views/Model.vue'),
      meta: { requiresAuth: true },
    }
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  await authStore.ensureInitialized();
  const normalizedRole = String(authStore.backendUser?.role || "").trim().toLowerCase();
  const isAdmin = normalizedRole === "admin";

  if (to.meta.requiresAuth && !authStore.canAccessApp) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
      },
    };
  }

  if (to.meta.requiresAdmin && !isAdmin) {
    return { name: 'trainModel' };
  }

  if (to.meta.guestOnly && authStore.canAccessApp) {
    const redirectTarget = resolveSafeRedirect(to.query.redirect);
    return redirectTarget || { name: 'trainModel' };
  }

  return true;
});

// //save url history
// router.beforeEach((to, from, next) => {
//   // const currentUrl = window.location.pathname
//   // const currentHead = currentUrl.split('/')[1]

//   // // Load URL store from localStorage
//   // const stored = localStorage.getItem('previousUrl')
//   // let urlStore = stored ? JSON.parse(stored) : { data: null, training: null }

//   // // Optional: set default for home page
//   // if (currentHead === '') {
//   //   urlStore.data = "/"
//   // }

//   // // Store the *current* URL for the correct category
//   // if (currentHead === 'data-list' || currentHead === 'data-form') {
//   //   urlStore.data = to.fullPath
//   // } else if (currentHead === 'training' || currentHead === 'model') {
//   //   // Only store if current page is not home
//   //   if (to.fullPath && to.fullPath !== '/') {
//   //     urlStore.training = to.fullPath
//   //   }
//   // }

//   // // Save back to localStorage
//   // localStorage.setItem('previousUrl', JSON.stringify(urlStore))

//   next()
// })


router.afterEach((to) => {
  const navStore = useNavStore();
  const head = to.path.split("/")[1];

  const dataHeads = ['dataset', 'data-list', 'data-form'];
  const trainingHeads = ['training', 'train-model', 'model'];

  if (dataHeads.includes(head)) {
    navStore.setPath('data', to.fullPath);
  } else if (trainingHeads.includes(head)) {
    navStore.setPath('training', to.fullPath);
  }
});

export default router
