<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2>λ FP 函数式教程</h2>
      <p>闭包 · 高阶函数 · 柯里化</p>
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
  { path: '/', icon: '🏠', label: '概述' },
  { path: '/closures', icon: '①', label: '闭包 Closures' },
  { path: '/higher-order', icon: '②', label: '高阶函数' },
  { path: '/currying', icon: '③', label: '函数柯里化' },
  { path: '/composition', icon: '④', label: '偏函数 & 组合' },
  { path: '/patterns', icon: '⑤', label: '实战模式' },
]
</script>
