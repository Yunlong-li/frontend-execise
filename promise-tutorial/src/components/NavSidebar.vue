<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2>🔗 Promise 教程</h2>
      <p>Vue3 + TypeScript 交互式学习</p>
    </div>
    <ul class="sidebar-nav">
      <li v-for="item in navItems" :key="item.path">
        <router-link :to="item.path">
          <span class="icon">{{ item.icon }}</span>
          {{ item.label }}
        </router-link>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
const navItems = [
  { path: '/', icon: '🏠', label: 'Promise 概述' },
  { path: '/basics', icon: '①', label: '创建 Promise' },
  { path: '/then-catch', icon: '②', label: 'then / catch / finally' },
  { path: '/chaining', icon: '③', label: '链式调用' },
  { path: '/error-handling', icon: '④', label: '错误处理' },
  { path: '/combinators', icon: '⑤', label: '静态方法' },
  { path: '/async-await', icon: '⑥', label: 'async / await' },
  { path: '/async-patterns', icon: '⑦', label: '异步模式 & Hooks' },
]
</script>
