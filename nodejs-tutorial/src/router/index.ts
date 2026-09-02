import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/modules',
    name: 'Modules',
    component: () => import('../views/Modules.vue'),
  },
  {
    path: '/core-modules',
    name: 'CoreModules',
    component: () => import('../views/CoreModules.vue'),
  },
  {
    path: '/event-loop',
    name: 'EventLoop',
    component: () => import('../views/EventLoop.vue'),
  },
  {
    path: '/async',
    name: 'Async',
    component: () => import('../views/Async.vue'),
  },
  {
    path: '/http-server',
    name: 'HttpServer',
    component: () => import('../views/HttpServer.vue'),
  },
  {
    path: '/streams',
    name: 'Streams',
    component: () => import('../views/Streams.vue'),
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
