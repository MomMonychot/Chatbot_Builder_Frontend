import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // view routes
    {
      path: '/',
      name:'data',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/Dataset.vue'),
    },
    {
      path: '/data-list/:name?',
      name:'dataList',
      component: () => import('../views/DataList.vue'),
    },
    {
      path: '/data-form/:dbName?/:tag?',
      name:'dataForm',
      component: () => import('../views/Dataform.vue'),
    },
    {
      path: '/chat',
      name:'chat',
      component: () => import('../views/Chat.vue'),
    },
    {
      path: '/training',
      name:'training',
      component: () => import('../views/Training.vue'),
    },
    {
      path: '/model/:id?',
      name:'model',
      component: () => import('../views/Model.vue'),
    }
  ],
})

//save url history
router.beforeEach((to, from, next) => {
  localStorage.setItem('previousUrl', from.fullPath)
  next()
})

export default router
