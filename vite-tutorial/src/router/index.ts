import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/why-fast',
    name: 'WhyFast',
    component: () => import('../views/WhyFast.vue'),
  },
  {
    path: '/pre-bundling',
    name: 'PreBundling',
    component: () => import('../views/PreBundling.vue'),
  },
  {
    path: '/dev-server',
    name: 'DevServer',
    component: () => import('../views/DevServer.vue'),
  },
  {
    path: '/hmr',
    name: 'Hmr',
    component: () => import('../views/Hmr.vue'),
  },
  {
    path: '/env-assets',
    name: 'EnvAssets',
    component: () => import('../views/EnvAssets.vue'),
  },
  {
    path: '/plugins',
    name: 'Plugins',
    component: () => import('../views/Plugins.vue'),
  },
  {
    path: '/build',
    name: 'Build',
    component: () => import('../views/Build.vue'),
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
