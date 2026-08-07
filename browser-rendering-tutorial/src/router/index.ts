import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/rendering-pipeline',
    name: 'RenderingPipeline',
    component: () => import('../views/RenderingPipeline.vue'),
  },
  {
    path: '/critical-path',
    name: 'CriticalPath',
    component: () => import('../views/CriticalPath.vue'),
  },
  {
    path: '/reflow-repaint',
    name: 'ReflowRepaint',
    component: () => import('../views/ReflowRepaint.vue'),
  },
  {
    path: '/event-loop',
    name: 'EventLoop',
    component: () => import('../views/EventLoop.vue'),
  },
  {
    path: '/tasks-microtasks',
    name: 'TasksMicrotasks',
    component: () => import('../views/TasksMicrotasks.vue'),
  },
  {
    path: '/raf',
    name: 'RAF',
    component: () => import('../views/RAF.vue'),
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
})

export default router
