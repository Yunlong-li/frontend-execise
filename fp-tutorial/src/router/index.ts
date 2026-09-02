import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/closures',
    name: 'Closures',
    component: () => import('../views/Closures.vue'),
  },
  {
    path: '/higher-order',
    name: 'HigherOrder',
    component: () => import('../views/HigherOrder.vue'),
  },
  {
    path: '/currying',
    name: 'Currying',
    component: () => import('../views/Currying.vue'),
  },
  {
    path: '/composition',
    name: 'Composition',
    component: () => import('../views/Composition.vue'),
  },
  {
    path: '/patterns',
    name: 'Patterns',
    component: () => import('../views/Patterns.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    // 切换知识点时回到顶部，避免页面之间共享滚动位置
    return { top: 0, left: 0, behavior: "instant" }
  },
})

export default router
