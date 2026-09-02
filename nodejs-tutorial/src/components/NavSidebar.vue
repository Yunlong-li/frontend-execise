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
      <h2>⬢ Node.js 教程</h2>
      <p>事件循环 · 模块 · 流</p>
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
  { path: '/modules', icon: '①', label: '模块系统' },
  { path: '/core-modules', icon: '②', label: '核心模块' },
  { path: '/event-loop', icon: '③', label: '事件循环' },
  { path: '/async', icon: '④', label: '异步编程' },
  { path: '/http-server', icon: '⑤', label: 'HTTP 服务器' },
  { path: '/streams', icon: '⑥', label: '流 Streams' },
  { path: '/practice', icon: '⑦', label: '实战：REST API' },
]
</script>
