import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/concepts',
    name: 'Concepts',
    component: () => import('../views/Concepts.vue'),
  },
  {
    path: '/loaders',
    name: 'Loaders',
    component: () => import('../views/Loaders.vue'),
  },
  {
    path: '/plugins',
    name: 'Plugins',
    component: () => import('../views/Plugins.vue'),
  },
  {
    path: '/dev-server',
    name: 'DevServer',
    component: () => import('../views/DevServer.vue'),
  },
  {
    path: '/optimization',
    name: 'Optimization',
    component: () => import('../views/Optimization.vue'),
  },
  {
    path: '/principles',
    name: 'Principles',
    component: () => import('../views/Principles.vue'),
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
    return { top: 0, left: 0, behavior: 'instant' }
  },
})

export default router
