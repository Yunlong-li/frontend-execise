const fs = require('fs')
const OUT = __dirname + '\\spec-css-shell.json'
const FILL = '___FILL___'

const router = `import { createRouter, createWebHistory } from 'vue-router'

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
`

const nav = `<template>
  <button
    v-show="!isOpen"
    class="sidebar-toggle"
    aria-label="打开菜单"
    @click="isOpen = true"
  >
    <span>☰</span>
  </button>

  <div v-if="isOpen" class="sidebar-backdrop" @click="isOpen = false"></div>

  <aside class="sidebar" :class="{ open: isOpen }">
    <div class="sidebar-header">
      <h2>🎨 CSS 教程</h2>
      <p>层叠 · 选择器 · 布局 · 动画</p>
      <button class="sidebar-close" aria-label="关闭菜单" @click="isOpen = false">✕</button>
    </div>
    <ul class="sidebar-nav">
      <li v-for="item in navItems" :key="item.path">
        <router-link :to="item.path" @click="isOpen = false">
          <span class="icon">{{ item.icon }}</span>
          {{ item.label }}
        </router-link>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isOpen = ref(false)

const navItems = [
  { path: '/', icon: '🏠', label: '概述' },
  { path: '/basics', icon: '①', label: 'CSS 怎么生效' },
  { path: '/selectors', icon: '②', label: '选择器' },
  { path: '/cascade', icon: '③', label: '层叠与优先级' },
  { path: '/inheritance', icon: '④', label: '继承与计算值' },
  { path: '/box-model', icon: '⑤', label: '盒模型' },
  { path: '/positioning', icon: '⑥', label: '定位与层叠上下文' },
  { path: '/flex', icon: '⑦', label: 'Flexbox 布局' },
  { path: '/grid', icon: '⑧', label: 'Grid 布局' },
  { path: '/responsive', icon: '⑨', label: '响应式与单位' },
  { path: '/colors-typography', icon: '⑩', label: '颜色与文字' },
  { path: '/animation', icon: '⑪', label: '过渡与动画' },
  { path: '/practice', icon: '⑫', label: '实战：工程化与调试' },
]
</script>
`

const home = `<template>
  <div>
    <h1 class="page-title">CSS 层叠样式表</h1>
    <p class="page-subtitle">从"为什么这条样式没生效"到"我就是要它这样排" —— 把 CSS 当成一门有规则的语言来学</p>

${FILL}
  </div>
</template>

<script setup lang="ts">
import CodeRunner from '../components/CodeRunner.vue'

${FILL}
</script>
`

const spec = [
  { path: 'css-tutorial/src/router/index.ts', content: router },
  { path: 'css-tutorial/src/components/NavSidebar.vue', content: nav },
  { path: 'css-tutorial/src/views/Home.vue', content: home },
]
fs.writeFileSync(OUT, JSON.stringify(spec, null, 2))
console.log('wrote ' + OUT)
