import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'Home', component: () => import('../views/Home.vue') },
  { path: '/monolith', name: 'Monolith', component: () => import('../views/Monolith.vue') },
  { path: '/application-split', name: 'ApplicationSplit', component: () => import('../views/ApplicationSplit.vue') },
  { path: '/microservices', name: 'Microservices', component: () => import('../views/Microservices.vue') },
  { path: '/infrastructure', name: 'Infrastructure', component: () => import('../views/Infrastructure.vue') },
  { path: '/governance', name: 'Governance', component: () => import('../views/Governance.vue') },
  { path: '/data-evolution', name: 'DataEvolution', component: () => import('../views/DataEvolution.vue') },
  { path: '/deployment', name: 'Deployment', component: () => import('../views/Deployment.vue') },
  { path: '/frontend-evolution', name: 'FrontendEvolution', component: () => import('../views/FrontendEvolution.vue') },
  { path: '/evolution-strategy', name: 'EvolutionStrategy', component: () => import('../views/EvolutionStrategy.vue') },
  { path: '/interview', name: 'Interview', component: () => import('../views/Interview.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0, left: 0, behavior: 'instant' }
  },
})

export default router
