import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/prototype-chain',
    name: 'PrototypeChain',
    component: () => import('../views/PrototypeChain.vue'),
  },
  {
    path: '/prototype-inheritance',
    name: 'PrototypeInheritance',
    component: () => import('../views/PrototypeInheritance.vue'),
  },
  {
    path: '/event-flow',
    name: 'EventFlow',
    component: () => import('../views/EventFlow.vue'),
  },
  {
    path: '/event-delegation',
    name: 'EventDelegation',
    component: () => import('../views/EventDelegation.vue'),
  },
  {
    path: '/interview-practice',
    name: 'InterviewPractice',
    component: () => import('../views/InterviewPractice.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
