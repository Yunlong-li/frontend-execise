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
})

export default router
