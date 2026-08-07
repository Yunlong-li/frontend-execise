<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2>🔗 原型链 & 事件机制</h2>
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
  { path: '/', icon: '🏠', label: '教程概述' },
  { path: '/prototype-chain', icon: '①', label: '原型与原型链' },
  { path: '/prototype-inheritance', icon: '②', label: '原型式继承' },
  { path: '/event-flow', icon: '③', label: '事件冒泡与捕获' },
  { path: '/event-delegation', icon: '④', label: '事件委托' },
  { path: '/interview-practice', icon: '⑤', label: '面试实战' },
]
</script>
