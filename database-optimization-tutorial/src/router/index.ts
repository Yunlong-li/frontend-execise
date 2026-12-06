import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/index-basics',
    name: 'IndexBasics',
    component: () => import('../views/IndexBasics.vue'),
  },
  {
    path: '/index-design',
    name: 'IndexDesign',
    component: () => import('../views/IndexDesign.vue'),
  },
  {
    path: '/explain',
    name: 'ExplainPlan',
    component: () => import('../views/ExplainPlan.vue'),
  },
  {
    path: '/slow-query',
    name: 'SlowQuery',
    component: () => import('../views/SlowQuery.vue'),
  },
  {
    path: '/schema',
    name: 'SchemaDesign',
    component: () => import('../views/SchemaDesign.vue'),
  },
  {
    path: '/transactions',
    name: 'Transactions',
    component: () => import('../views/Transactions.vue'),
  },
  {
    path: '/connection',
    name: 'ConnectionPool',
    component: () => import('../views/ConnectionPool.vue'),
  },
  {
    path: '/caching',
    name: 'Caching',
    component: () => import('../views/Caching.vue'),
  },
  {
    path: '/sharding',
    name: 'Sharding',
    component: () => import('../views/Sharding.vue'),
  },
  {
    path: '/database-engines',
    name: 'DatabaseEngines',
    component: () => import('../views/DatabaseEngines.vue'),
  },
  {
    path: '/practice',
    name: 'Practice',
    component: () => import('../views/Practice.vue'),
  },
  {
    path: '/preaggregation',
    name: 'Preaggregation',
    component: () => import('../views/Preaggregation.vue'),
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    // 切换知识点时回到顶部，避免页面之间共享滚动位置
    return { top: 0, left: 0, behavior: "instant" }
  },
})

export default router
