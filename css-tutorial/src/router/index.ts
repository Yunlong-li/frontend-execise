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
    path: '/selectors',
    name: 'Selectors',
    component: () => import('../views/Selectors.vue'),
  },
  {
    path: '/cascade',
    name: 'Cascade',
    component: () => import('../views/Cascade.vue'),
  },
  {
    path: '/inheritance',
    name: 'Inheritance',
    component: () => import('../views/Inheritance.vue'),
  },
  {
    path: '/box-model',
    name: 'BoxModel',
    component: () => import('../views/BoxModel.vue'),
  },
  {
    path: '/positioning',
    name: 'Positioning',
    component: () => import('../views/Positioning.vue'),
  },
  {
    path: '/flex',
    name: 'Flex',
    component: () => import('../views/Flex.vue'),
  },
  {
    path: '/grid',
    name: 'Grid',
    component: () => import('../views/Grid.vue'),
  },
  {
    path: '/responsive',
    name: 'Responsive',
    component: () => import('../views/Responsive.vue'),
  },
  {
    path: '/colors-typography',
    name: 'ColorsTypography',
    component: () => import('../views/ColorsTypography.vue'),
  },
  {
    path: '/animation',
    name: 'Animation',
    component: () => import('../views/Animation.vue'),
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
    return { top: 0 }
  },
})

export default router
