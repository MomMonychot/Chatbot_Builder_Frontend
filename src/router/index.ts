import { createRouter, createWebHistory } from 'vue-router'
import { useNavStore } from '@/stores/navigation'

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
      path: '/train-model',
      name:'trainModel',
      component: () => import('../views/TrainModel.vue'),
      props: { pageMode: 'models' },
    },
    {
      path: '/training/new',
      name:'trainingNew',
      redirect: { name: 'training' },
    },
    {
      path: '/model/:id?',
      name:'model',
      component: () => import('../views/Model.vue'),
    }
  ],
})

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

  const dataHeads = ['', 'data-list', 'data-form'];
  const trainingHeads = ['training', 'train-model', 'model'];

  if (dataHeads.includes(head)) {
    navStore.setPath('data', to.fullPath);
  } else if (trainingHeads.includes(head)) {
    navStore.setPath('training', to.fullPath);
  }
});

export default router
