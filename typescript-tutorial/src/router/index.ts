import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/basic-types',
    name: 'BasicTypes',
    component: () => import('../views/BasicTypes.vue'),
  },
  {
    path: '/interfaces',
    name: 'Interfaces',
    component: () => import('../views/Interfaces.vue'),
  },
  {
    path: '/functions',
    name: 'Functions',
    component: () => import('../views/Functions.vue'),
  },
  {
    path: '/generics',
    name: 'Generics',
    component: () => import('../views/Generics.vue'),
  },
  {
    path: '/narrowing',
    name: 'Narrowing',
    component: () => import('../views/Narrowing.vue'),
  },
  {
    path: '/utility-types',
    name: 'UtilityTypes',
    component: () => import('../views/UtilityTypes.vue'),
  },
  {
    path: '/practice',
    name: 'Practice',
    component: () => import('../views/Practice.vue'),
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
