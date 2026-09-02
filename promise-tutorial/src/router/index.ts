import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/basics',
    name: 'Basics',
    component: () => import('../views/Basics.vue'),
  },
  {
    path: '/then-catch',
    name: 'ThenCatch',
    component: () => import('../views/ThenCatch.vue'),
  },
  {
    path: '/chaining',
    name: 'Chaining',
    component: () => import('../views/Chaining.vue'),
  },
  {
    path: '/error-handling',
    name: 'ErrorHandling',
    component: () => import('../views/ErrorHandling.vue'),
  },
  {
    path: '/combinators',
    name: 'Combinators',
    component: () => import('../views/Combinators.vue'),
  },
  {
    path: '/async-await',
    name: 'AsyncAwait',
    component: () => import('../views/AsyncAwait.vue'),
  },
  {
    path: '/async-patterns',
    name: 'AsyncPatterns',
    component: () => import('../views/AsyncPatterns.vue'),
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
