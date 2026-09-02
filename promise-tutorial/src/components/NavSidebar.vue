<template>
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
      <h2>🔗 Promise 教程</h2>
      <p>Vue3 + TypeScript 交互式学习</p>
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
